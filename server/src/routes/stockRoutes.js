import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  listTransactions,
  stockAdjust,
  stockAdjustmentValidators,
  stockIn,
  stockInValidators,
  stockOut,
  stockOutValidators
} from '../controllers/stockController.js';

const router = Router();

router.get('/transactions', protect, listTransactions);
router.post('/in', protect, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF), stockInValidators, validateRequest, stockIn);
router.post('/out', protect, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF), stockOutValidators, validateRequest, stockOut);
router.post('/adjust', protect, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF), stockAdjustmentValidators, validateRequest, stockAdjust);

export default router;

