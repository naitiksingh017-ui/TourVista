const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1200,
    },
    visitDate: {
      type: String,
      default: '2026-08',
    },
    travelType: {
      type: String,
      enum: ['Solo', 'Couple', 'Family', 'Friends', 'Business'],
      default: 'Couple',
    },
    status: {
      type: String,
      enum: ['Published', 'Flagged', 'Hidden'],
      default: 'Published',
    },
  },
  { timestamps: true }
);

reviewSchema.index({ destination: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
