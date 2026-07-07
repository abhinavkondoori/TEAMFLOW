import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    severity: { type: String, required: true, enum: ['Low', 'Medium', 'High', 'Critical'] },
    status: { type: String, required: true, enum: ['Open', 'Investigating', 'Mitigated', 'Closed'], default: 'Open' },
    linkedTaskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    reportedById: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

export const Incident = mongoose.model('Incident', incidentSchema);
