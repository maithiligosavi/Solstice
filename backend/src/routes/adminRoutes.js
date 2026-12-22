import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  fetchDashboardStats,
  fetchEnquiries,
  fetchEnquiryById,
  fetchUserById,
  fetchUsers,
  patchEnquiryStatus,
} from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import { adminRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { ALLOWED_ENQUIRY_STATUSES } from '../models/adminModel.js';

const router = Router();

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
  query('sort')
    .optional()
    .isIn(['newest', 'oldest'])
    .withMessage('Invalid sort order.'),
  query('page').optional().isInt({ min: 1, max: 10000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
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

export default router;
