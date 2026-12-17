import { useEffect, useState } from 'react';
import api from '../../api/client.js';

const KEYS = [
  ['institute_name', 'Institute name'],
  ['address', 'Address'],
  ['whatsapp_main', 'Main WhatsApp number (used for all enquiry links)'],
  ['phone_2', 'Additional phone/WhatsApp'],
  ['email', 'Email'],
  ['facebook', 'Facebook URL'],
  ['tiktok', 'TikTok URL'],
];

export default function Settings() {
  const [values, setValues] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.get('/admin/settings').then((d) => setValues(d.settings)).catch(() => {}); }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.put('/admin/settings', values);
      setMessage({ type: 'success', text: 'Settings saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  if (!values) return <p>Loading…</p>;

  return (
    <>
      <h1>Contact details and opening hours</h1>
      {message && <p className={`alert alert-${message.type}`} role="status">{message.text}</p>}
      <form className="form" onSubmit={onSubmit}>
        {KEYS.map(([k, label]) => (
          <div className="field" key={k}>
            <label htmlFor={k}>{label}</label>
            <input type="text" id={k} value={values[k] || ''} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
          </div>
        ))}
        <div className="field">
          <label htmlFor="hours">Opening hours (one per line: Day|Hours)</label>
          <textarea id="hours" value={values.hours || ''} onChange={(e) => setValues({ ...values, hours: e.target.value })} />
        </div>
        <button className="btn btn-teal" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
      </form>
    </>
  );
}
