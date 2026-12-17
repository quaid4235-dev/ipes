import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';

function fmtDateTime(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Karachi' });
}

export default function Posts() {
  const [posts, setPosts] = useState(null);

  function load() { api.get('/admin/posts').then((d) => setPosts(d.posts)).catch(() => setPosts([])); }
  useEffect(load, []);

  async function togglePublish(p) {
    await api.put(`/admin/posts/${p._id}`, { status: p.status === 'published' ? 'draft' : 'published' }).catch(() => {});
    load();
  }
  async function togglePin(p) {
    await api.put(`/admin/posts/${p._id}`, { isPinned: !p.isPinned }).catch(() => {});
    load();
  }
  async function remove(p) {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    await api.del(`/admin/posts/${p._id}`).catch(() => {});
    load();
  }

  return (
    <>
      <h1>Posts</h1>
      <p><Link className="btn btn-teal" to="/admin/posts/new">New post</Link></p>
      {posts === null ? <p>Loading…</p> : posts.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Media</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p._id}>
                  <td>{p.title}{p.isPinned && <span className="badge-pin"> Pinned</span>}</td>
                  <td>{p.mediaType}</td>
                  <td><span className={`status st-${p.status}`}>{p.status}</span></td>
                  <td>{fmtDateTime(p.publishedAt || p.createdAt)}</td>
                  <td><div className="actions">
                    <Link className="btn btn-outline-navy btn-sm" to={`/admin/posts/${p._id}`}>Edit</Link>
                    {p.status === 'published' && <a className="btn btn-outline-navy btn-sm" href={`/updates/${p.slug}`} target="_blank" rel="noopener noreferrer">Preview</a>}
                    <button className="btn btn-outline-navy btn-sm" type="button" onClick={() => togglePublish(p)}>{p.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                    <button className="btn btn-outline-navy btn-sm" type="button" onClick={() => togglePin(p)}>{p.isPinned ? 'Unpin' : 'Pin'}</button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(p)}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="empty"><p>No posts yet. Create your first post.</p></div>}
    </>
  );
}
