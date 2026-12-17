import React, { useMemo, useState } from 'react';
import { IdCardFront } from '../IdCardModal';
import { AdminEmptyState, AdminSearchInput, ConfirmDeleteButton, IdCardIcon } from './AdminUi';

function resizeImageToSquareDataUrl(file, size = 400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminIdCardsTab({
  idCards,
  nextEmployeeId,
  idCardForm,
  setIdCardForm,
  onCreateIdCard,
  onToggleStatus,
  onDeleteIdCard,
  onCopyUrl,
  onViewIdCard,
  onToast
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreator, setShowCreator] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return idCards.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (c.employeeId || '').toLowerCase().includes(q) ||
        (c.fullName || '').toLowerCase().includes(q) ||
        (c.designation || '').toLowerCase().includes(q) ||
        (c.department || '').toLowerCase().includes(q)
      );
    });
  }, [idCards, search, statusFilter]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToSquareDataUrl(file, 400);
      setIdCardForm((prev) => ({ ...prev, photoDataUrl: dataUrl }));
      if (onToast) onToast('Employee photo formatted & attached cleanly.');
    } catch {
      if (onToast) onToast('Could not read selected image file.');
    }
  };

  const previewCard = {
    employeeId: nextEmployeeId,
    fullName: idCardForm.fullName || 'Employee Full Name',
    designation: idCardForm.designation || 'Full-Stack Mentor',
    department: idCardForm.department || 'Engineering & Mentorship',
    employmentType: idCardForm.employmentType || 'Full-Time',
    photoDataUrl: idCardForm.photoDataUrl || '',
    joiningDate: idCardForm.joiningDate,
    validThru: idCardForm.validThru,
    status: 'Active'
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-white">Employee Virtual ID Cards</h4>
          <p className="text-xs text-silverDim">
            Generate crisp, corporate QR-verified digital staff ID cards for employees &amp; mentors. Next ID:{' '}
            <strong className="text-cyanAurora">{nextEmployeeId}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreator((v) => !v)}
          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/10 transition"
        >
          {showCreator ? 'Hide Generator Form' : '+ Issue New Employee ID'}
        </button>
      </div>

      {/* Creator Form + Live Card Preview */}
      {showCreator && (
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={onCreateIdCard}
            className="xl:col-span-7 rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h5 className="text-base font-bold text-white">Staff Credential Details</h5>
              <span className="text-xs text-cyanAurora font-bold">{nextEmployeeId}</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={idCardForm.fullName}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, fullName: e.target.value }))}
                  placeholder="e.g., Arjun Kumar"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Designation *</label>
                <input
                  type="text"
                  required
                  value={idCardForm.designation}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, designation: e.target.value }))}
                  placeholder="e.g., Software Engineer / Mentor"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Department *</label>
                <input
                  type="text"
                  required
                  value={idCardForm.department}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, department: e.target.value }))}
                  placeholder="e.g., Engineering & Mentorship"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employment Type</label>
                <select
                  value={idCardForm.employmentType}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, employmentType: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Internship / Trainee">Internship / Trainee</option>
                  <option value="Consultant">Consultant</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee Email</label>
                <input
                  type="email"
                  value={idCardForm.email}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="staff@example.com"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={idCardForm.phone}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Blood Group</label>
                <input
                  type="text"
                  value={idCardForm.bloodGroup}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                  placeholder="e.g., O+"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm uppercase"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Joining Date *</label>
                <input
                  type="date"
                  required
                  value={idCardForm.joiningDate}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, joiningDate: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Valid Thru *</label>
                <input
                  type="date"
                  required
                  value={idCardForm.validThru}
                  onChange={(e) => setIdCardForm((p) => ({ ...p, validThru: e.target.value }))}
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            {/* Clean Photo Uploader */}
            <div className="rounded-xl bg-[#040917] border border-slate-700/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-white">Passport / Profile Photo (Optional)</div>
                <div className="text-[11px] text-silverDim">
                  Auto-cropped squarely for clean card layout; leaves initials badge if blank.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-3.5 py-2 rounded-lg text-xs font-bold btn-silver-outline">
                  {idCardForm.photoDataUrl ? 'Change Photo' : 'Upload Photo'}
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
                {idCardForm.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setIdCardForm((p) => ({ ...p, photoDataUrl: '' }))}
                    className="px-2.5 py-2 rounded-lg text-xs text-amber-300 border border-amber-500/40 hover:bg-amber-950/50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-silverMid cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(idCardForm.sendEmail)}
                onChange={(e) => setIdCardForm((p) => ({ ...p, sendEmail: e.target.checked }))}
                className="w-4 h-4 accent-cyan-400"
              />
              <span>Automatically email Digital ID Card link to employee (when email provided)</span>
            </label>

            <button type="submit" className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
              Generate &amp; Issue Virtual ID Card ({nextEmployeeId})
            </button>
          </form>

          {/* Live Virtual ID Card Preview */}
          <div className="xl:col-span-5 rounded-2xl p-5 border border-cyanAurora/35 bg-gradient-to-b from-[#071128] to-[#040917] flex flex-col items-center space-y-3">
            <div className="w-full flex items-center justify-between">
              <h5 className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">Live ID Card Preview</h5>
              <span className="text-[11px] text-silverDim">{nextEmployeeId}</span>
            </div>
            <IdCardFront card={previewCard} compact />
          </div>
        </div>
      )}

      {/* Search & Registry */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h5 className="text-base font-bold text-white">
            Issued Staff ID Cards <span className="text-xs font-normal text-silverDim">({filtered.length} of {idCards.length})</span>
          </h5>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <AdminSearchInput value={search} onChange={setSearch} placeholder="Search EMP ID, name, role, or dept..." />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="luxury-input px-3 py-2 rounded-xl text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </div>

        {!filtered.length ? (
          <AdminEmptyState
            icon={IdCardIcon}
            title={idCards.length ? 'No matching employee ID cards' : 'No employee ID cards issued yet'}
            subtitle={idCards.length ? 'Try a different keyword or status filter.' : 'Fill out the staff form above to generate a virtual ID card.'}
          />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((card) => {
              const isActive = card.status === 'Active';
              return (
                <div
                  key={card._id || card.employeeId}
                  className="rounded-2xl p-4 border border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl border border-cyanAurora/40 bg-[#07122b] overflow-hidden flex items-center justify-center shrink-0 font-bold text-white text-sm">
                      {card.photoDataUrl ? (
                        <img src={card.photoDataUrl} alt={card.fullName} className="w-full h-full object-cover" />
                      ) : (
                        String(card.fullName || 'GZ').slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-cyanAurora text-sm">{card.employeeId}</span>
                        <span className="font-bold text-white text-base">{card.fullName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            isActive
                              ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                              : 'bg-red-950/70 text-red-300 border-red-500/40'
                          }`}
                        >
                          {card.status}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-800 border border-slate-700 text-silverMid">
                          {card.employmentType}
                        </span>
                      </div>
                      <div className="text-xs text-silverDim">
                        {card.designation} &bull; {card.department} &bull; Valid Thru: {card.validThru}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onViewIdCard(card)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold btn-aurora"
                    >
                      View / Download ID
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyUrl(card.employeeId)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/35 text-cyanAurora hover:bg-cyanAurora/15 transition"
                    >
                      Copy Verify URL
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(card)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-amber-500/40 text-amber-300 hover:bg-amber-950/50 transition"
                    >
                      {isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <ConfirmDeleteButton onConfirm={() => onDeleteIdCard(card)} />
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
