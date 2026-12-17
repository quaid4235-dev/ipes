import path from 'path';
import Instructor from '../../models/Instructor.js';
import { safeUnlink } from '../../middleware/upload.js';

const INSTRUCTORS_DIR = path.resolve('uploads/instructors');

export async function listInstructors(req, res, next) {
  try {
    const instructors = await Instructor.find().sort('sortOrder').lean();
    res.json({ instructors });
  } catch (err) { next(err); }
}

export async function getInstructor(req, res, next) {
  try {
    const instructor = req.params.id ? await Instructor.findById(req.params.id).lean() : null;
    if (req.params.id && !instructor) return res.status(404).json({ error: 'Instructor not found.' });
    res.json({ instructor });
  } catch (err) { next(err); }
}

function fieldsFromBody(body) {
  const { name, role, qualifications, bio, subjects, teachingModes, isFeatured, isPublished, sortOrder } = body;
  const out = {};
  if (name !== undefined) out.name = name.trim();
  if (role !== undefined) out.role = role.trim();
  if (qualifications !== undefined) out.qualifications = qualifications;
  if (bio !== undefined) out.bio = bio;
  if (subjects !== undefined) out.subjects = subjects;
  if (teachingModes !== undefined) out.teachingModes = teachingModes;
  if (isFeatured !== undefined) out.isFeatured = isFeatured === '1' || isFeatured === true;
  if (isPublished !== undefined) out.isPublished = isPublished === '1' || isPublished === true;
  if (sortOrder !== undefined) out.sortOrder = parseInt(sortOrder, 10) || 0;
  return out;
}

export async function createInstructor(req, res, next) {
  try {
    const { name = '', role = '' } = req.body;
    if (!name.trim() || !role.trim()) return res.status(422).json({ errors: { name: 'Name and role are required.' } });
    const instructor = await Instructor.create({
      ...fieldsFromBody(req.body),
      photoPath: req.file ? `uploads/instructors/${req.file.filename}` : null,
    });
    res.status(201).json({ ok: true, instructor });
  } catch (err) { next(err); }
}

export async function updateInstructor(req, res, next) {
  try {
    const instructor = await Instructor.findById(req.params.id);
    if (!instructor) return res.status(404).json({ error: 'Instructor not found.' });
    Object.assign(instructor, fieldsFromBody(req.body));
    if (req.body.removePhoto === '1' && instructor.photoPath) {
      safeUnlink(INSTRUCTORS_DIR, path.basename(instructor.photoPath));
      instructor.photoPath = null;
    }
    if (req.file) {
      if (instructor.photoPath) safeUnlink(INSTRUCTORS_DIR, path.basename(instructor.photoPath));
      instructor.photoPath = `uploads/instructors/${req.file.filename}`;
    }
    await instructor.save();
    res.json({ ok: true, instructor });
  } catch (err) { next(err); }
}

/** POST /api/admin/instructors/:id/move { direction: 'up'|'down' } — swaps sortOrder with the adjacent instructor. */
export async function moveInstructor(req, res, next) {
  try {
    const list = await Instructor.find().sort('sortOrder').select('_id').lean();
    const ids = list.map((i) => String(i._id));
    const pos = ids.indexOf(req.params.id);
    if (pos === -1) return res.status(404).json({ error: 'Instructor not found.' });
    const to = req.body.direction === 'up' ? pos - 1 : pos + 1;
    if (to >= 0 && to < ids.length) [ids[pos], ids[to]] = [ids[to], ids[pos]];
    await Promise.all(ids.map((instructorId, n) => Instructor.updateOne({ _id: instructorId }, { sortOrder: n + 1 })));
    res.json({ ok: true });
  } catch (err) { next(err); }
}

export async function deleteInstructor(req, res, next) {
  try {
    const instructor = await Instructor.findByIdAndDelete(req.params.id);
    if (instructor?.photoPath) safeUnlink(INSTRUCTORS_DIR, path.basename(instructor.photoPath));
    res.json({ ok: !!instructor });
  } catch (err) { next(err); }
}
