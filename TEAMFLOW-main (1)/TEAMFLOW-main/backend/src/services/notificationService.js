import { Notification } from '../models/Notification.js';
import { Incident } from '../models/Incident.js';
import { domainEvents } from '../config/events.js';
import { findReviewEscalationCandidates } from './taskWorkflow.js';

export function registerNotificationListeners() {
  domainEvents.on('task.status.changed', async ({ task, previousStatus, actorUserId }) => {
    await Notification.create({
      userId: task.assigneeId || actorUserId,
      message: `Task "${task.title}" changed from ${previousStatus} to ${task.status}.`,
      readStatus: false,
      triggerEvent: 'task.status.changed'
    });
  });

  domainEvents.on('incident.created', async ({ incident, ownerUserId }) => {
    if (ownerUserId) {
      await Notification.create({
        userId: ownerUserId,
        message: `Incident ${incident.severity} created for linked task.`,
        readStatus: false,
        triggerEvent: 'incident.created'
      });
    }
  });
}

export async function escalateStaleReviews() {
  const candidates = await findReviewEscalationCandidates();

  if (!candidates.length) {
    return [];
  }

  const createdIncidents = [];
  for (const task of candidates) {
    const incident = await Incident.create({
      severity: 'High',
      status: 'Open',
      linkedTaskId: task._id
    });
    createdIncidents.push(incident);
    domainEvents.emit('incident.created', { incident, ownerUserId: task.assigneeId });
  }

  return createdIncidents;
}
