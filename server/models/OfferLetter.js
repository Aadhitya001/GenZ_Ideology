const mongoose = require('mongoose');

const offerLetterSchema = new mongoose.Schema(
  {
    offerId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, trim: true, lowercase: true },
    studentPhone: { type: String, default: '', trim: true },
    programType: { type: String, enum: ['Internship', 'Course', 'Job'], default: 'Internship' },
    programTitle: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    mode: { type: String, default: 'Remote • Mentored', trim: true },
    startDate: { type: String, required: true, trim: true },
    issueDate: { type: String, required: true, trim: true },
    stipendOrPerks: {
      type: String,
      default: 'Hands-on Capstone Project, Mentor Code Reviews & MSME QR-Verified Certificate',
      trim: true
    },
    note: {
      type: String,
      default:
        'We are pleased to extend this official offer to join GenZ Ideology (MSME Reg: UDYAM-TN-20-0268169). You will collaborate on practical engineering deliverables with mentor reviews and earn a verified credential upon completion.',
      trim: true
    },
    status: { type: String, enum: ['Active', 'Revoked'], default: 'Active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('OfferLetter', offerLetterSchema);
