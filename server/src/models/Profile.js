import mongoose from 'mongoose';
import { SKILLS } from '../engine/weights.js';
import { AVAILABILITY_FACTOR, MAX_PROFICIENCY } from '../engine/matching.js';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, enum: SKILLS, required: true },
    level: { type: Number, min: 1, max: MAX_PROFICIENCY, required: true },
  },
  { _id: false },
);

const hackathonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    year: { type: Number, min: 2000, max: 2100 },
    role: { type: String, trim: true, maxlength: 60 },
    result: { type: String, trim: true, maxlength: 60 },
  },
  { _id: false },
);

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bio: { type: String, trim: true, maxlength: 300, default: '' },
    skills: [skillSchema],
    hackathons: [hackathonSchema],
    availability: { type: String, enum: Object.keys(AVAILABILITY_FACTOR), default: 'full' },
  },
  { timestamps: true },
);

profileSchema.index({ 'skills.name': 1, availability: 1 });

export default mongoose.model('Profile', profileSchema);
