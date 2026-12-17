import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client.js';

function fmtDateTime(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Karachi' });
}

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  function load() {
    api.get(`/admin/applications/${id}`).then((d) => setApp(d.application)).catch(() => setApp(null));
  }
  useEffect(() => { load(); api.get('/admin/courses').then((d) => setCourses(d.courses)).catch(() => {}); }, [id]);

  async function onSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.put(`/admin/applications/${id}`, {
        status: app.status, adminNotes: app.adminNotes,
      });
      setMessage({ type: 'success', text: 'Application updated.' });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!window.confirm('Are you sure? This cannot be undone.')) return;
    await api.del(`/admin/applications/${id}`).catch(() => {});
    navigate('/admin/applications');
  }

  if (!app) return <p>Loading…</p>;

  return (
    <>
      <p><Link to="/admin/applications">← All applications</Link></p>
      <h1>Application {app.reference}</h1>
      {message && <p className={`alert alert-${message.type}`} role="status">{message.text}</p>}
      <div className="cols">
        <form className="form" onSubmit={onSave}>
          <p>Current status: <span className={`status st-${app.status}`}>{app.status}</span> · Received {fmtDateTime(app.createdAt)} · Consent given {fmtDateTime(app.consentAt)}</p>
          <div className="field"><label>Full name</label><p>{app.fullName}</p></div>
          <div className="field"><label>Phone / WhatsApp</label><p>{app.phone}</p></div>
          <div className="field"><label>Email</label><p>{app.email}</p></div>
          <div className="field"><label>Study mode</label><p>{app.studyMode}</p></div>
          <div className="field"><label>Course</label><p>{app.course?.name}</p></div>
          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" value={app.status} onChange={(e) => setApp({ ...app, status: e.target.value })}>
              <option>Pending</option><option>Approved</option><option>Rejected</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="admin_notes">Internal notes</label>
            <textarea id="admin_notes" value={app.adminNotes || ''} onChange={(e) => setApp({ ...app, adminNotes: e.target.value })} />
          </div>
          <button className="btn btn-teal" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        </form>
        <div>
          <img className="detail-photo" src={`/api/admin/applications/${id}/photo`} width="220" height="220" alt={`Applicant photo of ${app.fullName}`} />
          <div className="mt">
            <button className="btn btn-danger btn-sm" type="button" onClick={onDelete}>Delete application</button>
          </div>
          <p className="post-meta">Deleting also removes the stored photo and cannot be undone.</p>
        </div>
      </div>
    </>
  );
}
