import { Router } from 'express';
import Project from '../models/Project.js';
import JoinRequest from '../models/JoinRequest.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError, wrap } from '../middleware/error.js';

const router = Router();
router.use(requireAuth);

/** Pending items the current user has to answer. */
router.get('/', wrap(async (req, res) => {
  const owned = await Project.find({ owner: req.userId }).select('_id').lean();
  const items = await JoinRequest.find({
    status: 'pending',
    $or: [
      { type: 'invite', user: req.userId },
      { type: 'request', project: { $in: owned.map((p) => p._id) } },
    ],
  }).populate('project', 'title').populate('user', 'name').lean();
  res.json(items);
}));

// Body: { projectId } to ask to join, or { projectId, userId } for an owner's invite.
router.post('/', wrap(async (req, res) => {
  const { projectId, userId } = req.body;
  if (typeof projectId !== 'string') throw new HttpError(400, 'projectId is required');
  const project = await Project.findById(projectId);
  if (!project) throw new HttpError(404, 'Project not found');

  const isInvite = typeof userId === 'string' && userId !== req.userId;
  if (isInvite && String(project.owner) !== req.userId) {
    throw new HttpError(403, 'Only the owner can invite people');
  }
  const target = isInvite ? userId : req.userId;
  if (project.members.some((m) => String(m) === target)) throw new HttpError(409, 'Already on the team');
  if (project.members.length >= project.teamSize) throw new HttpError(409, 'Team is full');
  if (!(await User.findById(target))) throw new HttpError(404, 'User not found');

  const existing = await JoinRequest.findOne({ project: project._id, user: target });
  if (existing?.status === 'pending') throw new HttpError(409, 'There is already a pending invite or request');

  // A declined or old record is reused, because (project, user) is unique.
  const record = existing ?? new JoinRequest({ project: project._id, user: target });
  record.type = isInvite ? 'invite' : 'request';
  record.status = 'pending';
  await record.save();
  res.status(201).json(record);
}));

// Body: { accept: true | false }
router.patch('/:id', wrap(async (req, res) => {
  if (typeof req.body.accept !== 'boolean') throw new HttpError(400, 'accept must be true or false');
  const record = await JoinRequest.findById(req.params.id);
  if (!record || record.status !== 'pending') throw new HttpError(404, 'Nothing pending here');
  const project = await Project.findById(record.project);
  if (!project) throw new HttpError(404, 'Project not found');

  const answerer = record.type === 'invite' ? String(record.user) : String(project.owner);
  if (answerer !== req.userId) throw new HttpError(403, 'This is not yours to answer');

  if (req.body.accept) {
    // Check the free seat and add the member in ONE atomic update, so two
    // simultaneous accepts cannot overfill the team.
    const result = await Project.updateOne(
      {
        _id: project._id,
        members: { $ne: record.user },
        $expr: { $lt: [{ $size: '$members' }, '$teamSize'] },
      },
      { $push: { members: record.user } },
    );
    if (result.modifiedCount === 0) throw new HttpError(409, 'Team is full or user already joined');
  }

  record.status = req.body.accept ? 'accepted' : 'declined';
  await record.save();
  res.json(record);
}));

export default router;
