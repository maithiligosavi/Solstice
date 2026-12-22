import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  fetchDashboardStats,
  fetchEnquiries,
  fetchEnquiryById,
  fetchOrderById,
  fetchOrders,
  fetchUserById,
  fetchUsers,
  patchEnquiryStatus,
  patchOrderStatus,
  patchUser,
  patchUserStatus,
  postUser,
} from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import { adminRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  ALLOWED_ENQUIRY_STATUSES,
  ALLOWED_USER_ROLES,
} from '../models/adminModel.js';
import {
  ALLOWED_ORDER_STATUSES,
  ALLOWED_PAYMENT_STATUSES,
} from '../models/orderModel.js';

const router = Router();

const PHONE_REGEX = /^[+\d][\d\s().-]{5,24}$/;

// Every admin route requires rate limiting, valid JWT auth, and admin role
router.use(adminRateLimiter, requireAuth, requireAdmin);

const idParamValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('A valid numeric resource ID is required.'),
];

const listUsersValidation = [
  query('search').optional().isString().isLength({ max: 120 }),
  query('dateFilter')
    .optional()
    .isIn(['all', 'today', '7d', '30d', 'this_month'])
    .withMessage('Invalid date filter.'),
  query('role')
    .optional()
    .isIn(['all', ...ALLOWED_USER_ROLES])
    .withMessage('Invalid role filter.'),
  query('status')
    .optional()
    .isIn(['all', 'active', 'inactive'])
    .withMessage('Invalid account status filter.'),
  query('sort')
    .optional()
    .isIn(['newest', 'oldest'])
    .withMessage('Invalid sort order.'),
  query('page').optional().isInt({ min: 1, max: 10000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

const userBaseFieldsValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail({ gmail_remove_dots: false })
    .isLength({ max: 255 })
    .withMessage('Email address is too long.'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(PHONE_REGEX)
    .withMessage('Please enter a valid phone number.'),
  body('role')
    .trim()
    .isIn(ALLOWED_USER_ROLES)
    .withMessage(`Role must be one of: ${ALLOWED_USER_ROLES.join(', ')}.`),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('Account status must be a boolean.'),
];

const createUserValidation = [
  ...userBaseFieldsValidation,
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.'),
];

const updateUserValidation = [
  ...idParamValidation,
  ...userBaseFieldsValidation,
  body('password')
    .optional({ values: 'falsy' })
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.'),
];

const updateUserStatusValidation = [
  ...idParamValidation,
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean value.'),
];

const listEnquiriesValidation = [
  query('search').optional().isString().isLength({ max: 120 }),
  query('status')
    .optional()
    .isIn(['All', ...ALLOWED_ENQUIRY_STATUSES])
    .withMessage('Invalid enquiry status filter.'),
  query('sort')
    .optional()
    .isIn(['newest', 'oldest'])
    .withMessage('Invalid sort order.'),
  query('page').optional().isInt({ min: 1, max: 10000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

const updateStatusValidation = [
  ...idParamValidation,
  body('status')
    .trim()
    .isIn(ALLOWED_ENQUIRY_STATUSES)
    .withMessage(
      `Status must be one of: ${ALLOWED_ENQUIRY_STATUSES.join(', ')}.`
    ),
];

router.get('/dashboard/stats', fetchDashboardStats);

router.get('/users', listUsersValidation, validateRequest, fetchUsers);
router.get('/users/:id', idParamValidation, validateRequest, fetchUserById);
router.post('/users', createUserValidation, validateRequest, postUser);
router.patch('/users/:id', updateUserValidation, validateRequest, patchUser);
router.patch(
  '/users/:id/status',
  updateUserStatusValidation,
  validateRequest,
  patchUserStatus
);

router.get(
  '/enquiries',
  listEnquiriesValidation,
  validateRequest,
  fetchEnquiries
);
router.get(
  '/enquiries/:id',
  idParamValidation,
  validateRequest,
  fetchEnquiryById
);
router.patch(
  '/enquiries/:id/status',
  updateStatusValidation,
  validateRequest,
  patchEnquiryStatus
);

const listOrdersValidation = [
  query('search').optional().isString().isLength({ max: 120 }),
  query('orderStatus')
    .optional()
    .isIn(['all', ...ALLOWED_ORDER_STATUSES])
    .withMessage('Invalid order status filter.'),
  query('paymentStatus')
    .optional()
    .isIn(['all', ...ALLOWED_PAYMENT_STATUSES])
    .withMessage('Invalid payment status filter.'),
  query('dateFilter')
    .optional()
    .isIn(['all', 'today', '7d', '30d', 'this_month'])
    .withMessage('Invalid date filter.'),
  query('sort')
    .optional()
    .isIn(['newest', 'oldest'])
    .withMessage('Invalid sort order.'),
  query('page').optional().isInt({ min: 1, max: 10000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

const updateOrderStatusValidation = [
  ...idParamValidation,
  body('orderStatus')
    .trim()
    .isIn(ALLOWED_ORDER_STATUSES)
    .withMessage(
      `Order status must be one of: ${ALLOWED_ORDER_STATUSES.join(', ')}.`
    ),
];

router.get('/orders', listOrdersValidation, validateRequest, fetchOrders);
router.get('/orders/:id', idParamValidation, validateRequest, fetchOrderById);
router.patch(
  '/orders/:id/status',
  updateOrderStatusValidation,
  validateRequest,
  patchOrderStatus
);

export default router;
