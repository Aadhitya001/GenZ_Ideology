import React, { useState } from 'react';
import { apiRequest } from '../../utils/api';

export default function UserProjectsPanel({ onToast }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleLookup = async (e) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) {
      onToast('Enter your Project Code (e.g., PRJ-2026-101) or Email.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest(`/api/erp/projects/lookup?query=${encodeURIComponent(clean)}`);
      setProjects(res.projects || []);
      setSearched(true);
      if (!(res.projects || []).length) {
        onToast('No project found for that Project Code or Email.');
      }
    } catch (err) {
      onToast(err.message || 'Project lookup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleLookup} className="grid sm:grid-cols-4 gap-2.5">
        <input
          type="text"
          required
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Project Code (PRJ-2026-101) or Registered Email *"
          className="luxury-input sm:col-span-3 px-4 py-2.5 rounded-full text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora shrink-0"
        >
          {loading ? 'Loading...' : 'Track Project'}
        </button>
      </form>

      {!projects.length ? (
        <div className="rounded-2xl bg-obsidian/80 border border-white/10 p-8 text-center space-y-2">
          <div className="text-lg font-bold text-white">
            {searched ? 'No Matching Project Records' : 'Track Final-Year, IEEE & Client Projects'}
          </div>
          <p className="text-sm text-silverDim max-w-lg mx-auto">
            Enter your assigned <span className="text-cyanAurora font-semibold">Project Code</span> (e.g.{' '}
            <code>PRJ-2026-101</code>) or client email to view live development progress, milestones, mentor details, and deliverable links.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((proj) => {
            const balance = Math.max(0, Number(proj.totalBudget || 0) - Number(proj.paidAmount || 0));
            return (
              <div key={proj._id} className="rounded-2xl bg-obsidian/85 border border-cyanAurora/35 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-cyanAurora uppercase">{proj.projectCode}</span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-silverMid font-semibold">
                        {proj.category}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-bold">
                        {proj.status}
                      </span>
                    </div>
                    <h4 className="text-xl font-bold text-white mt-1">{proj.title}</h4>
                    <div className="text-xs text-silverDim mt-0.5">
                      Lead Mentor: <strong className="text-silverLight">{proj.assignedTo}</strong>
                      {proj.dueDate ? ` • Target Date: ${proj.dueDate}` : ''}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-silverDim">Completion</div>
                    <div className="text-2xl font-bold cyan-aurora-text">{proj.progress || 0}%</div>
                  </div>
                </div>

                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyanAurora to-electricBlue transition-all duration-300"
                    style={{ width: `${proj.progress || 0}%` }}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-2">
                  {(proj.milestones || []).map((m, idx) => (
                    <div
                      key={`${m.title}-${idx}`}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                        m.completed
                          ? 'bg-emerald-950/35 border-emerald-400/40 text-emerald-200'
                          : 'bg-slateDark/60 border-white/10 text-silverDim'
                      }`}
                    >
                      <span>{m.title}</span>
                      <span className="font-bold shrink-0">{m.completed ? '✓ Done' : 'Pending'}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="text-silverDim">
                    Contract: <strong className="text-white">&#8377;{Number(proj.totalBudget || 0).toLocaleString('en-IN')}</strong>{' '}
                    &bull; Paid: <strong className="text-emerald-400">&#8377;{Number(proj.paidAmount || 0).toLocaleString('en-IN')}</strong>{' '}
                    &bull; Balance:{' '}
                    <strong className={balance > 0 ? 'text-amber-300' : 'text-emerald-400'}>
                      &#8377;{balance.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  {proj.deliverableUrl && (
                    <a
                      href={proj.deliverableUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                    >
                      Open Deliverable / Repo &#8599;
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
