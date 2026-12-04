import mongoose from 'mongoose';

const dayPassSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  price: { type: String, required: true, trim: true },
  note: { type: String, default: '', trim: true }
}, { timestamps: true });

export default mongoose.model('DayPass', dayPassSchema);