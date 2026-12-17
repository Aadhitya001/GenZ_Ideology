import React, { useMemo, useState } from 'react';
import { AdminEmptyState, AdminSearchInput, CertIcon, ConfirmDeleteButton } from './AdminUi';

export default function AdminExperienceLettersTab({
  experienceLetters,
  nextExpId,
  expForm,
  setExpForm,
  idCards = [],
  onCreateExperience,
  onToggleStatus,
  onDeleteExperience,
  onCopyUrl,
  onViewExperience
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreator, setShowCreator] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return experienceLetters.filter((ex) => {
      if (statusFilter !== 'All' && ex.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (ex.expId || '').toLowerCase().includes(q) ||
        (ex.employeeName || '').toLowerCase().includes(q) ||
        (ex.designation || '').toLowerCase().includes(q) ||
        (ex.department || '').toLowerCase().includes(q)
      );
    });
  }, [experienceLetters, search, statusFilter]);

  const handleLoadFromIdCard = (empId) => {
    const card = idCards.find((c) => c.employeeId === empId);
    if (!card) return;
    setExpForm((prev) => ({
      ...prev,
      employeeName: card.fullName || '',
      employeeEmail: card.email || '',
      employeePhone: card.phone || '',
      employeeCode: card.employeeId || '',
      designation: card.designation || '',
      department: card.department || 'Engineering & Mentorship',
      startDate: card.joiningDate || prev.startDate
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-white">Experience &amp; Service Letters</h4>
          <p className="text-xs text-silverDim">
            Generate MSME-sealed A4 Experience Certificates for staff &amp; interns. Next ID:{' '}
            <strong className="text-cyanAurora">{nextExpId}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreator((v) => !v)}
          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/10 transition"
        >
          {showCreator ? 'Hide Generator Form' : '+ Issue Experience Letter'}
        </button>
      </div>

      {showCreator && (
        <form
          onSubmit={onCreateExperience}
          className="rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2.5">
            <h5 className="text-base font-bold text-white">Staff Experience Details</h5>
            {idCards.length > 0 && (
              <select
                defaultValue=""
                onChange={(e) => handleLoadFromIdCard(e.target.value)}
                className="luxury-input px-3 py-1.5 rounded-lg text-xs"
              >
                <option value="">Quick-fill from Employee ID Cards...</option>
                {idCards.map((c) => (
                  <option key={c.employeeId} value={c.employeeId}>
                    {c.employeeId} — {c.fullName} ({c.designation})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee Name *</label>
              <input
                type="text"
                required
                value={expForm.employeeName}
                onChange={(e) => setExpForm((p) => ({ ...p, employeeName: e.target.value }))}
                placeholder="e.g., Karthik Raja"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee Code (Optional)</label>
              <input
                type="text"
                value={expForm.employeeCode}
                onChange={(e) => setExpForm((p) => ({ ...p, employeeCode: e.target.value }))}
                placeholder="e.g., GZI-EMP-2026-101"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee Email</label>
              <input
                type="email"
                value={expForm.employeeEmail}
                onChange={(e) => setExpForm((p) => ({ ...p, employeeEmail: e.target.value }))}
                placeholder="staff@example.com"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Designation *</label>
              <input
                type="text"
                required
                value={expForm.designation}
                onChange={(e) => setExpForm((p) => ({ ...p, designation: e.target.value }))}
                placeholder="e.g., Full-Stack Software Engineer"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Department</label>
              <input
                type="text"
                value={expForm.department}
                onChange={(e) => setExpForm((p) => ({ ...p, department: e.target.value }))}
                placeholder="e.g., Engineering & Mentorship"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={expForm.startDate}
                onChange={(e) => setExpForm((p) => ({ ...p, startDate: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">End / Relieving Date *</label>
              <input
                type="date"
                required
                value={expForm.endDate}
                onChange={(e) => setExpForm((p) => ({ ...p, endDate: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Issue Date *</label>
              <input
                type="date"
                required
                value={expForm.issueDate}
                onChange={(e) => setExpForm((p) => ({ ...p, issueDate: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">
              Performance &amp; Conduct Note
            </label>
            <textarea
              rows="2"
              value={expForm.performanceNote}
              onChange={(e) => setExpForm((p) => ({ ...p, performanceNote: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-silverMid cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(expForm.sendEmail)}
              onChange={(e) => setExpForm((p) => ({ ...p, sendEmail: e.target.checked }))}
              className="w-4 h-4 accent-cyan-400"
            />
            <span>Automatically email Experience Letter link to employee (when email provided)</span>
          </label>

          <button type="submit" className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
            Generate &amp; Issue Experience Letter ({nextExpId})
          </button>
        </form>
      )}

      {/* Registry */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h5 className="text-base font-bold text-white">
            Issued Experience Letters <span className="text-xs font-normal text-silverDim">({filtered.length} of {experienceLetters.length})</span>
          </h5>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <AdminSearchInput value={search} onChange={setSearch} placeholder="Search EXP ID, name, designation..." />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="luxury-input px-3 py-2 rounded-xl text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Revoked">Revoked Only</option>
            </select>
          </div>
        </div>

        {!filtered.length ? (
          <AdminEmptyState
            icon={CertIcon}
            title={experienceLetters.length ? 'No matching experience letters' : 'No experience letters issued yet'}
            subtitle="Fill out the form above to generate an official MSME-sealed Experience Letter."
          />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((ex) => {
              const isActive = ex.status === 'Active';
              return (
                <div
                  key={ex._id || ex.expId}
                  className="rounded-2xl p-4 border border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-cyanAurora text-sm">{ex.expId}</span>
                      <span className="font-bold text-white text-base">{ex.employeeName}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          isActive
                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                            : 'bg-red-950/70 text-red-300 border-red-500/40'
                        }`}
                      >
                        {ex.status}
                      </span>
                    </div>
                    <div className="text-xs text-silverDim">
                      {ex.designation} &bull; {ex.department} &bull; Tenure: {ex.startDate} &rarr; {ex.endDate}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onViewExperience(ex)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold btn-aurora"
                    >
                      View / Download A4
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyUrl(ex.expId)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/35 text-cyanAurora hover:bg-cyanAurora/15 transition"
                    >
                      Copy Verify URL
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(ex)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-amber-500/40 text-amber-300 hover:bg-amber-950/50 transition"
                    >
                      {isActive ? 'Revoke' : 'Activate'}
                    </button>
                    <ConfirmDeleteButton onConfirm={() => onDeleteExperience(ex)} />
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
