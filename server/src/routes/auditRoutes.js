import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { listAuditLogs } from '../controllers/auditController.js';

const router = Router();

router.get('/', protect, authorizeRoles(ROLES.ADMIN), listAuditLogs);

export default router;

