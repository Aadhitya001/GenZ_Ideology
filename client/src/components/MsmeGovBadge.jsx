import React from 'react';

export const MSME_REG_NO = 'UDYAM-TN-20-0268169';

/**
 * Official State Emblem of India + Ministry of MSME Udyam verification badge.
 */
export function MsmeGovBadge({ theme = 'dark', className = '' }) {
  const isLight = theme === 'light';

  return (
    <div
      className={`inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border ${
        isLight
          ? 'bg-white border-slate-300 text-slate-900 shadow-sm'
          : 'bg-[#071430]/92 border-cyanAurora/45 text-white shadow-[0_0_20px_rgba(56,232,255,0.16)]'
      } ${className}`}
    >
      <img
        src={isLight ? '/gov-emblem.png' : '/gov-emblem-light.png'}
        alt="State Emblem of India - Satyameva Jayate"
        className="w-8 h-12 object-contain shrink-0 select-none"
      />
      <div className="text-left leading-tight">
        <div className={`text-[9px] font-bold uppercase tracking-[0.14em] ${isLight ? 'text-blue-900' : 'text-cyanAurora'}`}>
          Govt. of India &bull; Ministry of MSME
        </div>
        <div className={`text-[11.5px] font-bold tracking-wider mt-0.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
          {MSME_REG_NO}
        </div>
        <div className="flex items-center gap-1 mt-1">
          <span className="h-[2px] w-4 bg-orange-500 rounded-full" />
          <span className="h-[2px] w-4 bg-slate-200 rounded-full" />
          <span className="h-[2px] w-4 bg-emerald-600 rounded-full" />
          <span className={`text-[8px] uppercase tracking-wider ml-1 ${isLight ? 'text-slate-600' : 'text-silverDim'}`}>
            Udyam Registered
          </span>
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
 * Uploaded MSME Udyam Verification QR badge.
 */
export function MsmeQrBadge({ theme = 'dark', sizeClass = 'w-20 h-20' }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`p-1 bg-white rounded-lg border-2 ${
          theme === 'light' ? 'border-slate-800' : 'border-cyanAurora shadow-[0_0_16px_rgba(56,232,255,0.24)]'
        }`}
      >
        <img src="/msme-qr.png" alt="MSME Udyam Verification QR" className={`${sizeClass} object-contain block`} />
      </div>
      <span
        className={`text-[9px] font-bold uppercase tracking-[0.12em] ${
          theme === 'light' ? 'text-slate-800' : 'text-cyanAurora'
        }`}
      >
        MSME QR
      </span>
    </div>
  );
}
