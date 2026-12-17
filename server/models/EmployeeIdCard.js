const mongoose = require('mongoose');

const employeeIdCardSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    cardType: { type: String, enum: ['Employee', 'Intern'], default: 'Employee' },
    fullName: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    department: { type: String, default: 'Engineering & Mentorship', trim: true },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Internship / Trainee', 'Consultant'],
      default: 'Full-Time'
    },
    email: { type: String, default: '', trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    bloodGroup: { type: String, default: '', trim: true },
    photoDataUrl: { type: String, default: '' },
    joiningDate: { type: String, default: '', trim: true },
    validThru: { type: String, default: '', trim: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmployeeIdCard', employeeIdCardSchema);
