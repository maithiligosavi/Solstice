import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  getMyOrderById,
  getMyOrders,
  placeOrder,
} from '../controllers/orderController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { ALLOWED_PAYMENT_METHODS } from '../models/orderModel.js';

const router = Router();

const PHONE_REGEX = /^[+\d][\d\s().-]{5,24}$/;

router.use(requireAuth);

const placeOrderValidation = [
  body('shippingAddress')
    .trim()
    .notEmpty()
    .withMessage('Shipping address is required.')
    .isLength({ min: 10, max: 500 })
    .withMessage('Please enter a complete shipping address (10–500 characters).'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(PHONE_REGEX)
    .withMessage('Please enter a valid phone number.'),
  body('deliveryNotes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Delivery notes cannot exceed 500 characters.'),
  body('paymentMethod')
    .optional()
    .trim()
    .isIn(ALLOWED_PAYMENT_METHODS)
    .withMessage(
      `Payment method must be one of: ${ALLOWED_PAYMENT_METHODS.join(', ')}.`
    ),
];

const listMyOrdersValidation = [
  query('page').optional().isInt({ min: 1, max: 10000 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
];

const orderIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('A valid numeric order ID is required.'),
];

router.get('/', listMyOrdersValidation, validateRequest, getMyOrders);
router.get('/:id', orderIdValidation, validateRequest, getMyOrderById);
router.post('/', placeOrderValidation, validateRequest, placeOrder);

export default router;
