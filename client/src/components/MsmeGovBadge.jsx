import React from 'react';

export const MSME_REG_NO = 'UDYAM-TN-20-0268169';

/**
 * Clean State Emblem of India + Ministry of MSME Udyam verification lockup.
 */
export function MsmeGovBadge({ theme = 'dark', compact = false, className = '' }) {
  const isLight = theme === 'light';

  return (
    <div
      className={`inline-flex items-center ${compact ? 'gap-2 px-2 py-1' : 'gap-2.5 px-2.5 py-1.5'} rounded-lg ${
        isLight
          ? 'bg-slate-50/90 border border-slate-200 text-slate-900'
          : 'bg-[#071430]/60 border border-cyanAurora/25 text-white'
      } ${className}`}
    >
      <img
        src={isLight ? '/gov-emblem.png' : '/gov-emblem-light.png'}
        alt="State Emblem of India"
        className={`${compact ? 'w-5 h-8' : 'w-6 h-10'} object-contain shrink-0 select-none`}
      />
      <div className="text-left leading-tight">
        <div
          className={`${compact ? 'text-[7.5px]' : 'text-[8.5px]'} font-bold uppercase tracking-[0.12em] ${
            isLight ? 'text-blue-900' : 'text-cyanAurora'
          }`}
        >
          Govt. of India &bull; MSME
        </div>
        <div className={`${compact ? 'text-[9.5px]' : 'text-[10.5px]'} font-bold tracking-wider mt-0.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>
          {MSME_REG_NO}
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <span className="h-[2px] w-2.5 bg-orange-500 rounded-full" />
          <span className="h-[2px] w-2.5 bg-slate-200 rounded-full" />
          <span className="h-[2px] w-2.5 bg-emerald-600 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Pure transparent GenZ Ideology MSME circular seal stamp.
 */
export function OfficialGzSeal({ theme = 'dark', sizeClass = 'w-20 h-20 sm:w-24 sm:h-24' }) {
  return (
    <div className={`${sizeClass} relative flex items-center justify-center select-none`}>
      <img
        src={theme === 'light' ? '/gz-seal-navy.png' : '/gz-seal-light.png'}
        alt="GenZ Ideology Official MSME Seal"
        className="w-full h-full object-contain drop-shadow-[0_2px_10px_rgba(56,232,255,0.18)]"
      />
    </div>
  );
}

/**
 * Compact MSME Udyam Verification QR tile.
 */
export function MsmeLogoBadge({ theme = 'light', heightClass = 'h-14' }) {
  return (
    <div className="flex flex-col items-center justify-end">
      <div
        className={`px-2 py-1 rounded-md ${
          theme === 'dark' ? 'bg-white/95 border border-cyanAurora/50 shadow-sm' : ''
        }`}
      >
        <img
          src="/msme-logo.png"
          alt="Ministry of MSME — Micro, Small & Medium Enterprises"
          className={`${heightClass} w-auto object-contain block`}
        />
      </div>
    </div>
  );
}

export function MsmeQrBadge({ theme = 'light', sizeClass = 'h-14' }) {
  return <MsmeLogoBadge theme={theme} heightClass={sizeClass} />;
}
