import React from 'react';
import GzLogo from './GzLogo';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeGovBadge, MsmeQrBadge, OfficialGzSeal } from './MsmeGovBadge';
import { downloadOfferLetterPNG, getOfferUrl } from '../utils/offerLetterCanvas';

function OfferLetterSheet({ offer, settings }) {
  const isActive = offer.status === 'Active';
  const offerUrl = getOfferUrl(offer.offerId);
  const typeUpper = (offer.programType || 'Internship').toUpperCase();

  return (
    <div className="relative w-full max-w-[880px] bg-white text-slate-900 p-4 sm:p-6 shadow-[0_25px_80px_rgba(0,0,0,0.85)] border-4 border-[#07122b] overflow-hidden">
      <div className="relative border border-[#0284c7] overflow-hidden">
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="border-8 border-red-600 text-red-600 text-5xl sm:text-7xl font-bold px-8 py-3 -rotate-12 bg-white/90 tracking-widest shadow-xl">
              REVOKED
            </div>
          </div>
        )}

        {/* Executive Navy Letterhead Banner */}
        <div className="bg-[#07122b] text-white px-5 sm:px-8 py-5 border-b-4 border-cyanAurora flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 mix-blend-screen">
              <GzLogo variant="full" className="w-full h-full" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold tracking-[0.14em] uppercase text-white">GenZ Ideology</div>
              <div className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-cyanAurora font-semibold">
                From Conversation to Creation &bull; From Ideas to Innovation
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
        <div className="p-6 sm:p-10 space-y-6 bg-white">
          {/* Ref / Date Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm border-b border-slate-200 pb-3">
            <div className="space-y-0.5">
              <div className="font-bold text-[#07122b]">REF: {offer.offerId}</div>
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
                {offer.status}
              </span>
              <div className="text-[11px] font-bold text-blue-900">MSME Reg: {MSME_REG_NO}</div>
            </div>
          </div>

          {/* Document Headline */}
          <div className="text-center space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-bold tracking-wider uppercase text-[#07122b]">
              Official {typeUpper} Offer Letter
            </h2>
            <div className="w-48 h-[2px] bg-[#0284c7] mx-auto" />
          </div>

          {/* Recipient Block */}
          <div className="space-y-1">
            <div className="text-xs uppercase tracking-widest text-slate-500 font-bold">To,</div>
            <div className="text-xl sm:text-2xl font-bold text-[#07122b]">{offer.studentName}</div>
            <div className="text-xs sm:text-sm text-slate-600">
              {offer.studentEmail}
              {offer.studentPhone ? ` • ${offer.studentPhone}` : ''}
            </div>
          </div>

          {/* Formal Paragraphs */}
          <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-800">
            <p className="font-bold text-[#07122b]">Dear {offer.studentName},</p>
            <p>
              We are delighted to formally offer you a <strong>{offer.programType}</strong> position / seat at{' '}
              <strong>GenZ Ideology</strong> (Govt. of India MSME Registered: <strong>{MSME_REG_NO}</strong>) for{' '}
              <strong className="text-blue-900">{offer.programTitle}</strong>.
            </p>
            <p>{offer.note}</p>
          </div>

          {/* Structured Engagement Terms Table */}
          <div className="rounded-xl border border-slate-300 overflow-hidden">
            <div className="bg-[#07122b] text-cyanAurora px-4 py-2.5 text-xs font-bold uppercase tracking-[0.18em]">
              Offer Summary &amp; Engagement Terms
            </div>
            <div className="divide-y divide-slate-200 text-xs sm:text-sm">
              {[
                ['Program / Track', offer.programTitle],
                ['Category', `${offer.programType} Offer`],
                ['Duration', offer.duration],
                ['Mode / Schedule', offer.mode],
                ['Commencement Date', offer.startDate],
                ['Deliverables & Perks', offer.stipendOrPerks]
              ].map(([k, v], i) => (
                <div key={k} className={`grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-2.5 ${i % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                  <div className="font-bold text-slate-600">{k}</div>
                  <div className="sm:col-span-2 font-bold text-[#07122b]">{v}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Upon successful completion of your assigned milestones, GenZ Ideology will award your official QR-verified
            Completion Certificate bearing our MSME verification seal.
          </p>

          {/* Footer: Authorized Signatory, Official Seal & Dual QR (MSME + Offer Verify) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center pt-6 border-t border-slate-300">
            <div className="text-center sm:text-left">
              <div className="w-44 mx-auto sm:mx-0 border-b-2 border-[#0284c7] pb-1 font-bold italic text-2xl text-[#07122b]">
                GenZ Ideology
              </div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-blue-900 font-bold mt-1.5">
                Authorized Signatory
              </div>
              <div className="text-[11px] text-slate-600">Director &amp; Program Board</div>
              <div className="text-[10px] text-slate-500">Attur, Salem &bull; {MSME_REG_NO}</div>
            </div>

            <div className="flex justify-center">
              <OfficialGzSeal theme="light" sizeClass="w-28 h-28 sm:w-32 sm:h-32" />
            </div>

            <div className="flex items-end justify-center sm:justify-end gap-3">
              <MsmeQrBadge theme="light" sizeClass="w-[74px] h-[74px]" />
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 bg-white rounded-lg border-2 border-[#0284c7]">
                  <QrCodeBox value={offerUrl} size={74} />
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
                Download PNG (A4 High-Res)
              </button>
              <button onClick={() => window.print()} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline">
                Print / Save PDF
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

          <div className="p-4 sm:p-8 overflow-y-auto flex justify-center bg-obsidian/90">
            <OfferLetterSheet offer={offer} settings={settings} />
          </div>
        </div>
      </div>

      <div className="print-only p-4 flex justify-center">
        <OfferLetterSheet offer={offer} settings={settings} />
      </div>
    </>
  );
}
