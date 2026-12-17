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
  // Exact ISO A4 Portrait proportions (210mm × 297mm)
  const W = 1400;
  const H = 1980;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const pres = getOfferPresentation(offer.programType);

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

  const qrDataUrl = await QRCode.toDataURL(getOfferUrl(offer.offerId), {
    width: 150,
    margin: 1,
    color: { dark: '#07122b', light: '#ffffff' },
    errorCorrectionLevel: 'H'
  });

  const [logoImg, sealNavyImg, msmeLogoImg, offerQrImg] = await Promise.all([
    loadImage('/logo-genz.jpg'),
    loadImage('/gz-seal-navy.png'),
    loadImage('/msme-logo.png'),
    loadImage(qrDataUrl)
  ]);

  if (logoImg) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(logoImg, 84, 82, 146, 146);
    ctx.restore();
  }

  // Faint Center Seal Watermark
  if (sealNavyImg) {
    ctx.save();
    ctx.globalAlpha = 0.04;
    ctx.drawImage(sealNavyImg, W / 2 - 260, H / 2 - 200, 520, 520);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', 246, 144);

  ctx.fillStyle = '#38e8ff';
  ctx.font = 'bold 15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('FROM CONVERSATION TO CREATION', 246, 178);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('Attur, Salem, Tamil Nadu', W - 96, 146);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '15px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${settings?.phoneDisplay || '+91 90435 77343'} / ${settings?.secondaryPhoneDisplay || '+91 99657 46619'}  •  ${settings?.email || 'genzideology786@gmail.com'}`,
    W - 96,
    176
  );

  // Minimal Ref / Date Bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Ref: ${offer.offerId}`, 104, 324);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  ctx.fillText(`Date: ${offer.issueDate}`, W - 104, 324);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(104, 346);
  ctx.lineTo(W - 104, 346);
  ctx.stroke();

  // Crisp Single-Line Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 34px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(pres.headline, W / 2, 424);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 190, 444);
  ctx.lineTo(W / 2 + 190, 444);
  ctx.stroke();

  // Formal Corporate Recipient Block (no heavy box)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 16px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('TO,', 104, 514);

  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 30px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(offer.studentName, 104, 554);

  ctx.fillStyle = '#475569';
  ctx.font = '19px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(
    `${offer.studentEmail}${offer.studentPhone ? `  •  ${offer.studentPhone}` : ''}`,
    104,
    586
  );

  // Salutation & Body
  ctx.fillStyle = '#07122b';
  ctx.font = 'bold 22px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`Dear ${offer.studentName},`, 104, 654);

  if (offer.programType === 'Internship') {
    ctx.fillStyle = '#334155';
    ctx.font = '22px "Times New Roman", Times, Georgia, serif';
    let y = wrapCanvasText(
      ctx,
      `We are pleased to offer you an official Internship opportunity in ${offer.programTitle} with GenZ Ideology (MSME Reg: ${MSME_REG_NO}). Following the review of your profile, we are delighted to welcome you to our mentored project ecosystem.`,
      104,
      714,
      W - 208,
      36
    );

    y = wrapCanvasText(
      ctx,
      `Your internship will commence on ${offer.startDate} for a duration of ${offer.duration} in ${offer.mode} mode. Throughout this tenure, you will work under dedicated mentorship on structured engineering milestones and real-world deliverables.`,
      104,
      y + 62,
      W - 208,
      36
    );

    if (offer.note) {
      y = wrapCanvasText(ctx, offer.note, 104, y + 62, W - 208, 36);
    }

    if (offer.stipendOrPerks) {
      y = wrapCanvasText(
        ctx,
        `Deliverables & Perks: ${offer.stipendOrPerks}.`,
        104,
        y + 62,
        W - 208,
        36
      );
    }

    ctx.fillStyle = '#475569';
    ctx.font = '21px "Times New Roman", Times, Georgia, serif';
    wrapCanvasText(ctx, pres.closingClause, 104, y + 66, W - 208, 34);
  } else {
    ctx.fillStyle = '#334155';
    ctx.font = '21px "Times New Roman", Times, Georgia, serif';
    let y = wrapCanvasText(
      ctx,
      `We are pleased to extend an official offer for ${offer.programTitle} (${pres.categoryLabel}) at GenZ Ideology (MSME Reg: ${MSME_REG_NO}).`,
      104,
      700,
      W - 208,
      33
    );

    y = wrapCanvasText(ctx, offer.note, 104, y + 44, W - 208, 33);

    // Clean 5-Row Offer Summary Table (Course / Job)
    const boxY = Math.max(y + 46, 890);
    const rows = [
      [pres.roleLabel, offer.programTitle],
      [pres.durationLabel, offer.duration],
      ['Mode / Schedule', offer.mode],
      [pres.dateLabel, offer.startDate],
      [pres.perksLabel, offer.stipendOrPerks]
    ];

    const rowH = 58;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(104, boxY, W - 208, 52 + rows.length * rowH);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(104, boxY, W - 208, 52 + rows.length * rowH);

    ctx.fillStyle = '#07122b';
    ctx.fillRect(104, boxY, W - 208, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
    ctx.fillText('OFFER SUMMARY', 128, boxY + 32);

    rows.forEach(([k, v], idx) => {
      const ry = boxY + 52 + idx * rowH;
      if (idx % 2 === 1) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(106, ry, W - 212, rowH);
      }
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(104, ry + rowH);
      ctx.lineTo(W - 104, ry + rowH);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 17px "Times New Roman", Times, Georgia, serif';
      ctx.fillText(k, 128, ry + 35);

      ctx.fillStyle = '#07122b';
      ctx.font = 'bold 18px "Times New Roman", Times, Georgia, serif';
      ctx.fillText(String(v || '').slice(0, 68), 430, ry + 35);
    });

    const closingY = boxY + 94 + rows.length * rowH;
    ctx.fillStyle = '#475569';
    ctx.font = '20px "Times New Roman", Times, Georgia, serif';
    wrapCanvasText(ctx, pres.closingClause, 104, closingY, W - 208, 31);
  }

  // Clean Uncluttered Footer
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

  ctx.strokeStyle = '#94a3b8';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(104, footerY + 196);
  ctx.lineTo(390, footerY + 196);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#64748b';
  ctx.font = '14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`CANDIDATE ACCEPTANCE (${offer.studentName})`, 104, footerY + 220);

  // Pure Transparent Navy Stamp Seal
  drawOfficialSealImage(ctx, sealNavyImg, W / 2 - 20, footerY + 104, 96, 'light');

  // Official Gold & Black MSME Logo + Verification Offer QR
  const qrY = footerY + 24;
  if (msmeLogoImg) {
    const logoH = 132;
    const logoW = Math.round(logoH * (1024 / 810));
    const logoX = W - 266 - logoW - 24;
    ctx.drawImage(msmeLogoImg, logoX, qrY + 4, logoW, logoH);
  }

  const offerQrX = W - 246;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(offerQrX - 4, qrY - 4, 144, 144);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(offerQrX - 4, qrY - 4, 144, 144);
  if (offerQrImg) ctx.drawImage(offerQrImg, offerQrX, qrY, 136, 136);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 13px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('OFFER QR', offerQrX + 68, qrY + 162);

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
  link.download = `GenZ-OfferLetter-${offer.offerId}-A4-Portrait.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
