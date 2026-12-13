import QRCode from 'qrcode';
import {
  drawFourPointStar,
  drawMsmeGovBadge,
  drawOfficialSealImage,
  loadImage,
  MSME_REG_NO,
  wrapCanvasText
} from './officialBranding';

export function getVerifyUrl(certId) {
  const base = window.location.href.split('#')[0];
  return `${base}#verify=${encodeURIComponent(certId)}`;
}

function drawFallbackGzLogo(ctx, cx, cy, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#030616';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#38e8ff';
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy + radius * 0.04);
  ctx.rotate(-0.36);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.94, radius * 0.34, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.transform(1, 0, -0.18, 1, 0, 0);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(radius * 0.94)}px "Times New Roman", Times, Georgia, serif`;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('G', -radius * 0.22, 2);
  ctx.fillStyle = '#38e8ff';
  ctx.fillText('Z', radius * 0.26, 4);
  ctx.restore();

  drawFourPointStar(ctx, cx + radius * 0.6, cy - radius * 0.58, radius * 0.22);
  ctx.restore();
}

export async function downloadCertificatePNG(cert, settings) {
  // Exact ISO A4 Landscape proportions (297mm × 210mm @ 150 DPI)
  const W = 1754;
  const H = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep Cosmic Obsidian-Navy Gradient Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#030616');
  bgGrad.addColorStop(0.5, '#07112b');
  bgGrad.addColorStop(1, '#030616');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle Ambient Nebulae Glows
  const glowTL = ctx.createRadialGradient(240, 200, 10, 240, 200, 500);
  glowTL.addColorStop(0, 'rgba(0, 114, 255, 0.22)');
  glowTL.addColorStop(1, 'rgba(0, 114, 255, 0)');
  ctx.fillStyle = glowTL;
  ctx.fillRect(0, 0, W, H);

  const glowBR = ctx.createRadialGradient(W - 240, H - 200, 10, W - 240, H - 200, 520);
  glowBR.addColorStop(0, 'rgba(56, 232, 255, 0.16)');
  glowBR.addColorStop(1, 'rgba(56, 232, 255, 0)');
  ctx.fillStyle = glowBR;
  ctx.fillRect(0, 0, W, H);

  // Orbital Guilloche Backdrop
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-0.24);
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.08)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 740, 280, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.08)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 610, 205, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer Metallic Silver + Inner Electric Cyan Frames
  const silverFrame = ctx.createLinearGradient(0, 0, W, H);
  silverFrame.addColorStop(0, '#ffffff');
  silverFrame.addColorStop(0.5, '#94a3b8');
  silverFrame.addColorStop(1, '#e2e8f0');
  ctx.strokeStyle = silverFrame;
  ctx.lineWidth = 5.5;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  const cyanFrame = ctx.createLinearGradient(0, 0, W, 0);
  cyanFrame.addColorStop(0, '#0072ff');
  cyanFrame.addColorStop(0.5, '#38e8ff');
  cyanFrame.addColorStop(1, '#0072ff');
  ctx.strokeStyle = cyanFrame;
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, W - 108, H - 108);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  // 4-Point Star Sparkle Corners
  drawFourPointStar(ctx, 72, 72, 19);
  drawFourPointStar(ctx, W - 72, 72, 19);
  drawFourPointStar(ctx, 72, H - 72, 19);
  drawFourPointStar(ctx, W - 72, H - 72, 19);

  // Load Brand Logo, Official Seal & MSME QR concurrently
  const qrDataUrl = await QRCode.toDataURL(getVerifyUrl(cert.certId), {
    width: 164,
    margin: 1,
    color: { dark: '#030616', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealImg, msmeQrImg, govEmblemImg, verifyQrImg] = await Promise.all([
    loadImage('/logo-genz.jpg'),
    loadImage('/gz-seal.jpg'),
    loadImage('/msme-qr.png'),
    loadImage('/gov-emblem-light.png'),
    loadImage(qrDataUrl)
  ]);

  // Header Brand Logo
  if (logoImg) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(logoImg, 114, 98, 158, 158);
    ctx.restore();
  } else {
    drawFallbackGzLogo(ctx, 193, 177, 62);
  }

  // Brand Title & Tagline
  ctx.textAlign = 'left';
  const titleGrad = ctx.createLinearGradient(286, 130, 780, 185);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.6, '#e2e8f0');
  titleGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = titleGrad;
  ctx.font = 'bold 46px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 286, 166);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION  •  IDEAS TO INNOVATION', 286, 202);

  // Official Govt. of India / Ministry of MSME Badge with real State Emblem
  drawMsmeGovBadge(ctx, W - 705, 122, 320, 96, 'dark');

  // Top-Right Credential Serial & Status
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('CREDENTIAL SERIAL', W - 122, 142);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.certId, W - 122, 180);

  ctx.fillStyle = cert.status === 'Active' ? '#34d399' : '#f87171';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`● STATUS: ${cert.status.toUpperCase()}`, W - 122, 212);

  // Header Divider
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 270);
  ctx.lineTo(W - 120, 270);
  ctx.stroke();

  // Certificate Headline
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 28px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`OFFICIAL CERTIFICATE OF ${cert.category.toUpperCase()}`, W / 2, 348);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'italic 26px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('This prestigious credential is proudly conferred upon', W / 2, 404);

  // Student Name in Silver-Foil Gradient
  const nameGrad = ctx.createLinearGradient(W / 2 - 400, 450, W / 2 + 400, 530);
  nameGrad.addColorStop(0, '#ffffff');
  nameGrad.addColorStop(0.5, '#e2e8f0');
  nameGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = nameGrad;
  ctx.font = 'bold 80px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.studentName, W / 2, 504);

  // Glowing Underline + Center 4-Point Star
  const lineHalf = 300;
  const ulGrad = ctx.createLinearGradient(W / 2 - lineHalf, 534, W / 2 + lineHalf, 534);
  ulGrad.addColorStop(0, 'rgba(56,232,255,0)');
  ulGrad.addColorStop(0.5, '#38e8ff');
  ulGrad.addColorStop(1, 'rgba(56,232,255,0)');
  ctx.strokeStyle = ulGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - lineHalf, 534);
  ctx.lineTo(W / 2 - 24, 534);
  ctx.moveTo(W / 2 + 24, 534);
  ctx.lineTo(W / 2 + lineHalf, 534);
  ctx.stroke();
  drawFourPointStar(ctx, W / 2, 534, 12);

  // Domain Summary
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '27px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    `in recognition of exemplary mastery and verified completion of ${cert.domain}.`,
    W / 2,
    598,
    1300,
    38
  );

  // 4-Cell Value Grid
  const cells = [
    { label: 'PROGRAM TRACK', value: cert.category },
    { label: 'DURATION', value: cert.duration },
    { label: 'PERFORMANCE GRADE', value: cert.grade, accent: true },
    { label: 'ISSUED ON', value: cert.issueDate }
  ];
  const gridW = 1300;
  const startX = (W - gridW) / 2;
  const cellW = (gridW - 54) / 4;
  const cellY = 674;
  const cellH = 96;

  cells.forEach((cell, idx) => {
    const cx = startX + idx * (cellW + 18);
    ctx.fillStyle = 'rgba(7, 16, 42, 0.88)';
    ctx.fillRect(cx, cellY, cellW, cellH);
    ctx.strokeStyle = cell.accent ? 'rgba(56, 232, 255, 0.5)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx, cellY, cellW, cellH);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.label, cx + cellW / 2, cellY + 32);

    ctx.fillStyle = cell.accent ? '#38e8ff' : '#ffffff';
    ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.value, cx + cellW / 2, cellY + 68);
  });

  // Citation Note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'italic 22px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(ctx, `"${cert.note}"`, W / 2, 830, 1260, 32);

  // Footer Divider
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 912);
  ctx.lineTo(W - 120, 912);
  ctx.stroke();

  // Left Footer: Authorized Signatory
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic bold 40px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 124, 1006);

  ctx.strokeStyle = 'rgba(56, 232, 255, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(124, 1026);
  ctx.lineTo(445, 1026);
  ctx.stroke();

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 124, 1058);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`MSME Reg: ${MSME_REG_NO}  •  ${settings?.email || 'genzideology786@gmail.com'}`, 124, 1088);

  // Center Footer: Authentic Uploaded Circular Seal (/gz-seal.jpg)
  drawOfficialSealImage(ctx, sealImg, W / 2 - 40, 1030, 90, 'dark');

  // Right Footer: Dual QR (MSME Registered QR + Credential Verify QR)
  const msmeX = W - 490;
  const qrY = 942;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(msmeX - 6, qrY - 6, 158, 158);
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(msmeX - 6, qrY - 6, 158, 158);
  if (msmeQrImg) ctx.drawImage(msmeQrImg, msmeX, qrY, 146, 146);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('MSME REG QR', msmeX + 73, qrY + 174);

  const qrX = W - 282;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qrX - 6, qrY - 6, 158, 158);
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(qrX - 6, qrY - 6, 158, 158);
  if (verifyQrImg) ctx.drawImage(verifyQrImg, qrX, qrY, 146, 146);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`CERT • ${cert.certId}`, qrX + 73, qrY + 174);

  // Revoked Watermark Overlay
  if (cert.status !== 'Active') {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(3, 6, 22, 0.82)';
    ctx.fillRect(-290, -80, 580, 160);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 12;
    ctx.strokeRect(-290, -80, 580, 160);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 94px "Times New Roman", Times, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('REVOKED', 0, 0);
    ctx.restore();
  }

  const link = document.createElement('a');
  link.download = `GenZ-Ideology-${cert.certId}-A4-Landscape.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
