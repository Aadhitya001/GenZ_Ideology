import React, { useMemo, useState } from 'react';
import { downloadCertificatePNG, getVerifyUrl } from '../../utils/certificateCanvas';
import { printA4Document } from '../../utils/officialBranding';
import QrCodeBox from '../QrCodeBox';
import { AdminEmptyState, AdminSearchInput, CertIcon, ConfirmDeleteButton } from './AdminUi';

export default function AdminCertificatesTab({
  certificates,
  nextCertId,
  certForm,
  setCertForm,
  settings,
  onIssueCert,
  onToggleStatus,
  onDeleteCert,
  onCopyUrl,
  onViewCertificate,
  onToast
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showIssuerForm, setShowIssuerForm] = useState(true);

  const filteredCertificates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (c.certId || '').toLowerCase().includes(q) ||
        (c.studentName || '').toLowerCase().includes(q) ||
        (c.domain || '').toLowerCase().includes(q)
      );
    });
  }, [certificates, search, categoryFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header Strip with Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-white">Certificate Issuance &amp; Registry</h4>
          <p className="text-xs text-silverDim">
            Generate QR-verified credentials, export 1600&times;1100 high-res PNGs, or revoke/reactivate existing records.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowIssuerForm((p) => !p)}
          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/10 transition"
        >
          {showIssuerForm ? 'Hide Issuance Composer' : '+ Open Issuance Composer'}
        </button>
      </div>

      {/* Composer + Live Preview */}
      {showIssuerForm && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={onIssueCert} className="lg:col-span-7 rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h5 className="text-base font-bold text-white">Issue Official Certificate</h5>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyanAurora/15 border border-cyanAurora/50 text-cyanAurora">
                Next ID: {nextCertId}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Student Full Name *</label>
                <input
                  type="text"
                  required
                  value={certForm.studentName}
                  onChange={(e) => setCertForm((p) => ({ ...p, studentName: e.target.value }))}
                  placeholder="e.g., Priya Nair"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Certificate Category *</label>
                <select
                  value={certForm.category}
                  onChange={(e) => setCertForm((p) => ({ ...p, category: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="Internship">Internship</option>
                  <option value="Course">Course</option>
                  <option value="Project">Project</option>
                  <option value="Workshop">Workshop</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Domain / Track *</label>
                <input
                  type="text"
                  required
                  value={certForm.domain}
                  onChange={(e) => setCertForm((p) => ({ ...p, domain: e.target.value }))}
                  placeholder="e.g., Full-Stack AI & Cloud Systems"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Duration *</label>
                <input
                  type="text"
                  required
                  value={certForm.duration}
                  onChange={(e) => setCertForm((p) => ({ ...p, duration: e.target.value }))}
                  placeholder="e.g., 8 Weeks (Jun - Aug 2026)"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Date of Issue *</label>
                <input
                  type="date"
                  required
                  value={certForm.issueDate}
                  onChange={(e) => setCertForm((p) => ({ ...p, issueDate: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Performance Grade *</label>
                <input
                  type="text"
                  required
                  value={certForm.grade}
                  onChange={(e) => setCertForm((p) => ({ ...p, grade: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Citation Note *</label>
              <textarea
                rows="2"
                required
                value={certForm.note}
                onChange={(e) => setCertForm((p) => ({ ...p, note: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <button type="submit" className="w-full py-3 rounded-xl text-sm font-bold uppercase tracking-wider btn-aurora">
              Issue Certificate &amp; Generate Scannable QR
            </button>
          </form>

          {/* Live Draft & QR Preview */}
          <div className="lg:col-span-5 rounded-2xl p-5 border border-cyanAurora/35 bg-[#060d20]/90 space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">Live Draft &amp; QR Preview</h5>
              <span className="text-[11px] text-silverDim">Auto-assigned GZI ID</span>
            </div>
            <div className="bg-gradient-to-br from-[#030616] via-[#07112b] to-[#030616] text-slate-100 rounded-xl p-4 border-2 border-cyanAurora/60 shadow-[0_0_25px_rgba(56,232,255,0.2)]">
              <div className="flex items-center justify-between border-b border-cyanAurora/25 pb-2.5 mb-3">
                <div className="flex items-center gap-2.5">
                  <img src="/logo-genz.jpg" alt="GZ" className="w-8 h-8 object-contain mix-blend-screen" />
                  <div>
                    <div className="text-xs font-bold tracking-wider uppercase silver-foil-text">GenZ Ideology</div>
                    <div className="text-[10px] text-cyanAurora">Official Credential Draft</div>
                  </div>
                </div>
                <div className="text-[11px] font-bold text-white">{nextCertId}</div>
              </div>
              <div className="text-center py-2 space-y-1">
                <div className="text-[10px] uppercase tracking-[0.2em] text-cyanAurora font-bold">
                  Certificate of {certForm.category}
                </div>
                <div className="text-xl font-bold silver-foil-text">{certForm.studentName || 'Student Full Name'}</div>
                <div className="text-xs text-slate-300">
                  Track: <span className="font-bold text-cyanAurora">{certForm.domain || 'Domain / Track'}</span>
                </div>
                <div className="text-[11px] text-silverDim">
                  {certForm.duration || 'Duration'} &bull; Grade: <span className="font-bold text-white">{certForm.grade || 'A+'}</span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 mt-2 border-t border-cyanAurora/25">
                <div className="text-[10px] text-silverDim max-w-[170px] truncate">Verify: #verify={nextCertId}</div>
                <div className="p-1 bg-white border border-cyanAurora rounded">
                  <QrCodeBox value={getVerifyUrl(nextCertId)} size={72} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registry Search + Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h5 className="text-base font-bold text-white">
            Issued Registry <span className="text-xs font-normal text-silverDim">({filteredCertificates.length} of {certificates.length})</span>
          </h5>
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search ID, student name, or domain..."
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="luxury-input px-3 py-2 rounded-xl text-xs"
            >
              <option value="All">All Categories</option>
              <option value="Internship">Internship</option>
              <option value="Course">Course</option>
              <option value="Project">Project</option>
              <option value="Workshop">Workshop</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="luxury-input px-3 py-2 rounded-xl text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Revoked">Revoked</option>
            </select>
          </div>
        </div>

        {!filteredCertificates.length ? (
          <AdminEmptyState
            icon={CertIcon}
            title={certificates.length ? 'No matching certificates' : 'No certificates issued yet'}
            subtitle={certificates.length ? 'Try adjusting your search keyword or filters.' : 'Use the form above to issue your first verifiable certificate.'}
          />
        ) : (
          <div className="space-y-3">
            {filteredCertificates.map((c) => {
              const isActive = c.status === 'Active';
              return (
                <div
                  key={c._id}
                  className="rounded-2xl p-4 border border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40 transition flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-cyanAurora text-sm">{c.certId}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isActive
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : 'bg-red-950 text-red-300 border border-red-500/40'
                        }`}
                      >
                        {c.status}
                      </span>
                      <span className="text-xs text-silverDim">&bull; {c.category}</span>
                    </div>
                    <div className="text-base font-bold text-white">
                      {c.studentName} &mdash; <span className="text-silverMid font-normal">{c.domain}</span>
                    </div>
                    <div className="text-xs text-silverDim">
                      Issued: {c.issueDate} &bull; Duration: {c.duration} &bull; Grade: {c.grade}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onViewCertificate(c)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold btn-silver-outline"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        onToast('Rendering A4 Landscape PNG (1754×1240)...');
                        await downloadCertificatePNG(c, settings);
                        onToast('A4 Landscape Certificate PNG downloaded!');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold btn-aurora"
                    >
                      A4 PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onViewCertificate(c);
                        setTimeout(() => printA4Document('landscape'), 250);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-600 text-silverMid hover:text-white"
                    >
                      Print A4
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyUrl(c.certId)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15"
                    >
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        isActive
                          ? 'border-amber-500/50 text-amber-300 hover:bg-amber-950/60'
                          : 'border-emerald-500/50 text-emerald-300 hover:bg-emerald-950/60'
                      }`}
                    >
                      {isActive ? 'Revoke' : 'Activate'}
                    </button>
                    <ConfirmDeleteButton onConfirm={() => onDeleteCert(c)} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
