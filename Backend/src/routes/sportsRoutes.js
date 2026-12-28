import { Router } from 'express';
import {
  getSportsCampaigns,
  createSportsCampaign,
  updateSportsCampaign,
} from '../controllers/sportsController.js';

const router = Router();

router.get('/', getSportsCampaigns);
router.post('/', createSportsCampaign);
router.put('/:id', updateSportsCampaign);

export default router;
