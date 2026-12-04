import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema({
  branchKey: { type: String, required: true, enum: ['bole', 'bisrate', 'summit'] },
  hours: { type: String, required: true },
  offPeak: { type: String, required: true },
  slots: [{
    id: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    time: { type: String, required: true },
    coach: { type: String, required: true },
    days: [{ type: String, required: true }]
  }]
}, { timestamps: true });

export default mongoose.model('Schedule', scheduleSchema);