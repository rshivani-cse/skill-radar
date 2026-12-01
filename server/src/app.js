import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';
import projectRoutes from './routes/projects.js';
import requestRoutes from './routes/requests.js';
import { SKILLS, SKILL_LABELS, CATEGORY_WEIGHTS } from './engine/weights.js';
import { errorHandler } from './middleware/error.js';

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '50kb' }));
// express.json leaves req.body undefined when there is no JSON body.
app.use((req, res, next) => { req.body ??= {}; next(); });

app.get('/api/meta', (req, res) =>
  res.json({ skills: SKILLS, labels: SKILL_LABELS, categories: CATEGORY_WEIGHTS }));
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/requests', requestRoutes);
app.use(errorHandler);

export default app;
