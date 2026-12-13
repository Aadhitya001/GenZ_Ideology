import QRCode from 'qrcode';
import {
  drawMsmeGovBadge,
  drawOfficialSealImage,
  loadImage,
  MSME_REG_NO,
  wrapCanvasText
} from './officialBranding';

export function getOfferUrl(offerId) {
  const base = window.location.href.split('#')[0];
  return `${base}#offer=${encodeURIComponent(offerId)}`;
}

export async function downloadOfferLetterPNG(offer, settings) {
  const W = 1400;
  const H = 1980;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Crisp Official Ivory Paper Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Outer Deep Navy + Inner Cyan-Blue Double Border
  ctx.strokeStyle = '#07122b';
  ctx.lineWidth = 8;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Top Midnight Navy Letterhead Banner
  ctx.fillStyle = '#07122b';
  ctx.fillRect(48, 48, W - 96, 236);

  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(48, 284, W - 96, 6);

  const qrDataUrl = await QRCode.toDataURL(getOfferUrl(offer.offerId), {
    width: 164,
    margin: 1,
    color: { dark: '#07122b', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealImg, msmeQrImg, offerQrImg] = await Promise.all([
    loadImage('/logo-genz.jpg'),
    loadImage('/gz-seal.jpg'),
    loadImage('/msme-qr.png'),
    loadImage(qrDataUrl)
  ]);

  if (logoImg) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(logoImg, 84, 82, 160, 160);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 262, 138);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION  •  FROM IDEAS TO INNOVATION', 262, 174);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `Attur, Salem, Tamil Nadu  •  ${settings?.phoneDisplay || '+91 90435 77343'}  •  ${settings?.email || 'genzideology786@gmail.com'}`,
    262,
    210
  );

  // Top-right Official Govt of India MSME Badge inside Header
  drawMsmeGovBadge(ctx, W - 380, 96, 295, 96, 'dark');

  // Date & Offer Reference Bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`REF: ${offer.offerId}`, 102, 344);
  ctx.fillText(`ISSUE DATE: ${offer.issueDate}`, 102, 376);

  ctx.textAlign = 'right';
  ctx.fillStyle = offer.status === 'Active' ? '#047857' : '#b91c1c';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`STATUS: ${offer.status.toUpperCase()}`, W - 102, 344);
  ctx.fillStyle = '#0369a1';
  ctx.fillText(`MSME REG: ${MSME_REG_NO}`, W - 102, 376);

  // Formal Offer Title
  const typeUpper = (offer.programType || 'Internship').toUpperCase();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 34px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`OFFICIAL ${typeUpper} OFFER LETTER`, W / 2, 466);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 260, 484);
  ctx.lineTo(W / 2 + 260, 484);
  ctx.stroke();

  // Recipient Block
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('TO,', 102, 550);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 34px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(offer.studentName, 102, 594);

  ctx.fillStyle = '#334155';
  ctx.font = '20px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${offer.studentEmail}${offer.studentPhone ? `  •  ${offer.studentPhone}` : ''}`,
    102,
    628
  );

  // Salutation & Body Paragraph
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 23px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Dear ${offer.studentName},`, 102, 696);

  ctx.fillStyle = '#1e293b';
  ctx.font = '22px "Times New Roman", Times, Georgia, serif';
  let y = wrapCanvasText(
    ctx,
    `We are pleased to formally offer you a ${offer.programType} position / admission at GenZ Ideology (Govt. of India MSME Registered: ${MSME_REG_NO}) for the program "${offer.programTitle}".`,
    102,
    744,
    W - 204,
    34
  );

  y = wrapCanvasText(ctx, offer.note, 102, y + 48, W - 204, 34);

  // Structured Program & Terms Box
  const boxY = Math.max(y + 52, 920);
  const rows = [
    ['Program / Track', offer.programTitle],
    ['Category', `${offer.programType} Offer`],
    ['Duration', offer.duration],
    ['Mode / Schedule', offer.mode],
    ['Commencement Date', offer.startDate],
    ['Deliverables & Perks', offer.stipendOrPerks]
  ];

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(102, boxY, W - 204, 62 + rows.length * 56);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(102, boxY, W - 204, 62 + rows.length * 56);

  ctx.fillStyle = '#07122b';
  ctx.fillRect(102, boxY, W - 204, 54);
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('OFFER SUMMARY & ENGAGEMENT TERMS', 126, boxY + 34);

  rows.forEach(([k, v], idx) => {
    const ry = boxY + 54 + idx * 56;
    if (idx % 2 === 1) {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(104, ry, W - 208, 56);
    }
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(102, ry + 56);
    ctx.lineTo(W - 102, ry + 56);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(k, 126, ry + 35);

    ctx.fillStyle = '#07122b';
    ctx.font = 'bold 19px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(String(v || '').slice(0, 68), 430, ry + 35);
  });

  const closingY = boxY + 94 + rows.length * 56;
  ctx.fillStyle = '#334155';
  ctx.font = '21px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(
    ctx,
    'Upon successful completion of required milestones and evaluation, GenZ Ideology will award an official QR-verified Certificate bearing our MSME registration seal.',
    102,
    closingY,
    W - 204,
    32
  );

  // Footer: Signatory, Uploaded Stamp Seal (/gz-seal.jpg), MSME QR & Offer Verify QR
  const footerY = H - 360;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, footerY - 30);
  ctx.lineTo(W - 102, footerY - 30);
  ctx.stroke();

  // Left: Authorized Signatory
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'italic bold 40px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 102, footerY + 95);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, footerY + 114);
  ctx.lineTo(410, footerY + 114);
  ctx.stroke();

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 102, footerY + 146);
  ctx.fillStyle = '#475569';
  ctx.font = '16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('Director & Program Verification Board', 102, footerY + 174);
  ctx.fillText(`Attur, Salem, Tamil Nadu • ${MSME_REG_NO}`, 102, footerY + 200);

  // Center: Authentic Uploaded Rubber Seal Stamp
  drawOfficialSealImage(ctx, sealImg, W / 2 - 40, footerY + 110, 108, 'light');

  // Right: Dual QR Block (MSME Registered QR + Offer Verification QR)
  const msmeX = W - 470;
  const qrY = footerY + 18;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(msmeX - 6, qrY - 6, 162, 162);
  ctx.strokeStyle = '#07122b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(msmeX - 6, qrY - 6, 162, 162);
  if (msmeQrImg) ctx.drawImage(msmeQrImg, msmeX, qrY, 150, 150);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('MSME REG QR', msmeX + 75, qrY + 180);

  const offerQrX = W - 260;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(offerQrX - 6, qrY - 6, 162, 162);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(offerQrX - 6, qrY - 6, 162, 162);
  if (offerQrImg) ctx.drawImage(offerQrImg, offerQrX, qrY, 150, 150);

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`VERIFY • ${offer.offerId}`, offerQrX + 75, qrY + 180);

  if (offer.status !== 'Active') {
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
  link.download = `GenZ-OfferLetter-${offer.offerId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
