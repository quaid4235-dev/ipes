import mongoose from 'mongoose';

/** One row per hit. TTL index auto-expires rows after 2 days (mirrors the PHP cleanup query). */
const rateLimitSchema = new mongoose.Schema({
  bucket: { type: String, required: true, maxlength: 30 },
  ipHash: { type: String, required: true, maxlength: 64 },
  createdAt: { type: Date, default: Date.now },
});

rateLimitSchema.index({ bucket: 1, ipHash: 1, createdAt: 1 });
rateLimitSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 2 });

export default mongoose.model('RateLimit', rateLimitSchema);
