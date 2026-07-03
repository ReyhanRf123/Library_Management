const express = require('express');
const { body } = require('express-validator');
const {
  getMembers, getMemberById, createMember, updateMember, deleteMember,
} = require('../controllers/memberController');
const { protect } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');

const router = express.Router();

const memberValidation = [
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('name').notEmpty().withMessage('Name is required'),
  body('faculty').notEmpty().withMessage('Faculty is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone is required'),
];

router.use(protect);

router.get('/', getMembers);
router.get('/:id', getMemberById);
router.post('/', memberValidation, validate, createMember);
router.put('/:id', memberValidation , validate, updateMember);
router.delete('/:id', deleteMember);

module.exports = router;
