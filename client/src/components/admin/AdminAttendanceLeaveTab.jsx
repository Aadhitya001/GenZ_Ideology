import React, { useMemo } from 'react';
import { AdminEmptyState, AttendanceIcon, ConfirmDeleteButton } from './AdminUi';

export default function AdminAttendanceLeaveTab({
  attendance = [],
  leaves = [],
  idCards = [],
  attendanceForm,
  setAttendanceForm,
  onCreateAttendance,
  onDeleteAttendance,
  onUpdateLeaveStatus,
  onDeleteLeave
}) {
  const todayStr = new Date().toISOString().split('T')[0];

  const todayCount = useMemo(
    () => attendance.filter((a) => a.date === todayStr && a.status !== 'Absent').length,
    [attendance, todayStr]
  );
  const pendingLeavesCount = useMemo(
    () => leaves.filter((l) => l.status === 'Pending').length,
    [leaves]
  );

  const handleSelectEmployee = (empId) => {
    const card = idCards.find((c) => c.employeeId === empId);
    if (!card) return;
    setAttendanceForm((prev) => ({
      ...prev,
      employeeId: card.employeeId,
      employeeName: card.fullName
    }));
  };

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-slateDark/70 border border-white/10 p-4">
          <div className="text-[11px] uppercase tracking-wider text-silverDim">Staff Today</div>
          <div className="text-2xl font-bold text-cyanAurora mt-1">{todayCount}</div>
        </div>
        <div className="rounded-2xl bg-slateDark/70 border border-white/10 p-4">
          <div className="text-[11px] uppercase tracking-wider text-silverDim">Total Attendance Logs</div>
          <div className="text-2xl font-bold text-white mt-1">{attendance.length}</div>
        </div>
        <div className="rounded-2xl bg-slateDark/70 border border-amber-400/35 p-4">
          <div className="text-[11px] uppercase tracking-wider text-amber-300">Pending Leave Requests</div>
          <div className="text-2xl font-bold text-amber-300 mt-1">{pendingLeavesCount}</div>
        </div>
        <div className="rounded-2xl bg-slateDark/70 border border-white/10 p-4">
          <div className="text-[11px] uppercase tracking-wider text-silverDim">Total Leaves</div>
          <div className="text-2xl font-bold text-white mt-1">{leaves.length}</div>
        </div>
      </div>

      {/* Log Staff Attendance Form */}
      <form
        onSubmit={onCreateAttendance}
        className="rounded-2xl bg-slateDark/70 border border-cyanAurora/35 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
          <h5 className="text-base font-bold cyan-aurora-text">Log Employee Attendance</h5>
          {idCards.length > 0 && (
            <select
              value=""
              onChange={(e) => handleSelectEmployee(e.target.value)}
              className="luxury-input px-3 py-1.5 rounded-xl text-xs"
            >
              <option value="">Quick-Fill from Employee ID...</option>
              {idCards.map((c) => (
                <option key={c._id} value={c.employeeId}>
                  {c.employeeId} — {c.fullName}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee ID *</label>
            <input
              type="text"
              required
              value={attendanceForm.employeeId}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, employeeId: e.target.value }))}
              placeholder="GZI-EMP-2026-101"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee Name *</label>
            <input
              type="text"
              required
              value={attendanceForm.employeeName}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, employeeName: e.target.value }))}
              placeholder="Full Name"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Date *</label>
            <input
              type="date"
              required
              value={attendanceForm.date}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, date: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Status</label>
            <select
              value={attendanceForm.status}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, status: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              <option value="Present">Present</option>
              <option value="Remote / WFH">Remote / WFH</option>
              <option value="Half-Day">Half-Day</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Check-In</label>
            <input
              type="text"
              value={attendanceForm.checkInTime}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, checkInTime: e.target.value }))}
              placeholder="09:30 AM"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Check-Out</label>
            <input
              type="text"
              value={attendanceForm.checkOutTime}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, checkOutTime: e.target.value }))}
              placeholder="06:00 PM"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Daily Work Summary</label>
            <input
              type="text"
              value={attendanceForm.workLog}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, workLog: e.target.value }))}
              placeholder="Tasks delivered or cohort review completed"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
          Save Attendance Record
        </button>
      </form>

      {/* Leave Approval Queue */}
      <div className="space-y-3">
        <h5 className="text-base font-bold silver-foil-text">Employee Leave Requests ({leaves.length})</h5>
        {leaves.length === 0 ? (
          <AdminEmptyState icon={AttendanceIcon} title="No leave requests" subtitle="Staff leave applications appear here." />
        ) : (
          <div className="space-y-3">
            {leaves.map((lv) => (
              <div
                key={lv._id}
                className="rounded-2xl bg-slateDark/70 border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-cyanAurora">{lv.leaveId}</span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        lv.status === 'Approved'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                          : lv.status === 'Rejected'
                          ? 'bg-red-950 text-red-300 border-red-500/40'
                          : 'bg-amber-950 text-amber-300 border-amber-400/50'
                      }`}
                    >
                      {lv.status}
                    </span>
                    <span className="text-xs text-silverDim">{lv.leaveType}</span>
                  </div>
                  <div className="text-sm font-bold text-white">
                    {lv.employeeName} <span className="text-xs font-normal text-silverDim">({lv.employeeId})</span>
                  </div>
                  <div className="text-xs text-silverDim">
                    Dates: <strong className="text-white">{lv.fromDate}</strong> to{' '}
                    <strong className="text-white">{lv.toDate}</strong> &bull; Reason: {lv.reason}
                  </div>
                  {lv.adminNote && <div className="text-xs text-cyanAurora/90">Admin Note: {lv.adminNote}</div>}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {lv.status !== 'Approved' && (
                    <button
                      type="button"
                      onClick={() => onUpdateLeaveStatus(lv, 'Approved')}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600/80 hover:bg-emerald-500 text-white transition"
                    >
                      Approve &amp; Notify
                    </button>
                  )}
                  {lv.status !== 'Rejected' && (
                    <button
                      type="button"
                      onClick={() => onUpdateLeaveStatus(lv, 'Rejected')}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border border-amber-400/50 text-amber-300 hover:bg-amber-950/60 transition"
                    >
                      Reject
                    </button>
                  )}
                  <ConfirmDeleteButton onConfirm={() => onDeleteLeave(lv)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Attendance Log Feed */}
      <div className="space-y-3">
        <h5 className="text-base font-bold silver-foil-text">Recent Attendance Logs ({attendance.length})</h5>
        {attendance.length === 0 ? (
          <AdminEmptyState icon={AttendanceIcon} title="No attendance logs yet" subtitle="Records appear here when employees check in." />
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {attendance.slice(0, 20).map((att) => (
              <div key={att._id} className="rounded-xl bg-slateDark/60 border border-white/10 p-3.5 flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-cyanAurora">{att.employeeId}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-bold">
                      {att.status}
                    </span>
                    <span className="text-[11px] text-silverDim">{att.date}</span>
                  </div>
                  <div className="text-sm font-bold text-white truncate">{att.employeeName}</div>
                  <div className="text-[11px] text-silverDim">
                    In: {att.checkInTime || '—'} {att.checkOutTime ? `• Out: ${att.checkOutTime}` : ''}
                  </div>
                  {att.workLog && <div className="text-xs text-silverMid truncate">{att.workLog}</div>}
                </div>
                <ConfirmDeleteButton onConfirm={() => onDeleteAttendance(att)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
