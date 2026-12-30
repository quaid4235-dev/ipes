import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, maxlength: 160 },
  title: { type: String, required: true, maxlength: 200 },
  body: { type: String, default: null },
  mediaType: { type: String, enum: ['none', 'image', 'video'], default: 'none' },
  mediaFile: { type: String, default: null }, // Cloudinary URL, or legacy uploads/posts/<file>
  mediaAlt: { type: String, default: null, maxlength: 300 },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  isPinned: { type: Boolean, default: false },
  publishedAt: { type: Date, default: null },
}, { timestamps: true });

postSchema.index({ status: 1, isPinned: 1, publishedAt: 1 });

export default mongoose.model('Post', postSchema);
