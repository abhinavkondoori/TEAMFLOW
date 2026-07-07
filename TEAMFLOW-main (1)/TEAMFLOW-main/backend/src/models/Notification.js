import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true },
    readStatus: { type: Boolean, default: false },
    triggerEvent: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

export const Notification = mongoose.model('Notification', notificationSchema);
