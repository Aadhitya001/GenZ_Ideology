import React, { useState } from 'react';
import SpotlightCard from './SpotlightCard';

export default function ProgramsSection({
  programs,
  unlockedProgramIds = [],
  pendingProgramIds = [],
  onPayAndUnlock,
  onApplyProgram,
  onJoinWaitlist,
  onOpenPortal
}) {
  const [filter, setFilter] = useState('all');

  const filtered = programs.filter((p) => filter === 'all' || p.type === filter);

  return (
    <section id="intern-courses" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <div>
          <span className="text-xs uppercase tracking-[0.28em] text-cyanAurora font-semibold">Launch Your Trajectory</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold silver-foil-text mt-2">
            Internships &amp; Industry Courses
          </h2>
          <p className="text-xs sm:text-sm text-silverDim mt-2">
            Complete payment via Cashfree Gateway or UPI to automatically unlock Google Drive videos, modules, QR certificate &amp; invoice.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          <div className="inline-flex p-1 rounded-full bg-white/[0.03] border border-white/[0.09]">
            {[
              { id: 'all', label: 'All Programs' },
              { id: 'internship', label: 'Internships' },
              { id: 'course', label: 'Courses' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition ${
                  filter === tab.id ? 'btn-aurora' : 'text-silverMid hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenPortal}
            className="px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/15 transition"
          >
            ERP Portal
          </button>
        </div>
      </div>

      {!filtered.length ? (
        <div className="text-center text-silverDim py-10 holo-card-static rounded-2xl">No programs match this filter.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prog, idx) => {
            const isOpen = prog.status === 'Applications Open';
            const isUnlocked = unlockedProgramIds.includes(String(prog._id));
            const isPending = !isUnlocked && pendingProgramIds.includes(String(prog._id));
            const fee = Number(prog.fee || (prog.type === 'internship' ? 1499 : 999));
            const typeLabel = prog.type === 'internship' ? 'Internship' : 'Industry Course';

            return (
              <SpotlightCard
                as="article"
                key={prog._id || prog.title}
                floatVariant={idx % 2 === 0 ? 'a' : 'b'}
                className="holo-card rounded-3xl p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyanAurora">
                      {typeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                      <span className={isOpen ? 'text-emerald-300' : 'text-amber-300'}>{prog.status}</span>
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white leading-snug mb-2">{prog.title}</h3>

                  <div className="flex items-center justify-between text-xs text-silverMid/90 mb-4">
                    <span>{prog.duration} &bull; {prog.mode}</span>
                    <span className="text-base font-bold text-white">&#8377;{fee.toLocaleString('en-IN')}</span>
                  </div>

                  <p className="text-sm text-silverDim leading-relaxed mb-4">{prog.description}</p>

                  <div className="rounded-xl bg-obsidian/70 border border-white/[0.08] px-3.5 py-2.5 mb-4 flex items-center justify-between text-xs">
                    <span className="text-silverMid">
                      {(prog.modules || []).length || 4} Guided Modules
                    </span>
                    {isUnlocked ? (
                      <span className="text-emerald-400 font-bold">&#10003; Access Granted</span>
                    ) : isPending ? (
                      <span className="text-amber-300 font-semibold">&#9203; Pending Admin Approval</span>
                    ) : isOpen ? (
                      <span className="text-cyanAurora font-semibold">&#128274; Pay &amp; Request Access</span>
                    ) : (
                      <span className="text-amber-300 font-semibold">Waitlist Open</span>
                    )}
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/[0.07]">
                  <div className="text-xs text-cyanAurora/90 leading-relaxed">
                    {(prog.stack || []).join('  ·  ')}
                  </div>
                  {isUnlocked ? (
                    <button
                      onClick={onOpenPortal}
                      className="w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/30 transition"
                    >
                      Open Drive Videos &amp; Modules &rarr;
                    </button>
                  ) : isPending ? (
                    <button
                      onClick={onOpenPortal}
                      className="w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/15 border border-amber-400/50 text-amber-300 hover:bg-amber-500/25 transition"
                    >
                      Pending Admin Verification (Check Portal) &rarr;
                    </button>
                  ) : isOpen ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          (onApplyProgram || onJoinWaitlist)(
                            `${prog.type === 'internship' ? 'Internship' : 'Course'}: ${prog.title}`
                          )
                        }
                        className="w-full py-2.5 px-2.5 rounded-full text-[11px] font-bold uppercase tracking-wider btn-silver-outline whitespace-nowrap"
                      >
                        Apply Now &rarr;
                      </button>
                      <button
                        type="button"
                        onClick={() => onPayAndUnlock(prog)}
                        className="w-full py-2.5 px-2.5 rounded-full text-[11px] font-bold uppercase tracking-wider btn-aurora whitespace-nowrap"
                      >
                        Pay &#8377;{fee.toLocaleString('en-IN')} &amp; Unlock
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onJoinWaitlist(`Waitlist Notify Request: ${prog.title}`)}
                      className="w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
                    >
                      Join Waitlist / Notify Me &rarr;
                    </button>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
