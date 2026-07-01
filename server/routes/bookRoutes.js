const express = require('express');
const { body } = require('express-validator');
const {
  getBooks, getBookById, createBook, updateBook, deleteBook, getCategories,
} = require('../controllers/bookController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const { validate } = require('../middlewares/validationMiddleware');

const router = express.Router();

const bookValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('author').notEmpty().withMessage('Author is required'),
  body('publisher').notEmpty().withMessage('Publisher is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('isbn').notEmpty().withMessage('ISBN is required'),
  body('year').isInt({ min: 1000, max: new Date().getFullYear() + 1 }).withMessage('Valid year is required'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
];

router.use(protect);

router.get('/', getBooks);
router.get('/categories', getCategories);
router.get('/:id', getBookById);
router.post('/', upload.single('coverImage'), bookValidation, validate, createBook);
router.put('/:id', upload.single('coverImage'), validate, updateBook);
router.delete('/:id', deleteBook);

module.exports = router;
