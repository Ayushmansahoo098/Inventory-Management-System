import { Router } from 'express';
import { MANAGEMENT_ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProductOptions,
  listProducts,
  productValidators,
  updateProduct
} from '../controllers/productController.js';

const router = Router();

router.get('/options', protect, getProductOptions);
router.get('/', protect, listProducts);
router.get('/:id', protect, getProduct);
router.post('/', protect, authorizeRoles(...MANAGEMENT_ROLES), productValidators, validateRequest, createProduct);
router.put('/:id', protect, authorizeRoles(...MANAGEMENT_ROLES), productValidators, validateRequest, updateProduct);
router.delete('/:id', protect, authorizeRoles(...MANAGEMENT_ROLES), deleteProduct);

export default router;

