const nodemailer = require('nodemailer');

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  if (!user || !pass) return null;

  cachedTransporter = nodemailer.createTransport({
    service: 'gmail',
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

async function sendMailSafe({ to, subject, html }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn('SMTP not configured; skipping email to:', to);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }
  const fromUser = (process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  try {
    const info = await transporter.sendMail({
      from: `"GenZ Ideology Studio" <${fromUser}>`,
      to,
      subject,
      html
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email send failed:', err.message);
    return { sent: false, reason: err.message };
  }
}

function classifySubmission(interest) {
  const lower = String(interest || '').toLowerCase();
  if (lower.startsWith('career application:')) return 'Job / Career Application';
  if (lower.startsWith('internship:')) return 'Internship Application';
  if (lower.startsWith('course:')) return 'Course Application';
  return 'Consultation Request';
}

async function sendInquiryEmails(inquiry, settings) {
  const category = classifySubmission(inquiry.interest);
  const adminEmail = settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com';
  const results = { adminSent: false, userSent: false };

  const adminHtml = buildEmailShell(
    `New ${category}`,
    'Studio Desk Notification',
    `
      <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">A new submission was received on the GenZ Ideology portal:</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Type</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#38e8ff;font-weight:bold;">${escapeHtml(category)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Applicant Name</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(inquiry.name)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Phone / WhatsApp</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(inquiry.phone)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Email</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(inquiry.email)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#94a3b8;">Selected Track</td><td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.1);color:#ffffff;">${escapeHtml(inquiry.interest)}</td></tr>
      </table>
      <div style="padding:14px;background:#04081a;border:1px solid rgba(56,232,255,0.25);border-radius:10px;color:#e2e8f0;font-size:14px;">
        <strong style="color:#38e8ff;">Message:</strong><br/>${escapeHtml(inquiry.message)}
      </div>
    `
  );

  const adminRes = await sendMailSafe({
    to: adminEmail,
    subject: `[GenZ Ideology] New ${category} — ${inquiry.name}`,
    html: adminHtml
  });
  results.adminSent = adminRes.sent;

  if (inquiry.email && inquiry.email.includes('@')) {
    const userHtml = buildEmailShell(
      `We Received Your ${category}`,
      'Application & Consultation Confirmation',
      `
        <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">Dear <strong style="color:#ffffff;">${escapeHtml(inquiry.name)}</strong>,</p>
        <p style="font-size:15px;line-height:1.6;color:#cbd5e1;">
          Thank you for connecting with <strong>GenZ Ideology</strong> regarding <strong style="color:#38e8ff;">${escapeHtml(inquiry.interest)}</strong>.
          Our engineering &amp; mentorship desk has logged your request and will reach out to you shortly on <strong>${escapeHtml(inquiry.phone)}</strong>.
        </p>
        <div style="margin:18px 0;padding:14px;background:#04081a;border:1px solid rgba(56,232,255,0.3);border-radius:10px;font-size:14px;color:#cbd5e1;">
          <strong style="color:#38e8ff;">Summary Submitted:</strong><br/>
          Track: ${escapeHtml(inquiry.interest)}<br/>
          Note: ${escapeHtml(inquiry.message)}
        </div>
      `
    );

    const userRes = await sendMailSafe({
      to: inquiry.email,
      subject: `Confirmation: Your ${category} at GenZ Ideology`,
      html: userHtml
    });
    results.userSent = userRes.sent;
  }

  return results;
}

async function sendEnrollmentUnlockEmails(enrollment, program, settings) {
  const adminEmail = settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com';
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
      subject: `Unlocked: ${program.title} (${enrollment.enrollmentId}) — GenZ Ideology`,
      html: studentHtml
    }),
    sendMailSafe({
      to: adminEmail,
      subject: `[Payment ₹${enrollment.amountPaid}] ${enrollment.studentName} enrolled in ${program.title}`,
      html: adminHtml
    })
  ]);

  return { studentSent: studentRes.sent, adminSent: adminRes.sent };
}

async function sendCertificateIssuedEmails(certificate, enrollment, settings) {
  const adminEmail = settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com';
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

  const results = { studentSent: false, adminSent: false };
  if (enrollment?.studentEmail && enrollment.studentEmail.includes('@')) {
    const sRes = await sendMailSafe({
      to: enrollment.studentEmail,
      subject: `Official Certificate Issued: ${certificate.certId} — GenZ Ideology`,
      html: studentHtml
    });
    results.studentSent = sRes.sent;
  }

  const aRes = await sendMailSafe({
    to: adminEmail,
    subject: `[Certificate Auto-Issued] ${certificate.certId} — ${certificate.studentName}`,
    html: buildEmailShell(
      'Certificate Auto-Generated on Program Completion',
      'Credential Registry Update',
      `<p style="font-size:15px;color:#cbd5e1;">Issued <strong>${escapeHtml(certificate.certId)}</strong> to <strong>${escapeHtml(certificate.studentName)}</strong> for <strong>${escapeHtml(certificate.domain)}</strong>.</p>`
    )
  });
  results.adminSent = aRes.sent;
  return results;
}

module.exports = {
  sendInquiryEmails,
  sendEnrollmentUnlockEmails,
  sendCertificateIssuedEmails
};
