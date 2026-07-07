import { Task } from '../models/Task.js';

const allowedTransitions = new Map([
  ['Draft', ['In Progress']],
  ['In Progress', ['In Review', 'Draft']],
  ['In Review', ['Done', 'In Progress']],
  ['Done', []]
]);

export function canTransitionTask(currentStatus, nextStatus) {
  return (allowedTransitions.get(currentStatus) || []).includes(nextStatus);
}

export async function canEnterStatus(taskId, nextStatus) {
  if (nextStatus !== 'In Progress') {
    return { allowed: true };
  }

  const task = await Task.findById(taskId).select('dependencyIds status').lean();
  if (!task) {
    return { allowed: false, reason: 'Task not found' };
  }

  if (!task.dependencyIds.length) {
    return { allowed: true };
  }

  const blockedDependencies = await Task.find({ _id: { $in: task.dependencyIds }, status: { $ne: 'Done' } })
    .select('title status')
    .lean();

  if (blockedDependencies.length) {
    return {
      allowed: false,
      reason: `Task is blocked by unfinished dependencies: ${blockedDependencies.map((dependency) => dependency.title).join(', ')}`
    };
  }

  return { allowed: true };
}

export async function wouldCreateDependencyCycle(taskId, dependencyId) {
  if (String(taskId) === String(dependencyId)) {
    return true;
  }

  const visited = new Set();
  const stack = [dependencyId];

  while (stack.length) {
    const currentId = stack.pop();
    const currentKey = String(currentId);

    if (visited.has(currentKey)) {
      continue;
    }
    visited.add(currentKey);

    if (String(currentId) === String(taskId)) {
      return true;
    }

    const currentTask = await Task.findById(currentId).select('dependencyIds').lean();
    if (!currentTask) {
      continue;
    }

    for (const nextId of currentTask.dependencyIds) {
      stack.push(nextId);
    }
  }

  return false;
}

export async function findReviewEscalationCandidates() {
  const threshold = new Date(Date.now() - 48 * 60 * 60 * 1000);

  return Task.find({
    status: 'In Review',
    reviewBlockedAt: { $lte: threshold },
    reviewerUnavailableUntil: { $gte: new Date() }
  }).select('title assigneeId reviewBlockedAt reviewerUnavailableUntil');
}
