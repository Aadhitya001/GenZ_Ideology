import React, { useId } from 'react';

export default function GzLogo({
  className = 'w-11 h-11',
  variant = 'emblem', // 'emblem' (cropped exact JPG for badges) | 'full' (full exact JPG for hero) | 'vector' (SVG for white certificates)
  bg = '#0b1e3b',
  ringColor = '#1d4ed8'
}) {
  const uid = useId().replace(/:/g, '');

  if (variant === 'full') {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <img
          src="/logo-genz.jpg"
          alt="GenZ Ideology Official Logo"
          className="w-full h-full object-contain mix-blend-screen select-none pointer-events-none"
          style={{
            WebkitMaskImage: 'radial-gradient(circle at center, black 46%, transparent 68%)',
            maskImage: 'radial-gradient(circle at center, black 46%, transparent 68%)',
            filter: 'brightness(0.96) contrast(1.26) saturate(1.18)'
          }}
        />
      </div>
    );
  }

  if (variant === 'emblem') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-full border border-cyanAurora/45 bg-[#030616] shadow-[0_0_18px_rgba(56,232,255,0.35)] ${className}`}
      >
        <img
          src="/logo-genz.jpg"
          alt="GenZ Ideology Logo"
          className="w-full h-full object-cover scale-[1.38] translate-y-[4%] mix-blend-screen select-none pointer-events-none"
          style={{ filter: 'contrast(1.1) saturate(1.15)' }}
        />
      </div>
    );
  }

  // Vector SVG matched to the exact slanted beveled GZ + tilted orbit + top-right 4-point star (for crisp white print/PDF certificates)
  return (
    <svg className={className} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="GenZ Ideology Vector Logo">
      <defs>
        <linearGradient id={`silver-${uid}`} x1="18" y1="20" x2="68" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id={`cyan-${uid}`} x1="48" y1="30" x2="96" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38e8ff" />
          <stop offset="55%" stopColor="#0088ff" />
          <stop offset="100%" stopColor="#0044cc" />
        </linearGradient>
        <linearGradient id={`orbit-${uid}`} x1="8" y1="78" x2="112" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38e8ff" />
          <stop offset="50%" stopColor="#0088ff" />
          <stop offset="100%" stopColor="#38e8ff" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill={bg} stroke={ringColor} strokeWidth="2.6" />
      {/* Back half of tilted orbital ring */}
      <ellipse cx="60" cy="62" rx="48" ry="18" transform="rotate(-21 60 62)" stroke={`url(#orbit-${uid})`} strokeWidth="2.2" strokeOpacity="0.88" />
      {/* Slanted Metallic Silver G */}
      <path
        d="M57 25C40 25 26 39 24 58C22 76 34 89 53 89C56 89 59 88.5 62 87.5L65 78C61.5 79.5 58 80 54 80C41 80 33 71 34.5 58C36 44 45.5 34 58.5 34C64 34 68.5 35.8 72 39L77.5 31C72 26.8 65 25 57 25ZM47 52L43 61H56L52 72H61L68 52H47Z"
        fill={`url(#silver-${uid})`}
      />
      {/* Slanted Electric Blue Z */}
      <path
        d="M61 42H96L71 78H93L89 87H52L77 51H57L61 42Z"
        fill={`url(#cyan-${uid})`}
        stroke="#030616"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Top-Right 4-Point Star Sparkle */}
      <path d="M92 17L94.4 24.6L102 27L94.4 29.4L92 37L89.6 29.4L82 27L89.6 24.6L92 17Z" fill="#ffffff" />
    </svg>
  );
}
