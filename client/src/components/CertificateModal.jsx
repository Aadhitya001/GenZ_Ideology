import React from 'react';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeLogoBadge, OfficialGzSeal } from './MsmeGovBadge';
import { downloadCertificatePNG, getVerifyUrl } from '../utils/certificateCanvas';
import { printA4Document } from '../utils/officialBranding';

function FourPointStar({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" fill="url(#starGradNavy)" />
      <defs>
        <linearGradient id="starGradNavy" x1="1" y1="1" x2="23" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0a1d4e" />
          <stop offset="65%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CertificateSheet({ certificate }) {
  const isActive = certificate.status === 'Active';
  const verifyUrl = getVerifyUrl(certificate.certId);

  return (
    <div
      data-doc-sheet="cert-a4-landscape"
      className="relative shrink-0 w-full max-w-[980px] md:aspect-[297/210] flex flex-col bg-white text-slate-900 p-2.5 sm:p-4 shadow-[0_28px_80px_rgba(0,0,0,0.65)] border-[6px] border-[#0a1d4e] overflow-hidden print:w-[297mm] print:h-[210mm] print:max-w-none print:shadow-none"
    >
      {/* Subtle Center Watermark */}
      <img
        src="/gz-seal-navy.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] object-contain opacity-[0.04]"
      />

      {/* Crisp Executive Navy Blue Double Frame */}
      <div className="relative border-2 border-[#0f296b] p-1.5 sm:p-2 bg-white/80 flex-1 flex flex-col">
        <div className="relative border border-[#1e3a8a]/40 px-6 sm:px-9 py-5 sm:py-6 flex-1 flex flex-col justify-between">
          <FourPointStar className="w-4 h-4 absolute -top-2 -left-2" />
          <FourPointStar className="w-4 h-4 absolute -top-2 -right-2" />
          <FourPointStar className="w-4 h-4 absolute -bottom-2 -left-2" />
          <FourPointStar className="w-4 h-4 absolute -bottom-2 -right-2" />

          {!isActive && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
              <div className="border-8 border-red-600 text-red-600 text-5xl sm:text-7xl font-bold px-8 py-3 -rotate-12 bg-white/90 tracking-widest shadow-2xl">
                REVOKED
              </div>
            </div>
          )}

          {/* Clean 2-Side Header: Exact GenZ Logo + GenZ Ideology / From Conversation to Creation */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-b-2 border-[#0a1d4e]/30 pb-3">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-16 h-16 shrink-0 rounded-full bg-[#020519] border-2 border-[#0a1d4e] shadow-md overflow-hidden flex items-center justify-center">
                <img
                  src="/logo-genz.jpg"
                  alt="GenZ Ideology Official Logo"
                  className="w-full h-full object-cover scale-[1.22] translate-y-[4%]"
                />
              </div>
              <div className="text-center sm:text-left">
                <div className="text-xl sm:text-2xl font-bold tracking-[0.14em] uppercase text-[#07122b] leading-none">
                  GenZ Ideology
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#0284c7] font-bold mt-1">
                  From Conversation to Creation
                </div>
              </div>
            </div>

            <div className="text-center sm:text-right">
              <div className="text-[9.5px] uppercase tracking-[0.22em] text-slate-500 font-bold">Serial No.</div>
              <div className="text-base sm:text-lg font-bold text-[#07122b] tracking-wider leading-tight">
                {certificate.certId}
              </div>
              <div className={`text-[10.5px] font-bold uppercase tracking-wider mt-0.5 ${isActive ? 'text-emerald-700' : 'text-red-600'}`}>
                &#9679; {certificate.status}
              </div>
            </div>
          </div>

          {/* Spacious Recipient Centerpiece */}
          <div className="relative z-10 text-center py-2 space-y-2.5 my-auto">
            <div className="text-xs sm:text-sm uppercase tracking-[0.34em] text-[#0284c7] font-bold">
              Certificate of {certificate.category}
            </div>

            <p className="text-xs sm:text-sm italic text-slate-600">
              This prestigious credential is proudly conferred upon
            </p>

            <div className="space-y-1.5">
              <h2 className="text-3xl sm:text-5xl font-bold text-[#07122b] tracking-wide px-4">
                {certificate.studentName}
              </h2>
              <div className="flex items-center justify-center gap-3 max-w-sm mx-auto">
                <span className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent to-[#0284c7]" />
                <FourPointStar className="w-3.5 h-3.5" />
                <span className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent to-[#0284c7]" />
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-700 max-w-2xl mx-auto leading-relaxed">
              for exemplary mastery and verified completion of{' '}
              <strong className="text-[#0284c7] font-bold">{certificate.domain}</strong>.
            </p>

            {/* Clean Divider Strip */}
            <div className="max-w-3xl mx-auto pt-2 pb-1 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-y border-slate-200">
              {[
                { label: 'Program Track', value: certificate.category },
                { label: 'Duration', value: certificate.duration },
                { label: 'Performance', value: certificate.grade, accent: true },
                { label: 'Issued On', value: certificate.issueDate }
              ].map((cell) => (
                <div key={cell.label} className="px-3 py-2 text-center">
                  <div className="text-[9.5px] uppercase tracking-[0.18em] text-slate-500 font-bold">{cell.label}</div>
                  <div className={`text-xs sm:text-sm font-bold mt-0.5 ${cell.accent ? 'text-[#0284c7]' : 'text-[#07122b]'}`}>
                    {cell.value}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[11px] sm:text-xs italic text-slate-600 max-w-xl mx-auto">
              &ldquo;{certificate.note}&rdquo;
            </p>
          </div>

          {/* Balanced Clean Footer: Signatory + MSME Reg, Center Seal, Official MSME Logo + Verify QR */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center pt-3 border-t-2 border-[#0a1d4e]/30">
            <div className="text-center sm:text-left">
              <div className="w-40 mx-auto sm:mx-0 border-b border-[#0284c7] pb-0.5 font-bold italic text-xl text-[#07122b]">
                GenZ Ideology
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#0369a1] font-bold mt-1">
                Authorized Signatory
              </div>
              <div className="text-[9.5px] text-slate-500">Director &amp; Verification Board</div>
              <div className="text-[9.5px] font-bold text-[#07122b] tracking-wide mt-0.5">
                MSME Reg: {MSME_REG_NO}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <OfficialGzSeal theme="light" sizeClass="w-24 h-24" />
            </div>

            <div className="flex items-end justify-center sm:justify-end gap-3.5">
              <MsmeLogoBadge theme="light" heightClass="h-14" />
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 bg-white rounded-md border border-[#07122b]/30">
                  <QrCodeBox value={verifyUrl} size={58} />
                </div>
                <div className="text-[8.5px] uppercase tracking-[0.12em] text-[#0369a1] font-bold">
                  Verify QR
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CertificateModal({ certificate, settings, onClose, onToast }) {
  if (!certificate) return null;

  const handleDownload = async () => {
    onToast('Rendering A4 Landscape PNG (1754×1240)...');
    await downloadCertificatePNG(certificate, settings);
    onToast('High-Res A4 PNG downloaded!');
  };

  const handleCopy = async () => {
    const url = getVerifyUrl(certificate.certId);
    try {
      await navigator.clipboard.writeText(url);
      onToast('Verify URL copied!');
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
              Official Credential &mdash; <span className="text-cyanAurora">{certificate.certId}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={handleDownload} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora">
                Download A4 PNG (Landscape)
              </button>
              <button onClick={() => printA4Document('landscape')} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline">
                Print A4 Landscape / PDF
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
            <CertificateSheet certificate={certificate} />
          </div>
        </div>
      </div>

      {/* Dedicated Print Sheet */}
      <div id="print-certificate-root">
        <CertificateSheet certificate={certificate} />
      </div>
    </>
  );
}
