// Skill-gap matching engine. Pure functions only: no database, no HTTP.
import { SKILLS, CATEGORY_WEIGHTS } from './weights.js';

export const MAX_PROFICIENCY = 5;
// One person has limited hackathon hours: at most this many points count in total.
export const PERSON_CAPACITY = 10;
export const AVAILABILITY_FACTOR = { full: 1, partial: 0.7, unavailable: 0 };
// A candidate "fills the biggest gap" if they close at least this share of its shortfall.
export const GAP_FILL_THRESHOLD = 0.25;
const EXPERIENCE_BONUS = 0.03; // per past hackathon
const MAX_COUNTED_HACKATHONS = 5;
const EPSILON = 1e-9;

const zeroVector = () => Object.fromEntries(SKILLS.map((s) => [s, 0]));

/** Average the weight rows of all selected categories. The result sums to 1. */
export function idealWeights(categories) {
  const valid = [...new Set(categories)].filter((c) => Object.hasOwn(CATEGORY_WEIGHTS, c));
  if (valid.length === 0) throw new Error('At least one valid category is required');

  const weights = zeroVector();
  for (const category of valid) {
    for (const [skill, w] of Object.entries(CATEGORY_WEIGHTS[category])) {
      weights[skill] += w / valid.length;
    }
  }
  return weights;
}

/** Proficiency points needed per skill to count as fully covered. */
export function skillTargets(weights, teamSize) {
  return Object.fromEntries(
    SKILLS.map((s) => [s, weights[s] * teamSize * MAX_PROFICIENCY]),
  );
}

/**
 * Points one person adds to each skill the project needs.
 * If their relevant skills exceed PERSON_CAPACITY, all are scaled down
 * proportionally, so ticking every box does not make someone count six times.
 */
export function contribution(profile, weights) {
  const points = zeroVector();
  for (const { name, level } of profile.skills ?? []) {
    if (!SKILLS.includes(name) || !(weights[name] > 0)) continue;
    const clamped = Math.min(MAX_PROFICIENCY, Math.max(0, Number(level) || 0));
    points[name] = Math.max(points[name], clamped); // duplicates never stack
  }
  const total = SKILLS.reduce((sum, s) => sum + points[s], 0);
  if (total > PERSON_CAPACITY) {
    for (const s of SKILLS) points[s] *= PERSON_CAPACITY / total;
  }
  return points;
}

function teamSupply(members, weights) {
  const supply = zeroVector();
  for (const member of members) {
    const points = contribution(member, weights);
    for (const s of SKILLS) supply[s] += points[s];
  }
  return supply;
}

function evaluate(supply, weights, targets) {
  let score = 0;
  const skills = SKILLS.map((skill) => {
    const weight = weights[skill];
    const needed = weight > 0;
    // Capped at 1: surplus in one skill can never hide a hole in another.
    const coverage = needed ? Math.min(1, supply[skill] / targets[skill]) : 0;
    const gap = needed ? weight * (1 - coverage) : 0;
    score += weight * coverage;
    return { skill, weight, target: targets[skill], supply: supply[skill], coverage, gap };
  });
  const gaps = skills
    .filter((s) => s.gap > EPSILON)
    .sort((a, b) => b.gap - a.gap || b.weight - a.weight);
  return { score, skills, biggestGap: gaps[0]?.skill ?? null };
}

/** Current coverage of a team against what the project needs. */
export function analyzeTeam({ categories, teamSize }, members) {
  const weights = idealWeights(categories);
  const targets = skillTargets(weights, teamSize);
  return evaluate(teamSupply(members, weights), weights, targets);
}

/**
 * Rank candidates by what they would add to THIS team.
 * Order: (1) those who fill the biggest gap, (2) by match score.
 *   gain      = increase in overall weighted coverage
 *   focusGain = part of that increase coming from the biggest gap
 *   score     = (gain + focusGain) * availability * (1 + experience bonus)
 */
export function rankCandidates(project, members, candidates, limit = 10) {
  if (members.length >= project.teamSize) return [];

  const weights = idealWeights(project.categories);
  const targets = skillTargets(weights, project.teamSize);
  const supply = teamSupply(members, weights);
  const before = evaluate(supply, weights, targets);
  const focus = before.biggestGap;
  if (!focus) return [];
  const focusBefore = before.skills.find((s) => s.skill === focus);

  const ranked = [];
  for (const candidate of candidates) {
    const availability = AVAILABILITY_FACTOR[candidate.availability] ?? 0;
    if (availability === 0) continue;

    const points = contribution(candidate, weights);
    const combined = Object.fromEntries(SKILLS.map((s) => [s, supply[s] + points[s]]));
    const after = evaluate(combined, weights, targets);
    const gain = after.score - before.score;
    if (gain <= EPSILON) continue; // adds nothing this team is missing

    const focusAfter = after.skills.find((s) => s.skill === focus);
    const focusGain = focusBefore.gap - focusAfter.gap;
    const experience = Math.min(candidate.hackathons?.length ?? 0, MAX_COUNTED_HACKATHONS);

    ranked.push({
      candidate,
      matchScore: (gain + focusGain) * availability * (1 + EXPERIENCE_BONUS * experience),
      fillsBiggestGap: focusGain / focusBefore.gap >= GAP_FILL_THRESHOLD - EPSILON,
      gain,
      focusGain,
      scoreAfter: after.score,
      projected: after.skills,
      improvements: after.skills
        .map((s, i) => ({ skill: s.skill, from: before.skills[i].coverage, to: s.coverage }))
        .filter((d) => d.to - d.from > EPSILON),
    });
  }

  return ranked
    .sort((a, b) => b.fillsBiggestGap - a.fillsBiggestGap || b.matchScore - a.matchScore)
    .slice(0, limit);
}
