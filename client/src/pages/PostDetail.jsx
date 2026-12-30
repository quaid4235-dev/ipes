
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';
import { sanitizeHtml } from '../utils/sanitize.js';

const API_ORIGIN = 'https://ipes-diht.onrender.com';

function getMediaUrl(url) {
  if (!url) return '';

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default function PostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setPost(null);
    setNotFound(false);

    api.get(`/posts/${slug}`)
      .then((d) => setPost(d.post))
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return (
      <section className="section">
        <div className="container">
          <h1>Post not found</h1>
          <p>That update does not exist or is not published.</p>
          <Link className="btn btn-outline-navy" to="/updates">
            ← All updates
          </Link>
        </div>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="section">
        <div className="container">
          <p>Loading…</p>
        </div>
      </section>
    );
  }

  const mediaUrl = getMediaUrl(post.mediaUrl);

  return (
    <section className="section">
      <div className="container article">
        <p className="crumbs">
          <Link to="/updates">← All updates</Link>
        </p>

        <h1>{post.title}</h1>

        <p className="post-meta">
          <time dateTime={post.publishedAt}>
            {post.publishedAtFmt}
          </time>
        </p>

        {post.mediaUrl && post.mediaType === 'image' && (
          <img
            className="post-media"
            src={mediaUrl}
            alt={post.mediaAlt || post.title}
          />
        )}

        {post.mediaUrl && post.mediaType === 'video' && (
          <video
            className="post-media"
            controls
            preload="metadata"
            playsInline
            aria-label={post.mediaAlt || post.title}
          >
            <source src={mediaUrl} />
          </video>
        )}

        {post.body && (
          <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.body) }} />
        )}
      </div>
    </section>
  );
}
