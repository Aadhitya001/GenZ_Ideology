import React, { useState } from 'react';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeLogoBadge, OfficialGzSeal } from './MsmeGovBadge';
import { downloadIdCardPNG, getIdCardUrl } from '../utils/idCardCanvas';

function getInitials(name) {
  const parts = String(name || 'GZ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

function isInternCard(card) {
  return (
    card?.cardType === 'Intern' ||
    String(card?.employeeId || '').toUpperCase().startsWith('GZI-INT')
  );
}

function SecurityBarcode({ code }) {
  const seed = String(code || 'GZI-2026-101');
  const bars = [];
  for (let i = 0; i < 34; i += 1) {
    const ch = seed.charCodeAt(i % seed.length);
    const w = (ch + i) % 3 === 0 ? 3 : (ch + i) % 2 === 0 ? 2 : 1;
    bars.push(w);
  }
  return (
    <div className="flex items-center justify-center gap-[1.5px] h-5 px-2 select-none" aria-hidden="true">
      {bars.map((w, idx) => (
        <span
          key={idx}
          className="bg-[#07122b] h-full block rounded-[0.5px]"
          style={{ width: `${w}px`, opacity: idx % 5 === 0 ? 0.95 : 0.72 }}
        />
      ))}
    </div>
  );
}

export function IdCardFront({ card }) {
  const isActive = card.status === 'Active';
  const isIntern = isInternCard(card);
  const verifyUrl = getIdCardUrl(card.employeeId);

  const headerBg = isIntern
    ? 'bg-gradient-to-r from-[#0c4a6e] via-[#0e7490] to-[#0284c7]'
    : 'bg-[#07122b]';
  const accentText = isIntern ? 'text-[#0e7490]' : 'text-[#1e3a8a]';
  const borderCol = isIntern ? 'border-[#0e7490]' : 'border-[#0a1d4e]';
  const pillBg = isIntern
    ? 'bg-[#0284c7] text-white border-[#0284c7]'
    : 'bg-[#0f172a] text-cyanAurora border-[#1e3a8a]';

  return (
    <div
      data-doc-sheet="idcard-front"
      className={`relative shrink-0 w-[336px] sm:w-[348px] h-[552px] rounded-2xl bg-white text-slate-900 border-[2.5px] ${borderCol} shadow-[0_24px_60px_rgba(0,0,0,0.55)] flex flex-col justify-between overflow-hidden select-none`}
    >
      {/* Left vertical stripe for Intern badge differentiation (MNC style) */}
      {isIntern && (
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#06b6d4] via-[#0284c7] to-[#0c4a6e] z-20" />
      )}

      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div className="border-4 border-red-600 text-red-600 text-2xl font-bold px-5 py-1.5 -rotate-12 bg-white/95 tracking-widest shadow-lg">
            INACTIVE
          </div>
        </div>
      )}

      {/* Corporate Header Band + Lanyard Punch Slot */}
      <div className={`${headerBg} text-white px-5 pt-2.5 pb-3.5 relative z-10 border-b-[3px] border-cyanAurora`}>
        <div className="w-14 h-2 rounded-full bg-white/25 border border-white/40 mx-auto mb-2.5" />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-full bg-[#020519] border border-cyanAurora/60 overflow-hidden flex items-center justify-center">
              <img
                src="/logo-genz.jpg"
                alt="GenZ Ideology"
                className="w-full h-full object-cover scale-[1.22] translate-y-[4%]"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold tracking-[0.1em] uppercase text-white leading-none">
                GenZ Ideology
              </div>
              <div className="text-[8px] uppercase tracking-[0.14em] text-cyanAurora font-semibold mt-1 leading-none">
                From Conversation to Creation
              </div>
            </div>
          </div>

          <span className={`shrink-0 px-2.5 py-1 rounded-full text-[8.5px] font-bold uppercase tracking-[0.16em] border ${pillBg}`}>
            {isIntern ? 'INTERN' : 'EMPLOYEE'}
          </span>
        </div>
      </div>

      {/* Centered Corporate Portrait & Identity */}
      <div className="relative z-10 px-6 py-4 flex-1 flex flex-col items-center justify-between text-center">
        <div className="flex flex-col items-center gap-3 w-full my-auto">
          <div
            className={`w-36 h-40 rounded-xl border-[2.5px] ${borderCol} overflow-hidden shadow-md bg-gradient-to-br from-[#07122b] to-[#1e3a8a] flex items-center justify-center shrink-0`}
          >
            {card.photoDataUrl ? (
              <img src={card.photoDataUrl} alt={card.fullName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold text-white tracking-wider">{getInitials(card.fullName)}</span>
            )}
          </div>

          <div className="space-y-1 w-full">
            <h3 className="text-[20px] font-bold text-[#07122b] leading-tight break-words">
              {card.fullName || (isIntern ? 'Intern Name' : 'Employee Name')}
            </h3>
            <div className={`text-[11px] uppercase tracking-[0.13em] ${accentText} font-bold leading-snug break-words`}>
              {card.designation || (isIntern ? 'Engineering Intern' : 'Software Engineer')}
            </div>
            <div className="text-[11px] font-medium text-slate-500 leading-snug break-words">
              {card.department || 'Engineering & Mentorship'}
            </div>
          </div>
        </div>

        {/* Crisp MNC ID Strip + Micro Barcode */}
        <div className="w-full space-y-2.5 pt-2">
          <div className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 flex items-center justify-between gap-2">
            <span className="text-[9px] uppercase tracking-[0.15em] text-slate-500 font-bold shrink-0">
              {isIntern ? 'Intern ID' : 'Employee ID'}
            </span>
            <span className={`text-[13px] font-bold ${accentText} tracking-wide`}>
              {card.employeeId}
            </span>
          </div>

          <SecurityBarcode code={card.employeeId} />
        </div>
      </div>

      {/* Crisp Footer Signatory & Status */}
      <div className={`relative z-10 px-5 py-2.5 ${headerBg} text-white flex items-center justify-between text-[9px]`}>
        <div>
          <div className="font-bold tracking-[0.12em] uppercase">Authorized Identity</div>
          <div className="text-[8px] text-slate-300">MSME: {MSME_REG_NO}</div>
        </div>
        <div
          className={`px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-wider border ${
            isActive
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-400/50'
              : 'bg-red-950/80 text-red-300 border-red-400/50'
          }`}
        >
          &#9679; {card.status}
        </div>
      </div>
    </div>
  );
}

export function IdCardBack({ card, settings }) {
  const isIntern = isInternCard(card);
  const verifyUrl = getIdCardUrl(card.employeeId);

  const headerBg = isIntern
    ? 'bg-gradient-to-r from-[#0c4a6e] via-[#0e7490] to-[#0284c7]'
    : 'bg-[#07122b]';
  const borderCol = isIntern ? 'border-[#0e7490]' : 'border-[#0a1d4e]';

  return (
    <div
      data-doc-sheet="idcard-back"
      className={`relative shrink-0 w-[336px] sm:w-[348px] h-[552px] rounded-2xl bg-white text-slate-900 border-[2.5px] ${borderCol} shadow-[0_24px_60px_rgba(0,0,0,0.55)] flex flex-col justify-between overflow-hidden select-none`}
    >
      {isIntern && (
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#06b6d4] via-[#0284c7] to-[#0c4a6e] z-20" />
      )}

      {/* Matching Top Accent Bar + Lanyard Slot */}
      <div className={`${headerBg} text-white px-5 pt-2.5 pb-3 text-center border-b-[3px] border-cyanAurora`}>
        <div className="w-14 h-2 rounded-full bg-white/25 border border-white/40 mx-auto mb-2" />
        <div className="text-[11px] font-bold uppercase tracking-[0.18em]">
          {isIntern ? 'Official Intern Credential' : 'Official Employee Credential'}
        </div>
        <div className="text-[9.5px] text-cyanAurora font-semibold tracking-wider mt-0.5">{card.employeeId}</div>
      </div>

      {/* Centered Scannable QR + Compact Verification Details */}
      <div className="px-5 py-3 flex-1 flex flex-col justify-between gap-2.5">
        {/* Scannable Verification QR */}
        <div className="flex flex-col items-center pt-1">
          <div className={`p-1.5 bg-white rounded-xl border-2 ${borderCol} shadow-sm`}>
            <QrCodeBox value={verifyUrl} size={92} />
          </div>
          <span className="text-[8px] uppercase tracking-[0.15em] font-bold text-slate-500 mt-1.5">
            Scan to Verify Active Card
          </span>
        </div>

        {/* Clean 3-Row Info Box */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 divide-y divide-slate-200 text-left">
          <div className="px-3 py-1.5">
            <div className="text-[7.5px] uppercase tracking-[0.14em] text-slate-500 font-bold">Official Email</div>
            <div className="text-[11px] font-bold text-[#07122b] truncate">
              {card.email || (isIntern ? 'intern@genzideology.com' : 'staff@genzideology.com')}
            </div>
          </div>
          <div className="px-3 py-1.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-[7.5px] uppercase tracking-[0.14em] text-slate-500 font-bold">Holder Phone</div>
              <div className="text-[11px] font-bold text-[#07122b]">
                {card.phone || settings?.phoneDisplay || '+91 9043577343'}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[7.5px] uppercase tracking-[0.14em] text-slate-500 font-bold">Blood Group</div>
              <div className="text-[11px] font-bold text-[#07122b]">{card.bloodGroup || 'On File'}</div>
            </div>
          </div>
        </div>

        {/* Authorized Signatory + Official Seal + MSME Emblem */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2">
          <div className="text-left">
            <div className="text-[13px] font-bold italic text-[#07122b] border-b border-[#0284c7] inline-block pr-2">
              GenZ Ideology
            </div>
            <div className="text-[7.5px] uppercase tracking-[0.12em] font-bold text-[#0369a1] mt-0.5">
              Authorized Signatory
            </div>
          </div>
          <OfficialGzSeal theme="light" sizeClass="w-14 h-14" />
          <MsmeLogoBadge theme="light" heightClass="h-9" />
        </div>

        <p className="text-[8.5px] text-slate-500 text-center leading-snug">
          This card remains the property of GenZ Ideology. If found, please return to our corporate desk below.
        </p>
      </div>

      {/* Matching Bottom Return Strip */}
      <div className={`${headerBg} text-center px-3 py-2.5 text-white border-t-2 border-cyanAurora`}>
        <div className="text-[8.5px] font-bold uppercase tracking-[0.14em]">
          GenZ Ideology &bull; Attur, Salem, Tamil Nadu
        </div>
        <div className="text-[8px] text-slate-200 mt-0.5">
          {settings?.phoneDisplay || '+91 9043577343'} / {settings?.secondaryPhoneDisplay || '+91 9965746619'}
        </div>
      </div>
    </div>
  );
}

export default function IdCardModal({ idCard, settings, onClose, onToast }) {
  const [viewMode, setViewMode] = useState('both'); // 'both' | 'front' | 'back'

  if (!idCard) return null;
  const isIntern = isInternCard(idCard);

  const handleDownloadFront = async () => {
    onToast('Rendering High-Res Front ID Card PNG...');
    await downloadIdCardPNG(idCard, settings, 'front');
    onToast('Front ID Card PNG downloaded!');
  };

  const handleDownloadBoth = async () => {
    onToast('Rendering High-Res Front & Back ID Card PNG...');
    await downloadIdCardPNG(idCard, settings, 'both');
    onToast('Front & Back ID Card PNG downloaded!');
  };

  const handleCopy = async () => {
    const url = getIdCardUrl(idCard.employeeId);
    try {
      await navigator.clipboard.writeText(url);
      onToast('ID verification URL copied!');
    } catch {
      onToast(url);
    }
  };

  const handlePrint = () => {
    document.body.dataset.printMode = 'portrait';
    window.print();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
        <div className="holo-card-static w-full max-w-4xl max-h-[95vh] rounded-3xl border border-cyanAurora/50 flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 bg-abyss flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="text-sm sm:text-base font-bold silver-foil-text">
              {isIntern ? 'Official Intern ID Card' : 'Official Employee ID Card'} &mdash;{' '}
              <span className="text-cyanAurora">{idCard.employeeId}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={handleDownloadBoth} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora">
                Download Front &amp; Back PNG
              </button>
              <button onClick={handleDownloadFront} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline">
                Download Front Only
              </button>
              <button onClick={handlePrint} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-white/20 text-silverLight hover:text-white transition">
                Print / Save PDF
              </button>
              <button
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15 transition"
              >
                Copy Verify URL
              </button>
              <button onClick={onClose} className="px-3.5 py-2 rounded-full text-xs font-bold bg-slateDark border border-white/15 text-silverMid hover:text-white">
                Close
              </button>
            </div>
          </div>

          <div className="px-5 pt-4 bg-[#02040a] flex items-center justify-center gap-2">
            {[
              { id: 'both', label: 'Front & Back View' },
              { id: 'front', label: 'Front Side' },
              { id: 'back', label: 'Back Side' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider border transition ${
                  viewMode === m.id
                    ? 'bg-cyanAurora/20 border-cyanAurora text-cyanAurora'
                    : 'border-slate-700 text-silverDim hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-8 overflow-y-auto bg-[#02040a] flex flex-wrap justify-center items-start gap-6">
            {(viewMode === 'both' || viewMode === 'front') && <IdCardFront card={idCard} />}
            {(viewMode === 'both' || viewMode === 'back') && <IdCardBack card={idCard} settings={settings} />}
          </div>
        </div>
      </div>

      <div id="print-idcard-root">
        <div className="flex flex-wrap items-center justify-center gap-8 p-6">
          <IdCardFront card={idCard} />
          <IdCardBack card={idCard} settings={settings} />
        </div>
      </div>
    </>
  );
}
