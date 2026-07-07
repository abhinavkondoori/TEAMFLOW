import { Project } from '../models/Project.js';

export async function listProjects(req, res, next) {
  try {
    const projects = await Project.find().lean();
    res.json(projects);
  } catch (error) {
    next(error);
  }
}

export async function createProject(req, res, next) {
  try {
    const project = await Project.create(req.body);
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
}
