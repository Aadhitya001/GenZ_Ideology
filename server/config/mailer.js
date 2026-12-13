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

  // Single pooled connection avoids dual simultaneous Gmail logins and sends
  // multiple recipients over one warm TLS session quickly and reliably.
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
 * Table-based luxury email layout tested for Gmail Web, Android/iOS, Apple Mail, and Outlook.
 */
function buildEmailShell({
  badgeText = 'CONFIRMED',
  badgeBg = '#062c3b',
  badgeBorder = '#38e8ff',
  badgeColor = '#38e8ff',
  subtitle = 'Official Confirmation',
  title,
  greetingHtml = '',
  introHtml = '',
  summaryRows = [],
  highlightHtml = '',
  stepsHtml = '',
  ctaPrimary = null,
  ctaSecondary = null,
  settings = null
}) {
  const phoneDisplay = settings?.phoneDisplay || '+91 90435 77343';
  const waDigits = settings?.whatsappDigits || '919043577343';
  const contactEmail = settings?.email || 'genzideology786@gmail.com';
  const igHandle = settings?.instagramHandle || '@genz_ideology_';
  const igUrl = settings?.instagramUrl || 'https://www.instagram.com/genz_ideology_/';
  const appUrl = getAppBaseUrl();

  const rowsHtml = summaryRows
    .map(
      (row, idx) => `
      <tr style="background-color:${idx % 2 === 0 ? '#061028' : '#081534'};">
        <td style="padding:11px 14px;border-bottom:1px solid #13254b;color:#94a3b8;font-size:13px;width:36%;vertical-align:top;">
          ${escapeHtml(row.label)}
        </td>
        <td style="padding:11px 14px;border-bottom:1px solid #13254b;color:${row.accent ? '#38e8ff' : '#ffffff'};font-size:14px;font-weight:${row.bold ? 'bold' : 'normal'};vertical-align:top;">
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
<body style="margin:0;padding:0;background-color:#02040b;font-family:'Times New Roman',Times,Georgia,serif;color:#e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#02040b;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background-color:#060e24;border:1px solid #1d4e89;border-radius:18px;overflow:hidden;">
          <!-- Top Aurora Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#0072ff,#38e8ff,#0072ff);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Luxury Header -->
          <tr>
            <td style="padding:26px 28px 22px;background-color:#04091a;border-bottom:1px solid #163060;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <div style="font-size:24px;font-weight:bold;letter-spacing:2.5px;color:#ffffff;">GENZ IDEOLOGY</div>
                    <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#38e8ff;margin-top:4px;">
                      ${escapeHtml(subtitle)}
                    </div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:6px 13px;border-radius:999px;background-color:${badgeBg};border:1px solid ${badgeBorder};color:${badgeColor};font-size:11px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;">
                      ${escapeHtml(badgeText)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 28px 24px;">
              <h1 style="margin:0 0 14px;font-size:24px;line-height:1.3;color:#ffffff;">${escapeHtml(title)}</h1>
              ${greetingHtml}
              ${introHtml}

              ${
                summaryRows.length
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;border:1px solid #163262;border-radius:12px;overflow:hidden;border-collapse:collapse;">
                      <tr>
                        <td colspan="2" style="padding:10px 14px;background-color:#0a1c42;color:#38e8ff;font-size:11px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;border-bottom:1px solid #163262;">
                          Submitted Details
                        </td>
                      </tr>
                      ${rowsHtml}
                    </table>`
                  : ''
              }

              ${highlightHtml}
              ${stepsHtml}

              ${
                ctaPrimary || ctaSecondary
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 8px;">
                      <tr>
                        <td align="center">
                          ${
                            ctaPrimary
                              ? `<a href="${escapeHtml(ctaPrimary.href)}" target="_blank" style="display:inline-block;padding:13px 26px;background-color:#38e8ff;color:#020614;font-size:13px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;text-decoration:none;border-radius:999px;margin:4px 6px;">
                                  ${escapeHtml(ctaPrimary.label)}
                                </a>`
                              : ''
                          }
                          ${
                            ctaSecondary
                              ? `<a href="${escapeHtml(ctaSecondary.href)}" target="_blank" style="display:inline-block;padding:12px 22px;background-color:#0b1938;border:1px solid #38e8ff;color:#e2e8f0;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;text-decoration:none;border-radius:999px;margin:4px 6px;">
                                  ${escapeHtml(ctaSecondary.label)}
                                </a>`
                              : ''
                          }
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 28px;background-color:#030714;border-top:1px solid #13254b;font-size:12px;line-height:1.7;color:#94a3b8;">
              <div style="color:#ffffff;font-weight:bold;letter-spacing:1px;margin-bottom:4px;">
                GenZ Ideology &bull; From Conversation to Creation | From Ideas to Innovation
              </div>
              <div>
                WhatsApp / Call: <a href="https://wa.me/${escapeHtml(waDigits)}" style="color:#38e8ff;text-decoration:none;">${escapeHtml(phoneDisplay)}</a>
                &nbsp;&bull;&nbsp;
                Email: <a href="mailto:${escapeHtml(contactEmail)}" style="color:#38e8ff;text-decoration:none;">${escapeHtml(contactEmail)}</a>
              </div>
              <div style="margin-top:4px;">
                Instagram: <a href="${escapeHtml(igUrl)}" style="color:#cbd5e1;text-decoration:none;">${escapeHtml(igHandle)}</a>
                &nbsp;&bull;&nbsp;
                Portal: <a href="${escapeHtml(appUrl)}" style="color:#cbd5e1;text-decoration:none;">${escapeHtml(appUrl)}</a>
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
        <td style="padding:8px 0;vertical-align:top;width:30px;">
          <span style="display:inline-block;width:22px;height:22px;line-height:22px;text-align:center;border-radius:999px;background-color:${idx === 0 ? '#064e3b' : '#0b224b'};border:1px solid ${idx === 0 ? '#34d399' : '#38e8ff'};color:${idx === 0 ? '#34d399' : '#38e8ff'};font-size:11px;font-weight:bold;">
            ${idx === 0 ? '&#10003;' : idx + 1}
          </span>
        </td>
        <td style="padding:8px 0 8px 8px;vertical-align:top;">
          <div style="font-size:13px;font-weight:bold;color:#ffffff;">${escapeHtml(st.title)}</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${escapeHtml(st.desc)}</div>
        </td>
      </tr>`
    )
    .join('');

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;padding:14px 16px;background-color:#040b1d;border:1px solid #163262;border-radius:12px;">
      <tr>
        <td colspan="2" style="padding-bottom:8px;font-size:11px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#38e8ff;">
          What Happens Next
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
    return { sent: true, messageId: info.messageId, response: info.response };
  } catch (err) {
    console.error(`Email send failed (${cleanTo}):`, err.message);
    return { sent: false, reason: err.message };
  }
}

function classifySubmission(interest, settings) {
  const lower = String(interest || '').toLowerCase();
  const appUrl = getAppBaseUrl();
  const waDigits = settings?.whatsappDigits || '919043577343';

  if (lower.startsWith('career application:')) {
    return {
      category: 'Career / Job Application',
      badge: 'APPLICATION LOGGED',
      userTitle: 'Your Career Application Is Received!',
      userSubtitle: 'Talent & Mentorship Desk',
      introText:
        'Thank you for applying to collaborate with GenZ Ideology. Our studio leadership team has received your application and will review your profile carefully.',
      steps: [
        { title: 'Application Logged', desc: 'Your details are saved with our Hiring & Mentorship Desk.' },
        { title: 'Profile & Portfolio Screening', desc: 'Our team reviews your skills and project background within 24–48 hours.' },
        { title: 'Shortlist & Discussion Call', desc: 'Selected applicants receive an invite via WhatsApp or Email.' }
      ],
      ctaPrimary: {
        label: 'Connect on WhatsApp',
        href: `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello GenZ Ideology, following up on my ${interest}.`)}`
      },
      ctaSecondary: { label: 'Explore Open Roles', href: `${appUrl}/#careers` }
    };
  }

  if (lower.startsWith('internship:')) {
    return {
      category: 'Internship Application',
      badge: 'INTERNSHIP CONFIRMED',
      userTitle: 'Your Internship Application Is Confirmed!',
      userSubtitle: 'Mentored Engineering Cohort',
      introText:
        'Awesome choice! Your internship application has been successfully registered with GenZ Ideology. Get ready to build real-world projects with mentor guidance and earn a QR-verified certificate.',
      steps: [
        { title: 'Application Registered', desc: 'Your seat interest is confirmed in our cohort queue.' },
        { title: 'Unlock Curriculum Modules', desc: 'Complete enrollment in the Internships hub anytime to unlock all modules right away.' },
        { title: 'Mentor Onboarding & Certification', desc: 'Build hands-on deliverables and receive your verified certificate upon completion.' }
      ],
      ctaPrimary: { label: 'Unlock & Start Modules →', href: `${appUrl}/#intern-courses` },
      ctaSecondary: {
        label: 'Ask Mentor on WhatsApp',
        href: `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi GenZ Ideology, I applied for ${interest} and would like onboarding details.`)}`
      }
    };
  }

  if (lower.startsWith('course:')) {
    return {
      category: 'Course Application',
      badge: 'COURSE CONFIRMED',
      userTitle: 'Your Course Application Is Confirmed!',
      userSubtitle: 'Industry Skill-Up Accelerator',
      introText:
        'Thank you for applying to our Industry Skill-Up Course! Your registration request is logged, and you can unlock full guided modules immediately or chat with our mentor desk.',
      steps: [
        { title: 'Application Received', desc: 'Your selected course track is recorded in our system.' },
        { title: 'Instant Portal Access Available', desc: 'Unlock guided modules directly via the Courses section whenever you are ready.' },
        { title: 'Project & Verified Certificate', desc: 'Finish your modules to auto-generate your QR-verified credential.' }
      ],
      ctaPrimary: { label: 'View Course & Unlock →', href: `${appUrl}/#intern-courses` },
      ctaSecondary: {
        label: 'Chat on WhatsApp',
        href: `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi GenZ Ideology, I applied for ${interest}.`)}`
      }
    };
  }

  if (lower.startsWith('waitlist notify request:')) {
    return {
      category: 'Priority Waitlist',
      badge: 'WAITLIST JOINED',
      userTitle: 'You Are on the Priority Batch Waitlist!',
      userSubtitle: 'Early Seat Alert Confirmation',
      introText:
        'We have added your email to the priority notification list for this upcoming cohort. You will be notified first when new seats open.',
      steps: [
        { title: 'Priority Spot Saved', desc: 'You are logged ahead of general registrations.' },
        { title: 'Early Seat Alert', desc: 'We will notify you by Email & WhatsApp before the next batch opens.' },
        { title: 'Book a Free Strategy Call', desc: 'Need help preparing now? Message us anytime on WhatsApp.' }
      ],
      ctaPrimary: { label: 'Browse Open Batches →', href: `${appUrl}/#intern-courses` },
      ctaSecondary: { label: 'Message on WhatsApp', href: `https://wa.me/${waDigits}` }
    };
  }

  return {
    category: 'Free Consultation',
    badge: 'BOOKING CONFIRMED',
    userTitle: 'Your Free Consultation Is Booked!',
    userSubtitle: 'Direct Studio Concierge',
    introText:
      'Thank you for reaching out to GenZ Ideology! Our engineering & academic consultation desk has received your request and will connect with you shortly.',
    steps: [
      { title: 'Consultation Request Saved', desc: 'Your project idea or inquiry is safely logged with our studio.' },
      { title: 'Requirement Walkthrough', desc: 'A senior mentor will review your timeline, stack, or IEEE documentation goals.' },
      { title: '1-on-1 Call or WhatsApp Session', desc: 'We will contact you soon on your phone/WhatsApp number.' }
    ],
    ctaPrimary: {
      label: 'Continue on WhatsApp →',
      href: `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi GenZ Ideology, I just booked a consultation regarding "${interest}".`)}`
    },
    ctaSecondary: { label: 'Explore Services', href: `${appUrl}/#services` }
  };
}

async function sendInquiryEmails(inquiry, settings) {
  const meta = classifySubmission(inquiry.interest, settings);
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const userEmail = String(inquiry.email || '').trim();
  const refCode = `GZI-REF-${String(inquiry._id || Date.now()).slice(-6).toUpperCase()}`;

  const userHtml = buildEmailShell({
    badgeText: meta.badge,
    subtitle: meta.userSubtitle,
    title: meta.userTitle,
    greetingHtml: `<p style="margin:0 0 12px;font-size:16px;line-height:1.6;color:#ffffff;">Hi <strong>${escapeHtml(inquiry.name)}</strong>,</p>`,
    introHtml: `<p style="margin:0 0 8px;font-size:14px;line-height:1.7;color:#cbd5e1;">${escapeHtml(meta.introText)}</p>`,
    summaryRows: [
      { label: 'Confirmation Ref', value: refCode, accent: true, bold: true },
      { label: 'Application Type', value: meta.category, bold: true },
      { label: 'Selected Program / Topic', value: inquiry.interest, accent: true },
      { label: 'Your Email', value: userEmail },
      { label: 'Phone / WhatsApp', value: inquiry.phone },
      { label: 'Your Message', value: inquiry.message }
    ],
    stepsHtml: buildStepsBlock(meta.steps),
    ctaPrimary: meta.ctaPrimary,
    ctaSecondary: meta.ctaSecondary,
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
    `GenZ Ideology Studio | +91 90435 77343 | ${adminEmail}`
  ].join('\n');

  const adminHtml = buildEmailShell({
    badgeText: 'NEW LEAD',
    badgeBg: '#0b2545',
    badgeBorder: '#34d399',
    badgeColor: '#34d399',
    subtitle: 'Studio Desk Alert',
    title: `New ${meta.category}: ${inquiry.name}`,
    introHtml: `<p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#cbd5e1;">A visitor submitted details through the GenZ Ideology portal. Reply directly to reach the applicant at <strong style="color:#ffffff;">${escapeHtml(userEmail)}</strong>.</p>`,
    summaryRows: [
      { label: 'Reference', value: refCode, accent: true, bold: true },
      { label: 'Category', value: meta.category, bold: true },
      { label: 'Applicant Name', value: inquiry.name, bold: true },
      { label: 'Applicant Email', value: userEmail, accent: true },
      { label: 'Phone / WhatsApp', value: inquiry.phone },
      { label: 'Selected Track', value: inquiry.interest },
      { label: 'Message', value: inquiry.message }
    ],
    ctaPrimary: {
      label: 'Reply on WhatsApp',
      href: `https://wa.me/${String(inquiry.phone || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}`
    },
    ctaSecondary: { label: 'Open Admin Studio', href: `${getAppBaseUrl()}/admin` },
    settings
  });

  // ALWAYS send the user confirmation email FIRST over the pooled connection
  // so user confirmation never gets dropped or delayed behind admin notification.
  const userRes = isValidEmail(userEmail)
    ? await sendMailSafe({
        to: userEmail,
        replyTo: adminEmail,
        subject: `Confirmed: ${meta.category} (${refCode}) — GenZ Ideology`,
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
        <td style="padding:7px 0;color:#38e8ff;font-size:13px;font-weight:bold;width:82px;vertical-align:top;">Module ${i + 1}</td>
        <td style="padding:7px 0;color:#e2e8f0;font-size:13px;">${escapeHtml(m.title)}</td>
      </tr>`
    )
    .join('');

  const studentHtml = buildEmailShell({
    badgeText: 'UNLOCKED',
    badgeBg: '#064e3b',
    badgeBorder: '#34d399',
    badgeColor: '#34d399',
    subtitle: 'Payment Receipt & Portal Access',
    title: `Welcome to ${program.title}!`,
    greetingHtml: `<p style="margin:0 0 12px;font-size:16px;line-height:1.6;color:#ffffff;">Dear <strong>${escapeHtml(enrollment.studentName)}</strong>,</p>`,
    introHtml: `<p style="margin:0 0 8px;font-size:14px;line-height:1.7;color:#cbd5e1;">Your payment of <strong style="color:#34d399;">₹${escapeHtml(enrollment.amountPaid)}</strong> is verified. Your <strong>${escapeHtml(typeLabel)}</strong> is now <strong style="color:#38e8ff;">UNLOCKED</strong> in the Student Learning Portal.</p>`,
    summaryRows: [
      { label: 'Enrollment ID', value: enrollment.enrollmentId, accent: true, bold: true },
      { label: 'Program', value: program.title, bold: true },
      { label: 'Amount Paid', value: `₹${enrollment.amountPaid}` },
      { label: 'Transaction Ref', value: enrollment.transactionId },
      { label: 'Payment Method', value: enrollment.paymentMethod }
    ],
    highlightHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0;padding:14px 16px;background-color:#040b1d;border:1px solid #163262;border-radius:12px;">
        <tr>
          <td colspan="2" style="padding-bottom:8px;font-size:11px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#38e8ff;">
            Unlocked Curriculum Modules
          </td>
        </tr>
        ${modulesHtml}
      </table>`,
    ctaPrimary: { label: 'Open Student Portal →', href: `${appUrl}/#intern-courses` },
    ctaSecondary: { label: 'Verify Portal Ready', href: appUrl },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: `PAID ₹${enrollment.amountPaid}`,
    badgeBg: '#064e3b',
    badgeBorder: '#34d399',
    badgeColor: '#34d399',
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
    ctaPrimary: { label: 'View in Admin Studio', href: `${appUrl}/admin` },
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
    badgeText: 'CERTIFIED',
    badgeBg: '#064e3b',
    badgeBorder: '#34d399',
    badgeColor: '#34d399',
    subtitle: 'Official Credential Auto-Issued',
    title: 'Congratulations! Your Official Certificate Is Ready',
    greetingHtml: `<p style="margin:0 0 12px;font-size:16px;line-height:1.6;color:#ffffff;">Dear <strong>${escapeHtml(certificate.studentName)}</strong>,</p>`,
    introHtml: `<p style="margin:0 0 8px;font-size:14px;line-height:1.7;color:#cbd5e1;">Upon completing all required modules for <strong style="color:#38e8ff;">${escapeHtml(certificate.domain)}</strong>, your official QR-verified GenZ Ideology certificate has been issued.</p>`,
    summaryRows: [
      { label: 'Certificate ID', value: certificate.certId, accent: true, bold: true },
      { label: 'Category', value: certificate.category },
      { label: 'Domain / Track', value: certificate.domain, bold: true },
      { label: 'Grade Awarded', value: certificate.grade, accent: true },
      { label: 'Issue Date', value: certificate.issueDate }
    ],
    ctaPrimary: { label: 'View & Download Certificate →', href: verifyLink },
    ctaSecondary: { label: 'Share Verification Link', href: verifyLink },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: 'CERT ISSUED',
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
      from: `"GenZ Ideology Studio" <${user}>`,
      to: target,
      replyTo: user,
      subject: `GenZ Ideology SMTP Test — ${new Date().toLocaleTimeString()}`,
      text: `SMTP delivery is active from ${user} to ${target}.`,
      html: buildEmailShell({
        badgeText: 'SMTP READY',
        subtitle: 'Live Email Diagnostic',
        title: 'Your Confirmation Email System Is Live',
        introHtml: `<p style="margin:0 0 8px;font-size:14px;line-height:1.7;color:#cbd5e1;">This diagnostic confirms <strong style="color:#38e8ff;">${escapeHtml(user)}</strong> successfully delivered this luxury HTML email template to <strong style="color:#ffffff;">${escapeHtml(target)}</strong>.</p>`,
        summaryRows: [
          { label: 'Sender (SMTP)', value: user },
          { label: 'Recipient', value: target, accent: true, bold: true },
          { label: 'Status', value: 'Verified & Active' }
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
