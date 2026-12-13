import QRCode from 'qrcode';
import {
  drawMsmeGovBadge,
  drawOfficialSealImage,
  getOfferPresentation,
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
  const pres = getOfferPresentation(offer.programType);

  // Crisp Executive Paper Background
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
  ctx.fillRect(48, 48, W - 96, 232);

  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(48, 280, W - 96, 6);

  const qrDataUrl = await QRCode.toDataURL(getOfferUrl(offer.offerId), {
    width: 164,
    margin: 1,
    color: { dark: '#07122b', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealImg, msmeQrImg, govEmblemImg, offerQrImg] = await Promise.all([
    loadImage('/logo-genz.jpg'),
    loadImage('/gz-seal.jpg'),
    loadImage('/msme-qr.png'),
    loadImage('/gov-emblem-light.png'),
    loadImage(qrDataUrl)
  ]);

  if (logoImg) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(logoImg, 84, 80, 156, 156);
    ctx.restore();
  }

  // Faint Center Seal Watermark
  if (sealImg) {
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2 + 60, 280, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(sealImg, W / 2 - 290, H / 2 - 230, 580, 580);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 256, 134);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION  •  FROM IDEAS TO INNOVATION', 256, 170);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `Attur, Salem, Tamil Nadu  •  ${settings?.phoneDisplay || '+91 90435 77343'}  •  ${settings?.email || 'genzideology786@gmail.com'}`,
    256,
    206
  );

  // Real State Emblem of India + Ministry of MSME Badge
  drawMsmeGovBadge(ctx, govEmblemImg, W - 392, 92, 308, 96, 'dark');

  // Ref / Date Strip
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`REF NO: ${offer.offerId}`, 102, 340);
  ctx.fillStyle = '#475569';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`DATE OF ISSUE: ${offer.issueDate}`, 102, 372);

  ctx.textAlign = 'right';
  ctx.fillStyle = offer.status === 'Active' ? '#047857' : '#b91c1c';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`STATUS: ${offer.status.toUpperCase()} DOCUMENT`, W - 102, 340);
  ctx.fillStyle = '#0369a1';
  ctx.fillText(`MSME REG: ${MSME_REG_NO}`, W - 102, 372);

  // Executive Formal Headline
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('STRICTLY PRIVATE & OFFICIAL', W / 2, 434);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 31px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(pres.headline, W / 2, 474);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 280, 492);
  ctx.lineTo(W / 2 + 280, 492);
  ctx.stroke();

  // Recipient Card
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(102, 524, W - 204, 112);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(102, 524, W - 204, 112);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('ISSUED TO', 124, 554);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 30px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(offer.studentName, 124, 592);

  ctx.fillStyle = '#334155';
  ctx.font = '18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${offer.studentEmail}${offer.studentPhone ? `  •  ${offer.studentPhone}` : ''}`,
    124,
    622
  );

  // Salutation & Executive Body Paragraphs
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 22px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Dear ${offer.studentName},`, 102, 686);

  ctx.fillStyle = '#1e293b';
  ctx.font = '21px "Times New Roman", Times, Georgia, serif';
  let y = wrapCanvasText(
    ctx,
    `Following our review of your profile, we are pleased to formally extend this offer for ${offer.programTitle} (${pres.categoryLabel}) at GenZ Ideology, a Government of India MSME-registered enterprise (${MSME_REG_NO}).`,
    102,
    730,
    W - 204,
    32
  );

  y = wrapCanvasText(ctx, offer.note, 102, y + 44, W - 204, 32);

  // Schedule of Engagement & Offer Terms Table
  const boxY = Math.max(y + 44, 910);
  const rows = [
    [pres.roleLabel, offer.programTitle],
    ['Offer Category', pres.categoryLabel],
    [pres.durationLabel, offer.duration],
    ['Work / Delivery Mode', offer.mode],
    [pres.dateLabel, offer.startDate],
    [pres.perksLabel, offer.stipendOrPerks],
    ['Verification Authority', `GenZ Ideology • MSME ${MSME_REG_NO}`]
  ];

  const rowH = 52;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(102, boxY, W - 204, 54 + rows.length * rowH);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(102, boxY, W - 204, 54 + rows.length * rowH);

  ctx.fillStyle = '#07122b';
  ctx.fillRect(102, boxY, W - 204, 54);
  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('SCHEDULE OF ENGAGEMENT & OFFER TERMS', 126, boxY + 34);

  rows.forEach(([k, v], idx) => {
    const ry = boxY + 54 + idx * rowH;
    if (idx % 2 === 1) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(104, ry, W - 208, rowH);
    }
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(102, ry + rowH);
    ctx.lineTo(W - 102, ry + rowH);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(k, 126, ry + 32);

    ctx.fillStyle = '#07122b';
    ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
    ctx.fillText(String(v || '').slice(0, 68), 440, ry + 32);
  });

  const closingY = boxY + 90 + rows.length * rowH;
  ctx.fillStyle = '#334155';
  ctx.font = '20px "Times New Roman", Times, Georgia, serif';
  wrapCanvasText(ctx, pres.closingClause, 102, closingY, W - 204, 30);

  // Footer: Signatory, Candidate Acceptance, Official Seal & Dual QR
  const footerY = H - 355;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, footerY - 26);
  ctx.lineTo(W - 102, footerY - 26);
  ctx.stroke();

  // Left: Authorized Signatory + Candidate Acceptance
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'italic bold 36px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GenZ Ideology', 102, footerY + 54);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, footerY + 70);
  ctx.lineTo(400, footerY + 70);
  ctx.stroke();

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('AUTHORIZED SIGNATORY', 102, footerY + 96);
  ctx.fillStyle = '#475569';
  ctx.font = '15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Director & Verification Board • ${MSME_REG_NO}`, 102, footerY + 120);

  ctx.strokeStyle = '#94a3b8';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(102, footerY + 190);
  ctx.lineTo(400, footerY + 190);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#64748b';
  ctx.font = '14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`CANDIDATE ACCEPTANCE (${offer.studentName})`, 102, footerY + 214);

  // Center: Authentic Uploaded Seal
  drawOfficialSealImage(ctx, sealImg, W / 2 - 20, footerY + 106, 108, 'light');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('OFFICIAL MSME SEAL', W / 2 - 20, footerY + 236);

  // Right: Dual QR (MSME Reg QR + Offer Verify QR)
  const msmeX = W - 470;
  const qrY = footerY + 18;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(msmeX - 6, qrY - 6, 162, 162);
  ctx.strokeStyle = '#07122b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(msmeX - 6, qrY - 6, 162, 162);
  if (msmeQrImg) ctx.drawImage(msmeQrImg, msmeX, qrY, 150, 150);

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
