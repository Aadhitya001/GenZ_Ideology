export const MSME_REG_NO = 'UDYAM-TN-20-0268169';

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
 * Draws /gz-seal.jpg cleanly as an authentic circular MSME rubber stamp.
 */
export function drawOfficialSealImage(ctx, sealImg, cx, cy, radius, mode = 'dark') {
  ctx.save();
  if (sealImg) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    if (mode === 'dark') {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#38e8ff';
      ctx.stroke();
    }
    ctx.clip();
    if (mode === 'light') {
      ctx.globalCompositeOperation = 'multiply';
    }
    const d = radius * 2.12;
    ctx.drawImage(sealImg, cx - d / 2, cy - d / 2, d, d);
    ctx.restore();
    return;
  }

  // Geometric fallback seal
  ctx.strokeStyle = mode === 'dark' ? '#38e8ff' : '#1e3a8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = mode === 'dark' ? '#38e8ff' : '#1e3a8a';
  ctx.font = 'bold 14px "Times New Roman", Times, Georgia, serif';
  ctx.fillText('GENZ IDEOLOGY', cx, cy - 12);
  ctx.font = 'bold 11px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(MSME_REG_NO, cx, cy + 12);
  ctx.restore();
}

/**
 * Draws the Ministry of MSME / Government of India emblem & Udyam badge on Canvas.
 */
export function drawMsmeGovBadge(ctx, x, y, w, h, mode = 'dark') {
  ctx.save();
  const isLight = mode === 'light';

  ctx.fillStyle = isLight ? '#f8fafc' : 'rgba(7, 20, 48, 0.92)';
  ctx.strokeStyle = isLight ? '#1e3a8a' : '#38e8ff';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Emblem Circle on left
  const ecx = x + h * 0.48;
  const ecy = y + h * 0.5;
  const er = h * 0.34;
  ctx.beginPath();
  ctx.arc(ecx, ecy, er, 0, Math.PI * 2);
  ctx.fillStyle = isLight ? '#ffffff' : '#03081a';
  ctx.fill();
  ctx.strokeStyle = isLight ? '#1e3a8a' : '#38e8ff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tricolor accent arcs
  ctx.beginPath();
  ctx.arc(ecx, ecy, er - 3, -Math.PI * 0.82, -Math.PI * 0.18);
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ecx, ecy, er - 3, Math.PI * 0.18, Math.PI * 0.82);
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Ashoka Pillar + Chakra motif
  ctx.fillStyle = isLight ? '#1e3a8a' : '#e2e8f0';
  ctx.fillRect(ecx - er * 0.24, ecy - er * 0.45, er * 0.48, er * 0.42);
  ctx.strokeStyle = isLight ? '#1d4ed8' : '#38e8ff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(ecx, ecy + er * 0.28, er * 0.22, 0, Math.PI * 2);
  ctx.stroke();

  // Text block
  const tx = x + h * 0.94;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = isLight ? '#1e3a8a' : '#38e8ff';
  ctx.font = `bold ${Math.round(h * 0.17)}px "Times New Roman", Times, Georgia, serif`;
  ctx.fillText('GOVT. OF INDIA • MSME REG.', tx, y + h * 0.33);

  ctx.fillStyle = isLight ? '#0f172a' : '#ffffff';
  ctx.font = `bold ${Math.round(h * 0.21)}px "Times New Roman", Times, Georgia, serif`;
  ctx.fillText(MSME_REG_NO, tx, y + h * 0.61);

  ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
  ctx.font = `${Math.round(h * 0.15)}px "Times New Roman", Times, Georgia, serif`;
  ctx.fillText('MINISTRY OF MSME VERIFIED', tx, y + h * 0.84);

  ctx.restore();
}
