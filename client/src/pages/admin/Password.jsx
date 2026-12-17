import { useState } from 'react';
import api from '../../api/client.js';

export default function Password() {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setMessage(null);
    if (form.next.length < 12) return setMessage({ type: 'error', text: 'New password must be at least 12 characters.' });
    if (form.next !== form.confirm) return setMessage({ type: 'error', text: 'New passwords do not match.' });
    setSaving(true);
    try {
      await api.post('/admin/password', { currentPassword: form.current, newPassword: form.next });
      setMessage({ type: 'success', text: 'Password changed.' });
      setForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Change password</h1>
      {message && <p className={`alert alert-${message.type}`} role="status">{message.text}</p>}
      <form className="form" onSubmit={onSubmit}>
        <div className="field"><label htmlFor="current">Current password</label>
          <input type="password" id="current" required autoComplete="current-password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} />
        </div>
        <div className="field"><label htmlFor="new">New password (12+ characters)</label>
          <input type="password" id="new" required minLength="12" autoComplete="new-password" value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} />
        </div>
        <div className="field"><label htmlFor="confirm">Confirm new password</label>
          <input type="password" id="confirm" required minLength="12" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        </div>
        <button className="btn btn-teal" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Change password'}</button>
      </form>
    </>
  );
}
