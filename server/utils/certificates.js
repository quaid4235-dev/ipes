/**
 * Certificate verification and management — ported from app/certificates.php (3rd update).
 * Pure helpers (normalisation, code generation) first; database operations follow.
 */
import crypto from 'crypto';
import mongoose from 'mongoose';
import Certificate from '../models/Certificate.js';
import CertificateIdentifier from '../models/CertificateIdentifier.js';
import CertificateSequence from '../models/CertificateSequence.js';
import Course from '../models/Course.js';

export const CERT_CODE_LENGTH = 28; // LEGACY verification codes: 28 Crockford-base32 characters
export const CERT_SHORT_CODE_LENGTH = 6; // NEW verification codes: six ASCII digits, e.g. 482719
export const CERT_CODE_PICK_ATTEMPTS = 50; // candidate codes tried per issue attempt before giving up
export const CERT_ISSUE_ATTEMPTS = 5; // whole-transaction retries after a uniqueness collision
export const CERT_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O, U (unused by the generator, kept for parity)

/* ---------- configurable limits (never above the schema field sizes) ---------- */
function limit(key, def, max) {
  const v = parseInt(process.env[key], 10);
  return Math.max(1, Math.min(Number.isFinite(v) ? v : def, max));
}
export const certMaxName = () => limit('CERT_NAME_MAX', 150, 150);
export const certMaxTitle = () => limit('CERT_TITLE_MAX', 190, 190);
export const certMaxNotes = () => limit('CERT_NOTES_MAX', 2000, 5000);
export const certVerifyMaxAttempts = () => limit('VERIFY_MAX_ATTEMPTS', 20, 500);
export const certVerifyWindowSeconds = () => limit('VERIFY_WINDOW_MINUTES', 10, 1440) * 60;

/* ---------- normalisation ---------- */
/** LEGACY normalisation (28-char codes): upper-case, drop separators, optional IPES prefix, O/I/L look-alikes. */
export function certNormaliseCodeLegacy(raw) {
  let s = String(raw).toUpperCase();
  s = s.replace(/[\s\-_.]+/g, '');
  if (s.length === CERT_CODE_LENGTH + 4 && s.startsWith('IPES')) s = s.slice(4);
  return s.replace(/O/g, '0').replace(/[IL]/g, '1');
}
/**
 * Normalises a typed verification number. Separators ignored. A six-character entry is returned
 * as typed (upper-cased) WITHOUT letter substitutions, so letters can never become a valid six-digit code.
 */
export function certNormaliseCode(raw) {
  const s = String(raw).toUpperCase().replace(/[\s\-_.]+/g, '');
  if (s.length === CERT_SHORT_CODE_LENGTH) return s;
  return certNormaliseCodeLegacy(raw);
}
export const certCodeIsShort = (normalised) => /^[0-9]{6}$/.test(normalised);
export const certCodeIsLegacy = (normalised) => /^[0-9A-HJKMNP-TV-Z]{28}$/.test(normalised);
export const certCodeFormatOk = (normalised) => certCodeIsShort(normalised) || certCodeIsLegacy(normalised);
/** Display/printing: six-digit codes shown as-is; legacy codes keep XXXX-XXXX-... grouping. */
export function certFormatCode(normalised) {
  const n = String(normalised).trim();
  if (certCodeIsShort(n)) return n;
  return (n.match(/.{1,4}/g) || [n]).join('-');
}

/** Certificate number: trim, upper-case, spaces/underscores become hyphens, repeated hyphens collapse. */
export function certNormaliseNumber(raw) {
  let s = String(raw).toUpperCase().trim();
  s = s.replace(/[\s_]+/g, '-');
  return s.replace(/-{2,}/g, '-');
}
export const certNumberOk = (n) => n.length >= 3 && n.length <= 40 && /^[A-Z0-9][A-Z0-9\-/.]*[A-Z0-9]$/.test(n);

/**
 * New verification code: a random six-digit number as a string (100000–999999).
 * It is an identifier printed on the certificate, NOT a secret: only ~900,000 values exist, so
 * collisions become possible as certificates accumulate. Uniqueness is enforced at issuance
 * (registry check + unique index + retry).
 */
export const certNewVerificationCode = () => String(crypto.randomInt(100000, 1000000));

/**
 * Picks a candidate not already in the identifier registry (so codes of deleted certificates are
 * never reused). Returns null after CERT_CODE_PICK_ATTEMPTS reserved candidates in a row.
 * `source` lets tests supply deterministic candidates; production uses certNewVerificationCode().
 */
export async function certPickUnreservedCode(source = null) {
  for (let i = 0; i < CERT_CODE_PICK_ATTEMPTS; i++) {
    const candidate = String(source ? source() : certNewVerificationCode());
    const reserved = await certRegistryLookup('verification_code', candidate);
    if (!reserved) return candidate;
  }
  return null;
}

/* ---------- public lookup ---------- */
/** Exact lookup by normalised code. Returns a plain object, or null when there is no such certificate. */
export async function certFindByCode(normalised) {
  const r = await Certificate.findOne(
    { verificationCode: normalised },
    { studentName: 1, courseTitle: 1, certificateNo: 1, issueDate: 1, status: 1 },
  ).lean();
  return r || null;
}

/* ---------- validation of admin input ---------- */
export function certCleanText(s) {
  return String(s).replace(/[\x00-\x1F\x7F]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Normalises `c` in place and returns { field: message } errors. `isEdit` requires a certificate number.
 * c = { studentName, courseId, courseTitle, certificateNo, issueDate, internalNotes }
 */
export async function certValidate(c, isEdit) {
  const e = {};
  c.studentName = certCleanText(c.studentName || '');
  const nameLen = [...c.studentName].length;
  if (nameLen < 2 || nameLen > certMaxName()) e.studentName = `Enter the student’s full name (2–${certMaxName()} characters).`;

  let courseName = null;
  if (c.courseId && mongoose.isValidObjectId(c.courseId)) {
    const course = await Course.findById(c.courseId).select('name').lean();
    if (course) courseName = course.name;
    else e.courseId = 'Choose a valid course, or leave the course list empty.';
  } else {
    c.courseId = null;
  }
  c.courseTitle = certCleanText(c.courseTitle || '');
  if (c.courseTitle === '' && courseName !== null) c.courseTitle = courseName;
  if (c.courseTitle === '' || [...c.courseTitle].length > certMaxTitle()) {
    e.courseTitle = `Enter the course or qualification title (up to ${certMaxTitle()} characters).`;
  }

  c.certificateNo = certNormaliseNumber(c.certificateNo || '');
  if (c.certificateNo === '') {
    if (isEdit) e.certificateNo = 'The certificate number cannot be empty.';
  } else if (!certNumberOk(c.certificateNo)) {
    e.certificateNo = 'Use 3–40 letters, digits, hyphens, dots or slashes, for example IPES-2026-0001.';
  }

  const d = String(c.issueDate || '');
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
  const min = new Date('1990-01-01');
  const max = new Date();
  max.setFullYear(max.getFullYear() + 1);
  if (!valid || new Date(d) < min || new Date(d) > max) e.issueDate = 'Enter a valid issue date.';

  c.internalNotes = String(c.internalNotes || '').replace(/\0/g, '').trim();
  if ([...c.internalNotes].length > certMaxNotes()) e.internalNotes = `Notes can be up to ${certMaxNotes()} characters.`;

  return e;
}

/* ---------- identifier registry and numbering ---------- */
export async function certRegistryLookup(type, identifier) {
  const r = await CertificateIdentifier.findOne({ identifierType: type, identifier }).lean();
  return r || null;
}

/** Allocates the next IPES-YYYY-NNNN number. Call inside the issuing flow. */
export async function certAllocateNumber(year) {
  for (let i = 0; i < 200; i++) {
    const seq = await CertificateSequence.findOneAndUpdate(
      { seqYear: year },
      { $inc: { lastNumber: 1 } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
    const candidate = `IPES-${year}-${String(seq.lastNumber).padStart(4, '0')}`;
    const reserved = await certRegistryLookup('certificate_no', candidate);
    if (!reserved) return candidate; // skip numbers typed in manually before
  }
  throw new Error('Could not allocate a certificate number');
}
/** Preview of the next automatic number (does not allocate). */
export async function certPeekNextNumber(year) {
  const seq = await CertificateSequence.findOne({ seqYear: year }).lean();
  const n = seq ? seq.lastNumber : 0;
  return `IPES-${year}-${String(n + 1).padStart(4, '0')}`;
}

/* ---------- create / update / status / delete ---------- */
export const CERT_MSG_DUPLICATE =
  'That certificate number is already in use, or was used before by a certificate that has since been deleted. Numbers are never reused. Please choose another.';

function transactionUnsupported(err) {
  const message = `${err?.message || ''} ${err?.cause?.message || ''}`.toLowerCase();
  return message.includes('retryable writes')
    || message.includes('transaction numbers only allowed')
    || message.includes('replica set')
    || message.includes('transactions are not supported');
}

async function certIssueStandalone(c, codeSource) {
  for (let attempt = 0; attempt < CERT_ISSUE_ATTEMPTS; attempt++) {
    const number = c.certificateNo !== '' ? c.certificateNo : await certAllocateNumber(new Date(c.issueDate).getFullYear());
    if (await certRegistryLookup('certificate_no', number)) return { error: CERT_MSG_DUPLICATE };

    const code = await certPickUnreservedCode(codeSource);
    if (code === null) return { error: `No unused six-digit verification number could be found after ${CERT_CODE_PICK_ATTEMPTS} tries. Nothing was saved. Please try again.` };

    let doc;
    try {
      [doc] = await Certificate.create([{
        studentName: c.studentName,
        course: c.courseId || null,
        courseTitle: c.courseTitle,
        certificateNo: number,
        verificationCode: code,
        issueDate: c.issueDate,
        status: 'Active',
        internalNotes: c.internalNotes || null,
      }]);
      await CertificateIdentifier.create([
        { identifierType: 'certificate_no', identifier: number, certificateId: doc._id },
        { identifierType: 'verification_code', identifier: code, certificateId: doc._id },
      ]);
      return { id: doc._id };
    } catch (err) {
      if (doc?._id) {
        await CertificateIdentifier.deleteMany({ certificateId: doc._id }).catch(() => {});
        await Certificate.deleteOne({ _id: doc._id }).catch(() => {});
      }
      if (err?.code === 11000) {
        if (c.certificateNo !== '' && await certRegistryLookup('certificate_no', c.certificateNo)) return { error: CERT_MSG_DUPLICATE };
        continue;
      }
      throw err;
    }
  }
  return { error: `The certificate could not be saved after ${CERT_ISSUE_ATTEMPTS} attempts because the new numbers kept clashing with existing ones. Nothing was saved. Please try again.` };
}

/**
 * Issues a certificate. Returns { id } on success, or { error } with nothing saved on failure.
 * `codeSource` is for tests only.
 */
export async function certIssue(c, codeSource = null) {
  for (let attempt = 0; attempt < CERT_ISSUE_ATTEMPTS; attempt++) {
    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      const number = c.certificateNo !== '' ? c.certificateNo : await certAllocateNumber(new Date(c.issueDate).getFullYear());
      if (await certRegistryLookup('certificate_no', number)) {
        await session.abortTransaction();
        return { error: CERT_MSG_DUPLICATE };
      }
      const code = await certPickUnreservedCode(codeSource);
      if (code === null) {
        await session.abortTransaction();
        return { error: `No unused six-digit verification number could be found after ${CERT_CODE_PICK_ATTEMPTS} tries. Nothing was saved. Please try again.` };
      }
      const [doc] = await Certificate.create(
        [{
          studentName: c.studentName,
          course: c.courseId || null,
          courseTitle: c.courseTitle,
          certificateNo: number,
          verificationCode: code,
          issueDate: c.issueDate,
          status: 'Active',
          internalNotes: c.internalNotes || null,
        }],
        { session, ordered: true },
      );
      await CertificateIdentifier.create(
        [
          { identifierType: 'certificate_no', identifier: number, certificateId: doc._id },
          { identifierType: 'verification_code', identifier: code, certificateId: doc._id },
        ],
        { session, ordered: true },
      );
      await session.commitTransaction();
      return { id: doc._id };
    } catch (err) {
      await session.abortTransaction().catch(() => {});
      if (transactionUnsupported(err)) {
        try {
          return await certIssueStandalone(c, codeSource);
        } catch (standaloneErr) {
          console.error('IPES standalone certificate issue failed:', {
            name: standaloneErr?.name,
            code: standaloneErr?.code,
            message: standaloneErr?.message,
          });
          return { error: 'The certificate could not be saved. Nothing was changed. Please try again.' };
        }
      }
      if (err.code === 11000) {
        // duplicate key — e.g. two simultaneous requests chose the same code/number: retry with a fresh one
        if (c.certificateNo !== '' && (await certRegistryLookup('certificate_no', c.certificateNo))) {
          return { error: CERT_MSG_DUPLICATE };
        }
        continue;
      }
      console.error('IPES certificate issue failed:', { name: err?.name, code: err?.code, message: err?.message });
      return { error: 'The certificate could not be saved. Nothing was changed. Please try again.' };
    } finally {
      session.endSession();
    }
  }
  return { error: `The certificate could not be saved after ${CERT_ISSUE_ATTEMPTS} attempts because the new numbers kept clashing with existing ones. Nothing was saved. Please try again.` };
}

/** Updates editable fields. The verification code is never changed here. */
export async function certUpdate(id, c) {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const cur = await Certificate.findById(id).session(session);
    if (!cur) {
      await session.abortTransaction();
      return { error: 'That certificate no longer exists.' };
    }
    if (c.certificateNo !== cur.certificateNo) {
      const reg = await certRegistryLookup('certificate_no', c.certificateNo);
      if (reg && String(reg.certificateId) !== String(id)) {
        await session.abortTransaction();
        return { error: CERT_MSG_DUPLICATE };
      }
      if (!reg) await CertificateIdentifier.create([{ identifierType: 'certificate_no', identifier: c.certificateNo, certificateId: id }], { session });
    }
    cur.studentName = c.studentName;
    cur.course = c.courseId || null;
    cur.courseTitle = c.courseTitle;
    cur.certificateNo = c.certificateNo;
    cur.issueDate = c.issueDate;
    cur.internalNotes = c.internalNotes || null;
    await cur.save({ session });
    await session.commitTransaction();
    return { ok: true };
  } catch (err) {
    await session.abortTransaction().catch(() => {});
    if (err.code === 11000) return { error: CERT_MSG_DUPLICATE };
    console.error('IPES certificate update failed:', err);
    return { error: 'Could not save the changes. Nothing was changed. Please try again.' };
  } finally {
    session.endSession();
  }
}

export async function certSetStatus(id, status) {
  const query = status === 'Revoked'
    ? { _id: id, status: 'Active' }
    : { _id: id, status: 'Revoked' };
  const update = status === 'Revoked'
    ? { status: 'Revoked', revokedAt: new Date() }
    : { status: 'Active', revokedAt: null };
  const r = await Certificate.updateOne(query, update);
  return r.modifiedCount > 0;
}
/** Permanently deletes one certificate. Its identifiers stay reserved in certificate_identifiers. */
export async function certDelete(id) {
  const r = await Certificate.deleteOne({ _id: id });
  return r.deletedCount > 0;
}
export const certGet = (id) => Certificate.findById(id).lean();
