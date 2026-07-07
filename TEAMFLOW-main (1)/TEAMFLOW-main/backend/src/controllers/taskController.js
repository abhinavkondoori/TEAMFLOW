import { Task } from '../models/Task.js';
import { domainEvents } from '../config/events.js';
import { canEnterStatus, canTransitionTask, wouldCreateDependencyCycle } from '../services/taskWorkflow.js';

export async function listTasks(req, res, next) {
  try {
    const tasks = await Task.find().lean();
    res.json(tasks);
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    next(error);
  }
}

export async function addTaskDependency(req, res, next) {
  try {
    const { dependencyId } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const hasCycle = await wouldCreateDependencyCycle(task._id, dependencyId);
    if (hasCycle) {
      return res.status(400).json({ message: 'Circular dependency detected' });
    }

    if (!task.dependencyIds.some((id) => String(id) === String(dependencyId))) {
      task.dependencyIds.push(dependencyId);
      await task.save();
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
}

export async function updateTaskStatus(req, res, next) {
  try {
    const { status, actorUserId } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (!canTransitionTask(task.status, status)) {
      return res.status(400).json({ message: `Cannot transition from ${task.status} to ${status}` });
    }

    const statusCheck = await canEnterStatus(task._id, status);
    if (!statusCheck.allowed) {
      return res.status(400).json({ message: statusCheck.reason });
    }

    const previousStatus = task.status;
    task.status = status;
    if (status === 'In Review') {
      task.reviewBlockedAt = new Date();
    }
    await task.save();

    domainEvents.emit('task.status.changed', { task, previousStatus, actorUserId });
    res.json(task);
  } catch (error) {
    next(error);
  }
}
