const Borrowing = require('../models/Borrowing');

const getBorrowReport = async (req, res) => {
  try {
    const { startDate, endDate, page = 1, limit = 10 } = req.query;
    const pipeline = [];

    const matchStage = { status: { $in: ['borrowed', 'overdue'] } };
    if (startDate || endDate) {
      matchStage.borrowDate = {};
      if (startDate) matchStage.borrowDate.$gte = new Date(startDate);
      if (endDate) matchStage.borrowDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59));
    }
    pipeline.push({ $match: matchStage });

    pipeline.push({
      $lookup: { from: 'members', localField: 'member', foreignField: '_id', as: 'member' },
    });
    pipeline.push({ $unwind: '$member' });
    pipeline.push({
      $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'book' },
    });
    pipeline.push({ $unwind: '$book' });

    const countResult = await Borrowing.aggregate([...pipeline, { $count: 'total' }]);
    const total = countResult[0]?.total || 0;

    pipeline.push({ $sort: { borrowDate: -1 } });
    pipeline.push({ $skip: (page - 1) * Number(limit) });
    pipeline.push({ $limit: Number(limit) });

    const data = await Borrowing.aggregate(pipeline);

    res.json({
      success: true,
      data,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getReturnReport = async (req, res) => {
  try {
    const { startDate, endDate, page = 1, limit = 10 } = req.query;
    const pipeline = [];

    const matchStage = { status: 'returned' };
    if (startDate || endDate) {
      matchStage.returnDate = {};
      if (startDate) matchStage.returnDate.$gte = new Date(startDate);
      if (endDate) matchStage.returnDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59));
    }
    pipeline.push({ $match: matchStage });

    pipeline.push({
      $lookup: { from: 'members', localField: 'member', foreignField: '_id', as: 'member' },
    });
    pipeline.push({ $unwind: '$member' });
    pipeline.push({
      $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'book' },
    });
    pipeline.push({ $unwind: '$book' });

    const countResult = await Borrowing.aggregate([...pipeline, { $count: 'total' }]);
    const total = countResult[0]?.total || 0;

    pipeline.push({ $sort: { returnDate: -1 } });
    pipeline.push({ $skip: (page - 1) * Number(limit) });
    pipeline.push({ $limit: Number(limit) });

    const data = await Borrowing.aggregate(pipeline);

    res.json({
      success: true,
      data,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getBorrowReport, getReturnReport };
