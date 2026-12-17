import QRCode from 'qrcode';
import { drawOfficialSealImage, loadImage, MSME_REG_NO } from './officialBranding';

export async function downloadPayslipPNG(payslip, settings) {
  const W = 1400;
  const H = 1980;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const basic = Number(payslip.basicPay || 0);
  const bonus = Number(payslip.bonus || 0);
  const deductions = Number(payslip.deductions || 0);
  const net = Number(payslip.netPay ?? Math.max(0, basic + bonus - deductions));

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#07122b';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  // Midnight Navy Header
  ctx.fillStyle = '#07122b';
  ctx.fillRect(52, 52, W - 104, 210);
  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(52, 262, W - 104, 5);

  const empVerifyUrl = `${window.location.href.split('#')[0]}#emp=${encodeURIComponent(payslip.employeeId)}`;
  const qrDataUrl = await QRCode.toDataURL(empVerifyUrl, {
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
  ctx.fillText('SALARY / STIPEND PAYSLIP', W - 96, 134);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${settings?.phoneDisplay || '+91 90435 77343'} / ${settings?.secondaryPhoneDisplay || '+91 99657 46619'}`,
    W - 96,
    170
  );
  ctx.fillText(settings?.email || 'genzideology786@gmail.com', W - 96, 198);

  // Payslip Metadata
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Payslip ID: ${payslip.payslipId}`, 104, 332);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0369a1';
  ctx.fillText(`Pay Period: ${payslip.payPeriod}  •  Paid On: ${payslip.payDate}`, W - 104, 332);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(104, 356);
  ctx.lineTo(W - 104, 356);
  ctx.stroke();

  // Employee Details Card
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(104, 392, W - 208, 220);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(104, 392, W - 208, 220);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('EMPLOYEE SUMMARY', 136, 434);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 30px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(payslip.employeeName || '', 136, 478);

  ctx.fillStyle = '#475569';
  ctx.font = '20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Employee ID: ${payslip.employeeId}`, 136, 518);
  ctx.fillText(`Designation: ${payslip.designation || 'Engineering Member'}`, 136, 552);
  ctx.fillText(`Department: ${payslip.department || 'Engineering & Mentorship'}`, 136, 586);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('DISBURSEMENT REFERENCE', W - 136, 434);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Mode: ${payslip.paymentMode || 'Bank Transfer / UPI'}`, W - 136, 482);
  ctx.fillStyle = '#475569';
  ctx.font = '20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Txn Ref: ${payslip.transactionRef || 'Confirmed On File'}`, W - 136, 520);
  ctx.fillText(`Email: ${payslip.employeeEmail || 'On File'}`, W - 136, 554);

  // Earnings & Deductions Table
  const tableY = 670;
  const tableW = W - 208;
  ctx.fillStyle = '#07122b';
  ctx.fillRect(104, tableY, tableW, 56);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('PAY COMPONENT', 136, tableY + 35);
  ctx.textAlign = 'right';
  ctx.fillText('AMOUNT (INR)', W - 136, tableY + 35);

  const rows = [
    ['Base Salary / Monthly Stipend', `₹${basic.toLocaleString('en-IN')}.00`, '#07122b'],
    ['Performance Bonus / Incentives', `+ ₹${bonus.toLocaleString('en-IN')}.00`, '#047857'],
    ['Deductions / Advances', `- ₹${deductions.toLocaleString('en-IN')}.00`, '#b91c1c']
  ];

  rows.forEach(([label, val, col], idx) => {
    const ry = tableY + 56 + idx * 66;
    ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    ctx.fillRect(104, ry, tableW, 66);
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(104, ry, tableW, 66);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 21px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(label, 136, ry + 41);

    ctx.textAlign = 'right';
    ctx.fillStyle = col;
    ctx.font = 'bold 22px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(val, W - 136, ry + 41);
  });

  // Net Pay Callout Bar
  const netY = tableY + 56 + 3 * 66 + 40;
  ctx.fillStyle = '#07122b';
  ctx.fillRect(104, netY, tableW, 110);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 24px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('NET PAY DISBURSED', 138, netY + 46);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Pay Period: ${payslip.payPeriod}`, 138, netY + 80);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`₹${net.toLocaleString('en-IN')}.00`, W - 138, netY + 68);

  if (payslip.notes) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = '19px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(`HR Note: ${String(payslip.notes).slice(0, 95)}`, 104, netY + 165);
  }

  // Official Footer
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
  ctx.fillText('EMP VERIFY QR', qrX + 68, qrY + 162);

  const link = document.createElement('a');
  link.download = `GenZ-Payslip-${payslip.payslipId}-A4-Portrait.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
