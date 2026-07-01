const Borrowing = require('../models/Borrowing');
const Book = require('../models/Book');
const Member = require('../models/Member');

const getBorrowings = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = req.query;

    const pipeline = [];

    pipeline.push({
      $lookup: { from: 'members', localField: 'member', foreignField: '_id', as: 'member' },
    });
    pipeline.push({ $unwind: '$member' });
    pipeline.push({
      $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'book' },
    });
    pipeline.push({ $unwind: '$book' });

    const matchStage = {};
    if (status) matchStage.status = status;
    if (search) {
      matchStage.$or = [
        { 'member.name': { $regex: search, $options: 'i' } },
        { 'member.studentId': { $regex: search, $options: 'i' } },
        { 'book.title': { $regex: search, $options: 'i' } },
      ];
    }

    if (Object.keys(matchStage).length > 0) pipeline.push({ $match: matchStage });

    const countPipeline = [...pipeline, { $count: 'total' }];
    const countResult = await Borrowing.aggregate(countPipeline);
    const total = countResult[0]?.total || 0;

    pipeline.push({ $sort: { createdAt: -1 } });
    pipeline.push({ $skip: (page - 1) * Number(limit) });
    pipeline.push({ $limit: Number(limit) });

    const borrowings = await Borrowing.aggregate(pipeline);

    res.json({
      success: true,
      data: borrowings,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
        limit: Number(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getBorrowingById = async (req, res) => {
  try {
    const borrowing = await Borrowing.findById(req.params.id)
      .populate('member')
      .populate('book')
      .populate('processedBy', 'name email');
    if (!borrowing) return res.status(404).json({ success: false, message: 'Borrowing not found' });
    res.json({ success: true, data: borrowing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createBorrowing = async (req, res) => {
  try {
    const { memberId, bookId, borrowDate, dueDate, notes } = req.body;

    const member = await Member.findById(memberId);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

    if (book.availableStock < 1) {
      return res.status(400).json({ success: false, message: 'No available stock for this book' });
    }

    // Check if member already borrowed this book
    const existing = await Borrowing.findOne({
      member: memberId,
      book: bookId,
      status: 'borrowed',
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Member has already borrowed this book' });
    }

    const borrowing = await Borrowing.create({
      member: memberId,
      book: bookId,
      borrowDate: borrowDate || Date.now(),
      dueDate,
      notes,
      processedBy: req.user._id,
    });

    // Decrease available stock
    await Book.findByIdAndUpdate(bookId, { $inc: { availableStock: -1 } });

    const populated = await Borrowing.findById(borrowing._id)
      .populate('member')
      .populate('book')
      .populate('processedBy', 'name email');

    res.status(201).json({ success: true, message: 'Book borrowed successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const returnBook = async (req, res) => {
  try {
    const { returnDate, notes } = req.body;
    const borrowing = await Borrowing.findById(req.params.id);

    if (!borrowing) return res.status(404).json({ success: false, message: 'Borrowing not found' });
    if (borrowing.status === 'returned') {
      return res.status(400).json({ success: false, message: 'Book already returned' });
    }

    const actualReturnDate = returnDate ? new Date(returnDate) : new Date();
    const fine = borrowing.calculateFine(actualReturnDate);

    borrowing.returnDate = actualReturnDate;
    borrowing.status = 'returned';
    borrowing.fine = fine;
    if (notes) borrowing.notes = notes;
    await borrowing.save();

    // Increase available stock
    await Book.findByIdAndUpdate(borrowing.book, { $inc: { availableStock: 1 } });

    const populated = await Borrowing.findById(borrowing._id)
      .populate('member')
      .populate('book')
      .populate('processedBy', 'name email');

    res.json({ success: true, message: 'Book returned successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getActiveBorrowings = async (req, res) => {
  try {
    const borrowings = await Borrowing.find({ status: 'borrowed' })
      .populate('member', 'name studentId')
      .populate('book', 'title author')
      .sort({ dueDate: 1 });
    res.json({ success: true, data: borrowings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getBorrowings, getBorrowingById, createBorrowing, returnBook, getActiveBorrowings };
