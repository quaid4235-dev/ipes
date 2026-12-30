import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true, maxlength: 20 },
  fullName: { type: String, required: true, maxlength: 150 },
  phone: { type: String, required: true, maxlength: 30 },
  email: { type: String, required: true, maxlength: 190 },
  studyMode: { type: String, enum: ['Physical', 'Online'], required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  photoFile: { type: String, required: true }, // private storage value (Cloudinary authenticated asset or local filename)
  consent: { type: Boolean, required: true },
  consentAt: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  adminNotes: { type: String, default: null },
}, { timestamps: true });

applicationSchema.index({ status: 1 });
applicationSchema.index({ course: 1 });
applicationSchema.index({ createdAt: 1 });

export default mongoose.model('Application', applicationSchema);
