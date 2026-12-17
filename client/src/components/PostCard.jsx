import { Link } from 'react-router-dom';

export default function PostCard({ post }) {
  return (
    <article className="card post-card">
      {post.mediaUrl && post.mediaType === 'image' && (
        <img src={post.mediaUrl} loading="lazy" alt={post.mediaAlt || post.title} width="640" height="400" />
      )}
      {post.mediaUrl && post.mediaType === 'video' && (
        <video controls preload="metadata" playsInline aria-label={post.mediaAlt || post.title}>
          <source src={post.mediaUrl} />
        </video>
      )}
      <div className="post-body">
        <p className="post-meta">
          {post.isPinned && <><span className="badge-pin">Pinned</span>{' '}</>}
          <time dateTime={post.publishedAt}>{post.publishedAtFmt}</time>
        </p>
        <h3><Link to={`/updates/${post.slug}`}>{post.title}</Link></h3>
        <p>{post.excerpt}</p>
      </div>
    </article>
  );
}
