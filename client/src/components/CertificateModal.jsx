import React from 'react';
import GzLogo from './GzLogo';
import QrCodeBox from './QrCodeBox';
import { downloadCertificatePNG, getVerifyUrl } from '../utils/certificateCanvas';

function FourPointStar({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" fill="url(#starGrad)" />
      <defs>
        <linearGradient id="starGrad" x1="1" y1="1" x2="23" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#38e8ff" />
          <stop offset="100%" stopColor="#0072ff" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function OfficialSeal() {
  return (
    <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center select-none">
      <svg className="w-full h-full drop-shadow-[0_0_16px_rgba(56,232,255,0.35)]" viewBox="0 0 120 120" fill="none">
        <defs>
          <linearGradient id="sealRing" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#38e8ff" />
            <stop offset="100%" stopColor="#0072ff" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="54" stroke="url(#sealRing)" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx="60" cy="60" r="46" fill="#040a1f" stroke="url(#sealRing)" strokeWidth="1.8" />
        <circle cx="60" cy="60" r="34" stroke="#38e8ff" strokeOpacity="0.4" strokeWidth="1" />
        <ellipse cx="60" cy="60" rx="44" ry="16" transform="rotate(-22 60 60)" stroke="#38e8ff" strokeOpacity="0.45" strokeWidth="1" />
        <text x="60" y="37" textAnchor="middle" fill="#cbd5e1" fontSize="6.2" fontWeight="bold" letterSpacing="1.3">
          GENZ IDEOLOGY
        </text>
        <text x="60" y="63" textAnchor="middle" fill="#38e8ff" fontSize="13" fontWeight="bold" letterSpacing="1.5">
          VERIFIED
        </text>
        <text x="60" y="86" textAnchor="middle" fill="#94a3b8" fontSize="6.2" fontWeight="bold" letterSpacing="1.3">
          OFFICIAL SEAL
        </text>
      </svg>
    </div>
  );
}

function CertificateSheet({ certificate }) {
  const isActive = certificate.status === 'Active';
  const verifyUrl = getVerifyUrl(certificate.certId);

  return (
    <div className="relative w-full max-w-[960px] bg-gradient-to-br from-[#030616] via-[#07112b] to-[#030616] text-slate-100 p-4 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.85)] border-2 border-slate-400/50 overflow-hidden">
      {/* Subtle Background Orbital Guilloche & Starfield Glow */}
      <div className="absolute -top-28 -left-28 w-80 h-80 rounded-full bg-[#0072ff]/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -right-28 w-80 h-80 rounded-full bg-[#38e8ff]/15 blur-3xl pointer-events-none" />

      <svg
        className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none"
        viewBox="0 0 960 660"
        preserveAspectRatio="none"
        fill="none"
      >
        <ellipse cx="480" cy="330" rx="430" ry="155" transform="rotate(-14 480 330)" stroke="#38e8ff" strokeWidth="1.5" />
        <ellipse cx="480" cy="330" rx="350" ry="115" transform="rotate(-14 480 330)" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="6 6" />
        <circle cx="480" cy="330" r="190" stroke="#38e8ff" strokeWidth="0.8" strokeDasharray="4 8" />
      </svg>

      {/* Inner Cyan-Aurora & Metallic Silver Double Border */}
      <div className="relative border border-cyanAurora/50 p-1.5 sm:p-2.5 bg-[#04081a]/60 backdrop-blur-sm">
        <div className="relative border border-slate-300/25 p-5 sm:p-8">
          {/* 4-Point Star Corner Ornaments */}
          <FourPointStar className="w-5 h-5 absolute -top-2.5 -left-2.5 drop-shadow-[0_0_8px_#38e8ff]" />
          <FourPointStar className="w-5 h-5 absolute -top-2.5 -right-2.5 drop-shadow-[0_0_8px_#38e8ff]" />
          <FourPointStar className="w-5 h-5 absolute -bottom-2.5 -left-2.5 drop-shadow-[0_0_8px_#38e8ff]" />
          <FourPointStar className="w-5 h-5 absolute -bottom-2.5 -right-2.5 drop-shadow-[0_0_8px_#38e8ff]" />

          {/* Revoked Watermark */}
          {!isActive && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
              <div className="border-8 border-red-500 text-red-400 text-5xl sm:text-7xl font-bold px-8 py-3 -rotate-12 bg-[#030616]/85 tracking-widest shadow-2xl">
                REVOKED
              </div>
            </div>
          )}

          {/* Header Bar */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-cyanAurora/25 pb-5">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center mix-blend-screen">
                <GzLogo variant="full" className="w-full h-full" />
              </div>
              <div className="text-center sm:text-left">
                <div className="text-2xl sm:text-3xl font-bold tracking-[0.14em] uppercase silver-foil-text">
                  GenZ Ideology
                </div>
                <div className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-cyanAurora font-semibold mt-0.5">
                  From Conversation to Creation &bull; Ideas to Innovation
                </div>
              </div>
            </div>

            <div className="text-center sm:text-right space-y-1">
              <div className="text-[10px] uppercase tracking-[0.26em] text-silverDim font-bold">
                Credential Serial
              </div>
              <div className="text-lg sm:text-xl font-bold text-white tracking-wider">
                {certificate.certId}
              </div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                  isActive
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-400/60'
                    : 'bg-red-950/80 text-red-300 border-red-400/60'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-red-400'}`} />
                {certificate.status}
              </div>
            </div>
          </div>

          {/* Centerpiece Recipient Section */}
          <div className="relative z-10 text-center py-6 sm:py-8 space-y-4">
            <div className="inline-flex items-center gap-3 text-xs sm:text-sm uppercase tracking-[0.34em] text-cyanAurora font-bold">
              <span className="w-8 h-[1px] bg-gradient-to-r from-transparent to-cyanAurora hidden sm:inline-block" />
              <span>Certificate of {certificate.category}</span>
              <span className="w-8 h-[1px] bg-gradient-to-l from-transparent to-cyanAurora hidden sm:inline-block" />
            </div>

            <p className="text-sm sm:text-base italic text-silverMid/85">
              This prestigious credential is proudly conferred upon
            </p>

            <div className="space-y-2">
              <h2 className="text-3xl sm:text-5xl font-bold silver-foil-text tracking-wide px-4">
                {certificate.studentName}
              </h2>
              <div className="flex items-center justify-center gap-3 max-w-md mx-auto">
                <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-cyanAurora/70 to-cyanAurora" />
                <FourPointStar className="w-3.5 h-3.5" />
                <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent via-cyanAurora/70 to-cyanAurora" />
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed pt-1">
              in recognition of exemplary mastery and verified completion of{' '}
              <strong className="text-cyanAurora font-bold">{certificate.domain}</strong>.
            </p>

            {/* Structured Credential Value Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-3xl mx-auto pt-2">
              {[
                { label: 'Program Track', value: certificate.category },
                { label: 'Duration', value: certificate.duration },
                { label: 'Performance', value: certificate.grade, accent: true },
                { label: 'Issued On', value: certificate.issueDate }
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="rounded-xl bg-[#07102a]/85 border border-white/10 px-3 py-2.5 text-center"
                >
                  <div className="text-[10px] uppercase tracking-[0.18em] text-silverDim">{cell.label}</div>
                  <div className={`text-xs sm:text-sm font-bold mt-0.5 ${cell.accent ? 'text-cyanAurora' : 'text-white'}`}>
                    {cell.value}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-sm italic text-silverMid/80 max-w-2xl mx-auto pt-1">
              &ldquo;{certificate.note}&rdquo;
            </p>
          </div>

          {/* Footer: Signatory, Official Seal & Scannable QR */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center pt-5 border-t border-cyanAurora/25">
            <div className="text-center sm:text-left">
              <div className="w-44 mx-auto sm:mx-0 border-b border-cyanAurora/50 pb-1 font-bold italic text-xl silver-foil-text">
                GenZ Ideology
              </div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-cyanAurora font-bold mt-1.5">
                Authorized Signatory
              </div>
              <div className="text-[10px] text-silverDim">Director &amp; Verification Board</div>
            </div>

            <div className="flex justify-center">
              <OfficialSeal />
            </div>

            <div className="flex flex-col items-center sm:items-end gap-1.5">
              <div className="p-1.5 bg-white rounded-lg border-2 border-cyanAurora shadow-[0_0_20px_rgba(56,232,255,0.28)]">
                <QrCodeBox value={verifyUrl} size={86} />
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-cyanAurora font-bold">
                Scan to Verify &bull; {certificate.certId}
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
    onToast('Rendering 1600×1100 High-Res PNG...');
    await downloadCertificatePNG(certificate, settings);
    onToast('High-Res PNG downloaded!');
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
                Download PNG (1600&times;1100)
              </button>
              <button onClick={() => window.print()} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline">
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

          <div className="p-4 sm:p-8 overflow-y-auto bg-[#02040a] flex justify-center">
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
