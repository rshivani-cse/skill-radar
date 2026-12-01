import mongoose from 'mongoose';

// 'invite'  : the owner asks a candidate to join; the candidate answers.
// 'request' : a user asks to join; the owner answers.
const joinRequestSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['invite', 'request'], required: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  },
  { timestamps: true },
);

// At most one record per user per project.
joinRequestSchema.index({ project: 1, user: 1 }, { unique: true });

export default mongoose.model('JoinRequest', joinRequestSchema);
