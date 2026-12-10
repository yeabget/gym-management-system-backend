import mongoose from 'mongoose';

const authSessionSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  role: { type: String, required: true, enum: ['admin', 'member'] },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', default: null },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });

export default mongoose.model('AuthSession', authSessionSchema);
