import React from 'react';

export const MSME_REG_NO = 'UDYAM-TN-20-0268169';

/**
 * Vector Government of India / Ministry of MSME recognition emblem + Udyam registration badge.
 */
export function MsmeGovBadge({ theme = 'dark', className = '' }) {
  const isLight = theme === 'light';

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl border ${
        isLight
          ? 'bg-slate-50 border-slate-300 text-slate-900 shadow-sm'
          : 'bg-[#071430]/90 border-cyanAurora/40 text-white shadow-[0_0_18px_rgba(56,232,255,0.16)]'
      } ${className}`}
    >
      {/* Govt. of India / Ashoka Chakra Crest SVG */}
      <svg className="w-8 h-8 shrink-0" viewBox="0 0 48 48" fill="none" aria-label="Government of India MSME Emblem">
        <circle
          cx="24"
          cy="24"
          r="21"
          fill={isLight ? '#ffffff' : '#03081a'}
          stroke={isLight ? '#1e3a8a' : '#38e8ff'}
          strokeWidth="1.6"
        />
        {/* Tricolor top/bottom micro arcs */}
        <path d="M11 11C15 7.2 19.3 5.5 24 5.5C28.7 5.5 33 7.2 37 11" stroke="#f97316" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M11 37C15 40.8 19.3 42.5 24 42.5C28.7 42.5 33 40.8 37 37" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />

        {/* Simplified Lion Capital / Emblem Pillar */}
        <path
          d="M21 15C21 13.3 22.3 12 24 12C25.7 12 27 13.3 27 15V22H21V15Z"
          fill={isLight ? '#1e3a8a' : '#e2e8f0'}
        />
        <circle cx="18.5" cy="17" r="2.2" fill={isLight ? '#1e3a8a' : '#cbd5e1'} />
        <circle cx="29.5" cy="17" r="2.2" fill={isLight ? '#1e3a8a' : '#cbd5e1'} />
        <rect x="17" y="22.5" width="14" height="2.4" rx="1.2" fill={isLight ? '#1e3a8a' : '#38e8ff'} />

        {/* Ashoka Chakra */}
        <circle cx="24" cy="30.5" r="4.3" stroke={isLight ? '#1d4ed8' : '#38e8ff'} strokeWidth="1.3" />
        <circle cx="24" cy="30.5" r="1" fill={isLight ? '#1d4ed8' : '#38e8ff'} />
        <path
          d="M24 26.2V34.8M19.7 30.5H28.3M21 27.5L27 33.5M27 27.5L21 33.5"
          stroke={isLight ? '#1d4ed8' : '#38e8ff'}
          strokeWidth="0.9"
        />
      </svg>

      <div className="text-left leading-tight">
        <div className={`text-[9px] font-bold uppercase tracking-[0.14em] ${isLight ? 'text-blue-900' : 'text-cyanAurora'}`}>
          Govt. of India &bull; MSME Reg.
        </div>
        <div className={`text-[11px] font-bold tracking-wider ${isLight ? 'text-slate-900' : 'text-white'}`}>
          {MSME_REG_NO}
        </div>
        <div className={`text-[8.5px] uppercase tracking-wider ${isLight ? 'text-slate-600' : 'text-silverDim'}`}>
          Ministry of MSME Verified
        </div>
      </div>
    </div>
  );
}

/**
 * Official GenZ Ideology circular MSME seal rendered from /gz-seal.jpg.
 */
export function OfficialGzSeal({ theme = 'dark', sizeClass = 'w-24 h-24 sm:w-28 sm:h-28' }) {
  if (theme === 'light') {
    return (
      <div className={`${sizeClass} relative flex items-center justify-center select-none`}>
        <img
          src="/gz-seal.jpg"
          alt="GenZ Ideology Official MSME Seal"
          className="w-full h-full object-contain rounded-full mix-blend-multiply"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} relative rounded-full p-1 bg-white border-2 border-cyanAurora shadow-[0_0_22px_rgba(56,232,255,0.35)] overflow-hidden flex items-center justify-center select-none`}
    >
      <img
        src="/gz-seal.jpg"
        alt="GenZ Ideology Official MSME Seal"
        className="w-full h-full object-cover rounded-full"
      />
    </div>
  );
}

/**
 * Dual QR Box rendering both Verification QR and Uploaded MSME Udyam QR.
 */
export function MsmeQrBadge({ theme = 'dark', sizeClass = 'w-20 h-20' }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`p-1 bg-white rounded-lg border-2 ${
          theme === 'light' ? 'border-blue-900/70' : 'border-cyanAurora shadow-[0_0_16px_rgba(56,232,255,0.24)]'
        }`}
      >
        <img src="/msme-qr.png" alt="MSME Udyam Verification QR" className={`${sizeClass} object-contain block`} />
      </div>
      <span
        className={`text-[9px] font-bold uppercase tracking-[0.14em] ${
          theme === 'light' ? 'text-blue-900' : 'text-cyanAurora'
        }`}
      >
        MSME QR
      </span>
    </div>
  );
}
