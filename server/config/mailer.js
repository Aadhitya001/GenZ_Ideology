const nodemailer = require('nodemailer');

let cachedTransporter = null;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  if (!user || !pass) return null;

  cachedTransporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    family: 4,
    pool: !process.env.VERCEL,
    maxConnections: 3,
    maxMessages: 50,
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user, pass }
  });
  return cachedTransporter;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildEmailShell(title, subtitle, bodyHtml) {
  return `
    <div style="margin:0;padding:24px;background:#030616;font-family:'Times New Roman',Times,Georgia,serif;color:#e2e8f0;">
      <div style="max-width:620px;margin:0 auto;background:#07112b;border:1px solid #38e8ff;border-radius:16px;overflow:hidden;">
        <div style="padding:24px 28px;border-bottom:1px solid rgba(56,232,255,0.25);background:#04081a;">
          <div style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#ffffff;">GENZ IDEOLOGY</div>
          <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#38e8ff;margin-top:4px;">${escapeHtml(subtitle)}</div>
        </div>
        <div style="padding:28px;">
          <h2 style="margin:0 0 14px;font-size:22px;color:#ffffff;">${escapeHtml(title)}</h2>
          ${bodyHtml}
        </div>
        <div style="padding:16px 28px;background:#030616;border-top:1px solid rgba(255,255,255,0.08);font-size:12px;color:#94a3b8;">
          GenZ Ideology &bull; From Conversation to Creation | From Ideas to Innovation<br/>
          WhatsApp: +91 90435 77343 &bull; Email: genzideology786@gmail.com
        </div>
      </div>
    </div>
  `;
}

async function sendMailSafe({ to, subject, html, text, replyTo }) {
  const cleanTo = String(to || '').trim();
  if (!isValidEmail(cleanTo)) {
    return { sent: false, reason: 'INVALID_RECIPIENT_EMAIL' };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.warn('SMTP not configured; skipping email to:', cleanTo);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  const fromUser = (process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  try {
    const info = await transporter.sendMail({
      from: `"GenZ Ideology Studio" <${fromUser}>`,
      to: cleanTo,
      ...(replyTo && isValidEmail(replyTo) ? { replyTo: String(replyTo).trim() } : {}),
      subject,
      text: text || subject,
      html
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(`Email send failed (${cleanTo}):`, err.message);
    return { sent: false, reason: err.message };
  }
}

function classifySubmission(interest) {
  const lower = String(interest || '').toLowerCase();
  if (lower.startsWith('career application:')) {
    return {
      category: 'Job / Career Application',
      userTitle: 'We Received Your Career Application',
      userSubtitle: 'Talent & Mentorship Desk Confirmation',
      nextSteps:
        'Our hiring team is reviewing your application and background. Shortlisted candidates will be contacted via email or WhatsApp for a brief technical interaction.'
    };
  }
  if (lower.startsWith('internship:')) {
    return {
      category: 'Internship Application',
      userTitle: 'Internship Application Confirmed',
      userSubtitle: 'Mentored Track & Cohort Registration',
      nextSteps:
        'Your internship application is logged with our engineering mentors. You can unlock all curriculum modules immediately from the Internships hub or wait for our onboarding coordinator to connect with you.'
    };
  }
  if (lower.startsWith('course:')) {
    return {
      category: 'Course Application',
      userTitle: 'Course Application Confirmed',
      userSubtitle: 'Industry Skill-Up Enrollment Confirmation',
      nextSteps:
        'Your course application has been received! To begin right away with guided modules and QR-verified certification, complete enrollment in the Courses hub or reply to this email for assistance.'
    };
  }
  if (lower.startsWith('waitlist notify request:')) {
    return {
      category: 'Batch Waitlist Request',
      userTitle: 'Waitlist Registration Confirmed',
      userSubtitle: 'Priority Batch Alert Confirmation',
      nextSteps:
        'You are added to the priority waitlist! You will receive an early-access alert as soon as seats open for the next cohort.'
    };
  }
  return {
    category: 'Consultation Request',
    userTitle: 'Free Consultation Booking Confirmed',
    userSubtitle: 'Direct Studio Concierge Confirmation',
    nextSteps:
      'Our engineering & academic advisory desk has logged your request and will reach out shortly via WhatsApp or phone to discuss your timeline and requirements.'
  };
}

async function sendInquiryEmails(inquiry, settings) {
  const meta = classifySubmission(inquiry.interest);
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const userEmail = String(inquiry.email || '').trim();

  const adminHtml = buildEmailShell(
    `New ${meta.category}`,
    'Studio Desk Notification',
    `
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">A new submission was received on the GenZ Ideology portal:</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Type</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#38e8ff;font-weight:bold;">${escapeHtml(meta.category)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Applicant Name</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(inquiry.name)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Phone / WhatsApp</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(inquiry.phone)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Email</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(userEmail)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Selected Track</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(inquiry.interest)}</td></tr>
      </table>
      <div style="padding:14px;background:#04081a;border:1px solid rgba(56,232,255,0.25);border-radius:10px;color:#e2e8f0;font-size:14px;">
        <strong style="color:#38e8ff;">Message:</strong><br/>${escapeHtml(inquiry.message)}
      </div>
    `
  );

  const userHtml = buildEmailShell(
    meta.userTitle,
    meta.userSubtitle,
    `
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">Dear <strong style="color:#ffffff;">${escapeHtml(inquiry.name)}</strong>,</p>
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">
        Thank you for submitting your <strong style="color:#38e8ff;">${escapeHtml(meta.category)}</strong> with <strong>GenZ Ideology</strong> regarding <strong style="color:#ffffff;">${escapeHtml(inquiry.interest)}</strong>.
      </p>
      <p style="font-size:14px;line-height:1.6;color:#cbd5e1;">${escapeHtml(meta.nextSteps)}</p>
      <div style="margin:18px 0;padding:14px;background:#04081a;border:1px solid rgba(56,232,255,0.3);border-radius:10px;font-size:14px;color:#cbd5e1;">
        <strong style="color:#38e8ff;">Submission Summary:</strong><br/>
        Category: ${escapeHtml(meta.category)}<br/>
        Track: ${escapeHtml(inquiry.interest)}<br/>
        Phone / WhatsApp: ${escapeHtml(inquiry.phone)}<br/>
        Note: ${escapeHtml(inquiry.message)}
      </div>
    `
  );

  const userText = [
    `Dear ${inquiry.name},`,
    '',
    `Thank you for submitting your ${meta.category} at GenZ Ideology (${inquiry.interest}).`,
    meta.nextSteps,
    '',
    `Phone: ${inquiry.phone}`,
    `Message: ${inquiry.message}`,
    '',
    'GenZ Ideology Studio | +91 90435 77343 | genzideology786@gmail.com'
  ].join('\n');

  const [userRes, adminRes] = await Promise.all([
    isValidEmail(userEmail)
      ? sendMailSafe({
          to: userEmail,
          replyTo: adminEmail,
          subject: `Confirmation: Your ${meta.category} at GenZ Ideology`,
          text: userText,
          html: userHtml
        })
      : Promise.resolve({ sent: false, reason: 'INVALID_USER_EMAIL' }),
    sendMailSafe({
      to: adminEmail,
      replyTo: userEmail,
      subject: `[GenZ Ideology] New ${meta.category} — ${inquiry.name}`,
      text: `New ${meta.category} from ${inquiry.name} (${userEmail}, ${inquiry.phone}) for ${inquiry.interest}: ${inquiry.message}`,
      html: adminHtml
    })
  ]);

  return {
    adminSent: adminRes.sent,
    userSent: userRes.sent,
    adminReason: adminRes.reason || null,
    userReason: userRes.reason || null
  };
}

async function sendEnrollmentUnlockEmails(enrollment, program, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const typeLabel = program.type === 'internship' ? 'Internship' : 'Course';
  const modulesHtml = (enrollment.modules || [])
    .map((m, i) => `<li style="margin:6px 0;color:#e2e8f0;">Module ${i + 1}: ${escapeHtml(m.title)}</li>`)
    .join('');

  const studentHtml = buildEmailShell(
    `${typeLabel} Unlocked & Payment Confirmed`,
    'Enrollment & Payment Receipt',
    `
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">Dear <strong style="color:#ffffff;">${escapeHtml(enrollment.studentName)}</strong>,</p>
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">
        Your payment of <strong style="color:#34d399;">₹${escapeHtml(enrollment.amountPaid)}</strong> has been verified. Your <strong style="color:#38e8ff;">${escapeHtml(program.title)}</strong> (${typeLabel}) is now <strong>UNLOCKED</strong>!
      </p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Enrollment ID</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#38e8ff;font-weight:bold;">${escapeHtml(enrollment.enrollmentId)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Transaction Ref</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(enrollment.transactionId)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Payment Method</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(enrollment.paymentMethod)}</td></tr>
      </table>
      <div style="padding:14px;background:#04081a;border:1px solid rgba(56,232,255,0.25);border-radius:10px;">
        <div style="font-size:13px;font-weight:bold;color:#38e8ff;margin-bottom:6px;">Unlocked Curriculum Modules:</div>
        <ul style="margin:0;padding-left:18px;font-size:14px;">${modulesHtml}</ul>
      </div>
      <p style="font-size:14px;color:#cbd5e1;margin-top:16px;">
        Complete all modules inside the <strong>Student Learning Portal</strong> using your email or Enrollment ID (<strong>${escapeHtml(enrollment.enrollmentId)}</strong>) to automatically generate your official QR-verified certificate!
      </p>
    `
  );

  const adminHtml = buildEmailShell(
    `New Paid ${typeLabel} Enrollment`,
    'Payment & Access Notification',
    `
      <p style="font-size:15px;color:#cbd5e1;">
        <strong style="color:#ffffff;">${escapeHtml(enrollment.studentName)}</strong> (${escapeHtml(enrollment.studentEmail)}, ${escapeHtml(enrollment.studentPhone)}) paid <strong style="color:#34d399;">₹${escapeHtml(enrollment.amountPaid)}</strong> for <strong style="color:#38e8ff;">${escapeHtml(program.title)}</strong>.
      </p>
      <p style="font-size:14px;color:#94a3b8;">Enrollment ID: ${escapeHtml(enrollment.enrollmentId)} &bull; Txn: ${escapeHtml(enrollment.transactionId)}</p>
    `
  );

  const [studentRes, adminRes] = await Promise.all([
    sendMailSafe({
      to: enrollment.studentEmail,
      replyTo: adminEmail,
      subject: `Unlocked: ${program.title} (${enrollment.enrollmentId}) — GenZ Ideology`,
      text: `Dear ${enrollment.studentName}, your ${typeLabel} "${program.title}" (${enrollment.enrollmentId}) is unlocked. Txn: ${enrollment.transactionId}.`,
      html: studentHtml
    }),
    sendMailSafe({
      to: adminEmail,
      replyTo: enrollment.studentEmail,
      subject: `[Payment ₹${enrollment.amountPaid}] ${enrollment.studentName} enrolled in ${program.title}`,
      text: `${enrollment.studentName} (${enrollment.studentEmail}, ${enrollment.studentPhone}) paid INR ${enrollment.amountPaid} for ${program.title}.`,
      html: adminHtml
    })
  ]);

  return {
    studentSent: studentRes.sent,
    adminSent: adminRes.sent,
    studentReason: studentRes.reason || null,
    adminReason: adminRes.reason || null
  };
}

async function sendCertificateIssuedEmails(certificate, enrollment, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = (process.env.PUBLIC_APP_URL || 'http://localhost:5173').replace(/\/$/, '');
  const verifyLink = `${appUrl}/#verify=${encodeURIComponent(certificate.certId)}`;

  const studentHtml = buildEmailShell(
    'Congratulations! Your Official Certificate is Ready',
    'Credential Auto-Generated',
    `
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">Dear <strong style="color:#ffffff;">${escapeHtml(certificate.studentName)}</strong>,</p>
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">
        Upon completing all required modules for <strong style="color:#38e8ff;">${escapeHtml(certificate.domain)}</strong>, your official GenZ Ideology certificate has been automatically issued and registered.
      </p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Certificate ID</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#38e8ff;font-weight:bold;">${escapeHtml(certificate.certId)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Category</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(certificate.category)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Grade</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#34d399;font-weight:bold;">${escapeHtml(certificate.grade)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Issue Date</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(certificate.issueDate)}</td></tr>
      </table>
      <div style="text-align:center;margin:22px 0;">
        <a href="${verifyLink}" style="display:inline-block;padding:12px 26px;background:#38e8ff;color:#02040a;font-weight:bold;text-decoration:none;border-radius:999px;">
          View &amp; Download Official Certificate
        </a>
      </div>
      <p style="font-size:12px;color:#94a3b8;">Direct Verification Link: <a href="${verifyLink}" style="color:#38e8ff;">${verifyLink}</a></p>
    `
  );

  const [sRes, aRes] = await Promise.all([
    enrollment?.studentEmail && isValidEmail(enrollment.studentEmail)
      ? sendMailSafe({
          to: enrollment.studentEmail,
          replyTo: adminEmail,
          subject: `Official Certificate Issued: ${certificate.certId} — GenZ Ideology`,
          text: `Congratulations ${certificate.studentName}! Your official certificate ${certificate.certId} is ready: ${verifyLink}`,
          html: studentHtml
        })
      : Promise.resolve({ sent: false, reason: 'NO_STUDENT_EMAIL' }),
    sendMailSafe({
      to: adminEmail,
      subject: `[Certificate Auto-Issued] ${certificate.certId} — ${certificate.studentName}`,
      text: `Issued ${certificate.certId} to ${certificate.studentName} for ${certificate.domain}.`,
      html: buildEmailShell(
        'Certificate Auto-Generated on Program Completion',
        'Credential Registry Update',
        `<p style="font-size:15px;color:#cbd5e1;">Issued <strong>${escapeHtml(certificate.certId)}</strong> to <strong>${escapeHtml(certificate.studentName)}</strong> for <strong>${escapeHtml(certificate.domain)}</strong>.</p>`
      )
    })
  ]);

  return {
    studentSent: sRes.sent,
    adminSent: aRes.sent,
    studentReason: sRes.reason || null,
    adminReason: aRes.reason || null
  };
}

async function sendTestEmail(toEmail) {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  const target = String(toEmail || user || '').trim();

  if (!user || !pass) {
    return {
      ok: false,
      configured: false,
      smtpUser: user || null,
      error: 'SMTP_USER or SMTP_PASS environment variable is missing on this server.'
    };
  }
  if (!isValidEmail(target)) {
    return { ok: false, configured: true, smtpUser: user, error: 'Enter a valid recipient email address.' };
  }

  const transporter = getTransporter();
  try {
    await transporter.verify();
    const info = await transporter.sendMail({
      from: `"GenZ Ideology Studio" <${user}>`,
      to: target,
      replyTo: user,
      subject: `GenZ Ideology SMTP Test — ${new Date().toLocaleTimeString()}`,
      text: `SMTP delivery is active from ${user} to ${target}.`,
      html: buildEmailShell(
        'SMTP Delivery Test Successful',
        'Live Email Diagnostic',
        `<p style="font-size:15px;color:#cbd5e1;">This diagnostic confirms <strong style="color:#38e8ff;">${escapeHtml(user)}</strong> can deliver emails to <strong style="color:#ffffff;">${escapeHtml(target)}</strong>.</p>`
      )
    });
    return {
      ok: true,
      configured: true,
      smtpUser: user,
      to: target,
      messageId: info.messageId,
      response: info.response,
      sameAsSender: target.toLowerCase() === user.toLowerCase()
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      smtpUser: user,
      to: target,
      error: err.message
    };
  }
}

module.exports = {
  sendInquiryEmails,
  sendEnrollmentUnlockEmails,
  sendCertificateIssuedEmails,
  sendTestEmail
};
