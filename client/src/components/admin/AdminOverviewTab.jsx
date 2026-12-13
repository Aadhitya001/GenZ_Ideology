import React from 'react';
import {
  CareerIcon,
  CertIcon,
  CourseIcon,
  InboxIcon,
  InternIcon,
  PlusIcon,
  RevenueIcon,
  ServiceIcon,
  SettingsIcon
} from './AdminUi';

export default function AdminOverviewTab({
  certificates,
  programs,
  services,
  careers,
  inquiries,
  enrollments,
  nextCertId,
  onSelectTab
}) {
  const activeCerts = certificates.filter((c) => c.status === 'Active').length;
  const openPrograms = programs.filter((p) => p.status === 'Applications Open').length;
  const totalRevenue = enrollments.reduce((sum, e) => sum + (Number(e.amountPaid) || 0), 0);
  const pendingGrad = enrollments.filter((e) => !e.certificateId).length;

  const statCards = [
    {
      tab: 'certificates',
      label: 'Issued Certificates',
      value: certificates.length,
      sub: `${activeCerts} Active • Next: ${nextCertId}`,
      icon: CertIcon,
      accent: 'from-cyanAurora/20 to-blue-600/10 border-cyanAurora/35 text-cyanAurora'
    },
    {
      tab: 'enrollments',
      label: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: `${enrollments.length} Paid Enrollments (${pendingGrad} Pending Cert)`,
      icon: RevenueIcon,
      accent: 'from-emerald-500/20 to-teal-600/10 border-emerald-400/35 text-emerald-300'
    },
    {
      tab: 'inquiries',
      label: 'Consultation Leads',
      value: inquiries.length,
      sub: inquiries.length ? `Latest: ${inquiries[0].name}` : 'Inbox is up to date',
      icon: InboxIcon,
      accent: 'from-sky-500/20 to-indigo-600/10 border-sky-400/35 text-sky-300'
    },
    {
      tab: 'internships',
      label: 'Live Batches & Services',
      value: `${openPrograms}/${programs.length}`,
      sub: `${services.length} Services • ${careers.length} Open Roles`,
      icon: InternIcon,
      accent: 'from-violet-500/20 to-cyanAurora/10 border-violet-400/35 text-violet-300'
    }
  ];

  const quickActions = [
    { tab: 'certificates', label: 'Issue Certificate', icon: PlusIcon, primary: true },
    { tab: 'internships', label: 'Manage Internships', icon: InternIcon },
    { tab: 'courses', label: 'Manage Courses', icon: CourseIcon },
    { tab: 'services', label: 'Services & Careers', icon: ServiceIcon },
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
