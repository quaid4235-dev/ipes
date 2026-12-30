import Post from '../../models/Post.js';
import { slugify } from '../../utils/helpers.js';
import { storePublicMedia, deletePublicMedia } from '../../utils/mediaStorage.js';

export async function listPosts(req, res, next) {
  try {
    const posts = await Post.find().sort({ isPinned: -1, createdAt: -1 }).lean();
    res.json({ posts });
  } catch (err) { next(err); }
}

export async function getPost(req, res, next) {
  try {
    const post = req.params.id ? await Post.findById(req.params.id).lean() : null;
    if (req.params.id && !post) return res.status(404).json({ error: 'Post not found.' });
    res.json({ post });
  } catch (err) { next(err); }
}

async function uniqueSlug(base, excludeId) {
  let slug = slugify(base);
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Post.exists({ slug, _id: { $ne: excludeId } })) { n += 1; slug = `${slugify(base)}-${n}`; }
  return slug;
}

export async function createPost(req, res, next) {
  try {
    const { title = '', body = '', status = 'draft', isPinned, mediaAlt = '' } = req.body;
    if (!title.trim()) return res.status(422).json({ errors: { title: 'Title is required.' } });
    const slug = await uniqueSlug(title);
    const mediaType = req.file ? (req.file.mimetype.startsWith('video') ? 'video' : 'image') : 'none';
    const mediaFile = req.file ? await storePublicMedia(req.file, 'posts') : null;
    const post = await Post.create({
      slug, title: title.trim(), body, status,
      isPinned: isPinned === '1' || isPinned === true,
      mediaType, mediaFile, mediaAlt,
      publishedAt: status === 'published' ? new Date() : null,
    });
    res.status(201).json({ ok: true, post });
  } catch (err) { next(err); }
}

export async function updatePost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    const { title, body, status, isPinned, mediaAlt, removeMedia } = req.body;
    if (title !== undefined) {
      post.title = title.trim();
      post.slug = await uniqueSlug(title, post._id);
    }
    if (body !== undefined) post.body = body;
    if (isPinned !== undefined) post.isPinned = isPinned === '1' || isPinned === true;
    if (mediaAlt !== undefined) post.mediaAlt = mediaAlt;
    if (status !== undefined && status !== post.status) {
      post.status = status;
      if (status === 'published' && !post.publishedAt) post.publishedAt = new Date();
    }
    if (removeMedia === '1' && post.mediaFile) {
      await deletePublicMedia(post.mediaFile);
      post.mediaType = 'none'; post.mediaFile = null; post.mediaAlt = null;
    }
    if (req.file) {
      const mediaFile = await storePublicMedia(req.file, 'posts');
      if (post.mediaFile) await deletePublicMedia(post.mediaFile);
      post.mediaType = req.file.mimetype.startsWith('video') ? 'video' : 'image';
      post.mediaFile = mediaFile;
    }
    await post.save();
    res.json({ ok: true, post });
  } catch (err) { next(err); }
}

export async function deletePost(req, res, next) {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (post?.mediaFile) await deletePublicMedia(post.mediaFile);
    res.json({ ok: !!post });
  } catch (err) { next(err); }
}
