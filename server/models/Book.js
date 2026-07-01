const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
    },
    publisher: {
      type: String,
      required: [true, 'Publisher is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    isbn: {
      type: String,
      required: [true, 'ISBN is required'],
      unique: true,
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Publication year is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: 0,
    },
    availableStock: {
      type: Number,
      required: true,
      min: 0,
    },
    coverImage: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

bookSchema.pre('save', function (next) {
  if (this.isNew) {
    this.availableStock = this.quantity;
  }
  next();
});

module.exports = mongoose.model('Book', bookSchema);
