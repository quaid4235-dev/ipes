
import { Link } from 'react-router-dom';
import { getMediaUrl } from '../utils/media.js';


export default function PostCard({ post }) {
  const imageUrl = getMediaUrl(post.mediaUrl);

  return (
    <article className="card post-card">
      {post.mediaUrl && post.mediaType === 'image' && (
        <img
          src={imageUrl}
          loading="lazy"
          alt={post.mediaAlt || post.title}
          width="640"
          height="400"
        />
      )}

      {post.mediaUrl && post.mediaType === 'video' && (
        <video
          controls
          preload="metadata"
          playsInline
          aria-label={post.mediaAlt || post.title}
        >
          <source src={imageUrl} />
        </video>
      )}

      <div className="post-body">
        <p className="post-meta">
          {post.isPinned && (
            <>
              <span className="badge-pin">Pinned</span>{' '}
            </>
          )}

          <time dateTime={post.publishedAt}>
            {post.publishedAtFmt}
          </time>
        </p>

        <h3>
          <Link to={`/updates/${post.slug}`}>
            {post.title}
          </Link>
        </h3>

        <p>{post.excerpt}</p>
      </div>
    </article>
  );
}
