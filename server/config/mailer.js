const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const SERVER_LOGO_PATH = path.join(__dirname, '..', 'assets', 'logo-genz.jpg');
let cachedTransporter = null;

function hasLogoAsset() {
  try {
    return fs.existsSync(SERVER_LOGO_PATH);
  } catch {
    return false;
  }
}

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
    pool: true,
    maxConnections: 3,
    maxMessages: Infinity,
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user, pass }
  });
  cachedTransporter.on('error', (err) => {
    console.warn('[MAIL] Transporter pool reset:', err.message);
    cachedTransporter = null;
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
 * Executive Confirmation-Pass email layout:
 * - Clean light canvas (#f1f5f9) + crisp white card (#ffffff)
 * - Deep Midnight Navy hero banner (#050e24) with circular GZ logo & status pill
 * - Highlighted Selected Track spotlight card (#f0f9ff / #e0f2fe)
 * - Clean detail cards, numbered Next Steps timeline, and sharp CTA button
 */
function buildEmailShell({
  badgeText = 'CONFIRMED',
  badgeBg = '#064e3b',
  badgeColor = '#6ee7b7',
  badgeBorder = '#10b981',
  subtitle = 'Official Confirmation',
  title,
  refCode = '',
  greetingName = '',
  introHtml = '',
  spotlightLabel = '',
  spotlightValue = '',
  detailPairs = [],
  noteLabel = '',
  noteValue = '',
  highlightHtml = '',
  steps = [],
  ctaPrimary = null,
  settings = null
}) {
  const phoneDisplay = settings?.phoneDisplay || '+91 90435 77343';
  const secondaryPhoneDisplay = settings?.secondaryPhoneDisplay || '+91 99657 46619';
  const combinedPhoneDisplay = secondaryPhoneDisplay ? `${phoneDisplay} / ${secondaryPhoneDisplay}` : phoneDisplay;
  const contactEmail = settings?.email || 'genzideology786@gmail.com';
  const appUrl = getAppBaseUrl();
  const logoUrl = hasLogoAsset() ? 'cid:genz-official-logo' : `${appUrl}/logo-genz.jpg`;
  const sans = "'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const serif = "Georgia,'Times New Roman',Times,serif";

  const detailsRows = [];
  for (let i = 0; i < detailPairs.length; i += 2) {
    const left = detailPairs[i];
    const right = detailPairs[i + 1];
    detailsRows.push(`
      <tr>
        <td width="50%" style="padding:10px 12px;vertical-align:top;border-bottom:1px solid #e2e8f0;${right ? 'border-right:1px solid #e2e8f0;' : ''}">
          <div style="font-family:${sans};font-size:10px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#64748b;margin-bottom:3px;">
            ${escapeHtml(left.label)}
          </div>
          <div style="font-family:${sans};font-size:13px;font-weight:bold;color:#0f172a;word-break:break-word;">
            ${escapeHtml(left.value)}
          </div>
        </td>
        ${
          right
            ? `<td width="50%" style="padding:10px 12px;vertical-align:top;border-bottom:1px solid #e2e8f0;">
                <div style="font-family:${sans};font-size:10px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#64748b;margin-bottom:3px;">
                  ${escapeHtml(right.label)}
                </div>
                <div style="font-family:${sans};font-size:13px;font-weight:bold;color:#0f172a;word-break:break-word;">
                  ${escapeHtml(right.value)}
                </div>
              </td>`
            : `<td width="50%" style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">&nbsp;</td>`
        }
      </tr>
    `);
  }

  const stepsHtml = steps.length
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0 0;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
        <tr>
          <td style="padding:16px 18px 8px;">
            <div style="font-family:${sans};font-size:11px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#0284c7;">
              What Happens Next
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:4px 18px 16px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              ${steps
                .map(
                  (st, idx) => `
                  <tr>
                    <td style="padding:8px 0;width:32px;vertical-align:top;">
                      <div style="width:24px;height:24px;line-height:24px;text-align:center;border-radius:999px;background-color:${idx === 0 ? '#10b981' : '#e0f2fe'};color:${idx === 0 ? '#ffffff' : '#0369a1'};font-family:${sans};font-size:11px;font-weight:bold;">
                        ${idx === 0 ? '&#10003;' : idx + 1}
                      </div>
                    </td>
                    <td style="padding:7px 0 7px 8px;vertical-align:top;">
                      <div style="font-family:${sans};font-size:13px;font-weight:bold;color:#0f172a;">${escapeHtml(st.title)}</div>
                      <div style="font-family:${sans};font-size:12px;line-height:1.5;color:#475569;margin-top:2px;">${escapeHtml(st.desc)}</div>
                    </td>
                  </tr>`
                )
                .join('')}
            </table>
          </td>
        </tr>
      </table>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2f7;font-family:${sans};color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eef2f7;padding:30px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #dbe4f0;border-radius:18px;overflow:hidden;">

          <!-- Deep Midnight Brand Hero Banner -->
          <tr>
            <td style="background-color:#050e24;padding:24px 28px;border-bottom:3px solid #38e8ff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="padding-right:12px;vertical-align:middle;">
                          <img src="${escapeHtml(logoUrl)}" alt="GenZ Ideology Official Logo" width="48" height="48" style="display:block;width:48px;height:48px;border-radius:999px;border:2px solid #38e8ff;object-fit:cover;background-color:#030616;" />
                        </td>
                        <td style="vertical-align:middle;">
                          <div style="font-family:${serif};font-size:20px;font-weight:bold;letter-spacing:1.8px;color:#ffffff;line-height:1.1;">
                            GENZ IDEOLOGY
                          </div>
                          <div style="font-family:${sans};font-size:10px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#38e8ff;margin-top:4px;">
                            ${escapeHtml(subtitle)}
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:${badgeBg};border:1px solid ${badgeBorder};color:${badgeColor};font-family:${sans};font-size:10px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;white-space:nowrap;">
                      ${escapeHtml(badgeText)}
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Hero Headline inside Banner -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:20px;">
                <tr>
                  <td>
                    <h1 style="margin:0;font-family:${serif};font-size:24px;line-height:1.3;color:#ffffff;font-weight:bold;">
                      ${escapeHtml(title)}
                    </h1>
                    ${
                      refCode
                        ? `<div style="margin-top:10px;">
                            <span style="display:inline-block;padding:4px 10px;border-radius:6px;background-color:#0c2247;border:1px solid #1e4b8f;font-family:${sans};font-size:11px;font-weight:bold;letter-spacing:0.8px;color:#7dd3fc;">
                              Ref: ${escapeHtml(refCode)}
                            </span>
                          </div>`
                        : ''
                    }
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- White Executive Body -->
          <tr>
            <td style="padding:26px 28px 24px;background-color:#ffffff;">
              ${
                greetingName
                  ? `<p style="margin:0 0 10px;font-family:${sans};font-size:15px;color:#0f172a;font-weight:bold;">
                      Hi ${escapeHtml(greetingName)},
                    </p>`
                  : ''
              }
              <div style="font-family:${sans};font-size:14px;line-height:1.65;color:#334155;">
                ${introHtml}
              </div>

              ${
                spotlightValue
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0 14px;background-color:#f0f9ff;border:1px solid #bae6fd;border-left:4px solid #0284c7;border-radius:10px;">
                      <tr>
                        <td style="padding:14px 16px;">
                          <div style="font-family:${sans};font-size:10px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#0284c7;margin-bottom:4px;">
                            ${escapeHtml(spotlightLabel || 'Selected Track')}
                          </div>
                          <div style="font-family:${serif};font-size:17px;font-weight:bold;color:#07122b;line-height:1.35;">
                            ${escapeHtml(spotlightValue)}
                          </div>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }

              ${
                detailsRows.length
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:12px 0;border:1px solid #e2e8f0;border-radius:10px;border-collapse:separate;overflow:hidden;">
                      ${detailsRows.join('')}
                    </table>`
                  : ''
              }

              ${
                noteValue
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:12px 0 0;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
                      <tr>
                        <td style="padding:12px 14px;">
                          <div style="font-family:${sans};font-size:10px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#64748b;margin-bottom:4px;">
                            ${escapeHtml(noteLabel || 'Message')}
                          </div>
                          <div style="font-family:${sans};font-size:13px;line-height:1.55;color:#1e293b;">
                            ${escapeHtml(noteValue)}
                          </div>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }

              ${highlightHtml}
              ${stepsHtml}

              ${
                ctaPrimary
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 4px;">
                      <tr>
                        <td align="center">
                          <a href="${escapeHtml(ctaPrimary.href)}" target="_blank" style="display:inline-block;padding:13px 30px;background-color:#0284c7;color:#ffffff;font-family:${sans};font-size:13px;font-weight:bold;letter-spacing:0.8px;text-decoration:none;border-radius:999px;">
                            ${escapeHtml(ctaPrimary.label)}
                          </a>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
            </td>
          </tr>

          <!-- Clean Executive Footer -->
          <tr>
            <td style="padding:18px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-family:${sans};font-size:12px;line-height:1.7;color:#475569;text-align:center;">
              <div style="font-family:${serif};font-size:13px;font-weight:bold;color:#07122b;">
                GenZ Ideology &bull; From Conversation to Creation
              </div>
              <div style="margin-top:4px;">
                WhatsApp / Call: <strong style="color:#0f172a;">${escapeHtml(combinedPhoneDisplay)}</strong>
                &nbsp;&bull;&nbsp;
                Email: <a href="mailto:${escapeHtml(contactEmail)}" style="color:#0284c7;text-decoration:none;font-weight:bold;">${escapeHtml(contactEmail)}</a>
              </div>
              <div style="margin-top:2px;font-size:11px;color:#64748b;">
                Portal: <a href="${escapeHtml(appUrl)}" style="color:#0284c7;text-decoration:none;">${escapeHtml(appUrl)}</a>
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
  const attachments = hasLogoAsset()
    ? [
        {
          filename: 'genz-ideology-logo.jpg',
          path: SERVER_LOGO_PATH,
          cid: 'genz-official-logo',
          contentDisposition: 'inline'
        }
      ]
    : [];

  try {
    const info = await transporter.sendMail({
      from: `"GenZ Ideology" <${fromUser}>`,
      to: cleanTo,
      ...(replyTo && isValidEmail(replyTo) ? { replyTo: String(replyTo).trim() } : {}),
      subject,
      text: text || subject,
      html,
      attachments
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
      badge: 'APPLICATION RECEIVED',
      userTitle: 'Your Career Application Is Confirmed',
      userSubtitle: 'Talent & Mentorship Desk',
      introText:
        'Thank you for applying to join GenZ Ideology. Our studio leadership team has logged your application and will review your background shortly.',
      steps: [
        { title: 'Application Logged', desc: 'Your details are saved with our Hiring & Mentorship Desk.' },
        { title: 'Profile Screening', desc: 'Our team reviews your skills and portfolio within 24–48 hours.' },
        { title: 'Shortlist & Connect', desc: 'Shortlisted candidates receive an invite via Email or WhatsApp.' }
      ],
      ctaPrimary: { label: 'Explore Open Roles & Studio', href: `${appUrl}/#careers` }
    };
  }

  if (lower.startsWith('internship:')) {
    return {
      category: 'Internship Application',
      badge: 'INTERNSHIP CONFIRMED',
      userTitle: 'Your Internship Application Is Confirmed',
      userSubtitle: 'Mentored Engineering Cohort',
      introText:
        'Your internship registration is confirmed with GenZ Ideology. Get ready to build real-world projects with mentor guidance and earn a QR-verified certificate.',
      steps: [
        { title: 'Application Registered', desc: 'Your seat request is confirmed in our cohort queue.' },
        { title: 'Unlock Curriculum Modules', desc: 'Complete enrollment anytime from the Internships section for instant module access.' },
        { title: 'Mentor Onboarding & Certificate', desc: 'Deliver your milestones and earn an official QR-verified certificate.' }
      ],
      ctaPrimary: { label: 'Open Internships Hub', href: `${appUrl}/#intern-courses` }
    };
  }

  if (lower.startsWith('course:')) {
    return {
      category: 'Course Application',
      badge: 'COURSE CONFIRMED',
      userTitle: 'Your Course Application Is Confirmed',
      userSubtitle: 'Industry Skill-Up Accelerator',
      introText:
        'Thank you for applying to our Industry Skill-Up Course! Your registration request is confirmed, and you can unlock full guided modules anytime from the Courses section.',
      steps: [
        { title: 'Course Application Logged', desc: 'Your selected track is saved with our training desk.' },
        { title: 'Instant Portal Access', desc: 'Unlock guided modules directly in the Courses hub whenever you are ready.' },
        { title: 'Capstone & Certificate', desc: 'Finish all modules to auto-generate your verified certificate.' }
      ],
      ctaPrimary: { label: 'View Course & Unlock', href: `${appUrl}/#intern-courses` }
    };
  }

  if (lower.startsWith('waitlist notify request:')) {
    return {
      category: 'Priority Waitlist',
      badge: 'WAITLIST JOINED',
      userTitle: 'You Are Added to the Priority Waitlist',
      userSubtitle: 'Early Seat Alert Confirmation',
      introText:
        'We have added your email to our priority alert list for the upcoming batch. You will be notified first as soon as new seats open.',
      steps: [
        { title: 'Priority Spot Saved', desc: 'You are logged ahead of general registrations.' },
        { title: 'Early Seat Alert', desc: 'We will notify you by email before the next cohort opens.' }
      ],
      ctaPrimary: { label: 'Browse Open Programs', href: `${appUrl}/#intern-courses` }
    };
  }

  return {
    category: 'Free Consultation',
    badge: 'BOOKING CONFIRMED',
    userTitle: 'Your Free Consultation Is Booked',
    userSubtitle: 'Direct Studio Concierge',
    introText:
      'Thank you for booking a free consultation with GenZ Ideology. Our engineering & academic advisory desk has logged your inquiry and will reach out shortly.',
    steps: [
      { title: 'Request Confirmed', desc: 'Your project idea or inquiry is logged with our consultation desk.' },
      { title: 'Requirement Review', desc: 'A senior mentor will review your domain, timeline, and goals.' },
      { title: '1-on-1 Session', desc: 'We will connect with you soon on your phone or WhatsApp number.' }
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
    refCode,
    greetingName: inquiry.name,
    introHtml: `<p style="margin:0;">${escapeHtml(meta.introText)}</p>`,
    spotlightLabel: meta.category,
    spotlightValue: inquiry.interest,
    detailPairs: [
      { label: 'Applicant Name', value: inquiry.name },
      { label: 'Confirmation Email', value: userEmail },
      { label: 'Phone / WhatsApp', value: inquiry.phone },
      { label: 'Reference ID', value: refCode }
    ],
    noteLabel: 'Your Submitted Message',
    noteValue: inquiry.message,
    steps: meta.steps,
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
    `GenZ Ideology | +91 90435 77343 / +91 99657 46619 | ${adminEmail}`
  ].join('\n');

  const adminHtml = buildEmailShell({
    badgeText: 'NEW LEAD',
    badgeBg: '#0c2247',
    badgeBorder: '#38bdf8',
    badgeColor: '#7dd3fc',
    subtitle: 'Studio Desk Alert',
    title: `New ${meta.category}: ${inquiry.name}`,
    refCode,
    introHtml: `<p style="margin:0;">A visitor submitted details through the GenZ Ideology portal. Reply directly to reach <strong>${escapeHtml(userEmail)}</strong>.</p>`,
    spotlightLabel: meta.category,
    spotlightValue: inquiry.interest,
    detailPairs: [
      { label: 'Applicant Name', value: inquiry.name },
      { label: 'Applicant Email', value: userEmail },
      { label: 'Phone / WhatsApp', value: inquiry.phone },
      { label: 'Reference ID', value: refCode }
    ],
    noteLabel: 'Applicant Message',
    noteValue: inquiry.message,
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

async function sendEnrollmentPendingApprovalEmails(enrollment, program, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const typeLabel = program.type === 'internship' ? 'Internship' : 'Course';
  const appUrl = getAppBaseUrl();

  const studentHtml = buildEmailShell({
    badgeText: 'PENDING APPROVAL',
    badgeBg: '#3b2404',
    badgeBorder: '#f59e0b',
    badgeColor: '#fcd34d',
    subtitle: 'Payment Submitted • Admin Verification Queue',
    title: `Enrollment Payment Received for ${program.title}`,
    refCode: enrollment.enrollmentId,
    greetingName: enrollment.studentName,
    introHtml: `<p style="margin:0;">Thank you! We received your enrollment payment submission of <strong style="color:#0284c7;">&#8377;${escapeHtml(enrollment.amountPaid)}</strong> for <strong>${escapeHtml(program.title)}</strong>. Our Admin team will verify your payment and grant portal + Drive video access shortly.</p>`,
    spotlightLabel: `${typeLabel} Pending Verification`,
    spotlightValue: program.title,
    detailPairs: [
      { label: 'Enrollment ID', value: enrollment.enrollmentId },
      { label: 'Amount Paid', value: `INR ${enrollment.amountPaid}` },
      { label: 'Transaction Ref', value: enrollment.transactionId },
      { label: 'Access Status', value: 'Pending Admin Approval' }
    ],
    steps: [
      { title: '1. Payment Submitted', desc: `Transaction reference ${enrollment.transactionId} logged in our registry.` },
      { title: '2. Admin Verification', desc: 'Our team verifies the payment and grants access manually from Admin Studio.' },
      { title: '3. Videos & Modules Unlock', desc: 'You will receive another confirmation email once access and Google Drive videos are unlocked.' }
    ],
    ctaPrimary: { label: 'Check Status in Student Portal', href: `${appUrl}/#intern-courses` },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: `APPROVE ₹${enrollment.amountPaid}`,
    badgeBg: '#3b2404',
    badgeBorder: '#f59e0b',
    badgeColor: '#fcd34d',
    subtitle: 'Action Required: Grant Student Access',
    title: `${enrollment.studentName} Submitted Payment for ${program.title}`,
    refCode: enrollment.enrollmentId,
    introHtml: `<p style="margin:0;">Review transaction <strong>${escapeHtml(enrollment.transactionId)}</strong> in Admin Studio → Paid Enrollments and click <strong>Approve &amp; Grant Access</strong> to unlock their curriculum and Drive video folder.</p>`,
    spotlightLabel: `${typeLabel} Access Request`,
    spotlightValue: program.title,
    detailPairs: [
      { label: 'Student Name', value: enrollment.studentName },
      { label: 'Student Email', value: enrollment.studentEmail },
      { label: 'Phone / WhatsApp', value: enrollment.studentPhone },
      { label: 'Txn Reference', value: enrollment.transactionId }
    ],
    ctaPrimary: { label: 'Verify & Grant Access in Admin', href: `${appUrl}/admin` },
    settings
  });

  const studentRes = await sendMailSafe({
    to: enrollment.studentEmail,
    replyTo: adminEmail,
    subject: `Payment Received (Pending Admin Approval): ${program.title} (${enrollment.enrollmentId})`,
    text: `Dear ${enrollment.studentName}, your payment submission (${enrollment.transactionId}) for ${program.title} (${enrollment.enrollmentId}) is pending Admin verification. We will email you once access is granted.`,
    html: studentHtml
  });

  const adminRes = await sendMailSafe({
    to: adminEmail,
    replyTo: enrollment.studentEmail,
    subject: `[Action Required: Grant Access ₹${enrollment.amountPaid}] ${enrollment.studentName} — ${program.title}`,
    text: `${enrollment.studentName} (${enrollment.studentEmail}, ${enrollment.phone || enrollment.studentPhone}) submitted INR ${enrollment.amountPaid} (Txn: ${enrollment.transactionId}) for ${program.title}. Open ${appUrl}/admin to grant access.`,
    html: adminHtml
  });

  return {
    studentSent: studentRes.sent,
    adminSent: adminRes.sent,
    studentReason: studentRes.reason || null,
    adminReason: adminRes.reason || null
  };
}

async function sendEnrollmentUnlockEmails(enrollment, program, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const typeLabel = program.type === 'internship' ? 'Internship' : 'Course';
  const appUrl = getAppBaseUrl();
  const driveLink = String(program?.driveLink || '').trim();
  const modulesHtml = (enrollment.modules || [])
    .map(
      (m, i) => `
      <tr>
        <td style="padding:7px 0;color:#0284c7;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;font-weight:bold;width:78px;vertical-align:top;">Module ${i + 1}</td>
        <td style="padding:7px 0;color:#0f172a;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;">${escapeHtml(m.title)}</td>
      </tr>`
    )
    .join('');

  const driveBlockHtml = driveLink
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:14px 0;padding:14px 16px;background-color:#ecfeff;border:1px solid #67e8f9;border-left:4px solid #0284c7;border-radius:10px;">
        <tr>
          <td>
            <div style="font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1.3px;text-transform:uppercase;color:#0369a1;margin-bottom:6px;">
              Recorded Video Sessions (Google Drive)
            </div>
            <div style="font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;color:#0f172a;margin-bottom:10px;">
              Your Admin-approved video folder is ready. Use the button below or access it anytime inside Student Portal:
            </div>
            <a href="${escapeHtml(driveLink)}" target="_blank" style="display:inline-block;padding:10px 20px;background-color:#07122b;color:#38e8ff;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;font-weight:bold;text-decoration:none;border-radius:999px;">
              Open Drive Video Folder &rarr;
            </a>
          </td>
        </tr>
      </table>`
    : '';

  const studentHtml = buildEmailShell({
    badgeText: 'ACCESS GRANTED',
    subtitle: 'Admin Verified • Portal & Video Access',
    title: `Access Approved: ${program.title}`,
    refCode: enrollment.enrollmentId,
    greetingName: enrollment.studentName,
    introHtml: `<p style="margin:0;">Great news! The GenZ Ideology Admin team has verified your payment of <strong style="color:#047857;">&#8377;${escapeHtml(enrollment.amountPaid)}</strong> and unlocked your <strong>${escapeHtml(typeLabel)}</strong> portal modules${driveLink ? ' and Google Drive video sessions' : ''}.</p>`,
    spotlightLabel: `${typeLabel} Unlocked`,
    spotlightValue: program.title,
    detailPairs: [
      { label: 'Enrollment ID', value: enrollment.enrollmentId },
      { label: 'Amount Paid', value: `INR ${enrollment.amountPaid}` },
      { label: 'Transaction Ref', value: enrollment.transactionId },
      { label: 'Portal Status', value: 'Approved & Unlocked' }
    ],
    highlightHtml: `
      ${driveBlockHtml}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:16px 0;padding:14px 16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
        <tr>
          <td colspan="2" style="padding-bottom:6px;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#0284c7;">
            Unlocked Curriculum Modules
          </td>
        </tr>
        ${modulesHtml}
      </table>`,
    ctaPrimary: { label: 'Open Student Portal', href: `${appUrl}/#intern-courses` },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: `GRANTED ₹${enrollment.amountPaid}`,
    subtitle: 'Access Approval Confirmation',
    title: `Granted Portal Access to ${enrollment.studentName}`,
    refCode: enrollment.enrollmentId,
    spotlightLabel: `${typeLabel} Access Unlocked`,
    spotlightValue: program.title,
    detailPairs: [
      { label: 'Student Name', value: enrollment.studentName },
      { label: 'Student Email', value: enrollment.studentEmail },
      { label: 'Phone / WhatsApp', value: enrollment.studentPhone },
      { label: 'Txn Reference', value: enrollment.transactionId }
    ],
    ctaPrimary: { label: 'Open Admin Studio', href: `${appUrl}/admin` },
    settings
  });

  const studentRes = await sendMailSafe({
    to: enrollment.studentEmail,
    replyTo: adminEmail,
    subject: `Access Granted! ${program.title} (${enrollment.enrollmentId}) — GenZ Ideology`,
    text: `Dear ${enrollment.studentName}, Admin verified your payment and unlocked "${program.title}" (${enrollment.enrollmentId}).${driveLink ? ` Video Drive: ${driveLink}` : ''} Open Student Portal: ${appUrl}/#intern-courses`,
    html: studentHtml
  });

  const adminRes = await sendMailSafe({
    to: adminEmail,
    replyTo: enrollment.studentEmail,
    subject: `[Access Granted] ${enrollment.studentName} — ${program.title}`,
    text: `Granted portal access to ${enrollment.studentName} (${enrollment.studentEmail}) for ${program.title}.`,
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
    subtitle: 'Official Credential Issued',
    title: 'Congratulations! Your Official Certificate Is Ready',
    refCode: certificate.certId,
    greetingName: certificate.studentName,
    introHtml: `<p style="margin:0;">Upon completing all required modules for <strong>${escapeHtml(certificate.domain)}</strong>, your official QR-verified GenZ Ideology certificate has been registered.</p>`,
    spotlightLabel: `Certificate of ${certificate.category}`,
    spotlightValue: certificate.domain,
    detailPairs: [
      { label: 'Certificate ID', value: certificate.certId },
      { label: 'Grade Awarded', value: certificate.grade },
      { label: 'Duration', value: certificate.duration },
      { label: 'Issue Date', value: certificate.issueDate }
    ],
    ctaPrimary: { label: 'View & Download Certificate', href: verifyLink },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: 'CERT ISSUED',
    badgeBg: '#0c2247',
    badgeBorder: '#38bdf8',
    badgeColor: '#7dd3fc',
    subtitle: 'Credential Registry Update',
    title: `Certificate ${certificate.certId} Auto-Issued`,
    refCode: certificate.certId,
    spotlightLabel: certificate.category,
    spotlightValue: certificate.domain,
    detailPairs: [
      { label: 'Recipient', value: certificate.studentName },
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
  const attachments = hasLogoAsset()
    ? [
        {
          filename: 'genz-ideology-logo.jpg',
          path: SERVER_LOGO_PATH,
          cid: 'genz-official-logo',
          contentDisposition: 'inline'
        }
      ]
    : [];
  try {
    await transporter.verify();
    const info = await transporter.sendMail({
      from: `"GenZ Ideology" <${user}>`,
      to: target,
      replyTo: user,
      subject: `GenZ Ideology Email Test — ${new Date().toLocaleTimeString()}`,
      text: `SMTP delivery is active from ${user} to ${target}.`,
      attachments,
      html: buildEmailShell({
        badgeText: 'SMTP ACTIVE',
        subtitle: 'Live Email Diagnostic',
        title: 'Your Confirmation Email System Is Live',
        refCode: 'GZI-DIAG-OK',
        introHtml: `<p style="margin:0;">This diagnostic confirms <strong>${escapeHtml(user)}</strong> delivered this confirmation-pass email cleanly to <strong>${escapeHtml(target)}</strong>.</p>`,
        spotlightLabel: 'Verified Pipeline',
        spotlightValue: 'Consultation, Course, Internship & Career Confirmation',
        detailPairs: [
          { label: 'Sender (SMTP)', value: user },
          { label: 'Recipient', value: target }
        ],
        steps: [
          { title: 'SMTP Authenticated', desc: 'Gmail SSL Port 465 connection verified.' },
          { title: 'HTML Template Delivered', desc: 'Confirmation-pass layout dispatched to recipient.' }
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

async function sendOfferLetterEmails(offer, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = getAppBaseUrl();
  const offerLink = `${appUrl}/#offer=${encodeURIComponent(offer.offerId)}`;
  const typeLabel =
    offer.programType === 'Job' ? 'Employment / Job' : offer.programType === 'Course' ? 'Course' : 'Internship';

  const studentHtml = buildEmailShell({
    badgeText: 'OFFER ISSUED',
    subtitle: 'Official Offer Letter • MSME Reg: UDYAM-TN-20-0268169',
    title: `Official ${typeLabel} Offer Letter`,
    refCode: offer.offerId,
    greetingName: offer.studentName,
    introHtml: `<p style="margin:0;">Congratulations! You are officially offered ${offer.programType === 'Job' ? 'an appointment for' : 'a seat in'} <strong>${escapeHtml(offer.programTitle)}</strong> at GenZ Ideology. Your signed &amp; MSME-sealed Offer Letter is ready to view and download.</p>`,
    spotlightLabel: `${typeLabel} Offer`,
    spotlightValue: offer.programTitle,
    detailPairs: [
      { label: 'Offer Ref ID', value: offer.offerId },
      { label: 'Offer Category', value: typeLabel },
      { label: offer.programType === 'Job' ? 'Engagement / Tenure' : 'Duration', value: offer.duration },
      { label: offer.programType === 'Job' ? 'Joining Date' : 'Start Date', value: offer.startDate }
    ],
    noteLabel: 'Offer Terms & Highlights',
    noteValue: offer.stipendOrPerks || offer.note,
    ctaPrimary: { label: 'View & Download Offer Letter', href: offerLink },
    settings
  });

  const adminHtml = buildEmailShell({
    badgeText: 'OFFER ISSUED',
    badgeBg: '#0c2247',
    badgeBorder: '#38bdf8',
    badgeColor: '#7dd3fc',
    subtitle: 'Offer Letter Registry Update',
    title: `Offer Letter ${offer.offerId} Issued`,
    refCode: offer.offerId,
    spotlightLabel: typeLabel,
    spotlightValue: offer.programTitle,
    detailPairs: [
      { label: 'Student Name', value: offer.studentName },
      { label: 'Student Email', value: offer.studentEmail }
    ],
    ctaPrimary: { label: 'View Offer Letter', href: offerLink },
    settings
  });

  const sRes = isValidEmail(offer.studentEmail)
    ? await sendMailSafe({
        to: offer.studentEmail,
        replyTo: adminEmail,
        subject: `Official ${typeLabel} Offer Letter (${offer.offerId}) — GenZ Ideology`,
        text: `Dear ${offer.studentName}, your official ${typeLabel} Offer Letter (${offer.offerId}) for ${offer.programTitle} is ready: ${offerLink}`,
        html: studentHtml
      })
    : { sent: false, reason: 'INVALID_STUDENT_EMAIL' };

  const aRes = await sendMailSafe({
    to: adminEmail,
    replyTo: offer.studentEmail,
    subject: `[Offer Letter ${offer.offerId}] ${offer.studentName} — ${offer.programTitle}`,
    text: `Offer Letter ${offer.offerId} issued to ${offer.studentName} (${offer.studentEmail}) for ${offer.programTitle}.`,
    html: adminHtml
  });

  return {
    studentSent: sRes.sent,
    adminSent: aRes.sent,
    studentReason: sRes.reason || null,
    adminReason: aRes.reason || null
  };
}

async function sendEmployeeIdCardEmail(card, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = getAppBaseUrl();
  const cardLink = `${appUrl}/#emp=${encodeURIComponent(card.employeeId)}`;

  if (!isValidEmail(card.email)) {
    return { sent: false, reason: 'NO_VALID_EMPLOYEE_EMAIL' };
  }

  const html = buildEmailShell({
    badgeText: 'STAFF ID ISSUED',
    subtitle: 'Official Virtual Identity Card',
    title: 'Your GenZ Ideology Virtual ID Card Is Ready',
    refCode: card.employeeId,
    greetingName: card.fullName,
    introHtml: `<p style="margin:0;">Welcome to the team! Your official GenZ Ideology Digital Employee ID Card has been generated and registered in our verification portal.</p>`,
    spotlightLabel: card.department || 'GenZ Ideology Team',
    spotlightValue: card.designation,
    detailPairs: [
      { label: 'Employee ID', value: card.employeeId },
      { label: 'Designation', value: card.designation },
      { label: 'Department', value: card.department || 'Engineering & Mentorship' },
      { label: 'Status', value: card.status || 'Active' }
    ],
    ctaPrimary: { label: 'Open & Download Virtual ID Card', href: cardLink },
    settings
  });

  const res = await sendMailSafe({
    to: card.email,
    replyTo: adminEmail,
    subject: `Your Official Virtual Employee ID (${card.employeeId}) — GenZ Ideology`,
    text: `Hi ${card.fullName}, your official GenZ Ideology Virtual Employee ID Card (${card.employeeId} — ${card.designation}) is ready. View & download: ${cardLink}`,
    html
  });

  return { sent: res.sent, reason: res.reason || null };
}

async function sendExperienceLetterEmails(exp, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = getAppBaseUrl();
  const expLink = `${appUrl}/#exp=${encodeURIComponent(exp.expId)}`;

  const empRes = isValidEmail(exp.employeeEmail)
    ? await sendMailSafe({
        to: exp.employeeEmail,
        replyTo: adminEmail,
        subject: `Official Experience Letter (${exp.expId}) — GenZ Ideology`,
        text: `Dear ${exp.employeeName}, your official GenZ Ideology Experience Letter (${exp.expId} — ${exp.designation}, ${exp.startDate} to ${exp.endDate}) is ready. View & download: ${expLink}`,
        html: buildEmailShell({
          badgeText: 'EXPERIENCE LETTER',
          subtitle: 'Official Service Credential • MSME Reg: UDYAM-TN-20-0268169',
          title: 'Your Official Experience Letter Is Ready',
          refCode: exp.expId,
          greetingName: exp.employeeName,
          introHtml: `<p style="margin:0;">Thank you for your valuable contribution as <strong>${escapeHtml(exp.designation)}</strong> at GenZ Ideology. Your official signed &amp; MSME-sealed Experience Letter is ready to view and download in A4 format.</p>`,
          spotlightLabel: exp.department || 'GenZ Ideology',
          spotlightValue: exp.designation,
          detailPairs: [
            { label: 'Reference ID', value: exp.expId },
            { label: 'Employee Code', value: exp.employeeCode || 'On File' },
            { label: 'Tenure Period', value: `${exp.startDate} to ${exp.endDate}` },
            { label: 'Issue Date', value: exp.issueDate }
          ],
          ctaPrimary: { label: 'View & Download Experience Letter', href: expLink },
          settings
        })
      })
    : { sent: false, reason: 'NO_VALID_EMPLOYEE_EMAIL' };

  const adminRes = await sendMailSafe({
    to: adminEmail,
    replyTo: exp.employeeEmail || adminEmail,
    subject: `[Experience Letter ${exp.expId}] ${exp.employeeName} — ${exp.designation}`,
    text: `Experience Letter ${exp.expId} issued to ${exp.employeeName} (${exp.designation}).`,
    html: buildEmailShell({
      badgeText: 'EXP ISSUED',
      badgeBg: '#0c2247',
      badgeBorder: '#38bdf8',
      badgeColor: '#7dd3fc',
      subtitle: 'HR Credential Registry Update',
      title: `Experience Letter ${exp.expId} Issued`,
      refCode: exp.expId,
      spotlightLabel: exp.department || 'Experience Letter',
      spotlightValue: `${exp.employeeName} — ${exp.designation}`,
      detailPairs: [
        { label: 'Tenure', value: `${exp.startDate} to ${exp.endDate}` },
        { label: 'Issue Date', value: exp.issueDate }
      ],
      ctaPrimary: { label: 'View Experience Letter', href: expLink },
      settings
    })
  });

  return {
    employeeSent: empRes.sent,
    adminSent: adminRes.sent,
    employeeReason: empRes.reason || null,
    adminReason: adminRes.reason || null
  };
}

async function sendPayslipEmail(payslip, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = getAppBaseUrl();
  if (!isValidEmail(payslip.employeeEmail)) {
    return { sent: false, reason: 'NO_VALID_EMPLOYEE_EMAIL' };
  }
  const html = buildEmailShell({
    badgeText: 'PAYSLIP ISSUED',
    subtitle: 'GenZ Ideology HR & Payroll Desk • MSME Reg: UDYAM-TN-20-0268169',
    title: `Payslip Ready for ${payslip.payPeriod}`,
    refCode: payslip.payslipId,
    greetingName: payslip.employeeName,
    introHtml: `<p style="margin:0;">Your official salary / stipend payslip for <strong>${escapeHtml(payslip.payPeriod)}</strong> has been generated. Open the User ERP Portal to view or download the A4 signed PDF/PNG.</p>`,
    spotlightLabel: 'Net Pay Disbursed',
    spotlightValue: `INR ${Number(payslip.netPay || 0).toLocaleString('en-IN')}`,
    detailPairs: [
      { label: 'Payslip ID', value: payslip.payslipId },
      { label: 'Employee ID', value: payslip.employeeId },
      { label: 'Pay Date', value: payslip.payDate },
      { label: 'Payment Ref', value: payslip.transactionRef || payslip.paymentMode }
    ],
    ctaPrimary: { label: 'Open User ERP Portal', href: `${appUrl}/#intern-courses` },
    settings
  });
  const res = await sendMailSafe({
    to: payslip.employeeEmail,
    replyTo: adminEmail,
    subject: `Payslip ${payslip.payslipId} (${payslip.payPeriod}) — GenZ Ideology`,
    text: `Hi ${payslip.employeeName}, your payslip ${payslip.payslipId} for ${payslip.payPeriod} (Net Pay: INR ${payslip.netPay}) is ready in the User ERP Portal.`,
    html
  });
  return { sent: res.sent, reason: res.reason || null };
}

async function sendLeaveStatusEmail(leave, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = getAppBaseUrl();
  if (!isValidEmail(leave.employeeEmail)) {
    return { sent: false, reason: 'NO_VALID_EMPLOYEE_EMAIL' };
  }
  const html = buildEmailShell({
    badgeText: `LEAVE ${String(leave.status || '').toUpperCase()}`,
    subtitle: 'GenZ Ideology HR Leave Desk',
    title: `Leave Request ${leave.leaveId}: ${leave.status}`,
    refCode: leave.leaveId,
    greetingName: leave.employeeName,
    introHtml: `<p style="margin:0;">Your <strong>${escapeHtml(leave.leaveType)}</strong> request (${escapeHtml(leave.fromDate)} to ${escapeHtml(leave.toDate)}) has been updated to <strong>${escapeHtml(leave.status)}</strong>.</p>`,
    spotlightLabel: 'Leave Status',
    spotlightValue: `${leave.status} (${leave.fromDate} → ${leave.toDate})`,
    detailPairs: [
      { label: 'Employee ID', value: leave.employeeId },
      { label: 'Leave Type', value: leave.leaveType },
      { label: 'Reason', value: leave.reason },
      { label: 'Admin Note', value: leave.adminNote || 'Processed by HR Desk' }
    ],
    ctaPrimary: { label: 'Check HR Hub', href: `${appUrl}/#intern-courses` },
    settings
  });
  const res = await sendMailSafe({
    to: leave.employeeEmail,
    replyTo: adminEmail,
    subject: `Leave Request ${leave.leaveId} — ${leave.status}`,
    text: `Hi ${leave.employeeName}, your leave request ${leave.leaveId} (${leave.fromDate} to ${leave.toDate}) is ${leave.status}. ${leave.adminNote || ''}`,
    html
  });
  return { sent: res.sent, reason: res.reason || null };
}

async function sendTicketUpdateEmail(ticket, settings) {
  const adminEmail = (settings?.email || process.env.SMTP_USER || 'genzideology786@gmail.com').trim();
  const appUrl = getAppBaseUrl();
  if (!isValidEmail(ticket.requesterEmail)) {
    return { sent: false, reason: 'NO_VALID_EMAIL' };
  }
  const html = buildEmailShell({
    badgeText: `TICKET ${String(ticket.status || 'OPEN').toUpperCase()}`,
    subtitle: 'GenZ Ideology ERP Helpdesk & Viva Support',
    title: `Ticket ${ticket.ticketId}: ${ticket.subject}`,
    refCode: ticket.ticketId,
    greetingName: ticket.requesterName,
    introHtml: `<p style="margin:0;">Support ticket <strong>${escapeHtml(ticket.ticketId)}</strong> status: <strong>${escapeHtml(ticket.status)}</strong>.</p>`,
    spotlightLabel: ticket.category,
    spotlightValue: ticket.subject,
    detailPairs: [
      { label: 'Ticket ID', value: ticket.ticketId },
      { label: 'Priority', value: ticket.priority },
      { label: 'Reference', value: ticket.referenceId || 'General' },
      { label: 'Status', value: ticket.status }
    ],
    noteLabel: ticket.adminReply ? 'Studio / Mentor Resolution' : 'Your Ticket Message',
    noteValue: ticket.adminReply || ticket.message,
    ctaPrimary: { label: 'View in User ERP Portal', href: `${appUrl}/#intern-courses` },
    settings
  });
  const res = await sendMailSafe({
    to: ticket.requesterEmail,
    replyTo: adminEmail,
    subject: `[${ticket.ticketId}] ${ticket.status}: ${ticket.subject}`,
    text: `Hi ${ticket.requesterName}, ticket ${ticket.ticketId} (${ticket.subject}) is ${ticket.status}. ${ticket.adminReply || ticket.message}`,
    html
  });
  return { sent: res.sent, reason: res.reason || null };
}

module.exports = {
  sendInquiryEmails,
  sendEnrollmentPendingApprovalEmails,
  sendEnrollmentUnlockEmails,
  sendCertificateIssuedEmails,
  sendOfferLetterEmails,
  sendEmployeeIdCardEmail,
  sendExperienceLetterEmails,
  sendPayslipEmail,
  sendLeaveStatusEmail,
  sendTicketUpdateEmail,
  sendTestEmail
};
