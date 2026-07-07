import { Router } from 'express';
import { createIncident, listIncidents } from '../controllers/incidentController.js';

const router = Router();

router.get('/', listIncidents);
router.post('/', createIncident);

export default router;
