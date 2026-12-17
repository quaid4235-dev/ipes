import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../api/client.js';

function fmtDateTime(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Karachi' });
}

export default function Applications() {
  const [params, setParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [data, setData] = useState(null);
  const [form, setForm] = useState({
    q: params.get('q') || '', courseId: params.get('courseId') || '', mode: params.get('mode') || '', status: params.get('status') || '',
  });

  useEffect(() => { api.get('/admin/courses').then((d) => setCourses(d.courses)).catch(() => {}); }, []);

  useEffect(() => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(form)) if (v) qs.set(k, v);
    if (params.get('page')) qs.set('page', params.get('page'));
    api.get(`/admin/applications?${qs.toString()}`).then(setData).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  function onFilter(e) {
    e.preventDefault();
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(form)) if (v) qs.set(k, v);
    setParams(qs);
  }
  function onReset() { setForm({ q: '', courseId: '', mode: '', status: '' }); setParams({}); }

  return (
    <>
      <h1>Applications</h1>
      <form className="filters" onSubmit={onFilter}>
        <div className="field"><label htmlFor="q">Search</label>
          <input type="text" id="q" value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })} placeholder="Name, phone, email, reference" />
        </div>
        <div className="field"><label htmlFor="course">Course</label>
          <select id="course" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
            <option value="">All</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="mode">Mode</label>
          <select id="mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
            <option value="">All</option><option>Physical</option><option>Online</option>
          </select>
        </div>
        <div className="field"><label htmlFor="status">Status</label>
          <select id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="">All</option><option>Pending</option><option>Approved</option><option>Rejected</option>
          </select>
        </div>
        <div className="actions">
          <button className="btn btn-teal btn-sm" type="submit">Filter</button>
          <button className="btn btn-outline-navy btn-sm" type="button" onClick={onReset}>Reset</button>
        </div>
      </form>

      {data && (
        <>
          <p>{data.applications.length ? `${data.totalPages > 1 ? 'Page ' + params.get('page' ?? 1) + ' of ' : ''}` : ''}{data.applications.length} application{data.applications.length === 1 ? '' : 's'} found.</p>
          {data.applications.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Photo</th><th>Reference</th><th>Name</th><th>Contact</th><th>Course</th><th>Mode</th><th>Status</th><th>Received</th></tr></thead>
                <tbody>
                  {data.applications.map((r) => (
                    <tr key={r._id}>
                      <td><img className="thumb" src={`/api/admin/applications/${r._id}/photo`} width="56" height="56" loading="lazy" alt={`Photo of ${r.fullName}`} /></td>
                      <td><Link to={`/admin/applications/${r._id}`}>{r.reference}</Link></td>
                      <td>{r.fullName}</td>
                      <td>{r.phone}<br />{r.email}</td>
                      <td>{r.course?.name}</td>
                      <td>{r.studyMode}</td>
                      <td><span className={`status st-${r.status}`}>{r.status}</span></td>
                      <td>{fmtDateTime(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="empty"><p>No applications match.</p></div>}
        </>
      )}
    </>
  );
}
