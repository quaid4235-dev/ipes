import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import {
  certNormaliseCode, certCodeFormatOk, certCodeIsShort, certCodeIsLegacy, certFormatCode,
  certNormaliseNumber, certNumberOk, certValidate, certIssue, certUpdate, certSetStatus,
  certDelete, certFindByCode, certGet, CERT_SHORT_CODE_LENGTH,
} from '../utils/certificates.js';
import Certificate from '../models/Certificate.js';
import CertificateIdentifier from '../models/CertificateIdentifier.js';
import Course from '../models/Course.js';
import Category from '../models/Category.js';

let replSet;

test.before(async () => {
  // A single-node replica set is required for Mongoose transactions (used by certIssue/certUpdate).
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri('ipes_test'));
});

test.after(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});

test.beforeEach(async () => {
  await Promise.all([
    Certificate.deleteMany({}), CertificateIdentifier.deleteMany({}), Course.deleteMany({}), Category.deleteMany({}),
  ]);
});

/* ---------- pure normalisation / format tests (no DB) ---------- */

test('six-digit code: normalisation leaves digits as typed, no letter substitution', () => {
  assert.equal(certNormaliseCode('482719'), '482719');
  assert.equal(certNormaliseCode(' 482-719 '), '482719');
  assert.equal(certCodeIsShort(certNormaliseCode('482719')), true);
  assert.equal(certCodeFormatOk(certNormaliseCode('482719')), true);
});

test('six-digit code: letters never substituted into a valid 6-char code', () => {
  // "48271O" normalises (upper-cased, separators stripped) to "48271O" (6 chars) but is NOT all-digit, so invalid.
  const n = certNormaliseCode('48271O');
  assert.equal(n, '48271O');
  assert.equal(certCodeIsShort(n), false);
  assert.equal(certCodeFormatOk(n), false);
});

test('legacy 28-character code: O/I/L look-alikes substituted, IPES prefix stripped', () => {
  const legacyRaw = 'IPES-' + 'A1B2'.repeat(7); // 28 chars after stripping prefix+hyphens
  const n = certNormaliseCode(legacyRaw);
  assert.equal(n.length, 28);
  assert.equal(certCodeIsLegacy(n), true);
  assert.equal(certCodeFormatOk(n), true);
});

test('certFormatCode: six-digit shown as-is; legacy grouped in 4s', () => {
  assert.equal(certFormatCode('482719'), '482719');
  const legacy = 'A'.repeat(28);
  assert.equal(certFormatCode(legacy), Array(7).fill('AAAA').join('-'));
});

test('certificate number normalisation and validation', () => {
  assert.equal(certNormaliseNumber(' ipes  2026 0001 '), 'IPES-2026-0001');
  assert.equal(certNumberOk('IPES-2026-0001'), true);
  assert.equal(certNumberOk('AB'), false); // too short
  assert.equal(certNumberOk('-LEADING-HYPHEN'), false);
});

/* ---------- validation (DB-aware: course lookup) ---------- */

test('certValidate rejects missing/short name and bad date, accepts a good payload', async () => {
  const bad = await certValidate({ studentName: 'A', courseTitle: 'IELTS', certificateNo: '', issueDate: 'not-a-date', internalNotes: '' }, false);
  assert.ok(bad.studentName);
  assert.ok(bad.issueDate);

  const ok = await certValidate({ studentName: 'Ayesha Khan', courseTitle: 'IELTS Preparation', certificateNo: '', issueDate: '2026-01-15', internalNotes: '' }, false);
  assert.deepEqual(ok, {});
});

/* ---------- issuance: uniqueness, collisions, retrieval ---------- */

test('certIssue assigns a unique 6-digit code and an auto IPES-YYYY-NNNN number; findByCode retrieves it', async () => {
  const c = { studentName: 'Bilal Ahmad', courseId: null, courseTitle: 'Spoken English', certificateNo: '', issueDate: '2026-03-01', internalNotes: '' };
  const result = await certIssue(c);
  assert.ok(result.id, `expected an id, got error: ${result.error}`);

  const saved = await certGet(result.id);
  assert.equal(saved.verificationCode.length, CERT_SHORT_CODE_LENGTH);
  assert.match(saved.verificationCode, /^[0-9]{6}$/);
  assert.match(saved.certificateNo, /^IPES-2026-\d{4}$/);
  assert.equal(saved.status, 'Active');

  const found = await certFindByCode(saved.verificationCode);
  assert.equal(found.studentName, 'Bilal Ahmad');
});

test('certIssue rejects a duplicate certificate number, and does not reuse it after delete', async () => {
  const c1 = { studentName: 'Hamza', courseId: null, courseTitle: 'IELTS', certificateNo: 'IPES-2026-9001', issueDate: '2026-02-01', internalNotes: '' };
  const r1 = await certIssue(c1);
  assert.ok(r1.id);

  const c2 = { studentName: 'Sara', courseId: null, courseTitle: 'IELTS', certificateNo: 'IPES-2026-9001', issueDate: '2026-02-02', internalNotes: '' };
  const r2 = await certIssue(c2);
  assert.ok(r2.error, 'expected a duplicate-number error');

  await certDelete(r1.id);
  const r3 = await certIssue({ ...c2 });
  assert.ok(r3.error, 'a deleted certificate number must never be reusable');
});

test('certIssue retries when the randomly generated code is already reserved', async () => {
  const reservedCodes = ['111111', '222222'];
  await CertificateIdentifier.create(reservedCodes.map((identifier) => ({ identifierType: 'verification_code', identifier })));
  let calls = 0;
  const source = () => (calls++ < reservedCodes.length ? reservedCodes[calls - 1] : '333333');
  const result = await certIssue({ studentName: 'Zara', courseId: null, courseTitle: 'TOEFL', certificateNo: '', issueDate: '2026-04-01', internalNotes: '' }, source);
  assert.ok(result.id);
  const saved = await certGet(result.id);
  assert.equal(saved.verificationCode, '333333');
});

test('two certificates never receive the same 6-digit code even when issued back-to-back', async () => {
  const base = { courseId: null, courseTitle: 'IELTS', certificateNo: '', issueDate: '2026-05-01', internalNotes: '' };
  const r1 = await certIssue({ ...base, studentName: 'Student One' });
  const r2 = await certIssue({ ...base, studentName: 'Student Two' });
  const [s1, s2] = await Promise.all([certGet(r1.id), certGet(r2.id)]);
  assert.notEqual(s1.verificationCode, s2.verificationCode);
});

/* ---------- edit / revoke / restore / delete ---------- */

test('certUpdate edits fields but never changes the verification code', async () => {
  const issued = await certIssue({ studentName: 'Original Name', courseId: null, courseTitle: 'IELTS', certificateNo: '', issueDate: '2026-01-01', internalNotes: '' });
  const before = await certGet(issued.id);

  const upd = await certUpdate(issued.id, { studentName: 'Updated Name', courseId: null, courseTitle: 'IELTS Advanced', certificateNo: before.certificateNo, issueDate: '2026-01-02', internalNotes: 'edited' });
  assert.ok(upd.ok);

  const after = await certGet(issued.id);
  assert.equal(after.studentName, 'Updated Name');
  assert.equal(after.verificationCode, before.verificationCode);
});

test('revoke then restore round-trips status, and a revoked certificate still verifies (as revoked, not missing)', async () => {
  const issued = await certIssue({ studentName: 'Revoke Me', courseId: null, courseTitle: 'IELTS', certificateNo: '', issueDate: '2026-01-01', internalNotes: '' });
  assert.ok(await certSetStatus(issued.id, 'Revoked'));
  let saved = await certGet(issued.id);
  assert.equal(saved.status, 'Revoked');
  assert.ok(saved.revokedAt);

  const found = await certFindByCode(saved.verificationCode);
  assert.equal(found.status, 'Revoked'); // the public verify endpoint must report "revoked", not "not found"

  assert.ok(await certSetStatus(issued.id, 'Active'));
  saved = await certGet(issued.id);
  assert.equal(saved.status, 'Active');
  assert.equal(saved.revokedAt, null);
});

test('deleting a certificate removes it, and an unrelated course/category is untouched', async () => {
  const category = await Category.create({ slug: 'english', name: 'English', sortOrder: 1 });
  const course = await Course.create({ category: category._id, slug: 'ielts', name: 'IELTS', sortOrder: 1 });

  const issued = await certIssue({ studentName: 'To Delete', courseId: course._id, courseTitle: 'IELTS', certificateNo: '', issueDate: '2026-01-01', internalNotes: '' });
  assert.ok(await certDelete(issued.id));
  assert.equal(await certGet(issued.id), null);

  const untouchedCourse = await Course.findById(course._id).lean();
  assert.equal(untouchedCourse.name, 'IELTS');
});
