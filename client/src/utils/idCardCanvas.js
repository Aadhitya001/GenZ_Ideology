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

function isInternCard(card) {
  return (
    card?.cardType === 'Intern' ||
    String(card?.employeeId || '').toUpperCase().startsWith('GZI-INT')
  );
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

function drawHeaderBand(ctx, CW, H, isIntern) {
  if (isIntern) {
    const grad = ctx.createLinearGradient(0, 0, CW, 0);
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(0.55, '#0e7490');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#07122b';
  }
  ctx.fillRect(0, 0, CW, H);
  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(0, H, CW, 6);
}

function drawBarcodeStrip(ctx, cx, y, code) {
  const seed = String(code || 'GZI-2026-101');
  const bars = [];
  let totalW = 0;
  for (let i = 0; i < 42; i += 1) {
    const ch = seed.charCodeAt(i % seed.length);
    const w = (ch + i) % 3 === 0 ? 7 : (ch + i) % 2 === 0 ? 5 : 2.5;
    bars.push(w);
    totalW += w + 4;
  }
  let x = cx - totalW / 2;
  bars.forEach((w, idx) => {
    ctx.fillStyle = idx % 5 === 0 ? '#07122b' : 'rgba(7,18,43,0.72)';
    ctx.fillRect(x, y, w, 46);
    x += w + 4;
  });
}

function drawFrontCard(ctx, ox, oy, card, assets) {
  const CW = 820;
  const CH = 1320;
  const isActive = card.status === 'Active';
  const isIntern = isInternCard(card);
  const strokeCol = isIntern ? '#0e7490' : '#0a1d4e';
  const accentCol = isIntern ? '#0e7490' : '#1e3a8a';

  ctx.save();
  ctx.translate(ox, oy);

  // Outer Card Container
  roundRectPath(ctx, 0, 0, CW, CH, 36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, 3, 3, CW - 6, CH - 6, 33);
  ctx.clip();

  // Corporate Top Header Block
  drawHeaderBand(ctx, CW, 178, isIntern);

  // Intern vertical edge stripe
  if (isIntern) {
    const vg = ctx.createLinearGradient(0, 0, 0, CH);
    vg.addColorStop(0, '#06b6d4');
    vg.addColorStop(0.5, '#0284c7');
    vg.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 14, CH);
  }

  // Lanyard Slot
  roundRectPath(ctx, CW / 2 - 64, 24, 128, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.stroke();

  // Brand Circle Logo
  if (assets.logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(100, 114, 42, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#020519';
    ctx.fillRect(58, 72, 84, 84);
    ctx.drawImage(assets.logoImg, 47, 65, 106, 106);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(100, 114, 42, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(56,232,255,0.65)';
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 31px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 162, 110);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION', 162, 140);

  // Employee / Intern Role Pill
  roundRectPath(ctx, CW - 208, 90, 162, 46, 23);
  ctx.fillStyle = isIntern ? '#0284c7' : '#0f172a';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isIntern ? '#e0f2fe' : '#38e8ff';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(isIntern ? 'INTERN' : 'EMPLOYEE', CW - 127, 119);

  // Crisp Centered Portrait Frame
  const photoW = 320;
  const photoH = 360;
  const photoX = (CW - photoW) / 2;
  const photoY = 236;

  roundRectPath(ctx, photoX, photoY, photoW, photoH, 28);
  const bg = ctx.createLinearGradient(photoX, photoY, photoX + photoW, photoY + photoH);
  bg.addColorStop(0, '#07122b');
  bg.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = bg;
  ctx.fill();

  if (assets.photoImg) {
    ctx.save();
    roundRectPath(ctx, photoX + 4, photoY + 4, photoW - 8, photoH - 8, 24);
    ctx.clip();
    ctx.drawImage(assets.photoImg, photoX + 4, photoY + 4, photoW - 8, photoH - 8);
    ctx.restore();
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 96px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(getInitials(card.fullName), CW / 2, photoY + photoH / 2 + 4);
    ctx.textBaseline = 'alphabetic';
  }

  roundRectPath(ctx, photoX, photoY, photoW, photoH, 28);
  ctx.lineWidth = 5;
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  // Name, Designation & Department
  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 46px "Times New Roman", Times, Georgia, serif';
  let y = wrapCanvasText(
    ctx,
    card.fullName || (isIntern ? 'Intern Name' : 'Employee Name'),
    CW / 2,
    photoY + photoH + 74,
    CW - 120,
    54
  );

  ctx.fillStyle = accentCol;
  ctx.font = 'bold 25px "Times New Roman", Times, Georgia, serif';
  y = wrapCanvasText(
    ctx,
    String(card.designation || (isIntern ? 'ENGINEERING INTERN' : 'SOFTWARE ENGINEER')).toUpperCase(),
    CW / 2,
    y + 46,
    CW - 120,
    32
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '24px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(ctx, card.department || 'Engineering & Mentorship', CW / 2, y + 40, CW - 120, 30);

  // Employee / Intern ID Pill Row + Security Barcode
  const idBoxY = 995;
  roundRectPath(ctx, 74, idBoxY, CW - 148, 84, 20);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(isIntern ? 'INTERN ID' : 'EMPLOYEE ID', 112, idBoxY + 49);

  ctx.textAlign = 'right';
  ctx.fillStyle = accentCol;
  ctx.font = 'bold 29px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.employeeId || ''), CW - 112, idBoxY + 51);

  drawBarcodeStrip(ctx, CW / 2, 1110, card.employeeId);

  // Matching Bottom Bar
  const footH = 104;
  if (isIntern) {
    const grad = ctx.createLinearGradient(0, 0, CW, 0);
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#07122b';
  }
  ctx.fillRect(0, CH - footH, CW, footH);
  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(0, CH - footH - 4, CW, 4);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED IDENTITY', 58, CH - 56);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`MSME: ${MSME_REG_NO}`, 58, CH - 28);

  roundRectPath(ctx, CW - 208, CH - 74, 154, 42, 21);
  ctx.fillStyle = isActive ? '#064e3b' : '#7f1d1d';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = isActive ? '#6ee7b7' : '#fca5a5';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`● ${String(card.status || 'Active').toUpperCase()}`, CW - 131, CH - 47);

  if (!isActive) {
    ctx.save();
    ctx.translate(CW / 2, CH / 2);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fillRect(-190, -48, 380, 96);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 6;
    ctx.strokeRect(-190, -48, 380, 96);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 48px "Times New Roman", Times, Georgia, serif';
    ctx.fillText('INACTIVE', 0, 16);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

function drawBackCard(ctx, ox, oy, card, settings, assets) {
  const CW = 820;
  const CH = 1320;
  const isIntern = isInternCard(card);
  const strokeCol = isIntern ? '#0e7490' : '#0a1d4e';

  ctx.save();
  ctx.translate(ox, oy);

  roundRectPath(ctx, 0, 0, CW, CH, 36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, 3, 3, CW - 6, CH - 6, 33);
  ctx.clip();

  // Matching Top Header Bar + Lanyard Slot
  drawHeaderBand(ctx, CW, 178, isIntern);
  if (isIntern) {
    const vg = ctx.createLinearGradient(0, 0, 0, CH);
    vg.addColorStop(0, '#06b6d4');
    vg.addColorStop(0.5, '#0284c7');
    vg.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 14, CH);
  }

  roundRectPath(ctx, CW / 2 - 64, 24, 128, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(isIntern ? 'OFFICIAL INTERN CREDENTIAL' : 'OFFICIAL EMPLOYEE CREDENTIAL', CW / 2, 108);
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.employeeId || ''), CW / 2, 146);

  // Scannable Centered QR Code
  const qrSize = 240;
  const qrX = (CW - qrSize) / 2;
  const qrY = 236;
  roundRectPath(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = strokeCol;
  ctx.stroke();
  if (assets.qrImg) ctx.drawImage(assets.qrImg, qrX, qrY, qrSize, qrSize);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('SCAN QR TO VERIFY ACTIVE AUTHORIZATION', CW / 2, qrY + qrSize + 52);

  // Compact Details Card
  const boxX = 68;
  const boxY = 580;
  const boxW = CW - 136;
  const boxH = 220;
  roundRectPath(ctx, boxX, boxY, boxW, boxH, 22);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(boxX + 24, boxY + 110);
  ctx.lineTo(boxX + boxW - 24, boxY + 110);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('OFFICIAL EMAIL', boxX + 28, boxY + 38);
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    String(card.email || (isIntern ? 'intern@genzideology.com' : 'staff@genzideology.com')).slice(0, 40),
    boxX + 28,
    boxY + 76
  );

  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('HOLDER PHONE', boxX + 28, boxY + 148);
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(card.phone || settings?.phoneDisplay || '+91 9043577343', boxX + 28, boxY + 186);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('BLOOD GROUP', boxX + boxW - 28, boxY + 148);
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(card.bloodGroup || 'On File', boxX + boxW - 28, boxY + 186);

  // Authorized Signatory + Seal + MSME Emblem Row
  const sigY = 890;
  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(68, sigY - 26);
  ctx.lineTo(CW - 68, sigY - 26);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'italic bold 30px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 68, sigY + 40);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(68, sigY + 52);
  ctx.lineTo(290, sigY + 52);
  ctx.stroke();
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 68, sigY + 76);

  drawOfficialSealImage(ctx, assets.sealNavyImg, CW / 2 + 10, sigY + 42, 74, 'light');
  if (assets.msmeLogoImg) {
    const mh = 112;
    const mw = Math.round(mh * (1024 / 810));
    ctx.drawImage(assets.msmeLogoImg, CW - 68 - mw, sigY - 12, mw, mh);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    'This card remains the property of GenZ Ideology. If found, please return to our corporate desk below.',
    CW / 2,
    1070,
    CW - 130,
    26
  );

  // Matching Bottom Strip
  const footH = 114;
  if (isIntern) {
    const grad = ctx.createLinearGradient(0, 0, CW, 0);
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#07122b';
  }
  ctx.fillRect(0, CH - footH, CW, footH);
  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(0, CH - footH - 4, CW, 4);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY • ATTUR, SALEM, TAMIL NADU', CW / 2, CH - 66);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${settings?.phoneDisplay || '+91 9043577343'} / ${settings?.secondaryPhoneDisplay || '+91 9965746619'}  •  ${settings?.email || 'genzideology786@gmail.com'}`,
    CW / 2,
    CH - 30
  );

  ctx.restore();
  ctx.restore();
}

export async function downloadIdCardPNG(card, settings, mode = 'both') {
  const qrDataUrl = await QRCode.toDataURL(getIdCardUrl(card.employeeId), {
    width: 240,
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
