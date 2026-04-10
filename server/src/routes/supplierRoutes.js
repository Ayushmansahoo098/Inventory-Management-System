import { Router } from 'express';
import { MANAGEMENT_ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createSupplier,
  deleteSupplier,
  listSuppliers,
  supplierValidators,
  updateSupplier
} from '../controllers/supplierController.js';

const router = Router();

router.get('/', protect, listSuppliers);
router.post('/', protect, authorizeRoles(...MANAGEMENT_ROLES), supplierValidators, validateRequest, createSupplier);
router.put('/:id', protect, authorizeRoles(...MANAGEMENT_ROLES), supplierValidators, validateRequest, updateSupplier);
router.delete('/:id', protect, authorizeRoles(...MANAGEMENT_ROLES), deleteSupplier);

export default router;

