const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    expenseId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Payroll & Stipends',
        'Cloud & Hosting',
        'Software & APIs',
        'Marketing & Ads',
        'Office & Operations',
        'Mentorship & Events'
      ],
      default: 'Office & Operations'
    },
    amount: { type: Number, required: true, min: 0 },
    expenseDate: { type: String, required: true, trim: true },
    vendor: { type: String, default: '', trim: true },
    paymentMode: { type: String, default: 'UPI / Bank', trim: true },
    notes: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
