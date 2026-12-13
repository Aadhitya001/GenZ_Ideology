import React, { useMemo, useState } from 'react';
import { AdminEmptyState, AdminSearchInput, CareerIcon, ConfirmDeleteButton, ServiceIcon } from './AdminUi';

export function AdminServicesTab({ services, form, setForm, onSubmit, onDelete }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.tag || '').toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q)
    );
  }, [services, search]);

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xl font-bold text-white">Services &amp; Solutions</h4>
        <p className="text-xs text-silverDim">Manage project deliverables, website packages, and academic mentoring offerings.</p>
      </div>

      <form onSubmit={onSubmit} className="rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4">
        <h5 className="text-base font-bold text-white border-b border-slate-800 pb-2.5">Add New Service / Solution</h5>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Service Title"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            value={form.tag}
            onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
            placeholder="Category Badge (e.g., Academic Engineering)"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
          />
        </div>
        <input
          type="text"
          required
          value={form.highlights}
          onChange={(e) => setForm((p) => ({ ...p, highlights: e.target.value }))}
          placeholder="Highlights (comma-separated, e.g., Full Source Code, Live Demo)"
          className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
        />
        <textarea
          rows="2"
          required
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          placeholder="Detailed service description..."
          className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
        />
        <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
          Add Service
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h5 className="text-base font-bold text-white">
          Published Services <span className="text-xs font-normal text-silverDim">({filtered.length} of {services.length})</span>
        </h5>
        <AdminSearchInput value={search} onChange={setSearch} placeholder="Search services..." />
      </div>

      {!filtered.length ? (
        <AdminEmptyState icon={ServiceIcon} title="No matching services" subtitle="Add a new service above or adjust your search." />
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <div
              key={s._id}
              className="rounded-2xl p-4 border border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] text-cyanAurora uppercase tracking-wider font-bold">{s.tag}</div>
                <div className="font-bold text-white text-base">{s.title}</div>
                <p className="text-xs text-silverDim line-clamp-2">{s.description}</p>
              </div>
              <div className="shrink-0">
                <ConfirmDeleteButton onConfirm={() => onDelete(s._id)} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminCareersTab({ careers, form, setForm, onSubmit, onDelete }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return careers;
    return careers.filter(
      (c) =>
        (c.title || '').toLowerCase().includes(q) ||
        (c.type || '').toLowerCase().includes(q) ||
        (c.compensation || '').toLowerCase().includes(q)
    );
  }, [careers, search]);

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xl font-bold text-white">Open Careers &amp; Mentorship Roles</h4>
        <p className="text-xs text-silverDim">Publish studio hiring roles displayed on the public Careers section.</p>
      </div>

      <form onSubmit={onSubmit} className="rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4">
        <h5 className="text-base font-bold text-white border-b border-slate-800 pb-2.5">Publish Open Career Role</h5>
        <div className="grid sm:grid-cols-3 gap-3.5">
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Role Title"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            value={form.type}
            onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
            placeholder="Type (e.g., Part-Time • Remote)"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            value={form.compensation}
            onChange={(e) => setForm((p) => ({ ...p, compensation: e.target.value }))}
            placeholder="Compensation / Perks"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
          />
        </div>
        <textarea
          rows="2"
          required
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          placeholder="Responsibilities..."
          className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
        />
        <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
          Publish Role
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h5 className="text-base font-bold text-white">
          Active Roles <span className="text-xs font-normal text-silverDim">({filtered.length} of {careers.length})</span>
        </h5>
        <AdminSearchInput value={search} onChange={setSearch} placeholder="Search roles..." />
      </div>

      {!filtered.length ? (
        <AdminEmptyState icon={CareerIcon} title="No matching career roles" subtitle="Publish an open role above or clear your search filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl p-4 border border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="font-bold text-white text-base">{c.title}</div>
                <div className="text-xs text-cyanAurora font-semibold">
                  {c.type} &bull; <span className="text-silverMid font-normal">{c.compensation}</span>
                </div>
                <p className="text-xs text-silverDim line-clamp-2">{c.description}</p>
              </div>
              <div className="shrink-0">
                <ConfirmDeleteButton onConfirm={() => onDelete(c._id)} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
