import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import UserProjectsPanel from './portal/UserProjectsPanel';
import UserEmployeeHrPanel from './portal/UserEmployeeHrPanel';
import UserHelpdeskPanel from './portal/UserHelpdeskPanel';

const PORTAL_TABS = [
  { id: 'learning', label: 'Learning & Invoices' },
  { id: 'projects', label: 'My Projects' },
  { id: 'employee', label: 'Employee HR & Payslips' },
  { id: 'helpdesk', label: 'Helpdesk & Notices' }
];

export default function StudentPortalModal({
  isOpen,
  onClose,
  enrollments,
  offerLetters = [],
  announcements = [],
  onUpdateEnrollments,
  onUpdateOfferLetters,
  onClearSession,
  onOpenCertificate,
  onOpenOfferLetter,
  onOpenInvoice,
  onOpenIdCard,
  onOpenExperience,
  onOpenPayslip,
  onToast
}) {
  const [portalTab, setPortalTab] = useState('learning');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupVerify, setLookupVerify] = useState('');
  const [searching, setSearching] = useState(false);
  const [completingId, setCompletingId] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const first = enrollments[0];
    if (!first?.studentEmail || !first?.enrollmentId) return;
    const email = first.studentEmail;
    const enrId = first.enrollmentId;
    apiRequest(
      `/api/enrollments/lookup?email=${encodeURIComponent(email)}&enrollmentId=${encodeURIComponent(enrId)}`
    )
      .then((data) => {
        if (Array.isArray(data.enrollments)) {
          onUpdateEnrollments(data.enrollments);
        }
        if (Array.isArray(data.offerLetters) && onUpdateOfferLetters) {
          onUpdateOfferLetters(data.offerLetters);
        }
      })
      .catch(() => {
        // silent background sync
      });
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLookup = async (e) => {
    e.preventDefault();
    const email = lookupEmail.trim();
    const enrId = lookupVerify.trim().toUpperCase();
    if (!email || !enrId) {
      onToast('Enter both your Registered Email AND Enrollment ID (e.g., ENR-2026-101).');
      return;
    }
    setSearching(true);
    try {
      const data = await apiRequest(
        `/api/enrollments/lookup?email=${encodeURIComponent(email)}&enrollmentId=${encodeURIComponent(enrId)}`
      );
      const enrList = data.enrollments || [];
      const offerList = data.offerLetters || [];
      if (onUpdateOfferLetters) onUpdateOfferLetters(offerList);

      if (!enrList.length) {
        onUpdateEnrollments([]);
        onToast('No course found matching that Email + Enrollment ID.');
      } else {
        onUpdateEnrollments(enrList);
        onToast(`Enrollment ${enrId} verified for ${email}.`);
      }
    } catch (err) {
      onToast(err.message || 'Verification failed.');
    } finally {
      setSearching(false);
    }
  };

  const handleToggleModule = async (enrollment, idx) => {
    const nextVal = !enrollment.modules[idx]?.completed;
    try {
      const data = await apiRequest(`/api/enrollments/${enrollment._id}/modules/${idx}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: nextVal, studentEmail: enrollment.studentEmail })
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
        method: 'POST',
        body: JSON.stringify({ studentEmail: enrollment.studentEmail })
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
              Unified User ERP Workspace
            </span>
            <h3 className="text-xl sm:text-2xl font-bold silver-foil-text">
              Student, Employee &amp; Client Portal
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {(enrollments.length > 0 || offerLetters.length > 0) && onClearSession && portalTab === 'learning' && (
              <button
                type="button"
                onClick={onClearSession}
                className="px-3.5 py-2 rounded-full text-xs font-bold border border-amber-400/50 text-amber-300 hover:bg-amber-950/50 transition"
              >
                Switch Student
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-bold btn-silver-outline"
            >
              Close
            </button>
          </div>
        </div>

        {/* ERP Workspace Role Switcher */}
        <div className="px-6 py-2.5 border-b border-white/10 bg-[#050c1d] flex flex-wrap gap-2 shrink-0">
          {PORTAL_TABS.map((t) => {
            const active = portalTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setPortalTab(t.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  active
                    ? 'btn-aurora border-cyanAurora'
                    : 'bg-white/[0.04] border-white/15 text-silverMid hover:text-white hover:border-cyanAurora/40'
                }`}
              >
                {t.label}
                {t.id === 'helpdesk' && announcements.length > 0 ? ` (${announcements.length})` : ''}
              </button>
            );
          })}
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {portalTab === 'projects' && <UserProjectsPanel onToast={onToast} />}

          {portalTab === 'employee' && (
            <UserEmployeeHrPanel
              onOpenIdCard={onOpenIdCard}
              onOpenExperience={onOpenExperience}
              onOpenPayslip={onOpenPayslip}
              onToast={onToast}
            />
          )}

          {portalTab === 'helpdesk' && (
            <UserHelpdeskPanel announcements={announcements} onToast={onToast} />
          )}

          {portalTab === 'learning' && (
            <>
          {/* Two-Field Enrollment ID Ownership Lookup */}
          <form onSubmit={handleLookup} className="grid sm:grid-cols-5 gap-2.5">
            <input
              type="email"
              required
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="Your Registered Email *"
              className="luxury-input sm:col-span-2 px-4 py-2.5 rounded-full text-sm"
            />
            <input
              type="text"
              required
              value={lookupVerify}
              onChange={(e) => setLookupVerify(e.target.value)}
              placeholder="Your Enrollment ID (e.g., ENR-2026-101) *"
              className="luxury-input sm:col-span-2 px-4 py-2.5 rounded-full text-sm uppercase"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora shrink-0"
            >
              {searching ? 'Verifying...' : 'Access Course'}
            </button>
          </form>

          {offerLetters.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">
                Official MSME Offer Letters ({offerLetters.length})
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {offerLetters.map((ofr) => (
                  <div
                    key={ofr._id || ofr.offerId}
                    className="rounded-2xl bg-[#07122b]/90 border border-cyanAurora/35 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-cyanAurora">{ofr.offerId}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold">
                          {ofr.programType} Offer
                        </span>
                      </div>
                      <div className="text-base font-bold text-white mt-1">{ofr.programTitle}</div>
                      <div className="text-xs text-silverDim mt-0.5">
                        {ofr.studentName} &bull; Start: {ofr.startDate}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenOfferLetter && onOpenOfferLetter(ofr)}
                      className="w-full py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                    >
                      View / Download Offer Letter &rarr;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!enrollments.length && !offerLetters.length ? (
            <div className="rounded-2xl bg-obsidian/80 border border-white/10 p-8 text-center space-y-2">
              <div className="text-lg font-bold text-white">Enter Your Email &amp; Enrollment ID</div>
              <p className="text-sm text-silverDim max-w-lg mx-auto">
                Only verified students holding their unique <span className="text-cyanAurora font-semibold">Enrollment ID</span> (after Admin payment approval) can view this course, Drive videos &amp; modules. Paying on any course card generates a new Enrollment ID for each user.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {enrollments.map((enr) => {
                const total = (enr.modules || []).length || 1;
                const done = (enr.modules || []).filter((m) => m.completed).length;
                const pct = Math.round((done / total) * 100);
                const allDone = done === total;

                const isUnlocked = Boolean(enr.unlocked);

                return (
                  <div
                    key={enr._id}
                    className={`rounded-2xl bg-obsidian/85 border p-5 sm:p-6 space-y-4 ${
                      isUnlocked ? 'border-cyanAurora/35' : 'border-amber-400/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-cyanAurora uppercase tracking-wider">
                            {enr.enrollmentId}
                          </span>
                          {isUnlocked ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-400/50">
                              &#10003; Paid &#8377;{enr.amountPaid} &bull; Access Granted
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-950 text-amber-300 border border-amber-400/60">
                              &#9203; Paid &#8377;{enr.amountPaid} &bull; Pending Admin Approval
                            </span>
                          )}
                        </div>
                        <h4 className="text-xl font-bold text-white mt-1">{enr.programTitle}</h4>
                        <div className="text-xs text-silverDim mt-0.5">
                          Student: <span className="text-silverMid">{enr.studentName}</span> ({enr.studentEmail}) &bull; Txn:{' '}
                          {enr.transactionId}
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end gap-1.5">
                        <div>
                          <div className="text-xs text-silverDim">Progress</div>
                          <div className="text-xl font-bold cyan-aurora-text">{isUnlocked ? `${pct}%` : 'Locked'}</div>
                        </div>
                        {(isUnlocked || enr.paymentStatus === 'Paid') && onOpenInvoice && (
                          <button
                            type="button"
                            onClick={() => onOpenInvoice(enr)}
                            className="px-3 py-1 rounded-full text-[11px] font-bold border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/15 transition"
                          >
                            Payment Invoice &rarr;
                          </button>
                        )}
                      </div>
                    </div>

                    {!isUnlocked ? (
                      <div className="rounded-xl bg-amber-950/35 border border-amber-400/40 p-4 space-y-2">
                        <div className="text-xs uppercase tracking-wider font-bold text-amber-300">
                          Waiting for Admin Verification
                        </div>
                        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                          Your payment reference (<strong>{enr.transactionId}</strong>) has been received. Only the Admin can unlock course access after verifying payment. Once approved, your Google Drive video sessions and modules will appear here automatically (and via email).
                        </p>
                      </div>
                    ) : (
                      <>
                        {enr.driveLink && (
                          <div className="rounded-xl bg-gradient-to-r from-[#071938] to-[#08254a] border border-cyanAurora/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="text-[11px] uppercase tracking-[0.2em] text-cyanAurora font-bold">
                                Recorded Internship &amp; Course Videos
                              </div>
                              <div className="text-xs sm:text-sm text-silverLight mt-0.5">
                                Access your approved Google Drive video folder anytime.
                              </div>
                            </div>
                            <a
                              href={enr.driveLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                            >
                              Watch Drive Videos &#8599;
                            </a>
                          </div>
                        )}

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
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
