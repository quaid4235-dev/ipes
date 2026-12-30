import crypto from 'crypto';
import Application from '../models/Application.js';
import Course from '../models/Course.js';
import { rateCount, rateHit } from '../middleware/rateLimit.js';
import { safeUnlink } from '../middleware/upload.js';
import path from 'path';

const PRIVATE_APPLICANTS_DIR = path.resolve('uploads/applicants');

/** GET /api/apply/token — one-time submission token; prevents duplicate applications on reload/back/double-click. */
export function issueApplyToken(req, res) {
  req.session.applyOnce = crypto.randomBytes(32).toString('hex');
  res.json({ token: req.session.applyOnce });
}

function consumeApplyToken(req, sent) {
  const have = req.session?.applyOnce;
  if (!sent || !have || sent.length !== have.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(have))) return false;
  delete req.session.applyOnce; // single use
  return true;
}

/** GET /api/apply/courses — active courses grouped for the admission form's <select>. */
export async function applyCourseOptions(req, res, next) {
  try {
    const courses = await Course.find({ isActive: true }).populate({ path: 'category', match: { isActive: true } }).sort('sortOrder').lean();
    res.json({ courses: courses.filter((c) => c.category).map((c) => ({ id: c._id, slug: c.slug, name: c.name, category: c.category.name })) });
  } catch (err) { next(err); }
}

/**
 * POST /api/apply (multipart/form-data: fullName, phone, email, mode, courseId, consent, website(honeypot), photo)
 * Mirrors public/apply.php's validation, rate limiting and reference generation.
 */
export async function submitApplication(req, res, next) {
  try {
    const { fullName = '', phone = '', email = '', mode = '', courseId = '', consent, website = '', onceToken = '' } = req.body || {};
    if (website) return res.json({ ok: true }); // honeypot: pretend success, save nothing

    const haveToken = req.session?.applyOnce;
    const tokenOk = onceToken && haveToken && onceToken.length === haveToken.length &&
      crypto.timingSafeEqual(Buffer.from(onceToken), Buffer.from(haveToken));
    if (!tokenOk) {
      if (req.file) safeUnlink(PRIVATE_APPLICANTS_DIR, req.file.filename);
      return res.status(409).json({ error: 'This form has already been submitted or has expired. Please reload the page and try again.' });
    }

    if ((await rateCount(req, 'apply', 3600)) >= 8) {
      return res.status(429).json({ error: 'Too many submissions from your connection. Please try again later or contact us on WhatsApp.' });
    }

    const errors = {};
    const nameLen = [...fullName.trim()].length;
    if (nameLen < 2 || nameLen > 150) errors.fullName = 'Enter your full name (2–150 characters).';
    if (!/^\+?[0-9 \-]{10,16}$/.test(phone)) errors.phone = 'Enter a valid phone/WhatsApp number, for example +92 3xx xxxxxxx.';
    if (email.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
    if (!['Physical', 'Online'].includes(mode)) errors.mode = 'Choose Physical or Online.';
    const course = courseId ? await Course.findOne({ _id: courseId, isActive: true }) : null;
    if (!course) errors.courseId = 'Select a course or preparation service.';
    const consentOk = consent === '1' || consent === 'true' || consent === true;
    if (!consentOk) errors.consent = 'Consent is required to submit your application.';
    if (!req.file) errors.photo = 'Upload a profile picture (JPG, PNG or WebP).';

    if (Object.keys(errors).length) {
      if (req.file) safeUnlink(PRIVATE_APPLICANTS_DIR, req.file.filename);
      return res.status(422).json({ errors });
    }

    consumeApplyToken(req, onceToken); // burn the token before creating, so a duplicate submit cannot reuse it
    await rateHit(req, 'apply');

    let ref = null;
    for (let i = 0; i < 5 && !ref; i++) {
      const candidate = `IPES-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase()}`;
      try {
        await Application.create({
          reference: candidate,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          studyMode: mode,
          course: course._id,
          photoFile: req.file.filename,
          consent: true,
          consentAt: new Date(),
          status: 'Pending',
        });
        ref = candidate;
      } catch (err) {
        if (err.code !== 11000 || i === 4) throw err;
      }
    }
    res.json({ ok: true, reference: ref });
  } catch (err) {
    if (req.file) safeUnlink(PRIVATE_APPLICANTS_DIR, req.file.filename);
    next(err);
  }
}
