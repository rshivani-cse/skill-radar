# SkillRadar

SkillRadar is a team-formation platform for hackathons. Instead of browsing static profiles, teams get a live radar chart of their skill coverage against what their project needs, and are matched with candidates who close their biggest gap. Built on the MERN stack with a custom skill-gap scoring algorithm.

## Run it

You need Node.js 20 or newer and MongoDB (installed locally, a free MongoDB Atlas cluster, or `docker run -d -p 27017:27017 mongo:7`).

**Terminal 1: API**

```bash
cd server
npm install
cp .env.example .env     # Windows: copy .env.example .env
# open .env and set JWT_SECRET to any long random string
npm run seed             # WARNING: wipes the database, then loads demo data
npm run dev
```

**Terminal 2: web app**

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Every demo account uses the password `demo1234`.

| Account | Role in the demo |
|---|---|
| asha@demo.test | Owns "Crop Disease Detector" |
| priya@demo.test | ML candidate |
| kabir@demo.test | Design candidate |
| arjun@demo.test | Owns "Campus SOS" |
| vikram@demo.test | Owns "Smart Bin Network" |

## Two-minute demo

1. Log in as Asha and open *Crop Disease Detector*: 60% coverage, ML is the biggest gap.
2. Click **Preview** on Priya. The radar shows the projected team (80%).
3. Click **Invite**.
4. In a private window, log in as Priya, open **Inbox** and accept.
5. Asha's dashboard updates within 5 seconds.

## Structure

```
server/src/engine/   matching algorithm (pure functions, no database)
server/src/models/   User, Profile, Project, JoinRequest
server/src/routes/   REST API
server/test/         engine unit tests (npm test)
client/src/pages/    Login, Projects, Dashboard, Profile, Inbox
client/src/components/RadarChart.jsx   hand-written SVG radar chart
```

## API

All routes except `/meta` and `/auth/*` need `Authorization: Bearer <token>`.

| Method and path | Purpose |
|---|---|
| GET `/api/meta` | Skills and category weights |
| POST `/api/auth/register`, `/api/auth/login` | Accounts |
| GET, PUT `/api/profiles/me` | Own profile |
| GET, POST `/api/projects` | List and create |
| GET `/api/projects/:id` | Project, members and coverage analysis |
| GET `/api/projects/:id/suggestions` | Ranked candidates (owner only) |
| DELETE `/api/projects/:id` | Delete (owner only) |
| DELETE `/api/projects/:id/members/:userId` | Leave, or remove a member |
| GET, POST `/api/requests` | Inbox; invite or ask to join |
| PATCH `/api/requests/:id` | Accept or decline |

## Testing status

- `npm test` in `server/` covers the matching engine (13 tests).
- There are no automated API or UI tests in this repository yet.

## Known limitations and next steps

- Skill levels are self-rated. Peer endorsements or GitHub signals could check them.
- Category weights are hand-chosen assumptions. Owners could be allowed to adjust them.
- The dashboard polls every 5 seconds. Socket.io would push changes instantly.
- Candidates are filtered by the database but scored in Node, which suits hundreds of profiles, not millions.
- Before a public deployment, add login rate limiting, pagination and email verification.
