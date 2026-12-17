const mongoose = require('mongoose');

const payslipSchema = new mongoose.Schema(
  {
    payslipId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    employeeId: { type: String, required: true, uppercase: true, trim: true },
    employeeName: { type: String, required: true, trim: true },
    employeeEmail: { type: String, default: '', trim: true, lowercase: true },
    designation: { type: String, default: '', trim: true },
    department: { type: String, default: 'Engineering & Mentorship', trim: true },
    payPeriod: { type: String, required: true, trim: true },
    payDate: { type: String, required: true, trim: true },
    basicPay: { type: Number, required: true, min: 0 },
    bonus: { type: Number, default: 0, min: 0 },
    deductions: { type: Number, default: 0, min: 0 },
    netPay: { type: Number, required: true, min: 0 },
    paymentMode: { type: String, default: 'Bank Transfer / UPI', trim: true },
    transactionRef: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Payslip || mongoose.model('Payslip', payslipSchema);
