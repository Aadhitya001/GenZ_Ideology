import React, { useMemo, useState } from 'react';
import { AdminEmptyState, AdminSearchInput, ConfirmDeleteButton, RevenueIcon } from './AdminUi';

export default function AdminPayrollTab({
  payslips = [],
  nextPayslipId,
  payslipForm,
  setPayslipForm,
  idCards = [],
  onCreatePayslip,
  onDeletePayslip,
  onViewPayslip
}) {
  const [search, setSearch] = useState('');

  const netPreview = Math.max(
    0,
    (Number(payslipForm.basicPay) || 0) +
      (Number(payslipForm.bonus) || 0) -
      (Number(payslipForm.deductions) || 0)
  );

  const totalPayrollDisbursed = useMemo(
    () => payslips.reduce((sum, p) => sum + Number(p.netPay || 0), 0),
    [payslips]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payslips;
    return payslips.filter(
      (p) =>
        (p.payslipId || '').toLowerCase().includes(q) ||
        (p.employeeId || '').toLowerCase().includes(q) ||
        (p.employeeName || '').toLowerCase().includes(q) ||
        (p.payPeriod || '').toLowerCase().includes(q)
    );
  }, [payslips, search]);

  const handleLoadFromIdCard = (empId) => {
    const card = idCards.find((c) => c.employeeId === empId);
    if (!card) return;
    setPayslipForm((prev) => ({
      ...prev,
      employeeId: card.employeeId || '',
      employeeName: card.fullName || '',
      employeeEmail: card.email || '',
      designation: card.designation || '',
      department: card.department || 'Engineering & Mentorship'
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold silver-foil-text">Payroll &amp; Official Payslips</h4>
          <p className="text-xs text-silverDim mt-0.5">
            Generate MSME-sealed monthly salary/stipend payslips. Total Disbursed:{' '}
            <strong className="text-cyanAurora">&#8377;{totalPayrollDisbursed.toLocaleString('en-IN')}</strong>
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-cyanAurora/10 border border-cyanAurora/35 text-cyanAurora font-bold">
          Next ID: {nextPayslipId}
        </span>
      </div>

      <form
        onSubmit={onCreatePayslip}
        className="rounded-2xl bg-slateDark/70 border border-cyanAurora/35 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
          <h5 className="text-base font-bold cyan-aurora-text">Issue Monthly Salary / Stipend Payslip</h5>
          {idCards.length > 0 && (
            <select
              value=""
              onChange={(e) => handleLoadFromIdCard(e.target.value)}
              className="luxury-input px-3 py-1.5 rounded-xl text-xs"
            >
              <option value="">Quick-Fill from Employee ID Card...</option>
              {idCards.map((c) => (
                <option key={c._id} value={c.employeeId}>
                  {c.employeeId} — {c.fullName}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee ID *</label>
            <input
              type="text"
              required
              value={payslipForm.employeeId}
              onChange={(e) => setPayslipForm((p) => ({ ...p, employeeId: e.target.value }))}
              placeholder="GZI-EMP-2026-101"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee Name *</label>
            <input
              type="text"
              required
              value={payslipForm.employeeName}
              onChange={(e) => setPayslipForm((p) => ({ ...p, employeeName: e.target.value }))}
              placeholder="Full Name"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Employee Email</label>
            <input
              type="email"
              value={payslipForm.employeeEmail}
              onChange={(e) => setPayslipForm((p) => ({ ...p, employeeEmail: e.target.value }))}
              placeholder="staff@example.com"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Designation</label>
            <input
              type="text"
              value={payslipForm.designation}
              onChange={(e) => setPayslipForm((p) => ({ ...p, designation: e.target.value }))}
              placeholder="Lead Full-Stack Mentor"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Pay Period *</label>
            <input
              type="text"
              required
              value={payslipForm.payPeriod}
              onChange={(e) => setPayslipForm((p) => ({ ...p, payPeriod: e.target.value }))}
              placeholder="December 2026"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Pay Date *</label>
            <input
              type="date"
              required
              value={payslipForm.payDate}
              onChange={(e) => setPayslipForm((p) => ({ ...p, payDate: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Payment Mode</label>
            <input
              type="text"
              value={payslipForm.paymentMode}
              onChange={(e) => setPayslipForm((p) => ({ ...p, paymentMode: e.target.value }))}
              placeholder="Bank Transfer / UPI"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Basic Pay (&#8377;) *</label>
            <input
              type="number"
              required
              min="0"
              value={payslipForm.basicPay}
              onChange={(e) => setPayslipForm((p) => ({ ...p, basicPay: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Bonus (&#8377;)</label>
            <input
              type="number"
              min="0"
              value={payslipForm.bonus}
              onChange={(e) => setPayslipForm((p) => ({ ...p, bonus: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Deductions (&#8377;)</label>
            <input
              type="number"
              min="0"
              value={payslipForm.deductions}
              onChange={(e) => setPayslipForm((p) => ({ ...p, deductions: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="rounded-xl bg-obsidian/80 border border-cyanAurora/40 px-4 py-2 flex flex-col justify-center">
            <span className="text-[10px] uppercase tracking-wider text-silverDim">Auto Net Pay</span>
            <span className="text-lg font-bold text-cyanAurora">&#8377;{netPreview.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">UTR / Transaction Ref</label>
            <input
              type="text"
              value={payslipForm.transactionRef}
              onChange={(e) => setPayslipForm((p) => ({ ...p, transactionRef: e.target.value }))}
              placeholder="UTR2026..."
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Payroll Note</label>
            <input
              type="text"
              value={payslipForm.notes}
              onChange={(e) => setPayslipForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Optional performance / reimbursement note"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-silverMid cursor-pointer select-none">
          <input
            type="checkbox"
            checked={Boolean(payslipForm.sendEmail)}
            onChange={(e) => setPayslipForm((p) => ({ ...p, sendEmail: e.target.checked }))}
            className="w-4 h-4 accent-cyan-400"
          />
          <span>Email employee notification automatically when Payslip is generated</span>
        </label>

        <button type="submit" className="px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
          Issue Official Payslip ({nextPayslipId})
        </button>
      </form>

      <div className="max-w-md">
        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search payslip ID, employee ID, name, period..."
        />
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState icon={RevenueIcon} title="No payslips found" subtitle="Issue an employee payslip above." />
      ) : (
        <div className="space-y-3">
          {filtered.map((ps) => (
            <div
              key={ps._id}
              className="rounded-2xl bg-slateDark/70 border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-cyanAurora">{ps.payslipId}</span>
                  <span className="text-xs font-bold text-emerald-400">
                    Net Pay: &#8377;{Number(ps.netPay || 0).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-silverDim">{ps.payPeriod}</span>
                </div>
                <div className="text-base font-bold text-white">
                  {ps.employeeName} <span className="text-xs font-normal text-silverDim">({ps.employeeId})</span>
                </div>
                <div className="text-xs text-silverDim">
                  Paid {ps.payDate} &bull; {ps.paymentMode} {ps.transactionRef ? `• Ref: ${ps.transactionRef}` : ''}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onViewPayslip(ps)}
                  className="px-4 py-2 rounded-xl text-xs font-bold btn-aurora"
                >
                  View / Download Payslip (A4)
                </button>
                <ConfirmDeleteButton onConfirm={() => onDeletePayslip(ps)} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
