const mongoose = require('mongoose');

const experienceLetterSchema = new mongoose.Schema(
  {
    expId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    employeeName: { type: String, required: true, trim: true },
    employeeEmail: { type: String, default: '', trim: true, lowercase: true },
    employeePhone: { type: String, default: '', trim: true },
    employeeCode: { type: String, default: '', trim: true, uppercase: true },
    designation: { type: String, required: true, trim: true },
    department: { type: String, default: 'Engineering & Mentorship', trim: true },
    startDate: { type: String, required: true, trim: true },
    endDate: { type: String, required: true, trim: true },
    issueDate: { type: String, required: true, trim: true },
    performanceNote: {
      type: String,
      default:
        'During this tenure, their technical contributions, professionalism, problem-solving ability, and conduct were exemplary. We wish them great success in all future endeavors.',
      trim: true
    },
    status: { type: String, enum: ['Active', 'Revoked'], default: 'Active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExperienceLetter', experienceLetterSchema);
