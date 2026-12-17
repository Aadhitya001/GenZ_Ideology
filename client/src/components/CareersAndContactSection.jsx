import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../utils/api';
import SpotlightCard from './SpotlightCard';

export default function CareersAndContactSection({
  careers,
  services,
  programs,
  settings,
  selectedInterest,
  onSelectInterest,
  onToast
}) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    interest: selectedInterest || 'Free Consultation',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const nameRef = useRef(null);

  useEffect(() => {
    if (selectedInterest) {
      setForm((prev) => ({ ...prev, interest: selectedInterest }));
    }
  }, [selectedInterest]);

  useEffect(() => {
    if (!submittedInfo) return undefined;
    const timer = setTimeout(() => setSubmittedInfo(null), 15000);
    return () => clearTimeout(timer);
  }, [submittedInfo]);

  const interestOptions = [
    'Free Consultation',
    ...services.map((s) => s.title),
    ...programs.map((p) => `${p.type === 'internship' ? 'Internship' : 'Course'}: ${p.title}`),
    ...careers.map((c) => `Career Application: ${c.title}`),
    'Other / Custom Requirement'
  ];

  const handleApplyClick = (label) => {
    onSelectInterest(label);
    setForm((prev) => ({ ...prev, interest: label }));
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => nameRef.current?.focus(), 420);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify(form)
      });

      const waText = [
        'Hello GenZ Ideology Studio,',
        'I would like to book a consultation / inquiry:',
        `Name: ${form.name}`,
        `Phone: ${form.phone}`,
        `Email: ${form.email || 'N/A'}`,
        `Interest: ${form.interest}`,
        `Message: ${form.message}`
      ].join('\n');

      const waUrl = `https://wa.me/${settings.whatsappDigits}?text=${encodeURIComponent(waText)}`;

      setSubmittedInfo({
        emailSent: Boolean(res.emailStatus?.userSent),
        adminSent: Boolean(res.emailStatus?.adminSent),
        userReason: res.emailStatus?.userReason || '',
        interest: form.interest,
        email: form.email,
        waUrl
      });

      window.open(waUrl, '_blank', 'noopener,noreferrer');

      setForm({
        name: '',
        phone: '',
        email: '',
        interest: 'Free Consultation',
        message: ''
      });
      onToast(
        res.emailStatus?.userSent
          ? `Confirmation email sent to ${form.email}!`
          : `Submission saved, but email failed (${res.emailStatus?.userReason || 'SMTP error'}).`
      );
    } catch (err) {
      onToast(err.message || 'Failed to submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* SECTION 1: OPEN CAREERS & ROLES (3-Column Full-Width Grid) */}
      <section id="careers" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.28em] text-cyanAurora font-semibold">Join Our Studio</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold silver-foil-text mt-2">Open Careers &amp; Roles</h2>
          </div>
          <p className="text-sm sm:text-base text-silverDim max-w-md">
            Collaborate with ambitious engineers, researchers, and campus leaders across India.
          </p>
        </div>

        {!careers.length ? (
          <div className="holo-card-static rounded-2xl p-8 text-center text-silverDim text-sm">
            No open roles at the moment. Send a general inquiry via the consultation form below.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {careers.map((car, idx) => (
              <SpotlightCard
                as="article"
                key={car._id || car.title}
                floatVariant={idx % 2 === 0 ? 'a' : 'b'}
                className="holo-card rounded-3xl p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyanAurora">
                      {car.type}
                    </span>
                    <span className="text-xl font-bold text-slate-600/70 select-none">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white leading-snug mb-2">{car.title}</h3>
                  <div className="text-xs font-semibold text-silverMid mb-3">{car.compensation}</div>
                  <p className="text-sm text-silverDim leading-relaxed">{car.description}</p>
                </div>

                <div className="pt-5 mt-6 border-t border-white/[0.07]">
                  <button
                    onClick={() => handleApplyClick(`Career Application: ${car.title}`)}
                    className="w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider btn-silver-outline"
                  >
                    Apply for Role &rarr;
                  </button>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </section>

      <div className="luxury-divider max-w-6xl mx-auto" />

      {/* SECTION 2: DIRECT CONCIERGE / BOOK FREE CONSULTATION (Floating Centered Card) */}
      <section id="contact" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[820px] mx-auto">
        <div className="holo-card-static floating-card-a rounded-3xl p-7 sm:p-10 lg:p-12 border border-cyanAurora/20">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs uppercase tracking-[0.28em] text-cyanAurora font-semibold">Direct Concierge</span>
            <h2 className="text-3xl sm:text-4xl font-bold silver-foil-text mt-2">Book Free Consultation</h2>
            <p className="text-sm text-silverDim mt-2.5 leading-relaxed">
              Saved directly to our studio desk with email confirmation and instant pre-filled WhatsApp dispatch to{' '}
              <span className="text-cyanAurora font-semibold">{settings.phoneDisplay}</span> &bull; Call:{' '}
              <span className="text-cyanAurora font-semibold">
                {settings.secondaryPhoneDisplay || '+91 99657 46619'}
              </span>.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-silverMid mb-1.5">Full Name *</label>
                <input
                  ref={nameRef}
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g., Aarav Sharma"
                  className="luxury-input w-full px-4 py-3 rounded-xl text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-silverMid mb-1.5">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="e.g., +91 98765 43210"
                  className="luxury-input w-full px-4 py-3 rounded-xl text-sm sm:text-base"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-silverMid mb-1.5">
                  Email Address (for Confirmation Mail) *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="luxury-input w-full px-4 py-3 rounded-xl text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-silverMid mb-1.5">
                  Program / Service Interest *
                </label>
                <select
                  required
                  value={form.interest}
                  onChange={(e) => setForm((p) => ({ ...p, interest: e.target.value }))}
                  className="luxury-input w-full px-4 py-3 rounded-xl text-sm sm:text-base"
                >
                  {!interestOptions.includes(form.interest) && <option value={form.interest}>{form.interest}</option>}
                  {interestOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-silverMid mb-1.5">
                Project Idea / Goal / Message *
              </label>
              <textarea
                rows="4"
                required
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                placeholder="Briefly share your project domain, deadline, internship preference, or career application..."
                className="luxury-input w-full px-4 py-3 rounded-xl text-sm sm:text-base"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider btn-aurora whitespace-nowrap"
              >
                {submitting ? 'Sending Confirmation Mail...' : 'Submit, Email & Open WhatsApp →'}
              </button>
              <span className="text-xs text-silverDim">Instant confirmation email &bull; Studio response</span>
            </div>
          </form>

          {submittedInfo && (
            <div
              className={`mt-5 p-4 rounded-xl border text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                submittedInfo.emailSent
                  ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-400/50 text-amber-200'
              }`}
            >
              <div>
                {submittedInfo.emailSent
                  ? `Confirmation email sent to ${submittedInfo.email} for "${submittedInfo.interest}". Please check your Inbox or Spam folder.`
                  : `Your submission was saved, but the confirmation email to ${submittedInfo.email} could not be sent (${submittedInfo.userReason || 'check SMTP configuration'}).`}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={submittedInfo.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-400 text-obsidian hover:bg-emerald-300 transition text-center whitespace-nowrap"
                >
                  Open WhatsApp Chat &rarr;
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedInfo(null)}
                  aria-label="Dismiss confirmation"
                  className="w-7 h-7 rounded-full border border-emerald-400/40 text-emerald-200 hover:text-white flex items-center justify-center text-xs"
                >
                  &#10005;
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
