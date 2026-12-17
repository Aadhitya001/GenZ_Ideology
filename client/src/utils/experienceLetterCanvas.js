import QRCode from 'qrcode';
import { drawOfficialSealImage, loadImage, MSME_REG_NO, wrapCanvasText } from './officialBranding';

export function getExperienceUrl(expId) {
  const base = window.location.href.split('#')[0];
  return `${base}#exp=${encodeURIComponent(expId)}`;
}

export async function downloadExperienceLetterPNG(exp, settings) {
  // Exact ISO A4 Portrait proportions (210mm × 297mm)
  const W = 1400;
  const H = 1980;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#07122b';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  // Midnight Navy Executive Letterhead
  ctx.fillStyle = '#07122b';
  ctx.fillRect(52, 52, W - 104, 210);

  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(52, 262, W - 104, 5);

  const qrDataUrl = await QRCode.toDataURL(getExperienceUrl(exp.expId), {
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

  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(154, 157, 56, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#020519';
    ctx.fillRect(98, 101, 112, 112);
    ctx.drawImage(logoImg, 84, 91, 140, 140);
    ctx.restore();
  }

  // Subtle Seal Watermark
  if (sealNavyImg) {
    ctx.save();
    ctx.globalAlpha = 0.04;
    ctx.drawImage(sealNavyImg, W / 2 - 260, H / 2 - 140, 520, 520);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 236, 148);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION', 236, 184);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('Attur, Salem, Tamil Nadu', W - 96, 138);
  ctx.fillText(
    `${settings?.phoneDisplay || '+91 90435 77343'} / ${settings?.secondaryPhoneDisplay || '+91 99657 46619'}`,
    W - 96,
    168
  );
  ctx.fillText(settings?.email || 'genzideology786@gmail.com', W - 96, 196);

  // Ref & Date Line
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Ref: ${exp.expId}`, 104, 326);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  ctx.fillText(`Date: ${exp.issueDate}`, W - 104, 326);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(104, 348);
  ctx.lineTo(W - 104, 348);
  ctx.stroke();

  // Document Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('TO WHOMSOEVER IT MAY CONCERN', W / 2, 408);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 34px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('EXPERIENCE & SERVICE CERTIFICATE', W / 2, 456);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 200, 476);
  ctx.lineTo(W / 2 + 200, 476);
  ctx.stroke();

  // Executive Formal Prose
  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  ctx.font = '23px "Times New Roman", Times, Georgia, serif';

  const empIdClause = exp.employeeCode ? ` (Employee ID: ${exp.employeeCode})` : '';
  let y = wrapCanvasText(
    ctx,
    `This is to certify that ${exp.employeeName}${empIdClause} served at GenZ Ideology (MSME Reg: ${MSME_REG_NO}) in the capacity of ${exp.designation} (${exp.department || 'Engineering & Mentorship'}) from ${exp.startDate} to ${exp.endDate}.`,
    104,
    566,
    W - 208,
    39
  );

  y = wrapCanvasText(
    ctx,
    exp.performanceNote ||
      'During this tenure, their technical execution, professionalism, dedication, and conduct were exemplary. All assigned project milestones and deliverables were completed satisfactorily.',
    104,
    y + 68,
    W - 208,
    39
  );

  // Minimal Tenure Summary Strip
  const stripY = Math.max(y + 84, 960);
  const stripW = W - 208;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(104, stripY);
  ctx.lineTo(104 + stripW, stripY);
  ctx.moveTo(104, stripY + 116);
  ctx.lineTo(104 + stripW, stripY + 116);
  ctx.stroke();

  const cols = [
    { label: 'DESIGNATION', value: exp.designation },
    { label: 'DEPARTMENT', value: exp.department || 'Engineering' },
    { label: 'TENURE', value: `${exp.startDate} → ${exp.endDate}` }
  ];
  const colW = stripW / 3;
  cols.forEach((c, idx) => {
    const cx = 104 + idx * colW;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(cx, stripY + 16);
      ctx.lineTo(cx, stripY + 100);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(c.label, cx + colW / 2, stripY + 40);

    ctx.fillStyle = '#07122b';
    ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(String(c.value || '').slice(0, 28), cx + colW / 2, stripY + 80);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = '21px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    'We extend our sincere appreciation for their valuable contributions and wish them every success in their future career endeavors.',
    104,
    stripY + 190,
    W - 208,
    34
  );

  // Clean 3-Column Footer
  const footerY = H - 350;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(104, footerY - 24);
  ctx.lineTo(W - 104, footerY - 24);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'italic bold 36px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 104, footerY + 54);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(104, footerY + 70);
  ctx.lineTo(390, footerY + 70);
  ctx.stroke();

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 104, footerY + 96);
  ctx.fillStyle = '#64748b';
  ctx.font = '15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('Director, GenZ Ideology', 104, footerY + 120);
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`MSME Reg: ${MSME_REG_NO}`, 104, footerY + 144);

  // Center Seal
  drawOfficialSealImage(ctx, sealNavyImg, W / 2 - 20, footerY + 104, 96, 'light');

  // Official MSME Logo + Verify QR
  const qrY = footerY + 24;
  if (msmeLogoImg) {
    const logoH = 132;
    const logoW = Math.round(logoH * (1024 / 810));
    const logoX = W - 266 - logoW - 24;
    ctx.drawImage(msmeLogoImg, logoX, qrY + 4, logoW, logoH);
  }

  const qrX = W - 246;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qrX - 4, qrY - 4, 144, 144);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(qrX - 4, qrY - 4, 144, 144);
  if (verifyQrImg) ctx.drawImage(verifyQrImg, qrX, qrY, 136, 136);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('VERIFY QR', qrX + 68, qrY + 162);

  if (exp.status !== 'Active') {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillRect(-260, -70, 520, 140);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 10;
    ctx.strokeRect(-260, -70, 520, 140);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 84px "Times New Roman", Times, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('REVOKED', 0, 0);
    ctx.restore();
  }

  const link = document.createElement('a');
  link.download = `GenZ-ExperienceLetter-${exp.expId}-A4-Portrait.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
