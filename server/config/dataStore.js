const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const SiteSettings = require('../models/SiteSettings');
const Service = require('../models/Service');
const Program = require('../models/Program');
const Career = require('../models/Career');
const Certificate = require('../models/Certificate');
const Inquiry = require('../models/Inquiry');
const Enrollment = require('../models/Enrollment');
const {
  DEFAULT_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_PROGRAMS,
  DEFAULT_CAREERS,
  DEFAULT_CERTIFICATES,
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
      if (!Array.isArray(loaded.enrollments)) loaded.enrollments = [];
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
    return SiteSettings.findOne({ singletonKey: 'primary' }).lean();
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
    return Program.findById(id).lean();
  }
  return localData.programs.find((p) => p._id === id) || null;
}

async function createProgram(payload) {
  const normalized = {
    ...payload,
    fee: Number(payload.fee) > 0 ? Number(payload.fee) : 1499,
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

async function toggleProgramStatus(id) {
  if (activeMode === 'mongodb') {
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
  const certId = await computeNextCertificateId();
  if (activeMode === 'mongodb') {
    return (await Certificate.create({ ...payload, certId, status: 'Active' })).toObject();
  }
  const item = { ...payload, certId, status: 'Active', _id: makeId(), createdAt: new Date().toISOString() };
  localData.certificates.unshift(item);
  saveLocal();
  return item;
}

async function toggleCertificateStatus(id) {
  if (activeMode === 'mongodb') {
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
    return Certificate.findByIdAndDelete(id);
  }
  const before = localData.certificates.length;
  localData.certificates = localData.certificates.filter((c) => c._id !== id);
  saveLocal();
  return localData.certificates.length < before;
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

async function findEnrollmentsByLookup(query) {
  const clean = String(query || '').trim().toLowerCase();
  if (!clean) return [];
  if (activeMode === 'mongodb') {
    return Enrollment.find({
      $or: [{ studentEmail: clean }, { enrollmentId: clean.toUpperCase() }]
    })
      .sort({ createdAt: -1 })
      .lean();
  }
  return localData.enrollments.filter(
    (e) => e.studentEmail.toLowerCase() === clean || e.enrollmentId.toLowerCase() === clean
  );
}

async function findEnrollmentById(id) {
  if (activeMode === 'mongodb') {
    return Enrollment.findById(id);
  }
  return localData.enrollments.find((e) => e._id === id) || null;
}

async function createEnrollment(payload) {
  const enrollmentId = await computeNextEnrollmentId();
  if (activeMode === 'mongodb') {
    return (await Enrollment.create({ ...payload, enrollmentId })).toObject();
  }
  const item = { ...payload, enrollmentId, _id: makeId(), createdAt: new Date().toISOString() };
  localData.enrollments.unshift(item);
  saveLocal();
  return item;
}

async function updateEnrollmentModule(id, moduleIndex, completed) {
  if (activeMode === 'mongodb') {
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
  getSettings,
  updateSettings,
  listServices,
  createService,
  deleteService,
  listPrograms,
  findProgramById,
  createProgram,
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
  listInquiries,
  createInquiry,
  clearInquiries,
  deleteInquiry,
  listEnrollments,
  findEnrollmentsByLookup,
  findEnrollmentById,
  createEnrollment,
  updateEnrollmentModule,
  markEnrollmentCompleted,
  resetDefaults
};
