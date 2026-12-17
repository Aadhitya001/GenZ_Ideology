import React from 'react';
import GzLogo from './GzLogo';
import { EmailIcon, InstagramIcon, LinkedInIcon, PhoneIcon } from './SocialIcons';

const METRICS = [
  { metric: '100%', label: 'Working Code & Live Demo' },
  { metric: 'QR', label: 'Tamper-Resistant Verification' },
  { metric: '1:1', label: 'IEEE Papers & Viva Mentorship' },
  { metric: '24h', label: 'Direct Studio Response' }
];

export default function Hero({ settings, onBookConsultation, onNavigateSection }) {
  return (
    <section id="hero" className="relative pt-14 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Clean Editorial Typography Column */}
        <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
          <div className="inline-flex items-center justify-center lg:justify-start gap-2 text-[10px] sm:text-xs tracking-[0.16em] sm:tracking-[0.24em] uppercase text-cyanAurora/95 font-semibold max-w-full px-4 py-1.5 rounded-full bg-white/[0.04] border border-cyanAurora/30 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.5)] floating-card-a">
            <span className="w-3 sm:w-5 h-[1px] bg-cyanAurora/70 shrink-0" />
            <span className="truncate sm:whitespace-normal">From Ideas to Innovation &bull; Free Consultation</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold leading-[1.03] tracking-tight">
            <span className="silver-foil-text block">From Conversation</span>
            <span className="cyan-aurora-text block mt-1.5">to Creation</span>
          </h1>

          <p className="text-base sm:text-xl text-silverMid/85 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            An editorial-luxury engineering studio crafting production websites, final-year &amp; IEEE research systems, industry internships, and QR-verified credentials.
          </p>

          {/* 2 Clean Primary CTAs + Secondary Link */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1">
            <button
              onClick={() => onBookConsultation('Free Consultation')}
              className="px-7 py-3.5 rounded-full text-sm sm:text-base font-bold tracking-wide btn-aurora"
            >
              Book Free Consultation &rarr;
            </button>
            <a
              href="#intern-courses"
              onClick={(e) => {
                if (onNavigateSection) {
                  e.preventDefault();
                  onNavigateSection('#intern-courses');
                }
              }}
              className="px-6 py-3.5 rounded-full text-sm sm:text-base font-bold tracking-wide btn-silver-outline"
            >
              Explore Intern &amp; Courses
            </a>
            <a
              href="#verify-cert"
              onClick={(e) => {
                if (onNavigateSection) {
                  e.preventDefault();
                  onNavigateSection('#verify-cert');
                }
              }}
              className="px-3 py-2 text-sm font-semibold text-cyanAurora hover:text-white underline underline-offset-4 transition"
            >
              Verify Certificate
            </a>
          </div>

          {/* Uncluttered Single-Line Floating Official Channels */}
          <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm text-silverDim">
            <a
              href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
              aria-label="Phone"
              title="Call Phone"
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md hover:border-cyanAurora/50 hover:text-cyanAurora transition inline-flex items-center gap-1.5 shadow-md"
            >
              <PhoneIcon className="w-4 h-4 text-cyanAurora" />
              <span>{settings.phoneDisplay}</span>
            </a>
            <a
              href={`tel:${(settings.secondaryPhoneDisplay || '+91 99657 46619').replace(/\s+/g, '')}`}
              aria-label="Alternate Phone"
              title="Call Alternate Phone"
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md hover:border-cyanAurora/50 hover:text-cyanAurora transition inline-flex items-center gap-1.5 shadow-md"
            >
              <PhoneIcon className="w-4 h-4 text-cyanAurora" />
              <span>{settings.secondaryPhoneDisplay || '+91 99657 46619'}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              aria-label="Email"
              title="Email"
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md hover:border-cyanAurora/50 hover:text-cyanAurora transition inline-flex items-center gap-1.5 shadow-md"
            >
              <EmailIcon className="w-4 h-4 text-cyanAurora" />
              <span>{settings.email}</span>
            </a>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md hover:border-cyanAurora/50 hover:text-cyanAurora transition inline-flex items-center gap-1.5 shadow-md"
            >
              <InstagramIcon className="w-4 h-4 text-cyanAurora" />
              <span>{settings.instagramHandle}</span>
            </a>
            <a
              href={settings.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md hover:border-cyanAurora/50 hover:text-cyanAurora transition inline-flex items-center gap-1.5 shadow-md"
            >
              <LinkedInIcon className="w-4 h-4 text-cyanAurora" />
              <span>/genz-ideology</span>
            </a>
          </div>
        </div>

        {/* Clean Unobstructed Gyroscopic Brand Showcase */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="relative w-72 h-72 sm:w-[400px] sm:h-[400px] flex items-center justify-center">
            <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-electricBlue/30 via-cyanAurora/20 to-transparent blur-3xl animate-pulse-glow" />

            <svg className="absolute inset-0 w-full h-full animate-spin-slow pointer-events-none" viewBox="0 0 320 320" fill="none">
              <circle cx="160" cy="160" r="154" stroke="url(#heroRing1)" strokeWidth="1" strokeDasharray="6 10" />
              <circle cx="160" cy="6" r="3.5" fill="#38e8ff" />
              <defs>
                <linearGradient id="heroRing1" x1="0" y1="0" x2="320" y2="320" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#38e8ff" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#94a3b8" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#0072ff" stopOpacity="0.85" />
                </linearGradient>
              </defs>
            </svg>

            <svg className="absolute inset-6 w-[calc(100%-3rem)] h-[calc(100%-3rem)] animate-spin-reverse pointer-events-none" viewBox="0 0 280 280" fill="none">
              <circle cx="140" cy="140" r="134" stroke="url(#heroRing2)" strokeWidth="1" strokeDasharray="2 12" />
              <circle cx="6" cy="140" r="2.5" fill="#0072ff" />
              <circle cx="274" cy="140" r="2.5" fill="#38e8ff" />
              <defs>
                <linearGradient id="heroRing2" x1="280" y1="0" x2="0" y2="280" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#38e8ff" stopOpacity="0.5" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative z-10 w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center animate-float-emblem mix-blend-screen">
              <GzLogo variant="full" className="w-64 h-64 sm:w-80 sm:h-80" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Glass Telemetry Bar */}
      <div className="mt-16 holo-card-static floating-card-b rounded-3xl border border-cyanAurora/20 overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
          {METRICS.map((item) => (
            <div key={item.label} className="px-6 py-5 flex items-center gap-4">
              <span className="text-2xl sm:text-3xl font-bold cyan-aurora-text shrink-0">{item.metric}</span>
              <span className="text-xs sm:text-sm text-silverMid leading-snug">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
