import { Router } from 'express';
import Profile from '../models/Profile.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError, wrap } from '../middleware/error.js';

const router = Router();
router.use(requireAuth);

router.get('/me', wrap(async (req, res) => {
  const profile = await Profile.findOne({ user: req.userId });
  if (!profile) throw new HttpError(404, 'Profile not found');
  res.json(profile);
}));

router.put('/me', wrap(async (req, res) => {
  const { bio, skills, hackathons, availability } = req.body;
  if (skills !== undefined) {
    if (!Array.isArray(skills)) throw new HttpError(400, 'skills must be a list');
    if (new Set(skills.map((s) => s?.name)).size !== skills.length) {
      throw new HttpError(400, 'Each skill can be listed only once');
    }
  }
  const profile = await Profile.findOne({ user: req.userId });
  if (!profile) throw new HttpError(404, 'Profile not found');

  // Only whitelisted fields; `user` can never be overwritten.
  for (const [key, value] of Object.entries({ bio, skills, hackathons, availability })) {
    if (value !== undefined) profile[key] = value;
  }
  await profile.save();
  res.json(profile);
}));

export default router;
