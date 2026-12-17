import mongoose from 'mongoose';

/** Per-year counter for automatic certificate numbers (IPES-YYYY-NNNN). Only ever increases. */
const certificateSequenceSchema = new mongoose.Schema({
  seqYear: { type: Number, required: true, unique: true },
  lastNumber: { type: Number, required: true, default: 0 },
});

export default mongoose.model('CertificateSequence', certificateSequenceSchema);
