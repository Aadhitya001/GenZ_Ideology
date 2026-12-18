const mongoose = require('mongoose');

const paymentReceiptSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, trim: true },
    invoiceNo: { type: String, required: true, unique: true, trim: true },
    paymentSessionId: { type: String, default: '', trim: true },
    paymentId: { type: String, default: '', trim: true },
    programId: { type: String, default: '', trim: true },
    itemTitle: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', trim: true },
    method: { type: String, default: 'Pending', trim: true },
    status: { type: String, enum: ['PENDING', 'PAID', 'FAILED'], default: 'PENDING' },
    paid: { type: Boolean, default: false },
    paidAt: { type: String, default: '', trim: true },
    customerId: { type: String, default: '', trim: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    customerPhone: { type: String, default: '', trim: true },
    enrollmentId: { type: String, default: '', trim: true, uppercase: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.PaymentReceipt || mongoose.model('PaymentReceipt', paymentReceiptSchema);
