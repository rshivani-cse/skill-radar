import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, CATEGORY_WEIGHTS } from '../src/engine/weights.js';
import {
  idealWeights, contribution, analyzeTeam, rankCandidates, PERSON_CAPACITY,
} from '../src/engine/matching.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
const person = (skills, extra = {}) => ({
  skills: Object.entries(skills).map(([name, level]) => ({ name, level })),
  availability: 'full',
  hackathons: [],
  ...extra,
});
const project = { categories: ['ml'], teamSize: 4 };
const bySkill = (result, name) => result.skills.find((s) => s.skill === name);
const total = (v) => SKILLS.reduce((sum, s) => sum + v[s], 0);

test('every category row sums to 1', () => {
  for (const row of Object.values(CATEGORY_WEIGHTS)) {
    close(Object.values(row).reduce((a, b) => a + b, 0), 1);
  }
});

test('multiple categories are averaged and still sum to 1', () => {
  const w = idealWeights(['ml', 'mobile']);
  close(total(w), 1);
  close(w.ml, 0.2);
  close(w.backend, 0.25);
});

test('unknown or empty categories are rejected', () => {
  assert.throws(() => idealWeights([]));
  assert.throws(() => idealWeights(['toString']));
});

test('empty team scores 0 and the heaviest skill is the biggest gap', () => {
  const r = analyzeTeam(project, []);
  assert.equal(r.score, 0);
  assert.equal(r.biggestGap, 'ml');
});

test('worked example: covered on backend and frontend, 0% on design', () => {
  const r = analyzeTeam(project, [person({ backend: 5 }), person({ frontend: 4 }), person({ ml: 4 })]);
  close(bySkill(r, 'backend').coverage, 1); // 5 of 5
  close(bySkill(r, 'frontend').coverage, 1); // 4 of 4
  close(bySkill(r, 'ml').coverage, 0.5); // 4 of 8
  close(bySkill(r, 'design').coverage, 0); // 0 of 3
  close(r.score, 0.25 + 0.2 + 0.2);
  assert.equal(r.biggestGap, 'ml'); // 0.40 * 0.5 = 0.20 beats design's 0.15
});

test('surplus in one skill does not compensate for another', () => {
  const r = analyzeTeam(project, Array(4).fill(person({ backend: 5 })));
  close(r.score, 0.25);
});

test('per-person capacity stops all-rounders counting several times', () => {
  const w = idealWeights(['ml']);
  close(total(contribution(person({ ml: 5, backend: 5, frontend: 5, design: 5 }), w)), PERSON_CAPACITY);
});

test('irrelevant and duplicate skills are handled', () => {
  const w = idealWeights(['ml']);
  const dup = { skills: [{ name: 'ml', level: 3 }, { name: 'ml', level: 4 }, { name: 'hardware', level: 5 }] };
  const c = contribution(dup, w);
  assert.equal(c.ml, 4);
  assert.equal(c.hardware, 0);
});

test('candidates filling the biggest gap come first', () => {
  const members = [person({ backend: 5 }), person({ frontend: 4 })];
  const ranked = rankCandidates(project, members, [
    person({ design: 5 }, { id: 'designer' }),
    person({ ml: 5 }, { id: 'ml' }),
    person({ backend: 5 }, { id: 'redundant' }),
  ]);
  assert.deepEqual(ranked.map((r) => r.candidate.id), ['ml', 'designer']);
  assert.equal(ranked[0].fillsBiggestGap, true);
});

test('availability affects rank and unavailable people are excluded', () => {
  const ranked = rankCandidates(project, [], [
    person({ ml: 5 }, { id: 'part', availability: 'partial' }),
    person({ ml: 5 }, { id: 'full' }),
    person({ ml: 5 }, { id: 'away', availability: 'unavailable' }),
  ]);
  assert.deepEqual(ranked.map((r) => r.candidate.id), ['full', 'part']);
});

test('experience breaks ties between equal skills', () => {
  const ranked = rankCandidates(project, [], [
    person({ ml: 4 }, { id: 'new' }),
    person({ ml: 4 }, { id: 'veteran', hackathons: [{}, {}] }),
  ]);
  assert.equal(ranked[0].candidate.id, 'veteran');
});

test('full team gets no suggestions', () => {
  const members = Array(4).fill(person({ backend: 3 }));
  assert.deepEqual(rankCandidates(project, members, [person({ ml: 5 })]), []);
});

test('score never decreases when a member joins', () => {
  const team = [];
  let last = 0;
  for (const p of [person({ ml: 2 }), person({ design: 5, ml: 5, backend: 5 }), person({ hardware: 5 })]) {
    team.push(p);
    const { score } = analyzeTeam(project, team);
    assert.ok(score >= last && score <= 1 + 1e-9);
    last = score;
  }
});
