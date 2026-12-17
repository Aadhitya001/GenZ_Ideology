import React from 'react';
import GzLogo from './GzLogo';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeLogoBadge, OfficialGzSeal } from './MsmeGovBadge';
import { getOfferPresentation, printA4Document } from '../utils/officialBranding';
import { downloadOfferLetterPNG, getOfferUrl } from '../utils/offerLetterCanvas';

function OfferLetterSheet({ offer, settings }) {
  const isActive = offer.status === 'Active';
  const offerUrl = getOfferUrl(offer.offerId);
  const pres = getOfferPresentation(offer.programType);

  return (
    <div
      data-doc-sheet="offer-a4-portrait"
      className="relative shrink-0 w-full max-w-[794px] sm:aspect-[210/297] flex flex-col bg-white text-slate-900 p-4 sm:p-5 shadow-[0_28px_90px_rgba(0,0,0,0.88)] border-2 border-[#07122b] overflow-hidden print:w-[210mm] print:h-[297mm] print:max-w-none print:shadow-none"
    >
      <div className="relative border border-slate-300 overflow-hidden flex-1 flex flex-col">
        {/* Faint Centered Stamp Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.035] z-0">
          <img src="/gz-seal-navy.png" alt="" className="w-[380px] h-[380px] object-contain" />
        </div>

        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="border-8 border-red-600 text-red-600 text-5xl sm:text-7xl font-bold px-8 py-3 -rotate-12 bg-white/92 tracking-widest shadow-xl">
              REVOKED
            </div>
          </div>
        )}

        {/* Executive Single-Row Navy Letterhead */}
        <div className="relative z-10 bg-[#07122b] text-white px-5 sm:px-7 py-4 border-b-[3px] border-cyanAurora flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 mix-blend-screen">
              <GzLogo variant="full" className="w-full h-full" />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold tracking-[0.14em] uppercase text-white leading-none">
                GenZ Ideology
              </div>
              <div className="text-[9.5px] uppercase tracking-[0.18em] text-cyanAurora font-semibold mt-1">
                From Conversation to Creation
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right text-[10.5px] text-slate-300 leading-relaxed">
            <div className="font-semibold text-white">Attur, Salem, Tamil Nadu</div>
            <div>
              {settings?.phoneDisplay || '+91 90435 77343'} / {settings?.secondaryPhoneDisplay || '+91 99657 46619'}
            </div>
            <div>{settings?.email || 'genzideology786@gmail.com'}</div>
          </div>
        </div>

        {/* Clean Letter Body */}
        <div className="relative z-10 px-6 sm:px-9 py-6 flex-1 flex flex-col justify-between gap-4 bg-white/95">
          {/* Minimal Ref & Date Line */}
          <div className="flex items-center justify-between text-xs text-slate-600 border-b border-slate-200 pb-2.5">
            <span>
              <strong className="text-[#07122b]">Ref:</strong> {offer.offerId}
            </span>
            <span>
              <strong className="text-[#07122b]">Date:</strong> {offer.issueDate}
            </span>
          </div>

          {/* Crisp Single-Line Title */}
          <div className="text-center space-y-1.5">
            <h2 className="text-lg sm:text-2xl font-bold tracking-[0.12em] uppercase text-[#07122b]">
              {pres.headline}
            </h2>
            <div className="w-36 h-[2px] bg-[#0284c7] mx-auto" />
          </div>

          {/* Clean Corporate Recipient Block */}
          <div className="space-y-0.5 text-sm">
            <div className="text-xs uppercase tracking-widest text-slate-500 font-bold">To,</div>
            <div className="text-base sm:text-lg font-bold text-[#07122b]">{offer.studentName}</div>
            <div className="text-xs text-slate-600">
              {offer.studentEmail}
              {offer.studentPhone ? ` • ${offer.studentPhone}` : ''}
            </div>
          </div>

          {/* Concise Executive Body */}
          {offer.programType === 'Internship' ? (
            <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-slate-700 my-auto py-2">
              <p className="font-bold text-[#07122b]">Dear {offer.studentName},</p>
              <p>
                We are pleased to offer you an official{' '}
                <strong className="text-[#07122b]">Internship</strong> opportunity in{' '}
                <strong className="text-[#07122b]">{offer.programTitle}</strong> with{' '}
                <strong>GenZ Ideology</strong> (MSME Reg: {MSME_REG_NO}). Following the review of your
                profile, we are delighted to welcome you to our mentored project ecosystem.
              </p>
              <p>
                Your internship will commence on{' '}
                <strong className="text-[#07122b]">{offer.startDate}</strong> for a duration of{' '}
                <strong className="text-[#07122b]">{offer.duration}</strong> in{' '}
                <strong className="text-[#07122b]">{offer.mode}</strong> mode. Throughout this tenure, you
                will work under dedicated mentorship on structured engineering milestones and real-world
                deliverables.
              </p>
              {offer.note && <p>{offer.note}</p>}
              {offer.stipendOrPerks && (
                <p>
                  <strong className="text-[#07122b]">Deliverables &amp; Perks:</strong>{' '}
                  {offer.stipendOrPerks}.
                </p>
              )}
              <p className="text-slate-600">{pres.closingClause}</p>
            </div>
          ) : (
            <>
              <div className="space-y-3 text-sm leading-relaxed text-slate-700">
                <p className="font-bold text-[#07122b]">Dear {offer.studentName},</p>
                <p>
                  We are pleased to extend an official offer for{' '}
                  <strong className="text-[#07122b]">{offer.programTitle}</strong> ({pres.categoryLabel}) at{' '}
                  <strong>GenZ Ideology</strong> (MSME Reg: {MSME_REG_NO}).
                </p>
                <p>{offer.note}</p>
              </div>

              {/* Minimal 5-Row Schedule (Course / Job) */}
              <div className="rounded-lg border border-slate-300 overflow-hidden">
                <div className="bg-[#07122b] text-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em]">
                  Offer Summary
                </div>
                <div className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {[
                    [pres.roleLabel, offer.programTitle],
                    [pres.durationLabel, offer.duration],
                    ['Mode / Schedule', offer.mode],
                    [pres.dateLabel, offer.startDate],
                    [pres.perksLabel, offer.stipendOrPerks]
                  ].map(([k, v], i) => (
                    <div key={k} className={`grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-2 ${i % 2 === 1 ? 'bg-slate-50' : 'bg-white'}`}>
                      <div className="font-semibold text-slate-500">{k}</div>
                      <div className="sm:col-span-2 font-bold text-[#07122b]">{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{pres.closingClause}</p>
            </>
          )}

          {/* Clean Uncluttered Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end pt-4 mt-auto border-t border-slate-200">
            <div className="text-center sm:text-left space-y-3">
              <div>
                <div className="w-40 mx-auto sm:mx-0 border-b border-[#0284c7] pb-0.5 font-bold italic text-xl text-[#07122b]">
                  GenZ Ideology
                </div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-blue-900 font-bold mt-1">
                  Authorized Signatory
                </div>
                <div className="text-[10px] text-slate-500">Director, GenZ Ideology</div>
                <div className="text-[9.5px] font-bold text-[#07122b] tracking-wide mt-0.5">
                  MSME Reg: {MSME_REG_NO}
                </div>
              </div>

              <div>
                <div className="w-40 mx-auto sm:mx-0 border-b border-dashed border-slate-400 pb-0.5 text-[10.5px] text-slate-400 italic">
                  {offer.studentName}
                </div>
                <div className="text-[9.5px] uppercase tracking-wider text-slate-500 font-semibold mt-0.5">
                  Candidate Acceptance
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <OfficialGzSeal theme="light" sizeClass="w-24 h-24" />
            </div>

            <div className="flex items-end justify-center sm:justify-end gap-3">
              <MsmeLogoBadge theme="light" heightClass="h-14" />
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 bg-white rounded-md border border-slate-300">
                  <QrCodeBox value={offerUrl} size={56} />
                </div>
                <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-blue-900">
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
    onToast('Rendering A4 Portrait Offer Letter PNG...');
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
