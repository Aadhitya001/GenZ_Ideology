import React, { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import { getVerifyUrl } from '../utils/certificateCanvas';
import { getOfferUrl } from '../utils/offerLetterCanvas';
import { getIdCardUrl } from '../utils/idCardCanvas';
import { getExperienceUrl } from '../utils/experienceLetterCanvas';
import GzLogo from './GzLogo';
import AdminOverviewTab from './admin/AdminOverviewTab';
import AdminCertificatesTab from './admin/AdminCertificatesTab';
import AdminOfferLettersTab from './admin/AdminOfferLettersTab';
import AdminIdCardsTab from './admin/AdminIdCardsTab';
import AdminExperienceLettersTab from './admin/AdminExperienceLettersTab';
import AdminProjectsTab from './admin/AdminProjectsTab';
import AdminAttendanceLeaveTab from './admin/AdminAttendanceLeaveTab';
import AdminPayrollTab from './admin/AdminPayrollTab';
import AdminFinanceTab from './admin/AdminFinanceTab';
import AdminHelpdeskTab from './admin/AdminHelpdeskTab';
import AdminProgramsTab from './admin/AdminProgramsTab';
import { AdminCareersTab, AdminServicesTab } from './admin/AdminServicesCareersTab';
import { AdminEnrollmentsTab, AdminInquiriesTab } from './admin/AdminLeadsTab';
import AdminSettingsTab from './admin/AdminSettingsTab';
import {
  AttendanceIcon,
  CareerIcon,
  CertIcon,
  CourseIcon,
  DatabaseIcon,
  FinanceIcon,
  formatBytes,
  IdCardIcon,
  InboxIcon,
  InternIcon,
  NoticeIcon,
  OverviewIcon,
  ProjectIcon,
  RefreshIcon,
  RevenueIcon,
  ServiceIcon,
  SettingsIcon,
  TicketIcon
} from './admin/AdminUi';

const DEFAULT_CERT_NOTE =
  'For exemplary dedication, architectural rigor, and successful delivery of verified engineering milestones under GenZ Ideology.';

const DEFAULT_OFFER_NOTE =
  'We are pleased to extend this official offer to join GenZ Ideology (MSME Reg: UDYAM-TN-20-0268169). You will collaborate on practical engineering deliverables with mentor reviews and earn a QR-verified credential upon completion.';

const INITIAL_OFFER_FORM = () => {
  const today = new Date().toISOString().split('T')[0];
  return {
    studentName: '',
    studentEmail: '',
    studentPhone: '',
    programType: 'Internship',
    programTitle: '',
    duration: '',
    mode: 'Remote • Mentored',
    startDate: today,
    issueDate: today,
    stipendOrPerks: 'Hands-on Capstone Project, Mentor Code Reviews & MSME QR-Verified Certificate',
    note: DEFAULT_OFFER_NOTE,
    sendEmail: true
  };
};

const INITIAL_ID_CARD_FORM = () => {
  const today = new Date().toISOString().split('T')[0];
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  return {
    cardType: 'Employee',
    fullName: '',
    designation: '',
    department: 'Engineering & Mentorship',
    employmentType: 'Full-Time',
    email: '',
    phone: '',
    bloodGroup: '',
    photoDataUrl: '',
    joiningDate: today,
    validThru: nextYear,
    sendEmail: true
  };
};

const INITIAL_EXP_FORM = () => {
  const today = new Date().toISOString().split('T')[0];
  return {
    employeeName: '',
    employeeEmail: '',
    employeePhone: '',
    employeeCode: '',
    designation: '',
    department: 'Engineering & Mentorship',
    startDate: today,
    endDate: today,
    issueDate: today,
    performanceNote:
      'During this tenure with GenZ Ideology, their technical execution, professionalism, and teamwork were exemplary. We wish them continued success in all future endeavors.',
    sendEmail: true
  };
};

const INITIAL_PROGRAM_FORM = (fee) => ({
  title: '',
  duration: '',
  mode: '',
  fee,
  stack: '',
  modules: '',
  driveLink: '',
  status: 'Applications Open',
  description: ''
});

const INITIAL_PROJECT_FORM = () => ({
  title: '',
  category: 'Client Website',
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  assignedTo: 'GenZ Engineering Studio',
  totalBudget: '5000',
  paidAmount: '0',
  dueDate: '',
  deliverableUrl: '',
  milestones: 'Architecture & Setup, Core Implementation, Testing & Review, Final Delivery'
});

const INITIAL_ATTENDANCE_FORM = () => ({
  employeeId: '',
  employeeName: '',
  date: new Date().toISOString().split('T')[0],
  status: 'Present',
  checkInTime: '09:30 AM',
  checkOutTime: '',
  workLog: ''
});

const INITIAL_PAYSLIP_FORM = () => {
  const now = new Date();
  return {
    employeeId: '',
    employeeName: '',
    employeeEmail: '',
    designation: '',
    department: 'Engineering & Mentorship',
    payPeriod: now.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    payDate: now.toISOString().split('T')[0],
    basicPay: '15000',
    bonus: '0',
    deductions: '0',
    paymentMode: 'Bank Transfer / UPI',
    transactionRef: '',
    notes: '',
    sendEmail: true
  };
};

const INITIAL_EXPENSE_FORM = () => ({
  title: '',
  category: 'Office & Operations',
  amount: '',
  expenseDate: new Date().toISOString().split('T')[0],
  vendor: '',
  paymentMode: 'UPI / Bank',
  notes: ''
});

const INITIAL_ANNOUNCEMENT_FORM = () => ({
  title: '',
  audience: 'All Users',
  priority: 'Important',
  message: '',
  pinned: true
});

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
  onViewOfferLetter,
  onViewIdCard,
  onViewExperience,
  onViewInvoice,
  onViewPayslip,
  onToast
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [certificates, setCertificates] = useState([]);
  const [nextCertId, setNextCertId] = useState(`GZI-${new Date().getFullYear()}-1002`);
  const [offerLetters, setOfferLetters] = useState([]);
  const [nextOfferId, setNextOfferId] = useState(`GZI-OFR-${new Date().getFullYear()}-1002`);
  const [idCards, setIdCards] = useState([]);
  const [nextEmployeeId, setNextEmployeeId] = useState(`GZI-EMP-${new Date().getFullYear()}-102`);
  const [nextInternId, setNextInternId] = useState(`GZI-INT-${new Date().getFullYear()}-102`);
  const [experienceLetters, setExperienceLetters] = useState([]);
  const [nextExpId, setNextExpId] = useState(`GZI-EXP-${new Date().getFullYear()}-102`);
  const [projects, setProjects] = useState([]);
  const [nextProjectCode, setNextProjectCode] = useState(`PRJ-${new Date().getFullYear()}-102`);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [nextPayslipId, setNextPayslipId] = useState(`PAY-${new Date().getFullYear()}-102`);
  const [expenses, setExpenses] = useState([]);
  const [nextExpenseId, setNextExpenseId] = useState(`EXP-${new Date().getFullYear()}-102`);
  const [tickets, setTickets] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [adminPrograms, setAdminPrograms] = useState([]);
  const [editingProgramId, setEditingProgramId] = useState({ internship: '', course: '' });
  const [storageStats, setStorageStats] = useState(null);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  const [certForm, setCertForm] = useState({
    studentName: '',
    category: 'Internship',
    domain: '',
    duration: '',
    issueDate: new Date().toISOString().split('T')[0],
    grade: 'A+ (Distinction)',
    note: DEFAULT_CERT_NOTE
  });
  const [offerForm, setOfferForm] = useState(() => INITIAL_OFFER_FORM());
  const [idCardForm, setIdCardForm] = useState(() => INITIAL_ID_CARD_FORM());
  const [expForm, setExpForm] = useState(() => INITIAL_EXP_FORM());
  const [projectForm, setProjectForm] = useState(() => INITIAL_PROJECT_FORM());
  const [attendanceForm, setAttendanceForm] = useState(() => INITIAL_ATTENDANCE_FORM());
  const [payslipForm, setPayslipForm] = useState(() => INITIAL_PAYSLIP_FORM());
  const [expenseForm, setExpenseForm] = useState(() => INITIAL_EXPENSE_FORM());
  const [announcementForm, setAnnouncementForm] = useState(() => INITIAL_ANNOUNCEMENT_FORM());

  const [internForm, setInternForm] = useState(() => INITIAL_PROGRAM_FORM('1499'));
  const [courseForm, setCourseForm] = useState(() => INITIAL_PROGRAM_FORM('999'));
  const [serviceForm, setServiceForm] = useState({ title: '', tag: '', highlights: '', description: '' });
  const [careerForm, setCareerForm] = useState({ title: '', type: '', compensation: '', description: '' });
  const [settingsForm, setSettingsForm] = useState({
    phoneDisplay: '',
    secondaryPhoneDisplay: '',
    whatsappDigits: '',
    email: '',
    instagramHandle: '',
    instagramUrl: '',
    linkedinUrl: '',
    communityUrl: '',
    adminUser: 'admin',
    adminPass: ''
  });

  const refreshStorageOnly = async () => {
    try {
      const res = await apiRequest('/api/admin/storage');
      if (res.storage) setStorageStats(res.storage);
    } catch {
      // Ignore silent background storage refresh failure
    }
  };

  const loadAdminResources = async () => {
    setLoadingAdminData(true);
    try {
      const [
        certRes,
        offerRes,
        idCardRes,
        expRes,
        inqRes,
        setRes,
        enrRes,
        progRes,
        storageRes,
        projRes,
        attRes,
        leaveRes,
        payRes,
        expenseRes,
        tktRes,
        annRes
      ] = await Promise.all([
        apiRequest('/api/admin/certificates'),
        apiRequest('/api/admin/offer-letters'),
        apiRequest('/api/admin/id-cards'),
        apiRequest('/api/admin/experience-letters'),
        apiRequest('/api/admin/inquiries'),
        apiRequest('/api/admin/settings'),
        apiRequest('/api/admin/enrollments'),
        apiRequest('/api/admin/programs'),
        apiRequest('/api/admin/storage'),
        apiRequest('/api/admin/projects'),
        apiRequest('/api/admin/attendance'),
        apiRequest('/api/admin/leaves'),
        apiRequest('/api/admin/payslips'),
        apiRequest('/api/admin/expenses'),
        apiRequest('/api/admin/tickets'),
        apiRequest('/api/admin/announcements')
      ]);
      setCertificates(certRes.certificates || []);
      if (certRes.nextCertId) setNextCertId(certRes.nextCertId);
      setOfferLetters(offerRes.offerLetters || []);
      if (offerRes.nextOfferId) setNextOfferId(offerRes.nextOfferId);
      setIdCards(idCardRes.idCards || []);
      if (idCardRes.nextEmployeeId) setNextEmployeeId(idCardRes.nextEmployeeId);
      if (idCardRes.nextInternId) setNextInternId(idCardRes.nextInternId);
      setExperienceLetters(expRes.experienceLetters || []);
      if (expRes.nextExpId) setNextExpId(expRes.nextExpId);
      setProjects(projRes.projects || []);
      if (projRes.nextProjectCode) setNextProjectCode(projRes.nextProjectCode);
      setAttendance(attRes.attendance || []);
      setLeaves(leaveRes.leaves || []);
      setPayslips(payRes.payslips || []);
      if (payRes.nextPayslipId) setNextPayslipId(payRes.nextPayslipId);
      setExpenses(expenseRes.expenses || []);
      if (expenseRes.nextExpenseId) setNextExpenseId(expenseRes.nextExpenseId);
      setTickets(tktRes.tickets || []);
      setAnnouncements(annRes.announcements || []);
      setInquiries(inqRes.inquiries || []);
      setEnrollments(enrRes.enrollments || []);
      if (Array.isArray(progRes?.programs)) setAdminPrograms(progRes.programs);
      if (storageRes?.storage) setStorageStats(storageRes.storage);
      if (setRes.settings) {
        setSettingsForm({ ...setRes.settings, adminPass: '' });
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

  const copyWithToast = async (text, label = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copied!`);
    } catch {
      onToast(text);
    }
  };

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

  const handleIssueOffer = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/offer-letters', {
        method: 'POST',
        body: JSON.stringify(offerForm)
      });
      setOfferLetters((prev) => [res.offerLetter, ...prev]);
      if (res.nextOfferId) setNextOfferId(res.nextOfferId);
      setOfferForm(INITIAL_OFFER_FORM());
      refreshStorageOnly();
      onToast(
        res.emailStatus?.studentSent
          ? `Offer Letter ${res.offerLetter.offerId} issued & emailed to ${res.offerLetter.studentEmail}!`
          : `Offer Letter ${res.offerLetter.offerId} issued & sealed!`
      );
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleOfferStatus = async (offer) => {
    try {
      const res = await apiRequest(`/api/admin/offer-letters/${offer._id}/status`, { method: 'PATCH' });
      setOfferLetters((prev) => prev.map((o) => (o._id === offer._id ? res.offerLetter : o)));
      onToast(`${res.offerLetter.offerId} marked as ${res.offerLetter.status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteOffer = async (offer) => {
    try {
      const res = await apiRequest(`/api/admin/offer-letters/${offer._id}`, { method: 'DELETE' });
      setOfferLetters((prev) => prev.filter((o) => o._id !== offer._id));
      if (res.nextOfferId) setNextOfferId(res.nextOfferId);
      refreshStorageOnly();
      onToast(`Offer Letter ${offer.offerId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateIdCard = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/id-cards', {
        method: 'POST',
        body: JSON.stringify(idCardForm)
      });
      setIdCards((prev) => [res.idCard, ...prev]);
      if (res.nextEmployeeId) setNextEmployeeId(res.nextEmployeeId);
      if (res.nextInternId) setNextInternId(res.nextInternId);
      setIdCardForm(INITIAL_ID_CARD_FORM());
      refreshStorageOnly();
      onToast(
        res.emailStatus?.sent
          ? `ID Card ${res.idCard.employeeId} issued & emailed to ${res.idCard.email}!`
          : `Employee ID Card ${res.idCard.employeeId} generated!`
      );
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleIdCardStatus = async (card) => {
    try {
      const res = await apiRequest(`/api/admin/id-cards/${card._id}/status`, { method: 'PATCH' });
      setIdCards((prev) => prev.map((c) => (c._id === card._id ? res.idCard : c)));
      onToast(`${res.idCard.employeeId} marked as ${res.idCard.status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteIdCard = async (card) => {
    try {
      const res = await apiRequest(`/api/admin/id-cards/${card._id}`, { method: 'DELETE' });
      setIdCards((prev) => prev.filter((c) => c._id !== card._id));
      if (res.nextEmployeeId) setNextEmployeeId(res.nextEmployeeId);
      if (res.nextInternId) setNextInternId(res.nextInternId);
      refreshStorageOnly();
      onToast(`ID Card ${card.employeeId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateExperience = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/experience-letters', {
        method: 'POST',
        body: JSON.stringify(expForm)
      });
      setExperienceLetters((prev) => [res.experienceLetter, ...prev]);
      if (res.nextExpId) setNextExpId(res.nextExpId);
      setExpForm(INITIAL_EXP_FORM());
      refreshStorageOnly();
      onToast(
        res.emailStatus?.sent
          ? `Experience Letter ${res.experienceLetter.expId} issued & emailed to ${res.experienceLetter.employeeEmail}!`
          : `Experience Letter ${res.experienceLetter.expId} issued!`
      );
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleExpStatus = async (exp) => {
    try {
      const res = await apiRequest(`/api/admin/experience-letters/${exp._id}/status`, { method: 'PATCH' });
      setExperienceLetters((prev) => prev.map((x) => (x._id === exp._id ? res.experienceLetter : x)));
      onToast(`${res.experienceLetter.expId} marked as ${res.experienceLetter.status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteExperience = async (exp) => {
    try {
      const res = await apiRequest(`/api/admin/experience-letters/${exp._id}`, { method: 'DELETE' });
      setExperienceLetters((prev) => prev.filter((x) => x._id !== exp._id));
      if (res.nextExpId) setNextExpId(res.nextExpId);
      refreshStorageOnly();
      onToast(`Experience Letter ${exp.expId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handlePrepareOfferFromInquiry = (inq) => {
    const raw = String(inq.interest || '');
    const lower = raw.toLowerCase();
    const isCareer = lower.startsWith('career application:');
    const isCourse = lower.startsWith('course:');
    const cleanTitle = raw.replace(/^(internship|course|career application|waitlist notify request):\s*/i, '').trim();
    const careerMatch = isCareer ? careers.find((c) => c.title.toLowerCase() === cleanTitle.toLowerCase()) : null;
    const progMatch = !isCareer ? programs.find((p) => p.title.toLowerCase() === cleanTitle.toLowerCase()) : null;
    const programType = isCareer ? 'Job' : isCourse || progMatch?.type === 'course' ? 'Course' : 'Internship';

    setOfferForm({
      ...INITIAL_OFFER_FORM(),
      studentName: inq.name || '',
      studentEmail: inq.email || '',
      studentPhone: inq.phone || '',
      programType,
      programTitle:
        careerMatch?.title || progMatch?.title || cleanTitle || 'Full-Stack Web Engineering Internship',
      duration: isCareer ? 'Full-Time / Role Tenure' : progMatch?.duration || '6 Weeks',
      mode: careerMatch?.type || progMatch?.mode || 'Remote • Mentored',
      stipendOrPerks: isCareer
        ? careerMatch?.compensation || 'Monthly Remuneration & Experience Credential'
        : 'Hands-on Capstone Project, Mentor Code Reviews & MSME QR-Verified Certificate'
    });
    setActiveTab('offerLetters');
  };

  const handlePrepareProjectFromInquiry = (inq) => {
    const cleanTitle = String(inq.interest || '')
      .replace(/^(internship|course|career application|waitlist notify request):\s*/i, '')
      .trim();
    setProjectForm({
      ...INITIAL_PROJECT_FORM(),
      title: cleanTitle ? `${cleanTitle} — ${inq.name}` : `Custom Project — ${inq.name}`,
      clientName: inq.name || '',
      clientEmail: inq.email || '',
      clientPhone: inq.phone || ''
    });
    setActiveTab('projects');
  };

  // -------- ERP HANDLERS --------
  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify(projectForm)
      });
      setProjects((prev) => [res.project, ...prev]);
      if (res.nextProjectCode) setNextProjectCode(res.nextProjectCode);
      setProjectForm(INITIAL_PROJECT_FORM());
      refreshStorageOnly();
      onToast(`Project ${res.project.projectCode} created!`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleUpdateProject = async (id, updates) => {
    try {
      const res = await apiRequest(`/api/admin/projects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      });
      setProjects((prev) => prev.map((p) => (p._id === id ? res.project : p)));
      onToast(`Updated ${res.project.projectCode}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleProjectMilestone = async (id, idx) => {
    try {
      const res = await apiRequest(`/api/admin/projects/${id}/milestones/${idx}`, { method: 'PATCH' });
      setProjects((prev) => prev.map((p) => (p._id === id ? res.project : p)));
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteProject = async (proj) => {
    try {
      const res = await apiRequest(`/api/admin/projects/${proj._id}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p._id !== proj._id));
      if (res.nextProjectCode) setNextProjectCode(res.nextProjectCode);
      refreshStorageOnly();
      onToast(`Project ${proj.projectCode} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateAttendance = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/attendance', {
        method: 'POST',
        body: JSON.stringify(attendanceForm)
      });
      setAttendance((prev) => [res.record, ...prev]);
      setAttendanceForm(INITIAL_ATTENDANCE_FORM());
      refreshStorageOnly();
      onToast(`Attendance logged for ${res.record.employeeName}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteAttendance = async (att) => {
    try {
      await apiRequest(`/api/admin/attendance/${att._id}`, { method: 'DELETE' });
      setAttendance((prev) => prev.filter((a) => a._id !== att._id));
      refreshStorageOnly();
      onToast('Attendance log removed');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleUpdateLeaveStatus = async (leave, status) => {
    const adminNote = window.prompt(`Optional admin remark for ${leave.leaveId} (${status}):`, leave.adminNote || '') ?? '';
    try {
      const res = await apiRequest(`/api/admin/leaves/${leave._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNote, sendEmail: true })
      });
      setLeaves((prev) => prev.map((l) => (l._id === leave._id ? res.leave : l)));
      onToast(`Leave ${leave.leaveId} marked ${status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteLeave = async (leave) => {
    try {
      await apiRequest(`/api/admin/leaves/${leave._id}`, { method: 'DELETE' });
      setLeaves((prev) => prev.filter((l) => l._id !== leave._id));
      refreshStorageOnly();
      onToast(`Leave ${leave.leaveId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreatePayslip = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/payslips', {
        method: 'POST',
        body: JSON.stringify(payslipForm)
      });
      setPayslips((prev) => [res.payslip, ...prev]);
      if (res.nextPayslipId) setNextPayslipId(res.nextPayslipId);
      setPayslipForm(INITIAL_PAYSLIP_FORM());
      refreshStorageOnly();
      onToast(
        res.emailStatus?.sent
          ? `Payslip ${res.payslip.payslipId} issued & emailed!`
          : `Payslip ${res.payslip.payslipId} issued!`
      );
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeletePayslip = async (ps) => {
    try {
      const res = await apiRequest(`/api/admin/payslips/${ps._id}`, { method: 'DELETE' });
      setPayslips((prev) => prev.filter((p) => p._id !== ps._id));
      if (res.nextPayslipId) setNextPayslipId(res.nextPayslipId);
      refreshStorageOnly();
      onToast(`Payslip ${ps.payslipId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/expenses', {
        method: 'POST',
        body: JSON.stringify(expenseForm)
      });
      setExpenses((prev) => [res.expense, ...prev]);
      if (res.nextExpenseId) setNextExpenseId(res.nextExpenseId);
      setExpenseForm(INITIAL_EXPENSE_FORM());
      refreshStorageOnly();
      onToast(`Expense ${res.expense.expenseId} recorded!`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteExpense = async (ex) => {
    try {
      const res = await apiRequest(`/api/admin/expenses/${ex._id}`, { method: 'DELETE' });
      setExpenses((prev) => prev.filter((x) => x._id !== ex._id));
      if (res.nextExpenseId) setNextExpenseId(res.nextExpenseId);
      refreshStorageOnly();
      onToast(`Expense ${ex.expenseId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleUpdateTicket = async (id, updates) => {
    try {
      const res = await apiRequest(`/api/admin/tickets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ ...updates, sendEmail: true })
      });
      setTickets((prev) => prev.map((t) => (t._id === id ? res.ticket : t)));
      onToast(`Ticket ${res.ticket.ticketId} updated to ${res.ticket.status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteTicket = async (t) => {
    try {
      await apiRequest(`/api/admin/tickets/${t._id}`, { method: 'DELETE' });
      setTickets((prev) => prev.filter((x) => x._id !== t._id));
      refreshStorageOnly();
      onToast(`Ticket ${t.ticketId} deleted`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(announcementForm)
      });
      setAnnouncements((prev) => [res.announcement, ...prev]);
      setAnnouncementForm(INITIAL_ANNOUNCEMENT_FORM());
      onRefreshPublic();
      refreshStorageOnly();
      onToast('Announcement published to ERP & User Portal!');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleAnnouncementPin = async (an) => {
    try {
      const res = await apiRequest(`/api/admin/announcements/${an._id}/pin`, { method: 'PATCH' });
      setAnnouncements((prev) => prev.map((a) => (a._id === an._id ? res.announcement : a)));
      onRefreshPublic();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteAnnouncement = async (an) => {
    try {
      await apiRequest(`/api/admin/announcements/${an._id}`, { method: 'DELETE' });
      setAnnouncements((prev) => prev.filter((a) => a._id !== an._id));
      onRefreshPublic();
      refreshStorageOnly();
      onToast('Announcement deleted');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handlePrepareOfferFromEnrollment = (enr) => {
    setOfferForm({
      ...INITIAL_OFFER_FORM(),
      studentName: enr.studentName || '',
      studentEmail: enr.studentEmail || '',
      studentPhone: enr.studentPhone || '',
      programType: enr.programType === 'course' ? 'Course' : 'Internship',
      programTitle: enr.programTitle || '',
      duration: enr.duration || '6 Weeks'
    });
    setActiveTab('offerLetters');
  };

  const handleStartEditProgram = (prog) => {
    const pType = prog.type === 'course' ? 'course' : 'internship';
    const nextForm = {
      title: prog.title || '',
      duration: prog.duration || '',
      mode: prog.mode || '',
      fee: String(prog.fee || (pType === 'internship' ? 1499 : 999)),
      stack: Array.isArray(prog.stack) ? prog.stack.join(', ') : '',
      modules: Array.isArray(prog.modules) ? prog.modules.join(', ') : '',
      driveLink: prog.driveLink || '',
      status: prog.status || 'Applications Open',
      description: prog.description || ''
    };
    setEditingProgramId((prev) => ({ ...prev, [pType]: prog._id }));
    if (pType === 'internship') setInternForm(nextForm);
    else setCourseForm(nextForm);
  };

  const handleCancelEditProgram = (type) => {
    const pType = type === 'course' ? 'course' : 'internship';
    setEditingProgramId((prev) => ({ ...prev, [pType]: '' }));
    if (pType === 'internship') setInternForm(INITIAL_PROGRAM_FORM('1499'));
    else setCourseForm(INITIAL_PROGRAM_FORM('999'));
  };

  const handleAddOrUpdateProgram = async (e, type) => {
    e.preventDefault();
    const pType = type === 'course' ? 'course' : 'internship';
    const form = pType === 'internship' ? internForm : courseForm;
    const editId = editingProgramId[pType];
    try {
      if (editId) {
        const res = await apiRequest(`/api/admin/programs/${editId}`, {
          method: 'PUT',
          body: JSON.stringify({ ...form, type: pType })
        });
        setAdminPrograms((prev) => prev.map((p) => (p._id === editId ? res.program : p)));
        handleCancelEditProgram(pType);
        await onRefreshPublic();
        onToast(`${pType === 'internship' ? 'Internship' : 'Course'} updated!`);
      } else {
        const res = await apiRequest('/api/admin/programs', {
          method: 'POST',
          body: JSON.stringify({ ...form, type: pType })
        });
        if (res.program) setAdminPrograms((prev) => [...prev, res.program]);
        if (pType === 'internship') setInternForm(INITIAL_PROGRAM_FORM('1499'));
        else setCourseForm(INITIAL_PROGRAM_FORM('999'));
        await onRefreshPublic();
        onToast(`${pType === 'internship' ? 'Internship' : 'Course'} published!`);
      }
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleEnrollmentAccess = async (enrId, nextUnlocked) => {
    try {
      const res = await apiRequest(`/api/admin/enrollments/${enrId}/access`, {
        method: 'PATCH',
        body: JSON.stringify({ unlocked: nextUnlocked })
      });
      setEnrollments((prev) => prev.map((e) => (e._id === enrId ? res.enrollment : e)));
      refreshStorageOnly();
      if (nextUnlocked) {
        onToast(
          res.emailStatus?.studentSent
            ? 'Access granted! Student emailed with Drive videos & module links.'
            : 'Access granted! Student Portal & Drive videos unlocked.'
        );
      } else {
        onToast('Student portal access revoked.');
      }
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
      setAdminPrograms((prev) => prev.map((p) => (p._id === progId ? { ...p, status: res.program.status } : p)));
      await onRefreshPublic();
      onToast(`Status updated to ${res.program.status}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteProgram = async (progId) => {
    try {
      await apiRequest(`/api/admin/programs/${progId}`, { method: 'DELETE' });
      setAdminPrograms((prev) => prev.filter((p) => p._id !== progId));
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

  const sourcePrograms = adminPrograms.length ? adminPrograms : programs;
  const internships = sourcePrograms.filter((p) => p.type === 'internship');
  const courses = sourcePrograms.filter((p) => p.type === 'course');

  const navGroups = [
    {
      heading: 'ERP Command',
      items: [{ id: 'overview', label: 'ERP Overview', icon: OverviewIcon }]
    },
    {
      heading: 'Operations & Support',
      items: [
        { id: 'projects', label: 'Projects & Tasks', badge: projects.length, icon: ProjectIcon },
        { id: 'helpdesk', label: 'Helpdesk & Notices', badge: tickets.filter((t) => t.status !== 'Resolved').length, icon: TicketIcon }
      ]
    },
    {
      heading: 'Human Resources (HR)',
      items: [
        { id: 'idCards', label: 'Employee ID Cards', badge: idCards.length, icon: IdCardIcon },
        { id: 'attendance', label: 'Attendance & Leaves', badge: leaves.filter((l) => l.status === 'Pending').length, icon: AttendanceIcon },
        { id: 'payroll', label: 'Payroll & Payslips', badge: payslips.length, icon: RevenueIcon },
        { id: 'experienceLetters', label: 'Experience Letters', badge: experienceLetters.length, icon: CertIcon },
        { id: 'offerLetters', label: 'Offer Letters', badge: offerLetters.length, icon: InboxIcon }
      ]
    },
    {
      heading: 'LMS & Credentials',
      items: [
        { id: 'certificates', label: 'Certificates', badge: certificates.length, icon: CertIcon },
        { id: 'internships', label: 'Internships', badge: internships.length, icon: InternIcon },
        { id: 'courses', label: 'Courses', badge: courses.length, icon: CourseIcon },
        { id: 'services', label: 'Services', badge: services.length, icon: ServiceIcon },
        { id: 'careers', label: 'Careers', badge: careers.length, icon: CareerIcon }
      ]
    },
    {
      heading: 'CRM & Finance',
      items: [
        { id: 'inquiries', label: 'Student Inquiries', badge: inquiries.length, icon: InboxIcon },
        { id: 'enrollments', label: 'Enrollments & Invoices', badge: enrollments.length, icon: RevenueIcon },
        { id: 'finance', label: 'Finance & Expenses', badge: expenses.length, icon: FinanceIcon }
      ]
    },
    {
      heading: 'System',
      items: [{ id: 'settings', label: 'Contact & Password', icon: SettingsIcon }]
    }
  ];

  const allTabs = navGroups.flatMap((g) => g.items);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#01030a]/90 backdrop-blur-xl no-print">
      <div className="w-full max-w-7xl h-[93vh] rounded-3xl border border-cyanAurora/45 bg-[#030714]/95 backdrop-blur-2xl shadow-[0_32px_96px_rgba(0,0,0,0.88),0_0_55px_rgba(56,232,255,0.2)] flex flex-col overflow-hidden">
        {/* Top Executive Header */}
        <header className="px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-gradient-to-r from-[#060d22] via-[#091433] to-[#060d22] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <GzLogo variant="emblem" className="w-10 h-10 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-bold silver-foil-text leading-tight">GenZ Ideology ERP Studio</h3>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live DB
                </span>
              </div>
              <p className="text-[11px] text-silverDim">Unified Business, HR, LMS, Projects &amp; Finance ERP</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAdminResources}
              disabled={loadingAdminData}
              title="Refresh studio data"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-700 text-silverMid hover:text-cyanAurora hover:border-cyanAurora/50 transition disabled:opacity-50"
            >
              <RefreshIcon className={`w-3.5 h-3.5 ${loadingAdminData ? 'animate-spin text-cyanAurora' : ''}`} />
              <span className="hidden sm:inline">{loadingAdminData ? 'Syncing...' : 'Sync'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider btn-silver-outline"
            >
              View Site
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-red-600/90 hover:bg-red-500 text-white border border-red-400/50 transition"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Mobile Compact Nav Strip */}
        <nav className="md:hidden px-3 py-2.5 border-b border-slate-800 bg-[#050a19] flex gap-2 overflow-x-auto shrink-0">
          {allTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                  active
                    ? 'bg-gradient-to-r from-cyanAurora/25 to-electricBlue/25 text-white border-cyanAurora shadow-[0_0_16px_rgba(56,232,255,0.22)]'
                    : 'bg-slateDark/80 text-silverMid border-slate-700/80 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${active ? 'bg-obsidian/30 text-white' : 'bg-slate-800 text-cyanAurora'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Main Workspace Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Desktop Left Sidebar */}
          <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-slate-800/90 bg-[#040917]/95 p-4 overflow-y-auto space-y-5">
            {navGroups.map((group) => (
              <div key={group.heading} className="space-y-1.5">
                <div className="px-3 text-[10px] uppercase tracking-[0.2em] text-silverDim/80 font-bold">
                  {group.heading}
                </div>
                {group.items.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-bold tracking-wide transition border ${
                        active
                          ? 'bg-gradient-to-r from-cyanAurora/20 to-electricBlue/15 text-white border-cyanAurora/50 shadow-[0_0_20px_rgba(56,232,255,0.12)]'
                          : 'border-transparent text-silverMid hover:bg-slateDark/70 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyanAurora' : 'text-silverDim'}`} />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      {typeof tab.badge === 'number' && (
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                            active ? 'bg-cyanAurora/25 text-cyanAurora' : 'bg-slate-800/90 text-silverDim'
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            {/* Sidebar Live Database Storage Widget */}
            {storageStats && (
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="mt-auto w-full text-left rounded-2xl p-3.5 border border-cyanAurora/30 bg-[#060f26]/90 hover:border-cyanAurora/60 transition space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyanAurora">
                    <DatabaseIcon className="w-3.5 h-3.5" />
                    DB Storage
                  </span>
                  <span className="text-[10px] text-silverDim uppercase">{storageStats.mode}</span>
                </div>
                <div className="text-xs font-bold text-white">
                  {formatBytes(storageStats.usedBytes)}{' '}
                  <span className="text-[11px] font-normal text-silverDim">/ {formatBytes(storageStats.quotaBytes)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-electricBlue to-cyanAurora"
                    style={{ width: `${Math.max(storageStats.usedPercent > 0 ? 3 : 0, Math.min(100, storageStats.usedPercent))}%` }}
                  />
                </div>
                <div className="text-[10px] text-silverDim">
                  {formatBytes(storageStats.freeBytes)} free &bull; {storageStats.totalDocuments} docs
                </div>
              </button>
            )}
          </aside>

          {/* Scrollable Active Panel */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-7 bg-gradient-to-b from-[#040919] to-[#020510]">
            {activeTab === 'overview' && (
              <AdminOverviewTab
                certificates={certificates}
                offerLetters={offerLetters}
                idCards={idCards}
                experienceLetters={experienceLetters}
                projects={projects}
                attendance={attendance}
                leaves={leaves}
                payslips={payslips}
                expenses={expenses}
                tickets={tickets}
                programs={programs}
                services={services}
                careers={careers}
                inquiries={inquiries}
                enrollments={enrollments}
                nextCertId={nextCertId}
                storageStats={storageStats}
                onRefreshStorage={refreshStorageOnly}
                onSelectTab={setActiveTab}
              />
            )}

            {activeTab === 'offerLetters' && (
              <AdminOfferLettersTab
                offerLetters={offerLetters}
                nextOfferId={nextOfferId}
                offerForm={offerForm}
                setOfferForm={setOfferForm}
                programs={programs}
                careers={careers}
                settings={settings}
                onIssueOffer={handleIssueOffer}
                onToggleStatus={handleToggleOfferStatus}
                onDeleteOffer={handleDeleteOffer}
                onCopyUrl={(offerId) => copyWithToast(getOfferUrl(offerId), 'Offer Letter URL')}
                onViewOffer={onViewOfferLetter}
                onToast={onToast}
              />
            )}

            {activeTab === 'idCards' && (
              <AdminIdCardsTab
                idCards={idCards}
                nextEmployeeId={nextEmployeeId}
                nextInternId={nextInternId}
                idCardForm={idCardForm}
                setIdCardForm={setIdCardForm}
                onCreateIdCard={handleCreateIdCard}
                onToggleStatus={handleToggleIdCardStatus}
                onDeleteIdCard={handleDeleteIdCard}
                onCopyUrl={(empId) => copyWithToast(getIdCardUrl(empId), 'Employee ID Verify URL')}
                onViewIdCard={onViewIdCard}
                onToast={onToast}
              />
            )}

            {activeTab === 'projects' && (
              <AdminProjectsTab
                projects={projects}
                nextProjectCode={nextProjectCode}
                projectForm={projectForm}
                setProjectForm={setProjectForm}
                idCards={idCards}
                onCreateProject={handleCreateProject}
                onUpdateProject={handleUpdateProject}
                onToggleMilestone={handleToggleProjectMilestone}
                onDeleteProject={handleDeleteProject}
              />
            )}

            {activeTab === 'attendance' && (
              <AdminAttendanceLeaveTab
                attendance={attendance}
                leaves={leaves}
                idCards={idCards}
                attendanceForm={attendanceForm}
                setAttendanceForm={setAttendanceForm}
                onCreateAttendance={handleCreateAttendance}
                onDeleteAttendance={handleDeleteAttendance}
                onUpdateLeaveStatus={handleUpdateLeaveStatus}
                onDeleteLeave={handleDeleteLeave}
              />
            )}

            {activeTab === 'payroll' && (
              <AdminPayrollTab
                payslips={payslips}
                nextPayslipId={nextPayslipId}
                payslipForm={payslipForm}
                setPayslipForm={setPayslipForm}
                idCards={idCards}
                onCreatePayslip={handleCreatePayslip}
                onDeletePayslip={handleDeletePayslip}
                onViewPayslip={onViewPayslip}
              />
            )}

            {activeTab === 'finance' && (
              <AdminFinanceTab
                enrollments={enrollments}
                projects={projects}
                payslips={payslips}
                expenses={expenses}
                nextExpenseId={nextExpenseId}
                expenseForm={expenseForm}
                setExpenseForm={setExpenseForm}
                onCreateExpense={handleCreateExpense}
                onDeleteExpense={handleDeleteExpense}
              />
            )}

            {activeTab === 'helpdesk' && (
              <AdminHelpdeskTab
                tickets={tickets}
                announcements={announcements}
                announcementForm={announcementForm}
                setAnnouncementForm={setAnnouncementForm}
                onUpdateTicket={handleUpdateTicket}
                onDeleteTicket={handleDeleteTicket}
                onCreateAnnouncement={handleCreateAnnouncement}
                onToggleAnnouncementPin={handleToggleAnnouncementPin}
                onDeleteAnnouncement={handleDeleteAnnouncement}
              />
            )}

            {activeTab === 'experienceLetters' && (
              <AdminExperienceLettersTab
                experienceLetters={experienceLetters}
                nextExpId={nextExpId}
                expForm={expForm}
                setExpForm={setExpForm}
                idCards={idCards}
                onCreateExperience={handleCreateExperience}
                onToggleStatus={handleToggleExpStatus}
                onDeleteExperience={handleDeleteExperience}
                onCopyUrl={(expId) => copyWithToast(getExperienceUrl(expId), 'Experience Letter URL')}
                onViewExperience={onViewExperience}
              />
            )}

            {activeTab === 'certificates' && (
              <AdminCertificatesTab
                certificates={certificates}
                nextCertId={nextCertId}
                certForm={certForm}
                setCertForm={setCertForm}
                settings={settings}
                onIssueCert={handleIssueCert}
                onToggleStatus={handleToggleCertStatus}
                onDeleteCert={handleDeleteCert}
                onCopyUrl={(certId) => copyWithToast(getVerifyUrl(certId), 'Verify URL')}
                onViewCertificate={onViewCertificate}
                onToast={onToast}
              />
            )}

            {activeTab === 'internships' && (
              <AdminProgramsTab
                type="internship"
                items={internships}
                form={internForm}
                setForm={setInternForm}
                editingId={editingProgramId.internship}
                onStartEdit={handleStartEditProgram}
                onCancelEdit={handleCancelEditProgram}
                onSubmit={handleAddOrUpdateProgram}
                onToggleProgram={handleToggleProgram}
                onDeleteProgram={handleDeleteProgram}
              />
            )}

            {activeTab === 'courses' && (
              <AdminProgramsTab
                type="course"
                items={courses}
                form={courseForm}
                setForm={setCourseForm}
                editingId={editingProgramId.course}
                onStartEdit={handleStartEditProgram}
                onCancelEdit={handleCancelEditProgram}
                onSubmit={handleAddOrUpdateProgram}
                onToggleProgram={handleToggleProgram}
                onDeleteProgram={handleDeleteProgram}
              />
            )}

            {activeTab === 'services' && (
              <AdminServicesTab
                services={services}
                form={serviceForm}
                setForm={setServiceForm}
                onSubmit={handleAddService}
                onDelete={handleDeleteService}
              />
            )}

            {activeTab === 'careers' && (
              <AdminCareersTab
                careers={careers}
                form={careerForm}
                setForm={setCareerForm}
                onSubmit={handleAddCareer}
                onDelete={handleDeleteCareer}
              />
            )}

            {activeTab === 'inquiries' && (
              <AdminInquiriesTab
                inquiries={inquiries}
                onClearInquiries={handleClearInquiries}
                onCopyText={copyWithToast}
                onPrepareOfferFromInquiry={handlePrepareOfferFromInquiry}
                onPrepareProjectFromInquiry={handlePrepareProjectFromInquiry}
              />
            )}

            {activeTab === 'enrollments' && (
              <AdminEnrollmentsTab
                enrollments={enrollments}
                onToggleAccess={handleToggleEnrollmentAccess}
                onCompleteEnrollment={handleCompleteEnrollmentAdmin}
                onPrepareOfferFromEnrollment={handlePrepareOfferFromEnrollment}
                onViewInvoice={onViewInvoice}
              />
            )}

            {activeTab === 'settings' && (
              <AdminSettingsTab
                settingsForm={settingsForm}
                setSettingsForm={setSettingsForm}
                onSaveSettings={handleSaveSettings}
                onFactoryReset={handleFactoryReset}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
