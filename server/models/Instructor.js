import mongoose from 'mongoose';

const instructorSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 120 },
  role: { type: String, required: true, maxlength: 200 },
  qualifications: { type: String, default: null },
  bio: { type: String, default: null },
  subjects: { type: String, default: '', maxlength: 300 },
  teachingModes: { type: String, default: 'Physical and Online', maxlength: 60 },
  photoPath: { type: String, default: null }, // Cloudinary URL, legacy "uploads/instructors/<file>", or null
  isFeatured: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
});

export default mongoose.model('Instructor', instructorSchema);
