import QRCode from 'qrcode';
import { drawOfficialSealImage, loadImage, MSME_REG_NO, wrapCanvasText } from './officialBranding';

export function getIdCardUrl(employeeId) {
  const base = window.location.href.split('#')[0];
  return `${base}#emp=${encodeURIComponent(employeeId)}`;
}

function getInitials(name) {
  const parts = String(name || 'GZ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapTextSmart(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '—').trim().split(/\s+/);
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    // Handle single extra-long token (like email addresses) cleanly
    if (ctx.measureText(word).width > maxWidth) {
      if (line.trim()) {
        ctx.fillText(line.trim(), x, curY);
        curY += lineHeight;
        line = '';
      }
      let chunk = '';
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          ctx.fillText(chunk, x, curY);
          curY += lineHeight;
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      line = `${chunk} `;
      continue;
    }

    const testLine = `${line}${word} `;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, curY);
      curY += lineHeight;
      line = `${word} `;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, curY);
  return curY;
}

function drawFrontCard(ctx, ox, oy, card, assets) {
  const CW = 820;
  const CH = 1320;
  const isActive = card.status === 'Active';

  ctx.save();
  ctx.translate(ox, oy);

  // Outer Crisp White Corporate Card
  roundRectPath(ctx, 0, 0, CW, CH, 34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0a1d4e';
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, 3, 3, CW - 6, CH - 6, 31);
  ctx.clip();

  // Top Minimal Corporate Navy Accent Strip
  ctx.fillStyle = '#07122b';
  ctx.fillRect(0, 0, CW, 24);

  // Subtle Lanyard Punch Slot
  roundRectPath(ctx, CW / 2 - 64, 46, 128, 18, 9);
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  // Faint Seal Watermark in Body
  if (assets.sealNavyImg) {
    ctx.save();
    ctx.globalAlpha = 0.035;
    ctx.drawImage(assets.sealNavyImg, CW / 2 - 210, CH / 2 - 120, 420, 420);
    ctx.restore();
  }

  // Exact Uploaded GZ Logo + Brand Name + Status Badge
  const logoCx = 94;
  const logoCy = 130;
  const logoR = 40;
  if (assets.logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#020519';
    ctx.fillRect(logoCx - logoR, logoCy - logoR, logoR * 2, logoR * 2);
    const drawD = logoR * 2.48;
    ctx.drawImage(assets.logoImg, logoCx - drawD / 2, logoCy - drawD / 2 + 5, drawD, drawD);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#0a1d4e';
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 31px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 150, 126);
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('> FROM CONVERSATION TO CREATION', 150, 152);

  // Active / Inactive Pill
  roundRectPath(ctx, CW - 178, 108, 128, 42, 21);
  ctx.fillStyle = isActive ? '#ecfdf5' : '#fef2f2';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = isActive ? '#6ee7b7' : '#fca5a5';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = isActive ? '#047857' : '#b91c1c';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`● ${card.status.toUpperCase()}`, CW - 114, 135);

  // Header Divider Rule
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 192);
  ctx.lineTo(CW - 48, 192);
  ctx.stroke();

  // Corporate Portrait Box
  const photoW = 240;
  const photoH = 240;
  const photoX = (CW - photoW) / 2;
  const photoY = 232;

  ctx.save();
  roundRectPath(ctx, photoX, photoY, photoW, photoH, 24);
  ctx.clip();
  if (assets.photoImg) {
    ctx.drawImage(assets.photoImg, photoX, photoY, photoW, photoH);
  } else {
    const grad = ctx.createLinearGradient(photoX, photoY, photoX + photoW, photoY + photoH);
    grad.addColorStop(0, '#07122b');
    grad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = grad;
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 88px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(getInitials(card.fullName), CW / 2, photoY + photoH / 2 + 4);
  }
  ctx.restore();

  roundRectPath(ctx, photoX, photoY, photoW, photoH, 24);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#0a1d4e';
  ctx.stroke();

  // Dynamic Wrapped Name, Designation, Department (Zero Truncation!)
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 42px "Times New Roman", Times, Georgia, serif';
  let curY = wrapTextSmart(ctx, card.fullName || 'Employee Name', CW / 2, 534, CW - 108, 48);

  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
  curY = wrapTextSmart(ctx, String(card.designation || 'Designation').toUpperCase(), CW / 2, curY + 42, CW - 108, 30);

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
  curY = wrapTextSmart(ctx, card.department || 'Engineering & Mentorship', CW / 2, curY + 34, CW - 120, 28);

  // Clean Accenture-Style Horizontal Table Rows
  const tableStartY = Math.max(curY + 34, 690);
  const leftX = 56;
  const rightX = CW - 56;

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;

  // Row 1: Employee ID
  ctx.beginPath();
  ctx.moveTo(leftX, tableStartY);
  ctx.lineTo(rightX, tableStartY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('EMPLOYEE ID', leftX, tableStartY + 40);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 25px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.employeeId || ''), rightX, tableStartY + 42);

  // Row 2: Role Type
  const row2Y = tableStartY + 64;
  ctx.beginPath();
  ctx.moveTo(leftX, row2Y);
  ctx.lineTo(rightX, row2Y);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('ROLE TYPE', leftX, row2Y + 40);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.employmentType || 'Full-Time'), rightX, row2Y + 42);

  // Row 3: Joined | Valid Thru
  const row3Y = row2Y + 64;
  ctx.beginPath();
  ctx.moveTo(leftX, row3Y);
  ctx.lineTo(rightX, row3Y);
  ctx.moveTo(leftX, row3Y + 76);
  ctx.lineTo(rightX, row3Y + 76);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('JOINED', leftX, row3Y + 28);
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 22px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.joiningDate || '—'), leftX, row3Y + 58);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('VALID THRU', rightX, row3Y + 28);
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 22px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.validThru || '—'), rightX, row3Y + 58);

  // Footer Band
  const footerLineY = CH - 246;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, footerLineY, CW, CH - footerLineY);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, footerLineY);
  ctx.lineTo(CW, footerLineY);
  ctx.stroke();

  // Footer Left: Authorized Signatory + MSME Reg
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'italic bold 36px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 56, CH - 146);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, CH - 130);
  ctx.lineTo(316, CH - 130);
  ctx.stroke();

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 56, CH - 100);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`MSME Reg: ${MSME_REG_NO}`, 56, CH - 70);

  // Footer Right: Scan Verify QR Code
  const qrSize = 152;
  const qrX = CW - 56 - qrSize;
  const qrY = CH - 216;
  roundRectPath(ctx, qrX - 8, qrY - 8, qrSize + 16, qrSize + 16, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0a1d4e';
  ctx.stroke();
  if (assets.qrImg) ctx.drawImage(assets.qrImg, qrX, qrY, qrSize, qrSize);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('SCAN TO VERIFY', qrX + qrSize / 2, qrY + qrSize + 28);

  if (!isActive) {
    ctx.save();
    ctx.translate(CW / 2, CH / 2);
    ctx.rotate(-0.24);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(-210, -50, 420, 100);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 7;
    ctx.strokeRect(-210, -50, 420, 100);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 58px "Times New Roman", Times, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('INACTIVE', 0, 0);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

function drawBackCard(ctx, ox, oy, card, settings, assets) {
  const CW = 820;
  const CH = 1320;

  ctx.save();
  ctx.translate(ox, oy);

  roundRectPath(ctx, 0, 0, CW, CH, 34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0a1d4e';
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, 3, 3, CW - 6, CH - 6, 31);
  ctx.clip();

  // Top Accent & Lanyard Punch Slot
  ctx.fillStyle = '#07122b';
  ctx.fillRect(0, 0, CW, 24);
  roundRectPath(ctx, CW / 2 - 64, 46, 128, 18, 9);
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  // Executive Credential Header Band
  roundRectPath(ctx, 48, 86, CW - 96, 96, 20);
  ctx.fillStyle = '#07122b';
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('OFFICIAL STAFF CREDENTIAL', CW / 2, 130);
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.employeeId || ''), CW / 2, 160);

  // Dynamic Wrapped Info Card (Zero Truncation!)
  const boxX = 48;
  const boxY = 216;
  const boxW = CW - 96;
  const infoRows = [
    ['FULL NAME', card.fullName || '—'],
    ['DESIGNATION', card.designation || '—'],
    ['OFFICIAL EMAIL', card.email || 'staff@genzideology.com'],
    [
      'CONTACT PHONE',
      card.phone ||
        `${settings?.phoneDisplay || '+91 90435 77343'} / ${settings?.secondaryPhoneDisplay || '+91 99657 46619'}`
    ],
    ['BLOOD GROUP', card.bloodGroup || 'On File']
  ];

  // Calculate height dynamically first
  ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
  let curY = boxY + 28;
  const preparedRows = infoRows.map(([label, value]) => {
    const startY = curY;
    const endY = wrapTextSmart(
      { measureText: (s) => ctx.measureText(s), fillText: () => {} },
      value,
      boxX + 26,
      startY + 42,
      boxW - 52,
      26
    );
    const blockH = endY - startY + 26;
    curY += blockH;
    return { label, value, startY, blockH };
  });

  const totalBoxH = curY - boxY + 6;
  roundRectPath(ctx, boxX, boxY, boxW, totalBoxH, 20);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  preparedRows.forEach((row, idx) => {
    if (idx > 0) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(boxX + 22, row.startY - 8);
      ctx.lineTo(boxX + boxW - 22, row.startY - 8);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(row.label, boxX + 26, row.startY + 12);

    ctx.fillStyle = '#07122b';
    ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
    wrapTextSmart(ctx, row.value, boxX + 26, row.startY + 42, boxW - 52, 26);
  });

  // Official Circular Seal + MSME Emblem
  const sealsY = Math.max(boxY + totalBoxH + 110, 860);
  drawOfficialSealImage(ctx, assets.sealNavyImg, CW / 2 - 126, sealsY, 96, 'light');
  if (assets.msmeLogoImg) {
    const mh = 148;
    const mw = Math.round(mh * (1024 / 810));
    ctx.drawImage(assets.msmeLogoImg, CW / 2 + 24, sealsY - mh / 2, mw, mh);
  }

  // Disclaimer Block
  const discY = Math.max(sealsY + 126, 1012);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, discY);
  ctx.lineTo(CW - 48, discY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('VERIFICATION & OWNERSHIP', CW / 2, discY + 34);

  ctx.fillStyle = '#475569';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    'Property of GenZ Ideology. Scan the QR code on the front side at any time to confirm active staff authorization.',
    CW / 2,
    discY + 70,
    CW - 110,
    27
  );

  // Studio Footer Strip
  ctx.fillStyle = '#07122b';
  ctx.fillRect(0, CH - 124, CW, 124);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, CH - 128, CW, 4);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY • ATTUR, SALEM, TAMIL NADU', CW / 2, CH - 74);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${settings?.phoneDisplay || '+91 90435 77343'} / ${settings?.secondaryPhoneDisplay || '+91 99657 46619'}  •  ${settings?.email || 'genzideology786@gmail.com'}`,
    CW / 2,
    CH - 40
  );

  ctx.restore();
  ctx.restore();
}

export async function downloadIdCardPNG(card, settings, mode = 'both') {
  const qrDataUrl = await QRCode.toDataURL(getIdCardUrl(card.employeeId), {
    width: 180,
    margin: 1,
    color: { dark: '#07122b', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealNavyImg, msmeLogoImg, qrImg, photoImg] = await Promise.all([
    loadImage('/logo-genz.jpg'),
    loadImage('/gz-seal-navy.png'),
    loadImage('/msme-logo.png'),
    loadImage(qrDataUrl),
    card.photoDataUrl ? loadImage(card.photoDataUrl) : Promise.resolve(null)
  ]);

  const assets = { logoImg, sealNavyImg, msmeLogoImg, qrImg, photoImg };
  const canvas = document.createElement('canvas');

  if (mode === 'front') {
    canvas.width = 900;
    canvas.height = 1400;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawFrontCard(ctx, 40, 40, card, assets);
  } else {
    canvas.width = 1780;
    canvas.height = 1420;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawFrontCard(ctx, 45, 50, card, assets);
    drawBackCard(ctx, 915, 50, card, settings, assets);
  }

  const link = document.createElement('a');
  link.download = `GenZ-IDCard-${card.employeeId}-${mode === 'front' ? 'Front' : 'FrontAndBack'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
