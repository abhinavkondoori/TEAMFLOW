import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ['Planning', 'Active', 'On Hold', 'Completed'], default: 'Planning' },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', projectSchema);
