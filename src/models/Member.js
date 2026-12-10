import mongoose from 'mongoose';

const memberPreferencesSchema = new mongoose.Schema({
  membershipEmails: { type: Boolean, default: true },
  gymNewsEmails: { type: Boolean, default: false }
}, { _id: false });

const memberSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  preferences: { type: memberPreferencesSchema, default: () => ({}) },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true });

export default mongoose.model('Member', memberSchema);
