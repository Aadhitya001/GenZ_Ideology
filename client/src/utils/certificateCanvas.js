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
  bgGrad.addColorStop(0, '#030716');
  bgGrad.addColorStop(0.5, '#07122d');
  bgGrad.addColorStop(1, '#030716');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle Ambient Glow
  const glowTL = ctx.createRadialGradient(240, 200, 10, 240, 200, 500);
  glowTL.addColorStop(0, 'rgba(0, 114, 255, 0.16)');
  glowTL.addColorStop(1, 'rgba(0, 114, 255, 0)');
  ctx.fillStyle = glowTL;
  ctx.fillRect(0, 0, W, H);

  const glowBR = ctx.createRadialGradient(W - 240, H - 200, 10, W - 240, H - 200, 520);
  glowBR.addColorStop(0, 'rgba(56, 232, 255, 0.12)');
  glowBR.addColorStop(1, 'rgba(56, 232, 255, 0)');
  ctx.fillStyle = glowBR;
  ctx.fillRect(0, 0, W, H);

  // Crisp Double Frame
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.strokeStyle = 'rgba(56, 232, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  drawFourPointStar(ctx, 72, 72, 16);
  drawFourPointStar(ctx, W - 72, 72, 16);
  drawFourPointStar(ctx, 72, H - 72, 16);
  drawFourPointStar(ctx, W - 72, H - 72, 16);

  const qrDataUrl = await QRCode.toDataURL(getVerifyUrl(cert.certId), {
    width: 150,
    margin: 1,
    color: { dark: '#030616', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealLightImg, msmeQrImg, govEmblemImg, verifyQrImg] = await Promise.all([
    loadImage('/logo-genz.jpg'),
    loadImage('/gz-seal-light.png'),
    loadImage('/msme-qr.png'),
    loadImage('/gov-emblem-light.png'),
    loadImage(qrDataUrl)
  ]);

  // Balanced 3-Column Header
  if (logoImg) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(logoImg, 114, 108, 132, 132);
    ctx.restore();
  } else {
    drawFallbackGzLogo(ctx, 180, 174, 52);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 260, 164);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION', 260, 196);

  // Centered MSME Govt Lockup
  drawMsmeGovBadge(ctx, W / 2 - 145, 126, 290, 92, 'dark');

  // Right Serial & Status
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('SERIAL NO.', W - 122, 146);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.certId, W - 122, 182);

  ctx.fillStyle = cert.status === 'Active' ? '#34d399' : '#f87171';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`● ${cert.status.toUpperCase()}`, W - 122, 212);

  // Header Divider
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(120, 260);
  ctx.lineTo(W - 120, 260);
  ctx.stroke();

  // Recipient Centerpiece
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 26px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`CERTIFICATE OF ${cert.category.toUpperCase()}`, W / 2, 342);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'italic 24px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('This prestigious credential is proudly conferred upon', W / 2, 398);

  const nameGrad = ctx.createLinearGradient(W / 2 - 380, 445, W / 2 + 380, 520);
  nameGrad.addColorStop(0, '#ffffff');
  nameGrad.addColorStop(0.5, '#e2e8f0');
  nameGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = nameGrad;
  ctx.font = 'bold 78px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.studentName, W / 2, 496);

  // Clean Divider Line
  const lineHalf = 260;
  const ulGrad = ctx.createLinearGradient(W / 2 - lineHalf, 528, W / 2 + lineHalf, 528);
  ulGrad.addColorStop(0, 'rgba(56,232,255,0)');
  ulGrad.addColorStop(0.5, '#38e8ff');
  ulGrad.addColorStop(1, 'rgba(56,232,255,0)');
  ctx.strokeStyle = ulGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - lineHalf, 528);
  ctx.lineTo(W / 2 - 20, 528);
  ctx.moveTo(W / 2 + 20, 528);
  ctx.lineTo(W / 2 + lineHalf, 528);
  ctx.stroke();
  drawFourPointStar(ctx, W / 2, 528, 10);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '26px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    `for exemplary mastery and verified completion of ${cert.domain}.`,
    W / 2,
    592,
    1280,
    36
  );

  // Minimal Divider Strip Instead of Cramped Boxes
  const stripY = 668;
  const stripW = 1280;
  const stripX = (W - stripW) / 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(stripX, stripY);
  ctx.lineTo(stripX + stripW, stripY);
  ctx.moveTo(stripX, stripY + 96);
  ctx.lineTo(stripX + stripW, stripY + 96);
  ctx.stroke();

  const cells = [
    { label: 'PROGRAM TRACK', value: cert.category },
    { label: 'DURATION', value: cert.duration },
    { label: 'PERFORMANCE', value: cert.grade, accent: true },
    { label: 'ISSUED ON', value: cert.issueDate }
  ];
  const colW = stripW / 4;
  cells.forEach((cell, idx) => {
    const cx = stripX + idx * colW;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(cx, stripY + 14);
      ctx.lineTo(cx, stripY + 82);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.label, cx + colW / 2, stripY + 34);

    ctx.fillStyle = cell.accent ? '#38e8ff' : '#ffffff';
    ctx.font = 'bold 22px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.value, cx + colW / 2, stripY + 68);
  });

  // Citation Note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'italic 21px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(ctx, `"${cert.note}"`, W / 2, 830, 1220, 30);

  // Footer Divider
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(120, 916);
  ctx.lineTo(W - 120, 916);
  ctx.stroke();

  // Left Footer: Authorized Signatory
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic bold 38px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 124, 1006);

  ctx.strokeStyle = 'rgba(56, 232, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(124, 1024);
  ctx.lineTo(420, 1024);
  ctx.stroke();

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 124, 1054);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Director & Verification Board • ${settings?.email || 'genzideology786@gmail.com'}`, 124, 1082);

  // Center Footer: Pure Transparent Silver-Cyan Foil Stamp Seal
  drawOfficialSealImage(ctx, sealLightImg, W / 2 - 20, 1028, 86, 'dark');

  // Right Footer: Clean Dual QR
  const msmeX = W - 454;
  const qrY = 950;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(msmeX - 5, qrY - 5, 138, 138);
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(msmeX - 5, qrY - 5, 138, 138);
  if (msmeQrImg) ctx.drawImage(msmeQrImg, msmeX, qrY, 128, 128);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('MSME QR', msmeX + 64, qrY + 154);

  const qrX = W - 268;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qrX - 5, qrY - 5, 138, 138);
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(qrX - 5, qrY - 5, 138, 138);
  if (verifyQrImg) ctx.drawImage(verifyQrImg, qrX, qrY, 128, 128);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`VERIFY • ${cert.certId}`, qrX + 64, qrY + 154);

  if (cert.status !== 'Active') {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(3, 6, 22, 0.85)';
    ctx.fillRect(-280, -76, 560, 152);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 10;
    ctx.strokeRect(-280, -76, 560, 152);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 90px "Times New Roman", Times, Georgia, serif';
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
