export const MSME_REG_NO = 'UDYAM-TN-20-0268169';

const OFFER_TYPE_PRESENTATION = {
  Job: {
    headline: 'EMPLOYMENT OFFER LETTER',
    categoryLabel: 'Employment / Job Offer',
    roleLabel: 'Designation / Role',
    dateLabel: 'Joining Date',
    durationLabel: 'Employment Type',
    perksLabel: 'Compensation & Benefits',
    closingClause:
      'Please sign and return a copy of this letter or reply via email to confirm your acceptance on or before your joining date.'
  },
  Course: {
    headline: 'COURSE ADMISSION OFFER LETTER',
    categoryLabel: 'Course Enrollment Offer',
    roleLabel: 'Course Program',
    dateLabel: 'Start Date',
    durationLabel: 'Duration',
    perksLabel: 'Curriculum & Benefits',
    closingClause:
      'Upon completing all guided modules and assessments, GenZ Ideology will issue an official QR-verified Course Certificate.'
  },
  Internship: {
    headline: 'INTERNSHIP OFFER LETTER',
    categoryLabel: 'Mentored Internship',
    roleLabel: 'Internship Track',
    dateLabel: 'Start Date',
    durationLabel: 'Duration',
    perksLabel: 'Deliverables & Perks',
    closingClause:
      'Upon completing your assigned milestones and evaluations, GenZ Ideology will award an official QR-verified Internship Certificate.'
  }
};

export function getOfferPresentation(programType) {
  return OFFER_TYPE_PRESENTATION[programType] || OFFER_TYPE_PRESENTATION.Internship;
}

export function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let curY = y;
  for (let n = 0; n < words.length; n += 1) {
    const testLine = `${line}${words[n]} `;
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = `${words[n]} `;
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, curY);
  return curY;
}

export function drawFourPointStar(ctx, cx, cy, r) {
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
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.6, '#38e8ff');
  g.addColorStop(1, '#0072ff');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the transparent navy or silver-cyan MSME circular stamp cleanly on Canvas.
 */
export function drawOfficialSealImage(ctx, sealImg, cx, cy, radius, mode = 'dark') {
  ctx.save();
  if (sealImg) {
    const d = radius * 2;
    ctx.drawImage(sealImg, cx - d / 2, cy - d / 2, d, d);
    ctx.restore();
    return;
  }

  ctx.strokeStyle = mode === 'dark' ? '#38e8ff' : '#0a204a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = mode === 'dark' ? '#38e8ff' : '#0a204a';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', cx, cy - 12);
  ctx.font = 'bold 11px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(MSME_REG_NO, cx, cy + 12);
  ctx.restore();
}

/**
 * Draws the clean State Emblem of India + Ministry of MSME Udyam registration lockup on Canvas.
 */
export function drawMsmeGovBadge(ctx, emblemImg, x, y, w, h, mode = 'dark') {
  ctx.save();
  const isLight = mode === 'light';

  ctx.fillStyle = isLight ? 'rgba(248, 250, 252, 0.92)' : 'rgba(7, 20, 48, 0.6)';
  ctx.strokeStyle = isLight ? '#cbd5e1' : 'rgba(56, 232, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  const padY = h * 0.12;
  const imgH = h - padY * 2;
  const imgW = imgH * (164 / 280);
  if (emblemImg) {
    ctx.drawImage(emblemImg, x + 14, y + padY, imgW, imgH);
  }

  const tx = x + 26 + imgW;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = isLight ? '#1e3a8a' : '#38e8ff';
  ctx.font = `bold ${Math.round(h * 0.16)}px "Times New Roman", Times, Georgia, serif`;
  ctx.fillText('GOVT. OF INDIA • MSME', tx, y + h * 0.34);

  ctx.fillStyle = isLight ? '#0f172a' : '#ffffff';
  ctx.font = `bold ${Math.round(h * 0.20)}px "Times New Roman", Times, Georgia, serif`;
  ctx.fillText(MSME_REG_NO, tx, y + h * 0.62);

  const barY = y + h * 0.76;
  ctx.fillStyle = '#f97316';
  ctx.fillRect(tx, barY, 20, 3);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(tx + 22, barY, 20, 3);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(tx + 44, barY, 20, 3);

  ctx.restore();
}

/**
 * Triggers browser print with explicit A4 portrait or A4 landscape @page orientation.
 */
export function printA4Document(orientation = 'portrait') {
  const mode = orientation === 'landscape' ? 'landscape' : 'portrait';
  const existing = document.querySelector('style[data-a4-print="true"]');
  if (existing) existing.remove();

  const style = document.createElement('style');
  style.setAttribute('data-a4-print', 'true');
  style.textContent = `@media print { @page { size: A4 ${mode}; margin: 0; } }`;
  document.head.appendChild(style);
  document.body.dataset.printMode = mode;

  const cleanup = () => {
    delete document.body.dataset.printMode;
    style.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}
