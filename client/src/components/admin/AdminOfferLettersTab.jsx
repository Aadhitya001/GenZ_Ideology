import React, { useMemo, useState } from 'react';
import { getOfferPresentation, printA4Document } from '../../utils/officialBranding';
import { downloadOfferLetterPNG, getOfferUrl } from '../../utils/offerLetterCanvas';
import { MSME_REG_NO, MsmeGovBadge, MsmeQrBadge, OfficialGzSeal } from '../MsmeGovBadge';
import QrCodeBox from '../QrCodeBox';
import { AdminEmptyState, AdminSearchInput, CertIcon, ConfirmDeleteButton } from './AdminUi';

export default function AdminOfferLettersTab({
  offerLetters,
  nextOfferId,
  offerForm,
  setOfferForm,
  programs,
  careers = [],
  settings,
  onIssueOffer,
  onToggleStatus,
  onDeleteOffer,
  onCopyUrl,
  onViewOffer,
  onToast
}) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showComposer, setShowComposer] = useState(true);

  const isJob = offerForm.programType === 'Job';
  const pres = getOfferPresentation(offerForm.programType);

  const matchingCatalog = useMemo(() => {
    if (isJob) return careers;
    return programs.filter((p) => (offerForm.programType === 'Course' ? p.type === 'course' : p.type === 'internship'));
  }, [programs, careers, offerForm.programType, isJob]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offerLetters.filter((o) => {
      if (typeFilter !== 'All' && o.programType !== typeFilter) return false;
      if (!q) return true;
      return (
        (o.offerId || '').toLowerCase().includes(q) ||
        (o.studentName || '').toLowerCase().includes(q) ||
        (o.studentEmail || '').toLowerCase().includes(q) ||
        (o.programTitle || '').toLowerCase().includes(q)
      );
    });
  }, [offerLetters, search, typeFilter]);

  const handleSelectProgramPreset = (title) => {
    if (isJob) {
      const car = careers.find((c) => c.title === title);
      if (!car) return;
      setOfferForm((prev) => ({
        ...prev,
        programTitle: car.title,
        mode: car.type || prev.mode,
        duration: prev.duration || 'Full-Time / Role Tenure',
        stipendOrPerks: car.compensation || prev.stipendOrPerks
      }));
      return;
    }

    const match = programs.find((p) => p.title === title);
    if (!match) return;
    setOfferForm((prev) => ({
      ...prev,
      programTitle: match.title,
      duration: match.duration || prev.duration,
      mode: match.mode || prev.mode
    }));
  };

  const handleCategoryChange = (nextType) => {
    setOfferForm((prev) => ({
      ...prev,
      programType: nextType,
      programTitle: '',
      duration: nextType === 'Job' ? 'Full-Time / Role Tenure' : prev.duration || '6 Weeks',
      stipendOrPerks:
        nextType === 'Job'
          ? 'Monthly Remuneration / Role Stipend, Performance Bonus & Official Experience Credentials'
          : 'Hands-on Capstone Project, Mentor Code Reviews & MSME QR-Verified Certificate'
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-white">Official Offer Letters (Internships, Courses &amp; Jobs)</h4>
          <p className="text-xs text-silverDim">
            Issue executive MSME-sealed Offer Letters ({MSME_REG_NO}) with State Emblem of India, Seal &amp; Dual QR verification.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowComposer((p) => !p)}
          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/10 transition"
        >
          {showComposer ? 'Hide Offer Composer' : '+ Issue Offer Letter'}
        </button>
      </div>

      {showComposer && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={onIssueOffer} className="lg:col-span-7 rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h5 className="text-base font-bold text-white">Issue New Offer Letter</h5>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyanAurora/15 border border-cyanAurora/50 text-cyanAurora">
                Next Ref: {nextOfferId}
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Student Name *</label>
                <input
                  type="text"
                  required
                  value={offerForm.studentName}
                  onChange={(e) => setOfferForm((p) => ({ ...p, studentName: e.target.value }))}
                  placeholder="e.g., Priya Nair"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Student Email *</label>
                <input
                  type="email"
                  required
                  value={offerForm.studentEmail}
                  onChange={(e) => setOfferForm((p) => ({ ...p, studentEmail: e.target.value }))}
                  placeholder="student@gmail.com"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Phone / WhatsApp</label>
                <input
                  type="tel"
                  value={offerForm.studentPhone}
                  onChange={(e) => setOfferForm((p) => ({ ...p, studentPhone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Offer Category *</label>
                <select
                  value={offerForm.programType}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="Internship">Internship Offer Letter</option>
                  <option value="Course">Course Offer Letter</option>
                  <option value="Job">Job / Employment Offer Letter</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">
                  Quick Pick ({isJob ? 'Careers' : offerForm.programType})
                </label>
                <select
                  value=""
                  onChange={(e) => handleSelectProgramPreset(e.target.value)}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="">Select {offerForm.programType} preset...</option>
                  {matchingCatalog.map((item) => (
                    <option key={item._id} value={item.title}>
                      {item.title} ({isJob ? item.type : item.duration})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">{pres.roleLabel} *</label>
                <input
                  type="text"
                  required
                  value={offerForm.programTitle}
                  onChange={(e) => setOfferForm((p) => ({ ...p, programTitle: e.target.value }))}
                  placeholder={isJob ? 'e.g., Full-Stack Software Engineer' : 'e.g., Full-Stack Web Engineering Internship'}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">{pres.durationLabel} *</label>
                <input
                  type="text"
                  required
                  value={offerForm.duration}
                  onChange={(e) => setOfferForm((p) => ({ ...p, duration: e.target.value }))}
                  placeholder={isJob ? 'e.g., Full-Time / Permanent' : 'e.g., 6 Weeks'}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Mode / Schedule *</label>
                <input
                  type="text"
                  required
                  value={offerForm.mode}
                  onChange={(e) => setOfferForm((p) => ({ ...p, mode: e.target.value }))}
                  placeholder="Remote • Full-Time"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">{pres.dateLabel} *</label>
                <input
                  type="date"
                  required
                  value={offerForm.startDate}
                  onChange={(e) => setOfferForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Issue Date *</label>
                <input
                  type="date"
                  required
                  value={offerForm.issueDate}
                  onChange={(e) => setOfferForm((p) => ({ ...p, issueDate: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">{pres.perksLabel} *</label>
              <input
                type="text"
                required
                value={offerForm.stipendOrPerks}
                onChange={(e) => setOfferForm((p) => ({ ...p, stipendOrPerks: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Formal Offer Note *</label>
              <textarea
                rows="2"
                required
                value={offerForm.note}
                onChange={(e) => setOfferForm((p) => ({ ...p, note: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-silverMid cursor-pointer select-none">
              <input
                type="checkbox"
                checked={offerForm.sendEmail}
                onChange={(e) => setOfferForm((p) => ({ ...p, sendEmail: e.target.checked }))}
                className="w-4 h-4 accent-cyan-400"
              />
              <span>Automatically email Offer Letter link to Student&apos;s inbox</span>
            </label>

            <button type="submit" className="w-full py-3 rounded-xl text-sm font-bold uppercase tracking-wider btn-aurora">
              Issue Offer Letter &amp; Seal Document
            </button>
          </form>

          {/* Live Offer Letter Preview Card */}
          <div className="lg:col-span-5 rounded-2xl p-5 border border-cyanAurora/35 bg-[#060d20]/90 space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">Live MSME Offer Preview</h5>
              <span className="text-[11px] text-silverDim">{nextOfferId}</span>
            </div>

            <div className="bg-white text-slate-900 rounded-xl overflow-hidden border-2 border-[#07122b] shadow-xl">
              <div className="bg-[#07122b] px-4 py-3 border-b-2 border-cyanAurora flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <img src="/logo-genz.jpg" alt="GZ" className="w-7 h-7 object-contain mix-blend-screen" />
                  <div>
                    <div className="text-xs font-bold tracking-wider uppercase text-white">GenZ Ideology</div>
                    <div className="text-[9px] text-cyanAurora uppercase">Official {offerForm.programType} Offer</div>
                  </div>
                </div>
                <MsmeGovBadge theme="dark" className="scale-[0.82] origin-right" />
              </div>

              <div className="p-4 space-y-2.5 text-xs">
                <div className="text-center font-bold text-[#07122b] uppercase tracking-wider border-b border-slate-200 pb-2">
                  {pres.headline}
                </div>
                <div>
                  <span className="text-slate-500">To:</span>{' '}
                  <strong className="text-[#07122b]">{offerForm.studentName || 'Student Full Name'}</strong>
                </div>
                <div className="text-slate-700 leading-relaxed">
                  Program: <strong className="text-blue-900">{offerForm.programTitle || 'Program Title'}</strong> ({offerForm.duration || 'Duration'})
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-200 gap-2">
                  <div>
                    <div className="text-[10px] font-bold text-[#07122b] uppercase">Authorized Signatory</div>
                    <div className="text-[8.5px] font-semibold text-blue-900">{MSME_REG_NO}</div>
                  </div>
                  <OfficialGzSeal theme="light" sizeClass="w-14 h-14" />
                  <div className="flex items-center gap-2">
                    <MsmeQrBadge theme="light" sizeClass="h-10" />
                    <div className="p-1 bg-white border border-blue-900 rounded">
                      <QrCodeBox value={getOfferUrl(nextOfferId)} size={42} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registry Search & Filter */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h5 className="text-base font-bold text-white">
            Issued Offer Letters <span className="text-xs font-normal text-silverDim">({filtered.length} of {offerLetters.length})</span>
          </h5>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search Offer ID, student name, email, or program..."
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="luxury-input px-3 py-2 rounded-xl text-xs"
            >
              <option value="All">All Offers</option>
              <option value="Internship">Internships</option>
              <option value="Course">Courses</option>
              <option value="Job">Jobs / Employment</option>
            </select>
          </div>
        </div>

        {!filtered.length ? (
          <AdminEmptyState
            icon={CertIcon}
            title={offerLetters.length ? 'No matching offer letters' : 'No offer letters issued yet'}
            subtitle={offerLetters.length ? 'Adjust your search keyword or type filter.' : 'Issue your first MSME-sealed Internship or Course Offer Letter above.'}
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((o) => {
              const isActive = o.status === 'Active';
              return (
                <div
                  key={o._id}
                  className="rounded-2xl p-4 border border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40 transition flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-cyanAurora text-sm">{o.offerId}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isActive
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : 'bg-red-950 text-red-300 border border-red-500/40'
                        }`}
                      >
                        {o.status}
                      </span>
                      <span className="text-xs text-silverDim">&bull; {o.programType} Offer</span>
                    </div>
                    <div className="text-base font-bold text-white">
                      {o.studentName} &mdash; <span className="text-silverMid font-normal">{o.programTitle}</span>
                    </div>
                    <div className="text-xs text-silverDim">
                      {o.studentEmail} &bull; Start: {o.startDate} &bull; Duration: {o.duration}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onViewOffer(o)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold btn-silver-outline"
                    >
                      View Letter
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        onToast('Rendering A4 Portrait Offer Letter PNG...');
                        await downloadOfferLetterPNG(o, settings);
                        onToast('A4 Portrait Offer Letter PNG downloaded!');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold btn-aurora"
                    >
                      A4 PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onViewOffer(o);
                        setTimeout(() => printA4Document('portrait'), 250);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-600 text-silverMid hover:text-white"
                    >
                      Print A4
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyUrl(o.offerId)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15"
                    >
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(o)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        isActive
                          ? 'border-amber-500/50 text-amber-300 hover:bg-amber-950/60'
                          : 'border-emerald-500/50 text-emerald-300 hover:bg-emerald-950/60'
                      }`}
                    >
                      {isActive ? 'Revoke' : 'Activate'}
                    </button>
                    <ConfirmDeleteButton onConfirm={() => onDeleteOffer(o)} />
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
