// Turns database documents into the plain objects the matching engine expects.
import Profile from './models/Profile.js';

export function toEngineProfile(userId, user, profile) {
  return {
    userId: String(userId),
    name: user?.name ?? 'Unknown',
    bio: profile?.bio ?? '',
    skills: (profile?.skills ?? []).map((s) => ({ name: s.name, level: s.level })),
    hackathons: profile?.hackathons ?? [],
    availability: profile?.availability ?? 'full',
  };
}

/** Members of a project (with populated `members`) joined with their profiles. */
export async function loadMembers(project) {
  const ids = project.members.map((m) => m._id);
  const profiles = await Profile.find({ user: { $in: ids } }).lean();
  const byUser = new Map(profiles.map((p) => [String(p.user), p]));
  return project.members.map((m) => toEngineProfile(m._id, m, byUser.get(String(m._id))));
}
