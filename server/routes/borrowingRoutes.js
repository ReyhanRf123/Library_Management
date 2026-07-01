const express = require('express');
const { body } = require('express-validator');
const {
  getBorrowings, getBorrowingById, createBorrowing, returnBook, getActiveBorrowings,
} = require('../controllers/borrowingController');
const { protect } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');

const router = express.Router();

router.use(protect);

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
