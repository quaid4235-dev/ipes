import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';
import { getMediaUrl } from '../../utils/media.js';

function initials(name) {
  const cleaned = String(name).replace(/\b(Dr|Prof)\.?\s+/gi, '').replace(/\(.*?\)/g, '');
  const parts = cleaned.trim().split(/\s+/);
  return ((parts[0] || '')[0] + (parts[parts.length - 1] || '')[0]).toUpperCase();
}

export default function Instructors() {
  const [list, setList] = useState(null);
  function load() { api.get('/admin/instructors').then((d) => setList(d.instructors)).catch(() => setList([])); }
  useEffect(load, []);

  async function move(i, direction) { await api.post(`/admin/instructors/${i._id}/move`, { direction }).catch(() => {}); load(); }
  async function toggle(i) { await api.put(`/admin/instructors/${i._id}`, { isPublished: !i.isPublished }).catch(() => {}); load(); }
  async function remove(i) {
    if (!window.confirm('Delete this instructor? This cannot be undone.')) return;
    await api.del(`/admin/instructors/${i._id}`).catch(() => {});
    load();
  }

  return (
    <>
      <h1>Instructors</h1>
      <p><Link className="btn btn-teal" to="/admin/instructors/new">Add instructor</Link></p>
      {list === null ? <p>Loading…</p> : list.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Photo</th><th>Name</th><th>Role</th><th>Visibility</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((i) => (
                <tr key={i._id}>
                  <td>{i.photoPath ? <img className="thumb" src={getMediaUrl(i.photoPath)} width="56" height="56" alt={`Photo of ${i.name}`} /> : <span className="avatar-ph thumb">{initials(i.name)}</span>}</td>
                  <td>{i.name}</td>
                  <td>{i.role}</td>
                  <td><span className={`status st-${i.isPublished ? 'published' : 'draft'}`}>{i.isPublished ? 'Published' : 'Draft'}</span></td>
                  <td><div className="actions">
                    <Link className="btn btn-outline-navy btn-sm" to={`/admin/instructors/${i._id}`}>Edit</Link>
                    <button className="btn btn-outline-navy btn-sm" type="button" onClick={() => move(i, 'up')}>Move up</button>
                    <button className="btn btn-outline-navy btn-sm" type="button" onClick={() => move(i, 'down')}>Move down</button>
                    <button className="btn btn-outline-navy btn-sm" type="button" onClick={() => toggle(i)}>{i.isPublished ? 'Unpublish' : 'Publish'}</button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(i)}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="empty"><p>No instructors yet.</p></div>}
    </>
  );
}
