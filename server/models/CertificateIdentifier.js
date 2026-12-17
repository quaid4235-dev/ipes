import mongoose from 'mongoose';

/**
 * Every certificate number and verification code ever assigned. Rows are never deleted, so a deleted
 * certificate's identifiers can never be given to a different certificate. No ref/FK on purpose
 * (mirrors the PHP certificate_identifiers table).
 */
const certificateIdentifierSchema = new mongoose.Schema({
  identifierType: { type: String, enum: ['certificate_no', 'verification_code'], required: true },
  identifier: { type: String, required: true, maxlength: 64 },
  certificateId: { type: mongoose.Schema.Types.ObjectId, default: null },
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

certificateIdentifierSchema.index({ identifierType: 1, identifier: 1 }, { unique: true });

export default mongoose.model('CertificateIdentifier', certificateIdentifierSchema);
