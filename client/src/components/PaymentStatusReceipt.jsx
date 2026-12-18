import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

function formatReceiptDateTime(isoStr) {
  if (!isoStr) return new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return String(isoStr);
  return dt.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

function EbBillSheet({ receipt, settings }) {
  const isPaid = Boolean(receipt?.paid);
  const amount = Number(receipt?.amount || 0);
  const supportEmail = settings?.email || 'genzideology786@gmail.com';
  const supportPhone = settings?.phoneDisplay || '+91 9043577343';

  const rows = [
    ['Receipt No', receipt.invoice_no || `GZI-${receipt.order_id}`],
    ['Order ID', receipt.order_id],
    ['Transaction ID', receipt.payment_id || 'Pending Confirmation'],
    ['Date & Time', formatReceiptDateTime(receipt.paid_at)],
    ['Service / Program', receipt.item_title],
    ...(receipt.enrollment_id ? [['Enrollment ID', receipt.enrollment_id]] : []),
    ['Customer Name', receipt.customer_name],
    [
      'Phone & Email',
      [receipt.customer_phone, receipt.customer_email].filter(Boolean).join(' • ')
    ],
    ['Payment Mode', receipt.method || 'Cashfree PG']
  ];

  return (
    <div className="w-full max-w-[540px] mx-auto bg-white text-slate-900 border-2 border-slate-900 shadow-[0_24px_75px_rgba(0,0,0,0.75)] p-5 sm:p-7 print:shadow-none print:max-w-[140mm] print:border print:border-slate-900">
      {/* EB-Bill Header */}
      <div className="text-center border-b-2 border-dashed border-slate-400 pb-4">
        <div className="flex items-center justify-center gap-2.5 mb-1.5">
          <img
            src="/logo-genz.jpg"
            alt="GenZ Ideology"
            className="w-9 h-9 rounded-full object-cover border border-slate-900"
          />
          <h1 className="text-xl sm:text-2xl font-bold tracking-[0.12em] uppercase text-[#07122b]">
            GenZ Ideology
          </h1>
        </div>
        <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-slate-700">
          Official Payment Receipt &bull; Bill of Supply
        </div>
        <div className="text-[10.5px] text-slate-500 mt-0.5">
          Udyam MSME: UDYAM-TN-20-0268169 &bull; Non-GST Registered Entity
        </div>

        <div className="mt-3">
          {isPaid ? (
            <span className="inline-block px-4 py-1 text-xs font-bold uppercase tracking-[0.22em] bg-emerald-50 text-emerald-800 border-2 border-emerald-700 rounded-sm">
              &#10003; PAID
            </span>
          ) : (
            <span className="inline-block px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] bg-amber-50 text-amber-800 border-2 border-amber-600 rounded-sm">
              STATUS: {receipt.order_status || 'PENDING'}
            </span>
          )}
        </div>
      </div>

      {/* EB Utility Key-Value Ledger Rows */}
      <div className="divide-y divide-dashed divide-slate-300 text-xs sm:text-[13px] py-1">
        {rows.map(([label, val]) => (
          <div key={label} className="py-2.5 flex items-baseline justify-between gap-4">
            <span className="text-slate-600 font-semibold uppercase text-[10.5px] tracking-wider shrink-0">
              {label}
            </span>
            <span className="font-bold text-slate-950 text-right break-all">{val || '—'}</span>
          </div>
        ))}
      </div>

      {/* Total Paid Highlight Strip */}
      <div className="border-y-2 border-dashed border-slate-900 bg-slate-50 px-3.5 py-3.5 my-2 flex items-center justify-between">
        <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-slate-900">
          Total Paid ({receipt.currency || 'INR'})
        </span>
        <span className="text-xl sm:text-2xl font-bold text-[#07122b]">
          &#8377;{amount.toLocaleString('en-IN')}.00
        </span>
      </div>

      {/* Computer-Generated Utility Footer */}
      <div className="text-center pt-3 space-y-1 text-[10.5px] text-slate-600 leading-relaxed">
        <p className="font-semibold text-slate-700">
          Computer-generated Payment Receipt / Bill of Supply. No physical signature required.
        </p>
        <p>
          Support: {supportEmail} &bull; {supportPhone}
        </p>
        <p className="text-[9.5px] text-slate-400">
          Attur, Salem, Tamil Nadu &bull; Thank you for learning with GenZ Ideology
        </p>
      </div>
    </div>
  );
}

export default function PaymentStatusReceipt({ settings, onBackHome, onOpenPortal, onEnrollmentUnlocked }) {
  const initialOrderId = (() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      return (sp.get('order_id') || '').trim();
    } catch {
      return '';
    }
  })();

  const [orderInput, setOrderInput] = useState(initialOrderId);
  const [loading, setLoading] = useState(Boolean(initialOrderId));
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const fetchStatus = useCallback(
    async (ordId) => {
      const clean = String(ordId || '').trim();
      if (!clean) {
        setError('Enter a valid Order ID (e.g., GZI_ORD_...) to view your receipt.');
        return;
      }
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest(`/api/order-status/${encodeURIComponent(clean)}`);
        setReceipt(res);
        if (res.paid && res.enrollment && onEnrollmentUnlocked) {
          onEnrollmentUnlocked(res.enrollment);
        }
      } catch (err) {
        setReceipt(null);
        setError(err.message || 'Could not retrieve payment status for this Order ID.');
      } finally {
        setLoading(false);
      }
    },
    [onEnrollmentUnlocked]
  );

  useEffect(() => {
    if (initialOrderId) {
      fetchStatus(initialOrderId);
    }
  }, [initialOrderId, fetchStatus]);

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    const clean = orderInput.trim();
    if (!clean) return;
    const nextUrl = `/payment-status?order_id=${encodeURIComponent(clean)}`;
    window.history.replaceState(null, '', nextUrl);
    fetchStatus(clean);
  };

  const handlePrint = () => {
    document.body.dataset.printMode = 'portrait';
    window.print();
  };

  return (
    <>
      <div className="min-h-screen py-10 px-4 sm:px-6 flex flex-col items-center justify-center relative z-10 no-print">
        {/* Top Lookup & Navigation Bar */}
        <div className="w-full max-w-[540px] mb-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
            >
              &larr; Back to Home
            </button>
            <div className="text-xs uppercase tracking-[0.2em] text-cyanAurora font-bold">
              Payment Status &amp; Receipt
            </div>
          </div>

          <form onSubmit={handleLookupSubmit} className="flex gap-2">
            <input
              type="text"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="Enter Cashfree Order ID (e.g., GZI_ORD_...)"
              className="luxury-input flex-1 px-4 py-2.5 rounded-full text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora shrink-0"
            >
              {loading ? 'Checking...' : 'Check'}
            </button>
          </form>
        </div>

        {loading && (
          <div className="w-full max-w-[540px] rounded-2xl bg-slateDark/80 border border-cyanAurora/35 p-8 text-center text-sm text-silverMid">
            Verifying payment directly with Cashfree servers...
          </div>
        )}

        {!loading && error && (
          <div className="w-full max-w-[540px] rounded-2xl bg-red-950/50 border border-red-400/50 p-6 text-center space-y-3">
            <div className="text-sm font-bold text-red-200">{error}</div>
            <button
              type="button"
              onClick={onBackHome}
              className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
            >
              Back to Home
            </button>
          </div>
        )}

        {!loading && receipt && (
          <div className="w-full space-y-5">
            <EbBillSheet receipt={receipt} settings={settings} />

            {/* Action Buttons */}
            <div className="w-full max-w-[540px] mx-auto flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePrint}
                className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
              >
                Download PDF / Print Receipt
              </button>
              {!receipt.paid && (
                <button
                  type="button"
                  onClick={() => fetchStatus(receipt.order_id)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-400/50 text-amber-300 hover:bg-amber-950/50 transition"
                >
                  Refresh Payment Status
                </button>
              )}
              {receipt.paid && receipt.enrollment_id && onOpenPortal && (
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
                >
                  Open Course in ERP Portal &rarr;
                </button>
              )}
              <button
                type="button"
                onClick={onBackHome}
                className="px-4 py-2.5 rounded-full text-xs font-bold border border-white/15 text-silverMid hover:text-white transition"
              >
                Back to Home
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Print-Only Receipt Output (Clean White Paper, Zero Dark Backdrop) */}
      {receipt && (
        <div id="print-eb-receipt-root">
          <EbBillSheet receipt={receipt} settings={settings} />
        </div>
      )}
    </>
  );
}
