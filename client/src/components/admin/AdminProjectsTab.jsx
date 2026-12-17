import React, { useMemo, useState } from 'react';
import { AdminEmptyState, AdminSearchInput, ConfirmDeleteButton, ProjectIcon } from './AdminUi';

const STATUS_OPTIONS = ['Planning', 'In Progress', 'Review / Viva Prep', 'Delivered', 'On Hold'];
const CATEGORIES = ['Client Website', 'Final-Year Project', 'IEEE Research', 'Mobile App', 'Custom ERP'];

export default function AdminProjectsTab({
  projects = [],
  nextProjectCode,
  projectForm,
  setProjectForm,
  idCards = [],
  onCreateProject,
  onUpdateProject,
  onToggleMilestone,
  onDeleteProject
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreator, setShowCreator] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (p.projectCode || '').toLowerCase().includes(q) ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.clientName || '').toLowerCase().includes(q) ||
        (p.assignedTo || '').toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter]);

  const totals = useMemo(() => {
    return projects.reduce(
      (acc, p) => {
        acc.budget += Number(p.totalBudget || 0);
        acc.paid += Number(p.paidAmount || 0);
        return acc;
      },
      { budget: 0, paid: 0 }
    );
  }, [projects]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold silver-foil-text">Projects, Milestones &amp; Client Deliverables</h4>
          <p className="text-xs text-silverDim mt-0.5">
            Track Final-Year projects, IEEE research, and client websites end-to-end. Total Contract:{' '}
            <span className="text-white font-bold">&#8377;{totals.budget.toLocaleString('en-IN')}</span> &bull; Collected:{' '}
            <span className="text-emerald-400 font-bold">&#8377;{totals.paid.toLocaleString('en-IN')}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreator((v) => !v)}
          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora"
        >
          {showCreator ? 'Hide New Project Form' : '+ New ERP Project'}
        </button>
      </div>

      {showCreator && (
        <form
          onSubmit={onCreateProject}
          className="rounded-2xl bg-slateDark/70 border border-cyanAurora/35 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <h5 className="text-base font-bold cyan-aurora-text">Create New Project Deliverable</h5>
            <span className="text-xs px-3 py-1 rounded-full bg-cyanAurora/10 border border-cyanAurora/35 text-cyanAurora font-bold">
              Next Code: {nextProjectCode}
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Project Title *</label>
              <input
                type="text"
                required
                value={projectForm.title}
                onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., AI Fraud Detection IEEE System / E-Commerce Website"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Category</label>
              <select
                value={projectForm.category}
                onChange={(e) => setProjectForm((p) => ({ ...p, category: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Client / Student Name *</label>
              <input
                type="text"
                required
                value={projectForm.clientName}
                onChange={(e) => setProjectForm((p) => ({ ...p, clientName: e.target.value }))}
                placeholder="Full Name"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Client / Student Email</label>
              <input
                type="email"
                value={projectForm.clientEmail}
                onChange={(e) => setProjectForm((p) => ({ ...p, clientEmail: e.target.value }))}
                placeholder="client@example.com"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Phone / WhatsApp</label>
              <input
                type="text"
                value={projectForm.clientPhone}
                onChange={(e) => setProjectForm((p) => ({ ...p, clientPhone: e.target.value }))}
                placeholder="+91 ..."
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Assigned Mentor / Staff</label>
              <select
                value={projectForm.assignedTo}
                onChange={(e) => setProjectForm((p) => ({ ...p, assignedTo: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="GenZ Engineering Studio">GenZ Engineering Studio</option>
                {idCards.map((c) => (
                  <option key={c._id} value={`${c.fullName} (${c.employeeId})`}>
                    {c.fullName} ({c.employeeId})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Total Budget (&#8377;)</label>
              <input
                type="number"
                min="0"
                value={projectForm.totalBudget}
                onChange={(e) => setProjectForm((p) => ({ ...p, totalBudget: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Paid So Far (&#8377;)</label>
              <input
                type="number"
                min="0"
                value={projectForm.paidAmount}
                onChange={(e) => setProjectForm((p) => ({ ...p, paidAmount: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Target Due Date</label>
              <input
                type="date"
                value={projectForm.dueDate}
                onChange={(e) => setProjectForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">
                Deliverable / GitHub / Drive Link
              </label>
              <input
                type="url"
                value={projectForm.deliverableUrl}
                onChange={(e) => setProjectForm((p) => ({ ...p, deliverableUrl: e.target.value }))}
                placeholder="https://github.com/... or https://drive.google.com/..."
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">
                Milestones (Comma-separated)
              </label>
              <input
                type="text"
                value={projectForm.milestones}
                onChange={(e) => setProjectForm((p) => ({ ...p, milestones: e.target.value }))}
                placeholder="Architecture Setup, Core APIs, UI Dashboard, Viva & Docs"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <button type="submit" className="px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
            Create Project ({nextProjectCode})
          </button>
        </form>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <AdminSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by project code, title, client..."
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                statusFilter === st
                  ? 'bg-cyanAurora/20 border-cyanAurora text-cyanAurora'
                  : 'bg-slateDark/60 border-white/10 text-silverDim hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          icon={ProjectIcon}
          title="No matching projects"
          subtitle="Create a new project or convert a consultation inquiry from Student Inquiries."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((proj) => {
            const balance = Math.max(0, Number(proj.totalBudget || 0) - Number(proj.paidAmount || 0));
            return (
              <div key={proj._id} className="rounded-2xl bg-slateDark/70 border border-white/10 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-cyanAurora tracking-wider">{proj.projectCode}</span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-silverMid font-semibold">
                        {proj.category}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-cyanAurora/15 border border-cyanAurora/35 text-cyanAurora font-bold">
                        {proj.progress || 0}% Complete
                      </span>
                    </div>
                    <h5 className="text-lg font-bold text-white">{proj.title}</h5>
                    <div className="text-xs text-silverDim">
                      Client: <strong className="text-white">{proj.clientName}</strong>
                      {proj.clientEmail ? ` (${proj.clientEmail})` : ''} &bull; Lead:{' '}
                      <span className="text-silverMid">{proj.assignedTo}</span>
                      {proj.dueDate ? ` • Due: ${proj.dueDate}` : ''}
                    </div>
                    <div className="text-xs text-silverDim pt-0.5">
                      Budget: <strong className="text-white">&#8377;{Number(proj.totalBudget || 0).toLocaleString('en-IN')}</strong>{' '}
                      &bull; Paid:{' '}
                      <strong className="text-emerald-400">&#8377;{Number(proj.paidAmount || 0).toLocaleString('en-IN')}</strong>{' '}
                      &bull; Balance:{' '}
                      <strong className={balance > 0 ? 'text-amber-300' : 'text-emerald-400'}>
                        &#8377;{balance.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={proj.status}
                      onChange={(e) => onUpdateProject(proj._id, { status: e.target.value })}
                      className="luxury-input px-3 py-1.5 rounded-xl text-xs font-bold"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const next = window.prompt('Update total paid amount collected (INR):', String(proj.paidAmount || 0));
                        if (next !== null && !Number.isNaN(Number(next))) {
                          onUpdateProject(proj._id, { paidAmount: Number(next) });
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold border border-emerald-400/45 text-emerald-300 hover:bg-emerald-950/60 transition"
                    >
                      Update Payment
                    </button>
                    {proj.deliverableUrl && (
                      <a
                        href={proj.deliverableUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl text-xs font-bold btn-silver-outline"
                      >
                        Deliverable &#8599;
                      </a>
                    )}
                    <ConfirmDeleteButton onConfirm={() => onDeleteProject(proj)} />
                  </div>
                </div>

                {/* Progress Bar & Interactive Milestones */}
                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electricBlue to-cyanAurora transition-all duration-300"
                      style={{ width: `${proj.progress || 0}%` }}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {(proj.milestones || []).map((m, idx) => (
                      <label
                        key={`${m.title}-${idx}`}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs cursor-pointer transition ${
                          m.completed
                            ? 'bg-emerald-950/30 border-emerald-400/40 text-emerald-100'
                            : 'bg-obsidian/60 border-white/10 text-silverMid hover:border-cyanAurora/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(m.completed)}
                          onChange={() => onToggleMilestone(proj._id, idx)}
                          className="w-4 h-4 accent-cyan-400"
                        />
                        <span className="truncate">{m.title}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
