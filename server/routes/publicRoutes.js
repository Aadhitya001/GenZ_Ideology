const express = require('express');
const dataStore = require('../config/dataStore');
const {
  sendInquiryEmails,
  sendEnrollmentPendingApprovalEmails,
  sendCertificateIssuedEmails
} = require('../config/mailer');

const router = express.Router();

function sanitizeSettings(doc) {
  if (!doc) return null;
  return {
    phoneDisplay: doc.phoneDisplay,
    secondaryPhoneDisplay: doc.secondaryPhoneDisplay || '+91 99657 46619',
    whatsappDigits: doc.whatsappDigits,
    email: doc.email,
    instagramHandle: doc.instagramHandle,
    instagramUrl: doc.instagramUrl,
    linkedinUrl: doc.linkedinUrl,
    communityUrl: doc.communityUrl
  };
}

// GET /api/bootstrap
router.get('/bootstrap', async (req, res) => {
  try {
    const [settingsDoc, services, programs, careers] = await Promise.all([
      dataStore.getSettings(),
      dataStore.listServices(),
      dataStore.listPrograms(),
      dataStore.listCareers()
    ]);

    const publicPrograms = (programs || []).map(({ driveLink, ...rest }) => rest);

    return res.json({
      mode: dataStore.getMode(),
      settings: sanitizeSettings(settingsDoc),
      upiId: process.env.UPI_ID || '9043577343@ybl',
      services,
      programs: publicPrograms,
      careers
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    return res.status(500).json({ message: 'Failed to load site data.' });
  }
});

// GET /api/offer-letters/verify/:offerId
router.get('/offer-letters/verify/:offerId', async (req, res) => {
  try {
    const offerId = decodeURIComponent(req.params.offerId || '').trim().toUpperCase();
    if (!offerId) return res.status(400).json({ message: 'Offer ID is required.' });
    const offerLetter = await dataStore.findOfferByOfferId(offerId);
    if (!offerLetter) {
      return res.status(404).json({ found: false, message: `No offer letter matching ${offerId} found.` });
    }
    return res.json({ found: true, offerLetter });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to verify offer letter.' });
  }
});

// GET /api/offer-letters/lookup?email=...&offerId=...
router.get('/offer-letters/lookup', async (req, res) => {
  try {
    const email = String(req.query.email || req.query.query || '').trim().toLowerCase();
    const offerId = String(req.query.offerId || req.query.verify || '').trim().toUpperCase();
    if (!email || !offerId) {
      return res.status(400).json({ message: 'Enter your registered Email and Offer Letter ID.' });
    }
    const offerLetters = await dataStore.findOfferLettersByLookup(email, offerId);
    return res.json({ offerLetters });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to look up offer letters.' });
  }
});

// GET /api/certificates/verify/:certId
router.get('/certificates/verify/:certId', async (req, res) => {
  try {
    const certId = decodeURIComponent(req.params.certId || '').trim().toUpperCase();
    if (!certId) {
      return res.status(400).json({ message: 'Certificate ID is required.' });
    }

    const cert = await dataStore.findCertificateByCertId(certId);
    if (!cert) {
      return res.status(404).json({ found: false, message: `No certificate matching ${certId} found.` });
    }

    return res.json({ found: true, certificate: cert });
  } catch (err) {
    console.error('Verify certificate error:', err);
    return res.status(500).json({ message: 'Failed to verify certificate.' });
  }
});

// GET /api/id-cards/verify/:employeeId
router.get('/id-cards/verify/:employeeId', async (req, res) => {
  try {
    const empId = decodeURIComponent(req.params.employeeId || '').trim().toUpperCase();
    if (!empId) return res.status(400).json({ message: 'Employee ID is required.' });
    const idCard = await dataStore.findIdCardByEmpId(empId);
    if (!idCard) {
      return res.status(404).json({ found: false, message: `No employee ID card matching ${empId} found.` });
    }
    return res.json({ found: true, idCard });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to verify employee ID card.' });
  }
});

// GET /api/experience-letters/verify/:expId
router.get('/experience-letters/verify/:expId', async (req, res) => {
  try {
    const expId = decodeURIComponent(req.params.expId || '').trim().toUpperCase();
    if (!expId) return res.status(400).json({ message: 'Experience Letter ID is required.' });
    const experienceLetter = await dataStore.findExpByExpId(expId);
    if (!experienceLetter) {
      return res.status(404).json({ found: false, message: `No experience letter matching ${expId} found.` });
    }
    return res.json({ found: true, experienceLetter });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to verify experience letter.' });
  }
});

// POST /api/inquiries - Consultation, Job, Internship & Course inquiry + Email dispatch
router.post('/inquiries', async (req, res) => {
  try {
    const { name, phone, email, interest, message } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!name || !phone || !cleanEmail || !interest || !message) {
      return res.status(400).json({ message: 'Name, phone, email address, interest, and message are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address so we can send confirmation.' });
    }

    const inquiry = await dataStore.createInquiry({
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: cleanEmail,
      interest: String(interest).trim(),
      message: String(message).trim()
    });

    const settings = await dataStore.getSettings();
    const emailStatus = await sendInquiryEmails(inquiry, settings);

    return res.status(201).json({ inquiry, emailStatus });
  } catch (err) {
    console.error('Inquiry submission error:', err);
    return res.status(500).json({ message: 'Failed to save inquiry.' });
  }
});

// POST /api/enrollments/checkout - Pay to Request Internship / Course Access (Admin Approval Required)
router.post('/enrollments/checkout', async (req, res) => {
  try {
    const { programId, studentName, studentEmail, studentPhone, paymentMethod, transactionId } = req.body || {};
    const cleanEmail = String(studentEmail || '').trim().toLowerCase();
    if (!programId || !studentName || !cleanEmail || !studentPhone) {
      return res.status(400).json({ message: 'Student name, email, phone, and program are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid student email address.' });
    }

    const program = await dataStore.findProgramById(programId);
    if (!program) {
      return res.status(404).json({ message: 'Selected internship or course not found.' });
    }

    const cleanTx =
      transactionId && String(transactionId).trim()
        ? String(transactionId).trim().toUpperCase()
        : `GZI-PAY-${Date.now().toString().slice(-8)}`;

    const modules = (program.modules || []).map((title) => ({ title, completed: false }));

    const enrollment = await dataStore.createEnrollment({
      programId: String(program._id),
      programTitle: program.title,
      programType: program.type,
      duration: program.duration,
      studentName: String(studentName).trim(),
      studentEmail: cleanEmail,
      studentPhone: String(studentPhone).trim(),
      amountPaid: Number(program.fee || 1499),
      paymentMethod: paymentMethod || 'UPI / QR Instant Checkout',
      transactionId: cleanTx,
      paymentStatus: 'Paid',
      unlocked: false,
      modules,
      completed: false,
      completedAt: '',
      certificateId: ''
    });

    const settings = await dataStore.getSettings();
    const emailStatus = await sendEnrollmentPendingApprovalEmails(enrollment, program, settings);

    return res.status(201).json({ enrollment, offerLetter: null, emailStatus });
  } catch (err) {
    console.error('Checkout error:', err);
    return res.status(500).json({ message: 'Failed to process payment submission.' });
  }
});

// GET /api/enrollments/lookup?email=...&enrollmentId=... (Strict Enrollment ID only)
router.get('/enrollments/lookup', async (req, res) => {
  try {
    const email = String(req.query.email || '').trim().toLowerCase();
    const enrollmentId = String(req.query.enrollmentId || req.query.verify || '').trim().toUpperCase();
    if (!email || !enrollmentId) {
      return res.status(400).json({
        message: 'Enter both your registered Email AND Enrollment ID (e.g., ENR-2026-101).'
      });
    }
    const [rawEnrollments, programs] = await Promise.all([
      dataStore.findEnrollmentsByLookup(email, enrollmentId),
      dataStore.listPrograms()
    ]);
    const matched = rawEnrollments?.[0] || null;
    if (!matched) {
      return res.json({ enrollments: [], offerLetters: [] });
    }

    const prog = (programs || []).find((p) => String(p._id) === String(matched.programId));
    const enrollments = [
      {
        ...matched,
        driveLink: matched.unlocked ? String(prog?.driveLink || '').trim() : ''
      }
    ];
    const offerLetters = matched.unlocked
      ? await dataStore.findOfferLettersForEnrollment(matched)
      : [];

    return res.json({ enrollments, offerLetters });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to look up enrollment.' });
  }
});

// PATCH /api/enrollments/:id/modules/:idx
router.patch('/enrollments/:id/modules/:idx', async (req, res) => {
  try {
    const existing = await dataStore.findEnrollmentById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Enrollment not found.' });
    }
    const ownerEmail = String(req.body?.studentEmail || req.headers['x-student-email'] || '').trim().toLowerCase();
    if (!ownerEmail || ownerEmail !== String(existing.studentEmail || '').toLowerCase()) {
      return res.status(403).json({ message: 'Student email verification mismatch for this enrollment.' });
    }
    if (!existing.unlocked) {
      return res.status(403).json({ message: 'Waiting for Admin approval to unlock modules.' });
    }
    const idx = parseInt(req.params.idx, 10);
    if (Number.isNaN(idx) || idx < 0) {
      return res.status(400).json({ message: 'Invalid module index.' });
    }
    const { completed } = req.body || {};
    const enrollment = await dataStore.updateEnrollmentModule(req.params.id, idx, completed);
    if (!enrollment) {
      return res.status(404).json({ message: 'Module not found.' });
    }
    const prog = await dataStore.findProgramById(enrollment.programId);
    return res.json({
      enrollment: {
        ...enrollment,
        driveLink: enrollment.unlocked ? String(prog?.driveLink || '').trim() : ''
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update module progress.' });
  }
});

// POST /api/enrollments/:id/complete - Complete program & Auto-generate Certificate + Email
router.post('/enrollments/:id/complete', async (req, res) => {
  try {
    const existing = await dataStore.findEnrollmentById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Enrollment not found.' });
    }
    const ownerEmail = String(req.body?.studentEmail || req.headers['x-student-email'] || '').trim().toLowerCase();
    if (!ownerEmail || ownerEmail !== String(existing.studentEmail || '').toLowerCase()) {
      return res.status(403).json({ message: 'Student email verification mismatch for this enrollment.' });
    }
    if (!existing.unlocked || existing.paymentStatus !== 'Paid') {
      return res.status(403).json({ message: 'Payment and Admin approval are required before completing this program.' });
    }

    if (existing.certificateId) {
      const existingCert = await dataStore.findCertificateByCertId(existing.certificateId);
      return res.json({ enrollment: existing, certificate: existingCert, emailStatus: { skipped: true } });
    }

    const category = existing.programType === 'internship' ? 'Internship' : 'Course';
    const today = new Date().toISOString().split('T')[0];

    const certificate = await dataStore.createCertificate({
      studentName: existing.studentName,
      category,
      domain: existing.programTitle,
      duration: existing.duration,
      issueDate: today,
      grade: 'A+ (Distinction)',
      note: `Successfully completed all verified modules and assessments in ${existing.programTitle} under GenZ Ideology.`
    });

    const enrollment = await dataStore.markEnrollmentCompleted(req.params.id, certificate.certId);
    const settings = await dataStore.getSettings();
    const emailStatus = await sendCertificateIssuedEmails(certificate, enrollment, settings);

    return res.status(201).json({ enrollment, certificate, emailStatus });
  } catch (err) {
    console.error('Complete program error:', err);
    return res.status(500).json({ message: 'Failed to complete program and issue certificate.' });
  }
});

module.exports = router;
