import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { exportReport, getInventoryReport, getMovementReport, getReportSummary } from '../controllers/reportController.js';

const router = Router();

router.get('/summary', protect, getReportSummary);
router.get('/inventory', protect, getInventoryReport);
router.get('/movements', protect, getMovementReport);
router.get('/export', protect, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER), exportReport);

export default router;

