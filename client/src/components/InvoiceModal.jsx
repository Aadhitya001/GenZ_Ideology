import React from 'react';
import GzLogo from './GzLogo';
import QrCodeBox from './QrCodeBox';
import { MSME_REG_NO, MsmeLogoBadge, OfficialGzSeal } from './MsmeGovBadge';
import { printA4Document } from '../utils/officialBranding';
import { downloadInvoicePNG, getInvoiceNumber } from '../utils/invoiceCanvas';

function InvoiceSheet({ enrollment, settings }) {
  const invoiceNo = getInvoiceNumber(enrollment);
  const invDate = enrollment.createdAt
    ? new Date(enrollment.createdAt).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];
  const amount = Number(enrollment.amountPaid || 0);
  const isApproved = Boolean(enrollment.unlocked);
  const portalUrl = `${window.location.href.split('#')[0]}#intern-courses`;

  return (
    <div
      data-doc-sheet="invoice-a4-portrait"
      className="relative shrink-0 w-full max-w-[794px] sm:min-h-[1122px] flex flex-col bg-white text-slate-900 shadow-[0_28px_90px_rgba(0,0,0,0.85)] border border-slate-200 overflow-hidden print:w-[210mm] print:h-[297mm] print:max-w-none print:shadow-none"
    >
      <div className="relative overflow-hidden flex-1 flex flex-col">
        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.022] z-0">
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
            <div className="text-sm font-bold uppercase tracking-[0.18em] text-cyanAurora">
              Payment Receipt / Bill of Supply
            </div>
            <div>
              {settings?.phoneDisplay || '+91 9043577343'} / {settings?.secondaryPhoneDisplay || '+91 9965746619'}
            </div>
            <div>{settings?.email || 'genzideology786@gmail.com'}</div>
          </div>
        </div>

        <div className="relative z-10 px-7 sm:px-12 py-8 flex-1 flex flex-col justify-between gap-5 bg-white/95">
          {/* Top Ref Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 border-b border-slate-200 pb-2.5">
            <span>
              <strong className="text-[#07122b]">Receipt No:</strong> {invoiceNo}
            </span>
            <span>
              <strong className="text-[#07122b]">Receipt Date:</strong> {invDate}
            </span>
          </div>

          {/* Billed To & Payment Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#0284c7] font-bold">
                Billed To (Student / Applicant)
              </div>
              <div className="text-base sm:text-lg font-bold text-[#07122b]">{enrollment.studentName}</div>
              <div className="text-slate-600 break-all">{enrollment.studentEmail}</div>
              <div className="text-slate-600">{enrollment.studentPhone}</div>
            </div>

            <div className="sm:text-right space-y-1">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#0284c7] font-bold">
                Payment &amp; Access Status
              </div>
              <div className="font-bold text-[#07122b]">Enrollment ID: {enrollment.enrollmentId}</div>
              <div className="text-slate-600">Txn Ref: {enrollment.transactionId}</div>
              <div className="text-slate-600">Method: {enrollment.paymentMethod || 'UPI / Gateway'}</div>
              <div>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                    isApproved
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-amber-50 text-amber-700 border-amber-300'
                  }`}
                >
                  {isApproved ? 'Paid & Approved' : 'Paid • Pending Approval'}
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Invoice Table */}
          <div className="rounded-xl border border-slate-300 overflow-hidden">
            <div className="bg-[#07122b] text-white px-4 py-2.5 grid grid-cols-12 text-[10.5px] font-bold uppercase tracking-wider">
              <div className="col-span-6">Description / Program</div>
              <div className="col-span-2 text-center">Duration</div>
              <div className="col-span-1 text-center">Qty</div>
              <div className="col-span-3 text-right">Amount</div>
            </div>

            <div className="px-4 py-4 grid grid-cols-12 items-center bg-slate-50 text-xs sm:text-sm border-b border-slate-200">
              <div className="col-span-6 pr-2">
                <div className="font-bold text-[#07122b]">{enrollment.programTitle}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {enrollment.programType === 'internship' ? 'Mentored Internship' : 'Industry Course'} &bull; Portal &amp; QR Certificate
                </div>
              </div>
              <div className="col-span-2 text-center font-semibold text-slate-700">{enrollment.duration}</div>
              <div className="col-span-1 text-center font-semibold text-slate-700">1</div>
              <div className="col-span-3 text-right font-bold text-[#07122b]">
                &#8377;{amount.toLocaleString('en-IN')}.00
              </div>
            </div>

            <div className="p-4 bg-white flex justify-end">
              <div className="w-full sm:w-64 rounded-xl bg-[#07122b] text-white p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Subtotal</span>
                  <span>&#8377;{amount.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="border-t border-cyanAurora/40 pt-1.5 flex items-center justify-between text-sm font-bold">
                  <span className="text-cyanAurora">Total Paid</span>
                  <span>&#8377;{amount.toLocaleString('en-IN')}.00</span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Issued by <strong>GenZ Ideology</strong> (MSME Reg: {MSME_REG_NO}) &bull; Non-GST Registered Bill of Supply &bull; Attur, Salem, Tamil Nadu. Computer-generated payment receipt with official digital seal.
          </p>

          {/* Clean Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end pt-4 mt-auto border-t border-slate-200">
            <div className="text-center sm:text-left">
              <div className="w-40 mx-auto sm:mx-0 border-b border-[#0284c7] pb-0.5 font-bold italic text-xl text-[#07122b]">
                GenZ Ideology
              </div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-blue-900 font-bold mt-1">
                Authorized Signatory
              </div>
              <div className="text-[10px] text-slate-500">Director, GenZ Ideology</div>
              <div className="text-[9.5px] font-bold text-[#07122b] tracking-wide mt-0.5">
                MSME Reg: {MSME_REG_NO}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <OfficialGzSeal theme="light" sizeClass="w-24 h-24" />
            </div>

            <div className="flex items-end justify-center sm:justify-end gap-3">
              <MsmeLogoBadge theme="light" heightClass="h-14" />
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 bg-white rounded-md border border-blue-900">
                  <QrCodeBox value={portalUrl} size={56} />
                </div>
                <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-blue-900">Portal QR</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InvoiceModal({ enrollment, settings, onClose, onToast }) {
  if (!enrollment) return null;
  const invoiceNo = getInvoiceNumber(enrollment);

  const handleDownload = async () => {
    onToast('Rendering A4 Portrait Invoice PNG (1400×1980)...');
    await downloadInvoicePNG(enrollment, settings);
    onToast(`Invoice ${invoiceNo} downloaded!`);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
        <div className="holo-card-static w-full max-w-4xl max-h-[95vh] rounded-3xl border border-cyanAurora/50 flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 bg-abyss flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="text-sm sm:text-base font-bold silver-foil-text">
              Official Payment Receipt &mdash; <span className="text-cyanAurora">{invoiceNo}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={handleDownload} className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora">
                Download Receipt PNG (A4)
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
            <InvoiceSheet enrollment={enrollment} settings={settings} />
          </div>
        </div>
      </div>

      <div id="print-invoice-root">
        <InvoiceSheet enrollment={enrollment} settings={settings} />
      </div>
    </>
  );
}
