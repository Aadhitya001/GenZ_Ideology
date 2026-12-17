import React from 'react';
import {
  AttendanceIcon,
  CareerIcon,
  CertIcon,
  CourseIcon,
  DatabaseIcon,
  FinanceIcon,
  formatBytes,
  IdCardIcon,
  InboxIcon,
  InternIcon,
  NoticeIcon,
  PlusIcon,
  ProjectIcon,
  RefreshIcon,
  RevenueIcon,
  ServiceIcon,
  SettingsIcon,
  TicketIcon
} from './AdminUi';

export default function AdminOverviewTab({
  certificates,
  offerLetters = [],
  idCards = [],
  experienceLetters = [],
  projects = [],
  attendance = [],
  leaves = [],
  payslips = [],
  expenses = [],
  tickets = [],
  programs,
  services,
  careers,
  inquiries,
  enrollments,
  nextCertId,
  storageStats,
  onRefreshStorage,
  onSelectTab
}) {
  const activeCerts = certificates.filter((c) => c.status === 'Active').length;
  const openPrograms = programs.filter((p) => p.status === 'Applications Open').length;
  const enrRevenue = enrollments.filter((e) => e.unlocked).reduce((sum, e) => sum + (Number(e.amountPaid) || 0), 0);
  const projectCollected = projects.reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
  const payrollOut = payslips.reduce((sum, p) => sum + (Number(p.netPay) || 0), 0);
  const expenseOut = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const totalRevenue = enrRevenue + projectCollected;
  const netBalance = totalRevenue - (payrollOut + expenseOut);
  const pendingApprovals = enrollments.filter((e) => !e.unlocked).length;
  const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
  const activeProjects = projects.filter((p) => p.status !== 'Delivered').length;

  const statCards = [
    {
      tab: 'finance',
      label: 'Net ERP Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: `Net Balance: ₹${netBalance.toLocaleString('en-IN')} • Outflow: ₹${(payrollOut + expenseOut).toLocaleString('en-IN')}`,
      icon: FinanceIcon,
      accent: 'from-emerald-500/20 to-teal-600/10 border-emerald-400/35 text-emerald-300'
    },
    {
      tab: 'projects',
      label: 'Projects & Tasks',
      value: `${activeProjects}/${projects.length}`,
      sub: `Collected: ₹${projectCollected.toLocaleString('en-IN')} • ${pendingApprovals} UTR Pending`,
      icon: ProjectIcon,
      accent: 'from-cyanAurora/20 to-blue-600/10 border-cyanAurora/35 text-cyanAurora'
    },
    {
      tab: 'attendance',
      label: 'HR & Payroll',
      value: `${idCards.length} Staff`,
      sub: `${attendance.length} Check-ins • ${pendingLeaves} Pending Leaves • ${payslips.length} Payslips`,
      icon: AttendanceIcon,
      accent: 'from-sky-500/20 to-indigo-600/10 border-sky-400/35 text-sky-300'
    },
    {
      tab: 'helpdesk',
      label: 'Helpdesk & Leads',
      value: `${openTickets} Open`,
      sub: `${inquiries.length} Inquiries • ${activeCerts} Certs • ${openPrograms}/${programs.length} Batches`,
      icon: TicketIcon,
      accent: 'from-violet-500/20 to-cyanAurora/10 border-violet-400/35 text-violet-300'
    }
  ];

  const quickActions = [
    { tab: 'projects', label: `Projects (${projects.length})`, icon: ProjectIcon, primary: true },
    { tab: 'enrollments', label: `Enrollments & Invoices (${enrollments.length})`, icon: RevenueIcon },
    { tab: 'finance', label: `Finance & Expenses`, icon: FinanceIcon },
    { tab: 'attendance', label: `Attendance & Leaves (${pendingLeaves})`, icon: AttendanceIcon },
    { tab: 'payroll', label: `Payroll & Payslips (${payslips.length})`, icon: RevenueIcon },
    { tab: 'helpdesk', label: `Helpdesk & Notices (${openTickets})`, icon: NoticeIcon },
    { tab: 'idCards', label: `ID Cards (${idCards.length})`, icon: IdCardIcon },
    { tab: 'experienceLetters', label: `Experience (${experienceLetters.length})`, icon: CertIcon },
    { tab: 'offerLetters', label: `Offer Letters (${offerLetters.length})`, icon: PlusIcon },
    { tab: 'certificates', label: `Certificates (${certificates.length})`, icon: CertIcon },
    { tab: 'internships', label: 'Internships & Courses', icon: InternIcon },
    { tab: 'settings', label: 'Contact & Password', icon: SettingsIcon }
  ];

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <div className="rounded-2xl border border-cyanAurora/30 bg-gradient-to-r from-[#081533]/90 via-[#050d22]/95 to-[#081533]/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-cyanAurora font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Studio Overview
          </div>
          <h4 className="text-xl sm:text-2xl font-bold silver-foil-text">Welcome to GenZ Ideology Command Center</h4>
          <p className="text-xs sm:text-sm text-silverDim">
            Monitor student enrollments, respond to consultation leads, publish batches, and issue QR-verified credentials in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('certificates')}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora"
        >
          <PlusIcon className="w-4 h-4" />
          Issue New Certificate
        </button>
      </div>

      {/* Clickable KPI Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectTab(card.tab)}
              className="text-left group rounded-2xl p-4 sm:p-5 border border-slate-700/70 bg-[#050c1e]/85 hover:border-cyanAurora/55 hover:-translate-y-0.5 transition duration-200 shadow-lg"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <span className="text-[11px] uppercase tracking-[0.16em] text-silverDim font-semibold">{card.label}</span>
                <span className={`w-9 h-9 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-cyanAurora transition">
                {card.value}
              </div>
              <div className="text-xs text-silverDim mt-1.5 truncate">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Database Storage & Collection Usage */}
      <div className="rounded-2xl border border-cyanAurora/35 bg-gradient-to-br from-[#061028]/95 via-[#040a1a]/95 to-[#061028]/95 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-cyanAurora/15 border border-cyanAurora/40 text-cyanAurora flex items-center justify-center shrink-0">
              <DatabaseIcon className="w-5 h-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h5 className="text-base sm:text-lg font-bold text-white">Database Storage &amp; Capacity</h5>
                {storageStats && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyanAurora/15 border border-cyanAurora/40 text-cyanAurora">
                    {storageStats.engineLabel}
                  </span>
                )}
              </div>
              <p className="text-xs text-silverDim">
                {storageStats
                  ? `Store: ${storageStats.databaseName} • ${storageStats.totalDocuments} Total Records across ${storageStats.collectionCount} Collections`
                  : 'Loading storage metrics...'}
              </p>
            </div>
          </div>
          {onRefreshStorage && (
            <button
              type="button"
              onClick={onRefreshStorage}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15 transition"
            >
              <RefreshIcon className="w-3.5 h-3.5" />
              Refresh Storage
            </button>
          )}
        </div>

        {storageStats && (
          <>
            {storageStats.mode === 'local' && (
              <div className="rounded-xl border border-amber-400/45 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 leading-relaxed">
                <strong className="text-amber-300 uppercase tracking-wider mr-1.5">
                  {String(storageStats.hostLabel || '').includes('tmp')
                    ? 'Ephemeral Vercel /tmp Mode:'
                    : 'Local JSON Store Mode:'}
                </strong>
                {String(storageStats.hostLabel || '').includes('tmp')
                  ? 'MONGO_URI is missing in Vercel Environment Variables! Serverless /tmp resets on new containers, so submitted data will not persist. Add your MongoDB Atlas connection string as MONGO_URI in Vercel → Project Settings → Environment Variables and redeploy.'
                  : 'Saving locally to server/.local-db.json (not MongoDB Atlas). Add your MongoDB Atlas URI to MONGO_URI in server/.env to store data in MongoDB Atlas.'}
              </div>
            )}

            {/* Top Metrics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl p-3 bg-abyss/85 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider text-silverDim">Database Used</div>
                <div className="text-lg sm:text-xl font-bold text-cyanAurora mt-0.5">{formatBytes(storageStats.usedBytes)}</div>
                <div className="text-[11px] text-silverDim">Raw Data: {formatBytes(storageStats.dataSizeBytes)}</div>
              </div>
              <div className="rounded-xl p-3 bg-abyss/85 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider text-silverDim">Quota Available</div>
                <div className="text-lg sm:text-xl font-bold text-emerald-300 mt-0.5">{formatBytes(storageStats.freeBytes)}</div>
                <div className="text-[11px] text-silverDim">Total Quota: {formatBytes(storageStats.quotaBytes)}</div>
              </div>
              <div className="rounded-xl p-3 bg-abyss/85 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider text-silverDim">Index / Overhead</div>
                <div className="text-lg sm:text-xl font-bold text-white mt-0.5">{formatBytes(storageStats.indexSizeBytes)}</div>
                <div className="text-[11px] text-silverDim">{storageStats.totalDocuments} Stored Docs</div>
              </div>
              <div className="rounded-xl p-3 bg-abyss/85 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider text-silverDim">
                  {storageStats.diskFreeBytes ? 'Host Disk Free' : 'Utilization'}
                </div>
                <div className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  {storageStats.diskFreeBytes
                    ? formatBytes(storageStats.diskFreeBytes)
                    : `${storageStats.usedPercent}%`}
                </div>
                <div className="text-[11px] text-silverDim">
                  {storageStats.usedPercent}% of {formatBytes(storageStats.quotaBytes)} used
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-silverMid font-semibold">Storage Utilization Meter</span>
                <span className="text-cyanAurora font-bold">
                  {formatBytes(storageStats.usedBytes)} / {formatBytes(storageStats.quotaBytes)} ({storageStats.usedPercent}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-900 border border-slate-700/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-electricBlue via-cyanAurora to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.max(storageStats.usedPercent > 0 ? 1.5 : 0, Math.min(100, storageStats.usedPercent))}%` }}
                />
              </div>
            </div>

            {/* Per-Collection Breakdown */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 pt-1">
              {(storageStats.collections || []).map((col) => {
                const maxSize = Math.max(1, ...(storageStats.collections || []).map((c) => c.sizeBytes || 0));
                const relPct = Math.max(4, Math.round(((col.sizeBytes || 0) / maxSize) * 100));
                return (
                  <div key={col.key} className="rounded-xl p-3 bg-[#050b1b] border border-slate-800/90 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{col.label}</span>
                      <span className="text-[11px] font-semibold text-cyanAurora shrink-0">{formatBytes(col.sizeBytes)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full bg-cyanAurora/80" style={{ width: `${relPct}%` }} />
                    </div>
                    <div className="text-[10px] text-silverDim">{col.count} records</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Quick Shortcuts */}
      <div className="rounded-2xl border border-slate-800 bg-[#050b1a]/80 p-4 space-y-3">
        <div className="text-xs uppercase tracking-[0.18em] text-silverMid font-bold">Quick Studio Actions</div>
        <div className="flex flex-wrap gap-2.5">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                onClick={() => onSelectTab(act.tab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider transition ${
                  act.primary
                    ? 'btn-aurora'
                    : 'bg-slateDark/90 border border-slate-700/80 text-silverLight hover:border-cyanAurora/50 hover:text-cyanAurora'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {act.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Split View */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Recent Leads */}
        <div className="rounded-2xl border border-slate-700/70 bg-[#050c1d]/85 p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <InboxIcon className="w-4 h-4 text-cyanAurora" />
              <h5 className="text-base font-bold text-white">Recent Consultation Inquiries</h5>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('inquiries')}
              className="text-xs font-semibold text-cyanAurora hover:underline"
            >
              View All ({inquiries.length}) &rarr;
            </button>
          </div>
          {!inquiries.length ? (
            <p className="text-xs text-silverDim py-4">No student inquiries submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {inquiries.slice(0, 4).map((inq) => (
                <div key={inq._id} className="rounded-xl p-3 bg-abyss/80 border border-slate-800/90 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">{inq.name}</div>
                    <div className="text-xs text-cyanAurora truncate">{inq.interest}</div>
                    <div className="text-[11px] text-silverDim truncate mt-0.5">{inq.email} &bull; {inq.phone}</div>
                  </div>
                  <span className="text-[10px] text-silverDim shrink-0">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Paid Enrollments */}
        <div className="rounded-2xl border border-slate-700/70 bg-[#050c1d]/85 p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <RevenueIcon className="w-4 h-4 text-emerald-400" />
              <h5 className="text-base font-bold text-white">Recent Paid Enrollments</h5>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('enrollments')}
              className="text-xs font-semibold text-cyanAurora hover:underline"
            >
              Manage ({enrollments.length}) &rarr;
            </button>
          </div>
          {!enrollments.length ? (
            <p className="text-xs text-silverDim py-4">No paid enrollments recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {enrollments.slice(0, 4).map((enr) => {
                const total = (enr.modules || []).length || 1;
                const done = (enr.modules || []).filter((m) => m.completed).length;
                const pct = Math.round((done / total) * 100);
                return (
                  <div key={enr._id} className="rounded-xl p-3 bg-abyss/80 border border-slate-800/90 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {enr.studentName} <span className="text-xs font-normal text-silverDim">&bull; {enr.enrollmentId}</span>
                      </div>
                      <div className="text-xs text-silverMid truncate">{enr.programTitle}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-emerald-300">&#8377;{enr.amountPaid}</div>
                      <div className="text-[10px] text-cyanAurora">{enr.certificateId ? 'Certified' : `${pct}% Done`}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Career & Catalog Summary Strip */}
      <div className="rounded-2xl border border-slate-800 bg-[#050b1a]/70 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-silverDim">
        <div className="flex items-center gap-2">
          <CareerIcon className="w-4 h-4 text-cyanAurora" />
          <span>
            Active Studio Catalog: <strong className="text-white">{programs.length}</strong> Programs,{' '}
            <strong className="text-white">{services.length}</strong> Services,{' '}
            <strong className="text-white">{careers.length}</strong> Open Career Roles
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('careers')}
          className="text-cyanAurora font-semibold hover:underline"
        >
          Manage Roles &rarr;
        </button>
      </div>
    </div>
  );
}
