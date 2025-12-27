const express = require('express');
const authController = require('../controllers/authController');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const signupValidation = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail()
    .toLowerCase()
    .custom((value) => {
      // Allow all valid email formats including university emails
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        throw new Error('Invalid email format');
      }
      return true;
    }),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('passwordConfirm')
    .notEmpty()
    .withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
  body('phone')
    .optional()
    .custom((value) => {
      if (!value) return true; // Phone is optional
      // Accept international format: +8801882069503, +1 234 567 8900, 01882069503, etc.
      // Allow 7-15 digits total (international standard)
      const cleanPhone = value.replace(/\s/g, '');
      const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,15}$/;
      if (!phoneRegex.test(cleanPhone)) {
        throw new Error('Please provide a valid phone number (7-15 digits, e.g., +8801882069503 or 01882069503)');
      }
      return true;
    }),
  body('role')
    .optional()
    .isIn(['patient', 'doctor', 'admin'])
    .withMessage('Invalid role'),
  body('specialization')
    .if(body('role').equals('doctor'))
    .notEmpty()
    .withMessage('Specialization is required for doctors')
    .trim(),
  validate,
];

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').exists().withMessage('Please provide a password'),
  validate,
];

const updatePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Please provide your current password'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('newPasswordConfirm')
    .notEmpty()
    .withMessage('Please confirm your new password')
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('Passwords do not match'),
  validate,
];

// Routes
router.post('/signup', signupValidation, authController.signup);
router.post('/login', loginValidation, authController.login);

// Protected routes (require authentication)
router.use(authController.protect);

router.patch(
  '/update-password',
  updatePasswordValidation,
  authController.updatePassword
);

// Admin only routes
router.use(authController.restrictTo('admin'));
// Add admin-only routes here

module.exports = router;
