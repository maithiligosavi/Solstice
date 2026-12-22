import { Router } from 'express';
import { body } from 'express-validator';
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.use(requireAuth);

const addItemValidation = [
  body('productId')
    .isInt({ min: 1 })
    .withMessage('Valid product ID is required.'),
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Quantity must be at least 1.'),
  body('selectedSize')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Selected size is invalid.'),
];

const updateItemValidation = [
  body('quantity')
    .isInt({ min: 1, max: 50 })
    .withMessage('Quantity must be at least 1.'),
];

router.get('/', getCart);
router.post('/items', addItemValidation, validateRequest, addCartItem);
router.patch('/items/:id', updateItemValidation, validateRequest, updateCartItem);
router.delete('/items/:id', removeCartItem);
router.delete('/', clearCart);

export default router;
