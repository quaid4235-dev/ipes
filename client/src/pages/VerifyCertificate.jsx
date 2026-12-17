import { useRef, useState } from 'react';
import api from '../api/client.js';

export default function VerifyCertificate() {
  const [value, setValue] = useState('');
  const [emptyError, setEmptyError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // { state, message?, certificate? }
  const resultRef = useRef(null);
  const inputRef = useRef(null);

  async function onSubmit(e) {
    e.preventDefault();
    if (!value.trim()) {
      setEmptyError(true);
      inputRef.current?.focus();
      return;
    }
    setEmptyError(false);
    setLoading(true);
    setResult(null);
    try {
      const data = await api.post('/verify-certificate', { verificationNumber: value });
      setResult(data);
    } catch (err) {
      setResult(err.data || { state: 'unavailable', message: 'We could not check your certificate right now. This does not mean the certificate is invalid. Please try again later.' });
    } finally {
      setLoading(false);
      setTimeout(() => resultRef.current?.focus(), 0);
    }
  }

  return (
    <>
      <section className="page-head"><div className="container"><p className="eyebrow">Verification</p><h1>Verify a Certificate</h1></div></section>
      <section className="section"><div className="container article">
        <p>Enter the verification number printed on your IPES certificate to confirm it was issued by us.</p>
        <form id="cert-verify-form" className="form" onSubmit={onSubmit} aria-busy={loading} noValidate>
          <div className="field">
            <label htmlFor="verification_number">Verification number</label>
            <input
              ref={inputRef}
              type="text"
              id="verification_number"
              maxLength="64"
              autoComplete="off"
              value={value}
              onChange={(e) => { setValue(e.target.value); if (e.target.value.trim()) setEmptyError(false); }}
              aria-describedby={emptyError ? 'verification-help verification-error' : 'verification-help'}
              aria-invalid={emptyError}
            />
            <small id="verification-help">Six digits (for example 482719), or the longer number on older certificates.</small>
            {emptyError && <p className="cert-error-text" id="verification-error" role="alert">Enter the verification number printed on your certificate.</p>}
          </div>
          <button className="btn btn-teal" type="submit" disabled={loading}>{loading ? 'Verifying…' : 'Verify'}</button>
        </form>

        <div id="cert-result" ref={resultRef} tabIndex="-1">
          {result?.state === 'valid' && (
            <div className="cert-result cert-valid" role="status">
              <p className="alert alert-success"><strong>This certificate is valid.</strong></p>
              <dl className="meta">
                <dt>Name</dt><dd>{result.certificate.studentName}</dd>
                <dt>Course / Qualification</dt><dd>{result.certificate.courseTitle}</dd>
                <dt>Certificate number</dt><dd>{result.certificate.certificateNo}</dd>
                <dt>Issue date</dt><dd>{result.certificate.issueDate}</dd>
              </dl>
            </div>
          )}
          {result?.state === 'revoked' && (
            <div className="cert-result cert-revoked" role="status">
              <p className="alert alert-error"><strong>This certificate has been revoked.</strong></p>
              <dl className="meta">
                <dt>Certificate number</dt><dd>{result.certificate.certificateNo}</dd>
                <dt>Issue date</dt><dd>{result.certificate.issueDate}</dd>
              </dl>
              <p>Please contact IPES for more information.</p>
            </div>
          )}
          {result?.state === 'notfound' && (
            <p className="alert alert-error" role="status">We could not find a certificate with that verification number. Please check the number and try again, or contact IPES.</p>
          )}
          {result?.state === 'invalid' && (
            <p className="alert alert-error" role="alert">{result.message}</p>
          )}
          {result?.state === 'limited' && (
            <p className="alert alert-error" role="alert">{result.message}</p>
          )}
          {result?.state === 'unavailable' && (
            <p className="alert alert-error" role="alert">{result.message}</p>
          )}
        </div>
      </div></section>
    </>
  );
}
