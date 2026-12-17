const mongoose = require('mongoose');

const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    requesterName: { type: String, required: true, trim: true },
    requesterEmail: { type: String, required: true, trim: true, lowercase: true },
    requesterRole: {
      type: String,
      enum: ['Student', 'Employee', 'Client'],
      default: 'Student'
    },
    referenceId: { type: String, default: '', trim: true, uppercase: true },
    category: {
      type: String,
      enum: [
        'Technical / Code Bug',
        'Viva & IEEE Guidance',
        'Payment / Invoice',
        'Certificate / Offer Letter',
        'HR / Payroll / Leave',
        'Project Delivery'
      ],
      default: 'Technical / Code Bug'
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium'
    },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved'],
      default: 'Open'
    },
    adminReply: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.SupportTicket || mongoose.model('SupportTicket', supportTicketSchema);
