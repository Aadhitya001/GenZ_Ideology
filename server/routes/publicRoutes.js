const express = require('express');
const dataStore = require('../config/dataStore');
const {
  createCashfreeOrder,
  fetchCashfreeOrderStatus,
  getCashfreeConfig
} = require('../config/cashfree');
const {
  sendInquiryEmails,
  sendEnrollmentPendingApprovalEmails,
  sendEnrollmentUnlockEmails,
  sendCertificateIssuedEmails,
  sendTicketUpdateEmail
} = require('../config/mailer');

const router = express.Router();

function sanitizeSettings(doc) {
  if (!doc) return null;
  return {
    phoneDisplay: doc.phoneDisplay,
    secondaryPhoneDisplay: doc.secondaryPhoneDisplay || '+91 9965746619',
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
    const [settingsDoc, services, programs, careers, announcements] = await Promise.all([
      dataStore.getSettings(),
      dataStore.listServices(),
      dataStore.listPrograms(),
      dataStore.listCareers(),
      dataStore.listAnnouncements()
    ]);

    const publicPrograms = (programs || []).map(({ driveLink, ...rest }) => rest);

    const cfCfg = getCashfreeConfig();

    return res.json({
      mode: dataStore.getMode(),
      settings: sanitizeSettings(settingsDoc),
      upiId: process.env.UPI_ID || '9043577343@ybl',
      cashfreeEnabled: cfCfg.configured,
      cashfreeEnvironment: cfCfg.environment,
      services,
      programs: publicPrograms,
      careers,
      announcements: (announcements || []).slice(0, 8)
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

// POST /api/enrollments/checkout - Manual UPI UTR Submission (Requires Admin Verification; NEVER auto-unlocks)
router.post('/enrollments/checkout', async (req, res) => {
  try {
    const { programId, studentName, studentEmail, studentPhone, paymentMethod, transactionId } = req.body || {};
    const cleanEmail = String(studentEmail || '').trim().toLowerCase();
    const cleanTx = String(transactionId || '').trim().toUpperCase();
    if (!programId || !studentName || !cleanEmail || !studentPhone) {
      return res.status(400).json({ message: 'Student name, email, phone, and program are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid student email address.' });
    }
    if (cleanTx.length < 8) {
      return res.status(400).json({
        message: 'Enter a valid UPI UTR / Bank Transaction Reference (minimum 8 characters) to submit for verification.'
      });
    }

    const existingDup = await dataStore.findEnrollmentByTransactionId(cleanTx);
    if (existingDup) {
      return res.status(409).json({
        message: `Transaction reference ${cleanTx} has already been submitted (${existingDup.enrollmentId}).`
      });
    }

    const program = await dataStore.findProgramById(programId);
    if (!program) {
      return res.status(404).json({ message: 'Selected internship or course not found.' });
    }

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
      paymentMethod: paymentMethod || 'UPI QR / Manual UTR',
      transactionId: cleanTx,
      paymentStatus: 'Pending',
      unlocked: false,
      modules,
      completed: false,
      completedAt: '',
      certificateId: ''
    });

    const settings = await dataStore.getSettings();
    const emailStatus = await sendEnrollmentPendingApprovalEmails(enrollment, program, settings);

    return res.status(201).json({
      enrollment,
      offerLetter: null,
      emailStatus
    });
  } catch (err) {
    console.error('Checkout error:', err);
    return res.status(500).json({ message: 'Failed to process payment submission.' });
  }
});

// POST /api/payments/cashfree/order - Create Cashfree Production/Sandbox PG Order
router.post('/payments/cashfree/order', async (req, res) => {
  try {
    const { programId, studentName, studentEmail, studentPhone } = req.body || {};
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

    const fee = Number(program.fee || (program.type === 'internship' ? 1499 : 999));
    const orderId = `GZI_ORD_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    const originHeader = String(req.headers.origin || process.env.PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
    const returnUrl = originHeader.startsWith('https://')
      ? `${originHeader}/#cf_order_id={order_id}`
      : undefined;

    const order = await createCashfreeOrder({
      orderId,
      amount: fee,
      customerId: cleanEmail,
      customerName: String(studentName).trim(),
      customerEmail: cleanEmail,
      customerPhone: String(studentPhone).trim(),
      returnUrl,
      note: `${program.title} (${program.type})`
    });

    return res.status(201).json({ ...order, fee });
  } catch (err) {
    console.error('Cashfree create order error:', err);
    return res.status(502).json({ message: err.message || 'Could not initialize Cashfree order.' });
  }
});

// POST /api/payments/cashfree/verify - Verify Cashfree Payment & Issue Enrollment + Official Invoice
router.post('/payments/cashfree/verify', async (req, res) => {
  try {
    const { orderId, programId, studentName, studentEmail, studentPhone } = req.body || {};
    const cleanOrderId = String(orderId || '').trim();
    if (!cleanOrderId) {
      return res.status(400).json({ message: 'Cashfree orderId is required.' });
    }

    const cfStatus = await fetchCashfreeOrderStatus(cleanOrderId);
    if (cfStatus.orderStatus !== 'PAID' || cfStatus.paymentStatus !== 'SUCCESS' || !cfStatus.paymentId) {
      return res.status(402).json({
        paid: false,
        orderStatus: cfStatus.orderStatus,
        paymentStatus: cfStatus.paymentStatus,
        message: `Payment not completed or verified yet (Order: ${cfStatus.orderStatus || 'ACTIVE'}, Payment: ${cfStatus.paymentStatus || 'UNPAID'}).`
      });
    }

    const program = programId ? await dataStore.findProgramById(programId) : null;
    if (program && Number(cfStatus.orderAmount || 0) < Number(program.fee || 0)) {
      return res.status(402).json({
        paid: false,
        message: 'Paid amount does not match the program fee.'
      });
    }

    const txRef = String(cfStatus.paymentId).trim().toUpperCase();
    const existingByOrder =
      (await dataStore.findEnrollmentByTransactionId(cleanOrderId)) ||
      (await dataStore.findEnrollmentByTransactionId(txRef));

    if (existingByOrder) {
      const existingProg = existingByOrder.programId
        ? await dataStore.findProgramById(existingByOrder.programId)
        : null;
      return res.json({
        paid: true,
        alreadyProcessed: true,
        enrollment: {
          ...existingByOrder,
          driveLink: existingByOrder.unlocked ? String(existingProg?.driveLink || '').trim() : ''
        },
        invoiceNumber: existingByOrder.invoiceNumber,
        cfStatus
      });
    }
    const resolvedEmail = String(studentEmail || cfStatus.customerDetails?.customer_email || '')
      .trim()
      .toLowerCase();
    const resolvedName = String(studentName || cfStatus.customerDetails?.customer_name || 'Student').trim();
    const resolvedPhone = String(studentPhone || cfStatus.customerDetails?.customer_phone || '').trim();

    if (!resolvedEmail) {
      return res.status(400).json({ message: 'Student email could not be verified for this Cashfree order.' });
    }

    const modules = (program?.modules || [
      'Module 1: Foundations & Setup',
      'Module 2: Core Implementation',
      'Module 3: Integration & Testing',
      'Module 4: Capstone & Viva Review'
    ]).map((title) => ({ title, completed: false }));

    const methodTag = cfStatus.paymentGroup
      ? `Cashfree (${String(cfStatus.paymentGroup).toUpperCase()})`
      : 'Cashfree Gateway';

    const enrollment = await dataStore.createEnrollment({
      programId: program ? String(program._id) : String(programId || cleanOrderId),
      programTitle: program?.title || cfStatus.orderNote || 'GenZ Ideology Program',
      programType: program?.type || 'course',
      duration: program?.duration || '6 Weeks',
      studentName: resolvedName,
      studentEmail: resolvedEmail,
      studentPhone: resolvedPhone,
      amountPaid: Number(cfStatus.orderAmount || program?.fee || 999),
      paymentMethod: methodTag,
      transactionId: txRef,
      paymentStatus: 'Paid',
      unlocked: true,
      modules,
      completed: false,
      completedAt: '',
      certificateId: ''
    });

    const progObj = program || { title: enrollment.programTitle, type: enrollment.programType, driveLink: '' };
    const settings = await dataStore.getSettings();
    const emailStatus = await sendEnrollmentUnlockEmails(enrollment, progObj, settings);

    return res.status(201).json({
      paid: true,
      enrollment: { ...enrollment, driveLink: String(progObj.driveLink || '').trim() },
      invoiceNumber: enrollment.invoiceNumber,
      cfStatus,
      emailStatus
    });
  } catch (err) {
    console.error('Cashfree verify error:', err);
    return res.status(502).json({ message: err.message || 'Could not verify Cashfree payment.' });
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

// ---------- USER ERP WORKSPACE ENDPOINTS (EMPLOYEES, CLIENTS, SUPPORT) ----------
router.get('/erp/announcements', async (req, res) => {
  try {
    const announcements = await dataStore.listAnnouncements();
    return res.json({ announcements });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load ERP announcements.' });
  }
});

// GET /api/erp/projects/lookup?query=PRJ-2026-101 or email
router.get('/erp/projects/lookup', async (req, res) => {
  try {
    const query = String(req.query.query || '').trim();
    if (!query) {
      return res.status(400).json({ message: 'Enter your Project Code (e.g., PRJ-2026-101) or Email.' });
    }
    const projects = await dataStore.findProjectsByLookup(query);
    return res.json({ projects });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to look up projects.' });
  }
});

// GET /api/erp/employee-hub?employeeId=GZI-EMP-2026-101&email=...
router.get('/erp/employee-hub', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!employeeId) {
      return res.status(400).json({ message: 'Enter your Employee ID (e.g., GZI-EMP-2026-101).' });
    }
    const idCard = await dataStore.findIdCardByEmpId(employeeId);
    if (!idCard) {
      return res.status(404).json({ message: `No active Employee ID matching ${employeeId} found.` });
    }
    if (idCard.email && email && idCard.email.toLowerCase() !== email) {
      return res.status(403).json({ message: 'Work email does not match the registered Employee ID.' });
    }
    if (idCard.email && !email) {
      return res.status(400).json({ message: 'Enter both your Employee ID and registered Email to open your HR hub.' });
    }

    const [attendance, leaves, payslips, expLetters, allProjects] = await Promise.all([
      dataStore.findAttendanceByEmployee(employeeId),
      dataStore.findLeavesByEmployee(employeeId),
      dataStore.findPayslipsByEmployee(employeeId),
      dataStore.listExperienceLetters(),
      dataStore.listProjects()
    ]);

    const experienceLetters = (expLetters || []).filter(
      (x) => String(x.employeeCode || '').toUpperCase() === employeeId || (email && x.employeeEmail === email)
    );
    const assignedProjects = (allProjects || []).filter(
      (p) =>
        String(p.assignedTo || '').toUpperCase().includes(employeeId) ||
        String(p.assignedTo || '').toLowerCase().includes(String(idCard.fullName || '').toLowerCase())
    );

    return res.json({
      idCard,
      attendance,
      leaves,
      payslips,
      experienceLetters,
      assignedProjects
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load Employee HR Hub.' });
  }
});

// POST /api/erp/attendance/checkin
router.post('/erp/attendance/checkin', async (req, res) => {
  try {
    const { employeeId, email, status, workLog } = req.body || {};
    const empCode = String(employeeId || '').trim().toUpperCase();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const idCard = await dataStore.findIdCardByEmpId(empCode);
    if (!idCard) {
      return res.status(404).json({ message: 'Valid Employee ID is required.' });
    }
    if (idCard.email && idCard.email.toLowerCase() !== cleanEmail) {
      return res.status(403).json({ message: 'Registered employee email verification failed.' });
    }
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const checkInTime = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const record = await dataStore.createAttendance({
      employeeId: empCode,
      employeeName: idCard.fullName,
      date,
      status: status || 'Present',
      checkInTime,
      checkOutTime: '',
      workLog: String(workLog || 'Checked in via User ERP Portal').trim()
    });
    return res.status(201).json({ record });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit attendance check-in.' });
  }
});

// POST /api/erp/leaves
router.post('/erp/leaves', async (req, res) => {
  try {
    const { employeeId, email, leaveType, fromDate, toDate, reason } = req.body || {};
    const empCode = String(employeeId || '').trim().toUpperCase();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const idCard = await dataStore.findIdCardByEmpId(empCode);
    if (!idCard) {
      return res.status(404).json({ message: 'Valid Employee ID is required.' });
    }
    if (idCard.email && idCard.email.toLowerCase() !== cleanEmail) {
      return res.status(403).json({ message: 'Registered employee email verification failed.' });
    }
    if (!fromDate || !toDate || !reason) {
      return res.status(400).json({ message: 'Leave dates and reason are required.' });
    }
    const leave = await dataStore.createLeave({
      employeeId: empCode,
      employeeName: idCard.fullName,
      employeeEmail: idCard.email || cleanEmail,
      leaveType: leaveType || 'Casual Leave',
      fromDate: String(fromDate).trim(),
      toDate: String(toDate).trim(),
      reason: String(reason).trim()
    });
    return res.status(201).json({ leave });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit leave request.' });
  }
});

// GET /api/erp/tickets/lookup?query=...
router.get('/erp/tickets/lookup', async (req, res) => {
  try {
    const query = String(req.query.query || '').trim();
    if (!query) return res.status(400).json({ message: 'Enter your Email, Reference ID, or Ticket ID.' });
    const tickets = await dataStore.findTicketsByLookup(query);
    return res.json({ tickets });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to look up support tickets.' });
  }
});

// POST /api/erp/tickets
router.post('/erp/tickets', async (req, res) => {
  try {
    const { requesterName, requesterEmail, requesterRole, referenceId, category, priority, subject, message } =
      req.body || {};
    if (!requesterName || !requesterEmail || !subject || !message) {
      return res.status(400).json({ message: 'Name, email, subject, and message are required.' });
    }
    const ticket = await dataStore.createTicket({
      requesterName: String(requesterName).trim(),
      requesterEmail: String(requesterEmail).trim().toLowerCase(),
      requesterRole: requesterRole || 'Student',
      referenceId: String(referenceId || '').trim().toUpperCase(),
      category: category || 'Technical / Code Bug',
      priority: priority || 'Medium',
      subject: String(subject).trim(),
      message: String(message).trim()
    });
    const settings = await dataStore.getSettings();
    const emailStatus = await sendTicketUpdateEmail(ticket, settings);
    return res.status(201).json({ ticket, emailStatus });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to raise support ticket.' });
  }
});

module.exports = router;
