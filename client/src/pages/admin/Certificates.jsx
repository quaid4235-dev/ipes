import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../api/client.js';

function fmtDate(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' });
}

export default function Certificates() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [status, setStatus] = useState(params.get('status') || '');
  const [data, setData] = useState(null);
  const [message, setMessage] = useState(null);

  function load() {
    const qs = new URLSearchParams();
    if (params.get('q')) qs.set('q', params.get('q'));
    if (params.get('status')) qs.set('status', params.get('status'));
    if (params.get('page')) qs.set('page', params.get('page'));
    api.get(`/admin/certificates?${qs.toString()}`).then(setData).catch(() => {});
  }
  useEffect(load, [params]);

  function onSearch(e) {
    e.preventDefault();
    const qs = {};
    if (q) qs.q = q;
    if (status) qs.status = status;
    setParams(qs);
  }
  function onReset() { setQ(''); setStatus(''); setParams({}); }

  function flash(type, text) { setMessage({ type, text }); setTimeout(() => setMessage(null), 4000); }

  async function revoke(c) {
    if (!window.confirm(`Revoke certificate ${c.certificateNo}? Public verification will show it as revoked. You can restore it later.`)) return;
    await api.post(`/admin/certificates/${c._id}/revoke`, {}).catch(() => {});
    flash('success', `Certificate ${c.certificateNo} revoked.`);
    load();
  }
  async function restore(c) {
    if (!window.confirm(`Restore certificate ${c.certificateNo}? It becomes valid again with the same verification number.`)) return;
    await api.post(`/admin/certificates/${c._id}/restore`, {}).catch(() => {});
    flash('success', `Certificate ${c.certificateNo} restored.`);
    load();
  }
  async function remove(c) {
    if (!window.confirm(`Permanently delete certificate ${c.certificateNo}? This cannot be undone.`)) return;
    await api.del(`/admin/certificates/${c._id}`).catch(() => {});
    flash('success', `Certificate ${c.certificateNo} deleted.`);
    load();
  }

  return (
    <>
      <div className="cm-top">
        <h1>Certificates</h1>
        <p className="cm-sub">Issue and manage student certificates.</p>
        <Link className="btn btn-teal" to="/admin/certificates/new">+ Issue Certificate</Link>
      </div>
      {message && <p className={`alert alert-${message.type}`} role="status">{message.text}</p>}
      <form className="cm-filters" onSubmit={onSearch} role="search" aria-label="Search certificates">
        <div className="field"><label htmlFor="q">Search student, certificate number or verification number</label>
          <input type="text" id="q" maxLength="80" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="field"><label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option><option>Active</option><option>Revoked</option>
          </select>
        </div>
        <div className="actions">
          <button className="btn btn-teal btn-sm" type="submit">Search</button>
          <button className="btn btn-outline-navy btn-sm" type="button" onClick={onReset}>Reset</button>
        </div>
      </form>

      {data && (
        data.certificates.length ? (
          <>
            <p className="cm-count">{data.certificates.length} certificate{data.certificates.length === 1 ? '' : 's'} on this page.</p>
            <div className="table-wrap" tabIndex="0" role="region" aria-label="Certificates table (scrolls sideways on small screens)">
              <table className="cm-table">
                <thead><tr><th>Student</th><th>Course</th><th>Certificate</th><th>Issue date</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {data.certificates.map((c) => (
                    <tr key={c._id}>
                      <td>{c.studentName}</td><td>{c.courseTitle}</td><td>{c.certificateNo}</td><td>{fmtDate(c.issueDate)}</td>
                      <td><span className={`cert-badge cert-badge--${c.status === 'Active' ? 'active' : 'revoked'}`}>{c.status}</span></td>
                      <td><div className="actions">
                        <Link className="cm-btn cm-btn--edit" to={`/admin/certificates/${c._id}`}>Edit</Link>
                        {c.status === 'Active'
                          ? <button className="cm-btn" type="button" onClick={() => revoke(c)}>Revoke</button>
                          : <button className="cm-btn" type="button" onClick={() => restore(c)}>Restore</button>}
                        <button className="cm-btn cm-btn--delete" type="button" onClick={() => remove(c)}>Delete</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.totalPages > 1 && (
              <nav className="pager" aria-label="Pagination">
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((n) => (
                  n === (parseInt(params.get('page'), 10) || 1)
                    ? <span key={n} className="cur" aria-current="page">{n}</span>
                    : <button key={n} type="button" className="link-btn" onClick={() => setParams({ ...Object.fromEntries(params), page: n })}>{n}</button>
                ))}
              </nav>
            )}
          </>
        ) : <div className="empty"><p><strong>No certificates found.</strong></p><p>Use “Issue Certificate” to create one. Each certificate gets its own verification number.</p></div>
      )}
      <p className="cm-note"><span aria-hidden="true">ⓘ</span> A student can hold multiple certificates. Each has a unique certificate number and verification number.</p>
    </>
  );
}
