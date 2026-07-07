import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    status: {
      type: String,
      required: true,
      enum: ['Draft', 'In Progress', 'In Review', 'Done'],
      default: 'Draft'
    },
    assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    projectIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    dependencyIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    reviewBlockedAt: { type: Date, default: null },
    reviewerUnavailableUntil: { type: Date, default: null }
  },
  { timestamps: true }
);

export const Task = mongoose.model('Task', taskSchema);
