import { Router } from 'express';
import { MANAGEMENT_ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  categoryValidators,
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory
} from '../controllers/categoryController.js';

const router = Router();

router.get('/', protect, listCategories);
router.post('/', protect, authorizeRoles(...MANAGEMENT_ROLES), categoryValidators, validateRequest, createCategory);
router.put('/:id', protect, authorizeRoles(...MANAGEMENT_ROLES), categoryValidators, validateRequest, updateCategory);
router.delete('/:id', protect, authorizeRoles(...MANAGEMENT_ROLES), deleteCategory);

export default router;

