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
  const W = 1600;
  const H = 1100;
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
  const glowTL = ctx.createRadialGradient(220, 180, 10, 220, 180, 460);
  glowTL.addColorStop(0, 'rgba(0, 114, 255, 0.22)');
  glowTL.addColorStop(1, 'rgba(0, 114, 255, 0)');
  ctx.fillStyle = glowTL;
  ctx.fillRect(0, 0, W, H);

  const glowBR = ctx.createRadialGradient(W - 220, H - 180, 10, W - 220, H - 180, 480);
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
  ctx.ellipse(0, 0, 680, 250, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.08)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 560, 185, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer Metallic Silver + Inner Electric Cyan Frames
  const silverFrame = ctx.createLinearGradient(0, 0, W, H);
  silverFrame.addColorStop(0, '#ffffff');
  silverFrame.addColorStop(0.5, '#94a3b8');
  silverFrame.addColorStop(1, '#e2e8f0');
  ctx.strokeStyle = silverFrame;
  ctx.lineWidth = 5;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  const cyanFrame = ctx.createLinearGradient(0, 0, W, 0);
  cyanFrame.addColorStop(0, '#0072ff');
  cyanFrame.addColorStop(0.5, '#38e8ff');
  cyanFrame.addColorStop(1, '#0072ff');
  ctx.strokeStyle = cyanFrame;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // 4-Point Star Sparkle Corners
  drawFourPointStar(ctx, 64, 64, 18);
  drawFourPointStar(ctx, W - 64, 64, 18);
  drawFourPointStar(ctx, 64, H - 64, 18);
  drawFourPointStar(ctx, W - 64, H - 64, 18);

  // Load Brand Logo, Official Seal & MSME QR concurrently
  const qrDataUrl = await QRCode.toDataURL(getVerifyUrl(cert.certId), {
    width: 156,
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
    ctx.drawImage(logoImg, 102, 86, 146, 146);
    ctx.restore();
  } else {
    drawFallbackGzLogo(ctx, 175, 159, 58);
  }

  // Brand Title & Tagline
  ctx.textAlign = 'left';
  const titleGrad = ctx.createLinearGradient(260, 120, 720, 175);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.6, '#e2e8f0');
  titleGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = titleGrad;
  ctx.font = 'bold 42px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 262, 150);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION  •  IDEAS TO INNOVATION', 262, 184);

  // Official Govt. of India / Ministry of MSME Badge with real State Emblem
  drawMsmeGovBadge(ctx, govEmblemImg, W - 645, 108, 305, 92, 'dark');

  // Top-Right Credential Serial & Status
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('CREDENTIAL SERIAL', W - 110, 130);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.certId, W - 110, 166);

  ctx.fillStyle = cert.status === 'Active' ? '#34d399' : '#f87171';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`● STATUS: ${cert.status.toUpperCase()}`, W - 110, 196);

  // Header Divider
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 246);
  ctx.lineTo(W - 110, 246);
  ctx.stroke();

  // Certificate Headline
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 26px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`OFFICIAL CERTIFICATE OF ${cert.category.toUpperCase()}`, W / 2, 312);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'italic 24px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('This prestigious credential is proudly conferred upon', W / 2, 362);

  // Student Name in Silver-Foil Gradient
  const nameGrad = ctx.createLinearGradient(W / 2 - 360, 405, W / 2 + 360, 475);
  nameGrad.addColorStop(0, '#ffffff');
  nameGrad.addColorStop(0.5, '#e2e8f0');
  nameGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = nameGrad;
  ctx.font = 'bold 74px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.studentName, W / 2, 450);

  // Glowing Underline + Center 4-Point Star
  const lineHalf = 270;
  const ulGrad = ctx.createLinearGradient(W / 2 - lineHalf, 476, W / 2 + lineHalf, 476);
  ulGrad.addColorStop(0, 'rgba(56,232,255,0)');
  ulGrad.addColorStop(0.5, '#38e8ff');
  ulGrad.addColorStop(1, 'rgba(56,232,255,0)');
  ctx.strokeStyle = ulGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - lineHalf, 476);
  ctx.lineTo(W / 2 - 22, 476);
  ctx.moveTo(W / 2 + 22, 476);
  ctx.lineTo(W / 2 + lineHalf, 476);
  ctx.stroke();
  drawFourPointStar(ctx, W / 2, 476, 11);

  // Domain Summary
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '25px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    `in recognition of exemplary mastery and verified completion of ${cert.domain}.`,
    W / 2,
    532,
    1180,
    36
  );

  // 4-Cell Value Grid
  const cells = [
    { label: 'PROGRAM TRACK', value: cert.category },
    { label: 'DURATION', value: cert.duration },
    { label: 'PERFORMANCE GRADE', value: cert.grade, accent: true },
    { label: 'ISSUED ON', value: cert.issueDate }
  ];
  const gridW = 1180;
  const startX = (W - gridW) / 2;
  const cellW = (gridW - 45) / 4;
  const cellY = 594;
  const cellH = 86;

  cells.forEach((cell, idx) => {
    const cx = startX + idx * (cellW + 15);
    ctx.fillStyle = 'rgba(7, 16, 42, 0.88)';
    ctx.fillRect(cx, cellY, cellW, cellH);
    ctx.strokeStyle = cell.accent ? 'rgba(56, 232, 255, 0.5)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx, cellY, cellW, cellH);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.label, cx + cellW / 2, cellY + 28);

    ctx.fillStyle = cell.accent ? '#38e8ff' : '#ffffff';
    ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.value, cx + cellW / 2, cellY + 60);
  });

  // Citation Note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'italic 20px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(ctx, `"${cert.note}"`, W / 2, 732, 1140, 28);

  // Footer Divider
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 800);
  ctx.lineTo(W - 110, 800);
  ctx.stroke();

  // Left Footer: Authorized Signatory
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic bold 36px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 115, 886);

  ctx.strokeStyle = 'rgba(56, 232, 255, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(115, 904);
  ctx.lineTo(410, 904);
  ctx.stroke();

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 115, 934);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`MSME Reg: ${MSME_REG_NO}  •  ${settings?.email || 'genzideology786@gmail.com'}`, 115, 962);

  // Center Footer: Authentic Uploaded Circular Seal (/gz-seal.jpg)
  drawOfficialSealImage(ctx, sealImg, W / 2 - 40, 912, 82, 'dark');

  // Right Footer: Dual QR (MSME Registered QR + Credential Verify QR)
  const msmeX = W - 455;
  const qrY = 828;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(msmeX - 6, qrY - 6, 146, 146);
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(msmeX - 6, qrY - 6, 146, 146);
  if (msmeQrImg) ctx.drawImage(msmeQrImg, msmeX, qrY, 134, 134);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('MSME REG QR', msmeX + 67, qrY + 162);

  const qrX = W - 265;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qrX - 6, qrY - 6, 146, 146);
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(qrX - 6, qrY - 6, 146, 146);
  if (verifyQrImg) ctx.drawImage(verifyQrImg, qrX, qrY, 134, 134);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`CERT • ${cert.certId}`, qrX + 67, qrY + 162);

  // Revoked Watermark Overlay
  if (cert.status !== 'Active') {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(3, 6, 22, 0.82)';
    ctx.fillRect(-270, -75, 540, 150);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 12;
    ctx.strokeRect(-270, -75, 540, 150);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 88px "Times New Roman", Times, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('REVOKED', 0, 0);
    ctx.restore();
  }

  const link = document.createElement('a');
  link.download = `GenZ-Ideology-${cert.certId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
