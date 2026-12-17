import React, { useState } from 'react';
import GzLogo from './GzLogo';

export default function Navbar({
  settings,
  isAdmin,
  unlockedCount = 0,
  onOpenPortal,
  onOpenAdmin,
  onLogout,
  onNavigateSection
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinks = [
    { href: '#creation-engine', label: 'Creation Engine' },
    { href: '#services', label: 'Services' },
    { href: '#intern-courses', label: 'Intern & Courses' },
    { href: '#verify-cert', label: 'Verify Cert' },
    { href: '#careers', label: 'Careers' },
    { href: '#contact', label: 'Contact' }
  ];

  const handleNavClick = (e, href) => {
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
    setDrawerOpen(false);
  };

  return (
    <div className="sticky top-3 z-40 px-3 sm:px-6 pointer-events-none no-print">
      <div className="max-w-7xl mx-auto space-y-2 pointer-events-auto">
        {isAdmin && (
          <div className="rounded-full bg-gradient-to-r from-[#041428]/95 via-[#082447]/95 to-[#041428]/95 border border-cyanAurora/45 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.6)] px-4 py-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-white font-semibold tracking-wide">
                <span className="inline-block w-2 h-2 rounded-full bg-cyanAurora animate-pulse" />
                <span>ADMIN STUDIO ACTIVE</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenAdmin}
                  className="px-3 py-1 rounded-full bg-cyanAurora/15 border border-cyanAurora/50 text-cyanAurora hover:bg-cyanAurora hover:text-obsidian font-semibold transition"
                >
                  Open CMS Studio
                </button>
                <button
                  onClick={onLogout}
                  className="px-3 py-1 rounded-full bg-red-600/90 hover:bg-red-500 text-white font-semibold transition"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        <header className="rounded-2xl xl:rounded-full border border-cyanAurora/25 bg-[#050a18]/80 backdrop-blur-2xl shadow-[0_20px_55px_rgba(0,0,0,0.72),0_0_28px_rgba(56,232,255,0.12),inset_0_1px_0_rgba(255,255,255,0.12)]">
          <div className="px-4 sm:px-6">
            <div className="flex items-center justify-between h-16 sm:h-[68px] gap-3">
            {/* Compact Brand Lockup */}
            <a href="#hero" onClick={(e) => handleNavClick(e, '#hero')} className="flex items-center gap-2.5 group shrink-0">
              <GzLogo variant="emblem" className="w-10 h-10 group-hover:scale-105 transition-transform" />
              <div className="flex flex-col justify-center">
                <span className="block text-base sm:text-lg font-bold tracking-wider silver-foil-text leading-none">
                  GenZ Ideology
                </span>
                <span className="block text-[9px] uppercase tracking-[0.22em] text-cyanAurora/85 leading-none mt-1">
                  Ideas to Innovation
                </span>
              </div>
            </a>

            {/* Centered Unified Pill Navigation */}
            <nav className="hidden xl:flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08]">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="px-3 py-1.5 rounded-full text-sm text-silverMid hover:text-white hover:bg-white/[0.06] transition whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="hidden xl:flex items-center gap-2 shrink-0">
              <button
                onClick={onOpenPortal}
                className="px-3.5 py-2 rounded-full text-xs font-bold tracking-wider uppercase border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15 transition whitespace-nowrap"
              >
                Student Portal{unlockedCount > 0 ? ` (${unlockedCount})` : ''}
              </button>
              <a
                href={settings.communityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-full text-xs font-bold tracking-wider uppercase btn-silver-outline flex items-center gap-1.5 whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Community
              </a>
              {isAdmin && (
                <>
                  <button
                    onClick={onOpenAdmin}
                    className="px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase btn-aurora whitespace-nowrap"
                  >
                    CMS Studio
                  </button>
                  <button
                    onClick={onLogout}
                    className="px-3.5 py-2 rounded-full text-xs font-bold tracking-wider uppercase bg-red-600/90 hover:bg-red-500 text-white transition whitespace-nowrap"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>

            {/* Mobile / Tablet Toggle */}
            <button
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Toggle Navigation Menu"
              className="xl:hidden p-2 rounded-xl border border-white/10 bg-slateDark/80 text-silverMid hover:text-cyanAurora transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

          {drawerOpen && (
            <div className="xl:hidden border-t border-white/10 bg-[#050b1c]/95 rounded-b-2xl backdrop-blur-2xl px-4 py-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-silverMid hover:text-cyanAurora"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-white/10">
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenPortal();
                }}
                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase border border-cyanAurora/45 text-cyanAurora"
              >
                Student Portal{unlockedCount > 0 ? ` (${unlockedCount})` : ''}
              </button>
              <a
                href={settings.communityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase btn-silver-outline"
              >
                Join Community
              </a>
              {isAdmin && (
                <>
                  <button
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenAdmin();
                    }}
                    className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase btn-aurora"
                  >
                    CMS Studio
                  </button>
                  <button
                    onClick={() => {
                      setDrawerOpen(false);
                      onLogout();
                    }}
                    className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase bg-red-600 hover:bg-red-500 text-white"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
          )}
        </header>
      </div>
    </div>
  );
}
