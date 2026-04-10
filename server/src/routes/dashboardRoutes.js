import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getDashboardOverview } from '../controllers/dashboardController.js';

const router = Router();

router.get('/overview', protect, getDashboardOverview);

export default router;

