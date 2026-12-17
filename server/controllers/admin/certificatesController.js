import Certificate from '../../models/Certificate.js';
import Course from '../../models/Course.js';
import {
  certValidate, certIssue, certUpdate, certSetStatus, certDelete, certGet,
  certFormatCode, certPeekNextNumber, certMaxName, certMaxTitle, certMaxNotes,
} from '../../utils/certificates.js';

/** GET /api/admin/certificates?status=&q=&page= — list with simple filters, mirrors admin/certificates.php. */
export async function listCertificates(req, res, next) {
  try {
    const { status, q } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = 20;
    const filter = {};
    if (status === 'Active' || status === 'Revoked') filter.status = status;
    if (q) {
      filter.$or = [
        { studentName: new RegExp(q, 'i') },
        { certificateNo: new RegExp(q, 'i') },
        { verificationCode: q.toUpperCase() },
      ];
    }
    const [certificates, total] = await Promise.all([
      Certificate.find(filter).sort({ createdAt: -1 }).skip((page - 1) * perPage).limit(perPage).lean(),
      Certificate.countDocuments(filter),
    ]);
    res.json({
      certificates: certificates.map((c) => ({ ...c, verificationDisplay: certFormatCode(c.verificationCode) })),
      page,
      totalPages: Math.max(1, Math.ceil(total / perPage)),
    });
  } catch (err) { next(err); }
}

/** GET /api/admin/certificates/:id — single certificate + its editable context, mirrors certificate_edit.php (GET). */
export async function getCertificate(req, res, next) {
  try {
    const cert = req.params.id ? await certGet(req.params.id) : null;
    if (req.params.id && !cert) return res.status(404).json({ error: 'That certificate does not exist (it may have been deleted).' });
    const courses = await Course.find().select('name isActive').sort('name').lean();
    const year = cert ? new Date(cert.issueDate).getFullYear() : new Date().getFullYear();
    res.json({
      certificate: cert ? { ...cert, verificationDisplay: certFormatCode(cert.verificationCode) } : null,
      courses,
      suggestedNextNumber: cert ? null : await certPeekNextNumber(year),
      limits: { name: certMaxName(), title: certMaxTitle(), notes: certMaxNotes() },
    });
  } catch (err) { next(err); }
}

/** POST /api/admin/certificates — issue a new certificate. Body mirrors cert_input() in certificates.php. */
export async function createCertificate(req, res, next) {
  try {
    const c = {
      studentName: req.body.studentName || '',
      courseId: req.body.courseId || null,
      courseTitle: req.body.courseTitle || '',
      certificateNo: req.body.certificateNo || '',
      issueDate: req.body.issueDate || '',
      internalNotes: req.body.internalNotes || '',
    };
    const errors = await certValidate(c, false);
    if (Object.keys(errors).length) return res.status(422).json({ errors });
    const result = await certIssue(c);
    if (result.error) return res.status(409).json({ errors: { _: result.error } });
    res.status(201).json({ ok: true, id: result.id });
  } catch (err) { next(err); }
}

/** PUT /api/admin/certificates/:id — edit. The verification code is never changed. */
export async function updateCertificate(req, res, next) {
  try {
    const c = {
      studentName: req.body.studentName || '',
      courseId: req.body.courseId || null,
      courseTitle: req.body.courseTitle || '',
      certificateNo: req.body.certificateNo || '',
      issueDate: req.body.issueDate || '',
      internalNotes: req.body.internalNotes || '',
    };
    const errors = await certValidate(c, true);
    if (Object.keys(errors).length) return res.status(422).json({ errors });
    const result = await certUpdate(req.params.id, c);
    if (result.error) return res.status(409).json({ errors: { _: result.error } });
    res.json({ ok: true });
  } catch (err) { next(err); }
}

/** POST /api/admin/certificates/:id/revoke | /restore — mirrors certificate_confirm.php. */
export async function setCertificateStatus(req, res, next) {
  try {
    const status = req.params.action === 'revoke' ? 'Revoked' : 'Active';
    const ok = await certSetStatus(req.params.id, status);
    res.json({ ok });
  } catch (err) { next(err); }
}

/** DELETE /api/admin/certificates/:id — permanent delete; identifiers stay reserved. */
export async function deleteCertificate(req, res, next) {
  try {
    const ok = await certDelete(req.params.id);
    res.json({ ok });
  } catch (err) { next(err); }
}
