import React, { useMemo } from 'react';
import { AdminEmptyState, ConfirmDeleteButton, FinanceIcon } from './AdminUi';

const EXPENSE_CATEGORIES = [
  'Payroll & Stipends',
  'Cloud & Hosting',
  'Software & APIs',
  'Marketing & Ads',
  'Office & Operations',
  'Mentorship & Events'
];

export default function AdminFinanceTab({
  enrollments = [],
  projects = [],
  payslips = [],
  expenses = [],
  nextExpenseId,
  expenseForm,
  setExpenseForm,
  onCreateExpense,
  onDeleteExpense
}) {
  const finance = useMemo(() => {
    const enrollmentVerified = enrollments
      .filter((e) => e.unlocked)
      .reduce((s, e) => s + Number(e.amountPaid || 0), 0);
    const enrollmentPending = enrollments
      .filter((e) => !e.unlocked)
      .reduce((s, e) => s + Number(e.amountPaid || 0), 0);
    const projectCollected = projects.reduce((s, p) => s + Number(p.paidAmount || 0), 0);
    const projectReceivables = projects.reduce(
      (s, p) => s + Math.max(0, Number(p.totalBudget || 0) - Number(p.paidAmount || 0)),
      0
    );
    const payrollDisbursed = payslips.reduce((s, ps) => s + Number(ps.netPay || 0), 0);
    const operatingExpenses = expenses.reduce((s, ex) => s + Number(ex.amount || 0), 0);
    const totalRevenue = enrollmentVerified + projectCollected;
    const totalOutflow = payrollDisbursed + operatingExpenses;
    const netProfit = totalRevenue - totalOutflow;

    return {
      enrollmentVerified,
      enrollmentPending,
      projectCollected,
      projectReceivables,
      payrollDisbursed,
      operatingExpenses,
      totalRevenue,
      totalOutflow,
      netProfit
    };
  }, [enrollments, projects, payslips, expenses]);

  const handleExportCsv = () => {
    const rows = [
      ['Type', 'Ref ID', 'Title / Party', 'Category', 'Date', 'Credit (INR)', 'Debit (INR)', 'Status']
    ];
    enrollments.forEach((e) => {
      rows.push([
        'Enrollment',
        e.invoiceNumber || e.enrollmentId,
        `${e.studentName} - ${e.programTitle}`,
        e.programType,
        String(e.createdAt || '').slice(0, 10),
        String(e.amountPaid || 0),
        '0',
        e.unlocked ? 'Verified' : 'Pending Approval'
      ]);
    });
    projects.forEach((p) => {
      if (Number(p.paidAmount || 0) > 0) {
        rows.push([
          'Project Receipt',
          p.projectCode,
          `${p.clientName} - ${p.title}`,
          p.category,
          p.dueDate || String(p.createdAt || '').slice(0, 10),
          String(p.paidAmount || 0),
          '0',
          p.status
        ]);
      }
    });
    payslips.forEach((ps) => {
      rows.push([
        'Payroll',
        ps.payslipId,
        `${ps.employeeName} (${ps.payPeriod})`,
        'Salary / Stipend',
        ps.payDate,
        '0',
        String(ps.netPay || 0),
        'Disbursed'
      ]);
    });
    expenses.forEach((ex) => {
      rows.push([
        'Expense',
        ex.expenseId,
        `${ex.title}${ex.vendor ? ` (${ex.vendor})` : ''}`,
        ex.category,
        ex.expenseDate,
        '0',
        String(ex.amount || 0),
        ex.paymentMode
      ]);
    });

    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GenZ-Ideology-ERP-Ledger-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold silver-foil-text">Finance, Revenue &amp; Expense Ledger</h4>
          <p className="text-xs text-silverDim mt-0.5">
            Real-time P&amp;L across Program Enrollments, Client Projects, Payroll Disbursements, and Studio Expenses.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider btn-silver-outline"
        >
          Export Full Ledger CSV &darr;
        </button>
      </div>

      {/* Executive P&L KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-slateDark/70 border border-emerald-400/35 p-4">
          <div className="text-[11px] uppercase tracking-wider text-emerald-300">Verified Revenue</div>
          <div className="text-2xl font-bold text-white mt-1">&#8377;{finance.totalRevenue.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-silverDim mt-1">
            Pending UTR: &#8377;{finance.enrollmentPending.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-2xl bg-slateDark/70 border border-amber-400/35 p-4">
          <div className="text-[11px] uppercase tracking-wider text-amber-300">Project Receivables</div>
          <div className="text-2xl font-bold text-white mt-1">
            &#8377;{finance.projectReceivables.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-silverDim mt-1">
            Collected: &#8377;{finance.projectCollected.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-2xl bg-slateDark/70 border border-red-400/35 p-4">
          <div className="text-[11px] uppercase tracking-wider text-red-300">Total Outflow</div>
          <div className="text-2xl font-bold text-white mt-1">&#8377;{finance.totalOutflow.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-silverDim mt-1">
            Payroll: &#8377;{finance.payrollDisbursed.toLocaleString('en-IN')} &bull; Ops: &#8377;
            {finance.operatingExpenses.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#071936] to-[#0a2346] border border-cyanAurora/50 p-4">
          <div className="text-[11px] uppercase tracking-wider text-cyanAurora font-bold">Net Studio Balance</div>
          <div className={`text-2xl font-bold mt-1 ${finance.netProfit >= 0 ? 'text-cyanAurora' : 'text-amber-300'}`}>
            &#8377;{finance.netProfit.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-silverMid mt-1">Verified Revenue minus Payroll &amp; Ops</div>
        </div>
      </div>

      {/* Add Studio Expense Form */}
      <form
        onSubmit={onCreateExpense}
        className="rounded-2xl bg-slateDark/70 border border-cyanAurora/35 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
          <h5 className="text-base font-bold cyan-aurora-text">Log Studio Expense</h5>
          <span className="text-xs px-3 py-1 rounded-full bg-cyanAurora/10 border border-cyanAurora/35 text-cyanAurora font-bold">
            Next ID: {nextExpenseId}
          </span>
        </div>

        <div className="grid sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Expense Title *</label>
            <input
              type="text"
              required
              value={expenseForm.title}
              onChange={(e) => setExpenseForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., AWS / Domain Renewal"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Category</label>
            <select
              value={expenseForm.category}
              onChange={(e) => setExpenseForm((p) => ({ ...p, category: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Amount (&#8377;) *</label>
            <input
              type="number"
              required
              min="1"
              value={expenseForm.amount}
              onChange={(e) => setExpenseForm((p) => ({ ...p, amount: e.target.value }))}
              placeholder="1500"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Expense Date *</label>
            <input
              type="date"
              required
              value={expenseForm.expenseDate}
              onChange={(e) => setExpenseForm((p) => ({ ...p, expenseDate: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Vendor / Recipient</label>
            <input
              type="text"
              value={expenseForm.vendor}
              onChange={(e) => setExpenseForm((p) => ({ ...p, vendor: e.target.value }))}
              placeholder="Vendor name"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverDim mb-1">Payment Mode</label>
            <input
              type="text"
              value={expenseForm.paymentMode}
              onChange={(e) => setExpenseForm((p) => ({ ...p, paymentMode: e.target.value }))}
              placeholder="UPI / Bank"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>

        <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
          Record Expense ({nextExpenseId})
        </button>
      </form>

      {/* Expense List */}
      <div className="space-y-3">
        <h5 className="text-base font-bold silver-foil-text">Logged Operating Expenses ({expenses.length})</h5>
        {expenses.length === 0 ? (
          <AdminEmptyState icon={FinanceIcon} title="No expenses recorded" subtitle="Log operating expenses above." />
        ) : (
          <div className="space-y-2.5">
            {expenses.map((ex) => (
              <div
                key={ex._id}
                className="rounded-2xl bg-slateDark/70 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-cyanAurora">{ex.expenseId}</span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-silverMid">
                      {ex.category}
                    </span>
                    <span className="text-xs text-silverDim">{ex.expenseDate}</span>
                  </div>
                  <div className="text-sm font-bold text-white">{ex.title}</div>
                  <div className="text-xs text-silverDim">
                    {ex.vendor ? `Vendor: ${ex.vendor} • ` : ''}
                    {ex.paymentMode}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-red-300">- &#8377;{Number(ex.amount || 0).toLocaleString('en-IN')}</span>
                  <ConfirmDeleteButton onConfirm={() => onDeleteExpense(ex)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
