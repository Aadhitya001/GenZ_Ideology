import React, { useMemo, useState } from 'react';
import { AdminEmptyState, AdminSearchInput, ConfirmDeleteButton, InboxIcon, RevenueIcon } from './AdminUi';

export function AdminInquiriesTab({
  inquiries,
  onClearInquiries,
  onCopyText,
  onPrepareOfferFromInquiry,
  onPrepareProjectFromInquiry
}) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (i) =>
        (i.name || '').toLowerCase().includes(q) ||
        (i.email || '').toLowerCase().includes(q) ||
        (i.phone || '').toLowerCase().includes(q) ||
        (i.interest || '').toLowerCase().includes(q) ||
        (i.message || '').toLowerCase().includes(q)
    );
  }, [inquiries, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-white">Consultation &amp; Job Inquiries</h4>
          <p className="text-xs text-silverDim">
            Follow up directly via WhatsApp or Email with one click. Total leads: {inquiries.length}
          </p>
        </div>
        {inquiries.length > 0 && (
          <ConfirmDeleteButton label="Clear Entire Inbox" size="md" onConfirm={onClearInquiries} />
        )}
      </div>

      <AdminSearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search leads by name, email, phone, or interest..."
      />

      {!filtered.length ? (
        <AdminEmptyState
          icon={InboxIcon}
          title={inquiries.length ? 'No matching leads found' : 'Consultation inbox is empty'}
          subtitle={inquiries.length ? 'Try another search keyword.' : 'New consultation and career applications will appear here.'}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => {
            const digits = String(inq.phone || '').replace(/\D/g, '');
            const waNumber = digits.length === 10 ? `91${digits}` : digits;
            return (
              <div
                key={inq._id}
                className="rounded-2xl p-4 sm:p-5 border border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40 transition space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white text-base">{inq.name}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyanAurora/10 border border-cyanAurora/35 text-cyanAurora">
                        {inq.interest}
                      </span>
                    </div>
                    <div className="text-xs text-silverMid mt-1">
                      Phone: <span className="text-white">{inq.phone}</span> &bull; Email:{' '}
                      <span className="text-white">{inq.email}</span>
                    </div>
                  </div>
                  <span className="text-xs text-silverDim">{new Date(inq.createdAt).toLocaleString()}</span>
                </div>

                <p className="text-sm text-silverLight bg-abyss/90 p-3.5 rounded-xl border border-slate-800 leading-relaxed">
                  {inq.message}
                </p>

                <div className="flex flex-wrap gap-2">
                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi ${inq.name}, reaching out from GenZ Ideology regarding "${inq.interest}".`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/80 transition"
                    >
                      Reply on WhatsApp &rarr;
                    </a>
                  )}
                  <a
                    href={`mailto:${inq.email}?subject=${encodeURIComponent(`GenZ Ideology — ${inq.interest}`)}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15 transition"
                  >
                    Send Email
                  </a>
                  <button
                    type="button"
                    onClick={() => onCopyText(inq.email, 'Student email')}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-700 text-silverMid hover:text-white transition"
                  >
                    Copy Email
                  </button>
                  {onPrepareOfferFromInquiry && (
                    <button
                      type="button"
                      onClick={() => onPrepareOfferFromInquiry(inq)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold btn-aurora transition"
                    >
                      Issue Offer Letter &rarr;
                    </button>
                  )}
                  {onPrepareProjectFromInquiry && (
                    <button
                      type="button"
                      onClick={() => onPrepareProjectFromInquiry(inq)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold btn-silver-outline transition"
                    >
                      Create ERP Project &rarr;
                    </button>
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

export function AdminEnrollmentsTab({
  enrollments,
  onToggleAccess,
  onCompleteEnrollment,
  onPrepareOfferFromEnrollment,
  onViewInvoice
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const totalRevenue = useMemo(
    () => enrollments.reduce((sum, e) => sum + (Number(e.amountPaid) || 0), 0),
    [enrollments]
  );
  const pendingCount = useMemo(
    () => enrollments.filter((e) => !e.unlocked).length,
    [enrollments]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrollments.filter((e) => {
      const hasCert = Boolean(e.certificateId);
      if (filter === 'Pending Access' && e.unlocked) return false;
      if (filter === 'Unlocked' && (!e.unlocked || hasCert)) return false;
      if (filter === 'Certified' && !hasCert) return false;
      if (!q) return true;
      return (
        (e.enrollmentId || '').toLowerCase().includes(q) ||
        (e.studentName || '').toLowerCase().includes(q) ||
        (e.studentEmail || '').toLowerCase().includes(q) ||
        (e.programTitle || '').toLowerCase().includes(q) ||
        (e.transactionId || '').toLowerCase().includes(q)
      );
    });
  }, [enrollments, search, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-white">Paid Enrollments &amp; Manual Access Control</h4>
          <p className="text-xs text-silverDim">
            Verify student payment references and click Approve &amp; Grant Access to unlock Drive videos &amp; modules.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {pendingCount > 0 && (
            <span className="px-3.5 py-2 rounded-xl bg-amber-950/70 border border-amber-400/50 text-xs font-bold text-amber-300">
              {pendingCount} Pending Approval
            </span>
          )}
          <div className="px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs font-bold text-emerald-300">
            Revenue: &#8377;{totalRevenue.toLocaleString('en-IN')} ({enrollments.length} Students)
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search student, enrollment ID, program, or Txn ID..."
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="luxury-input px-3 py-2 rounded-xl text-xs"
        >
          <option value="All">All Enrollments</option>
          <option value="Pending Access">Pending Access Approval</option>
          <option value="Unlocked">Unlocked / In Progress</option>
          <option value="Certified">Certified</option>
        </select>
      </div>

      {!filtered.length ? (
        <AdminEmptyState
          icon={RevenueIcon}
          title={enrollments.length ? 'No matching enrollments' : 'No paid enrollments recorded yet'}
          subtitle={enrollments.length ? 'Adjust your search query or status filter.' : 'Submitted student enrollments will appear here for Admin verification.'}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((enr) => {
            const total = (enr.modules || []).length || 1;
            const done = (enr.modules || []).filter((m) => m.completed).length;
            const pct = Math.round((done / total) * 100);
            const isUnlocked = Boolean(enr.unlocked);
            return (
              <div
                key={enr._id}
                className={`rounded-2xl p-4 sm:p-5 border transition flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  isUnlocked
                    ? 'border-slate-700/70 bg-[#050c1d]/85 hover:border-cyanAurora/40'
                    : 'border-amber-400/50 bg-[#140e04]/60 hover:border-amber-300'
                }`}
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-cyanAurora text-sm">{enr.enrollmentId}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                      Paid &#8377;{enr.amountPaid}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        isUnlocked
                          ? 'bg-cyanAurora/15 text-cyanAurora border-cyanAurora/45'
                          : 'bg-amber-950 text-amber-300 border-amber-400/60'
                      }`}
                    >
                      {isUnlocked ? 'Access Granted' : 'Pending Admin Approval'}
                    </span>
                    <span className="text-xs text-silverDim">&bull; Txn: {enr.transactionId}</span>
                  </div>
                  <div className="text-base font-bold text-white">
                    {enr.studentName} &mdash; <span className="text-silverMid font-normal">{enr.programTitle}</span>
                  </div>
                  <div className="text-xs text-silverDim">
                    {enr.studentEmail} &bull; {enr.studentPhone}
                    {enr.driveLink ? ' • Drive Video Folder Linked' : ''}
                  </div>
                  {/* Progress Bar */}
                  <div className="max-w-sm space-y-1 pt-0.5">
                    <div className="flex items-center justify-between text-[11px] text-silverMid">
                      <span>Module Completion ({done}/{total})</span>
                      <span className="text-cyanAurora font-bold">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-electricBlue to-cyanAurora transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {!isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onToggleAccess && onToggleAccess(enr._id, true)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora"
                    >
                      Approve &amp; Grant Access &rarr;
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleAccess && onToggleAccess(enr._id, false)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border border-amber-500/45 text-amber-300 hover:bg-amber-950/60 transition"
                    >
                      Revoke Access
                    </button>
                  )}

                  {onPrepareOfferFromEnrollment && (
                    <button
                      type="button"
                      onClick={() => onPrepareOfferFromEnrollment(enr)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold btn-silver-outline"
                    >
                      Issue Offer Letter
                    </button>
                  )}

                  {onViewInvoice && (
                    <button
                      type="button"
                      onClick={() => onViewInvoice(enr)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/15 transition"
                    >
                      {enr.invoiceNumber ? `Invoice (${enr.invoiceNumber})` : 'Generate Invoice'}
                    </button>
                  )}

                  {isUnlocked && (
                    enr.certificateId ? (
                      <span className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-bold bg-cyanAurora/15 border border-cyanAurora/45 text-cyanAurora">
                        Cert Issued: {enr.certificateId}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCompleteEnrollment(enr._id)}
                        className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-emerald-400/50 text-emerald-300 hover:bg-emerald-950/60 transition"
                      >
                        Complete &amp; Auto-Issue Cert
                      </button>
                    )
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
