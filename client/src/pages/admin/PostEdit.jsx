import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client.js';

const BLANK = { title: '', body: '', status: 'draft', isPinned: false, mediaAlt: '', mediaType: 'none', mediaFile: null };

export default function PostEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [p, setP] = useState(BLANK);
  const [mediaFile, setMediaFile] = useState(null);
  const [removeMedia, setRemoveMedia] = useState(false);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) api.get(`/admin/posts/${id}`).then((d) => setP(d.post)).catch(() => {});
  }, [id]);

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const form = new FormData();
      form.append('title', p.title);
      form.append('body', p.body || '');
      form.append('mediaAlt', p.mediaAlt || '');
      form.append('status', p.status);
      form.append('isPinned', p.isPinned ? '1' : '');
      if (removeMedia) form.append('removeMedia', '1');
      if (mediaFile) form.append('media', mediaFile);
      if (id) await api.put(`/admin/posts/${id}`, form, { isForm: true });
      else await api.post('/admin/posts', form, { isForm: true });
      navigate('/admin/posts');
    } catch (err) {
      setMessage(err.data?.errors?.title || err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>{id ? 'Edit post' : 'New post'}</h1>
      {message && <p className="alert alert-error" role="alert">{message}</p>}
      <form className="form" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input type="text" id="title" required maxLength="200" value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="body">Text / caption (blank line starts a new paragraph)</label>
          <textarea id="body" value={p.body || ''} onChange={(e) => setP({ ...p, body: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="media">Picture or video (JPG, PNG, WebP, MP4, WebM)</label>
          <input type="file" id="media" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(e) => setMediaFile(e.target.files?.[0] || null)} />
          {p.mediaFile && (
            <>
              <small>Current media: {p.mediaType}. Uploading a new file replaces it.</small>
              <label className="check"><input type="checkbox" checked={removeMedia} onChange={(e) => setRemoveMedia(e.target.checked)} /> Remove current media</label>
            </>
          )}
        </div>
        <div className="field">
          <label htmlFor="media_alt">Alt text / media description</label>
          <input type="text" id="media_alt" maxLength="300" value={p.mediaAlt || ''} onChange={(e) => setP({ ...p, mediaAlt: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={p.status} onChange={(e) => setP({ ...p, status: e.target.value })}>
            <option value="draft">Draft (private)</option>
            <option value="published">Published</option>
          </select>
        </div>
        <div className="field">
          <label className="check"><input type="checkbox" checked={p.isPinned} onChange={(e) => setP({ ...p, isPinned: e.target.checked })} /> Pin to the top</label>
        </div>
        <div className="actions">
          <button className="btn btn-teal" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          {id && p.status === 'published' && <a className="btn btn-outline-navy" href={`/updates/${p.slug}`} target="_blank" rel="noopener noreferrer">Preview</a>}
          <Link className="btn btn-outline-navy" to="/admin/posts">Cancel</Link>
        </div>
      </form>
    </>
  );
}
