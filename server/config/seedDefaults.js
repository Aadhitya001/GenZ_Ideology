const bcrypt = require('bcryptjs');
const SiteSettings = require('../models/SiteSettings');
const Service = require('../models/Service');
const Program = require('../models/Program');
const Career = require('../models/Career');
const Certificate = require('../models/Certificate');
const Inquiry = require('../models/Inquiry');
const Enrollment = require('../models/Enrollment');
const OfferLetter = require('../models/OfferLetter');
const EmployeeIdCard = require('../models/EmployeeIdCard');
const ExperienceLetter = require('../models/ExperienceLetter');
const Project = require('../models/Project');
const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const Payslip = require('../models/Payslip');
const Expense = require('../models/Expense');
const SupportTicket = require('../models/SupportTicket');
const Announcement = require('../models/Announcement');

const DEFAULT_SETTINGS = {
  singletonKey: 'primary',
  phoneDisplay: '+91 9043577343',
  secondaryPhoneDisplay: '+91 9965746619',
  whatsappDigits: '919043577343',
  email: 'genzideology786@gmail.com',
  instagramHandle: '@genz_ideology_',
  instagramUrl: 'https://www.instagram.com/genz_ideology_/',
  linkedinUrl: 'https://www.linkedin.com/company/genz-ideology/',
  communityUrl: 'https://chat.whatsapp.com/LCQTBr852j1JpjtyvFbocA?s=sw&p=a&iam=2',
  adminUser: 'admin',
  adminDefaultPass: 'genz@2026'
};

const DEFAULT_SERVICES = [
  {
    tag: 'Academic Engineering',
    title: 'Student Final-Year & Mini Projects',
    description:
      'End-to-end architecture, clean commented source code, live deployment, and dataset training tailored for CSE, IT, AI/ML, and Full-Stack domains.',
    highlights: ['Full Source Code', 'Live Hosting Setup', 'Architecture Walkthrough', '100% Working Demo']
  },
  {
    tag: 'Digital Luxury Web',
    title: 'Modern Custom Websites',
    description:
      'Editorial-grade responsive websites, interactive portfolios, and business portals crafted with cinematic visuals and lightning-fast performance.',
    highlights: ['Responsive UI/UX', 'SEO & Speed Tuned', 'Interactive Forms', 'Zero-Bloat Delivery']
  },
  {
    tag: 'Research & Documentation',
    title: 'IEEE Papers & Project Reports',
    description:
      'Publication-ready IEEE conference manuscripts, university project reports, UML/DFD architecture diagrams, and low-plagiarism technical writing.',
    highlights: ['IEEE Format Ready', 'System Diagrams', 'Plagiarism Checked', 'Abstract to Conclusion']
  },
  {
    tag: 'Defense Mastery',
    title: '1-on-1 Viva & Review Coaching',
    description:
      'Personalized mock viva sessions, code-line explanations, slide deck structuring, and tough reviewer Q&A preparation before your final evaluation.',
    highlights: ['Live Mock Reviews', 'Code Deep-Dive', 'PPT Deck Refinement', 'Confidence Coaching']
  }
];

const DEFAULT_PROGRAMS = [
  {
    type: 'internship',
    title: 'Full-Stack Web Engineering Internship',
    duration: '6 Weeks',
    mode: 'Remote • Beginner to Pro',
    fee: 1499,
    stack: ['HTML5', 'Tailwind CSS', 'JavaScript', 'Node.js', 'MongoDB'],
    modules: [
      'Module 1: Editorial UI Architecture & Tailwind Systems',
      'Module 2: React State & Interactive Component Engineering',
      'Module 3: Express REST APIs, JWT Auth & MongoDB Schemas',
      'Module 4: Production Deployment, Code Review & Final Project'
    ],
    status: 'Applications Open',
    description:
      'Build and deploy real client-grade web interfaces with weekly mentor code reviews and an official QR-verified certificate.'
  },
  {
    type: 'internship',
    title: 'Applied AI & Machine Learning Internship',
    duration: '8 Weeks',
    mode: 'Remote • Project-Driven',
    fee: 1999,
    stack: ['Python', 'Scikit-Learn', 'Deep Learning', 'FastAPI', 'Model Eval'],
    modules: [
      'Module 1: Feature Engineering & Exploratory Data Pipelines',
      'Module 2: Classical & Deep Neural Model Training',
      'Module 3: FastAPI Model Serving & Evaluation Benchmarks',
      'Module 4: IEEE Technical Report & Capstone Presentation'
    ],
    status: 'Applications Open',
    description:
      'Design, train, and serve end-to-end predictive ML pipelines with IEEE-style technical reporting.'
  },
  {
    type: 'course',
    title: 'Modern Frontend & Editorial UI Mastery',
    duration: '4 Weeks',
    mode: 'Live Cohort • Hands-On',
    fee: 999,
    stack: ['React', 'Tailwind CSS', 'Canvas API', 'SVG Motion', 'Responsive UX'],
    modules: [
      'Module 1: Typography, Dark Luxury Palettes & Glassmorphism',
      'Module 2: Interactive HTML5 Canvas & Custom SVG Motion',
      'Module 3: Component Design Systems & State Architecture',
      'Module 4: Capstone Portfolio Launch & Certification'
    ],
    status: 'Applications Open',
    description:
      'Craft high-contrast luxury web applications and interactive visualizations with production architecture.'
  },
  {
    type: 'course',
    title: 'Final-Year Research, IEEE & Viva Accelerator',
    duration: '3 Weeks',
    mode: 'Mentored • Fast-Track',
    fee: 1299,
    stack: ['IEEE LaTeX/Docs', 'System Design', 'UML', 'Viva Defense'],
    modules: [
      'Module 1: Problem Framing & IEEE Literature Survey',
      'Module 2: System Architecture, UML & Experimental Metrics',
      'Module 3: Plagiarism-Free IEEE Manuscript Writing',
      'Module 4: Mock Panel Viva Defense & Slide Review'
    ],
    status: 'Batch Full',
    description:
      'Master technical paper structuring, novelty framing, and confident panel defense for university projects.'
  }
];

const DEFAULT_CAREERS = [
  {
    title: 'Student Project Mentor',
    type: 'Part-Time • Remote',
    compensation: 'Project Stipend + Lead Badge',
    description:
      'Guide engineering students through Full-Stack, AI/ML, and Cloud project builds, code debugging, and review readiness.'
  },
  {
    title: 'Technical Documentation & IEEE Writer',
    type: 'Flexible • Remote',
    compensation: 'Per-Deliverable Honorarium',
    description:
      'Author crisp IEEE manuscripts, system architecture diagrams, and structured project reports with academic rigor.'
  },
  {
    title: 'Campus Ambassador',
    type: 'Leadership • Hybrid',
    compensation: 'Incentives + Verified Cert',
    description:
      'Represent GenZ Ideology at your college, coordinate workshops, and connect peers with project & internship cohorts.'
  }
];

const DEFAULT_CERTIFICATES = [
  {
    certId: 'GZI-2026-1001',
    studentName: 'Aarav Krishnan',
    category: 'Internship',
    domain: 'Full-Stack Web & AI Systems',
    duration: '8 Weeks (May - Jul 2026)',
    issueDate: '2026-07-15',
    grade: 'A+ (Distinction)',
    note: 'For exemplary architectural execution, clean production code delivery, and leadership during the GenZ Ideology Summer Cohort.',
    status: 'Active'
  }
];

const DEFAULT_OFFER_LETTERS = [
  {
    offerId: 'GZI-OFR-2026-1001',
    studentName: 'Karthik Raja',
    studentEmail: 'genzideology786@gmail.com',
    studentPhone: '+91 98765 43210',
    programType: 'Internship',
    programTitle: 'Full-Stack Web Engineering Internship',
    duration: '6 Weeks',
    mode: 'Remote • Beginner to Pro',
    startDate: '2026-12-15',
    issueDate: '2026-12-13',
    stipendOrPerks: 'Live Client Architecture, Mentor Code Reviews & MSME QR-Verified Certificate',
    note: 'We are delighted to offer you a mentored Internship seat with GenZ Ideology (MSME Reg: UDYAM-TN-20-0268169). Complete your project milestones to receive your official QR-verified completion certificate.',
    status: 'Active'
  }
];

const DEFAULT_ID_CARDS = [
  {
    employeeId: 'GZI-EMP-2026-101',
    cardType: 'Employee',
    fullName: 'Karthik Raja',
    designation: 'Lead Full-Stack Mentor',
    department: 'Engineering & Mentorship',
    employmentType: 'Full-Time',
    email: 'genzideology786@gmail.com',
    phone: '+91 9043577343',
    bloodGroup: 'O+',
    photoDataUrl: '',
    joiningDate: '2026-01-15',
    validThru: '2027-01-14',
    status: 'Active'
  },
  {
    employeeId: 'GZI-INT-2026-101',
    cardType: 'Intern',
    fullName: 'Divya Bharathi',
    designation: 'Full-Stack Web Engineering Intern',
    department: 'MERN Stack Internship Cohort',
    employmentType: 'Internship / Trainee',
    email: 'intern@genzideology.com',
    phone: '+91 9965746619',
    bloodGroup: 'B+',
    photoDataUrl: '',
    joiningDate: '2026-12-01',
    validThru: '2027-03-01',
    status: 'Active'
  }
];

const DEFAULT_EXPERIENCE_LETTERS = [
  {
    expId: 'GZI-EXP-2026-101',
    employeeName: 'Karthik Raja',
    employeeEmail: 'genzideology786@gmail.com',
    employeePhone: '+91 9043577343',
    employeeCode: 'GZI-EMP-2026-101',
    designation: 'Lead Full-Stack Mentor',
    department: 'Engineering & Mentorship',
    startDate: '2026-01-15',
    endDate: '2026-12-15',
    issueDate: '2026-12-16',
    performanceNote:
      'During this tenure with GenZ Ideology, their technical execution, mentorship, architectural discipline, and dedication were exemplary. We wish them continued success in all future endeavors.',
    status: 'Active'
  }
];

const DEFAULT_PROJECTS = [
  {
    projectCode: 'PRJ-2026-101',
    title: 'AI Smart Campus Attendance & Analytics Portal',
    category: 'Final-Year Project',
    clientName: 'Arjun Karthik',
    clientEmail: 'arjun.student@example.com',
    clientPhone: '+91 9043577343',
    assignedTo: 'Karthik Raja (GZI-EMP-2026-101)',
    status: 'In Progress',
    progress: 50,
    totalBudget: 6500,
    paidAmount: 3500,
    dueDate: '2026-12-30',
    deliverableUrl: 'https://github.com/Aadhitya001/GenZ_Ideology',
    milestones: [
      { title: 'UI/UX Wireframe & Architecture Approved', completed: true },
      { title: 'Backend REST API & Database Schema', completed: true },
      { title: 'Model Training & Frontend Dashboard Integration', completed: false },
      { title: 'IEEE Documentation & Final Viva Coaching', completed: false }
    ],
    notes: 'Priority final-year review scheduled for first week of next month.'
  }
];

const DEFAULT_ATTENDANCE = [
  {
    employeeId: 'GZI-EMP-2026-101',
    employeeName: 'Karthik Raja',
    date: '2026-12-17',
    status: 'Present',
    checkInTime: '09:30 AM',
    checkOutTime: '06:15 PM',
    workLog: 'Mentored Full-Stack Internship batch and reviewed PRJ-2026-101 backend APIs.'
  }
];

const DEFAULT_LEAVES = [
  {
    leaveId: 'LVE-2026-101',
    employeeId: 'GZI-EMP-2026-101',
    employeeName: 'Karthik Raja',
    employeeEmail: 'genzideology786@gmail.com',
    leaveType: 'Casual Leave',
    fromDate: '2026-12-26',
    toDate: '2026-12-26',
    reason: 'Personal family event after Christmas batch review.',
    status: 'Approved',
    adminNote: 'Approved — handover completed with co-mentor.'
  }
];

const DEFAULT_PAYSLIPS = [
  {
    payslipId: 'PAY-2026-101',
    employeeId: 'GZI-EMP-2026-101',
    employeeName: 'Karthik Raja',
    employeeEmail: 'genzideology786@gmail.com',
    designation: 'Lead Full-Stack Mentor',
    department: 'Engineering & Mentorship',
    payPeriod: 'November 2026',
    payDate: '2026-12-01',
    basicPay: 22000,
    bonus: 3000,
    deductions: 0,
    netPay: 25000,
    paymentMode: 'Bank Transfer / UPI',
    transactionRef: 'UTR20261201GZI101',
    notes: 'Includes ₹3,000 performance mentor bonus for full cohort completion.'
  }
];

const DEFAULT_EXPENSES = [
  {
    expenseId: 'EXP-2026-101',
    title: 'Cloud Hosting, Domain & Mail Infrastructure',
    category: 'Cloud & Hosting',
    amount: 2450,
    expenseDate: '2026-12-05',
    vendor: 'Vercel / MongoDB Atlas Cloud',
    paymentMode: 'UPI / NetBanking',
    notes: 'Monthly production server & database backup allocation.'
  }
];

const DEFAULT_TICKETS = [
  {
    ticketId: 'TKT-2026-101',
    requesterName: 'Arjun Karthik',
    requesterEmail: 'arjun.student@example.com',
    requesterRole: 'Student',
    referenceId: 'PRJ-2026-101',
    category: 'Viva & IEEE Guidance',
    priority: 'Medium',
    subject: 'Request IEEE Base Paper PPT Template for Review 2',
    message: 'Need the formatted GenZ Ideology IEEE Review 2 architecture slide deck for my college guide.',
    status: 'Resolved',
    adminReply: 'Uploaded the IEEE Review 2 template to your project Drive folder and scheduled a 1:1 mock viva call.'
  }
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    title: 'GenZ Ideology Unified ERP Workspace Live',
    audience: 'All Users',
    priority: 'Important',
    message:
      'Students, Employees & Clients can now track live Projects, Daily Attendance, Leave Requests, Monthly Payslips, Support/Viva Tickets, Invoices, and Credentials from the User ERP Portal.',
    pinned: true
  }
];

let seedPromise = null;

async function ensureSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const existingSettings = await SiteSettings.findOne({ singletonKey: 'primary' }).lean();
      if (!existingSettings) {
        const adminPassHash = await bcrypt.hash(DEFAULT_SETTINGS.adminDefaultPass, 10);
        await SiteSettings.updateOne(
          { singletonKey: DEFAULT_SETTINGS.singletonKey },
          {
            $setOnInsert: {
              singletonKey: DEFAULT_SETTINGS.singletonKey,
              phoneDisplay: DEFAULT_SETTINGS.phoneDisplay,
              secondaryPhoneDisplay: DEFAULT_SETTINGS.secondaryPhoneDisplay,
              whatsappDigits: DEFAULT_SETTINGS.whatsappDigits,
              email: DEFAULT_SETTINGS.email,
              instagramHandle: DEFAULT_SETTINGS.instagramHandle,
              instagramUrl: DEFAULT_SETTINGS.instagramUrl,
              linkedinUrl: DEFAULT_SETTINGS.linkedinUrl,
              communityUrl: DEFAULT_SETTINGS.communityUrl,
              adminUser: DEFAULT_SETTINGS.adminUser,
              adminPassHash
            }
          },
          { upsert: true }
        );
      } else if (!existingSettings.secondaryPhoneDisplay) {
        await SiteSettings.updateOne(
          { singletonKey: 'primary' },
          { $set: { secondaryPhoneDisplay: DEFAULT_SETTINGS.secondaryPhoneDisplay } }
        );
      }

      if ((await Service.countDocuments()) === 0) {
        await Service.insertMany(DEFAULT_SERVICES);
      }
      if ((await Program.countDocuments()) === 0) {
        await Program.insertMany(DEFAULT_PROGRAMS);
      }
      if ((await Career.countDocuments()) === 0) {
        await Career.insertMany(DEFAULT_CAREERS);
      }
      if ((await Certificate.countDocuments()) === 0) {
        await Certificate.insertMany(DEFAULT_CERTIFICATES);
      }
      if ((await OfferLetter.countDocuments()) === 0) {
        await OfferLetter.insertMany(DEFAULT_OFFER_LETTERS);
      }
      if ((await EmployeeIdCard.countDocuments()) === 0) {
        await EmployeeIdCard.insertMany(DEFAULT_ID_CARDS);
      }
      if ((await ExperienceLetter.countDocuments()) === 0) {
        await ExperienceLetter.insertMany(DEFAULT_EXPERIENCE_LETTERS);
      }
      if ((await Project.countDocuments()) === 0) {
        await Project.insertMany(DEFAULT_PROJECTS);
      }
      if ((await Attendance.countDocuments()) === 0) {
        await Attendance.insertMany(DEFAULT_ATTENDANCE);
      }
      if ((await LeaveRequest.countDocuments()) === 0) {
        await LeaveRequest.insertMany(DEFAULT_LEAVES);
      }
      if ((await Payslip.countDocuments()) === 0) {
        await Payslip.insertMany(DEFAULT_PAYSLIPS);
      }
      if ((await Expense.countDocuments()) === 0) {
        await Expense.insertMany(DEFAULT_EXPENSES);
      }
      if ((await SupportTicket.countDocuments()) === 0) {
        await SupportTicket.insertMany(DEFAULT_TICKETS);
      }
      if ((await Announcement.countDocuments()) === 0) {
        await Announcement.insertMany(DEFAULT_ANNOUNCEMENTS);
      }
    } catch (err) {
      if (err && err.code !== 11000) {
        throw err;
      }
    } finally {
      seedPromise = null;
    }
  })();
  return seedPromise;
}

async function resetDatabaseToDefaults() {
  await Promise.all([
    SiteSettings.deleteMany({}),
    Service.deleteMany({}),
    Program.deleteMany({}),
    Career.deleteMany({}),
    Certificate.deleteMany({}),
    OfferLetter.deleteMany({}),
    EmployeeIdCard.deleteMany({}),
    ExperienceLetter.deleteMany({}),
    Project.deleteMany({}),
    Attendance.deleteMany({}),
    LeaveRequest.deleteMany({}),
    Payslip.deleteMany({}),
    Expense.deleteMany({}),
    SupportTicket.deleteMany({}),
    Announcement.deleteMany({}),
    Inquiry.deleteMany({}),
    Enrollment.deleteMany({})
  ]);
  await ensureSeeded();
}

module.exports = {
  DEFAULT_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_PROGRAMS,
  DEFAULT_CAREERS,
  DEFAULT_CERTIFICATES,
  DEFAULT_OFFER_LETTERS,
  DEFAULT_ID_CARDS,
  DEFAULT_EXPERIENCE_LETTERS,
  DEFAULT_PROJECTS,
  DEFAULT_ATTENDANCE,
  DEFAULT_LEAVES,
  DEFAULT_PAYSLIPS,
  DEFAULT_EXPENSES,
  DEFAULT_TICKETS,
  DEFAULT_ANNOUNCEMENTS,
  ensureSeeded,
  resetDatabaseToDefaults
};
