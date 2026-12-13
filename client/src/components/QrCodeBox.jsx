import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrCodeBox({ value, size = 90, className = '' }) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let active = true;
    if (!value) return;
    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      color: { dark: '#0b1e3b', light: '#ffffff' },
      errorCorrectionLevel: 'H'
    })
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!src) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-white flex items-center justify-center text-[10px] text-slate-500 ${className}`}
      >
        QR
      </div>
    );
  }

  return <img src={src} alt={`QR Code for ${value}`} width={size} height={size} className={`block ${className}`} />;
}
