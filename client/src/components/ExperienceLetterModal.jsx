import React from 'react';
import GzLogo from './GzLogo';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeLogoBadge, OfficialGzSeal } from './MsmeGovBadge';
import { printA4Document } from '../utils/officialBranding';
import { downloadExperienceLetterPNG, getExperienceUrl } from '../utils/experienceLetterCanvas';

function ExperienceLetterSheet({ experience, settings }) {
  const isActive = experience.status === 'Active';
  const verifyUrl = getExperienceUrl(experience.expId);

  return (
    <div
      data-doc-sheet="exp-a4-portrait"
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

        {/* Clean Executive Body */}
        <div className="relative z-10 px-6 sm:px-9 py-6 flex-1 flex flex-col justify-between gap-4 bg-white/95">
          <div className="flex items-center justify-between text-xs text-slate-600 border-b border-slate-200 pb-2.5">
            <span>
              <strong className="text-[#07122b]">Ref:</strong> {experience.expId}
            </span>
            <span>
              <strong className="text-[#07122b]">Date:</strong> {experience.issueDate}
            </span>
          </div>

          <div className="text-center space-y-1.5">
            <div className="text-[10.5px] uppercase tracking-[0.26em] text-[#0284c7] font-bold">
              To Whomsoever It May Concern
            </div>
            <h2 className="text-lg sm:text-2xl font-bold tracking-[0.12em] uppercase text-[#07122b]">
              Experience &amp; Service Certificate
            </h2>
            <div className="w-36 h-[2px] bg-[#0284c7] mx-auto" />
          </div>

          <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-slate-700 my-auto py-2">
            <p>
              This is to certify that{' '}
              <strong className="text-[#07122b]">{experience.employeeName}</strong>
              {experience.employeeCode ? (
                <>
                  {' '}
                  (Employee ID: <strong className="text-[#0284c7]">{experience.employeeCode}</strong>)
                </>
              ) : null}{' '}
              worked with <strong>GenZ Ideology</strong> (MSME Reg: {MSME_REG_NO}) as{' '}
              <strong className="text-[#07122b]">{experience.designation}</strong> in the{' '}
              <strong className="text-[#07122b]">{experience.department || 'Engineering & Mentorship'}</strong>{' '}
              department from <strong className="text-[#07122b]">{experience.startDate}</strong> to{' '}
              <strong className="text-[#07122b]">{experience.endDate}</strong>.
            </p>

            <p>{experience.performanceNote}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-y border-slate-200 text-center py-2 my-3">
              <div className="px-2 py-1.5">
                <div className="text-[9px] uppercase tracking-[0.16em] text-slate-500 font-bold">Designation</div>
                <div className="text-xs font-bold text-[#07122b] mt-0.5">{experience.designation}</div>
              </div>
              <div className="px-2 py-1.5">
                <div className="text-[9px] uppercase tracking-[0.16em] text-slate-500 font-bold">Department</div>
                <div className="text-xs font-bold text-[#07122b] mt-0.5">{experience.department || 'Engineering'}</div>
              </div>
              <div className="px-2 py-1.5">
                <div className="text-[9px] uppercase tracking-[0.16em] text-slate-500 font-bold">Tenure</div>
                <div className="text-xs font-bold text-[#0284c7] mt-0.5">
                  {experience.startDate} &rarr; {experience.endDate}
                </div>
              </div>
            </div>

            <p className="text-slate-600 text-xs sm:text-sm">
              We appreciate their valuable contributions and wish them every success in their future endeavors.
            </p>
          </div>

          {/* Clean Uncluttered Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end pt-4 mt-auto border-t border-slate-200">
            <div className="text-center sm:text-left">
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

            <div className="flex flex-col items-center justify-center">
              <OfficialGzSeal theme="light" sizeClass="w-24 h-24" />
            </div>

            <div className="flex items-end justify-center sm:justify-end gap-3">
              <MsmeLogoBadge theme="light" heightClass="h-14" />
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 bg-white rounded-md border border-blue-900">
                  <QrCodeBox value={verifyUrl} size={56} />
                </div>
                <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-blue-900">Verify QR</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExperienceLetterModal({ experience, settings, onClose, onToast }) {
  if (!experience) return null;

  const handleDownload = async () => {
    onToast('Rendering A4 Portrait Experience Letter PNG (1400×1980)...');
    await downloadExperienceLetterPNG(experience, settings);
    onToast('Experience Letter PNG downloaded!');
  };

  const handleCopy = async () => {
    const url = getExperienceUrl(experience.expId);
    try {
      await navigator.clipboard.writeText(url);
      onToast('Experience Letter verification URL copied!');
    } catch {
      onToast(url);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
        <div className="holo-card-static w-full max-w-4xl max-h-[95vh] rounded-3xl border border-cyanAurora/50 flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 bg-abyss flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="text-sm sm:text-base font-bold silver-foil-text">
              Experience Letter &mdash; <span className="text-cyanAurora">{experience.expId}</span>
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
                Copy Verify URL
              </button>
              <button onClick={onClose} className="px-3.5 py-2 rounded-full text-xs font-bold bg-slateDark border border-white/15 text-silverMid hover:text-white">
                Close
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-8 overflow-y-auto bg-[#02040a] flex justify-center items-start">
            <ExperienceLetterSheet experience={experience} settings={settings} />
          </div>
        </div>
      </div>

      {/* Print Sheet */}
      <div id="print-experience-root">
        <ExperienceLetterSheet experience={experience} settings={settings} />
      </div>
    </>
  );
}
