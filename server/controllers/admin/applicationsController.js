import fs from 'fs';
import path from 'path';
import Application from '../../models/Application.js';
import { fetchPrivateMedia } from '../../utils/mediaStorage.js';

const PRIVATE_APPLICANTS_DIR = path.resolve('uploads/applicants');

export async function listApplications(req, res, next) {
  try {
    const { status, courseId, mode, q } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = 20;
    const filter = {};
    if (status) filter.status = status;
    if (courseId) filter.course = courseId;
    if (mode === 'Physical' || mode === 'Online') filter.studyMode = mode;
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ fullName: rx }, { phone: rx }, { email: rx }, { reference: rx }];
    }
    const [applications, total] = await Promise.all([
      Application.find(filter).populate('course', 'name').sort({ createdAt: -1 }).skip((page - 1) * perPage).limit(perPage).lean(),
      Application.countDocuments(filter),
    ]);
    const stats = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    res.json({
      applications: applications.map(({ photoFile, ...a }) => a), // never expose the private filename directly
      page,
      totalPages: Math.max(1, Math.ceil(total / perPage)),
      stats: Object.fromEntries(stats.map((s) => [s._id, s.count])),
    });
  } catch (err) { next(err); }
}

export async function getApplication(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).populate('course', 'name').lean();
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    const { photoFile, ...safe } = application;
    res.json({ application: { ...safe, hasPhoto: !!photoFile } });
  } catch (err) { next(err); }
}

/** GET /api/admin/applications/:id/photo — streams the applicant photo; never a public URL (mirrors admin/photo.php). */
export async function getApplicationPhoto(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).lean();
    if (!application?.photoFile) return res.status(404).end();
    const privateMedia = await fetchPrivateMedia(application.photoFile);
    if (privateMedia) {
      res.set('Content-Type', privateMedia.contentType);
      res.set('Cache-Control', 'private, no-store');
      return res.send(privateMedia.buffer);
    }
    const filePath = path.join(PRIVATE_APPLICANTS_DIR, path.basename(application.photoFile));
    if (!fs.existsSync(filePath)) return res.status(404).end();
    res.sendFile(filePath);
  } catch (err) { next(err); }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    const { status, adminNotes } = req.body;
    const update = {};
    if (status && ['Pending', 'Approved', 'Rejected'].includes(status)) update.status = status;
    if (adminNotes !== undefined) update.adminNotes = adminNotes;
    const application = await Application.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after' }).select('-photoFile');
    res.json({ ok: !!application, application });
  } catch (err) { next(err); }
}
