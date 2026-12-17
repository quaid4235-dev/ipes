import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  slug: { type: String, required: true, unique: true, maxlength: 120 },
  name: { type: String, required: true, maxlength: 150 },
  summary: { type: String, default: '', maxlength: 300 },
  details: { type: String, default: null },
  sortOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
});

export default mongoose.model('Course', courseSchema);
