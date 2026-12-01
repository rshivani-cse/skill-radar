# SkillRadar: algorithm and viva notes

Code: `server/src/engine/matching.js` and `weights.js`.

## 1. Ideal weights

Each category has a weight vector over six skills that sums to 1 (ML project: ML 0.40, backend 0.25, frontend 0.20, design 0.15). With several categories the vectors are averaged, so the result still sums to 1.

## 2. Targets

    target(s) = weight(s) × teamSize × 5

For an ML project with 4 seats: ML 8 points, backend 5, frontend 4, design 3.

## 3. Contribution of one person

Take their levels (1 to 5) in the skills the project needs. If the total exceeds 10, scale all of them down so it equals 10. This models limited time and stops "expert in everything" profiles dominating.

## 4. Coverage, gap and score

    coverage(s) = min(1, supply(s) / target(s))
    gap(s)      = weight(s) × (1 − coverage(s))
    score       = Σ weight(s) × coverage(s)

The biggest gap is the skill with the largest **weighted** gap. The cap at 1 means five backend experts cannot make up for having no designer.

## 5. Candidate ranking

    gain      = score(team + candidate) − score(team)
    focusGain = reduction in the biggest gap
    match     = (gain + focusGain) × availability × (1 + 0.03 × hackathons, max 5)

Availability is 1 (full), 0.7 (partial) or excluded. Candidates who close at least 25% of the biggest gap are listed first; each group is sorted by match score.

## Worked example (the seed data)

Team: Asha (backend 5, ML 2) and Rohan (frontend 4, design 1).

| Skill | Weight | Supply / target | Coverage | Weighted gap |
|---|---|---|---|---|
| ML | 0.40 | 2 / 8 | 25% | 0.30 |
| Backend | 0.25 | 5 / 5 | 100% | 0 |
| Frontend | 0.20 | 4 / 4 | 100% | 0 |
| Design | 0.15 | 1 / 3 | 33% | 0.10 |

Score = 0.10 + 0.25 + 0.20 + 0.05 = **60%**.

| Candidate | gain | focusGain | Experience factor | match |
|---|---|---|---|---|
| Priya (ML 4, backend 2) | 0.20 | 0.20 | 1.09 | **0.436** |
| Neha (ML 3, frontend 3, design 2) | 0.25 | 0.15 | 1.03 | **0.412** |

Neha raises the overall score more, but Priya ranks higher because the biggest gap is deliberately counted twice. Expect this question and explain the choice.

## Likely questions

**Why is this more than CRUD with search?** Ranking depends on the current team. The same candidate gets a different score for different teams, and for the same team after someone joins.

**Complexity?** With S = 6 skills, M members and C candidates: O(M·S) for the team, then O(C·S) to score candidates and O(C log C) to sort. Team supply is computed once and reused.

**Is it optimal?** No. It recommends one person at a time. Choosing the best *set* of people is a weighted coverage problem. The overall score is monotone and submodular (each skill is a capped sum), so greedily picking the largest `gain` is guaranteed at least 1 − 1/e (about 63%) of the best possible added coverage. That guarantee is for pure `gain`. Our ranking also favours the biggest gap and weighs availability and experience, so we do **not** claim it for the final ranking.

**Why a gap tier and a score?** The product promise is "fix the biggest hole first". The 25% threshold stops a token contribution from jumping the queue.

**Where did 40/25/20/15, 10 points, 0.7 and 0.03 come from?** They are design assumptions, not learned from data. They are constants in one place, and could later be fitted from past hackathon results.

**How do you prevent overfilled teams?** Accepting uses a single atomic MongoDB update that checks the free seat and adds the member together (`routes/requests.js`).

**Security?** Passwords are hashed with bcrypt, routes use JWT, ownership is checked on the server, login input is type-checked against query injection, and suggestions do not expose email addresses.

**Why a radar chart plus a table?** The radar shows the shape of the shortfall at a glance. The table gives exact values, which are hard to read off a radar.
