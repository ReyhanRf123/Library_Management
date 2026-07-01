const Book = require('../models/Book');
const Member = require('../models/Member');
const Borrowing = require('../models/Borrowing');

const getDashboardStats = async (req, res) => {
  try {
    const [totalBooks, totalMembers, totalBorrowed, totalReturned, recentBorrowings, overdueBooks] =
      await Promise.all([
        Book.countDocuments(),
        Member.countDocuments(),
        Borrowing.countDocuments({ status: 'borrowed' }),
        Borrowing.countDocuments({ status: 'returned' }),
        Borrowing.find({ status: 'borrowed' })
          .populate('member', 'name studentId')
          .populate('book', 'title author')
          .sort({ createdAt: -1 })
          .limit(5),
        Borrowing.find({
          status: 'borrowed',
          dueDate: { $lt: new Date() },
        })
          .populate('member', 'name studentId')
          .populate('book', 'title')
          .sort({ dueDate: 1 })
          .limit(5),
      ]);

    res.json({
      success: true,
      data: {
        totalBooks,
        totalMembers,
        totalBorrowed,
        totalReturned,
        recentBorrowings,
        overdueBooks,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardStats };
