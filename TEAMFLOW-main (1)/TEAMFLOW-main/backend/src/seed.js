import dotenv from 'dotenv';
import { connectDatabase } from './config/db.js';
import { User } from './models/User.js';
import { Project } from './models/Project.js';
import { Task } from './models/Task.js';
import { Incident } from './models/Incident.js';
import { Notification } from './models/Notification.js';

dotenv.config();

async function seed() {
  await connectDatabase(process.env.MONGODB_URI);

  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
    Incident.deleteMany({}),
    Notification.deleteMany({})
  ]);

  const users = await User.insertMany([
    { name: 'Amina Rahman', role: 'Project Manager', email: 'amina@teamflow.local' },
    { name: 'Marcus Chen', role: 'Engineer', email: 'marcus@teamflow.local' },
    { name: 'Priya Shah', role: 'Reviewer', email: 'priya@teamflow.local' }
  ]);

  const projects = await Project.insertMany([
    { name: 'Infrastructure Upgrade', status: 'Active', ownerId: users[0]._id },
    { name: 'Release Stabilization', status: 'Planning', ownerId: users[0]._id },
    { name: 'Shared Observability', status: 'Active', ownerId: users[0]._id }
  ]);

  const tasks = await Task.insertMany([
    {
      title: 'Migrate service configuration',
      description: 'Move environment variables and deployment defaults to the new runtime.',
      status: 'In Progress',
      assigneeId: users[1]._id,
      projectIds: [projects[0]._id, projects[2]._id],
      dependencyIds: []
    },
    {
      title: 'Review API contract',
      description: 'Confirm payloads and error states for the task API.',
      status: 'In Review',
      assigneeId: users[2]._id,
      projectIds: [projects[1]._id],
      dependencyIds: [],
      reviewBlockedAt: new Date(Date.now() - 52 * 60 * 60 * 1000),
      reviewerUnavailableUntil: new Date(Date.now() + 12 * 60 * 60 * 1000)
    },
    {
      title: 'Prepare demo dataset',
      description: 'Seed users, tasks, projects, incidents, and notifications.',
      status: 'Draft',
      assigneeId: users[1]._id,
      projectIds: [projects[0]._id, projects[1]._id],
      dependencyIds: []
    },
    {
      title: 'Finalize dashboard visuals',
      description: 'Build the command-center style interface for the demo.',
      status: 'Done',
      assigneeId: users[2]._id,
      projectIds: [projects[2]._id],
      dependencyIds: []
    }
  ]);

  tasks[2].dependencyIds = [tasks[0]._id];
  await tasks[2].save();

  const incident = await Incident.create({
    severity: 'High',
    status: 'Open',
    linkedTaskId: tasks[1]._id,
    reportedById: users[0]._id
  });

  await Notification.insertMany([
    {
      userId: users[1]._id,
      message: `Task "${tasks[0].title}" changed from Draft to In Progress.`,
      readStatus: false,
      triggerEvent: 'task.status.changed'
    },
    {
      userId: users[0]._id,
      message: `Incident ${incident.severity} created for linked task.`,
      readStatus: false,
      triggerEvent: 'incident.created'
    }
  ]);

  console.log('Seed complete');
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
