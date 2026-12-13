import QRCode from 'qrcode';
import {
  drawFourPointStar,
  drawOfficialSealImage,
  loadImage,
  MSME_REG_NO,
  wrapCanvasText
} from './officialBranding';

export function getVerifyUrl(certId) {
  const base = window.location.href.split('#')[0];
  return `${base}#verify=${encodeURIComponent(certId)}`;
}

function drawVectorGzLogo(ctx, cx, cy, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#07122b';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0284c7';
  ctx.stroke();

  // Subtle orbital ring
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.86, radius * 0.34, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.72)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.transform(1, 0, -0.18, 1, 0, 0);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(radius * 0.92)}px "Times New Roman", Times, Georgia, serif`;
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('G', -radius * 0.22, 2);
  ctx.fillStyle = '#38e8ff';
  ctx.fillText('Z', radius * 0.26, 4);
  ctx.restore();
  drawFourPointStar(ctx, cx + radius * 0.58, cy - radius * 0.56, radius * 0.2);
  ctx.restore();
}

function drawNavyStar(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r * 0.26, cy - r * 0.26);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx + r * 0.26, cy + r * 0.26);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r * 0.26, cy + r * 0.26);
  ctx.lineTo(cx - r, cy);
  ctx.lineTo(cx - r * 0.26, cy - r * 0.26);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, '#0a1d4e');
  g.addColorStop(0.65, '#1e3a8a');
  g.addColorStop(1, '#0284c7');
  ctx.fillStyle = g;
  ctx.fill();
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

  // Crisp Executive White Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Subtle Top-Left & Bottom-Right Soft Blue Tints
  const tintTL = ctx.createRadialGradient(220, 180, 10, 220, 180, 520);
  tintTL.addColorStop(0, 'rgba(2, 132, 199, 0.05)');
  tintTL.addColorStop(1, 'rgba(2, 132, 199, 0)');
  ctx.fillStyle = tintTL;
  ctx.fillRect(0, 0, W, H);

  const tintBR = ctx.createRadialGradient(W - 220, H - 180, 10, W - 220, H - 180, 520);
  tintBR.addColorStop(0, 'rgba(7, 18, 43, 0.04)');
  tintBR.addColorStop(1, 'rgba(7, 18, 43, 0)');
  ctx.fillStyle = tintBR;
  ctx.fillRect(0, 0, W, H);

  // Outer Thick Navy Blue & Inner Navy Double Frame
  ctx.strokeStyle = '#0a1d4e';
  ctx.lineWidth = 14;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.strokeStyle = '#0f296b';
  ctx.lineWidth = 4;
  ctx.strokeRect(54, 54, W - 108, H - 108);

  ctx.strokeStyle = 'rgba(30, 58, 138, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(68, 68, W - 136, H - 136);

  drawNavyStar(ctx, 68, 68, 16);
  drawNavyStar(ctx, W - 68, 68, 16);
  drawNavyStar(ctx, 68, H - 68, 16);
  drawNavyStar(ctx, W - 68, H - 68, 16);

  const qrDataUrl = await QRCode.toDataURL(getVerifyUrl(cert.certId), {
    width: 150,
    margin: 1,
    color: { dark: '#07122b', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealNavyImg, msmeLogoImg, verifyQrImg] = await Promise.all([
    loadImage('/logo-genz.jpg'),
    loadImage('/gz-seal-navy.png'),
    loadImage('/msme-logo.png'),
    loadImage(qrDataUrl)
  ]);

  // Subtle Centered Seal Watermark
  if (sealNavyImg) {
    ctx.save();
    ctx.globalAlpha = 0.045;
    ctx.drawImage(sealNavyImg, W / 2 - 230, H / 2 - 230, 460, 460);
    ctx.restore();
  }

  // Clean 2-Side Header with Exact Uploaded GZ Logo
  const logoCx = 180;
  const logoCy = 174;
  const logoR = 58;
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#020519';
    ctx.fillRect(logoCx - logoR, logoCy - logoR, logoR * 2, logoR * 2);
    const drawSize = logoR * 2.52;
    ctx.drawImage(logoImg, logoCx - drawSize / 2, logoCy - drawSize / 2 + 8, drawSize, drawSize);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0a1d4e';
    ctx.stroke();
  } else {
    drawVectorGzLogo(ctx, logoCx, logoCy, logoR);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 40px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 252, 164);

  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION', 252, 196);

  // Right Serial & Status
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('SERIAL NO.', W - 122, 146);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 28px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.certId, W - 122, 182);

  ctx.fillStyle = cert.status === 'Active' ? '#047857' : '#dc2626';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`● ${cert.status.toUpperCase()}`, W - 122, 212);

  // Header Divider
  ctx.strokeStyle = 'rgba(10, 29, 78, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 260);
  ctx.lineTo(W - 120, 260);
  ctx.stroke();

  // Recipient Centerpiece
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 26px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`CERTIFICATE OF ${cert.category.toUpperCase()}`, W / 2, 342);

  ctx.fillStyle = '#475569';
  ctx.font = 'italic 24px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('This prestigious credential is proudly conferred upon', W / 2, 398);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 78px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(cert.studentName, W / 2, 496);

  // Clean Divider Line
  const lineHalf = 260;
  const ulGrad = ctx.createLinearGradient(W / 2 - lineHalf, 528, W / 2 + lineHalf, 528);
  ulGrad.addColorStop(0, 'rgba(2,132,199,0)');
  ulGrad.addColorStop(0.5, '#0284c7');
  ulGrad.addColorStop(1, 'rgba(2,132,199,0)');
  ctx.strokeStyle = ulGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - lineHalf, 528);
  ctx.lineTo(W / 2 - 20, 528);
  ctx.moveTo(W / 2 + 20, 528);
  ctx.lineTo(W / 2 + lineHalf, 528);
  ctx.stroke();
  drawFourPointStar(ctx, W / 2, 528, 11);

  ctx.fillStyle = '#334155';
  ctx.font = '26px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    `for exemplary mastery and verified completion of ${cert.domain}.`,
    W / 2,
    592,
    1280,
    36
  );

  // Clean Metadata Divider Strip
  const stripY = 668;
  const stripW = 1280;
  const stripX = (W - stripW) / 2;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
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
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.label, cx + colW / 2, stripY + 34);

    ctx.fillStyle = cell.accent ? '#0284c7' : '#07122b';
    ctx.font = 'bold 22px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(cell.value, cx + colW / 2, stripY + 68);
  });

  // Citation Note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = 'italic 21px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(ctx, `"${cert.note}"`, W / 2, 830, 1220, 30);

  // Footer Divider
  ctx.strokeStyle = 'rgba(10, 29, 78, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 916);
  ctx.lineTo(W - 120, 916);
  ctx.stroke();

  // Left Footer: Authorized Signatory + MSME Reg Underneath
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'italic bold 38px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 124, 996);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(124, 1014);
  ctx.lineTo(420, 1014);
  ctx.stroke();

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 124, 1044);
  ctx.fillStyle = '#64748b';
  ctx.font = '15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Director & Verification Board • ${settings?.email || 'genzideology786@gmail.com'}`, 124, 1070);
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`MSME Reg: ${MSME_REG_NO}`, 124, 1098);

  // Center Footer: Pure Transparent Navy Seal
  drawOfficialSealImage(ctx, sealNavyImg, W / 2 - 20, 1028, 86, 'light');

  // Right Footer: Official MSME Logo + Verification QR
  const qrY = 950;
  if (msmeLogoImg) {
    const logoH = 134;
    const logoW = Math.round(logoH * (1024 / 810));
    const logoX = W - 284 - logoW - 28;
    ctx.drawImage(msmeLogoImg, logoX, qrY, logoW, logoH);
  }

  const qrX = W - 268;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qrX - 5, qrY - 5, 138, 138);
  ctx.strokeStyle = '#07122b';
  ctx.lineWidth = 2;
  ctx.strokeRect(qrX - 5, qrY - 5, 138, 138);
  if (verifyQrImg) ctx.drawImage(verifyQrImg, qrX, qrY, 128, 128);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`VERIFY • ${cert.certId}`, qrX + 64, qrY + 154);

  if (cert.status !== 'Active') {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(-280, -76, 560, 152);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 10;
    ctx.strokeRect(-280, -76, 560, 152);
    ctx.fillStyle = '#dc2626';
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
