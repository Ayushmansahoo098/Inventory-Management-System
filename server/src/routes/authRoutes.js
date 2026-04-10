import { Router } from 'express';
import {
  changePassword,
  login,
  loginValidators,
  logout,
  me,
  passwordValidators,
  profileValidators,
  register,
  registerValidators,
  updateProfile
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.post('/register', registerValidators, validateRequest, register);
router.post('/login', loginValidators, validateRequest, login);
router.post('/logout', protect, logout);
router.get('/me', protect, me);
router.put('/profile', protect, profileValidators, validateRequest, updateProfile);
router.put('/password', protect, passwordValidators, validateRequest, changePassword);

export default router;

