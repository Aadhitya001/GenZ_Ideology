import React, { useState } from 'react';
import { apiRequest, setToken } from '../utils/api';

export default function AdminLoginModal({ isOpen, onClose, onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleAutoFill = () => {
    setUsername('admin');
    setPassword('genz@2026');
    setError('');
  };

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
      onSuccess();
    } catch (err) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md no-print">
      <div className="holo-card-static w-full max-w-md rounded-3xl p-6 sm:p-8 border border-cyanAurora/45 relative">
        <button
          onClick={onClose}
          aria-label="Close Login Modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slateDark border border-slate-700 text-silverMid hover:text-white hover:border-cyanAurora transition"
        >
          &#10005;
        </button>
        <div className="text-center mb-6">
          <span className="text-xs uppercase tracking-[0.25em] text-cyanAurora font-semibold">Studio Access</span>
          <h3 className="text-2xl sm:text-3xl font-bold silver-foil-text mt-1">Admin CMS Login</h3>
          <p className="text-xs text-silverDim mt-1">Authenticate via JWT to manage MongoDB records &amp; certificates.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-silverMid mb-1.5">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="luxury-input w-full px-4 py-3 rounded-xl text-base"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-silverMid mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="luxury-input w-full px-4 py-3 rounded-xl text-base"
            />
          </div>
          {error && (
            <div className="text-xs text-red-400 bg-red-950/50 border border-red-500/40 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button type="submit" disabled={loading} className="flex-1 py-3 rounded-xl text-sm font-bold uppercase tracking-wider btn-aurora">
              {loading ? 'Authenticating...' : 'Unlock CMS Studio'}
            </button>
            <button type="button" onClick={handleAutoFill} className="px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-silver-outline">
              1-Click Auto-Fill
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
