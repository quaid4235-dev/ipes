import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client.js';

const MODES = ['Physical and Online', 'Physical', 'Online'];
const BLANK = { name: '', role: '', qualifications: '', bio: '', subjects: '', teachingModes: 'Physical and Online', photoPath: null, isFeatured: true, isPublished: true };

export default function InstructorEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [i, setI] = useState(BLANK);
  const [photoFile, setPhotoFile] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) api.get(`/admin/instructors/${id}`).then((d) => setI(d.instructor)).catch(() => {});
  }, [id]);

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const form = new FormData();
      form.append('name', i.name);
      form.append('role', i.role);
      form.append('qualifications', i.qualifications || '');
      form.append('bio', i.bio || '');
      form.append('subjects', i.subjects || '');
      form.append('teachingModes', i.teachingModes);
      form.append('isFeatured', i.isFeatured ? '1' : '');
      form.append('isPublished', i.isPublished ? '1' : '');
      if (removePhoto) form.append('removePhoto', '1');
      if (photoFile) form.append('photo', photoFile);
      if (id) await api.put(`/admin/instructors/${id}`, form, { isForm: true });
      else await api.post('/admin/instructors', form, { isForm: true });
      navigate('/admin/instructors');
    } catch (err) {
      setMessage(err.data?.errors?.name || err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>{id ? 'Edit instructor' : 'Add instructor'}</h1>
      {message && <p className="alert alert-error" role="alert">{message}</p>}
      <form className="form" onSubmit={onSubmit}>
        <div className="field"><label htmlFor="name">Name</label><input type="text" id="name" required value={i.name} onChange={(e) => setI({ ...i, name: e.target.value })} /></div>
        <div className="field"><label htmlFor="role">Role</label><input type="text" id="role" required value={i.role} onChange={(e) => setI({ ...i, role: e.target.value })} /></div>
        <div className="field"><label htmlFor="qualifications">Qualifications</label><textarea id="qualifications" value={i.qualifications || ''} onChange={(e) => setI({ ...i, qualifications: e.target.value })} /></div>
        <div className="field"><label htmlFor="bio">Short biography</label><textarea id="bio" value={i.bio || ''} onChange={(e) => setI({ ...i, bio: e.target.value })} /></div>
        <div className="field"><label htmlFor="subjects">Subjects</label><input type="text" id="subjects" value={i.subjects || ''} onChange={(e) => setI({ ...i, subjects: e.target.value })} /></div>
        <div className="field">
          <label htmlFor="teaching_modes">Teaching mode</label>
          <select id="teaching_modes" value={i.teachingModes} onChange={(e) => setI({ ...i, teachingModes: e.target.value })}>
            {MODES.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="photo">Photo (JPG, PNG or WebP; square crop with the face centred works best)</label>
          <input type="file" id="photo" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
          {i.photoPath && <label className="check"><input type="checkbox" checked={removePhoto} onChange={(e) => setRemovePhoto(e.target.checked)} /> Remove current photo</label>}
        </div>
        <div className="field"><label className="check"><input type="checkbox" checked={i.isFeatured} onChange={(e) => setI({ ...i, isFeatured: e.target.checked })} /> Show on the homepage</label></div>
        <div className="field"><label className="check"><input type="checkbox" checked={i.isPublished} onChange={(e) => setI({ ...i, isPublished: e.target.checked })} /> Published</label></div>
        <div className="actions">
          <button className="btn btn-teal" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          <Link className="btn btn-outline-navy" to="/admin/instructors">Cancel</Link>
        </div>
      </form>
    </>
  );
}
