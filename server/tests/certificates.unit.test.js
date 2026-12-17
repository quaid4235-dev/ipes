/**
 * Pure-logic tests for utils/certificates.js — no database connection required.
 * Run with: node --test tests/certificates.unit.test.js
 * (The companion certificates.integration.test.js exercises the DB-backed issue/verify/revoke
 * flow with mongodb-memory-server, which needs internet access to download the mongod binary
 * on first run — fine on a normal dev machine or CI, just not inside this sandbox.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  certNormaliseCode, certCodeFormatOk, certCodeIsShort, certCodeIsLegacy, certFormatCode,
  certNormaliseNumber, certNumberOk, certValidate, certNewVerificationCode,
} from '../utils/certificates.js';

test('six-digit code: normalisation leaves digits as typed, no letter substitution', () => {
  assert.equal(certNormaliseCode('482719'), '482719');
  assert.equal(certNormaliseCode(' 482-719 '), '482719');
  assert.equal(certCodeIsShort(certNormaliseCode('482719')), true);
  assert.equal(certCodeFormatOk(certNormaliseCode('482719')), true);
});

test('six-digit code: letters never substituted into a valid 6-char code', () => {
  const n = certNormaliseCode('48271O');
  assert.equal(n, '48271O');
  assert.equal(certCodeIsShort(n), false);
  assert.equal(certCodeFormatOk(n), false);
});

test('legacy 28-character code: O/I/L look-alikes substituted, IPES prefix stripped', () => {
  const legacyRaw = 'IPES-' + 'A1B2'.repeat(7);
  const n = certNormaliseCode(legacyRaw);
  assert.equal(n.length, 28);
  assert.equal(certCodeIsLegacy(n), true);
  assert.equal(certCodeFormatOk(n), true);
});

test('letters I, O, L map to 1, 0, 1 in legacy codes but never in six-digit codes', () => {
  const legacy = certNormaliseCode('IOL1' + '0'.repeat(24));
  assert.equal(legacy.slice(0, 4), '1011'); // I->1, O->0, L->1, 1 stays 1
});

test('certFormatCode: six-digit shown as-is; legacy grouped in 4s', () => {
  assert.equal(certFormatCode('482719'), '482719');
  const legacy = 'A'.repeat(28);
  assert.equal(certFormatCode(legacy), Array(7).fill('AAAA').join('-'));
});

test('certificate number normalisation and validation', () => {
  assert.equal(certNormaliseNumber(' ipes  2026 0001 '), 'IPES-2026-0001');
  assert.equal(certNumberOk('IPES-2026-0001'), true);
  assert.equal(certNumberOk('AB'), false);
  assert.equal(certNumberOk('-LEADING-HYPHEN'), false);
  assert.equal(certNumberOk('TRAILING-HYPHEN-'), false);
});

test('certNewVerificationCode always returns a 6-digit string in range', () => {
  for (let i = 0; i < 200; i++) {
    const code = certNewVerificationCode();
    assert.match(code, /^[0-9]{6}$/);
    assert.ok(Number(code) >= 100000 && Number(code) <= 999999);
  }
});

test('certValidate rejects a too-short name and an invalid date', async () => {
  const bad = await certValidate({ studentName: 'A', courseTitle: 'IELTS', certificateNo: '', issueDate: 'not-a-date', internalNotes: '' }, false);
  assert.ok(bad.studentName);
  assert.ok(bad.issueDate);
});

test('certValidate accepts a well-formed payload with no linked course', async () => {
  const ok = await certValidate({ studentName: 'Ayesha Khan', courseTitle: 'IELTS Preparation', certificateNo: '', issueDate: '2026-01-15', internalNotes: '' }, false);
  assert.deepEqual(ok, {});
});

test('certValidate requires a certificate number only when editing', async () => {
  const createErrors = await certValidate({ studentName: 'Bilal', courseTitle: 'IELTS', certificateNo: '', issueDate: '2026-01-01', internalNotes: '' }, false);
  assert.equal(createErrors.certificateNo, undefined);
  const editErrors = await certValidate({ studentName: 'Bilal', courseTitle: 'IELTS', certificateNo: '', issueDate: '2026-01-01', internalNotes: '' }, true);
  assert.ok(editErrors.certificateNo);
});

test('certValidate enforces the notes length limit', async () => {
  const tooLong = 'x'.repeat(5001);
  const errors = await certValidate({ studentName: 'Bilal', courseTitle: 'IELTS', certificateNo: '', issueDate: '2026-01-01', internalNotes: tooLong }, false);
  assert.ok(errors.internalNotes);
});
