const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, uppercase: true, trim: true },
    employeeName: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Present', 'Half-Day', 'Remote / WFH', 'Absent'],
      default: 'Present'
    },
    checkInTime: { type: String, default: '', trim: true },
    checkOutTime: { type: String, default: '', trim: true },
    workLog: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Attendance || mongoose.model('Attendance', attendanceSchema);
