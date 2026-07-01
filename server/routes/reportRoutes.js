const express = require('express');
const { getBorrowReport, getReturnReport } = require('../controllers/reportController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/borrow', getBorrowReport);
router.get('/return', getReturnReport);

module.exports = router;
