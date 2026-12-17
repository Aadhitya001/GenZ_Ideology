const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema(
  {
    leaveId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    employeeId: { type: String, required: true, uppercase: true, trim: true },
    employeeName: { type: String, required: true, trim: true },
    employeeEmail: { type: String, default: '', trim: true, lowercase: true },
    leaveType: {
      type: String,
      enum: ['Casual Leave', 'Sick Leave', 'Academic / Exam Leave', 'Work From Home', 'Earned Leave'],
      default: 'Casual Leave'
    },
    fromDate: { type: String, required: true, trim: true },
    toDate: { type: String, required: true, trim: true },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    },
    adminNote: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.LeaveRequest || mongoose.model('LeaveRequest', leaveRequestSchema);
