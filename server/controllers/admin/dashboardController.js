import Application from '../../models/Application.js';
import Post from '../../models/Post.js';
import Course from '../../models/Course.js';
import Instructor from '../../models/Instructor.js';

export async function getDashboard(req, res, next) {
  try {
    const [applications, pending, approved, rejected, publishedPosts, draftPosts, activeCourses, publishedInstructors, recent] = await Promise.all([
      Application.countDocuments({}),
      Application.countDocuments({ status: 'Pending' }),
      Application.countDocuments({ status: 'Approved' }),
      Application.countDocuments({ status: 'Rejected' }),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'draft' }),
      Course.countDocuments({ isActive: true }),
      Instructor.countDocuments({ isPublished: true }),
      Application.find().populate('course', 'name').sort({ createdAt: -1 }).limit(8).select('-photoFile').lean(),
    ]);
    res.json({
      stats: {
        Applications: applications, Pending: pending, Approved: approved, Rejected: rejected,
        'Published posts': publishedPosts, 'Draft posts': draftPosts,
        'Active courses': activeCourses, 'Published instructors': publishedInstructors,
      },
      recent,
    });
  } catch (err) { next(err); }
}
