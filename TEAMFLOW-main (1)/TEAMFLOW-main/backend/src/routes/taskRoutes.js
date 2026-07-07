import { Router } from 'express';
import { addTaskDependency, createTask, listTasks, updateTask, updateTaskStatus } from '../controllers/taskController.js';

const router = Router();

router.get('/', listTasks);
router.post('/', createTask);
router.patch('/:id', updateTask);
router.post('/:id/dependencies', addTaskDependency);
router.patch('/:id/status', updateTaskStatus);

export default router;
