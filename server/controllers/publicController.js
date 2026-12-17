import Category from '../models/Category.js';
import Course from '../models/Course.js';
import Instructor from '../models/Instructor.js';
import Post from '../models/Post.js';
import { getSettings, waLink, hoursRows, excerpt, publicPostMediaUrl, fmtDate } from '../utils/helpers.js';

export async function getSettingsPublic(req, res, next) {
  try {
    const settings = await getSettings();
    res.json({ settings, hours: await hoursRows(), whatsappLink: await waLink() });
  } catch (err) { next(err); }
}

export async function listCategories(req, res, next) {
  try {
    const categories = await Category.find({ isActive: true }).sort('sortOrder').lean();
    res.json({ categories });
  } catch (err) { next(err); }
}

export async function listCourses(req, res, next) {
  try {
    const filter = { isActive: true };
    if (req.query.category) {
      const cat = await Category.findOne({ slug: req.query.category }).lean();
      filter.category = cat ? cat._id : null;
    }
    const courses = await Course.find(filter).populate('category', 'name slug').sort('sortOrder').lean();
    res.json({ courses });
  } catch (err) { next(err); }
}

export async function getCourse(req, res, next) {
  try {
    const course = await Course.findOne({ slug: req.params.slug, isActive: true }).populate('category', 'name slug').lean();
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    res.json({ course, whatsappLink: await waLink(course.name) });
  } catch (err) { next(err); }
}

export async function listInstructors(req, res, next) {
  try {
    const filter = { isPublished: true };
    if (req.query.featured === '1') filter.isFeatured = true;
    let q = Instructor.find(filter).sort('sortOrder');
    if (req.query.limit) q = q.limit(parseInt(req.query.limit, 10));
    const instructors = await q.lean();
    res.json({ instructors });
  } catch (err) { next(err); }
}

export async function listPosts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = 9;
    const filter = { status: 'published' };
    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ isPinned: -1, publishedAt: -1 }).skip((page - 1) * perPage).limit(perPage).lean(),
      Post.countDocuments(filter),
    ]);
    res.json({
      posts: posts.map((p) => ({ ...p, excerpt: excerpt(p.body), mediaUrl: publicPostMediaUrl(p), publishedAtFmt: fmtDate(p.publishedAt) })),
      page,
      totalPages: Math.max(1, Math.ceil(total / perPage)),
    });
  } catch (err) { next(err); }
}

export async function getPost(req, res, next) {
  try {
    const post = await Post.findOne({ slug: req.params.slug, status: 'published' }).lean();
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    res.json({ post: { ...post, mediaUrl: publicPostMediaUrl(post), publishedAtFmt: fmtDate(post.publishedAt) } });
  } catch (err) { next(err); }
}
