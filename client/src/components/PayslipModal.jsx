import React from 'react';
import GzLogo from './GzLogo';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeLogoBadge, OfficialGzSeal } from './MsmeGovBadge';
import { printA4Document } from '../utils/officialBranding';
import { downloadPayslipPNG } from '../utils/payslipCanvas';

function PayslipSheet({ payslip, settings }) {
  const basic = Number(payslip.basicPay || 0);
  const bonus = Number(payslip.bonus || 0);
  const deductions = Number(payslip.deductions || 0);
  const net = Number(payslip.netPay ?? Math.max(0, basic + bonus - deductions));
  const empVerifyUrl = `${window.location.href.split('#')[0]}#emp=${encodeURIComponent(payslip.employeeId)}`;

  return (
    <div
      data-doc-sheet="payslip-a4-portrait"
      className="relative shrink-0 w-full max-w-[794px] sm:aspect-[210/297] flex flex-col bg-white text-slate-900 p-4 sm:p-5 shadow-[0_28px_90px_rgba(0,0,0,0.88)] border-2 border-[#07122b] overflow-hidden print:w-[210mm] print:h-[297mm] print:max-w-none print:shadow-none"
    >
      <div className="relative border border-slate-300 overflow-hidden flex-1 flex flex-col">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.03] z-0">
          <img src="/gz-seal-navy.png" alt="" className="w-[380px] h-[380px] object-contain" />
        </div>

        {/* Midnight Navy Letterhead */}
        <div className="relative z-10 bg-[#07122b] text-white px-5 sm:px-7 py-4 border-b-[3px] border-cyanAurora flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 mix-blend-screen">
              <GzLogo variant="full" className="w-full h-full" />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold tracking-[0.14em] uppercase text-white leading-none">
                GenZ Ideology
              </div>
              <div className="text-[9.5px] uppercase tracking-[0.18em] text-cyanAurora font-semibold mt-1">
                From Conversation to Creation
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right text-[10.5px] text-slate-300 leading-relaxed">
            <div className="text-sm font-bold uppercase tracking-[0.16em] text-cyanAurora">Salary / Stipend Payslip</div>
            <div>
              {settings?.phoneDisplay || '+91 90435 77343'} / {settings?.secondaryPhoneDisplay || '+91 99657 46619'}
            </div>
            <div>{settings?.email || 'genzideology786@gmail.com'}</div>
          </div>
        </div>

        {/* Body */}
        <div className="relative z-10 flex-1 flex flex-col justify-between px-6 sm:px-9 py-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-slate-200 pb-2.5">
              <div>
                <span className="text-slate-500">Payslip ID: </span>
                <strong className="text-[#07122b]">{payslip.payslipId}</strong>
              </div>
              <div>
                <span className="text-slate-500">Pay Period: </span>
                <strong className="text-blue-900">{payslip.payPeriod}</strong> &bull; Paid:{' '}
                <strong className="text-[#07122b]">{payslip.payDate}</strong>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 rounded-xl border border-slate-300 bg-slate-50 p-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-800">Employee Details</div>
                <div className="text-lg font-bold text-[#07122b] mt-1">{payslip.employeeName}</div>
                <div className="text-xs text-slate-600 mt-0.5">Employee ID: {payslip.employeeId}</div>
                <div className="text-xs text-slate-600">{payslip.designation || 'Engineering Member'}</div>
                <div className="text-xs text-slate-500">{payslip.department || 'Engineering & Mentorship'}</div>
              </div>
              <div className="sm:text-right">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-800">Payment Mode</div>
                <div className="text-sm font-bold text-[#07122b] mt-1">{payslip.paymentMode || 'Bank Transfer / UPI'}</div>
                <div className="text-xs text-slate-600 mt-0.5">Ref: {payslip.transactionRef || 'On File'}</div>
                {payslip.employeeEmail && <div className="text-xs text-slate-600">{payslip.employeeEmail}</div>}
              </div>
            </div>

            {/* Earnings Breakdown */}
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#07122b] text-white px-4 py-2.5 flex justify-between text-[11px] font-bold uppercase tracking-wider">
                <span>Pay Component</span>
                <span>Amount (INR)</span>
              </div>
              <div className="divide-y divide-slate-200 text-xs sm:text-sm">
                <div className="px-4 py-3 flex justify-between bg-white">
                  <span className="font-semibold text-slate-800">Base Salary / Monthly Stipend</span>
                  <span className="font-bold text-[#07122b]">&#8377;{basic.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="px-4 py-3 flex justify-between bg-slate-50/70">
                  <span className="font-semibold text-slate-800">Performance Bonus / Incentives</span>
                  <span className="font-bold text-emerald-700">+ &#8377;{bonus.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="px-4 py-3 flex justify-between bg-white">
                  <span className="font-semibold text-slate-800">Deductions / Advances</span>
                  <span className="font-bold text-red-700">- &#8377;{deductions.toLocaleString('en-IN')}.00</span>
                </div>
              </div>
            </div>

            {/* Net Pay Highlight */}
            <div className="rounded-xl bg-[#07122b] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">Net Pay Disbursed</div>
                <div className="text-[11px] text-slate-300 mt-0.5">Pay Period: {payslip.payPeriod}</div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white">&#8377;{net.toLocaleString('en-IN')}.00</div>
            </div>

            {payslip.notes && (
              <p className="text-xs text-slate-600 border-l-2 border-cyanAurora pl-3 py-1">
                <strong>HR Note:</strong> {payslip.notes}
              </p>
            )}
          </div>

          {/* Signatory Footer */}
          <div className="mt-6 pt-4 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-3 items-end gap-4">
            <div>
              <div className="text-2xl font-bold italic text-[#07122b] leading-none">GenZ Ideology</div>
              <div className="mt-1.5 border-t-[1.5px] border-blue-700 pt-1">
                <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-blue-900">
                  Authorized Signatory
                </div>
                <div className="text-[9px] text-slate-500">Director, GenZ Ideology</div>
                <div className="text-[8.5px] font-bold text-[#07122b] mt-0.5">MSME Reg: {MSME_REG_NO}</div>
              </div>
            </div>

            <div className="flex justify-center">
              <OfficialGzSeal theme="light" size={76} />
            </div>

            <div className="flex items-end justify-center sm:justify-end gap-3">
              <MsmeLogoBadge theme="light" heightClass="h-14" />
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 bg-white rounded-md border border-blue-900">
                  <QrCodeBox value={empVerifyUrl} size={56} />
                </div>
                <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-blue-900">Emp Verify QR</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PayslipModal({ payslip, settings, onClose, onToast }) {
  if (!payslip) return null;

  const handleDownload = async () => {
    onToast('Rendering A4 Portrait Payslip PNG (1400×1980)...');
    await downloadPayslipPNG(payslip, settings);
    onToast(`Payslip ${payslip.payslipId} downloaded!`);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
        <div className="holo-card-static w-full max-w-4xl max-h-[95vh] rounded-3xl border border-cyanAurora/50 flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 bg-abyss flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="text-sm sm:text-base font-bold silver-foil-text">
              Official Payslip &mdash; <span className="text-cyanAurora">{payslip.payslipId}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={handleDownload} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora">
                Download Payslip PNG (A4)
              </button>
              <button onClick={() => printA4Document('portrait')} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline">
                Print / Save PDF
              </button>
              <button onClick={onClose} className="px-3.5 py-2 rounded-full text-xs font-bold bg-slateDark border border-white/15 text-silverMid hover:text-white">
                Close
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-8 overflow-y-auto bg-[#02040a] flex justify-center items-start">
            <PayslipSheet payslip={payslip} settings={settings} />
          </div>
        </div>
      </div>

      <div id="print-payslip-root">
        <PayslipSheet payslip={payslip} settings={settings} />
      </div>
    </>
  );
}
