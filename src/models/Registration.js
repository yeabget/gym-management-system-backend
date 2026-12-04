import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  planName: { type: String, required: true },
  duration: { type: String, required: true },
  price: { type: String, required: true },
  branch: { type: String, required: true },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, default: '' },
  startDate: { type: Date, required: true },
  paymentMethod: { type: String, required: true, enum: ['telebirr', 'cbe', 'cash'] },
  status: { type: String, default: 'PENDING', enum: ['PENDING', 'CONFIRMED', 'CANCELLED'] }
}, { timestamps: true });

export default mongoose.model('Registration', registrationSchema);