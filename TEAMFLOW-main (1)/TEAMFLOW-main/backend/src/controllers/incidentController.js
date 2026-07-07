import { Incident } from '../models/Incident.js';

export async function listIncidents(req, res, next) {
  try {
    const incidents = await Incident.find().lean();
    res.json(incidents);
  } catch (error) {
    next(error);
  }
}

export async function createIncident(req, res, next) {
  try {
    const incident = await Incident.create(req.body);
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
}
