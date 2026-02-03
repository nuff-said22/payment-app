import mongoose, { Schema } from 'mongoose';

const paymentSchema = new Schema({
  sender: { type: String, required: true },
  recipient: { type: String, required: true },
  amount: { type: String, required: true },  // Stored as string for large numbers
  memo: { type: String, default: '' },
  timestamp: { type: Date, required: true },
});

export default mongoose.model('Payment', paymentSchema);