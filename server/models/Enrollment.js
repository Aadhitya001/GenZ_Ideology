const mongoose = require('mongoose');

const enrollmentModuleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    completed: { type: Boolean, default: false }
  },
  { _id: false }
);

const enrollmentSchema = new mongoose.Schema(
  {
    enrollmentId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    programId: { type: String, required: true },
    programTitle: { type: String, required: true },
    programType: { type: String, enum: ['internship', 'course'], required: true },
    duration: { type: String, required: true },
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, trim: true, lowercase: true },
    studentPhone: { type: String, required: true, trim: true },
    amountPaid: { type: Number, required: true },
    paymentMethod: { type: String, required: true, default: 'UPI / Instant Pay' },
    transactionId: { type: String, required: true, trim: true },
    paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Paid' },
    invoiceNumber: { type: String, default: '', trim: true, uppercase: true },
    unlocked: { type: Boolean, default: false },
    modules: [enrollmentModuleSchema],
    completed: { type: Boolean, default: false },
    completedAt: { type: String, default: '' },
    certificateId: { type: String, default: '' }
  },
  { timestamps: true }
);

enrollmentSchema.index({ studentEmail: 1, enrollmentId: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
