import {
  certNormaliseCode, certCodeFormatOk, certFindByCode, certVerifyMaxAttempts, certVerifyWindowSeconds,
} from '../utils/certificates.js';
import { rateCount, rateHit } from '../middleware/rateLimit.js';
import { fmtDate } from '../utils/helpers.js';

/**
 * POST /api/verify-certificate
 * Body: { verificationNumber }
 * Response states mirror the PHP page exactly: valid | revoked | notfound | invalid | limited | unavailable
 */
export async function verifyCertificate(req, res) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  res.set('Pragma', 'no-cache');
  res.set('X-Robots-Tag', 'noindex, nofollow');

  const input = String(req.body?.verificationNumber ?? '').slice(0, 64);
  const normalised = certNormaliseCode(input);

  if (input === '' || input.length > 64 || !certCodeFormatOk(normalised)) {
    return res.json({
      state: 'invalid',
      message: 'Enter the verification number printed on your certificate: six digits (for example 482719), or the longer number on older certificates.',
    });
  }

  try {
    if ((await rateCount(req, 'verify', certVerifyWindowSeconds())) >= certVerifyMaxAttempts()) {
      return res.status(429).json({ state: 'limited', message: 'Too many attempts. Please wait a few minutes before trying again.' });
    }
    await rateHit(req, 'verify');
    const cert = await certFindByCode(normalised);
    if (!cert) return res.json({ state: 'notfound' });
    if (cert.status === 'Active') {
      return res.json({
        state: 'valid',
        certificate: {
          studentName: cert.studentName,
          courseTitle: cert.courseTitle,
          certificateNo: cert.certificateNo,
          issueDate: fmtDate(cert.issueDate),
        },
      });
    }
    return res.json({
      state: 'revoked',
      certificate: { certificateNo: cert.certificateNo, issueDate: fmtDate(cert.issueDate) },
    });
  } catch (err) {
    // A database failure is NOT "not found" — log without the code or student details.
    console.error('IPES certificate lookup unavailable:', err?.constructor?.name);
    res.status(503).json({ state: 'unavailable', message: 'We could not check your certificate right now. This does not mean the certificate is invalid. Please try again later.' });
  }
}
