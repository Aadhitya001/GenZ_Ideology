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

function drawFrontCard(ctx, ox, oy, card, assets) {
  const CW = 760;
  const CH = 1210;
  const isActive = card.status === 'Active';

  ctx.save();
  ctx.translate(ox, oy);

  // Outer Card Container
  roundRectPath(ctx, 0, 0, CW, CH, 34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0a1d4e';
  ctx.stroke();

  // Clip inner card
  ctx.save();
  roundRectPath(ctx, 3, 3, CW - 6, CH - 6, 31);
  ctx.clip();

  // Top Midnight Navy Header Band
  ctx.fillStyle = '#07122b';
  ctx.fillRect(0, 0, CW, 178);

  // Cyan Bottom Accent Line
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 178, CW, 6);

  // Subtle Seal Watermark in Body
  if (assets.sealNavyImg) {
    ctx.save();
    ctx.globalAlpha = 0.04;
    ctx.drawImage(assets.sealNavyImg, CW / 2 - 200, CH / 2 - 120, 400, 400);
    ctx.restore();
  }

  // Exact Uploaded GZ Logo Medallion
  const logoCx = 82;
  const logoCy = 89;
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
    ctx.strokeStyle = '#38e8ff';
    ctx.stroke();
  }

  // Header Brand Text
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 29px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 138, 84);
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 12px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION', 138, 112);

  // Active / Inactive Badge
  roundRectPath(ctx, CW - 160, 66, 126, 40, 20);
  ctx.fillStyle = isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = isActive ? '#34d399' : '#f87171';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = isActive ? '#6ee7b7' : '#fca5a5';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`● ${card.status.toUpperCase()}`, CW - 97, 91);

  // Employee Photo Box
  const photoW = 224;
  const photoH = 224;
  const photoX = (CW - photoW) / 2;
  const photoY = 232;

  ctx.save();
  roundRectPath(ctx, photoX, photoY, photoW, photoH, 28);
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
    ctx.font = 'bold 82px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(getInitials(card.fullName), CW / 2, photoY + photoH / 2 + 4);
  }
  ctx.restore();

  roundRectPath(ctx, photoX, photoY, photoW, photoH, 28);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0a1d4e';
  ctx.stroke();

  // Name, Designation & Department
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 42px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.fullName || '').slice(0, 26), CW / 2, 526);

  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(card.designation || '').toUpperCase().slice(0, 34), CW / 2, 568);

  // Department Pill
  const deptText = String(card.department || 'Engineering & Mentorship').slice(0, 34);
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  const pillW = Math.min(CW - 120, Math.max(240, ctx.measureText(deptText).width + 54));
  roundRectPath(ctx, (CW - pillW) / 2, 592, pillW, 42, 21);
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.fillText(deptText, CW / 2, 619);

  // Clean 2x2 Metadata Grid
  const gridX = 54;
  const gridY = 674;
  const gridW = CW - 108;
  const cellW = (gridW - 20) / 2;
  const cellH = 104;
  const fields = [
    { label: 'EMPLOYEE ID', value: card.employeeId, accent: true },
    { label: 'EMPLOYMENT TYPE', value: card.employmentType || 'Full-Time' },
    { label: 'JOINING DATE', value: card.joiningDate },
    { label: 'VALID THRU', value: card.validThru }
  ];

  fields.forEach((f, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = gridX + col * (cellW + 20);
    const y = gridY + row * (cellH + 18);

    roundRectPath(ctx, x, y, cellW, cellH, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(f.label, x + 22, y + 34);

    ctx.fillStyle = f.accent ? '#0284c7' : '#07122b';
    ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(String(f.value || '—').slice(0, 22), x + 22, y + 74);
  });

  // Footer Divider
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(54, 948);
  ctx.lineTo(CW - 54, 948);
  ctx.stroke();

  // Footer Left: Authorized Signatory + MSME Reg
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'italic bold 34px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 56, 1026);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 1042);
  ctx.lineTo(310, 1042);
  ctx.stroke();

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 56, 1070);

  ctx.fillStyle = '#475569';
  ctx.font = '14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('Director, GenZ Ideology', 56, 1094);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`MSME Reg: ${MSME_REG_NO}`, 56, 1122);

  // Footer Right: Verify QR Code
  const qrSize = 148;
  const qrX = CW - 56 - qrSize;
  const qrY = 976;
  roundRectPath(ctx, qrX - 8, qrY - 8, qrSize + 16, qrSize + 16, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0a1d4e';
  ctx.stroke();
  if (assets.qrImg) ctx.drawImage(assets.qrImg, qrX, qrY, qrSize, qrSize);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('SCAN TO VERIFY', qrX + qrSize / 2, qrY + qrSize + 28);

  if (!isActive) {
    ctx.save();
    ctx.translate(CW / 2, CH / 2);
    ctx.rotate(-0.24);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillRect(-200, -48, 400, 96);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 7;
    ctx.strokeRect(-200, -48, 400, 96);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 54px "Times New Roman", Times, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('INACTIVE', 0, 0);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

function drawBackCard(ctx, ox, oy, card, settings, assets) {
  const CW = 760;
  const CH = 1210;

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

  // Dark Navy Magnetic/Header Band
  ctx.fillStyle = '#07122b';
  ctx.fillRect(0, 48, CW, 100);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('OFFICIAL STAFF CREDENTIAL', CW / 2, 96);
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 12px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`CARD ID: ${card.employeeId}`, CW / 2, 124);

  // Contact Info Box
  const boxX = 56;
  const boxY = 204;
  const boxW = CW - 112;
  const infoRows = [
    ['EMPLOYEE NAME', card.fullName],
    ['OFFICIAL EMAIL', card.email || 'staff@genzideology.com'],
    ['CONTACT NUMBER', card.phone || settings?.phoneDisplay || '+91 90435 77343'],
    ['BLOOD GROUP', card.bloodGroup || 'On File']
  ];

  roundRectPath(ctx, boxX, boxY, boxW, infoRows.length * 88 + 18, 20);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  infoRows.forEach(([label, val], idx) => {
    const ry = boxY + 26 + idx * 88;
    if (idx > 0) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(boxX + 22, ry - 14);
      ctx.lineTo(boxX + boxW - 22, ry - 14);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(label, boxX + 28, ry + 12);

    ctx.fillStyle = '#07122b';
    ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(String(val || '').slice(0, 38), boxX + 28, ry + 48);
  });

  // Official Circular Seal + Official MSME Logo
  const sealsY = 696;
  drawOfficialSealImage(ctx, assets.sealNavyImg, CW / 2 - 120, sealsY, 96, 'light');
  if (assets.msmeLogoImg) {
    const mh = 148;
    const mw = Math.round(mh * (1024 / 810));
    ctx.drawImage(assets.msmeLogoImg, CW / 2 + 24, sealsY - mh / 2, mw, mh);
  }

  // Disclaimer Block
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(56, 860);
  ctx.lineTo(CW - 56, 860);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('INSTRUCTIONS & VERIFICATION', CW / 2, 902);

  ctx.fillStyle = '#475569';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  const nextY = wrapCanvasText(
    ctx,
    'This virtual employee card is an official credential of GenZ Ideology. Scan the QR code on the front side at any time to confirm active staff authorization.',
    CW / 2,
    942,
    CW - 120,
    28
  );

  // Studio Footer Strip
  ctx.fillStyle = '#07122b';
  ctx.fillRect(0, CH - 138, CW, 138);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, CH - 142, CW, 4);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY • ATTUR, SALEM, TAMIL NADU', CW / 2, Math.max(nextY + 60, CH - 82));
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${settings?.phoneDisplay || '+91 90435 77343'}  •  ${settings?.email || 'genzideology786@gmail.com'}`,
    CW / 2,
    CH - 46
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
    canvas.width = 840;
    canvas.height = 1290;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawFrontCard(ctx, 40, 40, card, assets);
  } else {
    canvas.width = 1660;
    canvas.height = 1310;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawFrontCard(ctx, 45, 50, card, assets);
    drawBackCard(ctx, 855, 50, card, settings, assets);
  }

  const link = document.createElement('a');
  link.download = `GenZ-IDCard-${card.employeeId}-${mode === 'front' ? 'Front' : 'FrontAndBack'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
