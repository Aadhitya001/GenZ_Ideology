import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../utils/api';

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

function formatCountdown(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function PaymentCheckoutModal({
  program,
  onClose,
  onUnlocked,
  onOpenInvoice,
  onToast
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [mode, setMode] = useState('upi_qr'); // 'upi_qr' | 'all_methods'
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // Live 5-minute Cashfree QR state
  const [qrSession, setQrSession] = useState(null); // { orderId, paymentSessionId, environment }
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [qrSdkNotice, setQrSdkNotice] = useState('');
  const [verifyingNow, setVerifyingNow] = useState(false);

  const [submittedEnrollment, setSubmittedEnrollment] = useState(null);
  const qrMountRef = useRef(null);

  useEffect(() => {
    setName('');
    setEmail('');
    setPhone('');
    setMode('upi_qr');
    setProcessing(false);
    setError('');
    setQrSession(null);
    setSecondsLeft(300);
    setQrSdkNotice('');
    setVerifyingNow(false);
    setSubmittedEnrollment(null);
  }, [program]);

  // 5-minute countdown + automatic 3-second server payment verification polling
  useEffect(() => {
    if (!qrSession || submittedEnrollment) return undefined;

    const tickTimer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const pollTimer = setInterval(async () => {
      try {
        const verifyRes = await apiRequest('/api/payments/cashfree/verify', {
          method: 'POST',
          body: JSON.stringify({
            orderId: qrSession.orderId,
            programId: program?._id,
            studentName: name,
            studentEmail: email,
            studentPhone: phone
          })
        });
        if (verifyRes?.paid && verifyRes?.enrollment) {
          try {
            sessionStorage.removeItem('gzi_cf_pending');
          } catch {
            // ignore
          }
          setSubmittedEnrollment(verifyRes.enrollment);
          setQrSession(null);
          onToast(`Payment received! Course unlocked & Invoice ${verifyRes.invoiceNumber} ready.`);
        }
      } catch {
        // Expected HTTP 402 while waiting for user to scan & pay — stay silent
      }
    }, 3000);

    return () => {
      clearInterval(tickTimer);
      clearInterval(pollTimer);
    };
  }, [qrSession, submittedEnrollment, program, name, email, phone, onToast]);

  // Mount Cashfree Embedded UPI QR Element directly for 5 minutes when qrSession starts
  useEffect(() => {
    if (!qrSession || !qrMountRef.current || submittedEnrollment) return undefined;
    let cancelled = false;
    let mountedComponent = null;

    (async () => {
      try {
        const CashfreeCtor = await ensureCashfreeSdk();
        if (cancelled || typeof CashfreeCtor !== 'function') return;

        const cashfree = CashfreeCtor({ mode: qrSession.environment || 'production' });
        const upiQr = cashfree.create('upiQr', {
          values: { size: '216px' }
        });
        mountedComponent = upiQr;

        upiQr.on('loaderror', (data) => {
          if (cancelled) return;
          const msg = data?.error?.message || '';
          setQrSdkNotice(
            msg ||
              'Cashfree live QR requires your approved HTTPS domain (or use the Cashfree Popup button below).'
          );
        });

        if (qrMountRef.current) {
          qrMountRef.current.innerHTML = '';
          upiQr.mount(qrMountRef.current);
        }

        upiQr.on('ready', async () => {
          if (cancelled) return;
          try {
            const payRes = await cashfree.pay({
              paymentMethod: upiQr,
              paymentSessionId: qrSession.paymentSessionId
            });
            if (!cancelled && payRes?.error) {
              setQrSdkNotice(payRes.error.message || 'Use the Cashfree Popup button below to scan QR.');
            }
          } catch (err) {
            if (!cancelled) {
              setQrSdkNotice(err?.message || 'Use the Cashfree Popup button below to complete QR payment.');
            }
          }
        });
      } catch (err) {
        if (!cancelled) {
          setQrSdkNotice(err?.message || 'Could not mount inline Cashfree QR element.');
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        mountedComponent?.unmount?.();
      } catch {
        // ignore cleanup
      }
    };
  }, [qrSession, submittedEnrollment]);

  if (!program) return null;

  const fee = Number(program.fee || (program.type === 'internship' ? 1499 : 999));
  const typeLabel = program.type === 'internship' ? 'Internship' : 'Industry Course';

  const createFreshOrder = async () => {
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
      // ignore storage errors
    }
    return orderRes;
  };

  const launchCashfreePopup = async (orderRes) => {
    const CashfreeCtor = await ensureCashfreeSdk();
    if (typeof CashfreeCtor !== 'function') {
      throw new Error('Cashfree SDK could not load. Please allow sdk.cashfree.com and retry.');
    }
    const cashfree = CashfreeCtor({ mode: orderRes.environment || 'production' });
    const result = await cashfree.checkout({
      paymentSessionId: orderRes.paymentSessionId,
      redirectTarget: '_modal'
    });
    if (result?.error) {
      throw new Error(result.error.message || 'Payment popup closed or cancelled.');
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
    setQrSession(null);
    onToast(`Payment verified! Course unlocked & Invoice ${verifyRes.invoiceNumber} ready.`);
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setQrSdkNotice('');
    setProcessing(true);

    try {
      const orderRes = await createFreshOrder();
      if (mode === 'upi_qr') {
        setSecondsLeft(300);
        setQrSession(orderRes);
      } else {
        await launchCashfreePopup(orderRes);
      }
    } catch (err) {
      setError(err.message || 'Payment was not completed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleManualVerifyCheck = async () => {
    if (!qrSession) return;
    setVerifyingNow(true);
    setError('');
    try {
      const verifyRes = await apiRequest('/api/payments/cashfree/verify', {
        method: 'POST',
        body: JSON.stringify({
          orderId: qrSession.orderId,
          programId: program._id,
          studentName: name,
          studentEmail: email,
          studentPhone: phone
        })
      });
      if (verifyRes?.paid && verifyRes?.enrollment) {
        setSubmittedEnrollment(verifyRes.enrollment);
        setQrSession(null);
        onToast(`Payment verified! Course unlocked & Invoice ${verifyRes.invoiceNumber} ready.`);
      }
    } catch (err) {
      setError(err.message || 'Amount not received yet. Scan QR & complete payment first.');
    } finally {
      setVerifyingNow(false);
    }
  };

  const handleRegenerateQr = async () => {
    setError('');
    setQrSdkNotice('');
    setProcessing(true);
    try {
      const orderRes = await createFreshOrder();
      setSecondsLeft(300);
      setQrSession(orderRes);
    } catch (err) {
      setError(err.message || 'Failed to generate fresh 5-minute QR.');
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md no-print">
      <div className="holo-card-static w-full max-w-2xl max-h-[94vh] rounded-3xl border border-cyanAurora/45 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 bg-abyss flex items-center justify-between gap-3 shrink-0">
          <div>
            <span className="text-[10px] uppercase tracking-[0.24em] text-cyanAurora font-bold">
              Cashfree Verified Checkout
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
            <div className="rounded-2xl p-5 text-center space-y-3 border bg-emerald-950/35 border-emerald-400/50">
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border bg-emerald-950 text-emerald-300 border-emerald-400/50">
                &#10003; Amount Received &bull; Course Unlocked Automatically
              </span>
              <div className="text-xs uppercase tracking-[0.22em] text-silverDim font-bold">
                Your Enrollment ID
              </div>
              <div className="text-3xl sm:text-4xl font-bold cyan-aurora-text tracking-wider">
                {submittedEnrollment.enrollmentId}
              </div>
              {submittedEnrollment.invoiceNumber && (
                <div className="text-xs font-bold text-emerald-300">
                  Official Invoice Ready: {submittedEnrollment.invoiceNumber}
                </div>
              )}
              <p className="text-xs sm:text-sm text-silverMid max-w-md mx-auto leading-relaxed">
                Instant access is live! Use <strong className="text-white">{submittedEnrollment.studentEmail}</strong> +{' '}
                <strong className="text-cyanAurora">{submittedEnrollment.enrollmentId}</strong> anytime in{' '}
                <strong>ERP Portal</strong> (Txn: <strong className="text-white">{submittedEnrollment.transactionId}</strong>) to watch videos, track modules &amp; download your invoice.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onUnlocked(submittedEnrollment)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                >
                  Open Course &amp; Drive Videos &rarr;
                </button>
                {onOpenInvoice && (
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
        ) : qrSession ? (
          <div className="p-6 sm:p-8 overflow-y-auto space-y-5 text-center">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-obsidian/85 border border-cyanAurora/35 px-4 py-3 text-left">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-cyanAurora font-bold">
                  Live Payment QR &bull; Auto-Verifying
                </div>
                <div className="text-sm font-bold text-white">
                  Pay &#8377;{fee.toLocaleString('en-IN')} ({qrSession.orderId})
                </div>
              </div>
              <div
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border tabular-nums ${
                  secondsLeft > 0
                    ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-300'
                    : 'bg-red-950/60 border-red-400/50 text-red-300'
                }`}
              >
                {secondsLeft > 0 ? `Expires in ${formatCountdown(secondsLeft)}` : 'QR Expired'}
              </div>
            </div>

            {secondsLeft > 0 ? (
              <div className="flex flex-col items-center space-y-4">
                <div className="p-3 bg-white rounded-2xl border-2 border-cyanAurora shadow-lg min-w-[240px] min-h-[240px] flex items-center justify-center">
                  <div ref={qrMountRef} className="w-[216px] h-[216px] flex items-center justify-center text-xs text-slate-600">
                    Loading Cashfree Live QR...
                  </div>
                </div>

                <p className="text-xs text-silverMid max-w-md leading-relaxed">
                  Scan using <strong>GPay, PhonePe, Paytm, or any UPI app</strong>. Your course unlocks automatically within seconds once Cashfree receives &#8377;{fee.toLocaleString('en-IN')}.
                </p>

                {qrSdkNotice && (
                  <div className="text-xs text-amber-200 bg-amber-950/45 border border-amber-400/40 rounded-xl px-4 py-2.5 max-w-md">
                    {qrSdkNotice}
                  </div>
                )}

                {error && (
                  <div className="text-xs text-red-300 bg-red-950/50 border border-red-500/40 rounded-xl px-4 py-2 max-w-md">
                    {error}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={verifyingNow}
                    onClick={handleManualVerifyCheck}
                    className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                  >
                    {verifyingNow ? 'Checking Payment...' : 'I Have Paid — Check Now'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        setError('');
                        await launchCashfreePopup(qrSession);
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                    className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
                  >
                    Open Cashfree QR Popup &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQrSession(null);
                      setError('');
                    }}
                    className="px-4 py-2 rounded-full text-xs font-bold border border-white/15 text-silverMid hover:text-white transition"
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-6 space-y-4">
                <p className="text-sm text-amber-200">The 5-minute QR window has expired for security.</p>
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleRegenerateQr}
                    className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                  >
                    Generate Fresh 5-Min QR &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => setQrSession(null)}
                    className="px-4 py-2 rounded-full text-xs font-bold btn-silver-outline"
                  >
                    Change Details
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handlePaySubmit} className="p-6 overflow-y-auto space-y-5">
            {/* Price & Auto-Unlock Summary */}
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
                Email Address (Receives Drive Link, Invoice &amp; Certificate) *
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

            {/* Payment Mode Selector */}
            <div className="space-y-3">
              <label className="block text-xs uppercase tracking-wider text-silverMid">Select Payment Mode</label>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {[
                  { id: 'upi_qr', label: 'UPI QR (5-Min Live QR)', desc: 'Direct QR scan & auto-verify' },
                  { id: 'all_methods', label: 'Cards / NetBanking / Wallet', desc: 'Full Cashfree secure popup' }
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setMode(opt.id)}
                    className={`p-3 rounded-xl text-left border transition ${
                      mode === opt.id
                        ? 'bg-cyanAurora/15 border-cyanAurora text-white'
                        : 'bg-obsidian/70 border-white/10 text-silverMid hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-bold text-cyanAurora">{opt.label}</div>
                    <div className="text-[11px] text-silverDim mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 rounded-xl px-3.5 py-2.5">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
              <span className="text-[11px] text-silverDim">
                Course unlocks automatically only when payment is verified by Cashfree.
              </span>
              <button
                type="submit"
                disabled={processing}
                className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider btn-aurora"
              >
                {processing
                  ? 'Generating Live QR...'
                  : mode === 'upi_qr'
                  ? `Pay ₹${fee.toLocaleString('en-IN')} — Show 5-Min QR →`
                  : `Pay ₹${fee.toLocaleString('en-IN')} via Cashfree →`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
