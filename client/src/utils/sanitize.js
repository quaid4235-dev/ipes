import DOMPurify from 'dompurify';

/**
 * Admin-authored HTML (post bodies, course details) is rendered with
 * dangerouslySetInnerHTML, so it must be sanitised first. Only a small
 * formatting allowlist survives; scripts, event handlers, iframes and
 * javascript: URLs are stripped by DOMPurify.
 */
export function sanitizeHtml(html) {
  return DOMPurify.sanitize(String(html || ''), {
    ALLOWED_TAGS: ['p','br','strong','b','em','i','u','s','a','ul','ol','li','h2','h3','h4','blockquote','code','pre','table','thead','tbody','tr','th','td','img','figure','figcaption','span','div','hr'],
    ALLOWED_ATTR: ['href','title','target','rel','src','alt','width','height','loading'],
    ALLOW_DATA_ATTR: false,
  });
}
