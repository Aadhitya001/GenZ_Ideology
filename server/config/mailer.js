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

  // Single pooled connection avoids dual simultaneous Gmail logins and delivers
  // both user confirmation and studio copy reliably over one warm TLS session.
  cachedTransporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    family: 4,
    pool: true,
    maxConnections: 1,
    maxMessages: 100,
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

function getAppBaseUrl() {
  return (process.env.PUBLIC_APP_URL || 'https://genz-ideology-site.vercel.app').replace(/\/$/, '');
}

/**
 * Crisp executive email layout (Deep Navy Header + White Card + Electric Cyan Accents).
 * High inbox deliverability across Gmail Web, Mobile Gmail, Apple Mail, and Outlook.
 */
function buildEmailShell({
  badgeText = 'Confirmed',
  badgeBg = '#ecfdf5',
  badgeBorder = '#6ee7b7',
  badgeColor = '#047857',
  subtitle = 'Official Confirmation',
  title,
  greetingHtml = '',
  introHtml = '',
  summaryRows = [],
  highlightHtml = '',
  stepsHtml = '',
  ctaPrimary = null,
  settings = null
}) {
  const phoneDisplay = settings?.phoneDisplay || '+91 90435 77343';
  const contactEmail = settings?.email || 'genzideology786@gmail.com';
  const appUrl = getAppBaseUrl();

  const rowsHtml = summaryRows
    .map(
      (row, idx) => `
      <tr style="background-color:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
        <td style="padding:11px 14px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;width:36%;vertical-align:top;">
          ${escapeHtml(row.label)}
        </td>
        <td style="padding:11px 14px;border-bottom:1px solid #e2e8f0;color:${row.accent ? '#0369a1' : '#0f172a'};font-size:14px;font-weight:${row.bold ? 'bold' : 'normal'};vertical-align:top;">
          ${escapeHtml(row.value)}
        </td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2f7;font-family:Georgia,'Times New Roman',Times,serif;color:#1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eef2f7;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #dbe4f0;border-radius:16px;overflow:hidden;">
          <!-- Deep Navy Luxury Header -->
          <tr>
            <td style="padding:24px 28px;background-color:#07122b;border-bottom:3px solid #38e8ff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <div style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#ffffff;">GENZ IDEOLOGY</div>
                    <div style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#38e8ff;margin-top:4px;">
                      ${escapeHtml(subtitle)}
                    </div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:${badgeBg};border:1px solid ${badgeBorder};color:${badgeColor};font-size:11px;font-weight:bold;letter-spacing:0.8px;text-transform:uppercase;">
                      ${escapeHtml(badgeText)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 28px 22px;background-color:#ffffff;">
              <h1 style="margin:0 0 14px;font-size:22px;line-height:1.35;color:#07122b;">${escapeHtml(title)}</h1>
              <div style="font-size:15px;line-height:1.65;color:#334155;">
                ${greetingHtml}
                ${introHtml}
              </div>

              ${
                summaryRows.length
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;border-collapse:collapse;">
                      <tr>
                        <td colspan="2" style="padding:10px 14px;background-color:#f1f5f9;color:#07122b;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;border-bottom:1px solid #cbd5e1;">
                          Confirmation Summary
                        </td>
                      </tr>
                      ${rowsHtml}
                    </table>`
                  : ''
              }

              ${highlightHtml}
              ${stepsHtml}

              ${
                ctaPrimary
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 6px;">
                      <tr>
                        <td align="center">
                          <a href="${escapeHtml(ctaPrimary.href)}" target="_blank" style="display:inline-block;padding:13px 28px;background-color:#07122b;border:2px solid #38e8ff;color:#ffffff;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;text-decoration:none;border-radius:999px;">
                            ${escapeHtml(ctaPrimary.label)}
                          </a>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.7;color:#475569;">
              <div style="color:#07122b;font-weight:bold;margin-bottom:2px;">
                GenZ Ideology &mdash; From Conversation to Creation | From Ideas to Innovation
              </div>
              <div>
                Phone / WhatsApp: <strong style="color:#0f172a;">${escapeHtml(phoneDisplay)}</strong>
                &nbsp;&bull;&nbsp;
                Email: <a href="mailto:${escapeHtml(contactEmail)}" style="color:#0369a1;text-decoration:none;">${escapeHtml(contactEmail)}</a>
              </div>
              <div style="margin-top:2px;color:#64748b;">
                Website: <a href="${escapeHtml(appUrl)}" style="color:#0369a1;text-decoration:none;">${escapeHtml(appUrl)}</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildStepsBlock(steps) {
  const itemsHtml = steps
    .map(
      (st, idx) => `
      <tr>
        <td style="padding:7px 0;vertical-align:top;width:28px;">
          <span style="display:inline-block;width:21px;height:21px;line-height:21px;text-align:center;border-radius:999px;background-color:${idx === 0 ? '#dcfce7' : '#e0f2fe'};border:1px solid ${idx === 0 ? '#34d399' : '#38bdf8'};color:${idx === 0 ? '#047857' : '#0369a1'};font-size:11px;font-weight:bold;">
            ${idx === 0 ? '&#10003;' : idx + 1}
          </span>
        </td>
        <td style="padding:7px 0 7px 8px;vertical-align:top;">
          <div style="font-size:13px;font-weight:bold;color:#0f172a;">${escapeHtml(st.title)}</div>
          <div style="font-size:12px;color:#475569;margin-top:2px;">${escapeHtml(st.desc)}</div>
        </td>
      </tr>`
    )
    .join('');

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;padding:14px 16px;background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">
      <tr>
        <td colspan="2" style="padding-bottom:6px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#0369a1;">
          Next Steps
        </td>
      </tr>
      ${itemsHtml}
    </table>`;
}

async function sendMailSafe({ to, subject, html, text, replyTo }) {
  const cleanTo = String(to || '').trim();
  if (!isValidEmail(cleanTo)) {
    return { sent: false, reason: 'INVALID_RECIPIENT_EMAIL' };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.warn('[MAIL] SMTP not configured; skipping email to:', cleanTo);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  const fromUser = (process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  try {
    const info = await transporter.sendMail({
      from: `"GenZ Ideology" <${fromUser}>`,
      to: cleanTo,
      ...(replyTo && isValidEmail(replyTo) ? { replyTo: String(replyTo).trim() } : {}),
      subject,
      text: text || subject,
      html
    });
    const accepted = Array.isArray(info.accepted) && info.accepted.length > 0;
    console.log('[MAIL] Dispatch:', {
      to: cleanTo,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response
    });
    return {
      sent: accepted,
      messageId: info.messageId,
      response: info.response,
      reason: accepted ? null : 'RECIPIENT_REJECTED'
    };
  } catch (err) {
    console.error(`[MAIL] Failed (${cleanTo}):`, err.message);
    return { sent: false, reason: err.message };
  }
}

function classifySubmission(interest) {
  const lower = String(interest || '').toLowerCase();
  const appUrl = getAppBaseUrl();

  if (lower.startsWith('career application:')) {
    return {
      category: 'Career / Job Application',
      badge: 'Received',
      userTitle: 'Your Career Application Is Confirmed',
      userSubtitle: 'Talent & Mentorship Desk',
      introText:
        'Thank you for applying to collaborate with GenZ Ideology. Our studio leadership team has received your application and will review your profile carefully.',
      steps: [
        { title: 'Application Logged', desc: 'Your details are saved with our Hiring & Mentorship Desk.' },
        { title: 'Profile & Portfolio Review', desc: 'Our team reviews your skills and experience within 24–48 hours.' },
        { title: 'Shortlist & Connect', desc: 'Shortlisted candidates receive an invite via Email or WhatsApp.' }
      ],
      ctaPrimary: { label: 'View Open Roles & Studio', href: `${appUrl}/#careers` }
    };
  }

  if (lower.startsWith('internship:')) {
    return {
      category: 'Internship Application',
      badge: 'Confirmed',
      userTitle: 'Your Internship Application Is Confirmed',
      userSubtitle: 'Mentored Engineering Cohort',
      introText:
        'Your internship application is officially registered with GenZ Ideology. Get ready to build real-world projects with mentor guidance and earn a QR-verified certificate.',
      steps: [
        { title: 'Application Registered', desc: 'Your cohort application is confirmed in our system.' },
        { title: 'Unlock Curriculum Modules', desc: 'Complete enrollment anytime from the Internships section to unlock modules immediately.' },
        { title: 'Mentor Onboarding & Certificate', desc: 'Build hands-on milestones and receive your verified certificate.' }
      ],
      ctaPrimary: { label: 'Open Internships Hub', href: `${appUrl}/#intern-courses` }
    };
  }

  if (lower.startsWith('course:')) {
    return {
      category: 'Course Application',
      badge: 'Confirmed',
      userTitle: 'Your Course Application Is Confirmed',
      userSubtitle: 'Industry Skill-Up Accelerator',
      introText:
        'Thank you for applying to our Industry Skill-Up Course! Your registration request is logged, and you can unlock full guided modules anytime from the Courses section.',
      steps: [
        { title: 'Course Application Logged', desc: 'Your selected track is recorded with our training desk.' },
        { title: 'Instant Portal Access', desc: 'Unlock guided modules directly via the Courses hub whenever ready.' },
        { title: 'Capstone & Certificate', desc: 'Complete your modules to automatically generate your QR-verified certificate.' }
      ],
      ctaPrimary: { label: 'View Course & Unlock', href: `${appUrl}/#intern-courses` }
    };
  }

  if (lower.startsWith('waitlist notify request:')) {
    return {
      category: 'Priority Waitlist',
      badge: 'Waitlisted',
      userTitle: 'You Are Added to the Priority Waitlist',
      userSubtitle: 'Early Seat Alert Confirmation',
      introText:
        'We have registered your email on the priority alert list for the upcoming batch. You will be notified first when seats open.',
      steps: [
        { title: 'Priority Spot Saved', desc: 'You are queued ahead of general registrations.' },
        { title: 'Early Seat Alert', desc: 'We will email you before the next cohort opens.' }
      ],
      ctaPrimary: { label: 'Browse Open Programs', href: `${appUrl}/#intern-courses` }
    };
  }

  return {
    category: 'Free Consultation',
    badge: 'Booked',
    userTitle: 'Your Free Consultation Is Booked',
    userSubtitle: 'Direct Studio Concierge',
    introText:
      'Thank you for booking a free consultation with GenZ Ideology. Our engineering & academic advisory desk has logged your inquiry and will reach out shortly.',
    steps: [
      { title: 'Request Confirmed', desc: 'Your project idea or query is saved with our consultation desk.' },
      { title: 'Requirement Review', desc: 'A senior mentor will review your domain, timeline, and deliverables.' },
      { title: '1-on-1 Session', desc: 'We will connect with you shortly via WhatsApp or phone.' }
    ],
    ctaPrimary: { label: 'Explore Services & Portal', href: `${appUrl}/#services` }
  };
}

async function sendInquiryEmails(inquiry, settings) {
  const meta = classifySubmission(inquiry.interest);
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const userEmail = String(inquiry.email || '').trim();
  const refCode = `GZI-REF-${String(inquiry._id || Date.now()).slice(-6).toUpperCase()}`;

  const userHtml = buildEmailShell({
    badgeText: meta.badge,
    subtitle: meta.userSubtitle,
    title: meta.userTitle,
    greetingHtml: `<p style="margin:0 0 10px;">Hi <strong>${escapeHtml(inquiry.name)}</strong>,</p>`,
    introHtml: `<p style="margin:0;">${escapeHtml(meta.introText)}</p>`,
    summaryRows: [
      { label: 'Reference ID', value: refCode, accent: true, bold: true },
      { label: 'Submission Type', value: meta.category, bold: true },
      { label: 'Selected Track', value: inquiry.interest, accent: true },
      { label: 'Email', value: userEmail },
      { label: 'Phone / WhatsApp', value: inquiry.phone },
      { label: 'Your Note', value: inquiry.message }
    ],
    stepsHtml: buildStepsBlock(meta.steps),
    ctaPrimary: meta.ctaPrimary,
    settings
  });

  const userText = [
    `Hi ${inquiry.name},`,
    '',
    `${meta.userTitle} (${refCode})`,
    meta.introText,
    '',
    `Type: ${meta.category}`,
    `Track / Topic: ${inquiry.interest}`,
    `Phone: ${inquiry.phone}`,
    `Message: ${inquiry.message}`,
    '',
    `GenZ Ideology | +91 90435 77343 | ${adminEmail}`
  ].join('\n');

  const adminHtml = buildEmailShell({
    badgeText: 'New Lead',
    badgeBg: '#e0f2fe',
    badgeBorder: '#7dd3fc',
    badgeColor: '#0369a1',
    subtitle: 'Studio Desk Notification',
    title: `New ${meta.category} from ${inquiry.name}`,
    introHtml: `<p style="margin:0;">A new submission was logged on GenZ Ideology. Reply directly to reach <strong>${escapeHtml(userEmail)}</strong>.</p>`,
    summaryRows: [
      { label: 'Reference', value: refCode, accent: true, bold: true },
      { label: 'Category', value: meta.category, bold: true },
      { label: 'Applicant Name', value: inquiry.name, bold: true },
      { label: 'Applicant Email', value: userEmail, accent: true },
      { label: 'Phone / WhatsApp', value: inquiry.phone },
      { label: 'Selected Track', value: inquiry.interest },
      { label: 'Message', value: inquiry.message }
    ],
    ctaPrimary: { label: 'Open Admin Studio', href: `${getAppBaseUrl()}/admin` },
    settings
  });

  // Always dispatch the user confirmation email FIRST
  const userRes = isValidEmail(userEmail)
    ? await sendMailSafe({
        to: userEmail,
        replyTo: adminEmail,
        subject: `Confirmation: ${meta.category} (${refCode}) — GenZ Ideology`,
        text: userText,
        html: userHtml
      })
    : { sent: false, reason: 'INVALID_USER_EMAIL' };

  const adminRes = await sendMailSafe({
    to: adminEmail,
    replyTo: userEmail,
    subject: `[${meta.category}] ${inquiry.name} — ${inquiry.interest}`,
    text: `New ${meta.category} from ${inquiry.name} (${userEmail}, ${inquiry.phone}) for ${inquiry.interest}: ${inquiry.message}`,
    html: adminHtml
  });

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
  const appUrl = getAppBaseUrl();
  const modulesHtml = (enrollment.modules || [])
    .map(
      (m, i) => `
      <tr>
        <td style="padding:6px 0;color:#0369a1;font-size:13px;font-weight:bold;width:82px;vertical-align:top;">Module ${i + 1}</td>
        <td style="padding:6px 0;color:#0f172a;font-size:13px;">${escapeHtml(m.title)}</td>
      </tr>`
    )
    .join('');

  const studentHtml = buildEmailShell({
    badgeText: 'Unlocked',
    subtitle: 'Payment Receipt & Portal Access',
    title: `Welcome to ${program.title}`,
    greetingHtml: `<p style="margin:0 0 10px;">Dear <strong>${escapeHtml(enrollment.studentName)}</strong>,</p>`,
    introHtml: `<p style="margin:0;">Your payment of <strong style="color:#047857;">₹${escapeHtml(enrollment.amountPaid)}</strong> is confirmed. Your <strong>${escapeHtml(typeLabel)}</strong> is now unlocked inside the Student Learning Portal.</p>`,
    summaryRows: [
      { label: 'Enrollment ID', value: enrollment.enrollmentId, accent: true, bold: true },
      { label: 'Program', value: program.title, bold: true },
      { label: 'Amount Paid', value: `₹${enrollment.amountPaid}` },
      { label: 'Transaction Ref', value: enrollment.transactionId },
      { label: 'Payment Method', value: enrollment.paymentMethod }
    ],
    highlightHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;padding:14px 16px;background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">
        <tr>
          <td colspan="2" style="padding-bottom:6px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#0369a1;">
            Unlocked Curriculum Modules
          </td>
        </tr>
        ${modulesHtml}
      </table>`,
    ctaPrimary: { label: 'Open Student Portal', href: `${appUrl}/#intern-courses` },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: `Paid ₹${enrollment.amountPaid}`,
    subtitle: 'Enrollment & Payment Alert',
    title: `${enrollment.studentName} Enrolled in ${program.title}`,
    summaryRows: [
      { label: 'Enrollment ID', value: enrollment.enrollmentId, accent: true, bold: true },
      { label: 'Student Name', value: enrollment.studentName, bold: true },
      { label: 'Student Email', value: enrollment.studentEmail, accent: true },
      { label: 'Phone', value: enrollment.studentPhone },
      { label: 'Amount Paid', value: `₹${enrollment.amountPaid}` },
      { label: 'Txn Ref', value: enrollment.transactionId }
    ],
    ctaPrimary: { label: 'Open Admin Studio', href: `${appUrl}/admin` },
    settings
  });

  const studentRes = await sendMailSafe({
    to: enrollment.studentEmail,
    replyTo: adminEmail,
    subject: `Unlocked: ${program.title} (${enrollment.enrollmentId}) — GenZ Ideology`,
    text: `Dear ${enrollment.studentName}, your ${typeLabel} "${program.title}" (${enrollment.enrollmentId}) is unlocked. Txn: ${enrollment.transactionId}.`,
    html: studentHtml
  });

  const adminRes = await sendMailSafe({
    to: adminEmail,
    replyTo: enrollment.studentEmail,
    subject: `[Payment ₹${enrollment.amountPaid}] ${enrollment.studentName} enrolled in ${program.title}`,
    text: `${enrollment.studentName} (${enrollment.studentEmail}, ${enrollment.studentPhone}) paid INR ${enrollment.amountPaid} for ${program.title}.`,
    html: adminHtml
  });

  return {
    studentSent: studentRes.sent,
    adminSent: adminRes.sent,
    studentReason: studentRes.reason || null,
    adminReason: adminRes.reason || null
  };
}

async function sendCertificateIssuedEmails(certificate, enrollment, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = getAppBaseUrl();
  const verifyLink = `${appUrl}/#verify=${encodeURIComponent(certificate.certId)}`;

  const studentHtml = buildEmailShell({
    badgeText: 'Certified',
    subtitle: 'Official Credential Issued',
    title: 'Congratulations! Your Official Certificate Is Ready',
    greetingHtml: `<p style="margin:0 0 10px;">Dear <strong>${escapeHtml(certificate.studentName)}</strong>,</p>`,
    introHtml: `<p style="margin:0;">Upon completing all modules for <strong>${escapeHtml(certificate.domain)}</strong>, your official QR-verified GenZ Ideology certificate has been issued.</p>`,
    summaryRows: [
      { label: 'Certificate ID', value: certificate.certId, accent: true, bold: true },
      { label: 'Category', value: certificate.category },
      { label: 'Domain / Track', value: certificate.domain, bold: true },
      { label: 'Grade Awarded', value: certificate.grade, accent: true },
      { label: 'Issue Date', value: certificate.issueDate }
    ],
    ctaPrimary: { label: 'View & Download Certificate', href: verifyLink },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: 'Cert Issued',
    badgeBg: '#e0f2fe',
    badgeBorder: '#7dd3fc',
    badgeColor: '#0369a1',
    subtitle: 'Credential Registry Update',
    title: `Certificate ${certificate.certId} Auto-Issued`,
    summaryRows: [
      { label: 'Certificate ID', value: certificate.certId, accent: true, bold: true },
      { label: 'Recipient', value: certificate.studentName, bold: true },
      { label: 'Domain', value: certificate.domain },
      { label: 'Grade', value: certificate.grade }
    ],
    ctaPrimary: { label: 'View Certificate', href: verifyLink },
    settings
  });

  const sRes =
    enrollment?.studentEmail && isValidEmail(enrollment.studentEmail)
      ? await sendMailSafe({
          to: enrollment.studentEmail,
          replyTo: adminEmail,
          subject: `Official Certificate Issued: ${certificate.certId} — GenZ Ideology`,
          text: `Congratulations ${certificate.studentName}! Your official certificate ${certificate.certId} is ready: ${verifyLink}`,
          html: studentHtml
        })
      : { sent: false, reason: 'NO_STUDENT_EMAIL' };

  const aRes = await sendMailSafe({
    to: adminEmail,
    subject: `[Certificate Auto-Issued] ${certificate.certId} — ${certificate.studentName}`,
    text: `Issued ${certificate.certId} to ${certificate.studentName} for ${certificate.domain}.`,
    html: adminHtml
  });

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
      from: `"GenZ Ideology" <${user}>`,
      to: target,
      replyTo: user,
      subject: `GenZ Ideology Email Test — ${new Date().toLocaleTimeString()}`,
      text: `SMTP delivery is active from ${user} to ${target}.`,
      html: buildEmailShell({
        badgeText: 'Active',
        subtitle: 'Live Email Diagnostic',
        title: 'Your Confirmation Email System Is Live',
        introHtml: `<p style="margin:0;">This test confirms <strong>${escapeHtml(user)}</strong> delivered this confirmation template cleanly to <strong>${escapeHtml(target)}</strong>.</p>`,
        summaryRows: [
          { label: 'Sender (SMTP)', value: user },
          { label: 'Recipient', value: target, accent: true, bold: true },
          { label: 'Status', value: 'Verified & Active', bold: true }
        ],
        ctaPrimary: { label: 'Open GenZ Ideology Portal', href: getAppBaseUrl() }
      })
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
