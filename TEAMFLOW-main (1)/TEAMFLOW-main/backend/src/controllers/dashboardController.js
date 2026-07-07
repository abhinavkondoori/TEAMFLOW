import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { Incident } from '../models/Incident.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

export async function getDashboardOverview(req, res, next) {
  try {
    const [userCount, users, projects, tasks, incidents, notifications] = await Promise.all([
      User.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).lean(),
      Project.find().populate('ownerId', 'name role email').sort({ createdAt: -1 }).lean(),
      Task.find()
        .populate('assigneeId', 'name role email')
        .populate('projectIds', 'name status')
        .populate('dependencyIds', 'title status')
        .sort({ updatedAt: -1 })
        .lean(),
      Incident.find().populate('linkedTaskId', 'title status').sort({ createdAt: -1 }).lean(),
      Notification.find().sort({ createdAt: -1 }).limit(12).lean()
    ]);

    const activeTasks = tasks.filter((task) => task.status !== 'Done');
    const reviewTasks = tasks.filter((task) => task.status === 'In Review');
    const unreadNotifications = notifications.filter((notification) => !notification.readStatus).length;

    res.json({
      summary: {
        users: userCount,
        projects: projects.length,
        tasks: tasks.length,
        activeTasks: activeTasks.length,
        incidents: incidents.length,
        reviewTasks: reviewTasks.length,
        unreadNotifications
      },
      users,
      recentProjects: projects.slice(0, 4),
      recentTasks: tasks.slice(0, 6),
      incidents: incidents.slice(0, 4),
      notifications,
      workflow: ['Draft', 'In Progress', 'In Review', 'Done']
    });
  } catch (error) {
    next(error);
  }
}
