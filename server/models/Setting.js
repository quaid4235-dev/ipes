import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, maxlength: 60 },
  value: { type: String, required: true },
});

export default mongoose.model('Setting', settingSchema);
