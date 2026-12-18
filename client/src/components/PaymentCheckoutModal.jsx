import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import QrCodeBox from './QrCodeBox';

function ensureCashfreeSdk() {
  return new Promise((resolve, reject) => {
    if (typeof window.Cashfree === 'function') {
      resolve(window.Cashfree);
      return;
    }
    const existing = document.querySelector('script[src*="sdk.cashfree.com/js/v3/cashfree.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Cashfree));
      existing.addEventListener('error', () => reject(new Error('Failed to load Cashfree SDK.')));
      setTimeout(() => {
        if (typeof window.Cashfree === 'function') resolve(window.Cashfree);
      }, 600);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    script.async = true;
    script.onload = () => resolve(window.Cashfree);
    script.onerror = () => reject(new Error('Failed to load Cashfree payment gateway SDK.'));
    document.head.appendChild(script);
  });
}

export default function PaymentCheckoutModal({
  program,
  upiId,
  cashfreeEnabled = true,
  onClose,
  onUnlocked,
  onOpenInvoice,
  onToast
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState(cashfreeEnabled ? 'Cashfree Gateway (UPI / Card / NetBanking)' : 'UPI QR / Instant Pay');
  const [txnRef, setTxnRef] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [submittedEnrollment, setSubmittedEnrollment] = useState(null);

  useEffect(() => {
    setName('');
    setEmail('');
    setPhone('');
    setMethod(cashfreeEnabled ? 'Cashfree Gateway (UPI / Card / NetBanking)' : 'UPI QR / Instant Pay');
    setTxnRef('');
    setProcessing(false);
    setError('');
    setSubmittedEnrollment(null);
  }, [program, cashfreeEnabled]);

  if (!program) return null;

  const fee = Number(program.fee || (program.type === 'internship' ? 1499 : 999));
  const typeLabel = program.type === 'internship' ? 'Internship' : 'Industry Course';
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId || '9043577343@ybl')}&pn=${encodeURIComponent(
    'GenZ Ideology'
  )}&am=${fee}&cu=INR&tn=${encodeURIComponent(program.title)}`;

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing(true);

    try {
      if (method.startsWith('Cashfree')) {
        const orderRes = await apiRequest('/api/payments/cashfree/order', {
          method: 'POST',
          body: JSON.stringify({
            programId: program._id,
            studentName: name,
            studentEmail: email,
            studentPhone: phone
          })
        });

        try {
          sessionStorage.setItem(
            'gzi_cf_pending',
            JSON.stringify({
              orderId: orderRes.orderId,
              programId: program._id,
              studentName: name,
              studentEmail: email,
              studentPhone: phone
            })
          );
        } catch {
          // ignore storage restrictions
        }

        const CashfreeCtor = await ensureCashfreeSdk();
        if (typeof CashfreeCtor !== 'function') {
          throw new Error('Cashfree checkout SDK could not initialize. Please disable blockers or use Manual UPI.');
        }

        const cashfree = CashfreeCtor({ mode: orderRes.environment || 'production' });
        const result = await cashfree.checkout({
          paymentSessionId: orderRes.paymentSessionId,
          redirectTarget: '_modal'
        });

        if (result?.error) {
          throw new Error(result.error.message || 'Cashfree payment cancelled or failed.');
        }

        const verifyRes = await apiRequest('/api/payments/cashfree/verify', {
          method: 'POST',
          body: JSON.stringify({
            orderId: orderRes.orderId,
            programId: program._id,
            studentName: name,
            studentEmail: email,
            studentPhone: phone
          })
        });

        try {
          sessionStorage.removeItem('gzi_cf_pending');
        } catch {
          // ignore
        }

        setSubmittedEnrollment(verifyRes.enrollment);
        onToast(`Payment verified & course unlocked! Invoice ${verifyRes.invoiceNumber} is ready.`);
      } else {
        const data = await apiRequest('/api/enrollments/checkout', {
          method: 'POST',
          body: JSON.stringify({
            programId: program._id,
            studentName: name,
            studentEmail: email,
            studentPhone: phone,
            paymentMethod: method,
            transactionId: txnRef
          })
        });
        setSubmittedEnrollment(data.enrollment);
        onToast(
          data.emailStatus?.studentSent
            ? `UTR ${data.enrollment.transactionId} submitted (${data.enrollment.enrollmentId}). Pending Admin bank check.`
            : `UTR submitted (${data.enrollment.enrollmentId}). Unlocks once Admin verifies your UTR.`
        );
      }
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleCopyEnrollmentId = async () => {
    if (!submittedEnrollment?.enrollmentId) return;
    try {
      await navigator.clipboard.writeText(submittedEnrollment.enrollmentId);
      onToast(`Copied ${submittedEnrollment.enrollmentId}!`);
    } catch {
      onToast(submittedEnrollment.enrollmentId);
    }
  };

  const isUnlockedNow = Boolean(submittedEnrollment?.unlocked);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
      <div className="holo-card-static w-full max-w-2xl max-h-[94vh] rounded-3xl border border-cyanAurora/45 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 bg-abyss flex items-center justify-between gap-3 shrink-0">
          <div>
            <span className="text-[10px] uppercase tracking-[0.24em] text-cyanAurora font-bold">
              Secure Enrollment &amp; Payment
            </span>
            <h3 className="text-xl font-bold silver-foil-text">{program.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slateDark border border-white/15 text-silverMid hover:text-white transition"
          >
            &#10005;
          </button>
        </div>

        {submittedEnrollment ? (
          <div className="p-6 sm:p-8 space-y-5 overflow-y-auto">
            <div
              className={`rounded-2xl p-5 text-center space-y-3 border ${
                isUnlockedNow
                  ? 'bg-emerald-950/35 border-emerald-400/50'
                  : 'bg-amber-950/35 border-amber-400/50'
              }`}
            >
              <span
                className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                  isUnlockedNow
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-400/50'
                    : 'bg-amber-950 text-amber-300 border-amber-400/50'
                }`}
              >
                {isUnlockedNow
                  ? '✓ Payment Verified • Course Unlocked Automatically'
                  : 'UTR Submitted • Pending Admin Bank Check'}
              </span>
              <div className="text-xs uppercase tracking-[0.22em] text-silverDim font-bold">
                Your Enrollment ID
              </div>
              <div className="text-3xl sm:text-4xl font-bold cyan-aurora-text tracking-wider">
                {submittedEnrollment.enrollmentId}
              </div>
              {isUnlockedNow && submittedEnrollment.invoiceNumber && (
                <div className="text-xs font-bold text-emerald-300">
                  Official Invoice Ready: {submittedEnrollment.invoiceNumber}
                </div>
              )}
              <p className="text-xs sm:text-sm text-silverMid max-w-md mx-auto leading-relaxed">
                {isUnlockedNow ? (
                  <>
                    Instant access is live! Use <strong className="text-white">{submittedEnrollment.studentEmail}</strong> +{' '}
                    <strong className="text-cyanAurora">{submittedEnrollment.enrollmentId}</strong> anytime in{' '}
                    <strong>ERP Portal</strong> (Txn: <strong className="text-white">{submittedEnrollment.transactionId}</strong>) to watch videos, track modules &amp; download your invoice.
                  </>
                ) : (
                  <>
                    Your manual UTR (<strong className="text-white">{submittedEnrollment.transactionId}</strong>) has been logged for verification. Once Admin confirms receipt, use{' '}
                    <strong className="text-white">{submittedEnrollment.studentEmail}</strong> +{' '}
                    <strong className="text-cyanAurora">{submittedEnrollment.enrollmentId}</strong> in{' '}
                    <strong>ERP Portal</strong>.
                  </>
                )}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onUnlocked(isUnlockedNow ? submittedEnrollment : null)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                >
                  {isUnlockedNow ? 'Open Course & Drive Videos →' : 'Open ERP Portal →'}
                </button>
                {isUnlockedNow && onOpenInvoice && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenInvoice(submittedEnrollment);
                    }}
                    className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
                  >
                    Download / View Invoice &rarr;
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyEnrollmentId}
                  className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-cyanAurora/45 text-cyanAurora hover:bg-cyanAurora/15 transition"
                >
                  Copy Enrollment ID
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full text-xs font-bold border border-white/15 text-silverMid hover:text-white transition"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        ) : (
        <form onSubmit={handleCheckout} className="p-6 overflow-y-auto space-y-5">
          {/* Price & Lock Status Summary */}
          <div className="rounded-2xl bg-obsidian/85 border border-cyanAurora/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-silverDim uppercase tracking-wider">{typeLabel} &bull; {program.duration}</div>
              <div className="text-sm text-silverMid mt-0.5">
                Instant Auto-Unlock + Official Invoice ({(program.modules || []).length || 4} modules &amp; Drive videos)
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-silverDim">Enrollment Fee</div>
              <div className="text-2xl font-bold cyan-aurora-text">&#8377;{fee.toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Student Details */}
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Full Name (for Certificate &amp; Invoice) *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Priya Nair"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Phone / WhatsApp *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., 9876543210"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">
              Email Address (Receives Invoice, Receipt &amp; Certificate) *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3">
            <label className="block text-xs uppercase tracking-wider text-silverMid">Select Payment Gateway</label>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {[
                ...(cashfreeEnabled ? ['Cashfree Gateway (UPI / Card / NetBanking)'] : []),
                'UPI QR / Manual UTR'
              ].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                    method === m
                      ? 'bg-cyanAurora/15 border-cyanAurora text-cyanAurora'
                      : 'bg-obsidian/70 border-white/10 text-silverMid hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {method.startsWith('Cashfree') ? (
              <div className="rounded-2xl bg-gradient-to-r from-[#071936] to-[#0a2346] border border-cyanAurora/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyanAurora">
                    Cashfree Verified Checkout (Production)
                  </span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-400/50 font-bold">
                    UPI &bull; Cards &bull; NetBanking
                  </span>
                </div>
                <p className="text-xs text-silverMid leading-relaxed">
                  Click the button below to launch Cashfree&apos;s secure payment checkout modal. After completing payment, your course unlocks automatically with your Enrollment ID &amp; Official Invoice (<strong className="text-white">INV-...</strong>).
                </p>
                {typeof window !== 'undefined' && window.location.hostname === 'localhost' && (
                  <p className="text-[11px] text-amber-300 bg-amber-950/40 border border-amber-400/35 rounded-lg px-2.5 py-1.5">
                    Note: Cashfree Production checkout only loads on your whitelisted HTTPS domain (Vercel). On localhost (`http://`), use Manual UPI QR or test after deploying.
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-obsidian/80 border border-white/10 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="p-2 bg-white rounded-xl border-2 border-cyanAurora shrink-0">
                  <QrCodeBox value={upiUri} size={108} />
                </div>
                <div className="space-y-2 flex-1 w-full">
                  <div className="text-xs text-cyanAurora font-bold uppercase tracking-wider">Direct UPI QR Transfer</div>
                  <div className="text-xs text-silverMid">
                    UPI ID: <span className="text-white font-semibold">{upiId || '9043577343@ybl'}</span> &bull; Amount:{' '}
                    <span className="text-white font-semibold">&#8377;{fee}</span>
                  </div>
                  <input
                    type="text"
                    required
                    minLength={8}
                    value={txnRef}
                    onChange={(e) => setTxnRef(e.target.value)}
                    placeholder="Enter valid 12-digit UPI UTR / Ref No. *"
                    className="luxury-input w-full px-3 py-2 rounded-lg text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <span className="text-[11px] text-silverDim">
              {method.startsWith('Cashfree')
                ? 'Cashfree verified payment auto-unlocks Drive videos & Invoice instantly.'
                : 'Manual UTR requires Admin bank verification before unlocking.'}
            </span>
            <button
              type="submit"
              disabled={processing}
              className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider btn-aurora"
            >
              {processing
                ? 'Connecting Gateway...'
                : method.startsWith('Cashfree')
                ? `Pay ₹${fee.toLocaleString('en-IN')} via Cashfree →`
                : `Submit UTR for Verification (₹${fee.toLocaleString('en-IN')}) →`}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
