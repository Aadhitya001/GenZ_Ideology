import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import { getVerifyUrl } from '../utils/certificateCanvas';
import QrCodeBox from './QrCodeBox';

export default function VerifyCertSection({ onViewCertificate }) {
  const [certInput, setCertInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [result, setResult] = useState(null);

  const runVerification = async (rawId) => {
    const cleanId = String(rawId || '').trim().toUpperCase();
    if (!cleanId) return;
    setCertInput(cleanId);
    setLoading(true);
    try {
      const data = await apiRequest(`/api/certificates/verify/${encodeURIComponent(cleanId)}`);
      setResult({ found: true, certificate: data.certificate, searchedId: cleanId });
    } catch (err) {
      setResult({ found: false, searchedId: cleanId, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSamplePreview = async () => {
    setSampleLoading(true);
    try {
      const data = await apiRequest('/api/certificates/verify/GZI-2026-1001');
      if (data.certificate) {
        onViewCertificate(data.certificate);
      }
    } catch {
      // Fallback sample preview if registry was cleared/modified
      onViewCertificate({
        certId: 'GZI-2026-1001',
        studentName: 'Aarav Krishnan',
        category: 'Internship',
        domain: 'Full-Stack Web & AI Systems',
        duration: '8 Weeks (May - Jul 2026)',
        issueDate: '2026-07-15',
        grade: 'A+ (Distinction)',
        note: 'For exemplary architectural execution, clean production code delivery, and leadership during the GenZ Ideology Summer Cohort.',
        status: 'Active'
      });
    } finally {
      setSampleLoading(false);
    }
  };

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash || '';
      const match = hash.match(/^#verify=(.+)$/i);
      if (match && match[1]) {
        const id = decodeURIComponent(match[1]).trim().toUpperCase();
        runVerification(id);
        setTimeout(() => {
          document.getElementById('verify-cert')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 180);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerification(certInput);
  };

  const cert = result?.certificate;
  const isActive = cert?.status === 'Active';

  return (
    <section id="verify-cert" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="holo-card-static floating-card-b rounded-3xl p-7 sm:p-12 border border-cyanAurora/20 bg-dot-matrix relative overflow-hidden">
        <div className="relative z-10 text-center max-w-2xl mx-auto mb-8 space-y-3">
          <span className="text-xs uppercase tracking-[0.28em] text-cyanAurora font-semibold">Credential Vault</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold silver-foil-text">Verify Official Certificate</h2>
          <p className="text-sm sm:text-base text-silverDim">
            Enter a Certificate ID (try{' '}
            <button
              type="button"
              onClick={() => runVerification('GZI-2026-1001')}
              className="text-cyanAurora underline underline-offset-4 hover:text-white"
            >
              GZI-2026-1001
            </button>
            ) or scan an official QR code to validate authenticity in real time.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative z-10 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            placeholder="Certificate ID (e.g. GZI-2026-1001)"
            required
            className="luxury-input flex-1 px-5 py-3.5 rounded-full text-base uppercase tracking-wider"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3.5 rounded-full text-sm font-bold uppercase tracking-wider btn-aurora shrink-0"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
          <button
            type="button"
            onClick={handleOpenSamplePreview}
            disabled={sampleLoading}
            className="px-5 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider btn-silver-outline shrink-0"
          >
            {sampleLoading ? 'Loading...' : 'View Sample Certificate'}
          </button>
        </form>

        {result && !result.found && (
          <div className="relative z-10 mt-8 rounded-2xl p-6 bg-red-950/40 border border-red-500/40 text-center space-y-1">
            <div className="text-lg font-bold text-red-300">&#10007; Credential Not Found</div>
            <p className="text-sm text-red-200/80">
              No certificate matching <span className="font-bold text-white">{result.searchedId}</span> exists in the registry.
            </p>
          </div>
        )}

        {result && result.found && cert && (
          <div
            className={`relative z-10 mt-8 rounded-2xl p-6 sm:p-8 bg-obsidian/90 border ${
              isActive ? 'border-emerald-400/45' : 'border-red-500/45'
            } space-y-6`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  <span className={isActive ? 'text-emerald-300' : 'text-red-300'}>
                    {isActive ? 'Verified Authentic Credential' : 'Credential Revoked'}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white">{cert.studentName}</h3>
                <p className="text-sm text-cyanAurora font-semibold">
                  {cert.category} &bull; {cert.domain}
                </p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="p-1.5 bg-white rounded-lg">
                  <QrCodeBox value={getVerifyUrl(cert.certId)} size={84} />
                </div>
                <span className="text-[11px] text-silverDim">{cert.certId}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-xs text-silverDim">Certificate ID</div>
                <div className="font-bold text-white mt-0.5">{cert.certId}</div>
              </div>
              <div>
                <div className="text-xs text-silverDim">Status</div>
                <div className={`font-bold mt-0.5 ${isActive ? 'text-emerald-400' : 'text-red-400'}`}>{cert.status}</div>
              </div>
              <div>
                <div className="text-xs text-silverDim">Duration</div>
                <div className="font-bold text-white mt-0.5">{cert.duration}</div>
              </div>
              <div>
                <div className="text-xs text-silverDim">Performance Grade</div>
                <div className="font-bold text-cyanAurora mt-0.5">{cert.grade}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
              <div className="text-xs text-silverDim">
                Issued On <span className="text-white font-semibold">{cert.issueDate}</span> &bull; {cert.note}
              </div>
              <button
                onClick={() => onViewCertificate(cert)}
                className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora shrink-0"
              >
                View / Download Certificate
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
