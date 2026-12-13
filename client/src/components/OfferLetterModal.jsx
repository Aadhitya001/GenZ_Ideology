import React from 'react';
import GzLogo from './GzLogo';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeGovBadge, MsmeQrBadge, OfficialGzSeal } from './MsmeGovBadge';
import { getOfferPresentation, printA4Document } from '../utils/officialBranding';
import { downloadOfferLetterPNG, getOfferUrl } from '../utils/offerLetterCanvas';

function OfferLetterSheet({ offer, settings }) {
  const isActive = offer.status === 'Active';
  const offerUrl = getOfferUrl(offer.offerId);
  const pres = getOfferPresentation(offer.programType);

  return (
    <div
      data-doc-sheet="offer-a4-portrait"
      className="relative shrink-0 w-full max-w-[794px] sm:aspect-[210/297] flex flex-col bg-white text-slate-900 p-3.5 sm:p-5 shadow-[0_28px_90px_rgba(0,0,0,0.88)] border-4 border-[#07122b] overflow-hidden print:w-[210mm] print:h-[297mm] print:max-w-none print:shadow-none"
    >
      <div className="relative border border-[#0284c7] overflow-hidden flex-1 flex flex-col">
        {/* Subtle Center Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.045] z-0">
          <img src="/gz-seal.jpg" alt="" className="w-[420px] h-[420px] object-contain rounded-full" />
        </div>

        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="border-8 border-red-600 text-red-600 text-5xl sm:text-7xl font-bold px-8 py-3 -rotate-12 bg-white/92 tracking-widest shadow-xl">
              REVOKED
            </div>
          </div>
        )}

        {/* Executive Navy Letterhead Banner */}
        <div className="relative z-10 bg-[#07122b] text-white px-4 sm:px-7 py-3.5 border-b-4 border-cyanAurora flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 mix-blend-screen">
              <GzLogo variant="full" className="w-full h-full" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold tracking-[0.14em] uppercase text-white">GenZ Ideology</div>
              <div className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-cyanAurora font-semibold">
                From Conversation to Creation &bull; Ideas to Innovation
              </div>
              <div className="text-[11px] text-slate-300 mt-1">
                Attur, Salem, Tamil Nadu &bull; {settings?.phoneDisplay || '+91 90435 77343'} &bull;{' '}
                {settings?.email || 'genzideology786@gmail.com'}
              </div>
            </div>
          </div>

          <div className="flex justify-start lg:justify-end">
            <MsmeGovBadge theme="dark" />
          </div>
        </div>

        {/* Letter Content Body */}
        <div className="relative z-10 p-5 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 bg-white/95">
          {/* Reference / Date Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-slate-200 pb-2">
            <div className="space-y-0.5">
              <div className="font-bold text-[#07122b] tracking-wide">REF NO: {offer.offerId}</div>
              <div className="text-slate-600">Date of Issue: {offer.issueDate}</div>
            </div>
            <div className="text-left sm:text-right space-y-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-400'
                    : 'bg-red-50 text-red-700 border-red-400'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-600' : 'bg-red-600'}`} />
                {offer.status} Document
              </span>
              <div className="text-[11px] font-bold text-blue-900">MSME Reg: {MSME_REG_NO}</div>
            </div>
          </div>

          {/* Document Formal Headline */}
          <div className="text-center space-y-1.5 pt-1">
            <div className="text-[10px] uppercase tracking-[0.26em] text-blue-900 font-bold">
              Strictly Private &amp; Official
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-wider uppercase text-[#07122b]">
              {pres.headline}
            </h2>
            <div className="w-56 h-[2px] bg-[#0284c7] mx-auto" />
          </div>

          {/* Recipient Block */}
          <div className="rounded-xl bg-slate-50/90 border border-slate-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Issued To</div>
              <div className="text-lg sm:text-xl font-bold text-[#07122b]">{offer.studentName}</div>
              <div className="text-xs sm:text-sm text-slate-600">
                {offer.studentEmail}
                {offer.studentPhone ? ` • ${offer.studentPhone}` : ''}
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Subject</div>
              <div className="text-xs sm:text-sm font-bold text-blue-900">{offer.programTitle}</div>
            </div>
          </div>

          {/* Formal Executive Body */}
          <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-slate-800">
            <p className="font-bold text-[#07122b]">Dear {offer.studentName},</p>
            <p>
              Following our review of your profile, we are pleased to formally extend this offer for{' '}
              <strong className="text-blue-900">{offer.programTitle}</strong> ({pres.categoryLabel}) at{' '}
              <strong>GenZ Ideology</strong>, a Government of India MSME-registered enterprise (
              <strong>{MSME_REG_NO}</strong>).
            </p>
            <p>{offer.note}</p>
          </div>

          {/* Structured Engagement & Compensation Schedule */}
          <div className="rounded-xl border border-slate-300 overflow-hidden shadow-sm">
            <div className="bg-[#07122b] text-cyanAurora px-4 py-2.5 text-xs font-bold uppercase tracking-[0.18em]">
              Schedule of Engagement &amp; Offer Terms
            </div>
            <div className="divide-y divide-slate-200 text-xs sm:text-sm">
              {[
                [pres.roleLabel, offer.programTitle],
                ['Offer Category', pres.categoryLabel],
                [pres.durationLabel, offer.duration],
                ['Work / Delivery Mode', offer.mode],
                [pres.dateLabel, offer.startDate],
                [pres.perksLabel, offer.stipendOrPerks],
                ['Verification Authority', `GenZ Ideology • MSME ${MSME_REG_NO}`]
              ].map(([k, v], i) => (
                <div key={k} className={`grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-1.5 ${i % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                  <div className="font-bold text-slate-600">{k}</div>
                  <div className="sm:col-span-2 font-bold text-[#07122b]">{v}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{pres.closingClause}</p>

          {/* Footer: Authorized Signatory, Candidate Acceptance, Official Seal & Dual Verification QR */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-center pt-3 mt-auto border-t border-slate-300">
            <div className="text-center sm:text-left space-y-2.5">
              <div>
                <div className="w-40 mx-auto sm:mx-0 border-b-2 border-[#0284c7] pb-0.5 font-bold italic text-xl text-[#07122b]">
                  GenZ Ideology
                </div>
                <div className="text-[10.5px] uppercase tracking-[0.16em] text-blue-900 font-bold mt-1">
                  Authorized Signatory
                </div>
                <div className="text-[10px] text-slate-600">Director &amp; Verification Board</div>
                <div className="text-[9.5px] text-slate-500">Attur, Salem &bull; {MSME_REG_NO}</div>
              </div>

              <div>
                <div className="w-40 mx-auto sm:mx-0 border-b border-dashed border-slate-400 pb-0.5 text-[10.5px] text-slate-400 italic">
                  {offer.studentName}
                </div>
                <div className="text-[9.5px] uppercase tracking-wider text-slate-500 font-semibold mt-0.5">
                  Candidate Acceptance &amp; Date
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <OfficialGzSeal theme="light" sizeClass="w-24 h-24 sm:w-24 sm:h-24" />
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-600">
                Official MSME Seal
              </span>
            </div>

            <div className="flex items-end justify-center sm:justify-end gap-2.5">
              <MsmeQrBadge theme="light" sizeClass="w-16 h-16" />
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 bg-white rounded-lg border-2 border-[#0284c7]">
                  <QrCodeBox value={offerUrl} size={64} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-blue-900">
                  Offer QR
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OfferLetterModal({ offer, settings, onClose, onToast }) {
  if (!offer) return null;

  const handleDownload = async () => {
    onToast('Rendering High-Res A4 Offer Letter PNG...');
    await downloadOfferLetterPNG(offer, settings);
    onToast('Offer Letter PNG downloaded!');
  };

  const handleCopy = async () => {
    const url = getOfferUrl(offer.offerId);
    try {
      await navigator.clipboard.writeText(url);
      onToast('Offer Letter URL copied!');
    } catch {
      onToast(url);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
        <div className="holo-card-static w-full max-w-5xl max-h-[95vh] rounded-3xl border border-cyanAurora/50 flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 bg-abyss flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="text-sm sm:text-base font-bold silver-foil-text">
              Official Offer Letter &mdash; <span className="text-cyanAurora">{offer.offerId}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={handleDownload} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora">
                Download A4 PNG (Portrait)
              </button>
              <button onClick={() => printA4Document('portrait')} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline">
                Print A4 Portrait / PDF
              </button>
              <button
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15 transition"
              >
                Copy Offer URL
              </button>
              <button onClick={onClose} className="px-3.5 py-2 rounded-full text-xs font-bold bg-slateDark border border-white/15 text-silverMid hover:text-white">
                Close
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-8 overflow-y-auto flex justify-center items-start bg-obsidian/90">
            <OfferLetterSheet offer={offer} settings={settings} />
          </div>
        </div>
      </div>

      <div id="print-offer-root">
        <OfferLetterSheet offer={offer} settings={settings} />
      </div>
    </>
  );
}
