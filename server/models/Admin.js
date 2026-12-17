import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
  passwordHash: { type: String, required: true },
  lastLogin: { type: Date, default: null },
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

export default mongoose.model('Admin', adminSchema);
