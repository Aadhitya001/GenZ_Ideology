import React, { useState } from 'react';
import { apiRequest, setToken } from '../utils/api';
import GzLogo from './GzLogo';
import { EyeIcon, EyeOffIcon, LockIcon, UserIcon } from './admin/AdminUi';

export default function AdminLoginModal({ isOpen, onClose, onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      setToken(data.token);
      setUsername('');
      setPassword('');
      setShowPassword(false);
      onSuccess();
    } catch (err) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#02040d]/88 backdrop-blur-xl no-print">
      <div className="relative w-full max-w-md rounded-3xl overflow-hidden border border-cyanAurora/40 bg-gradient-to-b from-[#0a132c]/95 via-[#060c1e]/98 to-[#030612]/98 shadow-[0_0_65px_rgba(56,232,255,0.18)]">
        {/* Top Cyan Aurora Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-cyanAurora to-transparent opacity-85" />

        {/* Ambient Inner Glow */}
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-56 h-36 rounded-full bg-cyanAurora/15 blur-3xl" />

        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Login Modal"
            title="Return to website"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slateDark/90 border border-slate-700/80 text-silverMid hover:text-white hover:border-cyanAurora hover:shadow-[0_0_15px_rgba(56,232,255,0.25)] transition flex items-center justify-center"
          >
            &#10005;
          </button>

          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="relative mb-3">
              <div className="absolute -inset-2 rounded-full bg-cyanAurora/20 blur-md animate-pulse" />
              <GzLogo variant="emblem" className="w-16 h-16 relative" />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyanAurora/10 border border-cyanAurora/35 text-[11px] uppercase tracking-[0.22em] text-cyanAurora font-semibold mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyanAurora" />
              Executive Studio Portal
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold silver-foil-text tracking-wide">
              GenZ Ideology Admin
            </h3>
            <p className="text-xs text-silverDim mt-1.5 max-w-xs">
              Sign in with your administrator credentials to manage certificates, batches, leads, and live site content.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-silverMid font-semibold mb-1.5">
                Administrator Username
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanAurora/75 pointer-events-none">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="luxury-input w-full pl-10 pr-4 py-3 rounded-xl text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-silverMid font-semibold mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyanAurora/75 pointer-events-none">
                  <LockIcon className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="luxury-input w-full pl-10 pr-11 py-3 rounded-xl text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-silverDim hover:text-cyanAurora transition"
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-xs text-red-300 bg-red-950/60 border border-red-500/45 rounded-xl px-3.5 py-2.5">
                <span className="text-red-400 font-bold shrink-0">!</span>
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-[0.15em] btn-aurora disabled:opacity-60"
              >
                {loading ? 'Authenticating Studio...' : 'Unlock CMS Studio'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl text-xs uppercase tracking-[0.14em] text-silverDim hover:text-white border border-slate-800 hover:border-slate-600 transition"
              >
                Back to Public Website
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
