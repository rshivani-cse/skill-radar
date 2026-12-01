import mongoose from 'mongoose';
import { CATEGORIES } from '../engine/weights.js';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    idea: { type: String, required: true, trim: true, maxlength: 1000 },
    categories: {
      type: [{ type: String, enum: CATEGORIES }],
      validate: [(v) => v.length > 0, 'Pick at least one category'],
    },
    teamSize: {
      type: Number,
      required: true,
      min: 2,
      max: 8,
      validate: [Number.isInteger, 'Team size must be a whole number'],
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // The owner is always included.
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);

export default mongoose.model('Project', projectSchema);
