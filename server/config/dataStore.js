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
const {
  DEFAULT_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_PROGRAMS,
  DEFAULT_CAREERS,
  DEFAULT_CERTIFICATES,
  DEFAULT_OFFER_LETTERS,
  DEFAULT_ID_CARDS,
  DEFAULT_EXPERIENCE_LETTERS,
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

// -------- EMPLOYEE ID CARDS --------
async function computeNextEmployeeId() {
  const year = new Date().getFullYear();
  const prefix = `GZI-EMP-${year}-`;
  const rows =
    activeMode === 'mongodb'
      ? await EmployeeIdCard.find({ employeeId: { $regex: `^${prefix}` } }).select('employeeId').lean()
      : (localData.idCards || []).filter((c) => c.employeeId.startsWith(prefix));

  let maxSeq = 100;
  rows.forEach((r) => {
    const num = parseInt(r.employeeId.slice(prefix.length), 10);
    if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
  });
  return `${prefix}${maxSeq + 1}`;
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
  if (activeMode === 'mongodb') {
    return createWithUniqueIdRetry(computeNextEmployeeId, async (employeeId) =>
      (await EmployeeIdCard.create({ ...payload, employeeId, status: 'Active' })).toObject()
    );
  }
  const employeeId = await computeNextEmployeeId();
  const item = { ...payload, employeeId, status: 'Active', _id: makeId(), createdAt: new Date().toISOString() };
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
  createEnrollment,
  setEnrollmentAccess,
  updateEnrollmentModule,
  markEnrollmentCompleted,
  computeNextEmployeeId,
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
  resetDefaults
};
