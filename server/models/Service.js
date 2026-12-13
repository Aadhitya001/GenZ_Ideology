const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    tag: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    highlights: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
