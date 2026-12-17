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

export function IdCardFront({ card, compact = false }) {
  const isActive = card.status === 'Active';
  const verifyUrl = getIdCardUrl(card.employeeId);

  return (
    <div
      data-doc-sheet="idcard-front"
      className={`relative shrink-0 ${
        compact ? 'w-[280px]' : 'w-[320px] sm:w-[335px]'
      } aspect-[54/86] rounded-2xl bg-white text-slate-900 border-[3px] border-[#0a1d4e] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col justify-between select-none`}
    >
      {/* Subtle Centered Watermark */}
      <img
        src="/gz-seal-navy.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-48 h-48 object-contain opacity-[0.04]"
      />

      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div className="border-4 border-red-600 text-red-600 text-2xl font-bold px-5 py-1.5 -rotate-12 bg-white/92 tracking-widest shadow-lg">
            INACTIVE
          </div>
        </div>
      )}

      {/* Top Navy Brand Header */}
      <div className="relative z-10 bg-[#07122b] px-4 py-3 border-b-[3px] border-[#0284c7] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-full bg-[#020519] border border-cyanAurora/60 overflow-hidden flex items-center justify-center">
            <img
              src="/logo-genz.jpg"
              alt="GenZ Ideology"
              className="w-full h-full object-cover scale-[1.22] translate-y-[4%]"
            />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold tracking-[0.14em] uppercase text-white leading-none truncate">
              GenZ Ideology
            </div>
            <div className="text-[7.5px] uppercase tracking-[0.16em] text-cyanAurora font-bold mt-1 truncate">
              From Conversation to Creation
            </div>
          </div>
        </div>

        <span
          className={`shrink-0 px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-wider border ${
            isActive
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
              : 'bg-red-950/90 text-red-300 border-red-400/60'
          }`}
        >
          &#9679; {card.status}
        </span>
      </div>

      {/* Clean White Centerpiece */}
      <div className="relative z-10 px-4 pt-3 pb-2 flex-1 flex flex-col items-center justify-center text-center gap-2">
        {/* Employee Photo or Monogram */}
        <div className="w-24 h-24 rounded-2xl border-[2.5px] border-[#0a1d4e] overflow-hidden shadow-md bg-gradient-to-br from-[#07122b] to-[#1e3a8a] flex items-center justify-center shrink-0">
          {card.photoDataUrl ? (
            <img src={card.photoDataUrl} alt={card.fullName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-2xl font-bold text-white tracking-wider">{getInitials(card.fullName)}</span>
          )}
        </div>

        <div className="space-y-0.5 w-full">
          <h3 className="text-lg font-bold text-[#07122b] leading-tight truncate px-1">
            {card.fullName || 'Employee Name'}
          </h3>
          <div className="text-[10.5px] uppercase tracking-[0.15em] text-[#0284c7] font-bold truncate px-1">
            {card.designation || 'Designation'}
          </div>
          <div className="inline-block mt-1 px-3 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-[9.5px] font-semibold text-slate-700">
            {card.department || 'Engineering & Mentorship'}
          </div>
        </div>

        {/* Clean 2x2 Key Info Grid */}
        <div className="w-full grid grid-cols-2 gap-1.5 pt-1 text-left">
          {[
            { label: 'Employee ID', value: card.employeeId, accent: true },
            { label: 'Role Type', value: card.employmentType || 'Full-Time' },
            { label: 'Joined', value: card.joiningDate },
            { label: 'Valid Thru', value: card.validThru }
          ].map((cell) => (
            <div key={cell.label} className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5">
              <div className="text-[7.5px] uppercase tracking-[0.14em] text-slate-500 font-bold">{cell.label}</div>
              <div
                className={`text-[10.5px] font-bold mt-0.5 truncate ${
                  cell.accent ? 'text-[#0284c7]' : 'text-[#07122b]'
                }`}
              >
                {cell.value || '—'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Crisp Signature & Verification QR Footer */}
      <div className="relative z-10 px-4 py-2.5 border-t border-slate-200 bg-slate-50/70 flex items-end justify-between gap-2">
        <div>
          <div className="w-28 border-b border-[#0284c7] pb-0.5 font-bold italic text-sm text-[#07122b]">
            GenZ Ideology
          </div>
          <div className="text-[7.5px] uppercase tracking-[0.14em] text-[#0369a1] font-bold mt-0.5">
            Authorized Signatory
          </div>
          <div className="text-[7.5px] font-bold text-[#07122b]">MSME: {MSME_REG_NO}</div>
        </div>

        <div className="flex flex-col items-center">
          <div className="p-0.5 bg-white border border-[#0a1d4e] rounded">
            <QrCodeBox value={verifyUrl} size={46} />
          </div>
          <span className="text-[6.5px] uppercase tracking-[0.12em] font-bold text-[#0369a1] mt-0.5">
            Scan Verify
          </span>
        </div>
      </div>
    </div>
  );
}

export function IdCardBack({ card, settings }) {
  return (
    <div
      data-doc-sheet="idcard-back"
      className="relative shrink-0 w-[320px] sm:w-[335px] aspect-[54/86] rounded-2xl bg-white text-slate-900 border-[3px] border-[#0a1d4e] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Top Smart Stripe Header */}
      <div className="mt-4 bg-[#07122b] px-4 py-2.5 text-center border-y-2 border-[#0284c7]">
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
          Official Staff Credential
        </div>
        <div className="text-[9px] text-cyanAurora font-semibold tracking-wider mt-0.5">
          Card ID: {card.employeeId}
        </div>
      </div>

      {/* Contact & Emergency Details */}
      <div className="px-4 py-3 flex-1 flex flex-col justify-between gap-2">
        <div className="rounded-xl bg-slate-50 border border-slate-200 divide-y divide-slate-200 text-left">
          {[
            { label: 'Employee Name', value: card.fullName },
            { label: 'Official Email', value: card.email || 'staff@genzideology.com' },
            { label: 'Contact Phone', value: card.phone || settings?.phoneDisplay || '+91 90435 77343' },
            { label: 'Blood Group', value: card.bloodGroup || 'On File' }
          ].map((row) => (
            <div key={row.label} className="px-3 py-1.5">
              <div className="text-[7.5px] uppercase tracking-[0.14em] text-slate-500 font-bold">{row.label}</div>
              <div className="text-[11px] font-bold text-[#07122b] truncate">{row.value}</div>
            </div>
          ))}
        </div>

        {/* Official Seal + MSME Emblem */}
        <div className="flex items-center justify-center gap-5 py-1">
          <OfficialGzSeal theme="light" sizeClass="w-20 h-20" />
          <MsmeLogoBadge theme="light" heightClass="h-14" />
        </div>

        {/* Property & Verification Clause */}
        <div className="text-center border-t border-slate-200 pt-2">
          <div className="text-[8px] uppercase tracking-[0.16em] font-bold text-[#07122b]">
            Instructions &amp; Verification
          </div>
          <p className="text-[9px] text-slate-600 leading-relaxed mt-1">
            This virtual employee card is issued by GenZ Ideology. Scan the front QR code to verify active staff status online.
          </p>
        </div>
      </div>

      {/* Bottom Studio Contact Band */}
      <div className="bg-[#07122b] text-center px-3 py-2.5 border-t-2 border-[#0284c7]">
        <div className="text-[8.5px] font-bold uppercase tracking-[0.15em] text-white">
          GenZ Ideology &bull; Attur, Salem, Tamil Nadu
        </div>
        <div className="text-[8px] text-slate-300 mt-0.5">
          {settings?.phoneDisplay || '+91 90435 77343'} &bull; {settings?.email || 'genzideology786@gmail.com'}
        </div>
      </div>
    </div>
  );
}

export default function IdCardModal({ idCard, settings, onClose, onToast }) {
  const [viewMode, setViewMode] = useState('both'); // 'both' | 'front' | 'back'

  if (!idCard) return null;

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
      onToast('Employee ID verify URL copied!');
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
              Official Staff ID Card &mdash; <span className="text-cyanAurora">{idCard.employeeId}</span>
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

      {/* Print Sheet */}
      <div id="print-idcard-root">
        <div className="flex flex-wrap items-center justify-center gap-8 p-6">
          <IdCardFront card={idCard} />
          <IdCardBack card={idCard} settings={settings} />
        </div>
      </div>
    </>
  );
}
