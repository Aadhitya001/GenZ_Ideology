import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import { downloadCertificatePNG, getVerifyUrl } from '../utils/certificateCanvas';
import QrCodeBox from './QrCodeBox';

const DEFAULT_CERT_NOTE =
  'For exemplary dedication, architectural rigor, and successful delivery of verified engineering milestones under GenZ Ideology.';

export default function AdminCmsModal({
  isOpen,
  onClose,
  onLogout,
  settings,
  services,
  programs,
  careers,
  onRefreshPublic,
  onViewCertificate,
  onToast
}) {
  const [activeTab, setActiveTab] = useState('certificates');
  const [certificates, setCertificates] = useState([]);
  const [nextCertId, setNextCertId] = useState(`GZI-${new Date().getFullYear()}-1002`);
  const [inquiries, setInquiries] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  // Certificate Draft Form
  const [certForm, setCertForm] = useState({
    studentName: '',
    category: 'Internship',
    domain: '',
    duration: '',
    issueDate: new Date().toISOString().split('T')[0],
    grade: 'A+ (Distinction)',
    note: DEFAULT_CERT_NOTE
  });

  // Program Forms
  const [internForm, setInternForm] = useState({
    title: '',
    duration: '',
    mode: '',
    fee: '1499',
    stack: '',
    modules: '',
    status: 'Applications Open',
    description: ''
  });
  const [courseForm, setCourseForm] = useState({
    title: '',
    duration: '',
    mode: '',
    fee: '999',
    stack: '',
    modules: '',
    status: 'Applications Open',
    description: ''
  });

  // Service Form
  const [serviceForm, setServiceForm] = useState({
    title: '',
    tag: '',
    highlights: '',
    description: ''
  });

  // Career Form
  const [careerForm, setCareerForm] = useState({
    title: '',
    type: '',
    compensation: '',
    description: ''
  });

  // Settings Form
  const [settingsForm, setSettingsForm] = useState({
    phoneDisplay: '',
    whatsappDigits: '',
    email: '',
    instagramHandle: '',
    instagramUrl: '',
    linkedinUrl: '',
    communityUrl: '',
    adminUser: 'admin',
    adminPass: ''
  });

  const loadAdminResources = async () => {
    setLoadingAdminData(true);
    try {
      const [certRes, inqRes, setRes, enrRes] = await Promise.all([
        apiRequest('/api/admin/certificates'),
        apiRequest('/api/admin/inquiries'),
        apiRequest('/api/admin/settings'),
        apiRequest('/api/admin/enrollments')
      ]);
      setCertificates(certRes.certificates || []);
      if (certRes.nextCertId) setNextCertId(certRes.nextCertId);
      setInquiries(inqRes.inquiries || []);
      setEnrollments(enrRes.enrollments || []);
      if (setRes.settings) {
        setSettingsForm({
          ...setRes.settings,
          adminPass: ''
        });
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onLogout();
      } else {
        onToast(err.message || 'Failed to load CMS data.');
      }
    } finally {
      setLoadingAdminData(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAdminResources();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // -------- Handlers --------
  const handleIssueCert = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/certificates', {
        method: 'POST',
        body: JSON.stringify(certForm)
      });
      setCertificates((prev) => [res.certificate, ...prev]);
      if (res.nextCertId) setNextCertId(res.nextCertId);
      setCertForm({
        studentName: '',
        category: 'Internship',
        domain: '',
        duration: '',
        issueDate: new Date().toISOString().split('T')[0],
        grade: 'A+ (Distinction)',
        note: DEFAULT_CERT_NOTE
      });
      onToast(`Certificate ${res.certificate.certId} issued & saved to MongoDB!`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleCertStatus = async (cert) => {
    try {
      const res = await apiRequest(`/api/admin/certificates/${cert._id}/status`, { method: 'PATCH' });
      setCertificates((prev) => prev.map((c) => (c._id === cert._id ? res.certificate : c)));
      onToast(`${res.certificate.certId} marked as ${res.certificate.status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteCert = async (cert) => {
    try {
      const res = await apiRequest(`/api/admin/certificates/${cert._id}`, { method: 'DELETE' });
      setCertificates((prev) => prev.filter((c) => c._id !== cert._id));
      if (res.nextCertId) setNextCertId(res.nextCertId);
      onToast(`Certificate ${cert.certId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCopyUrl = async (certId) => {
    const url = getVerifyUrl(certId);
    try {
      await navigator.clipboard.writeText(url);
      onToast('Verify URL copied!');
    } catch {
      onToast(url);
    }
  };

  const handleAddProgram = async (e, type) => {
    e.preventDefault();
    const form = type === 'internship' ? internForm : courseForm;
    try {
      await apiRequest('/api/admin/programs', {
        method: 'POST',
        body: JSON.stringify({ ...form, type })
      });
      if (type === 'internship') {
        setInternForm({ title: '', duration: '', mode: '', fee: '1499', stack: '', modules: '', status: 'Applications Open', description: '' });
      } else {
        setCourseForm({ title: '', duration: '', mode: '', fee: '999', stack: '', modules: '', status: 'Applications Open', description: '' });
      }
      await onRefreshPublic();
      onToast(`${type === 'internship' ? 'Internship' : 'Course'} published!`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCompleteEnrollmentAdmin = async (enrId) => {
    try {
      const res = await apiRequest(`/api/admin/enrollments/${enrId}/complete`, { method: 'POST' });
      setEnrollments((prev) => prev.map((e) => (e._id === enrId ? res.enrollment : e)));
      if (res.certificate) {
        setCertificates((prev) => [res.certificate, ...prev.filter((c) => c.certId !== res.certificate.certId)]);
      }
      onToast(`Enrollment completed & Certificate ${res.certificate?.certId} issued!`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleProgram = async (progId) => {
    try {
      const res = await apiRequest(`/api/admin/programs/${progId}/toggle`, { method: 'PATCH' });
      await onRefreshPublic();
      onToast(`Status updated to ${res.program.status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteProgram = async (progId) => {
    try {
      await apiRequest(`/api/admin/programs/${progId}`, { method: 'DELETE' });
      await onRefreshPublic();
      onToast('Program deleted');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/services', {
        method: 'POST',
        body: JSON.stringify(serviceForm)
      });
      setServiceForm({ title: '', tag: '', highlights: '', description: '' });
      await onRefreshPublic();
      onToast('Service added!');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteService = async (id) => {
    try {
      await apiRequest(`/api/admin/services/${id}`, { method: 'DELETE' });
      await onRefreshPublic();
      onToast('Service deleted');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleAddCareer = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/careers', {
        method: 'POST',
        body: JSON.stringify(careerForm)
      });
      setCareerForm({ title: '', type: '', compensation: '', description: '' });
      await onRefreshPublic();
      onToast('Career role published!');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteCareer = async (id) => {
    try {
      await apiRequest(`/api/admin/careers/${id}`, { method: 'DELETE' });
      await onRefreshPublic();
      onToast('Career role deleted');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleClearInquiries = async () => {
    try {
      await apiRequest('/api/admin/inquiries', { method: 'DELETE' });
      setInquiries([]);
      onToast('Inquiry inbox cleared');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsForm)
      });
      setSettingsForm((prev) => ({ ...prev, adminPass: '' }));
      await onRefreshPublic();
      onToast('Contact links & Admin settings updated in MongoDB!');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleFactoryReset = async () => {
    if (!window.confirm('Reset all MongoDB records (services, courses, internships, careers, certificates, inquiries, settings) to factory defaults?')) {
      return;
    }
    try {
      await apiRequest('/api/admin/reset', { method: 'POST' });
      await onRefreshPublic();
      await loadAdminResources();
      onToast('Factory defaults restored!');
    } catch (err) {
      onToast(err.message);
    }
  };

  const internships = programs.filter((p) => p.type === 'internship');
  const courses = programs.filter((p) => p.type === 'course');

  const tabs = [
    { id: 'certificates', label: 'Issue Certificates' },
    { id: 'internships', label: 'Internships' },
    { id: 'courses', label: 'Courses' },
    { id: 'services', label: 'Services' },
    { id: 'careers', label: 'Careers' },
    { id: 'inquiries', label: `Student Inquiries (${inquiries.length})` },
    { id: 'enrollments', label: `Paid Enrollments (${enrollments.length})` },
    { id: 'settings', label: 'Contact & Password' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-md no-print">
      <div className="holo-card-static w-full max-w-6xl max-h-[94vh] rounded-3xl border border-cyanAurora/50 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-700/70 bg-abyss/95 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-cyanAurora shadow-cyan-glow" />
            <div>
              <h3 className="text-xl sm:text-2xl font-bold silver-foil-text">GenZ Ideology &mdash; MERN CMS Studio</h3>
              <p className="text-xs text-silverDim">Live MongoDB Persistence &amp; Certificate Issuance Engine</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={onLogout}
              className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-600/90 hover:bg-red-500 text-white border border-red-400/50 transition"
            >
              Logout
            </button>
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider btn-silver-outline">
              Close
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 sm:px-7 py-3 border-b border-slate-800 bg-obsidian/90 flex flex-wrap gap-2 shrink-0 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                activeTab === tab.id
                  ? 'btn-aurora border border-cyanAurora'
                  : 'bg-slateDark text-silverMid border border-slate-700/70 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-6">
          {loadingAdminData && <div className="text-xs text-cyanAurora">Syncing with MongoDB...</div>}

          {/* TAB: CERTIFICATES */}
          {activeTab === 'certificates' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleIssueCert} className="lg:col-span-7 holo-card-static rounded-2xl p-5 border border-slate-700/70 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-lg font-bold text-white">Issue New Official Certificate</h4>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyanAurora/15 border border-cyanAurora/50 text-cyanAurora">
                      Next ID: {nextCertId}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Student Full Name *</label>
                      <input
                        type="text"
                        required
                        value={certForm.studentName}
                        onChange={(e) => setCertForm((p) => ({ ...p, studentName: e.target.value }))}
                        placeholder="e.g., Priya Nair"
                        className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Certificate Category *</label>
                      <select
                        value={certForm.category}
                        onChange={(e) => setCertForm((p) => ({ ...p, category: e.target.value }))}
                        className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                      >
                        <option value="Internship">Internship</option>
                        <option value="Course">Course</option>
                        <option value="Project">Project</option>
                        <option value="Workshop">Workshop</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Domain / Track *</label>
                      <input
                        type="text"
                        required
                        value={certForm.domain}
                        onChange={(e) => setCertForm((p) => ({ ...p, domain: e.target.value }))}
                        placeholder="e.g., Full-Stack AI & Cloud Systems"
                        className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Duration *</label>
                      <input
                        type="text"
                        required
                        value={certForm.duration}
                        onChange={(e) => setCertForm((p) => ({ ...p, duration: e.target.value }))}
                        placeholder="e.g., 8 Weeks (Jun - Aug 2026)"
                        className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Date of Issue *</label>
                      <input
                        type="date"
                        required
                        value={certForm.issueDate}
                        onChange={(e) => setCertForm((p) => ({ ...p, issueDate: e.target.value }))}
                        className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Performance Grade *</label>
                      <input
                        type="text"
                        required
                        value={certForm.grade}
                        onChange={(e) => setCertForm((p) => ({ ...p, grade: e.target.value }))}
                        className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Citation Note *</label>
                    <textarea
                      rows="2"
                      required
                      value={certForm.note}
                      onChange={(e) => setCertForm((p) => ({ ...p, note: e.target.value }))}
                      className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                    />
                  </div>

                  <button type="submit" className="w-full py-3 rounded-xl text-sm font-bold uppercase tracking-wider btn-aurora">
                    Issue Certificate &amp; Generate Scannable QR
                  </button>
                </form>

                {/* Live Draft Preview */}
                <div className="lg:col-span-5 holo-card-static rounded-2xl p-5 border border-cyanAurora/35 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm uppercase tracking-widest text-cyanAurora font-bold">Live Draft &amp; QR Preview</h4>
                    <span className="text-xs text-silverDim">Auto-assigned GZI ID</span>
                  </div>
                  <div className="bg-gradient-to-br from-[#030616] via-[#07112b] to-[#030616] text-slate-100 rounded-xl p-4 border-2 border-cyanAurora/60 shadow-[0_0_25px_rgba(56,232,255,0.2)]">
                    <div className="flex items-center justify-between border-b border-cyanAurora/25 pb-2.5 mb-3">
                      <div className="flex items-center gap-2.5">
                        <img src="/logo-genz.jpg" alt="GZ" className="w-8 h-8 object-contain mix-blend-screen" />
                        <div>
                          <div className="text-xs font-bold tracking-wider uppercase silver-foil-text">GenZ Ideology</div>
                          <div className="text-[10px] text-cyanAurora">Official Credential Draft</div>
                        </div>
                      </div>
                      <div className="text-[11px] font-bold text-white">{nextCertId}</div>
                    </div>
                    <div className="text-center py-2 space-y-1">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-cyanAurora font-bold">
                        Certificate of {certForm.category}
                      </div>
                      <div className="text-xl font-bold silver-foil-text">{certForm.studentName || 'Student Full Name'}</div>
                      <div className="text-xs text-slate-300">
                        Track: <span className="font-bold text-cyanAurora">{certForm.domain || 'Domain / Track'}</span>
                      </div>
                      <div className="text-[11px] text-silverDim">
                        {certForm.duration || 'Duration'} &bull; Grade: <span className="font-bold text-white">{certForm.grade || 'A+'}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 mt-2 border-t border-cyanAurora/25">
                      <div className="text-[10px] text-silverDim max-w-[170px] truncate">Verify: #verify={nextCertId}</div>
                      <div className="p-1 bg-white border border-cyanAurora rounded">
                        <QrCodeBox value={getVerifyUrl(nextCertId)} size={72} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-lg font-bold text-white">Issued Certificates Registry</h4>
                {!certificates.length ? (
                  <div className="text-sm text-silverDim p-4 rounded-xl bg-slateDark/60 border border-slate-800">No certificates issued yet.</div>
                ) : (
                  certificates.map((c) => {
                    const isActive = c.status === 'Active';
                    return (
                      <div
                        key={c._id}
                        className="holo-card-static rounded-2xl p-4 border border-slate-700/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-cyanAurora text-sm">{c.certId}</span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                isActive
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-red-950 text-red-300 border border-red-500/40'
                              }`}
                            >
                              {c.status}
                            </span>
                            <span className="text-xs text-silverDim">&bull; {c.category}</span>
                          </div>
                          <div className="text-base font-bold text-white">
                            {c.studentName} &mdash; <span className="text-silverMid font-normal">{c.domain}</span>
                          </div>
                          <div className="text-xs text-silverDim">
                            Issued: {c.issueDate} &bull; Duration: {c.duration} &bull; Grade: {c.grade}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => onViewCertificate(c)} className="px-3 py-1.5 rounded-lg text-xs font-bold btn-silver-outline">
                            View
                          </button>
                          <button
                            onClick={async () => {
                              onToast('Rendering 1600×1100 High-Res PNG...');
                              await downloadCertificatePNG(c, settings);
                              onToast('PNG downloaded!');
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold btn-aurora"
                          >
                            Download PNG
                          </button>
                          <button
                            onClick={() => {
                              onViewCertificate(c);
                              setTimeout(() => window.print(), 250);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-600 text-silverMid hover:text-white"
                          >
                            Print / PDF
                          </button>
                          <button
                            onClick={() => handleCopyUrl(c.certId)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15"
                          >
                            Copy URL
                          </button>
                          <button
                            onClick={() => handleToggleCertStatus(c)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                              isActive
                                ? 'border-amber-500/50 text-amber-300 hover:bg-amber-950/60'
                                : 'border-emerald-500/50 text-emerald-300 hover:bg-emerald-950/60'
                            }`}
                          >
                            {isActive ? 'Revoke' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDeleteCert(c)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-900/60 border border-red-500/50 text-red-200 hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB: INTERNSHIPS */}
          {activeTab === 'internships' && (
            <div className="space-y-6">
              <form onSubmit={(e) => handleAddProgram(e, 'internship')} className="holo-card-static rounded-2xl p-5 border border-slate-700/70 space-y-4">
                <h4 className="text-lg font-bold text-white">Add New Internship Track</h4>
                <div className="grid sm:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    required
                    value={internForm.title}
                    onChange={(e) => setInternForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Internship Title"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={internForm.duration}
                    onChange={(e) => setInternForm((p) => ({ ...p, duration: e.target.value }))}
                    placeholder="Duration (e.g., 6 Weeks)"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={internForm.mode}
                    onChange={(e) => setInternForm((p) => ({ ...p, mode: e.target.value }))}
                    placeholder="Mode / Level"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    required
                    value={internForm.stack}
                    onChange={(e) => setInternForm((p) => ({ ...p, stack: e.target.value }))}
                    placeholder="Tech Stack (comma-separated)"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    min="1"
                    required
                    value={internForm.fee}
                    onChange={(e) => setInternForm((p) => ({ ...p, fee: e.target.value }))}
                    placeholder="Fee INR (e.g. 1499)"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <select
                    value={internForm.status}
                    onChange={(e) => setInternForm((p) => ({ ...p, status: e.target.value }))}
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  >
                    <option value="Applications Open">Applications Open</option>
                    <option value="Batch Full">Batch Full</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={internForm.modules}
                  onChange={(e) => setInternForm((p) => ({ ...p, modules: e.target.value }))}
                  placeholder="Modules (comma-separated, optional)"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
                <textarea
                  rows="2"
                  required
                  value={internForm.description}
                  onChange={(e) => setInternForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Brief syllabus and outcome description..."
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
                <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
                  Publish Internship
                </button>
              </form>

              <div className="space-y-3">
                {internships.map((p) => (
                  <div
                    key={p._id}
                    className="holo-card-static rounded-2xl p-4 border border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-white">{p.title}</div>
                      <div className="text-xs text-silverDim">
                        {p.duration} &bull; {p.mode} &bull;{' '}
                        <span className={p.status === 'Applications Open' ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleProgram(p._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15"
                      >
                        Toggle Open/Full
                      </button>
                      <button
                        onClick={() => handleDeleteProgram(p._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-900/60 border border-red-500/50 text-red-200 hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: COURSES */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <form onSubmit={(e) => handleAddProgram(e, 'course')} className="holo-card-static rounded-2xl p-5 border border-slate-700/70 space-y-4">
                <h4 className="text-lg font-bold text-white">Add New Skill-Up Course</h4>
                <div className="grid sm:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    required
                    value={courseForm.title}
                    onChange={(e) => setCourseForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Course Title"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm((p) => ({ ...p, duration: e.target.value }))}
                    placeholder="Duration (e.g., 4 Weeks Live)"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={courseForm.mode}
                    onChange={(e) => setCourseForm((p) => ({ ...p, mode: e.target.value }))}
                    placeholder="Mode / Level"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    required
                    value={courseForm.stack}
                    onChange={(e) => setCourseForm((p) => ({ ...p, stack: e.target.value }))}
                    placeholder="Tools (comma-separated)"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    min="1"
                    required
                    value={courseForm.fee}
                    onChange={(e) => setCourseForm((p) => ({ ...p, fee: e.target.value }))}
                    placeholder="Fee INR (e.g. 999)"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <select
                    value={courseForm.status}
                    onChange={(e) => setCourseForm((p) => ({ ...p, status: e.target.value }))}
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  >
                    <option value="Applications Open">Applications Open</option>
                    <option value="Batch Full">Batch Full</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={courseForm.modules}
                  onChange={(e) => setCourseForm((p) => ({ ...p, modules: e.target.value }))}
                  placeholder="Modules (comma-separated, optional)"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
                <textarea
                  rows="2"
                  required
                  value={courseForm.description}
                  onChange={(e) => setCourseForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Brief course outcomes..."
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
                <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
                  Publish Course
                </button>
              </form>

              <div className="space-y-3">
                {courses.map((p) => (
                  <div
                    key={p._id}
                    className="holo-card-static rounded-2xl p-4 border border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-white">{p.title}</div>
                      <div className="text-xs text-silverDim">
                        {p.duration} &bull; {p.mode} &bull;{' '}
                        <span className={p.status === 'Applications Open' ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleProgram(p._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyanAurora/40 text-cyanAurora hover:bg-cyanAurora/15"
                      >
                        Toggle Open/Full
                      </button>
                      <button
                        onClick={() => handleDeleteProgram(p._id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-900/60 border border-red-500/50 text-red-200 hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SERVICES */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <form onSubmit={handleAddService} className="holo-card-static rounded-2xl p-5 border border-slate-700/70 space-y-4">
                <h4 className="text-lg font-bold text-white">Add New Service / Solution</h4>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    value={serviceForm.title}
                    onChange={(e) => setServiceForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Service Title"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={serviceForm.tag}
                    onChange={(e) => setServiceForm((p) => ({ ...p, tag: e.target.value }))}
                    placeholder="Category Badge"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={serviceForm.highlights}
                  onChange={(e) => setServiceForm((p) => ({ ...p, highlights: e.target.value }))}
                  placeholder="Highlights (comma-separated)"
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
                <textarea
                  rows="2"
                  required
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Detailed service description..."
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
                <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
                  Add Service
                </button>
              </form>

              <div className="space-y-3">
                {services.map((s) => (
                  <div
                    key={s._id}
                    className="holo-card-static rounded-2xl p-4 border border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-cyanAurora uppercase font-bold">{s.tag}</div>
                      <div className="font-bold text-white">{s.title}</div>
                    </div>
                    <button
                      onClick={() => handleDeleteService(s._id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-900/60 border border-red-500/50 text-red-200 hover:bg-red-700 self-start sm:self-center"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CAREERS */}
          {activeTab === 'careers' && (
            <div className="space-y-6">
              <form onSubmit={handleAddCareer} className="holo-card-static rounded-2xl p-5 border border-slate-700/70 space-y-4">
                <h4 className="text-lg font-bold text-white">Publish Open Career Role</h4>
                <div className="grid sm:grid-cols-3 gap-3.5">
                  <input
                    type="text"
                    required
                    value={careerForm.title}
                    onChange={(e) => setCareerForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Role Title"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={careerForm.type}
                    onChange={(e) => setCareerForm((p) => ({ ...p, type: e.target.value }))}
                    placeholder="Type (e.g., Part-Time • Remote)"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={careerForm.compensation}
                    onChange={(e) => setCareerForm((p) => ({ ...p, compensation: e.target.value }))}
                    placeholder="Compensation / Perks"
                    className="luxury-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <textarea
                  rows="2"
                  required
                  value={careerForm.description}
                  onChange={(e) => setCareerForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Responsibilities..."
                  className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                />
                <button type="submit" className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
                  Publish Role
                </button>
              </form>

              <div className="space-y-3">
                {careers.map((c) => (
                  <div
                    key={c._id}
                    className="holo-card-static rounded-2xl p-4 border border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-white">{c.title}</div>
                      <div className="text-xs text-silverDim">
                        {c.type} &bull; {c.compensation}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteCareer(c._id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-900/60 border border-red-500/50 text-red-200 hover:bg-red-700 self-start sm:self-center"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="text-lg font-bold text-white">Submitted Consultation Leads</h4>
                <button
                  onClick={handleClearInquiries}
                  className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-600/80 hover:bg-red-500 text-white transition"
                >
                  Clear Inbox
                </button>
              </div>
              {!inquiries.length ? (
                <div className="text-sm text-silverDim p-5 rounded-xl bg-slateDark/60 border border-slate-800">No consultation inquiries yet.</div>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq._id} className="holo-card-static rounded-2xl p-4 border border-slate-700/70 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-white text-base">{inq.name}</span>
                        <span className="text-xs text-cyanAurora ml-2 font-semibold">{inq.interest}</span>
                      </div>
                      <span className="text-xs text-silverDim">{new Date(inq.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="text-xs text-silverMid">
                      Phone: <span className="text-white">{inq.phone}</span> &bull; Email: <span className="text-white">{inq.email}</span>
                    </div>
                    <p className="text-sm text-silverDim bg-abyss/80 p-3 rounded-xl border border-slate-800">{inq.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: PAID ENROLLMENTS */}
          {activeTab === 'enrollments' && (
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-white">Paid Enrollments &amp; Program Unlocks</h4>
              {!enrollments.length ? (
                <div className="text-sm text-silverDim p-5 rounded-xl bg-slateDark/60 border border-slate-800">
                  No paid enrollments recorded yet.
                </div>
              ) : (
                enrollments.map((enr) => {
                  const total = (enr.modules || []).length || 1;
                  const done = (enr.modules || []).filter((m) => m.completed).length;
                  const pct = Math.round((done / total) * 100);
                  return (
                    <div
                      key={enr._id}
                      className="holo-card-static rounded-2xl p-4 border border-slate-700/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-cyanAurora text-sm">{enr.enrollmentId}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                            Paid &#8377;{enr.amountPaid}
                          </span>
                          <span className="text-xs text-silverDim">&bull; Txn: {enr.transactionId}</span>
                        </div>
                        <div className="text-base font-bold text-white">
                          {enr.studentName} &mdash; <span className="text-silverMid font-normal">{enr.programTitle}</span>
                        </div>
                        <div className="text-xs text-silverDim">
                          {enr.studentEmail} &bull; {enr.studentPhone} &bull; Progress: {pct}%
                          {enr.certificateId ? ` • Cert: ${enr.certificateId}` : ''}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {enr.certificateId ? (
                          <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-cyanAurora/15 border border-cyanAurora/40 text-cyanAurora">
                            Cert Issued: {enr.certificateId}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleCompleteEnrollmentAdmin(enr._id)}
                            className="px-3.5 py-2 rounded-lg text-xs font-bold btn-aurora"
                          >
                            Complete &amp; Auto-Issue Cert
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB: CONTACT & PASSWORD */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="holo-card-static rounded-2xl p-5 border border-slate-700/70 space-y-4">
              <h4 className="text-lg font-bold text-white">Official Contact, Social Links &amp; Admin Credentials</h4>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Display Phone / WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.phoneDisplay}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, phoneDisplay: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">WhatsApp Digits (no +)</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.whatsappDigits}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, whatsappDigits: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Official Email</label>
                  <input
                    type="email"
                    required
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, email: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Instagram Handle</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.instagramHandle}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, instagramHandle: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Instagram URL</label>
                  <input
                    type="url"
                    required
                    value={settingsForm.instagramUrl}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, instagramUrl: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    required
                    value={settingsForm.linkedinUrl}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">WhatsApp Community Invite URL</label>
                  <input
                    type="url"
                    required
                    value={settingsForm.communityUrl}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, communityUrl: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">Admin Username</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.adminUser}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, adminUser: e.target.value }))}
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-silverMid mb-1">New Admin Password (leave blank to keep current)</label>
                  <input
                    type="password"
                    value={settingsForm.adminPass}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, adminPass: e.target.value }))}
                    placeholder="Enter new password..."
                    className="luxury-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button type="submit" className="px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-aurora">
                  Save All Settings
                </button>
                <button
                  type="button"
                  onClick={handleFactoryReset}
                  className="px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-red-900/60 border border-red-500/60 text-red-200 hover:bg-red-700 transition"
                >
                  Reset Factory Defaults
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
