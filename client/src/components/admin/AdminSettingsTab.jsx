import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { EyeIcon, EyeOffIcon, InboxIcon, LockIcon } from './AdminUi';

export default function AdminSettingsTab({ settingsForm, setSettingsForm, onSaveSettings, onFactoryReset }) {
  const [showPass, setShowPass] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);
  const [testRecipient, setTestRecipient] = useState('');
  const [testingEmail, setTestingEmail] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    apiRequest('/api/admin/email-status')
      .then((res) => setEmailStatus(res))
      .catch(() => {});
  }, []);

  const handleRunEmailTest = async () => {
    setTestingEmail(true);
    setTestResult(null);
    try {
      const res = await apiRequest('/api/admin/email-test', {
        method: 'POST',
        body: JSON.stringify({ toEmail: testRecipient.trim() || undefined })
      });
      setTestResult(res);
    } catch (err) {
      setTestResult({ ok: false, error: err.message || 'Email test failed.' });
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
    <form onSubmit={onSaveSettings} className="space-y-6">
      <div>
        <h4 className="text-xl font-bold text-white">Studio Configuration &amp; Admin Security</h4>
        <p className="text-xs text-silverDim">
          Update public contact details, social links, or rotate administrator credentials persisted in MongoDB.
        </p>
      </div>

      {/* Section 1: Contact Channels */}
      <div className="rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4">
        <h5 className="text-sm uppercase tracking-[0.18em] text-cyanAurora font-bold border-b border-slate-800 pb-2.5">
          1. Official Contact Channels
        </h5>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Primary Phone / WhatsApp</label>
            <input
              type="text"
              required
              value={settingsForm.phoneDisplay}
              onChange={(e) => setSettingsForm((p) => ({ ...p, phoneDisplay: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Secondary Contact Phone</label>
            <input
              type="text"
              value={settingsForm.secondaryPhoneDisplay || ''}
              onChange={(e) => setSettingsForm((p) => ({ ...p, secondaryPhoneDisplay: e.target.value }))}
              placeholder="+91 99657 46619"
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">WhatsApp Digits (no +)</label>
            <input
              type="text"
              required
              value={settingsForm.whatsappDigits}
              onChange={(e) => setSettingsForm((p) => ({ ...p, whatsappDigits: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Official Email</label>
            <input
              type="email"
              required
              value={settingsForm.email}
              onChange={(e) => setSettingsForm((p) => ({ ...p, email: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Social & Community */}
      <div className="rounded-2xl p-5 border border-slate-700/75 bg-[#060d20]/90 space-y-4">
        <h5 className="text-sm uppercase tracking-[0.18em] text-cyanAurora font-bold border-b border-slate-800 pb-2.5">
          2. Social &amp; Community Links
        </h5>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Instagram Handle</label>
            <input
              type="text"
              required
              value={settingsForm.instagramHandle}
              onChange={(e) => setSettingsForm((p) => ({ ...p, instagramHandle: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Instagram URL</label>
            <input
              type="url"
              required
              value={settingsForm.instagramUrl}
              onChange={(e) => setSettingsForm((p) => ({ ...p, instagramUrl: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">LinkedIn URL</label>
            <input
              type="url"
              required
              value={settingsForm.linkedinUrl}
              onChange={(e) => setSettingsForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">WhatsApp Community Invite URL</label>
            <input
              type="url"
              required
              value={settingsForm.communityUrl}
              onChange={(e) => setSettingsForm((p) => ({ ...p, communityUrl: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Admin Security */}
      <div className="rounded-2xl p-5 border border-cyanAurora/35 bg-[#060d20]/90 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
          <LockIcon className="w-4 h-4 text-cyanAurora" />
          <h5 className="text-sm uppercase tracking-[0.18em] text-cyanAurora font-bold">
            3. Administrator Authentication
          </h5>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">Admin Username</label>
            <input
              type="text"
              required
              value={settingsForm.adminUser}
              onChange={(e) => setSettingsForm((p) => ({ ...p, adminUser: e.target.value }))}
              className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-silverMid mb-1">
              New Admin Password (leave blank to keep current)
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={settingsForm.adminPass}
                onChange={(e) => setSettingsForm((p) => ({ ...p, adminPass: e.target.value }))}
                placeholder="Enter new password..."
                className="luxury-input w-full pl-3.5 pr-10 py-2.5 rounded-xl text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-silverDim hover:text-cyanAurora"
              >
                {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Actions & Danger Zone */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button type="submit" className="px-7 py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
          Save All Settings
        </button>
        <button
          type="button"
          onClick={onFactoryReset}
          className="px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-red-950/70 border border-red-500/50 text-red-200 hover:bg-red-700 hover:text-white transition"
        >
          Reset Factory Defaults
        </button>
      </div>
    </form>

    {/* Section 4: Live Email Delivery Diagnostic */}
    <div className="rounded-2xl p-5 border border-cyanAurora/35 bg-[#060d20]/90 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <InboxIcon className="w-4 h-4 text-cyanAurora" />
          <h5 className="text-sm uppercase tracking-[0.18em] text-cyanAurora font-bold">
            4. Live Email / SMTP Delivery Diagnostic
          </h5>
        </div>
        {emailStatus && (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
              emailStatus.configured
                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                : 'bg-red-950/70 text-red-300 border-red-500/40'
            }`}
          >
            {emailStatus.configured ? `SMTP Ready (${emailStatus.smtpUser})` : 'SMTP Missing Env Vars'}
          </span>
        )}
      </div>

      <p className="text-xs text-silverDim leading-relaxed">
        Test Gmail SMTP directly from this server. Note: if you enter the same sender Gmail address (
        <span className="text-white">{emailStatus?.smtpUser || 'genzideology786@gmail.com'}</span>), Gmail places self-sent mail in{' '}
        <strong className="text-white">Sent / All Mail</strong> instead of Inbox — use another Gmail/personal address to test Inbox arrival cleanly.
      </p>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="email"
          value={testRecipient}
          onChange={(e) => setTestRecipient(e.target.value)}
          placeholder="Recipient email (e.g., your personal Gmail)"
          className="luxury-input flex-1 px-3.5 py-2.5 rounded-xl text-sm"
        />
        <button
          type="button"
          disabled={testingEmail}
          onClick={handleRunEmailTest}
          className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora shrink-0 disabled:opacity-60"
        >
          {testingEmail ? 'Sending Test Mail...' : 'Send Test Mail'}
        </button>
      </div>

      {testResult && (
        <div
          className={`p-3.5 rounded-xl border text-xs ${
            testResult.ok
              ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
              : 'bg-red-950/60 border-red-400/50 text-red-200'
          }`}
        >
          {testResult.ok ? (
            <>
              Sent to <strong>{testResult.to}</strong> (SMTP Response: {testResult.response || '250 OK'}).
              {testResult.sameAsSender && ' Note: Same as sender Gmail — check your Sent / All Mail folder.'}
            </>
          ) : (
            <>Failed: {testResult.error}</>
          )}
        </div>
      )}
    </div>
    </div>
  );
}
