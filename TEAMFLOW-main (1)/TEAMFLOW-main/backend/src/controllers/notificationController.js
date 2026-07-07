import { Notification } from '../models/Notification.js';

export async function listNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ userId: req.params.userId }).lean();
    res.json(notifications);
  } catch (error) {
    next(error);
  }
}
