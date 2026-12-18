const express = require('express');
const dataStore = require('../config/dataStore');
const {
  createCashfreeOrder,
  fetchCashfreeOrderStatus,
  getCashfreeConfig,
  verifyCashfreeWebhookSignature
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

function formatReceiptResponse(receipt, extra = {}) {
  return {
    paid: Boolean(receipt.paid),
    order_status: receipt.status || (receipt.paid ? 'PAID' : 'PENDING'),
    invoice_no: receipt.invoiceNo || `GZI-${receipt.orderId}`,
    order_id: receipt.orderId,
    payment_id: receipt.paymentId || '',
    amount: Number(receipt.amount || 0),
    currency: receipt.currency || 'INR',
    method: receipt.method || 'Cashfree PG',
    paid_at: receipt.paidAt || receipt.updatedAt || receipt.createdAt || '',
    item_title: receipt.itemTitle,
    customer_name: receipt.customerName,
    customer_email: receipt.customerEmail,
    customer_phone: receipt.customerPhone || '',
    enrollment_id: receipt.enrollmentId || '',
    ...extra
  };
}

async function handleCreateCashfreeOrderFlow(req) {
  const b = req.body || {};
  const programId = b.programId || b.program_id || '';
  const customerName = String(b.customer_name || b.studentName || '').trim();
  const customerEmail = String(b.customer_email || b.studentEmail || '').trim().toLowerCase();
  const customerPhone = String(b.customer_phone || b.studentPhone || '').trim();
  const customerId = String(b.customer_id || customerEmail || '').trim();
  const rawItemTitle = String(b.item_title || '').trim();
  const rawAmount = Number(b.amount || 0);

  if (!customerName || !customerEmail || !customerPhone) {
    const err = new Error('Customer name, email, and phone are required.');
    err.statusCode = 400;
    throw err;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    const err = new Error('Please enter a valid customer email address.');
    err.statusCode = 400;
    throw err;
  }

  let program = null;
  if (programId) {
    program = await dataStore.findProgramById(programId);
    if (!program) {
      const err = new Error('Selected internship or course not found.');
      err.statusCode = 404;
      throw err;
    }
  }

  const fee = program
    ? Number(program.fee || (program.type === 'internship' ? 1499 : 999))
    : rawAmount;
  const itemTitle = program ? program.title : rawItemTitle;

  if (!itemTitle || !Number.isFinite(fee) || fee <= 0) {
    const err = new Error('Valid item title and positive amount are required.');
    err.statusCode = 400;
    throw err;
  }

  const cfg = getCashfreeConfig();
  const orderId = `GZI_ORD_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
  const invoiceNo = `GZI-${orderId}`;
  const originHeader = String(req.headers.origin || process.env.PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
  const canAttachReturnUrl =
    originHeader && (originHeader.startsWith('https://') || cfg.environment === 'sandbox');
  const returnUrl = canAttachReturnUrl
    ? `${originHeader}/payment-status?order_id={order_id}`
    : undefined;

  const order = await createCashfreeOrder({
    orderId,
    amount: fee,
    customerId: customerId || customerEmail,
    customerName,
    customerEmail,
    customerPhone,
    returnUrl,
    note: itemTitle
  });

  await dataStore.createPaymentReceipt({
    orderId: order.orderId,
    invoiceNo,
    paymentSessionId: order.paymentSessionId || '',
    paymentId: '',
    programId: program ? String(program._id) : String(programId || ''),
    itemTitle,
    amount: fee,
    currency: 'INR',
    method: 'Pending',
    status: 'PENDING',
    paid: false,
    paidAt: '',
    customerId: customerId || customerEmail,
    customerName,
    customerEmail,
    customerPhone,
    enrollmentId: ''
  });

  return {
    ...order,
    order_id: order.orderId,
    payment_session_id: order.paymentSessionId,
    invoice_no: invoiceNo,
    mode: order.environment,
    amount: fee,
    fee
  };
}

async function finalizePaidOrder(orderId, cfStatus, fallbackMeta = {}) {
  const existingReceipt = await dataStore.findPaymentReceiptByOrderId(orderId);
  const programId = fallbackMeta.programId || existingReceipt?.programId || '';
  const program = programId ? await dataStore.findProgramById(programId) : null;

  const txRef = String(cfStatus.paymentId || existingReceipt?.paymentId || orderId).trim();
  const methodTag = cfStatus.paymentGroup
    ? String(cfStatus.paymentGroup).replace(/_/g, ' ').toUpperCase()
    : existingReceipt?.method && existingReceipt.method !== 'Pending'
    ? existingReceipt.method
    : 'Cashfree UPI / Gateway';
  const paidAt = cfStatus.paymentTime || existingReceipt?.paidAt || new Date().toISOString();
  const resolvedEmail = String(
    fallbackMeta.studentEmail ||
      existingReceipt?.customerEmail ||
      cfStatus.customerDetails?.customer_email ||
      ''
  )
    .trim()
    .toLowerCase();
  const resolvedName = String(
    fallbackMeta.studentName ||
      existingReceipt?.customerName ||
      cfStatus.customerDetails?.customer_name ||
      'Customer'
  ).trim();
  const resolvedPhone = String(
    fallbackMeta.studentPhone ||
      existingReceipt?.customerPhone ||
      cfStatus.customerDetails?.customer_phone ||
      ''
  ).trim();
  const resolvedTitle = program?.title || existingReceipt?.itemTitle || cfStatus.orderNote || 'GenZ Ideology Program';
  const resolvedAmount = Number(cfStatus.orderAmount || existingReceipt?.amount || program?.fee || 0);

  let enrollment =
    (await dataStore.findEnrollmentByTransactionId(orderId)) ||
    (await dataStore.findEnrollmentByTransactionId(txRef.toUpperCase()));

  if (!enrollment && program && resolvedEmail) {
    const modules = (program.modules || [
      'Module 1: Foundations & Setup',
      'Module 2: Core Implementation',
      'Module 3: Integration & Testing',
      'Module 4: Capstone & Viva Review'
    ]).map((title) => ({ title, completed: false }));

    enrollment = await dataStore.createEnrollment({
      programId: String(program._id),
      programTitle: program.title,
      programType: program.type,
      duration: program.duration,
      studentName: resolvedName,
      studentEmail: resolvedEmail,
      studentPhone: resolvedPhone || '+91 9043577343',
      amountPaid: resolvedAmount,
      paymentMethod: `Cashfree (${methodTag})`,
      transactionId: txRef.toUpperCase(),
      paymentStatus: 'Paid',
      unlocked: true,
      modules,
      completed: false,
      completedAt: '',
      certificateId: ''
    });

    const settings = await dataStore.getSettings();
    await sendEnrollmentUnlockEmails(enrollment, program, settings).catch(() => {});
  }

  let receipt = existingReceipt;
  if (receipt) {
    receipt = await dataStore.updatePaymentReceiptByOrderId(orderId, {
      status: 'PAID',
      paid: true,
      paymentId: txRef,
      method: methodTag,
      paidAt,
      amount: resolvedAmount,
      enrollmentId: enrollment?.enrollmentId || receipt.enrollmentId || ''
    });
  } else {
    receipt = await dataStore.createPaymentReceipt({
      orderId,
      invoiceNo: `GZI-${orderId}`,
      paymentSessionId: '',
      paymentId: txRef,
      programId: program ? String(program._id) : '',
      itemTitle: resolvedTitle,
      amount: resolvedAmount,
      currency: cfStatus.orderCurrency || 'INR',
      method: methodTag,
      status: 'PAID',
      paid: true,
      paidAt,
      customerId: resolvedEmail,
      customerName: resolvedName,
      customerEmail: resolvedEmail || 'genzideology786@gmail.com',
      customerPhone: resolvedPhone,
      enrollmentId: enrollment?.enrollmentId || ''
    });
  }

  const enrollmentPayload = enrollment
    ? { ...enrollment, driveLink: String(program?.driveLink || '').trim() }
    : null;

  return { receipt, enrollment: enrollmentPayload };
}

// POST /api/create-order (and alias POST /api/payments/cashfree/order)
router.post(['/create-order', '/payments/cashfree/order'], async (req, res) => {
  try {
    const order = await handleCreateCashfreeOrderFlow(req);
    return res.status(201).json(order);
  } catch (err) {
    console.error('Cashfree create order error:', err);
    return res.status(err.statusCode || 502).json({ message: err.message || 'Could not initialize Cashfree order.' });
  }
});

// GET /api/order-status/:orderId - Server-verified Cashfree order & receipt status
router.get('/order-status/:orderId', async (req, res) => {
  try {
    const orderId = decodeURIComponent(req.params.orderId || '').trim();
    if (!orderId) return res.status(400).json({ message: 'order_id is required.' });

    const existing = await dataStore.findPaymentReceiptByOrderId(orderId);
    if (existing && existing.paid && existing.status === 'PAID') {
      let enrollmentPayload = null;
      if (existing.enrollmentId && existing.customerEmail) {
        const list = await dataStore.findEnrollmentsByLookup(existing.customerEmail, existing.enrollmentId);
        if (list[0]) {
          const prog = list[0].programId ? await dataStore.findProgramById(list[0].programId) : null;
          enrollmentPayload = { ...list[0], driveLink: String(prog?.driveLink || '').trim() };
        }
      }
      return res.json(formatReceiptResponse(existing, { enrollment: enrollmentPayload }));
    }

    const cfStatus = await fetchCashfreeOrderStatus(orderId);
    if (cfStatus.orderStatus !== 'PAID') {
      const nextStatus = cfStatus.orderStatus === 'EXPIRED' || cfStatus.orderStatus === 'TERMINATED' ? 'FAILED' : 'PENDING';
      if (existing) {
        await dataStore.updatePaymentReceiptByOrderId(orderId, { status: nextStatus, paid: false });
      }
      return res.json({
        paid: false,
        order_status: cfStatus.orderStatus || 'ACTIVE',
        invoice_no: existing?.invoiceNo || `GZI-${orderId}`,
        order_id: orderId,
        payment_id: cfStatus.paymentId || '',
        amount: Number(cfStatus.orderAmount || existing?.amount || 0),
        currency: cfStatus.orderCurrency || 'INR',
        method: cfStatus.paymentGroup || 'Pending',
        paid_at: '',
        item_title: existing?.itemTitle || cfStatus.orderNote || 'GenZ Ideology Enrollment',
        customer_name: existing?.customerName || cfStatus.customerDetails?.customer_name || '',
        customer_email: existing?.customerEmail || cfStatus.customerDetails?.customer_email || '',
        customer_phone: existing?.customerPhone || cfStatus.customerDetails?.customer_phone || ''
      });
    }

    const { receipt, enrollment } = await finalizePaidOrder(orderId, cfStatus);
    return res.json(formatReceiptResponse(receipt, { enrollment }));
  } catch (err) {
    console.error('Order status error:', err);
    return res.status(502).json({ message: err.message || 'Could not fetch Cashfree order status.' });
  }
});

// POST /api/payments/cashfree/verify - Verify Cashfree Order & Auto-Unlock Enrollment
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

    const { receipt, enrollment } = await finalizePaidOrder(cleanOrderId, cfStatus, {
      programId,
      studentName,
      studentEmail,
      studentPhone
    });

    return res.json({
      paid: true,
      receipt: formatReceiptResponse(receipt),
      enrollment,
      invoiceNumber: enrollment?.invoiceNumber || receipt.invoiceNo,
      cfStatus
    });
  } catch (err) {
    console.error('Cashfree verify error:', err);
    return res.status(502).json({ message: err.message || 'Could not verify Cashfree payment.' });
  }
});

// POST /api/cashfree-webhook - Verified Cashfree Webhook Listener (Idempotent)
router.post('/cashfree-webhook', async (req, res) => {
  try {
    const sig = req.headers['x-webhook-signature'];
    const ts = req.headers['x-webhook-timestamp'];
    if (!verifyCashfreeWebhookSignature(req.rawBody, sig, ts)) {
      return res.status(401).json({ message: 'Invalid Cashfree webhook signature.' });
    }

    const payload = req.body || {};
    const data = payload.data || {};
    const orderObj = data.order || {};
    const paymentObj = data.payment || {};
    const orderId = String(orderObj.order_id || '').trim();
    if (!orderId) {
      return res.status(400).json({ message: 'Missing order_id in webhook.' });
    }

    const eventType = String(payload.type || '').toUpperCase();
    const payStatus = String(paymentObj.payment_status || '').toUpperCase();
    const isPaidEvent = eventType === 'PAYMENT_SUCCESS_WEBHOOK' || payStatus === 'SUCCESS';

    if (isPaidEvent) {
      await finalizePaidOrder(orderId, {
        orderStatus: 'PAID',
        orderAmount: Number(orderObj.order_amount || paymentObj.payment_amount || 0),
        orderCurrency: orderObj.order_currency || 'INR',
        customerDetails: data.customer_details || {},
        paymentId: paymentObj.cf_payment_id ? String(paymentObj.cf_payment_id) : orderId,
        paymentGroup: paymentObj.payment_group || '',
        paymentTime: paymentObj.payment_time || new Date().toISOString(),
        paymentStatus: 'SUCCESS'
      });
    } else if (eventType === 'PAYMENT_FAILED_WEBHOOK' || payStatus === 'FAILED') {
      await dataStore.updatePaymentReceiptByOrderId(orderId, { status: 'FAILED', paid: false });
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('Cashfree webhook error:', err);
    return res.status(500).json({ message: 'Webhook handler error.' });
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
