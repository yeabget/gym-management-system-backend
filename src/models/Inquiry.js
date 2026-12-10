import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, default: '', trim: true },
  message: { type: String, required: true, trim: true },
  branch: { type: String, default: 'general', trim: true },
  status: { type: String, enum: ['NEW', 'CONTACTED', 'RESOLVED'], default: 'NEW' }
}, { timestamps: true });

export default mongoose.model('Inquiry', inquirySchema);