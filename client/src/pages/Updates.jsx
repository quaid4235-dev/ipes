import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client.js';
import PostCard from '../components/PostCard.jsx';

export default function Updates() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  const [data, setData] = useState(null);

  useEffect(() => { api.get(`/posts?page=${page}`).then(setData).catch(() => setData({ posts: [], totalPages: 1 })); }, [page]);

  return (
    <>
      <section className="page-head"><div className="container"><p className="eyebrow">News</p><h1>Latest updates</h1></div></section>
      <section className="section"><div className="container">
        {!data ? <p>Loading…</p> : data.posts.length ? (
          <>
            <div className="grid g3">{data.posts.map((p) => <PostCard key={p._id} post={p} />)}</div>
            {data.totalPages > 1 && (
              <nav className="pager" aria-label="Pagination">
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((n) => (
                  n === page
                    ? <span key={n} className="cur" aria-current="page">{n}</span>
                    : <Link key={n} to={`/updates?page=${n}`}>{n}</Link>
                ))}
              </nav>
            )}
          </>
        ) : (
          <div className="empty"><p><strong>No updates yet.</strong></p><p>Notices and news from IPES will appear here once published.</p></div>
        )}
      </div></section>
    </>
  );
}
