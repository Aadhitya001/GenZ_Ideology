import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from './utils/api';
import StarfieldCanvas from './components/StarfieldCanvas';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CreationEngine from './components/CreationEngine';
import ServicesSection from './components/ServicesSection';
import ProgramsSection from './components/ProgramsSection';
import VerifyCertSection from './components/VerifyCertSection';
import CareersAndContactSection from './components/CareersAndContactSection';
import CertificateModal from './components/CertificateModal';
import OfferLetterModal from './components/OfferLetterModal';
import IdCardModal from './components/IdCardModal';
import ExperienceLetterModal from './components/ExperienceLetterModal';
import InvoiceModal from './components/InvoiceModal';
import PayslipModal from './components/PayslipModal';
import PaymentStatusReceipt from './components/PaymentStatusReceipt';
import PaymentCheckoutModal from './components/PaymentCheckoutModal';
import StudentPortalModal from './components/StudentPortalModal';
import AdminLoginModal from './components/AdminLoginModal';
import AdminCmsModal from './components/AdminCmsModal';
import GzLogo from './components/GzLogo';
import FloatSection from './components/FloatSection';
import { EmailIcon, InstagramIcon, LinkedInIcon, PhoneIcon } from './components/SocialIcons';

const FALLBACK_SETTINGS = {
  phoneDisplay: '+91 9043577343',
  secondaryPhoneDisplay: '+91 9965746619',
  whatsappDigits: '919043577343',
  email: 'genzideology786@gmail.com',
  instagramHandle: '@genz_ideology_',
  instagramUrl: 'https://www.instagram.com/genz_ideology_/',
  linkedinUrl: 'https://www.linkedin.com/company/genz-ideology/',
  communityUrl: 'https://chat.whatsapp.com/LCQTBr852j1JpjtyvFbocA?s=sw&p=a&iam=2'
};

export default function App() {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [upiId, setUpiId] = useState('9043577343@ybl');
  const [cashfreeEnabled, setCashfreeEnabled] = useState(true);
  const [services, setServices] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [careers, setCareers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [apiError, setApiError] = useState('');

  const [isAdmin, setIsAdmin] = useState(false);
  const [isPaymentStatusRoute, setIsPaymentStatusRoute] = useState(
    () => (window.location.pathname || '').replace(/\/+$/, '') === '/payment-status'
  );
  const [loginOpen, setLoginOpen] = useState(false);
  const [cmsOpen, setCmsOpen] = useState(false);
  const [activeCertModal, setActiveCertModal] = useState(null);
  const [activeOfferModal, setActiveOfferModal] = useState(null);
  const [activeIdCardModal, setActiveIdCardModal] = useState(null);
  const [activeExpModal, setActiveExpModal] = useState(null);
  const [activeInvoiceModal, setActiveInvoiceModal] = useState(null);
  const [activePayslipModal, setActivePayslipModal] = useState(null);
  const [offerLetters, setOfferLetters] = useState([]);
  const [checkoutProgram, setCheckoutProgram] = useState(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [enrollments, setEnrollments] = useState([]);
  const [selectedInterest, setSelectedInterest] = useState('Free Consultation');
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const updateEnrollmentsState = useCallback((nextList) => {
    setEnrollments(nextList);
  }, []);

  const fetchBootstrap = useCallback(async () => {
    try {
      const data = await apiRequest('/api/bootstrap');
      if (data.settings) setSettings(data.settings);
      if (data.upiId) setUpiId(data.upiId);
      if (typeof data.cashfreeEnabled === 'boolean') setCashfreeEnabled(data.cashfreeEnabled);
      setServices(data.services || []);
      setPrograms(data.programs || []);
      setCareers(data.careers || []);
      setAnnouncements(data.announcements || []);
      setApiError('');
    } catch (err) {
      setApiError(err.message || 'Unable to connect to Express API.');
    }
  }, []);

  const navigateToSection = useCallback((hash) => {
    const cleanHash = hash.startsWith('#') ? hash : `#${hash}`;
    const targetId = cleanHash.slice(1);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.location.hash !== cleanHash) {
        window.history.replaceState(null, '', cleanHash);
      }
    }
  }, []);

  useEffect(() => {
    const isAdminRoute = () => {
      const path = (window.location.pathname || '').replace(/\/+$/, '');
      return path === '/admin' || window.location.hash === '#/admin';
    };

    const syncAdminRoute = () => {
      const path = (window.location.pathname || '').replace(/\/+$/, '');
      setIsPaymentStatusRoute(path === '/payment-status');
      const onAdmin = isAdminRoute();
      if (getToken()) {
        apiRequest('/api/auth/me')
          .then(() => {
            setIsAdmin(true);
            if (onAdmin) setCmsOpen(true);
          })
          .catch(() => {
            setToken('');
            setIsAdmin(false);
            if (onAdmin) setLoginOpen(true);
          });
      } else if (onAdmin) {
        setLoginOpen(true);
      }
    };

    fetchBootstrap().then(() => {
      const hash = window.location.hash || '';
      const offerMatch = hash.match(/^#offer=(.+)$/i);
      if (offerMatch && offerMatch[1]) {
        const offerId = decodeURIComponent(offerMatch[1]).trim().toUpperCase();
        apiRequest(`/api/offer-letters/verify/${encodeURIComponent(offerId)}`)
          .then((res) => {
            if (res.offerLetter) setActiveOfferModal(res.offerLetter);
          })
          .catch(() => showToast(`Offer letter ${offerId} could not be loaded.`));
        return;
      }
      const empMatch = hash.match(/^#emp=(.+)$/i);
      if (empMatch && empMatch[1]) {
        const empId = decodeURIComponent(empMatch[1]).trim().toUpperCase();
        apiRequest(`/api/id-cards/verify/${encodeURIComponent(empId)}`)
          .then((res) => {
            if (res.idCard) setActiveIdCardModal(res.idCard);
          })
          .catch(() => showToast(`Employee ID ${empId} could not be verified.`));
        return;
      }
      const expMatch = hash.match(/^#exp=(.+)$/i);
      if (expMatch && expMatch[1]) {
        const expId = decodeURIComponent(expMatch[1]).trim().toUpperCase();
        apiRequest(`/api/experience-letters/verify/${encodeURIComponent(expId)}`)
          .then((res) => {
            if (res.experienceLetter) setActiveExpModal(res.experienceLetter);
          })
          .catch(() => showToast(`Experience letter ${expId} could not be verified.`));
        return;
      }
      const cfMatch = hash.match(/^#cf_order_id=(.+)$/i);
      if (cfMatch && cfMatch[1]) {
        const cfOrderId = decodeURIComponent(cfMatch[1]).trim();
        let pending = {};
        try {
          pending = JSON.parse(sessionStorage.getItem('gzi_cf_pending') || '{}');
        } catch {
          pending = {};
        }
        apiRequest('/api/payments/cashfree/verify', {
          method: 'POST',
          body: JSON.stringify({
            orderId: cfOrderId,
            programId: pending.programId,
            studentName: pending.studentName,
            studentEmail: pending.studentEmail,
            studentPhone: pending.studentPhone
          })
        })
          .then((res) => {
            try {
              sessionStorage.removeItem('gzi_cf_pending');
            } catch {
              // ignore
            }
            window.history.replaceState(null, '', '/');
            if (res.enrollment) {
              setEnrollments((prev) => [res.enrollment, ...prev.filter((e) => e._id !== res.enrollment._id)]);
              setActiveInvoiceModal(res.enrollment);
              showToast(`Cashfree payment verified! Course unlocked & Invoice ${res.enrollment.invoiceNumber} ready.`);
            }
          })
          .catch((err) => showToast(err.message || 'Could not verify Cashfree return order.'));
        return;
      }
      if (hash && !hash.startsWith('#verify=') && hash !== '#/admin') {
        setTimeout(() => {
          const el = document.getElementById(hash.slice(1));
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 180);
      }
    });

    syncAdminRoute();
    window.addEventListener('popstate', syncAdminRoute);
    return () => window.removeEventListener('popstate', syncAdminRoute);
  }, [fetchBootstrap]);

  const handleBookConsultation = (interestTitle) => {
    setSelectedInterest(interestTitle);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const clearAdminUrlIfNeeded = () => {
    const path = (window.location.pathname || '').replace(/\/+$/, '');
    if (path === '/admin' || window.location.hash === '#/admin') {
      window.history.replaceState(null, '', '/');
    }
  };

  const handleOpenAdmin = () => {
    if (isAdmin) {
      setCmsOpen(true);
    }
  };

  const handleLogout = () => {
    setToken('');
    setIsAdmin(false);
    setCmsOpen(false);
    clearAdminUrlIfNeeded();
    showToast('Logged out of Admin Studio');
  };

  const handleProgramUnlocked = (newEnrollment) => {
    if (newEnrollment && newEnrollment._id) {
      setEnrollments((prev) => [newEnrollment, ...prev.filter((e) => e._id !== newEnrollment._id)]);
    }
    setCheckoutProgram(null);
    setPortalOpen(true);
  };

  const handleClearStudentSession = () => {
    updateEnrollmentsState([]);
    setOfferLetters([]);
    showToast('Portal locked — enter Email & Enrollment ID to access a course.');
  };

  const unlockedProgramIds = enrollments.filter((e) => e.unlocked).map((e) => String(e.programId));
  const pendingProgramIds = enrollments.filter((e) => !e.unlocked).map((e) => String(e.programId));

  return (
    <div className="relative min-h-screen bg-obsidian text-slate-200">
      <StarfieldCanvas />

      <div className="aurora-orb w-[520px] h-[520px] -top-40 -left-40 bg-electricBlue/15 no-print" />
      <div className="aurora-orb aurora-orb-alt w-[460px] h-[460px] top-1/3 -right-40 bg-cyanAurora/10 no-print" />

      {isPaymentStatusRoute ? (
        <PaymentStatusReceipt
          settings={settings}
          onBackHome={() => {
            window.history.pushState(null, '', '/');
            setIsPaymentStatusRoute(false);
          }}
          onOpenPortal={() => {
            window.history.pushState(null, '', '/');
            setIsPaymentStatusRoute(false);
            setPortalOpen(true);
          }}
          onEnrollmentUnlocked={(enr) => {
            if (enr && enr._id) {
              setEnrollments((prev) => [enr, ...prev.filter((e) => e._id !== enr._id)]);
            }
          }}
        />
      ) : (
        <>
          <Navbar
        settings={settings}
        isAdmin={isAdmin}
        unlockedCount={enrollments.length}
        onOpenPortal={() => setPortalOpen(true)}
        onOpenAdmin={handleOpenAdmin}
        onLogout={handleLogout}
        onNavigateSection={navigateToSection}
      />

      {apiError && (
        <div className="relative z-30 max-w-4xl mx-auto mt-4 px-4 no-print">
          <div className="rounded-xl bg-amber-950/70 border border-amber-400/60 px-4 py-3 text-xs sm:text-sm text-amber-200 flex items-center justify-between gap-3">
            <span>Backend connection notice: {apiError}. Ensure the Express server (`npm run dev`) is running.</span>
            <button onClick={fetchBootstrap} className="px-3 py-1 rounded bg-amber-400 text-obsidian font-bold shrink-0">
              Retry
            </button>
          </div>
        </div>
      )}

      <main className="relative z-10 no-print">
        <Hero
          settings={settings}
          onBookConsultation={handleBookConsultation}
          onNavigateSection={navigateToSection}
        />
        <div className="luxury-divider max-w-6xl mx-auto" />
        <FloatSection>
          <CreationEngine />
        </FloatSection>
        <div className="luxury-divider max-w-6xl mx-auto" />
        <FloatSection>
          <ServicesSection services={services} onConsult={handleBookConsultation} />
        </FloatSection>
        <div className="luxury-divider max-w-6xl mx-auto" />
        <FloatSection>
          <ProgramsSection
            programs={programs}
            unlockedProgramIds={unlockedProgramIds}
            pendingProgramIds={pendingProgramIds}
            onPayAndUnlock={setCheckoutProgram}
            onApplyProgram={handleBookConsultation}
            onJoinWaitlist={handleBookConsultation}
            onOpenPortal={() => setPortalOpen(true)}
          />
        </FloatSection>
        <div className="luxury-divider max-w-6xl mx-auto" />
        <FloatSection>
          <VerifyCertSection onViewCertificate={setActiveCertModal} />
        </FloatSection>
        <div className="luxury-divider max-w-6xl mx-auto" />
        <FloatSection>
          <CareersAndContactSection
            careers={careers}
            services={services}
            programs={programs}
            settings={settings}
            selectedInterest={selectedInterest}
            onSelectInterest={setSelectedInterest}
            onToast={showToast}
          />
        </FloatSection>
      </main>

      <footer className="relative z-10 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-12 pt-4 no-print">
        <FloatSection className="max-w-7xl mx-auto holo-card-static rounded-3xl border border-cyanAurora/20 px-6 sm:px-10 py-10 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <GzLogo className="w-9 h-9" />
                <div>
                  <h3 className="text-lg font-bold silver-foil-text">GenZ Ideology</h3>
                  <p className="text-xs text-cyanAurora">From Conversation to Creation</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-silverDim leading-relaxed">
                From Ideas to Innovation. Engineering student projects, modern custom websites, IEEE documentation, and verified career credentials.
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <h4 className="text-xs uppercase tracking-[0.22em] text-cyanAurora font-bold mb-3">Official Channels</h4>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <PhoneIcon className="w-4 h-4 text-cyanAurora shrink-0" />
                <a
                  href={`https://wa.me/${settings.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Phone / WhatsApp"
                  title="Phone / WhatsApp"
                  className="text-white hover:text-cyanAurora transition"
                >
                  {settings.phoneDisplay || '+91 9043577343'}
                </a>
                <span className="text-silverDim">/</span>
                <a
                  href={`tel:${(settings.secondaryPhoneDisplay || '+91 9965746619').replace(/\s+/g, '')}`}
                  aria-label="Secondary Phone"
                  title="Call Alternate Number"
                  className="text-white hover:text-cyanAurora transition"
                >
                  {settings.secondaryPhoneDisplay || '+91 9965746619'}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${settings.email}`}
                  aria-label="Email"
                  title="Email"
                  className="inline-flex items-center gap-2 text-white hover:text-cyanAurora transition"
                >
                  <EmailIcon className="w-4 h-4 text-cyanAurora shrink-0" />
                  <span>{settings.email}</span>
                </a>
              </p>
              <div className="flex items-center gap-4 pt-1">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="inline-flex items-center gap-1.5 text-white hover:text-cyanAurora transition"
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
                  className="inline-flex items-center gap-1.5 text-white hover:text-cyanAurora transition"
                >
                  <LinkedInIcon className="w-4 h-4 text-cyanAurora" />
                  <span>/genz-ideology</span>
                </a>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <h4 className="text-xs uppercase tracking-[0.22em] text-cyanAurora font-bold">Community &amp; Portal</h4>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={settings.communityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider btn-silver-outline"
                >
                  WhatsApp Community
                </a>
                <button
                  onClick={() => setPortalOpen(true)}
                  className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/10 transition"
                >
                  ERP Portal
                </button>
                <button
                  onClick={() => {
                    window.history.pushState(null, '', '/payment-status');
                    setIsPaymentStatusRoute(true);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border border-white/20 text-silverLight hover:text-cyanAurora hover:border-cyanAurora/40 transition"
                >
                  Payment Receipt
                </button>
              </div>
              <p className="text-xs text-silverDim pt-2">&copy; 2026 GenZ Ideology. All Rights Reserved.</p>
            </div>
          </div>
        </FloatSection>
      </footer>
        </>
      )}

      <PaymentCheckoutModal
        program={checkoutProgram}
        upiId={upiId}
        cashfreeEnabled={cashfreeEnabled}
        onClose={() => setCheckoutProgram(null)}
        onUnlocked={handleProgramUnlocked}
        onOpenInvoice={setActiveInvoiceModal}
        onToast={showToast}
      />

      <StudentPortalModal
        isOpen={portalOpen}
        onClose={() => setPortalOpen(false)}
        enrollments={enrollments}
        offerLetters={offerLetters}
        announcements={announcements}
        onUpdateEnrollments={updateEnrollmentsState}
        onUpdateOfferLetters={setOfferLetters}
        onClearSession={handleClearStudentSession}
        onOpenCertificate={(cert) => {
          setPortalOpen(false);
          setActiveCertModal(cert);
        }}
        onOpenOfferLetter={(ofr) => {
          setPortalOpen(false);
          setActiveOfferModal(ofr);
        }}
        onOpenInvoice={(enr) => {
          setPortalOpen(false);
          setActiveInvoiceModal(enr);
        }}
        onOpenIdCard={(card) => {
          setPortalOpen(false);
          setActiveIdCardModal(card);
        }}
        onOpenExperience={(exp) => {
          setPortalOpen(false);
          setActiveExpModal(exp);
        }}
        onOpenPayslip={(ps) => {
          setPortalOpen(false);
          setActivePayslipModal(ps);
        }}
        onToast={showToast}
      />

      <AdminLoginModal
        isOpen={loginOpen}
        onClose={() => {
          setLoginOpen(false);
          clearAdminUrlIfNeeded();
        }}
        onSuccess={() => {
          setLoginOpen(false);
          setIsAdmin(true);
          setCmsOpen(true);
          showToast('Welcome to GenZ Ideology CMS Studio');
        }}
      />

      <AdminCmsModal
        isOpen={cmsOpen}
        onClose={() => setCmsOpen(false)}
        onLogout={handleLogout}
        settings={settings}
        services={services}
        programs={programs}
        careers={careers}
        onRefreshPublic={fetchBootstrap}
        onViewCertificate={setActiveCertModal}
        onViewOfferLetter={setActiveOfferModal}
        onViewIdCard={setActiveIdCardModal}
        onViewExperience={setActiveExpModal}
        onViewInvoice={setActiveInvoiceModal}
        onViewPayslip={setActivePayslipModal}
        onToast={showToast}
      />

      <CertificateModal
        certificate={activeCertModal}
        settings={settings}
        onClose={() => setActiveCertModal(null)}
        onToast={showToast}
      />

      <OfferLetterModal
        offer={activeOfferModal}
        settings={settings}
        onClose={() => setActiveOfferModal(null)}
        onToast={showToast}
      />

      <IdCardModal
        idCard={activeIdCardModal}
        settings={settings}
        onClose={() => setActiveIdCardModal(null)}
        onToast={showToast}
      />

      <ExperienceLetterModal
        experience={activeExpModal}
        settings={settings}
        onClose={() => setActiveExpModal(null)}
        onToast={showToast}
      />

      <InvoiceModal
        enrollment={activeInvoiceModal}
        settings={settings}
        onClose={() => setActiveInvoiceModal(null)}
        onToast={showToast}
      />

      <PayslipModal
        payslip={activePayslipModal}
        settings={settings}
        onClose={() => setActivePayslipModal(null)}
        onToast={showToast}
      />

      {/* Floating Quick Concierge Dock */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex items-center gap-2 p-1.5 rounded-full floating-dock no-print">
        <a
          href={`https://wa.me/${settings.whatsappDigits}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat on WhatsApp"
          className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/35 transition inline-flex items-center gap-1.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={() => setPortalOpen(true)}
          className="px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider btn-aurora"
        >
          ERP Portal
        </button>
        <button
          type="button"
          onClick={() => navigateToSection('#hero')}
          aria-label="Scroll to top"
          title="Back to top"
          className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] text-silverLight hover:text-cyanAurora hover:border-cyanAurora/50 transition flex items-center justify-center text-sm font-bold"
        >
          &uarr;
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-[60] px-5 py-3 rounded-xl bg-slateDark border border-cyanAurora/60 text-white text-sm font-semibold shadow-cyan-strong no-print">
          {toast}
        </div>
      )}
    </div>
  );
}
