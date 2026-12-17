import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import QrCodeBox from './QrCodeBox';

export default function PaymentCheckoutModal({ program, upiId, onClose, onUnlocked, onToast }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState('UPI QR / Instant Pay');
  const [txnRef, setTxnRef] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [submittedEnrollment, setSubmittedEnrollment] = useState(null);

  useEffect(() => {
    setName('');
    setEmail('');
    setPhone('');
    setMethod('UPI QR / Instant Pay');
    setTxnRef('');
    setProcessing(false);
    setError('');
    setSubmittedEnrollment(null);
  }, [program]);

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
          ? `Enrollment ID ${data.enrollment.enrollmentId} issued & emailed to ${email}!`
          : `Payment submitted! Your new Enrollment ID is ${data.enrollment.enrollmentId}.`
      );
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
            <div className="rounded-2xl bg-amber-950/35 border border-amber-400/50 p-5 text-center space-y-3">
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-950 text-amber-300 border border-amber-400/50">
                Payment Submitted &bull; Pending Admin Approval
              </span>
              <div className="text-xs uppercase tracking-[0.22em] text-silverDim font-bold">
                Your New Enrollment ID
              </div>
              <div className="text-3xl sm:text-4xl font-bold cyan-aurora-text tracking-wider">
                {submittedEnrollment.enrollmentId}
              </div>
              <p className="text-xs sm:text-sm text-silverMid max-w-md mx-auto leading-relaxed">
                Save this Enrollment ID carefully. Once our Admin verifies your payment (Txn:{' '}
                <strong className="text-white">{submittedEnrollment.transactionId}</strong>), use{' '}
                <strong className="text-white">{submittedEnrollment.studentEmail}</strong> +{' '}
                <strong className="text-cyanAurora">{submittedEnrollment.enrollmentId}</strong> in{' '}
                <strong>Student Portal</strong> to view videos &amp; modules.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCopyEnrollmentId}
                  className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
                >
                  Copy Enrollment ID
                </button>
                <button
                  type="button"
                  onClick={onUnlocked}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
                >
                  Open Student Portal &rarr;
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
                Submit payment reference to request access &bull; Admin unlocks {(program.modules || []).length || 4} modules &amp; Drive videos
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
              <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Full Name (for Certificate) *</label>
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
                placeholder="e.g., +91 98765 43210"
                className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">
              Email Address (Receives Receipt, Unlock Link &amp; Certificate) *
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
            <label className="block text-xs uppercase tracking-wider text-silverMid">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-2.5">
              {['UPI QR / Instant Pay', 'Card / NetBanking'].map((m) => (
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

            {method === 'UPI QR / Instant Pay' ? (
              <div className="rounded-2xl bg-obsidian/80 border border-white/10 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="p-2 bg-white rounded-xl border-2 border-cyanAurora shrink-0">
                  <QrCodeBox value={upiUri} size={108} />
                </div>
                <div className="space-y-2 flex-1 w-full">
                  <div className="text-xs text-cyanAurora font-bold uppercase tracking-wider">Scan UPI QR or Instant Verify</div>
                  <div className="text-xs text-silverMid">
                    UPI ID: <span className="text-white font-semibold">{upiId || '9043577343@ybl'}</span> &bull; Amount:{' '}
                    <span className="text-white font-semibold">&#8377;{fee}</span>
                  </div>
                  <input
                    type="text"
                    value={txnRef}
                    onChange={(e) => setTxnRef(e.target.value)}
                    placeholder="UPI UTR / Ref No. (optional for instant test checkout)"
                    className="luxury-input w-full px-3 py-2 rounded-lg text-xs"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-obsidian/80 border border-white/10 p-4 space-y-2.5">
                <div className="text-xs text-cyanAurora font-bold uppercase tracking-wider">Card / NetBanking Gateway</div>
                <input
                  type="text"
                  value={txnRef}
                  onChange={(e) => setTxnRef(e.target.value)}
                  placeholder="Card / Bank Reference ID (auto-generated if left blank)"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-xs"
                />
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
              Email receipt sent now; Admin unlocks portal modules &amp; Google Drive videos after verification.
            </span>
            <button
              type="submit"
              disabled={processing}
              className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider btn-aurora"
            >
              {processing ? 'Submitting Payment...' : `Pay ₹${fee.toLocaleString('en-IN')} & Request Access →`}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
