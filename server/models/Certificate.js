import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
  studentName: { type: String, required: true, maxlength: 150 },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null }, // optional link; null if course later deleted
  courseTitle: { type: String, required: true, maxlength: 190 }, // snapshot at issue time — survives course rename/deletion
  certificateNo: { type: String, required: true, unique: true, maxlength: 40 }, // e.g. IPES-2026-0001, stored upper-case
  verificationCode: { type: String, required: true, unique: true, maxlength: 28 }, // 6-digit (new) or 28-char legacy code
  issueDate: { type: Date, required: true },
  status: { type: String, enum: ['Active', 'Revoked'], default: 'Active' },
  revokedAt: { type: Date, default: null },
  internalNotes: { type: String, default: null }, // private, never shown publicly
}, { timestamps: true });

certificateSchema.index({ status: 1 });
certificateSchema.index({ issueDate: 1 });
certificateSchema.index({ studentName: 1 });

export default mongoose.model('Certificate', certificateSchema);
