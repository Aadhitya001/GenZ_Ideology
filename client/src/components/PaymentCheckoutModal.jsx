import React, { useEffect, useState } from 'react';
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

export default function PaymentCheckoutModal({
  program,
  onClose,
  onToast
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setName('');
    setEmail('');
    setPhone('');
    setProcessing(false);
    setError('');
  }, [program]);

  if (!program) return null;

  const fee = Number(program.fee || (program.type === 'internship' ? 1499 : 999));
  const typeLabel = program.type === 'internship' ? 'Internship' : 'Industry Course';

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing(true);

    try {
      const orderRes = await apiRequest('/api/create-order', {
        method: 'POST',
        body: JSON.stringify({
          program_id: program._id,
          amount: fee,
          item_title: program.title,
          customer_id: email.trim().toLowerCase(),
          customer_name: name.trim(),
          customer_email: email.trim().toLowerCase(),
          customer_phone: phone.trim()
        })
      });

      const CashfreeCtor = await ensureCashfreeSdk();
      if (typeof CashfreeCtor !== 'function') {
        throw new Error('Cashfree SDK could not load. Please allow sdk.cashfree.com and retry.');
      }

      if (onToast) {
        onToast(`Order ${orderRes.order_id} created — launching Cashfree checkout...`);
      }

      const cashfree = CashfreeCtor({ mode: orderRes.mode || orderRes.environment || 'production' });
      const result = await cashfree.checkout({
        paymentSessionId: orderRes.payment_session_id || orderRes.paymentSessionId,
        redirectTarget: '_self'
      });

      if (result?.error) {
        throw new Error(result.error.message || 'Cashfree checkout could not be started.');
      }
    } catch (err) {
      setError(err.message || 'Could not start Cashfree checkout.');
      setProcessing(false);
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

        <form onSubmit={handleCheckout} className="p-6 overflow-y-auto space-y-5">
          <div className="rounded-2xl bg-obsidian/85 border border-cyanAurora/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-silverDim uppercase tracking-wider">
                {typeLabel} &bull; {program.duration}
              </div>
              <div className="text-sm text-silverMid mt-0.5">
                UPI QR, Cards &amp; NetBanking &bull; Auto-Unlock + Official Payment Receipt
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-silverDim">Amount Payable (INR)</div>
              <div className="text-2xl font-bold cyan-aurora-text">&#8377;{fee.toLocaleString('en-IN')}</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">
                Full Name (for Certificate &amp; Receipt) *
              </label>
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
              <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">
                Phone / WhatsApp *
              </label>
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

          <div className="rounded-2xl bg-gradient-to-r from-[#071936] to-[#0a2346] border border-cyanAurora/35 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyanAurora">
                Cashfree Payment Gateway (Bill of Supply)
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-400/50 font-bold">
                UPI QR &bull; Card &bull; NetBanking
              </span>
            </div>
            <p className="text-xs text-silverMid leading-relaxed">
              After Cashfree confirms payment, you are redirected straight to your Official Payment Receipt (<code>/payment-status</code>) with PDF print and automatic course unlock.
            </p>
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <span className="text-[11px] text-silverDim">
              Secured by Cashfree &bull; Udyam MSME (No GST)
            </span>
            <button
              type="submit"
              disabled={processing}
              className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider btn-aurora"
            >
              {processing ? 'Redirecting to Cashfree...' : `Proceed to Pay ₹${fee.toLocaleString('en-IN')} →`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
