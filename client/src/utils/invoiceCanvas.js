import QRCode from 'qrcode';
import { drawOfficialSealImage, loadImage, MSME_REG_NO } from './officialBranding';

export function getInvoiceNumber(enrollment) {
  if (!enrollment) return 'INV-2026-101';
  if (enrollment.invoiceNumber) return enrollment.invoiceNumber;
  return String(enrollment.enrollmentId || 'ENR-2026-101').replace(/^ENR-/, 'INV-');
}

export async function downloadInvoicePNG(enrollment, settings) {
  // Exact ISO A4 Portrait proportions (210mm × 297mm)
  const W = 1400;
  const H = 1980;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const invoiceNo = getInvoiceNumber(enrollment);
  const invDate = enrollment.createdAt
    ? new Date(enrollment.createdAt).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];
  const amount = Number(enrollment.amountPaid || 0);
  const isApproved = Boolean(enrollment.unlocked);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#07122b';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  // Midnight Navy Executive Header
  ctx.fillStyle = '#07122b';
  ctx.fillRect(52, 52, W - 104, 210);
  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(52, 262, W - 104, 5);

  const portalUrl = `${window.location.href.split('#')[0]}#intern-courses`;
  const qrDataUrl = await QRCode.toDataURL(portalUrl, {
    width: 150,
    margin: 1,
    color: { dark: '#07122b', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealNavyImg, msmeLogoImg, qrImg] = await Promise.all([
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

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 236, 148);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION', 236, 184);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 28px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('OFFICIAL INVOICE', W - 96, 134);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${settings?.phoneDisplay || '+91 90435 77343'} / ${settings?.secondaryPhoneDisplay || '+91 99657 46619'}`,
    W - 96,
    170
  );
  ctx.fillText(settings?.email || 'genzideology786@gmail.com', W - 96, 198);

  // Invoice Metadata Strip
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Invoice No: ${invoiceNo}`, 104, 332);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  ctx.fillText(`Invoice Date: ${invDate}`, W - 104, 332);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(104, 356);
  ctx.lineTo(W - 104, 356);
  ctx.stroke();

  // Billed To & Payment Details 2-Column Block
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('BILLED TO (STUDENT / APPLICANT)', 104, 412);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 30px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(enrollment.studentName || 'Student', 104, 456);

  ctx.fillStyle = '#475569';
  ctx.font = '20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(enrollment.studentEmail || '', 104, 492);
  ctx.fillText(enrollment.studentPhone || '', 104, 524);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('PAYMENT & ACCESS DETAILS', W - 104, 412);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Enrollment ID: ${enrollment.enrollmentId}`, W - 104, 456);
  ctx.fillStyle = '#475569';
  ctx.font = '20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Txn Ref: ${enrollment.transactionId}`, W - 104, 490);
  ctx.fillText(`Method: ${enrollment.paymentMethod || 'UPI / Gateway'}`, W - 104, 522);
  ctx.fillStyle = isApproved ? '#047857' : '#b45309';
  ctx.font = 'bold 19px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Status: ${isApproved ? 'PAID & APPROVED' : 'PAID (PENDING APPROVAL)'}`, W - 104, 556);

  // Itemized Invoice Table
  const tableY = 636;
  const tableW = W - 208;

  ctx.fillStyle = '#07122b';
  ctx.fillRect(104, tableY, tableW, 58);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('DESCRIPTION / PROGRAM TRACK', 130, tableY + 36);
  ctx.textAlign = 'center';
  ctx.fillText('DURATION', 830, tableY + 36);
  ctx.fillText('QTY', 1000, tableY + 36);
  ctx.textAlign = 'right';
  ctx.fillText('AMOUNT (INR)', W - 130, tableY + 36);

  // Item Row
  const rowY = tableY + 58;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(104, rowY, tableW, 140);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(104, tableY, tableW, 198);

  const typeLabel = enrollment.programType === 'internship' ? 'Mentored Internship Program' : 'Industry Skill Course';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 24px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(enrollment.programTitle || '').slice(0, 44), 130, rowY + 54);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`${typeLabel} • Portal & QR Certificate Included`, 130, rowY + 94);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(String(enrollment.duration || '—'), 830, rowY + 66);
  ctx.fillText('1', 1000, rowY + 66);

  ctx.textAlign = 'right';
  ctx.fillText(`INR ${amount.toLocaleString('en-IN')}.00`, W - 130, rowY + 66);

  // Totals Summary Box
  const totY = rowY + 184;
  ctx.fillStyle = '#07122b';
  ctx.fillRect(W - 580, totY, 476, 130);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('SUBTOTAL', W - 548, totY + 42);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`INR ${amount.toLocaleString('en-IN')}.00`, W - 130, totY + 42);

  ctx.strokeStyle = 'rgba(56, 232, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W - 548, totY + 62);
  ctx.lineTo(W - 130, totY + 62);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 24px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('TOTAL PAID', W - 548, totY + 104);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`₹${amount.toLocaleString('en-IN')}.00`, W - 130, totY + 104);

  // Terms Note
  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Issued by GenZ Ideology (MSME Reg: ${MSME_REG_NO}) • Attur, Salem, Tamil Nadu.`, 104, totY + 210);
  ctx.fillText('This is a computer-generated official invoice with digital MSME seal & verification QR.', 104, totY + 244);

  // Clean Footer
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

  drawOfficialSealImage(ctx, sealNavyImg, W / 2 - 20, footerY + 104, 96, 'light');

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
  if (qrImg) ctx.drawImage(qrImg, qrX, qrY, 136, 136);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('PORTAL QR', qrX + 68, qrY + 162);

  const link = document.createElement('a');
  link.download = `GenZ-Invoice-${invoiceNo}-A4-Portrait.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
