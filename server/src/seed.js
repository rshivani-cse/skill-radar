// Resets the database and loads demo data. All demo accounts use password "demo1234".
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import User from './models/User.js';
import Profile from './models/Profile.js';
import Project from './models/Project.js';
import JoinRequest from './models/JoinRequest.js';
import { DEMO_PEOPLE, DEMO_PROJECTS } from './demoData.js';

await mongoose.connect(config.mongoUri);
const host = new URL(config.mongoUri.replace(/^mongodb(\+srv)?:/, 'http:')).hostname;
if (!['localhost', '127.0.0.1'].includes(host) && !process.argv.includes('--force')) {
  console.error(`Refusing to wipe a non-local database (${host}). Re-run with --force if you are sure.`);
  process.exit(1);
}

const models = [User, Profile, Project, JoinRequest];
await Promise.all(models.map((m) => m.deleteMany({})));
await Promise.all(models.map((m) => m.syncIndexes()));

const passwordHash = await bcrypt.hash('demo1234', 10);
const ids = {};
for (const { name, email, ...profile } of DEMO_PEOPLE) {
  const user = await User.create({ name, email, passwordHash });
  ids[email] = user._id;
  await Profile.create({ user: user._id, ...profile });
}
for (const { owner, members, ...project } of DEMO_PROJECTS) {
  await Project.create({ ...project, owner: ids[owner], members: members.map((e) => ids[e]) });
}

console.log(`Seeded ${DEMO_PEOPLE.length} users and ${DEMO_PROJECTS.length} projects.`);
console.log('Log in with asha@demo.test / demo1234');
await mongoose.disconnect();
