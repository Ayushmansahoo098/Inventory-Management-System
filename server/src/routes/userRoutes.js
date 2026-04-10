import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createUser,
  createUserValidators,
  deleteUser,
  listUsers,
  updateUser,
  updateUserValidators
} from '../controllers/userController.js';

const router = Router();

router.get('/', protect, authorizeRoles(ROLES.ADMIN), listUsers);
router.post('/', protect, authorizeRoles(ROLES.ADMIN), createUserValidators, validateRequest, createUser);
router.put('/:id', protect, authorizeRoles(ROLES.ADMIN), updateUserValidators, validateRequest, updateUser);
router.delete('/:id', protect, authorizeRoles(ROLES.ADMIN), deleteUser);

export default router;
