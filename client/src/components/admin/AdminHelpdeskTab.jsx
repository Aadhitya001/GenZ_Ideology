import React, { useState } from 'react';
import { AdminEmptyState, ConfirmDeleteButton, NoticeIcon, TicketIcon } from './AdminUi';

export default function AdminHelpdeskTab({
  tickets = [],
  announcements = [],
  announcementForm,
  setAnnouncementForm,
  onUpdateTicket,
  onDeleteTicket,
  onCreateAnnouncement,
  onToggleAnnouncementPin,
  onDeleteAnnouncement
}) {
  const [replyDrafts, setReplyDrafts] = useState({});
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredTickets = tickets.filter((t) => (statusFilter === 'All' ? true : t.status === statusFilter));

  return (
    <div className="space-y-8">
      {/* ERP Support & Viva Tickets Queue */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-xl font-bold silver-foil-text">Helpdesk, Viva &amp; Support Tickets</h4>
            <p className="text-xs text-silverDim mt-0.5">
              Resolve student, employee, and client queries with live email updates and portal sync.
            </p>
          </div>
          <div className="flex gap-1.5">
            {['All', 'Open', 'In Progress', 'Resolved'].map((st) => (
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

        {filteredTickets.length === 0 ? (
          <AdminEmptyState icon={TicketIcon} title="No support tickets" subtitle="Tickets raised in the User ERP Portal appear here." />
        ) : (
          <div className="space-y-3">
            {filteredTickets.map((t) => {
              const draft = replyDrafts[t._id] ?? t.adminReply ?? '';
              return (
                <div key={t._id} className="rounded-2xl bg-slateDark/70 border border-white/10 p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-cyanAurora">{t.ticketId}</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            t.status === 'Resolved'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                              : t.status === 'In Progress'
                              ? 'bg-cyanAurora/15 text-cyanAurora border-cyanAurora/40'
                              : 'bg-amber-950 text-amber-300 border-amber-400/50'
                          }`}
                        >
                          {t.status}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-silverMid">
                          {t.requesterRole} &bull; {t.category}
                        </span>
                        {t.referenceId && (
                          <span className="text-[11px] text-cyanAurora font-bold">Ref: {t.referenceId}</span>
                        )}
                      </div>
                      <h5 className="text-base font-bold text-white">{t.subject}</h5>
                      <div className="text-xs text-silverDim">
                        From: <strong className="text-white">{t.requesterName}</strong> ({t.requesterEmail}) &bull; Priority:{' '}
                        <span className="text-amber-300 font-semibold">{t.priority}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-silverMid pt-1">{t.message}</p>
                    </div>
                    <ConfirmDeleteButton onConfirm={() => onDeleteTicket(t)} />
                  </div>

                  <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t._id]: e.target.value }))}
                      placeholder="Write admin resolution / reply for user..."
                      className="luxury-input flex-1 px-3.5 py-2 rounded-xl text-xs"
                    />
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateTicket(t._id, { status: 'In Progress', adminReply: draft })}
                        className="px-3 py-2 rounded-xl text-xs font-bold border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/15 transition"
                      >
                        Mark In Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateTicket(t._id, { status: 'Resolved', adminReply: draft })}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600/85 hover:bg-emerald-500 text-white transition"
                      >
                        Resolve &amp; Email
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Studio Notice Board / Announcements */}
      <div className="space-y-4 pt-4 border-t border-white/10">
        <h4 className="text-xl font-bold silver-foil-text">Studio Notice Board &amp; Announcements</h4>
        <form
          onSubmit={onCreateAnnouncement}
          className="rounded-2xl bg-slateDark/70 border border-cyanAurora/35 p-5 space-y-4"
        >
          <div className="grid sm:grid-cols-4 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Notice Title *</label>
              <input
                type="text"
                required
                value={announcementForm.title}
                onChange={(e) => setAnnouncementForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., IEEE Batch Review Schedule / Holiday Notice"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Target Audience</label>
              <select
                value={announcementForm.audience}
                onChange={(e) => setAnnouncementForm((p) => ({ ...p, audience: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="All Users">All Users</option>
                <option value="Students & Interns">Students &amp; Interns</option>
                <option value="Employees & Mentors">Employees &amp; Mentors</option>
                <option value="Clients">Clients</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Priority</label>
              <select
                value={announcementForm.priority}
                onChange={(e) => setAnnouncementForm((p) => ({ ...p, priority: e.target.value }))}
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              >
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Announcement Message *</label>
            <textarea
              rows="2"
              required
              value={announcementForm.message}
              onChange={(e) => setAnnouncementForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Write the notice visible inside the User ERP Portal..."
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
            Publish Announcement
          </button>
        </form>

        {announcements.length === 0 ? (
          <AdminEmptyState icon={NoticeIcon} title="No announcements published" subtitle="Publish studio notices above." />
        ) : (
          <div className="space-y-2.5">
            {announcements.map((an) => (
              <div
                key={an._id}
                className="rounded-2xl bg-slateDark/70 border border-white/10 p-4 flex flex-wrap items-start justify-between gap-3"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyanAurora/15 border border-cyanAurora/40 text-cyanAurora">
                      {an.audience}
                    </span>
                    <span className="text-[11px] text-amber-300 font-bold">{an.priority}</span>
                    {an.pinned && <span className="text-[10px] text-emerald-300 font-bold uppercase">Pinned</span>}
                  </div>
                  <div className="text-base font-bold text-white">{an.title}</div>
                  <p className="text-xs text-silverMid">{an.message}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleAnnouncementPin(an)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold btn-silver-outline"
                  >
                    {an.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <ConfirmDeleteButton onConfirm={() => onDeleteAnnouncement(an)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
