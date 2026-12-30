import { Router } from 'express';
import {
  getShortlists,
  toggleShortlist,
  getActivities,
  createActivity,
} from '../controllers/clubManagerController.js';

const router = Router();

router.get('/shortlist', getShortlists);
router.post('/shortlist/toggle', toggleShortlist);
router.get('/activities', getActivities);
router.post('/activities', createActivity);

export default router;
