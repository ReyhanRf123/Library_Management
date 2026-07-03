const mongoose = require('mongoose');
const borrowingSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: [true, 'Member is required'],
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book is required'],
    },
    borrowDate: {
      type: Date,
      required: [true, 'Borrow date is required'],
      default: Date.now,
    },
    dueDate: {
      type: Date,
      default: null,
      required: [
        function () { return !['pending', 'rejected'].includes(this.status); },
        'Due date is required',
      ],
    },
    returnDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'borrowed', 'returned', 'overdue', 'rejected'],
      default: 'borrowed',
    },
    fine: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      trim: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: null,
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

borrowingSchema.virtual('isOverdue').get(function () {
  if (this.status === 'returned') return false;
  if (!this.dueDate) return false;
  return new Date() > this.dueDate;
});

borrowingSchema.methods.calculateFine = function (returnDate) {
  const due = new Date(this.dueDate);
  const returned = new Date(returnDate || Date.now());
  if (returned <= due) return 0;
  const diffTime = Math.abs(returned - due);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays * 1000;
};

module.exports = mongoose.model('Borrowing', borrowingSchema);