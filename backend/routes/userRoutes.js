const express = require('express');
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');
const { upload } = require('../utils/upload');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

const router = express.Router();

// Apply authentication middleware to all routes after this point
router.use(authController.protect);

// User profile routes
router.get('/me', userController.getMe, userController.getUser);
router.patch('/update-me', userController.updateMe);
router.delete('/delete-me', userController.deleteMe);

// Profile image upload
router.patch(
  '/upload-profile-image',
  upload.single('photo'),
  userController.uploadProfileImage
);

// Medical history routes (for patients)
router.post(
  '/medical-history',
  [
    body('condition').notEmpty().withMessage('Condition is required'),
    body('diagnosisDate').optional().isISO8601().toDate(),
    body('status')
      .optional()
      .isIn(['active', 'resolved', 'chronic'])
      .withMessage('Invalid status'),
    validate,
  ],
  userController.addMedicalHistory
);

// Doctor routes
router.get(
  '/doctors',
  authController.restrictTo('patient', 'admin'),
  userController.getAllDoctors
);

router.get(
  '/doctors/:id',
  authController.restrictTo('patient', 'admin'),
  userController.getDoctor
);

// Admin only routes
router.use(authController.restrictTo('admin'));

// Admin can get all users
router.get('/', userController.getAllUsers);

// Admin can get, update, or delete any user
router
  .route('/:id')
  .get(userController.getUser)
  .patch(userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;
