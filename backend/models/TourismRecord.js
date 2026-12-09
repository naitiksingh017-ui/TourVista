const mongoose = require('mongoose');

const tourismRecordSchema = new mongoose.Schema(
  {
    recordCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
    },
    year: {
      type: Number,
      required: true,
      min: 2020,
      max: 2035,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    domesticVisitors: {
      type: Number,
      required: true,
      min: 0,
    },
    internationalVisitors: {
      type: Number,
      required: true,
      min: 0,
    },
    avgStayDays: {
      type: Number,
      required: true,
      min: 1,
      max: 60,
    },
    tourismRevenueUSD: {
      type: Number,
      required: true,
      min: 0,
    },
    satisfactionIndex: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    peakSeason: {
      type: Boolean,
      default: false,
    },
    dataSource: {
      type: String,
      default: 'TourVista Telemetry & Partner Boards',
    },
    notes: {
      type: String,
      maxlength: 400,
      default: '',
    },
  },
  { timestamps: true }
);

tourismRecordSchema.index({ destination: 1, year: 1, month: 1 });

module.exports = mongoose.model('TourismRecord', tourismRecordSchema);
