const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    certId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    studentName: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Internship', 'Course', 'Project', 'Workshop'],
      default: 'Internship'
    },
    domain: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    issueDate: { type: String, required: true, trim: true },
    grade: { type: String, required: true, trim: true },
    note: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Active', 'Revoked'], default: 'Active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Certificate', certificateSchema);
