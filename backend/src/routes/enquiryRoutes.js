import { Router } from 'express';
import { body } from 'express-validator';
import { submitEnquiry } from '../controllers/enquiryController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

const PHONE_REGEX = /^[+\d][\d\s().-]{5,24}$/;

const enquiryValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Please enter your full name.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Please enter your email address.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail({ gmail_remove_dots: false })
    .isLength({ max: 255 })
    .withMessage('Email address is too long.'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Please enter your phone number.')
    .matches(PHONE_REGEX)
    .withMessage('Please enter a valid phone number.'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Please add a subject.')
    .isLength({ min: 2, max: 200 })
    .withMessage('Subject must be between 2 and 200 characters.'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Please write your message.')
    .isLength({ min: 5, max: 5000 })
    .withMessage('Message must be between 5 and 5000 characters.'),
];

router.post('/', optionalAuth, enquiryValidation, validateRequest, submitEnquiry);

export default router;
