const mongoose = require('mongoose');

const programSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['internship', 'course'], required: true },
    title: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    mode: { type: String, required: true, trim: true },
    fee: { type: Number, required: true, default: 1499 },
    stack: [{ type: String, trim: true }],
    modules: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['Applications Open', 'Batch Full'],
      default: 'Applications Open'
    },
    driveLink: { type: String, default: '', trim: true },
    description: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Program', programSchema);
