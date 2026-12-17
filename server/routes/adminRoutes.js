const express = require('express');
const bcrypt = require('bcryptjs');
const { protectAdmin } = require('../middleware/authMiddleware');
const dataStore = require('../config/dataStore');
const {
  sendCertificateIssuedEmails,
  sendEmployeeIdCardEmail,
  sendEnrollmentUnlockEmails,
  sendExperienceLetterEmails,
  sendOfferLetterEmails,
  sendTestEmail
} = require('../config/mailer');

const router = express.Router();

router.use(protectAdmin);

// ---------- EMAIL DIAGNOSTICS ----------
router.get('/email-status', (req, res) => {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  return res.json({
    configured: Boolean(user && pass),
    smtpUser: user || null,
    passLength: pass.length
  });
});

router.post('/email-test', async (req, res) => {
  try {
    const result = await sendTestEmail(req.body?.toEmail);
    return res.status(result.ok ? 200 : 400).json(result);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Email test failed.' });
  }
});

// ---------- DATABASE STORAGE ----------
router.get('/storage', async (req, res) => {
  try {
    const storage = await dataStore.getStorageStats();
    return res.json({ storage });
  } catch (err) {
    console.error('Storage stats error:', err);
    return res.status(500).json({ message: 'Failed to inspect database storage.' });
  }
});

// ---------- CERTIFICATES ----------
router.get('/certificates', async (req, res) => {
  try {
    const [certificates, nextCertId] = await Promise.all([
      dataStore.listCertificates(),
      dataStore.computeNextCertificateId()
    ]);
    return res.json({ certificates, nextCertId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load certificates.' });
  }
});

router.post('/certificates', async (req, res) => {
  try {
    const { studentName, category, domain, duration, issueDate, grade, note } = req.body || {};
    if (!studentName || !domain || !duration || !issueDate || !grade || !note) {
      return res.status(400).json({ message: 'All certificate fields are required.' });
    }

    const certificate = await dataStore.createCertificate({
      studentName: String(studentName).trim(),
      category: category || 'Internship',
      domain: String(domain).trim(),
      duration: String(duration).trim(),
      issueDate: String(issueDate).trim(),
      grade: String(grade).trim(),
      note: String(note).trim()
    });

    const nextCertId = await dataStore.computeNextCertificateId();
    return res.status(201).json({ certificate, nextCertId });
  } catch (err) {
    console.error('Create certificate error:', err);
    return res.status(500).json({ message: 'Failed to issue certificate.' });
  }
});

router.patch('/certificates/:id/status', async (req, res) => {
  try {
    const certificate = await dataStore.toggleCertificateStatus(req.params.id);
    if (!certificate) return res.status(404).json({ message: 'Certificate not found.' });
    return res.json({ certificate });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update certificate status.' });
  }
});

router.delete('/certificates/:id', async (req, res) => {
  try {
    const deleted = await dataStore.deleteCertificate(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Certificate not found.' });
    const nextCertId = await dataStore.computeNextCertificateId();
    return res.json({ message: 'Certificate deleted.', nextCertId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete certificate.' });
  }
});

// ---------- OFFER LETTERS (INTERNSHIPS & COURSES) ----------
router.get('/offer-letters', async (req, res) => {
  try {
    const [offerLetters, nextOfferId] = await Promise.all([
      dataStore.listOfferLetters(),
      dataStore.computeNextOfferId()
    ]);
    return res.json({ offerLetters, nextOfferId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load offer letters.' });
  }
});

router.post('/offer-letters', async (req, res) => {
  try {
    const {
      studentName,
      studentEmail,
      studentPhone,
      programType,
      programTitle,
      duration,
      mode,
      startDate,
      issueDate,
      stipendOrPerks,
      note,
      sendEmail
    } = req.body || {};

    if (!studentName || !studentEmail || !programTitle || !duration || !startDate || !issueDate) {
      return res.status(400).json({
        message: 'Student name, email, program title, duration, start date, and issue date are required.'
      });
    }

    const allowedTypes = ['Internship', 'Course', 'Job'];
    const normalizedType = allowedTypes.includes(programType) ? programType : 'Internship';

    const offerLetter = await dataStore.createOfferLetter({
      studentName: String(studentName).trim(),
      studentEmail: String(studentEmail).trim().toLowerCase(),
      studentPhone: String(studentPhone || '').trim(),
      programType: normalizedType,
      programTitle: String(programTitle).trim(),
      duration: String(duration).trim(),
      mode: String(mode || 'Remote • Mentored').trim(),
      startDate: String(startDate).trim(),
      issueDate: String(issueDate).trim(),
      stipendOrPerks: String(
        stipendOrPerks || 'Hands-on Capstone Project, Mentor Code Reviews & MSME QR-Verified Certificate'
      ).trim(),
      note: String(
        note ||
          'We are pleased to extend this official offer to join GenZ Ideology (MSME Reg: UDYAM-TN-20-0268169). You will collaborate on practical engineering deliverables with mentor reviews and earn a verified credential upon completion.'
      ).trim()
    });

    let emailStatus = { skipped: true };
    if (sendEmail !== false) {
      const settings = await dataStore.getSettings();
      emailStatus = await sendOfferLetterEmails(offerLetter, settings);
    }

    const nextOfferId = await dataStore.computeNextOfferId();
    return res.status(201).json({ offerLetter, nextOfferId, emailStatus });
  } catch (err) {
    console.error('Create offer letter error:', err);
    return res.status(500).json({ message: 'Failed to issue offer letter.' });
  }
});

router.patch('/offer-letters/:id/status', async (req, res) => {
  try {
    const offerLetter = await dataStore.toggleOfferStatus(req.params.id);
    if (!offerLetter) return res.status(404).json({ message: 'Offer letter not found.' });
    return res.json({ offerLetter });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update offer letter status.' });
  }
});

router.delete('/offer-letters/:id', async (req, res) => {
  try {
    const deleted = await dataStore.deleteOfferLetter(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Offer letter not found.' });
    const nextOfferId = await dataStore.computeNextOfferId();
    return res.json({ message: 'Offer letter deleted.', nextOfferId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete offer letter.' });
  }
});

// ---------- EMPLOYEE VIRTUAL ID CARDS ----------
router.get('/id-cards', async (req, res) => {
  try {
    const [idCards, nextEmployeeId] = await Promise.all([
      dataStore.listIdCards(),
      dataStore.computeNextEmployeeId()
    ]);
    return res.json({ idCards, nextEmployeeId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load employee ID cards.' });
  }
});

router.post('/id-cards', async (req, res) => {
  try {
    const {
      fullName,
      designation,
      department,
      employmentType,
      email,
      phone,
      bloodGroup,
      photoDataUrl,
      joiningDate,
      validThru,
      sendEmail
    } = req.body || {};

    if (!fullName || !designation) {
      return res.status(400).json({
        message: 'Full name and designation are required.'
      });
    }

    const allowedEmpTypes = ['Full-Time', 'Part-Time', 'Internship / Trainee', 'Consultant'];
    const cleanType = allowedEmpTypes.includes(employmentType) ? employmentType : 'Full-Time';

    const card = await dataStore.createIdCard({
      fullName: String(fullName).trim(),
      designation: String(designation).trim(),
      department: String(department || 'Engineering & Mentorship').trim(),
      employmentType: cleanType,
      email: String(email || '').trim().toLowerCase(),
      phone: String(phone || '').trim(),
      bloodGroup: String(bloodGroup || '').trim().toUpperCase(),
      photoDataUrl: String(photoDataUrl || '').slice(0, 450000),
      joiningDate: String(joiningDate || '').trim(),
      validThru: String(validThru || '').trim()
    });

    let emailStatus = { skipped: true };
    if (sendEmail !== false && card.email) {
      const settings = await dataStore.getSettings();
      emailStatus = await sendEmployeeIdCardEmail(card, settings);
    }

    const nextEmployeeId = await dataStore.computeNextEmployeeId();
    return res.status(201).json({ idCard: card, nextEmployeeId, emailStatus });
  } catch (err) {
    console.error('Create ID card error:', err);
    return res.status(500).json({ message: 'Failed to generate virtual ID card.' });
  }
});

router.patch('/id-cards/:id/status', async (req, res) => {
  try {
    const idCard = await dataStore.toggleIdCardStatus(req.params.id);
    if (!idCard) return res.status(404).json({ message: 'Employee ID card not found.' });
    return res.json({ idCard });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update ID card status.' });
  }
});

router.delete('/id-cards/:id', async (req, res) => {
  try {
    const deleted = await dataStore.deleteIdCard(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Employee ID card not found.' });
    const nextEmployeeId = await dataStore.computeNextEmployeeId();
    return res.json({ message: 'Employee ID card deleted.', nextEmployeeId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete employee ID card.' });
  }
});

// ---------- EXPERIENCE LETTERS ----------
router.get('/experience-letters', async (req, res) => {
  try {
    const [experienceLetters, nextExpId] = await Promise.all([
      dataStore.listExperienceLetters(),
      dataStore.computeNextExpId()
    ]);
    return res.json({ experienceLetters, nextExpId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load experience letters.' });
  }
});

router.post('/experience-letters', async (req, res) => {
  try {
    const {
      employeeName,
      employeeEmail,
      employeePhone,
      employeeCode,
      designation,
      department,
      startDate,
      endDate,
      issueDate,
      performanceNote,
      sendEmail
    } = req.body || {};

    if (!employeeName || !designation || !startDate || !endDate || !issueDate) {
      return res.status(400).json({
        message: 'Employee name, designation, start date, end date, and issue date are required.'
      });
    }

    const expLetter = await dataStore.createExperienceLetter({
      employeeName: String(employeeName).trim(),
      employeeEmail: String(employeeEmail || '').trim().toLowerCase(),
      employeePhone: String(employeePhone || '').trim(),
      employeeCode: String(employeeCode || '').trim().toUpperCase(),
      designation: String(designation).trim(),
      department: String(department || 'Engineering & Mentorship').trim(),
      startDate: String(startDate).trim(),
      endDate: String(endDate).trim(),
      issueDate: String(issueDate).trim(),
      performanceNote: String(
        performanceNote ||
          'During this tenure with GenZ Ideology, their technical execution, professionalism, and teamwork were exemplary. We wish them continued success in all future endeavors.'
      ).trim()
    });

    let emailStatus = { skipped: true };
    if (sendEmail !== false && expLetter.employeeEmail) {
      const settings = await dataStore.getSettings();
      emailStatus = await sendExperienceLetterEmails(expLetter, settings);
    }

    const nextExpId = await dataStore.computeNextExpId();
    return res.status(201).json({ experienceLetter: expLetter, nextExpId, emailStatus });
  } catch (err) {
    console.error('Create experience letter error:', err);
    return res.status(500).json({ message: 'Failed to issue experience letter.' });
  }
});

router.patch('/experience-letters/:id/status', async (req, res) => {
  try {
    const experienceLetter = await dataStore.toggleExperienceStatus(req.params.id);
    if (!experienceLetter) return res.status(404).json({ message: 'Experience letter not found.' });
    return res.json({ experienceLetter });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update experience letter status.' });
  }
});

router.delete('/experience-letters/:id', async (req, res) => {
  try {
    const deleted = await dataStore.deleteExperienceLetter(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Experience letter not found.' });
    const nextExpId = await dataStore.computeNextExpId();
    return res.json({ message: 'Experience letter deleted.', nextExpId });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete experience letter.' });
  }
});

// ---------- PROGRAMS (INTERNSHIPS & COURSES) ----------
router.get('/programs', async (req, res) => {
  try {
    const programs = await dataStore.listPrograms();
    return res.json({ programs });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load programs.' });
  }
});

router.post('/programs', async (req, res) => {
  try {
    const { type, title, duration, mode, fee, stack, modules, status, driveLink, description } = req.body || {};
    if (!type || !title || !duration || !mode || !description) {
      return res.status(400).json({ message: 'Missing required program fields.' });
    }
    const stackArr = Array.isArray(stack)
      ? stack
      : String(stack || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const modulesArr = Array.isArray(modules)
      ? modules
      : String(modules || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const program = await dataStore.createProgram({
      type,
      title: String(title).trim(),
      duration: String(duration).trim(),
      mode: String(mode).trim(),
      fee: Number(fee) > 0 ? Number(fee) : type === 'internship' ? 1499 : 999,
      stack: stackArr,
      modules: modulesArr,
      status: status === 'Batch Full' ? 'Batch Full' : 'Applications Open',
      driveLink: String(driveLink || '').trim(),
      description: String(description).trim()
    });
    return res.status(201).json({ program });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create program.' });
  }
});

router.put('/programs/:id', async (req, res) => {
  try {
    const { title, duration, mode, fee, stack, modules, status, driveLink, description } = req.body || {};
    if (!title || !duration || !mode || !description) {
      return res.status(400).json({ message: 'Title, duration, mode, and description are required.' });
    }
    const stackArr = Array.isArray(stack)
      ? stack
      : String(stack || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const modulesArr = Array.isArray(modules)
      ? modules
      : String(modules || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const program = await dataStore.updateProgram(req.params.id, {
      title,
      duration,
      mode,
      fee,
      stack: stackArr,
      modules: modulesArr,
      status,
      driveLink: String(driveLink || '').trim(),
      description
    });
    if (!program) return res.status(404).json({ message: 'Program not found.' });
    return res.json({ program });
  } catch (err) {
    console.error('Update program error:', err);
    return res.status(500).json({ message: 'Failed to update program.' });
  }
});

router.patch('/programs/:id/toggle', async (req, res) => {
  try {
    const program = await dataStore.toggleProgramStatus(req.params.id);
    if (!program) return res.status(404).json({ message: 'Program not found.' });
    return res.json({ program });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to toggle program status.' });
  }
});

router.delete('/programs/:id', async (req, res) => {
  try {
    const deleted = await dataStore.deleteProgram(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Program not found.' });
    return res.json({ message: 'Program deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete program.' });
  }
});

// ---------- ENROLLMENTS & PAYMENTS ----------
router.get('/enrollments', async (req, res) => {
  try {
    const [enrollments, programs] = await Promise.all([
      dataStore.listEnrollments(),
      dataStore.listPrograms()
    ]);
    const progMap = new Map((programs || []).map((p) => [String(p._id), p]));
    const enriched = (enrollments || []).map((enr) => ({
      ...enr,
      driveLink: String(progMap.get(String(enr.programId))?.driveLink || '').trim()
    }));
    return res.json({ enrollments: enriched });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch enrollments.' });
  }
});

router.patch('/enrollments/:id/access', async (req, res) => {
  try {
    const nextUnlocked = req.body?.unlocked !== undefined ? Boolean(req.body.unlocked) : true;
    const enrollment = await dataStore.setEnrollmentAccess(req.params.id, nextUnlocked);
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found.' });

    const program = await dataStore.findProgramById(enrollment.programId);
    let emailStatus = { skipped: true };
    if (nextUnlocked && program) {
      const settings = await dataStore.getSettings();
      emailStatus = await sendEnrollmentUnlockEmails(enrollment, program, settings);
    }

    return res.json({
      enrollment: {
        ...enrollment,
        driveLink: String(program?.driveLink || '').trim()
      },
      emailStatus
    });
  } catch (err) {
    console.error('Toggle access error:', err);
    return res.status(500).json({ message: 'Failed to update enrollment access.' });
  }
});

router.post('/enrollments/:id/complete', async (req, res) => {
  try {
    const existing = await dataStore.findEnrollmentById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Enrollment not found.' });

    if (existing.certificateId) {
      const existingCert = await dataStore.findCertificateByCertId(existing.certificateId);
      return res.json({ enrollment: existing, certificate: existingCert });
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
    await sendCertificateIssuedEmails(certificate, enrollment, settings);

    return res.json({ enrollment, certificate });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to mark enrollment complete.' });
  }
});

// ---------- SERVICES ----------
router.post('/services', async (req, res) => {
  try {
    const { tag, title, description, highlights } = req.body || {};
    if (!tag || !title || !description) {
      return res.status(400).json({ message: 'Tag, title, and description are required.' });
    }
    const highlightsArr = Array.isArray(highlights)
      ? highlights
      : String(highlights || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const service = await dataStore.createService({
      tag: String(tag).trim(),
      title: String(title).trim(),
      description: String(description).trim(),
      highlights: highlightsArr
    });
    return res.status(201).json({ service });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add service.' });
  }
});

router.delete('/services/:id', async (req, res) => {
  try {
    const deleted = await dataStore.deleteService(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Service not found.' });
    return res.json({ message: 'Service deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete service.' });
  }
});

// ---------- CAREERS ----------
router.post('/careers', async (req, res) => {
  try {
    const { title, type, compensation, description } = req.body || {};
    if (!title || !type || !compensation || !description) {
      return res.status(400).json({ message: 'All career fields are required.' });
    }
    const career = await dataStore.createCareer({
      title: String(title).trim(),
      type: String(type).trim(),
      compensation: String(compensation).trim(),
      description: String(description).trim()
    });
    return res.status(201).json({ career });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to publish career role.' });
  }
});

router.delete('/careers/:id', async (req, res) => {
  try {
    const deleted = await dataStore.deleteCareer(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Career role not found.' });
    return res.json({ message: 'Career role deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete career role.' });
  }
});

// ---------- INQUIRIES ----------
router.get('/inquiries', async (req, res) => {
  try {
    const inquiries = await dataStore.listInquiries();
    return res.json({ inquiries });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch inquiries.' });
  }
});

router.delete('/inquiries', async (req, res) => {
  try {
    await dataStore.clearInquiries();
    return res.json({ message: 'Inbox cleared.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to clear inbox.' });
  }
});

router.delete('/inquiries/:id', async (req, res) => {
  try {
    await dataStore.deleteInquiry(req.params.id);
    return res.json({ message: 'Inquiry deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete inquiry.' });
  }
});

// ---------- SETTINGS & FACTORY RESET ----------
router.get('/settings', async (req, res) => {
  try {
    const doc = await dataStore.getSettings();
    if (!doc) return res.status(404).json({ message: 'Settings not found.' });
    return res.json({
      settings: {
        phoneDisplay: doc.phoneDisplay,
        secondaryPhoneDisplay: doc.secondaryPhoneDisplay || '+91 99657 46619',
        whatsappDigits: doc.whatsappDigits,
        email: doc.email,
        instagramHandle: doc.instagramHandle,
        instagramUrl: doc.instagramUrl,
        linkedinUrl: doc.linkedinUrl,
        communityUrl: doc.communityUrl,
        adminUser: doc.adminUser
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load settings.' });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const {
      phoneDisplay,
      secondaryPhoneDisplay,
      whatsappDigits,
      email,
      instagramHandle,
      instagramUrl,
      linkedinUrl,
      communityUrl,
      adminUser,
      adminPass
    } = req.body || {};

    const updates = {};
    if (phoneDisplay) updates.phoneDisplay = String(phoneDisplay).trim();
    if (secondaryPhoneDisplay !== undefined) {
      updates.secondaryPhoneDisplay = String(secondaryPhoneDisplay || '').trim() || '+91 99657 46619';
    }
    if (whatsappDigits) updates.whatsappDigits = String(whatsappDigits).replace(/\D/g, '');
    if (email) updates.email = String(email).trim();
    if (instagramHandle) updates.instagramHandle = String(instagramHandle).trim();
    if (instagramUrl) updates.instagramUrl = String(instagramUrl).trim();
    if (linkedinUrl) updates.linkedinUrl = String(linkedinUrl).trim();
    if (communityUrl) updates.communityUrl = String(communityUrl).trim();
    if (adminUser) updates.adminUser = String(adminUser).trim();
    if (adminPass && String(adminPass).trim().length > 0) {
      updates.adminPassHash = await bcrypt.hash(String(adminPass), 10);
    }

    const updated = await dataStore.updateSettings(updates);
    if (!updated) return res.status(404).json({ message: 'Settings not found.' });

    return res.json({
      settings: {
        phoneDisplay: updated.phoneDisplay,
        secondaryPhoneDisplay: updated.secondaryPhoneDisplay || '+91 99657 46619',
        whatsappDigits: updated.whatsappDigits,
        email: updated.email,
        instagramHandle: updated.instagramHandle,
        instagramUrl: updated.instagramUrl,
        linkedinUrl: updated.linkedinUrl,
        communityUrl: updated.communityUrl,
        adminUser: updated.adminUser
      }
    });
  } catch (err) {
    console.error('Update settings error:', err);
    return res.status(500).json({ message: 'Failed to update settings.' });
  }
});

router.post('/reset', async (req, res) => {
  try {
    await dataStore.resetDefaults();
    return res.json({ message: 'Database reset to factory defaults.' });
  } catch (err) {
    console.error('Factory reset error:', err);
    return res.status(500).json({ message: 'Failed to reset factory defaults.' });
  }
});

module.exports = router;
