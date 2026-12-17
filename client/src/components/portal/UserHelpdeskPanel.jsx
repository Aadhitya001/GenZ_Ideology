import React, { useState } from 'react';
import { apiRequest } from '../../utils/api';

const CATEGORIES = [
  'Technical / Code Bug',
  'Viva & IEEE Guidance',
  'Payment / Invoice',
  'Certificate / Offer Letter',
  'HR / Payroll / Leave',
  'Project Delivery'
];

export default function UserHelpdeskPanel({ announcements = [], onToast }) {
  const [ticketForm, setTicketForm] = useState({
    requesterName: '',
    requesterEmail: '',
    requesterRole: 'Student',
    referenceId: '',
    category: 'Technical / Code Bug',
    priority: 'Medium',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const [lookupQuery, setLookupQuery] = useState('');
  const [tickets, setTickets] = useState([]);
  const [lookingUp, setLookingUp] = useState(false);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/erp/tickets', {
        method: 'POST',
        body: JSON.stringify(ticketForm)
      });
      setTickets((prev) => [res.ticket, ...prev]);
      setLookupQuery(ticketForm.requesterEmail);
      setTicketForm({
        requesterName: '',
        requesterEmail: ticketForm.requesterEmail,
        requesterRole: ticketForm.requesterRole,
        referenceId: '',
        category: 'Technical / Code Bug',
        priority: 'Medium',
        subject: '',
        message: ''
      });
      onToast(`Support Ticket ${res.ticket.ticketId} created & emailed!`);
    } catch (err) {
      onToast(err.message || 'Could not create support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookupTickets = async (e) => {
    e.preventDefault();
    const clean = lookupQuery.trim();
    if (!clean) return;
    setLookingUp(true);
    try {
      const res = await apiRequest(`/api/erp/tickets/lookup?query=${encodeURIComponent(clean)}`);
      setTickets(res.tickets || []);
      if (!(res.tickets || []).length) {
        onToast('No support tickets matched that Email, Reference ID, or Ticket ID.');
      }
    } catch (err) {
      onToast(err.message || 'Ticket lookup failed.');
    } finally {
      setLookingUp(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Notice Board */}
      {announcements.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">
            Studio Notice Board ({announcements.length})
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {announcements.map((an) => (
              <div key={an._id || an.title} className="rounded-2xl bg-[#071530]/90 border border-cyanAurora/35 p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyanAurora/15 text-cyanAurora border border-cyanAurora/35">
                    {an.audience}
                  </span>
                  <span className="text-[10px] text-amber-300 font-bold uppercase">{an.priority}</span>
                </div>
                <div className="text-sm font-bold text-white">{an.title}</div>
                <p className="text-xs text-silverMid leading-relaxed">{an.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Raise New Support / Viva / HR Ticket */}
      <form onSubmit={handleSubmitTicket} className="rounded-2xl bg-obsidian/85 border border-white/15 p-5 space-y-3.5">
        <div className="text-sm font-bold uppercase tracking-wider cyan-aurora-text">
          Raise ERP Support / Viva / Payroll Ticket
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={ticketForm.requesterName}
            onChange={(e) => setTicketForm((p) => ({ ...p, requesterName: e.target.value }))}
            placeholder="Your Name *"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-xs"
          />
          <input
            type="email"
            required
            value={ticketForm.requesterEmail}
            onChange={(e) => setTicketForm((p) => ({ ...p, requesterEmail: e.target.value }))}
            placeholder="Your Email *"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-xs"
          />
          <select
            value={ticketForm.requesterRole}
            onChange={(e) => setTicketForm((p) => ({ ...p, requesterRole: e.target.value }))}
            className="luxury-input px-3.5 py-2.5 rounded-xl text-xs"
          >
            <option value="Student">Student / Intern</option>
            <option value="Employee">Employee / Mentor</option>
            <option value="Client">Project Client</option>
          </select>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <select
            value={ticketForm.category}
            onChange={(e) => setTicketForm((p) => ({ ...p, category: e.target.value }))}
            className="luxury-input px-3.5 py-2.5 rounded-xl text-xs"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={ticketForm.priority}
            onChange={(e) => setTicketForm((p) => ({ ...p, priority: e.target.value }))}
            className="luxury-input px-3.5 py-2.5 rounded-xl text-xs"
          >
            <option value="Low">Priority: Low</option>
            <option value="Medium">Priority: Medium</option>
            <option value="High">Priority: High</option>
          </select>
          <input
            type="text"
            value={ticketForm.referenceId}
            onChange={(e) => setTicketForm((p) => ({ ...p, referenceId: e.target.value }))}
            placeholder="Ref ID (ENR / EMP / PRJ - optional)"
            className="luxury-input px-3.5 py-2.5 rounded-xl text-xs uppercase"
          />
        </div>

        <input
          type="text"
          required
          value={ticketForm.subject}
          onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
          placeholder="Short Subject (e.g., Need Viva Slides / Drive Access Question) *"
          className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-xs"
        />
        <textarea
          rows="2"
          required
          value={ticketForm.message}
          onChange={(e) => setTicketForm((p) => ({ ...p, message: e.target.value }))}
          placeholder="Describe your question or issue clearly..."
          className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-xs"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
        >
          {submitting ? 'Submitting Ticket...' : 'Submit Support Ticket ->'}
        </button>
      </form>

      {/* Check Existing Ticket Replies */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <form onSubmit={handleLookupTickets} className="grid sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            required
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
            placeholder="Check Ticket Status by Email, Ticket ID (TKT-2026-101) or Ref ID *"
            className="luxury-input sm:col-span-3 px-4 py-2 rounded-full text-xs"
          />
          <button
            type="submit"
            disabled={lookingUp}
            className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
          >
            {lookingUp ? 'Searching...' : 'Check Tickets'}
          </button>
        </form>

        {tickets.map((t) => (
          <div key={t._id} className="rounded-2xl bg-obsidian/80 border border-white/10 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-cyanAurora">{t.ticketId}</span>
                <span className="text-[11px] text-silverDim">{t.category}</span>
              </div>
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
            </div>
            <div className="text-sm font-bold text-white">{t.subject}</div>
            <p className="text-xs text-silverDim">{t.message}</p>
            {t.adminReply && (
              <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/40 p-3 text-xs text-emerald-100">
                <strong className="text-emerald-300">Studio Resolution:</strong> {t.adminReply}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
