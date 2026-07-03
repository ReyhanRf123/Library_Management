const express = require('express');
const { body } = require('express-validator');
const {
  getBorrowings, getBorrowingById, createBorrowing, returnBook, getActiveBorrowings,
  getMyBorrowings, requestBorrowing, getPendingBorrowings, approveBorrowing, rejectBorrowing,
} = require('../controllers/borrowingController');
const { protect, memberOnly } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');
const router = express.Router();

const notMember = (req, res, next) => {
  if (req.user.role === 'member') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  next();
};

router.use(protect);

// Member-only
router.get('/my', memberOnly, getMyBorrowings);
router.post(
  '/request',
  memberOnly,
  [body('bookId').notEmpty().withMessage('Book is required')],
  validate,
  requestBorrowing
);

// Admin/staff-only (must be above '/:id')
router.get('/pending', notMember, getPendingBorrowings);
router.put(
  '/:id/approve',
  notMember,
  [body('dueDate').isISO8601().withMessage('Valid due date is required')],
  validate,
  approveBorrowing
);
router.put('/:id/reject', notMember, rejectBorrowing);

// General
router.get('/', getBorrowings);
router.get('/active', getActiveBorrowings);
router.get('/:id', getBorrowingById);
router.post(
  '/',
  [
    body('memberId').notEmpty().withMessage('Member is required'),
    body('bookId').notEmpty().withMessage('Book is required'),
    body('dueDate').isISO8601().withMessage('Valid due date is required'),
  ],
  validate,
  createBorrowing
);
router.put('/:id/return', returnBook);

module.exports = router;