const mongoose = require('mongoose');

const projectMilestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    projectCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Client Website', 'Final-Year Project', 'IEEE Research', 'Mobile App', 'Custom ERP'],
      default: 'Client Website'
    },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, default: '', trim: true, lowercase: true },
    clientPhone: { type: String, default: '', trim: true },
    assignedTo: { type: String, default: 'GenZ Engineering Studio', trim: true },
    status: {
      type: String,
      enum: ['Planning', 'In Progress', 'Review / Viva Prep', 'Delivered', 'On Hold'],
      default: 'Planning'
    },
    progress: { type: Number, default: 15, min: 0, max: 100 },
    totalBudget: { type: Number, default: 0, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    dueDate: { type: String, default: '', trim: true },
    deliverableUrl: { type: String, default: '', trim: true },
    milestones: { type: [projectMilestoneSchema], default: [] },
    notes: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Project || mongoose.model('Project', projectSchema);
