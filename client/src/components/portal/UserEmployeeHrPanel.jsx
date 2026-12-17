import React, { useState } from 'react';
import { apiRequest } from '../../utils/api';

export default function UserEmployeeHrPanel({
  onOpenIdCard,
  onOpenExperience,
  onOpenPayslip,
  onToast
}) {
  const [empId, setEmpId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [hub, setHub] = useState(null);

  const [workLog, setWorkLog] = useState('');
  const [attStatus, setAttStatus] = useState('Present');
  const [checkingIn, setCheckingIn] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Casual Leave',
    fromDate: today,
    toDate: today,
    reason: ''
  });
  const [applyingLeave, setApplyingLeave] = useState(false);

  const loadHub = async (e) => {
    if (e) e.preventDefault();
    const cleanId = empId.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanId) {
      onToast('Enter your Employee ID (e.g., GZI-EMP-2026-101).');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest(
        `/api/erp/employee-hub?employeeId=${encodeURIComponent(cleanId)}&email=${encodeURIComponent(cleanEmail)}`
      );
      setHub(res);
      onToast(`HR Workspace unlocked for ${res.idCard.fullName}`);
    } catch (err) {
      onToast(err.message || 'Employee verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setCheckingIn(true);
    try {
      const res = await apiRequest('/api/erp/attendance/checkin', {
        method: 'POST',
        body: JSON.stringify({
          employeeId: hub.idCard.employeeId,
          email: email.trim().toLowerCase(),
          status: attStatus,
          workLog
        })
      });
      setHub((prev) => ({
        ...prev,
        attendance: [res.record, ...(prev?.attendance || [])]
      }));
      setWorkLog('');
      onToast(`Attendance marked (${res.record.status} at ${res.record.checkInTime})!`);
    } catch (err) {
      onToast(err.message || 'Attendance check-in failed.');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setApplyingLeave(true);
    try {
      const res = await apiRequest('/api/erp/leaves', {
        method: 'POST',
        body: JSON.stringify({
          employeeId: hub.idCard.employeeId,
          email: email.trim().toLowerCase(),
          ...leaveForm
        })
      });
      setHub((prev) => ({
        ...prev,
        leaves: [res.leave, ...(prev?.leaves || [])]
      }));
      setLeaveForm({ leaveType: 'Casual Leave', fromDate: today, toDate: today, reason: '' });
      onToast(`Leave Request ${res.leave.leaveId} submitted for Admin review!`);
    } catch (err) {
      onToast(err.message || 'Leave application failed.');
    } finally {
      setApplyingLeave(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={loadHub} className="grid sm:grid-cols-5 gap-2.5">
        <input
          type="text"
          required
          value={empId}
          onChange={(e) => setEmpId(e.target.value)}
          placeholder="Employee ID (e.g., GZI-EMP-2026-101) *"
          className="luxury-input sm:col-span-2 px-4 py-2.5 rounded-full text-sm uppercase"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Registered Work Email *"
          className="luxury-input sm:col-span-2 px-4 py-2.5 rounded-full text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora shrink-0"
        >
          {loading ? 'Verifying...' : 'Open HR Hub'}
        </button>
      </form>

      {!hub ? (
        <div className="rounded-2xl bg-obsidian/80 border border-white/10 p-8 text-center space-y-2">
          <div className="text-lg font-bold text-white">Employee Self-Service &amp; HR ERP Hub</div>
          <p className="text-sm text-silverDim max-w-lg mx-auto">
            Staff &amp; mentors can sign in with their <span className="text-cyanAurora font-semibold">Employee ID</span> and registered email to access Virtual ID Card, Experience Letters, Daily Attendance Check-In, Leave Applications, and Monthly Payslips.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Staff Profile & Credentials Strip */}
          <div className="rounded-2xl bg-gradient-to-r from-[#071938] to-[#08254a] border border-cyanAurora/45 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-cyanAurora uppercase tracking-wider">
                {hub.idCard.employeeId} &bull; {hub.idCard.status}
              </div>
              <h4 className="text-xl font-bold text-white mt-0.5">{hub.idCard.fullName}</h4>
              <div className="text-xs text-silverLight">
                {hub.idCard.designation} &bull; {hub.idCard.department}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {onOpenIdCard && (
                <button
                  type="button"
                  onClick={() => onOpenIdCard(hub.idCard)}
                  className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                >
                  Virtual ID Card &rarr;
                </button>
              )}
              {(hub.experienceLetters || []).map((ex) => (
                <button
                  key={ex._id}
                  type="button"
                  onClick={() => onOpenExperience && onOpenExperience(ex)}
                  className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
                >
                  Experience ({ex.expId})
                </button>
              ))}
            </div>
          </div>

          {/* Daily Attendance Check-in & Leave Application */}
          <div className="grid md:grid-cols-2 gap-5">
            <form onSubmit={handleCheckIn} className="rounded-2xl bg-obsidian/85 border border-white/15 p-5 space-y-3">
              <h5 className="text-sm font-bold uppercase tracking-wider cyan-aurora-text">Daily Attendance Check-In</h5>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={attStatus}
                  onChange={(e) => setAttStatus(e.target.value)}
                  className="luxury-input px-3 py-2 rounded-xl text-xs"
                >
                  <option value="Present">Present (In-Office)</option>
                  <option value="Remote / WFH">Remote / WFH</option>
                  <option value="Half-Day">Half-Day</option>
                </select>
                <div className="px-3 py-2 rounded-xl bg-slateDark/70 border border-white/10 text-xs text-silverDim flex items-center">
                  Date: {today}
                </div>
              </div>
              <input
                type="text"
                value={workLog}
                onChange={(e) => setWorkLog(e.target.value)}
                placeholder="Today's sprint / mentor work summary..."
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-xs"
              />
              <button
                type="submit"
                disabled={checkingIn}
                className="w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
              >
                {checkingIn ? 'Checking In...' : 'Mark Today Attendance ->'}
              </button>
              {(hub.attendance || []).length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1.5 max-h-36 overflow-y-auto">
                  {hub.attendance.slice(0, 5).map((a) => (
                    <div key={a._id} className="text-[11px] flex justify-between text-silverDim">
                      <span>
                        <strong className="text-white">{a.date}</strong> ({a.checkInTime}) &bull; {a.status}
                      </span>
                      <span className="text-cyanAurora truncate max-w-[140px]">{a.workLog}</span>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <form onSubmit={handleApplyLeave} className="rounded-2xl bg-obsidian/85 border border-white/15 p-5 space-y-3">
              <h5 className="text-sm font-bold uppercase tracking-wider cyan-aurora-text">Request Leave</h5>
              <select
                value={leaveForm.leaveType}
                onChange={(e) => setLeaveForm((p) => ({ ...p, leaveType: e.target.value }))}
                className="luxury-input w-full px-3 py-2 rounded-xl text-xs"
              >
                <option value="Casual Leave">Casual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Academic / Exam Leave">Academic / Exam Leave</option>
                <option value="Work From Home">Work From Home</option>
              </select>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  required
                  value={leaveForm.fromDate}
                  onChange={(e) => setLeaveForm((p) => ({ ...p, fromDate: e.target.value }))}
                  className="luxury-input px-3 py-2 rounded-xl text-xs"
                />
                <input
                  type="date"
                  required
                  value={leaveForm.toDate}
                  onChange={(e) => setLeaveForm((p) => ({ ...p, toDate: e.target.value }))}
                  className="luxury-input px-3 py-2 rounded-xl text-xs"
                />
              </div>
              <input
                type="text"
                required
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="Reason for leave *"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-xs"
              />
              <button
                type="submit"
                disabled={applyingLeave}
                className="w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
              >
                {applyingLeave ? 'Submitting...' : 'Submit Leave Request'}
              </button>
              {(hub.leaves || []).length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1.5 max-h-32 overflow-y-auto">
                  {hub.leaves.map((lv) => (
                    <div key={lv._id} className="text-[11px] flex justify-between items-center">
                      <span className="text-silverMid">
                        {lv.leaveId}: {lv.fromDate} &rarr; {lv.toDate}
                      </span>
                      <span
                        className={`font-bold ${
                          lv.status === 'Approved'
                            ? 'text-emerald-400'
                            : lv.status === 'Rejected'
                            ? 'text-red-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {lv.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>

          {/* Employee Payslips */}
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">
              Monthly Payslips ({(hub.payslips || []).length})
            </div>
            {(hub.payslips || []).length === 0 ? (
              <div className="rounded-xl bg-obsidian/70 border border-white/10 p-4 text-xs text-silverDim">
                No payslips have been issued to {hub.idCard.employeeId} yet.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {hub.payslips.map((ps) => (
                  <div
                    key={ps._id}
                    className="rounded-2xl bg-[#07122b]/90 border border-cyanAurora/35 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-cyanAurora">{ps.payslipId}</span>
                        <span className="text-xs font-bold text-emerald-300">
                          &#8377;{Number(ps.netPay || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="text-base font-bold text-white mt-1">{ps.payPeriod}</div>
                      <div className="text-xs text-silverDim">Paid on {ps.payDate} &bull; {ps.paymentMode}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenPayslip && onOpenPayslip(ps)}
                      className="w-full py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                    >
                      View / Download Payslip (A4) &rarr;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
