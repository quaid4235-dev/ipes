import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, maxlength: 80 },
  name: { type: String, required: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 400 },
  sortOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
});

export default mongoose.model('Category', categorySchema);
