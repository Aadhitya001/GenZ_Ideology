import React, { useMemo, useRef, useState } from 'react';
import { AdminEmptyState, AdminSearchInput, ConfirmDeleteButton, CourseIcon, InternIcon, PlusIcon } from './AdminUi';

export default function AdminProgramsTab({
  type,
  items,
  form,
  setForm,
  editingId,
  onStartEdit,
  onCancelEdit,
  onSubmit,
  onToggleProgram,
  onDeleteProgram
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreator, setShowCreator] = useState(true);
  const formRef = useRef(null);

  const isInternship = type === 'internship';
  const label = isInternship ? 'Internship Track' : 'Skill-Up Course';
  const plural = isInternship ? 'Internships' : 'Courses';
  const Icon = isInternship ? InternIcon : CourseIcon;
  const isEditing = Boolean(editingId);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.mode || '').toLowerCase().includes(q) ||
        (p.stack || []).join(' ').toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const handleEditClick = (prog) => {
    onStartEdit(prog);
    setShowCreator(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-white">{plural} Catalog</h4>
          <p className="text-xs text-silverDim">
            Publish, edit details, attach Google Drive video links, or toggle batch availability live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (isEditing) onCancelEdit(type);
            setShowCreator((p) => !p);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/10 transition"
        >
          <PlusIcon className="w-3.5 h-3.5" />
          {showCreator ? 'Hide Form' : `Add ${label}`}
        </button>
      </div>

      {showCreator && (
        <form
          ref={formRef}
          onSubmit={(e) => onSubmit(e, type)}
          className={`rounded-2xl p-5 border space-y-4 transition ${
            isEditing
              ? 'border-cyanAurora/65 bg-[#07142e]/95 shadow-[0_0_28px_rgba(56,232,255,0.12)]'
              : 'border-slate-700/75 bg-[#060d20]/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <h5 className="text-base font-bold text-white">
              {isEditing ? `Edit ${label}` : `Publish New ${label}`}
            </h5>
            {isEditing && (
              <button
                type="button"
                onClick={() => onCancelEdit(type)}
                className="text-xs font-bold text-amber-300 hover:text-amber-200 underline"
              >
                Cancel Editing
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder={`${label} Title`}
              className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
            />
            <input
              type="text"
              required
              value={form.duration}
              onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
              placeholder={isInternship ? 'Duration (e.g., 6 Weeks)' : 'Duration (e.g., 4 Weeks Live)'}
              className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
            />
            <input
              type="text"
              required
              value={form.mode}
              onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))}
              placeholder="Mode / Level"
              className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <input
              type="text"
              required
              value={form.stack}
              onChange={(e) => setForm((p) => ({ ...p, stack: e.target.value }))}
              placeholder="Tech Stack / Tools (comma-separated)"
              className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
            />
            <input
              type="number"
              min="1"
              required
              value={form.fee}
              onChange={(e) => setForm((p) => ({ ...p, fee: e.target.value }))}
              placeholder={isInternship ? 'Fee INR (e.g. 1499)' : 'Fee INR (e.g. 999)'}
              className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
            />
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="Applications Open">Applications Open</option>
              <option value="Batch Full">Batch Full</option>
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <input
              type="url"
              value={form.driveLink || ''}
              onChange={(e) => setForm((p) => ({ ...p, driveLink: e.target.value }))}
              placeholder="Google Drive Video Folder Link (shared only after Admin approves payment)"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
            <input
              type="text"
              value={form.modules}
              onChange={(e) => setForm((p) => ({ ...p, modules: e.target.value }))}
              placeholder="Modules (comma-separated, optional)"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <textarea
            rows="2"
            required
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Brief syllabus and outcome description..."
            className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
              {isEditing ? `Save ${label} Changes` : `Publish ${label}`}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => onCancelEdit(type)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-silver-outline"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h5 className="text-base font-bold text-white">
          Published {plural} <span className="text-xs font-normal text-silverDim">({filtered.length} of {items.length})</span>
        </h5>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <AdminSearchInput value={search} onChange={setSearch} placeholder={`Search ${plural.toLowerCase()}...`} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="luxury-input px-3 py-2 rounded-xl text-xs"
          >
            <option value="All">All Batches</option>
            <option value="Applications Open">Applications Open</option>
            <option value="Batch Full">Batch Full</option>
          </select>
        </div>
      </div>

      {!filtered.length ? (
        <AdminEmptyState
          icon={Icon}
          title={`No ${plural.toLowerCase()} found`}
          subtitle={items.length ? 'Clear your search filter to see all records.' : `Publish your first ${label.toLowerCase()} above.`}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const isOpen = p.status === 'Applications Open';
            const hasDrive = Boolean(p.driveLink && p.driveLink.trim());
            const beingEdited = editingId === p._id;
            return (
              <div
                key={p._id}
                className={`rounded-2xl p-4 border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  beingEdited
                    ? 'border-cyanAurora bg-[#081633]/95'
                    : 'border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white text-base">{p.title}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        isOpen
                          ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-950/70 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {p.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyanAurora/10 text-cyanAurora border border-cyanAurora/30">
                      &#8377;{Number(p.fee || 0).toLocaleString('en-IN')}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        hasDrive
                          ? 'bg-sky-950/70 text-sky-300 border-sky-500/40'
                          : 'bg-slate-900 text-silverDim border-slate-700'
                      }`}
                    >
                      {hasDrive ? 'Drive Videos Linked' : 'No Drive Link'}
                    </span>
                  </div>
                  <div className="text-xs text-silverDim">
                    {p.duration} &bull; {p.mode} &bull; {(p.modules || []).length} Modules
                  </div>
                  {hasDrive && (
                    <div className="text-[11px] text-cyanAurora/90 truncate max-w-xl">
                      Drive:{' '}
                      <a href={p.driveLink} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                        {p.driveLink}
                      </a>
                    </div>
                  )}
                  {Array.isArray(p.stack) && p.stack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {p.stack.slice(0, 6).map((tech) => (
                        <span key={tech} className="text-[10px] px-2 py-0.5 rounded bg-slateDark border border-slate-700/80 text-silverMid">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditClick(p)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold btn-silver-outline transition"
                  >
                    Edit &amp; Drive Link
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleProgram(p._id)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15 transition"
                  >
                    {isOpen ? 'Mark Batch Full' : 'Reopen Applications'}
                  </button>
                  <ConfirmDeleteButton onConfirm={() => onDeleteProgram(p._id)} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
