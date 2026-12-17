const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    audience: {
      type: String,
      enum: ['All Users', 'Students & Interns', 'Employees & Mentors', 'Clients'],
      default: 'All Users'
    },
    priority: {
      type: String,
      enum: ['Normal', 'Important', 'Urgent'],
      default: 'Normal'
    },
    message: { type: String, required: true, trim: true },
    pinned: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);
