import React, { useState } from 'react';
import { apiRequest } from '../utils/api';

export default function StudentPortalModal({
  isOpen,
  onClose,
  enrollments,
  onUpdateEnrollments,
  onOpenCertificate,
  onToast
}) {
  const [lookupQuery, setLookupQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [completingId, setCompletingId] = useState('');

  if (!isOpen) return null;

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setSearching(true);
    try {
      const data = await apiRequest(`/api/enrollments/lookup?query=${encodeURIComponent(lookupQuery.trim())}`);
      if (!data.enrollments || !data.enrollments.length) {
        onToast('No paid enrollments found for that Email or Enrollment ID.');
      } else {
        onUpdateEnrollments(data.enrollments);
        onToast(`Loaded ${data.enrollments.length} unlocked program(s).`);
      }
    } catch (err) {
      onToast(err.message || 'Lookup failed.');
    } finally {
      setSearching(false);
    }
  };

  const handleToggleModule = async (enrollment, idx) => {
    const nextVal = !enrollment.modules[idx]?.completed;
    try {
      const data = await apiRequest(`/api/enrollments/${enrollment._id}/modules/${idx}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: nextVal })
      });
      onUpdateEnrollments(
        enrollments.map((item) => (item._id === enrollment._id ? data.enrollment : item))
      );
    } catch (err) {
      onToast(err.message || 'Could not update module.');
    }
  };

  const handleCompleteAndGenerateCert = async (enrollment) => {
    setCompletingId(enrollment._id);
    try {
      const data = await apiRequest(`/api/enrollments/${enrollment._id}/complete`, {
        method: 'POST'
      });
      onUpdateEnrollments(
        enrollments.map((item) => (item._id === enrollment._id ? data.enrollment : item))
      );
      onToast(`Certificate ${data.certificate.certId} generated & emailed!`);
      if (data.certificate) {
        onOpenCertificate(data.certificate);
      }
    } catch (err) {
      onToast(err.message || 'Failed to complete program.');
    } finally {
      setCompletingId('');
    }
  };

  const handleViewExistingCert = async (certId) => {
    try {
      const data = await apiRequest(`/api/certificates/verify/${encodeURIComponent(certId)}`);
      if (data.certificate) onOpenCertificate(data.certificate);
    } catch (err) {
      onToast(err.message || 'Could not load certificate.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
      <div className="holo-card-static w-full max-w-4xl max-h-[94vh] rounded-3xl border border-cyanAurora/45 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 bg-abyss flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <span className="text-[10px] uppercase tracking-[0.24em] text-cyanAurora font-bold">
              Student Learning Portal
            </span>
            <h3 className="text-xl sm:text-2xl font-bold silver-foil-text">
              Unlocked Internships &amp; Courses
            </h3>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-bold btn-silver-outline"
          >
            Close
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Email / Enrollment ID Lookup */}
          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Find your unlocked programs by Email or Enrollment ID (e.g., ENR-2026-101)"
              className="luxury-input flex-1 px-4 py-2.5 rounded-full text-sm"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora shrink-0"
            >
              {searching ? 'Searching...' : 'Access My Courses'}
            </button>
          </form>

          {!enrollments.length ? (
            <div className="rounded-2xl bg-obsidian/80 border border-white/10 p-8 text-center space-y-2">
              <div className="text-lg font-bold text-white">No Unlocked Programs Loaded</div>
              <p className="text-sm text-silverDim max-w-lg mx-auto">
                Internships and courses remain locked until enrollment payment is completed. Click{' '}
                <span className="text-cyanAurora font-semibold">Pay &amp; Unlock</span> on any program card, or search with your registered email above.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {enrollments.map((enr) => {
                const total = (enr.modules || []).length || 1;
                const done = (enr.modules || []).filter((m) => m.completed).length;
                const pct = Math.round((done / total) * 100);
                const allDone = done === total;

                return (
                  <div
                    key={enr._id}
                    className="rounded-2xl bg-obsidian/85 border border-cyanAurora/35 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-cyanAurora uppercase tracking-wider">
                            {enr.enrollmentId}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-400/50">
                            &#10003; Paid &#8377;{enr.amountPaid} &bull; Unlocked
                          </span>
                        </div>
                        <h4 className="text-xl font-bold text-white mt-1">{enr.programTitle}</h4>
                        <div className="text-xs text-silverDim mt-0.5">
                          Student: <span className="text-silverMid">{enr.studentName}</span> ({enr.studentEmail}) &bull; Txn:{' '}
                          {enr.transactionId}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-silverDim">Progress</div>
                        <div className="text-xl font-bold cyan-aurora-text">{pct}%</div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyanAurora to-electricBlue transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {/* Interactive Modules Checklist */}
                    <div className="space-y-2">
                      <div className="text-xs uppercase tracking-widest text-silverDim font-bold">
                        Curriculum Modules (Complete all modules to auto-generate certificate)
                      </div>
                      {(enr.modules || []).map((mod, idx) => (
                        <label
                          key={mod.title}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                            mod.completed
                              ? 'bg-emerald-950/30 border-emerald-400/40 text-white'
                              : 'bg-slateDark/60 border-white/10 text-silverMid hover:border-cyanAurora/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(mod.completed)}
                            disabled={enr.completed}
                            onChange={() => handleToggleModule(enr, idx)}
                            className="w-4 h-4 accent-cyan-400"
                          />
                          <span className="text-sm flex-1">{mod.title}</span>
                          <span className={`text-[11px] font-bold ${mod.completed ? 'text-emerald-400' : 'text-silverDim'}`}>
                            {mod.completed ? 'Completed' : 'In Progress'}
                          </span>
                        </label>
                      ))}
                    </div>

                    {/* Completion & Certificate CTA */}
                    <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      {enr.completed && enr.certificateId ? (
                        <>
                          <div className="text-xs text-emerald-300 font-semibold">
                            &#10003; Program Completed! Official Certificate Issued:{' '}
                            <span className="text-cyanAurora font-bold">{enr.certificateId}</span>
                          </div>
                          <button
                            onClick={() => handleViewExistingCert(enr.certificateId)}
                            className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                          >
                            View / Download Certificate &rarr;
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="text-xs text-silverDim">
                            {allDone
                              ? 'All modules completed! Ready to auto-generate your official certificate.'
                              : `Complete ${total - done} remaining module(s) to unlock certificate generation.`}
                          </div>
                          <button
                            onClick={() => handleCompleteAndGenerateCert(enr)}
                            disabled={!allDone || completingId === enr._id}
                            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                              allDone
                                ? 'btn-aurora'
                                : 'bg-slate-800/80 text-slate-500 border border-white/10 cursor-not-allowed'
                            }`}
                          >
                            {completingId === enr._id
                              ? 'Generating Certificate...'
                              : 'Complete & Generate Certificate →'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
