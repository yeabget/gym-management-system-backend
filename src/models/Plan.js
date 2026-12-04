import mongoose from 'mongoose';

const periodSchema = new mongoose.Schema({
  duration: { type: String, required: true, trim: true },
  price: { type: String, required: true, trim: true }
}, { _id: false });

const planSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  isPopular: { type: Boolean, default: false },
  note: { type: String, default: '', trim: true },
  price: {
    type: String,
    trim: true,
    required: function () {
      return !Array.isArray(this.periods) || this.periods.length === 0;
    }
  },
  periods: {
    type: [periodSchema],
    default: undefined,
    validate: {
      validator: function (periods) {
        return Boolean(this.price) || (Array.isArray(periods) && periods.length > 0);
      },
      message: 'A plan must have a price or at least one pricing period.'
    }
  }
}, { timestamps: true });

export default mongoose.model('Plan', planSchema);