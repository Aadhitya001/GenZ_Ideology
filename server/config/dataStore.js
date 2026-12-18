const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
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
const PaymentReceipt = require('../models/PaymentReceipt');
const {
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
} = require('./seedDefaults');

const LOCAL_DB_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), 'genz-ideology-local-db.json')
  : path.join(__dirname, '..', '.local-db.json');

let activeMode = 'mongodb'; // 'mongodb' | 'local'
let localData = null;

function makeId() {
  return crypto.randomBytes(12).toString('hex');
}

function isValidMongoId(id) {
  return mongoose.Types.ObjectId.isValid(String(id || ''));
}

function normalizePhoneDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

async function createWithUniqueIdRetry(getIdFn, createFn, maxAttempts = 8) {
  let attempt = 0;
  while (attempt < maxAttempts) {
    attempt += 1;
    const seqId = await getIdFn();
    try {
      return await createFn(seqId);
    } catch (err) {
      if (err && err.code === 11000 && attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 15 + Math.floor(Math.random() * 25)));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Could not allocate unique sequential ID after retries.');
}

function defaultModulesFor(title) {
  return [
    `Module 1: Foundations & Setup — ${title}`,
    'Module 2: Core Architecture & Hands-On Implementation',
    'Module 3: Integration, Testing & Mentor Review',
    'Module 4: Capstone Deployment & Final Assessment'
  ];
}

async function createSeededLocalData() {
  const now = new Date().toISOString();
  const adminPassHash = await bcrypt.hash(DEFAULT_SETTINGS.adminDefaultPass, 10);
  return {
    settings: {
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
    },
    services: DEFAULT_SERVICES.map((s) => ({ ...s, _id: makeId(), createdAt: now })),
    programs: DEFAULT_PROGRAMS.map((p) => ({ ...p, _id: makeId(), createdAt: now })),
    careers: DEFAULT_CAREERS.map((c) => ({ ...c, _id: makeId(), createdAt: now })),
    certificates: DEFAULT_CERTIFICATES.map((c) => ({ ...c, _id: makeId(), createdAt: now })),
    offerLetters: DEFAULT_OFFER_LETTERS.map((o) => ({ ...o, _id: makeId(), createdAt: now })),
    idCards: DEFAULT_ID_CARDS.map((idC) => ({ ...idC, _id: makeId(), createdAt: now })),
    experienceLetters: DEFAULT_EXPERIENCE_LETTERS.map((ex) => ({ ...ex, _id: makeId(), createdAt: now })),
    projects: DEFAULT_PROJECTS.map((pr) => ({ ...pr, _id: makeId(), createdAt: now })),
    attendance: DEFAULT_ATTENDANCE.map((a) => ({ ...a, _id: makeId(), createdAt: now })),
    leaves: DEFAULT_LEAVES.map((l) => ({ ...l, _id: makeId(), createdAt: now })),
    payslips: DEFAULT_PAYSLIPS.map((ps) => ({ ...ps, _id: makeId(), createdAt: now })),
    expenses: DEFAULT_EXPENSES.map((ep) => ({ ...ep, _id: makeId(), createdAt: now })),
    tickets: DEFAULT_TICKETS.map((t) => ({ ...t, _id: makeId(), createdAt: now })),
    announcements: DEFAULT_ANNOUNCEMENTS.map((an) => ({ ...an, _id: makeId(), createdAt: now })),
    paymentReceipts: [],
    inquiries: [],
    enrollments: []
  };
}

function saveLocal() {
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(localData, null, 2), 'utf8');
  } catch (err) {
    console.warn('Local store file write skipped:', err.message);
  }
}

async function initLocalStore() {
  activeMode = 'local';
  if (fs.existsSync(LOCAL_DB_PATH)) {
    try {
      const loaded = JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
      // Migrate older local-db files cleanly
      if (loaded.settings && !loaded.settings.secondaryPhoneDisplay) {
        loaded.settings.secondaryPhoneDisplay = DEFAULT_SETTINGS.secondaryPhoneDisplay;
      }
      if (!Array.isArray(loaded.enrollments)) loaded.enrollments = [];
      if (!Array.isArray(loaded.offerLetters)) {
        const now = new Date().toISOString();
        loaded.offerLetters = DEFAULT_OFFER_LETTERS.map((o) => ({ ...o, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.idCards)) {
        const now = new Date().toISOString();
        loaded.idCards = DEFAULT_ID_CARDS.map((idC) => ({ ...idC, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.experienceLetters)) {
        const now = new Date().toISOString();
        loaded.experienceLetters = DEFAULT_EXPERIENCE_LETTERS.map((ex) => ({ ...ex, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.projects)) {
        const now = new Date().toISOString();
        loaded.projects = DEFAULT_PROJECTS.map((pr) => ({ ...pr, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.attendance)) {
        const now = new Date().toISOString();
        loaded.attendance = DEFAULT_ATTENDANCE.map((a) => ({ ...a, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.leaves)) {
        const now = new Date().toISOString();
        loaded.leaves = DEFAULT_LEAVES.map((l) => ({ ...l, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.payslips)) {
        const now = new Date().toISOString();
        loaded.payslips = DEFAULT_PAYSLIPS.map((ps) => ({ ...ps, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.expenses)) {
        const now = new Date().toISOString();
        loaded.expenses = DEFAULT_EXPENSES.map((ep) => ({ ...ep, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.tickets)) {
        const now = new Date().toISOString();
        loaded.tickets = DEFAULT_TICKETS.map((t) => ({ ...t, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.announcements)) {
        const now = new Date().toISOString();
        loaded.announcements = DEFAULT_ANNOUNCEMENTS.map((an) => ({ ...an, _id: makeId(), createdAt: now }));
      }
      if (!Array.isArray(loaded.paymentReceipts)) loaded.paymentReceipts = [];
      if (Array.isArray(loaded.programs)) {
        loaded.programs = loaded.programs.map((p, idx) => {
          const def = DEFAULT_PROGRAMS[idx];
          return {
            ...p,
            fee: typeof p.fee === 'number' ? p.fee : def?.fee || (p.type === 'internship' ? 1499 : 999),
            modules:
              Array.isArray(p.modules) && p.modules.length
                ? p.modules
                : def?.modules || defaultModulesFor(p.title)
          };
        });
      }
      localData = loaded;
      saveLocal();
      return;
    } catch {
      // Corrupt file fallback
    }
  }
  localData = await createSeededLocalData();
  saveLocal();
}

async function initMongoStore() {
  activeMode = 'mongodb';
  await ensureSeeded();
}

function getMode() {
  return activeMode;
}

// -------- SETTINGS --------
async function getSettings() {
  if (activeMode === 'mongodb') {
    const doc = await SiteSettings.findOne({ singletonKey: 'primary' }).lean();
    if (doc && !doc.secondaryPhoneDisplay) {
      doc.secondaryPhoneDisplay = DEFAULT_SETTINGS.secondaryPhoneDisplay;
    }
    return doc;
  }
  if (localData?.settings && !localData.settings.secondaryPhoneDisplay) {
    localData.settings.secondaryPhoneDisplay = DEFAULT_SETTINGS.secondaryPhoneDisplay;
  }
  return localData.settings;
}

async function updateSettings(updates) {
  if (activeMode === 'mongodb') {
    const doc = await SiteSettings.findOne({ singletonKey: 'primary' });
    if (!doc) return null;
    Object.assign(doc, updates);
    await doc.save();
    return doc.toObject();
  }
  Object.assign(localData.settings, updates);
  saveLocal();
  return localData.settings;
}

// -------- SERVICES --------
async function listServices() {
  if (activeMode === 'mongodb') {
    return Service.find().sort({ createdAt: 1 }).lean();
  }
  return [...localData.services];
}

async function createService(payload) {
  if (activeMode === 'mongodb') {
    return (await Service.create(payload)).toObject();
  }
  const item = { ...payload, _id: makeId(), createdAt: new Date().toISOString() };
  localData.services.push(item);
  saveLocal();
  return item;
}

async function deleteService(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Service.findByIdAndDelete(id);
  }
  const before = localData.services.length;
  localData.services = localData.services.filter((s) => s._id !== id);
  saveLocal();
  return localData.services.length < before;
}

// -------- PROGRAMS --------
async function listPrograms() {
  if (activeMode === 'mongodb') {
    return Program.find().sort({ createdAt: 1 }).lean();
  }
  return [...localData.programs];
}

async function findProgramById(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Program.findById(id).lean();
  }
  return localData.programs.find((p) => p._id === id) || null;
}

async function createProgram(payload) {
  const normalized = {
    ...payload,
    fee: Number(payload.fee) > 0 ? Number(payload.fee) : 1499,
    driveLink: String(payload.driveLink || '').trim(),
    modules:
      Array.isArray(payload.modules) && payload.modules.length
        ? payload.modules
        : defaultModulesFor(payload.title)
  };
  if (activeMode === 'mongodb') {
    return (await Program.create(normalized)).toObject();
  }
  const item = { ...normalized, _id: makeId(), createdAt: new Date().toISOString() };
  localData.programs.push(item);
  saveLocal();
  return item;
}

async function updateProgram(id, payload) {
  const updates = {};
  if (payload.title !== undefined) updates.title = String(payload.title).trim();
  if (payload.duration !== undefined) updates.duration = String(payload.duration).trim();
  if (payload.mode !== undefined) updates.mode = String(payload.mode).trim();
  if (payload.fee !== undefined && Number(payload.fee) > 0) updates.fee = Number(payload.fee);
  if (payload.stack !== undefined) updates.stack = payload.stack;
  if (payload.modules !== undefined) {
    updates.modules =
      Array.isArray(payload.modules) && payload.modules.length
        ? payload.modules
        : defaultModulesFor(updates.title || payload.title || 'Program');
  }
  if (payload.status !== undefined) {
    updates.status = payload.status === 'Batch Full' ? 'Batch Full' : 'Applications Open';
  }
  if (payload.driveLink !== undefined) {
    updates.driveLink = String(payload.driveLink || '').trim();
  }
  if (payload.description !== undefined) updates.description = String(payload.description).trim();

  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Program.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    return doc;
  }
  const item = localData.programs.find((p) => p._id === id);
  if (!item) return null;
  Object.assign(item, updates);
  saveLocal();
  return item;
}

async function toggleProgramStatus(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Program.findById(id);
    if (!doc) return null;
    doc.status = doc.status === 'Applications Open' ? 'Batch Full' : 'Applications Open';
    await doc.save();
    return doc.toObject();
  }
  const item = localData.programs.find((p) => p._id === id);
  if (!item) return null;
  item.status = item.status === 'Applications Open' ? 'Batch Full' : 'Applications Open';
  saveLocal();
  return item;
}

async function deleteProgram(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Program.findByIdAndDelete(id);
  }
  const before = localData.programs.length;
  localData.programs = localData.programs.filter((p) => p._id !== id);
  saveLocal();
  return localData.programs.length < before;
}

// -------- CAREERS --------
async function listCareers() {
  if (activeMode === 'mongodb') {
    return Career.find().sort({ createdAt: 1 }).lean();
  }
  return [...localData.careers];
}

async function createCareer(payload) {
  if (activeMode === 'mongodb') {
    return (await Career.create(payload)).toObject();
  }
  const item = { ...payload, _id: makeId(), createdAt: new Date().toISOString() };
  localData.careers.push(item);
  saveLocal();
  return item;
}

async function deleteCareer(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Career.findByIdAndDelete(id);
  }
  const before = localData.careers.length;
  localData.careers = localData.careers.filter((c) => c._id !== id);
  saveLocal();
  return localData.careers.length < before;
}

// -------- CERTIFICATES --------
async function computeNextCertificateId() {
  const year = new Date().getFullYear();
  const prefix = `GZI-${year}-`;
  const certs =
    activeMode === 'mongodb'
      ? await Certificate.find({ certId: { $regex: `^${prefix}` } }).select('certId').lean()
      : localData.certificates.filter((c) => c.certId.startsWith(prefix));

  let maxSeq = 1000;
  certs.forEach((c) => {
    const num = parseInt(c.certId.slice(prefix.length), 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  });
  return `${prefix}${maxSeq + 1}`;
}

async function listCertificates() {
  if (activeMode === 'mongodb') {
    return Certificate.find().sort({ createdAt: -1 }).lean();
  }
  return [...localData.certificates];
}

async function findCertificateByCertId(certId) {
  const clean = String(certId || '').trim().toUpperCase();
  if (activeMode === 'mongodb') {
    return Certificate.findOne({ certId: clean }).lean();
  }
  return localData.certificates.find((c) => c.certId.toUpperCase() === clean) || null;
}

async function createCertificate(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextCertificateId, async (certId) =>
      (await Certificate.create({ ...payload, certId, status: 'Active' })).toObject()
    );
  }
  const certId = await computeNextCertificateId();
  const item = { ...payload, certId, status: 'Active', _id: makeId(), createdAt: new Date().toISOString() };
  localData.certificates.unshift(item);
  saveLocal();
  return item;
}

async function toggleCertificateStatus(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Certificate.findById(id);
    if (!doc) return null;
    doc.status = doc.status === 'Active' ? 'Revoked' : 'Active';
    await doc.save();
    return doc.toObject();
  }
  const item = localData.certificates.find((c) => c._id === id);
  if (!item) return null;
  item.status = item.status === 'Active' ? 'Revoked' : 'Active';
  saveLocal();
  return item;
}

async function deleteCertificate(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Certificate.findByIdAndDelete(id);
  }
  const before = localData.certificates.length;
  localData.certificates = localData.certificates.filter((c) => c._id !== id);
  saveLocal();
  return localData.certificates.length < before;
}

// -------- OFFER LETTERS --------
async function computeNextOfferId() {
  const year = new Date().getFullYear();
  const prefix = `GZI-OFR-${year}-`;
  const rows =
    activeMode === 'mongodb'
      ? await OfferLetter.find({ offerId: { $regex: `^${prefix}` } }).select('offerId').lean()
      : (localData.offerLetters || []).filter((o) => o.offerId.startsWith(prefix));

  let maxSeq = 1000;
  rows.forEach((r) => {
    const num = parseInt(r.offerId.slice(prefix.length), 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  });
  return `${prefix}${maxSeq + 1}`;
}

async function listOfferLetters() {
  if (activeMode === 'mongodb') {
    return OfferLetter.find().sort({ createdAt: -1 }).lean();
  }
  return [...(localData.offerLetters || [])];
}

async function findOfferByOfferId(offerId) {
  const clean = String(offerId || '').trim().toUpperCase();
  if (activeMode === 'mongodb') {
    return OfferLetter.findOne({ offerId: clean }).lean();
  }
  return (localData.offerLetters || []).find((o) => o.offerId.toUpperCase() === clean) || null;
}

async function findOfferLettersByLookup(email, offerId) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanOfferId = String(offerId || '').trim().toUpperCase();
  if (!cleanEmail || !cleanOfferId) return [];

  if (activeMode === 'mongodb') {
    return OfferLetter.find({ studentEmail: cleanEmail, offerId: cleanOfferId })
      .sort({ createdAt: -1 })
      .lean();
  }
  return (localData.offerLetters || []).filter(
    (o) =>
      (o.studentEmail || '').toLowerCase() === cleanEmail &&
      String(o.offerId || '').toUpperCase() === cleanOfferId
  );
}

async function findOfferLettersForEnrollment(enrollment) {
  if (!enrollment) return [];
  const cleanEmail = String(enrollment.studentEmail || '').trim().toLowerCase();
  const cleanTitle = String(enrollment.programTitle || '').trim();
  if (!cleanEmail) return [];

  const rows =
    activeMode === 'mongodb'
      ? await OfferLetter.find({ studentEmail: cleanEmail }).sort({ createdAt: -1 }).lean()
      : (localData.offerLetters || []).filter((o) => (o.studentEmail || '').toLowerCase() === cleanEmail);

  return rows.filter((o) => !cleanTitle || String(o.programTitle || '').trim() === cleanTitle);
}

async function createOfferLetter(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextOfferId, async (offerId) =>
      (await OfferLetter.create({ ...payload, offerId, status: 'Active' })).toObject()
    );
  }
  const offerId = await computeNextOfferId();
  const item = { ...payload, offerId, status: 'Active', _id: makeId(), createdAt: new Date().toISOString() };
  localData.offerLetters.unshift(item);
  saveLocal();
  return item;
}

async function toggleOfferStatus(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await OfferLetter.findById(id);
    if (!doc) return null;
    doc.status = doc.status === 'Active' ? 'Revoked' : 'Active';
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.offerLetters || []).find((o) => o._id === id);
  if (!item) return null;
  item.status = item.status === 'Active' ? 'Revoked' : 'Active';
  saveLocal();
  return item;
}

async function deleteOfferLetter(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return OfferLetter.findByIdAndDelete(id);
  }
  const before = (localData.offerLetters || []).length;
  localData.offerLetters = (localData.offerLetters || []).filter((o) => o._id !== id);
  saveLocal();
  return localData.offerLetters.length < before;
}

// -------- INQUIRIES --------
async function listInquiries() {
  if (activeMode === 'mongodb') {
    return Inquiry.find().sort({ createdAt: -1 }).lean();
  }
  return [...localData.inquiries];
}

async function createInquiry(payload) {
  if (activeMode === 'mongodb') {
    return (await Inquiry.create(payload)).toObject();
  }
  const item = { ...payload, _id: makeId(), createdAt: new Date().toISOString() };
  localData.inquiries.unshift(item);
  saveLocal();
  return item;
}

async function clearInquiries() {
  if (activeMode === 'mongodb') {
    await Inquiry.deleteMany({});
    return;
  }
  localData.inquiries = [];
  saveLocal();
}

async function deleteInquiry(id) {
  if (activeMode === 'mongodb') {
    await Inquiry.findByIdAndDelete(id);
    return;
  }
  localData.inquiries = localData.inquiries.filter((i) => i._id !== id);
  saveLocal();
}

// -------- ENROLLMENTS & PAYMENTS --------
async function computeNextEnrollmentId() {
  const year = new Date().getFullYear();
  const prefix = `ENR-${year}-`;
  const rows =
    activeMode === 'mongodb'
      ? await Enrollment.find({ enrollmentId: { $regex: `^${prefix}` } }).select('enrollmentId').lean()
      : localData.enrollments.filter((e) => e.enrollmentId.startsWith(prefix));

  let maxSeq = 100;
  rows.forEach((r) => {
    const num = parseInt(r.enrollmentId.slice(prefix.length), 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  });
  return `${prefix}${maxSeq + 1}`;
}

async function listEnrollments() {
  if (activeMode === 'mongodb') {
    return Enrollment.find().sort({ createdAt: -1 }).lean();
  }
  return [...localData.enrollments];
}

async function findEnrollmentsByLookup(email, enrollmentId) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanEnrId = String(enrollmentId || '').trim().toUpperCase();
  if (!cleanEmail || !cleanEnrId) return [];

  if (activeMode === 'mongodb') {
    const match = await Enrollment.findOne({
      studentEmail: cleanEmail,
      enrollmentId: cleanEnrId
    }).lean();
    return match ? [match] : [];
  }
  const match = localData.enrollments.find(
    (e) =>
      (e.studentEmail || '').toLowerCase() === cleanEmail &&
      String(e.enrollmentId || '').toUpperCase() === cleanEnrId
  );
  return match ? [match] : [];
}

async function findEnrollmentById(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Enrollment.findById(id);
  }
  return localData.enrollments.find((e) => e._id === id) || null;
}

async function findEnrollmentByTransactionId(transactionId) {
  const cleanTx = String(transactionId || '').trim().toUpperCase();
  if (!cleanTx) return null;
  if (activeMode === 'mongodb') {
    return Enrollment.findOne({ transactionId: cleanTx }).lean();
  }
  return (
    (localData.enrollments || []).find(
      (e) => String(e.transactionId || '').toUpperCase() === cleanTx
    ) || null
  );
}

async function createEnrollment(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextEnrollmentId, async (enrollmentId) => {
      const invoiceNumber = payload.invoiceNumber || enrollmentId.replace(/^ENR-/, 'INV-');
      return (await Enrollment.create({ ...payload, enrollmentId, invoiceNumber })).toObject();
    });
  }
  const enrollmentId = await computeNextEnrollmentId();
  const invoiceNumber = payload.invoiceNumber || enrollmentId.replace(/^ENR-/, 'INV-');
  const item = { ...payload, enrollmentId, invoiceNumber, _id: makeId(), createdAt: new Date().toISOString() };
  localData.enrollments.unshift(item);
  saveLocal();
  return item;
}

async function setEnrollmentAccess(id, unlocked) {
  const nextVal = Boolean(unlocked);
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Enrollment.findById(id);
    if (!doc) return null;
    doc.unlocked = nextVal;
    await doc.save();
    return doc.toObject();
  }
  const item = localData.enrollments.find((e) => e._id === id);
  if (!item) return null;
  item.unlocked = nextVal;
  saveLocal();
  return item;
}

async function updateEnrollmentModule(id, moduleIndex, completed) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Enrollment.findById(id);
    if (!doc || !doc.modules[moduleIndex]) return null;
    doc.modules[moduleIndex].completed = Boolean(completed);
    await doc.save();
    return doc.toObject();
  }
  const item = localData.enrollments.find((e) => e._id === id);
  if (!item || !item.modules[moduleIndex]) return null;
  item.modules[moduleIndex].completed = Boolean(completed);
  saveLocal();
  return item;
}

async function markEnrollmentCompleted(id, certificateId) {
  const today = new Date().toISOString().split('T')[0];
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Enrollment.findById(id);
    if (!doc) return null;
    doc.modules.forEach((m) => {
      m.completed = true;
    });
    doc.completed = true;
    doc.completedAt = today;
    doc.certificateId = certificateId;
    await doc.save();
    return doc.toObject();
  }
  const item = localData.enrollments.find((e) => e._id === id);
  if (!item) return null;
  item.modules = item.modules.map((m) => ({ ...m, completed: true }));
  item.completed = true;
  item.completedAt = today;
  item.certificateId = certificateId;
  saveLocal();
  return item;
}

// -------- DATABASE STORAGE METRICS --------
async function getStorageStats() {
  const quotaMb = Number(process.env.DB_STORAGE_QUOTA_MB || 512);
  const quotaBytes = (Number.isFinite(quotaMb) && quotaMb > 0 ? quotaMb : 512) * 1024 * 1024;

  const collectionSpecs = [
    { key: 'certificates', label: 'Certificates', model: Certificate },
    { key: 'offerLetters', label: 'Offer Letters', model: OfferLetter },
    { key: 'idCards', label: 'Employee ID Cards', model: EmployeeIdCard },
    { key: 'experienceLetters', label: 'Experience Letters', model: ExperienceLetter },
    { key: 'projects', label: 'Projects & Deliverables', model: Project },
    { key: 'attendance', label: 'Attendance Logs', model: Attendance },
    { key: 'leaves', label: 'Leave Requests', model: LeaveRequest },
    { key: 'payslips', label: 'Payroll & Payslips', model: Payslip },
    { key: 'expenses', label: 'Expenses Ledger', model: Expense },
    { key: 'tickets', label: 'Support Tickets', model: SupportTicket },
    { key: 'announcements', label: 'ERP Notices', model: Announcement },
    { key: 'paymentReceipts', label: 'Payment Receipts', model: PaymentReceipt },
    { key: 'enrollments', label: 'Paid Enrollments', model: Enrollment },
    { key: 'inquiries', label: 'Consultation Inquiries', model: Inquiry },
    { key: 'programs', label: 'Internships & Courses', model: Program },
    { key: 'services', label: 'Services', model: Service },
    { key: 'careers', label: 'Careers', model: Career },
    { key: 'settings', label: 'Site Settings', model: SiteSettings }
  ];

  if (activeMode === 'mongodb' && mongoose.connection?.db) {
    const db = mongoose.connection.db;
    const dbStats = await db.stats();

    const collections = await Promise.all(
      collectionSpecs.map(async ({ key, label, model }) => {
        const count = await model.countDocuments();
        let sizeBytes = 0;
        let storageBytes = 0;
        let indexBytes = 0;
        try {
          const cs = await db.command({ collStats: model.collection.collectionName });
          sizeBytes = Number(cs.size || 0);
          storageBytes = Number(cs.storageSize || 0);
          indexBytes = Number(cs.totalIndexSize || 0);
        } catch {
          const docs = await model.find().lean();
          sizeBytes = Buffer.byteLength(JSON.stringify(docs), 'utf8');
          storageBytes = sizeBytes;
        }
        return { key, label, count, sizeBytes, storageBytes, indexBytes };
      })
    );

    const dataSizeBytes = Number(dbStats.dataSize || collections.reduce((s, c) => s + c.sizeBytes, 0));
    const storageSizeBytes = Number(dbStats.storageSize || collections.reduce((s, c) => s + c.storageBytes, 0));
    const indexSizeBytes = Number(dbStats.indexSize || collections.reduce((s, c) => s + c.indexBytes, 0));
    const usedBytes = Number(dbStats.totalSize || storageSizeBytes + indexSizeBytes || dataSizeBytes);
    const totalDocuments = collections.reduce((s, c) => s + c.count, 0);

    return {
      mode: 'mongodb',
      engineLabel: 'MongoDB Database',
      databaseName: mongoose.connection.name || dbStats.db || 'genz_ideology',
      hostLabel: mongoose.connection.host || 'Cluster',
      usedBytes,
      dataSizeBytes,
      storageSizeBytes,
      indexSizeBytes,
      quotaBytes,
      freeBytes: Math.max(0, quotaBytes - usedBytes),
      usedPercent: Math.min(100, Number(((usedBytes / quotaBytes) * 100).toFixed(4))),
      totalDocuments,
      collectionCount: collections.length,
      collections: collections.sort((a, b) => b.sizeBytes - a.sizeBytes),
      checkedAt: new Date().toISOString()
    };
  }

  // Local JSON persistence mode
  const fileExists = fs.existsSync(LOCAL_DB_PATH);
  const fileBytes = fileExists
    ? fs.statSync(LOCAL_DB_PATH).size
    : Buffer.byteLength(JSON.stringify(localData || {}), 'utf8');

  const collections = [
    { key: 'certificates', label: 'Certificates', rows: localData?.certificates || [] },
    { key: 'offerLetters', label: 'Offer Letters', rows: localData?.offerLetters || [] },
    { key: 'idCards', label: 'Employee ID Cards', rows: localData?.idCards || [] },
    { key: 'experienceLetters', label: 'Experience Letters', rows: localData?.experienceLetters || [] },
    { key: 'projects', label: 'Projects & Deliverables', rows: localData?.projects || [] },
    { key: 'attendance', label: 'Attendance Logs', rows: localData?.attendance || [] },
    { key: 'leaves', label: 'Leave Requests', rows: localData?.leaves || [] },
    { key: 'payslips', label: 'Payroll & Payslips', rows: localData?.payslips || [] },
    { key: 'expenses', label: 'Expenses Ledger', rows: localData?.expenses || [] },
    { key: 'tickets', label: 'Support Tickets', rows: localData?.tickets || [] },
    { key: 'announcements', label: 'ERP Notices', rows: localData?.announcements || [] },
    { key: 'paymentReceipts', label: 'Payment Receipts', rows: localData?.paymentReceipts || [] },
    { key: 'enrollments', label: 'Paid Enrollments', rows: localData?.enrollments || [] },
    { key: 'inquiries', label: 'Consultation Inquiries', rows: localData?.inquiries || [] },
    { key: 'programs', label: 'Internships & Courses', rows: localData?.programs || [] },
    { key: 'services', label: 'Services', rows: localData?.services || [] },
    { key: 'careers', label: 'Careers', rows: localData?.careers || [] },
    { key: 'settings', label: 'Site Settings', rows: localData?.settings ? [localData.settings] : [] }
  ].map(({ key, label, rows }) => {
    const sizeBytes = Buffer.byteLength(JSON.stringify(rows), 'utf8');
    return {
      key,
      label,
      count: rows.length,
      sizeBytes,
      storageBytes: sizeBytes,
      indexBytes: 0
    };
  });

  const dataSizeBytes = collections.reduce((s, c) => s + c.sizeBytes, 0);
  let diskFreeBytes = null;
  let diskTotalBytes = null;
  try {
    const st = fs.statfsSync(path.dirname(LOCAL_DB_PATH));
    diskFreeBytes = Number(st.bavail) * Number(st.bsize);
    diskTotalBytes = Number(st.blocks) * Number(st.bsize);
  } catch {
    // statfsSync optional
  }

  return {
    mode: 'local',
    engineLabel: process.env.VERCEL ? 'Serverless JSON Store (/tmp)' : 'Local JSON Store',
    databaseName: path.basename(LOCAL_DB_PATH),
    hostLabel: LOCAL_DB_PATH,
    usedBytes: fileBytes,
    dataSizeBytes,
    storageSizeBytes: fileBytes,
    indexSizeBytes: 0,
    quotaBytes,
    freeBytes: Math.max(0, quotaBytes - fileBytes),
    usedPercent: Math.min(100, Number(((fileBytes / quotaBytes) * 100).toFixed(4))),
    diskFreeBytes,
    diskTotalBytes,
    totalDocuments: collections.reduce((s, c) => s + c.count, 0),
    collectionCount: collections.length,
    collections: collections.sort((a, b) => b.sizeBytes - a.sizeBytes),
    checkedAt: new Date().toISOString()
  };
}

// -------- EMPLOYEE & INTERN ID CARDS --------
async function computeNextEmployeeId(cardType = 'Employee') {
  const year = new Date().getFullYear();
  const isIntern = String(cardType || '').toLowerCase() === 'intern';
  const prefix = isIntern ? `GZI-INT-${year}-` : `GZI-EMP-${year}-`;
  const rows =
    activeMode === 'mongodb'
      ? await EmployeeIdCard.find({ employeeId: { $regex: `^${prefix}` } }).select('employeeId').lean()
      : (localData.idCards || []).filter((c) => String(c.employeeId || '').startsWith(prefix));

  let maxSeq = 100;
  rows.forEach((r) => {
    const num = parseInt(String(r.employeeId || '').slice(prefix.length), 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  });
  return `${prefix}${maxSeq + 1}`;
}

async function computeNextInternId() {
  return computeNextEmployeeId('Intern');
}

async function listIdCards() {
  if (activeMode === 'mongodb') {
    return EmployeeIdCard.find().sort({ createdAt: -1 }).lean();
  }
  return [...(localData.idCards || [])];
}

async function findIdCardByEmpId(employeeId) {
  const clean = String(employeeId || '').trim().toUpperCase();
  if (!clean) return null;
  if (activeMode === 'mongodb') {
    return EmployeeIdCard.findOne({ employeeId: clean }).lean();
  }
  return (localData.idCards || []).find((c) => String(c.employeeId || '').toUpperCase() === clean) || null;
}

async function createIdCard(payload) {
  const cardType = payload.cardType === 'Intern' ? 'Intern' : 'Employee';
  const getId = () => computeNextEmployeeId(cardType);
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(getId, async (employeeId) =>
      (await EmployeeIdCard.create({ ...payload, cardType, employeeId, status: 'Active' })).toObject()
    );
  }
  const employeeId = await getId();
  const item = { ...payload, cardType, employeeId, status: 'Active', _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.idCards)) localData.idCards = [];
  localData.idCards.unshift(item);
  saveLocal();
  return item;
}

async function toggleIdCardStatus(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await EmployeeIdCard.findById(id);
    if (!doc) return null;
    doc.status = doc.status === 'Active' ? 'Inactive' : 'Active';
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.idCards || []).find((c) => c._id === id);
  if (!item) return null;
  item.status = item.status === 'Active' ? 'Inactive' : 'Active';
  saveLocal();
  return item;
}

async function deleteIdCard(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return EmployeeIdCard.findByIdAndDelete(id);
  }
  const before = (localData.idCards || []).length;
  localData.idCards = (localData.idCards || []).filter((c) => c._id !== id);
  saveLocal();
  return localData.idCards.length < before;
}

// -------- EXPERIENCE LETTERS --------
async function computeNextExpId() {
  const year = new Date().getFullYear();
  const prefix = `GZI-EXP-${year}-`;
  const rows =
    activeMode === 'mongodb'
      ? await ExperienceLetter.find({ expId: { $regex: `^${prefix}` } }).select('expId').lean()
      : (localData.experienceLetters || []).filter((e) => e.expId.startsWith(prefix));

  let maxSeq = 100;
  rows.forEach((r) => {
    const num = parseInt(r.expId.slice(prefix.length), 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  });
  return `${prefix}${maxSeq + 1}`;
}

async function listExperienceLetters() {
  if (activeMode === 'mongodb') {
    return ExperienceLetter.find().sort({ createdAt: -1 }).lean();
  }
  return [...(localData.experienceLetters || [])];
}

async function findExpByExpId(expId) {
  const clean = String(expId || '').trim().toUpperCase();
  if (!clean) return null;
  if (activeMode === 'mongodb') {
    return ExperienceLetter.findOne({ expId: clean }).lean();
  }
  return (localData.experienceLetters || []).find((e) => String(e.expId || '').toUpperCase() === clean) || null;
}

async function createExperienceLetter(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextExpId, async (expId) =>
      (await ExperienceLetter.create({ ...payload, expId, status: 'Active' })).toObject()
    );
  }
  const expId = await computeNextExpId();
  const item = { ...payload, expId, status: 'Active', _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.experienceLetters)) localData.experienceLetters = [];
  localData.experienceLetters.unshift(item);
  saveLocal();
  return item;
}

async function toggleExperienceStatus(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await ExperienceLetter.findById(id);
    if (!doc) return null;
    doc.status = doc.status === 'Active' ? 'Revoked' : 'Active';
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.experienceLetters || []).find((e) => e._id === id);
  if (!item) return null;
  item.status = item.status === 'Active' ? 'Revoked' : 'Active';
  saveLocal();
  return item;
}

async function deleteExperienceLetter(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return ExperienceLetter.findByIdAndDelete(id);
  }
  const before = (localData.experienceLetters || []).length;
  localData.experienceLetters = (localData.experienceLetters || []).filter((e) => e._id !== id);
  saveLocal();
  return localData.experienceLetters.length < before;
}

// -------- ERP: PROJECTS & MILESTONES --------
async function computeNextPrefixedId(Model, localArrName, field, basePrefix) {
  const rows =
    activeMode === 'mongodb'
      ? await Model.find({ [field]: { $regex: `^${basePrefix}` } }).select(field).lean()
      : (localData[localArrName] || []).filter((r) => String(r[field] || '').startsWith(basePrefix));
  let maxSeq = 100;
  rows.forEach((r) => {
    const num = parseInt(String(r[field] || '').slice(basePrefix.length), 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  });
  return `${basePrefix}${maxSeq + 1}`;
}

async function computeNextProjectCode() {
  return computeNextPrefixedId(Project, 'projects', 'projectCode', `PRJ-${new Date().getFullYear()}-`);
}

async function listProjects() {
  if (activeMode === 'mongodb') return Project.find().sort({ createdAt: -1 }).lean();
  return [...(localData.projects || [])];
}

async function findProjectById(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Project.findById(id).lean();
  }
  return (localData.projects || []).find((p) => p._id === id) || null;
}

async function findProjectsByLookup(queryText) {
  const clean = String(queryText || '').trim();
  const upper = clean.toUpperCase();
  const lower = clean.toLowerCase();
  if (!clean) return [];
  if (activeMode === 'mongodb') {
    return Project.find({
      $or: [{ projectCode: upper }, { clientEmail: lower }]
    })
      .sort({ createdAt: -1 })
      .lean();
  }
  return (localData.projects || []).filter(
    (p) =>
      String(p.projectCode || '').toUpperCase() === upper ||
      String(p.clientEmail || '').toLowerCase() === lower
  );
}

async function createProject(payload) {
  const milestones = Array.isArray(payload.milestones) && payload.milestones.length
    ? payload.milestones
    : [
        { title: 'Architecture & Scope Finalized', completed: true },
        { title: 'Core Implementation & Testing', completed: false },
        { title: 'Review / Documentation & Delivery', completed: false }
      ];
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextProjectCode, async (projectCode) =>
      (await Project.create({ ...payload, projectCode, milestones })).toObject()
    );
  }
  const projectCode = await computeNextProjectCode();
  const item = {
    ...payload,
    projectCode,
    milestones,
    _id: makeId(),
    createdAt: new Date().toISOString()
  };
  if (!Array.isArray(localData.projects)) localData.projects = [];
  localData.projects.unshift(item);
  saveLocal();
  return item;
}

async function updateProject(id, updates) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Project.findById(id);
    if (!doc) return null;
    Object.assign(doc, updates);
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.projects || []).find((p) => p._id === id);
  if (!item) return null;
  Object.assign(item, updates);
  saveLocal();
  return item;
}

async function toggleProjectMilestone(id, idx) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Project.findById(id);
    if (!doc || !doc.milestones[idx]) return null;
    doc.milestones[idx].completed = !doc.milestones[idx].completed;
    const done = doc.milestones.filter((m) => m.completed).length;
    doc.progress = Math.round((done / doc.milestones.length) * 100);
    if (doc.progress === 100) doc.status = 'Delivered';
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.projects || []).find((p) => p._id === id);
  if (!item || !item.milestones?.[idx]) return null;
  item.milestones[idx].completed = !item.milestones[idx].completed;
  const done = item.milestones.filter((m) => m.completed).length;
  item.progress = Math.round((done / item.milestones.length) * 100);
  if (item.progress === 100) item.status = 'Delivered';
  saveLocal();
  return item;
}

async function deleteProject(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Project.findByIdAndDelete(id);
  }
  const before = (localData.projects || []).length;
  localData.projects = (localData.projects || []).filter((p) => p._id !== id);
  saveLocal();
  return localData.projects.length < before;
}

// -------- ERP: ATTENDANCE --------
async function listAttendance() {
  if (activeMode === 'mongodb') return Attendance.find().sort({ date: -1, createdAt: -1 }).lean();
  return [...(localData.attendance || [])];
}

async function findAttendanceByEmployee(employeeId) {
  const clean = String(employeeId || '').trim().toUpperCase();
  if (!clean) return [];
  if (activeMode === 'mongodb') return Attendance.find({ employeeId: clean }).sort({ date: -1, createdAt: -1 }).lean();
  return (localData.attendance || []).filter((a) => String(a.employeeId || '').toUpperCase() === clean);
}

async function createAttendance(payload) {
  if (activeMode === 'mongodb') {
    return (await Attendance.create(payload)).toObject();
  }
  const item = { ...payload, _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.attendance)) localData.attendance = [];
  localData.attendance.unshift(item);
  saveLocal();
  return item;
}

async function deleteAttendance(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Attendance.findByIdAndDelete(id);
  }
  const before = (localData.attendance || []).length;
  localData.attendance = (localData.attendance || []).filter((a) => a._id !== id);
  saveLocal();
  return localData.attendance.length < before;
}

// -------- ERP: LEAVE REQUESTS --------
async function computeNextLeaveId() {
  return computeNextPrefixedId(LeaveRequest, 'leaves', 'leaveId', `LVE-${new Date().getFullYear()}-`);
}

async function listLeaves() {
  if (activeMode === 'mongodb') return LeaveRequest.find().sort({ createdAt: -1 }).lean();
  return [...(localData.leaves || [])];
}

async function findLeavesByEmployee(employeeId) {
  const clean = String(employeeId || '').trim().toUpperCase();
  if (!clean) return [];
  if (activeMode === 'mongodb') return LeaveRequest.find({ employeeId: clean }).sort({ createdAt: -1 }).lean();
  return (localData.leaves || []).filter((l) => String(l.employeeId || '').toUpperCase() === clean);
}

async function createLeave(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextLeaveId, async (leaveId) =>
      (await LeaveRequest.create({ ...payload, leaveId, status: 'Pending' })).toObject()
    );
  }
  const leaveId = await computeNextLeaveId();
  const item = { ...payload, leaveId, status: 'Pending', _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.leaves)) localData.leaves = [];
  localData.leaves.unshift(item);
  saveLocal();
  return item;
}

async function updateLeaveStatus(id, status, adminNote = '') {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await LeaveRequest.findById(id);
    if (!doc) return null;
    doc.status = status;
    if (adminNote !== undefined) doc.adminNote = adminNote;
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.leaves || []).find((l) => l._id === id);
  if (!item) return null;
  item.status = status;
  if (adminNote !== undefined) item.adminNote = adminNote;
  saveLocal();
  return item;
}

async function deleteLeave(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return LeaveRequest.findByIdAndDelete(id);
  }
  const before = (localData.leaves || []).length;
  localData.leaves = (localData.leaves || []).filter((l) => l._id !== id);
  saveLocal();
  return localData.leaves.length < before;
}

// -------- ERP: PAYSLIPS --------
async function computeNextPayslipId() {
  return computeNextPrefixedId(Payslip, 'payslips', 'payslipId', `PAY-${new Date().getFullYear()}-`);
}

async function listPayslips() {
  if (activeMode === 'mongodb') return Payslip.find().sort({ createdAt: -1 }).lean();
  return [...(localData.payslips || [])];
}

async function findPayslipsByEmployee(employeeId) {
  const clean = String(employeeId || '').trim().toUpperCase();
  if (!clean) return [];
  if (activeMode === 'mongodb') return Payslip.find({ employeeId: clean }).sort({ createdAt: -1 }).lean();
  return (localData.payslips || []).filter((p) => String(p.employeeId || '').toUpperCase() === clean);
}

async function createPayslip(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextPayslipId, async (payslipId) =>
      (await Payslip.create({ ...payload, payslipId })).toObject()
    );
  }
  const payslipId = await computeNextPayslipId();
  const item = { ...payload, payslipId, _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.payslips)) localData.payslips = [];
  localData.payslips.unshift(item);
  saveLocal();
  return item;
}

async function deletePayslip(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Payslip.findByIdAndDelete(id);
  }
  const before = (localData.payslips || []).length;
  localData.payslips = (localData.payslips || []).filter((p) => p._id !== id);
  saveLocal();
  return localData.payslips.length < before;
}

// -------- ERP: EXPENSES --------
async function computeNextExpenseId() {
  return computeNextPrefixedId(Expense, 'expenses', 'expenseId', `EXP-${new Date().getFullYear()}-`);
}

async function listExpenses() {
  if (activeMode === 'mongodb') return Expense.find().sort({ expenseDate: -1, createdAt: -1 }).lean();
  return [...(localData.expenses || [])];
}

async function createExpense(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextExpenseId, async (expenseId) =>
      (await Expense.create({ ...payload, expenseId })).toObject()
    );
  }
  const expenseId = await computeNextExpenseId();
  const item = { ...payload, expenseId, _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.expenses)) localData.expenses = [];
  localData.expenses.unshift(item);
  saveLocal();
  return item;
}

async function deleteExpense(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Expense.findByIdAndDelete(id);
  }
  const before = (localData.expenses || []).length;
  localData.expenses = (localData.expenses || []).filter((e) => e._id !== id);
  saveLocal();
  return localData.expenses.length < before;
}

// -------- ERP: SUPPORT TICKETS --------
async function computeNextTicketId() {
  return computeNextPrefixedId(SupportTicket, 'tickets', 'ticketId', `TKT-${new Date().getFullYear()}-`);
}

async function listTickets() {
  if (activeMode === 'mongodb') return SupportTicket.find().sort({ createdAt: -1 }).lean();
  return [...(localData.tickets || [])];
}

async function findTicketsByLookup(emailOrRef) {
  const clean = String(emailOrRef || '').trim();
  const lower = clean.toLowerCase();
  const upper = clean.toUpperCase();
  if (!clean) return [];
  if (activeMode === 'mongodb') {
    return SupportTicket.find({
      $or: [{ requesterEmail: lower }, { referenceId: upper }, { ticketId: upper }]
    })
      .sort({ createdAt: -1 })
      .lean();
  }
  return (localData.tickets || []).filter(
    (t) =>
      String(t.requesterEmail || '').toLowerCase() === lower ||
      String(t.referenceId || '').toUpperCase() === upper ||
      String(t.ticketId || '').toUpperCase() === upper
  );
}

async function createTicket(payload) {
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextTicketId, async (ticketId) =>
      (await SupportTicket.create({ ...payload, ticketId, status: 'Open' })).toObject()
    );
  }
  const ticketId = await computeNextTicketId();
  const item = { ...payload, ticketId, status: 'Open', _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.tickets)) localData.tickets = [];
  localData.tickets.unshift(item);
  saveLocal();
  return item;
}

async function updateTicket(id, updates) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await SupportTicket.findById(id);
    if (!doc) return null;
    Object.assign(doc, updates);
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.tickets || []).find((t) => t._id === id);
  if (!item) return null;
  Object.assign(item, updates);
  saveLocal();
  return item;
}

async function deleteTicket(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return SupportTicket.findByIdAndDelete(id);
  }
  const before = (localData.tickets || []).length;
  localData.tickets = (localData.tickets || []).filter((t) => t._id !== id);
  saveLocal();
  return localData.tickets.length < before;
}

// -------- ERP: ANNOUNCEMENTS --------
async function listAnnouncements() {
  if (activeMode === 'mongodb') return Announcement.find().sort({ pinned: -1, createdAt: -1 }).lean();
  return [...(localData.announcements || [])];
}

async function createAnnouncement(payload) {
  if (activeMode === 'mongodb') {
    return (await Announcement.create(payload)).toObject();
  }
  const item = { ...payload, _id: makeId(), createdAt: new Date().toISOString() };
  if (!Array.isArray(localData.announcements)) localData.announcements = [];
  localData.announcements.unshift(item);
  saveLocal();
  return item;
}

async function toggleAnnouncementPinned(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    const doc = await Announcement.findById(id);
    if (!doc) return null;
    doc.pinned = !doc.pinned;
    await doc.save();
    return doc.toObject();
  }
  const item = (localData.announcements || []).find((a) => a._id === id);
  if (!item) return null;
  item.pinned = !item.pinned;
  saveLocal();
  return item;
}

async function deleteAnnouncement(id) {
  if (activeMode === 'mongodb') {
    if (!isValidMongoId(id)) return null;
    return Announcement.findByIdAndDelete(id);
  }
  const before = (localData.announcements || []).length;
  localData.announcements = (localData.announcements || []).filter((a) => a._id !== id);
  saveLocal();
  return localData.announcements.length < before;
}

// -------- PAYMENT RECEIPTS (CASHFREE / BILL OF SUPPLY) --------
async function findPaymentReceiptByOrderId(orderId) {
  const clean = String(orderId || '').trim();
  if (!clean) return null;
  if (activeMode === 'mongodb') {
    return PaymentReceipt.findOne({ orderId: clean }).lean();
  }
  return (localData.paymentReceipts || []).find((r) => r.orderId === clean) || null;
}

async function createPaymentReceipt(payload) {
  if (activeMode === 'mongodb') {
    const existing = await PaymentReceipt.findOne({ orderId: payload.orderId }).lean();
    if (existing) return existing;
    return (await PaymentReceipt.create(payload)).toObject();
  }
  if (!Array.isArray(localData.paymentReceipts)) localData.paymentReceipts = [];
  const existing = localData.paymentReceipts.find((r) => r.orderId === payload.orderId);
  if (existing) return existing;
  const item = { ...payload, _id: makeId(), createdAt: new Date().toISOString() };
  localData.paymentReceipts.unshift(item);
  saveLocal();
  return item;
}

async function updatePaymentReceiptByOrderId(orderId, updates) {
  const clean = String(orderId || '').trim();
  if (!clean) return null;
  if (activeMode === 'mongodb') {
    return PaymentReceipt.findOneAndUpdate(
      { orderId: clean },
      { $set: updates },
      { new: true }
    ).lean();
  }
  const item = (localData.paymentReceipts || []).find((r) => r.orderId === clean);
  if (!item) return null;
  Object.assign(item, updates);
  saveLocal();
  return item;
}

// -------- RESET --------
async function resetDefaults() {
  if (activeMode === 'mongodb') {
    await resetDatabaseToDefaults();
    return;
  }
  localData = await createSeededLocalData();
  saveLocal();
}

module.exports = {
  initMongoStore,
  initLocalStore,
  getMode,
  getStorageStats,
  getSettings,
  updateSettings,
  listServices,
  createService,
  deleteService,
  listPrograms,
  findProgramById,
  createProgram,
  updateProgram,
  toggleProgramStatus,
  deleteProgram,
  listCareers,
  createCareer,
  deleteCareer,
  computeNextCertificateId,
  listCertificates,
  findCertificateByCertId,
  createCertificate,
  toggleCertificateStatus,
  deleteCertificate,
  computeNextOfferId,
  listOfferLetters,
  findOfferByOfferId,
  findOfferLettersByLookup,
  findOfferLettersForEnrollment,
  createOfferLetter,
  toggleOfferStatus,
  deleteOfferLetter,
  listInquiries,
  createInquiry,
  clearInquiries,
  deleteInquiry,
  listEnrollments,
  findEnrollmentsByLookup,
  findEnrollmentById,
  findEnrollmentByTransactionId,
  createEnrollment,
  setEnrollmentAccess,
  updateEnrollmentModule,
  markEnrollmentCompleted,
  computeNextEmployeeId,
  computeNextInternId,
  listIdCards,
  findIdCardByEmpId,
  createIdCard,
  toggleIdCardStatus,
  deleteIdCard,
  computeNextExpId,
  listExperienceLetters,
  findExpByExpId,
  createExperienceLetter,
  toggleExperienceStatus,
  deleteExperienceLetter,
  computeNextProjectCode,
  listProjects,
  findProjectById,
  findProjectsByLookup,
  createProject,
  updateProject,
  toggleProjectMilestone,
  deleteProject,
  listAttendance,
  findAttendanceByEmployee,
  createAttendance,
  deleteAttendance,
  computeNextLeaveId,
  listLeaves,
  findLeavesByEmployee,
  createLeave,
  updateLeaveStatus,
  deleteLeave,
  computeNextPayslipId,
  listPayslips,
  findPayslipsByEmployee,
  createPayslip,
  deletePayslip,
  computeNextExpenseId,
  listExpenses,
  createExpense,
  deleteExpense,
  computeNextTicketId,
  listTickets,
  findTicketsByLookup,
  createTicket,
  updateTicket,
  deleteTicket,
  listAnnouncements,
  createAnnouncement,
  toggleAnnouncementPinned,
  deleteAnnouncement,
  findPaymentReceiptByOrderId,
  createPaymentReceipt,
  updatePaymentReceiptByOrderId,
  resetDefaults
};
