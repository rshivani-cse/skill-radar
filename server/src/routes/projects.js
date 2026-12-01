import { Router } from 'express';
import Project from '../models/Project.js';
import Profile from '../models/Profile.js';
import JoinRequest from '../models/JoinRequest.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError, wrap } from '../middleware/error.js';
import { analyzeTeam, rankCandidates } from '../engine/matching.js';
import { loadMembers, toEngineProfile } from '../teamData.js';

const router = Router();
router.use(requireAuth);

async function findProject(id) {
  const project = await Project.findById(id).populate('members', 'name');
  if (!project) throw new HttpError(404, 'Project not found');
  return project;
}

function assertOwner(project, userId) {
  if (String(project.owner) !== userId) throw new HttpError(403, 'Only the project owner can do that');
}

router.get('/', wrap(async (req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json(projects.map((p) => ({
    ...p,
    isMember: p.members.some((m) => String(m) === req.userId),
  })));
}));

router.post('/', wrap(async (req, res) => {
  const { title, idea, categories, teamSize } = req.body;
  const project = await Project.create({
    title, idea, categories, teamSize, owner: req.userId, members: [req.userId],
  });
  res.status(201).json(project);
}));

// Everything the dashboard needs in one call.
router.get('/:id', wrap(async (req, res) => {
  const project = await findProject(req.params.id);
  const members = await loadMembers(project);
  const mine = await JoinRequest.findOne({ project: project._id, user: req.userId }).lean();
  res.json({
    project: {
      _id: project._id,
      title: project.title,
      idea: project.idea,
      categories: project.categories,
      teamSize: project.teamSize,
      owner: String(project.owner),
    },
    members,
    analysis: analyzeTeam(project, members),
    viewer: {
      isOwner: String(project.owner) === req.userId,
      isMember: members.some((m) => m.userId === req.userId),
      pending: mine?.status === 'pending' ? mine.type : null,
    },
  });
}));

router.get('/:id/suggestions', wrap(async (req, res) => {
  const project = await findProject(req.params.id);
  assertOwner(project, req.userId);

  const members = await loadMembers(project);
  const { skills } = analyzeTeam(project, members);
  const missing = skills.filter((s) => s.gap > 0).map((s) => s.skill);

  // Let the database drop people who cannot help before scoring in JavaScript.
  const profiles = await Profile.find({
    user: { $nin: project.members.map((m) => m._id) },
    availability: { $ne: 'unavailable' },
    'skills.name': { $in: missing },
  }).populate('user', 'name').lean();

  const candidates = profiles
    .filter((p) => p.user)
    .map((p) => toEngineProfile(p.user._id, p.user, p));

  const requests = await JoinRequest.find({ project: project._id }).lean();
  const statusOf = new Map(requests.map((r) => [String(r.user), r]));

  res.json(rankCandidates(project, members, candidates).map((r) => {
    const request = statusOf.get(r.candidate.userId);
    return { ...r, request: request ? { type: request.type, status: request.status } : null };
  }));
}));

// A member leaves, or the owner removes a member.
router.delete('/:id/members/:userId', wrap(async (req, res) => {
  const project = await findProject(req.params.id);
  const { userId } = req.params;
  if (userId !== req.userId) assertOwner(project, req.userId);
  if (userId === String(project.owner)) throw new HttpError(400, 'The owner cannot leave the project');

  await Project.updateOne({ _id: project._id }, { $pull: { members: userId } });
  await JoinRequest.deleteOne({ project: project._id, user: userId });
  res.status(204).end();
}));

router.delete('/:id', wrap(async (req, res) => {
  const project = await findProject(req.params.id);
  assertOwner(project, req.userId);
  await JoinRequest.deleteMany({ project: project._id });
  await Project.deleteOne({ _id: project._id });
  res.status(204).end();
}));

export default router;
