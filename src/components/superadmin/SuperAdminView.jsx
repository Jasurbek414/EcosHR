import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  Users, 
  CreditCard, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Ban, 
  Check, 
  Receipt, 
  Printer, 
  LogOut, 
  ExternalLink, 
  ArrowUpRight, 
  ShieldCheck, 
  Server, 
  Activity, 
  Calendar, 
  Phone, 
  Mail, 
  FileText, 
  Layers, 
  Settings, 
  Lock, 
  Eye, 
  Clock, 
  ChevronRight,
  TrendingUp,
  RefreshCw,
  Sparkles,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  BadgePercent,
  Sliders,
  Database,
  Smartphone,
  HelpCircle,
  Info
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import SuperadminApi from '../../services/superadminApi';

export default function SuperAdminView({ superUser, onLogout, onGoToTenant }) {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('overview'); // overview | companies | billing | plans | logs | settings
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Sidebar collapse & mobile menu states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('ecoshr_spd_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('ecoshr_spd_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  // Data states
  const [stats, setStats] = useState({
    totalCompanies: 0,
    activeCompanies: 0,
    blockedCompanies: 0,
    totalEmployees: 0,
    mrr: 0,
    expiringSoon: 0,
    totalCollected: 0
  });
  const [companies, setCompanies] = useState([]);
  const [payments, setPayments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [plans, setPlans] = useState([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | blocked

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editCompany, setEditCompany] = useState(null);
  const [paymentCompany, setPaymentCompany] = useState(null);
  const [blockCompany, setBlockCompany] = useState(null);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);
  const [bindPlanData, setBindPlanData] = useState(null); // { companyId, planId, monthlyFee, employeeLimit }

  // Form states for modals
  const [planForm, setPlanForm] = useState({
    name: '',
    subtitle: '',
    monthlyFee: 0,
    employeeLimit: 0,
    description: '',
    featuresText: ''
  });

  const [addForm, setAddForm] = useState({
    name: '',
    subdomain: '',
    inn: '',
    contactPerson: '',
    phone: '',
    email: '',
    plan: 'pro',
    monthlyFee: 2500000,
    employeeLimit: 200,
    notes: ''
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: 2500000,
    months: 1,
    method: "Bank o'tkazmasi",
    notes: "Oylik abonent to'lovi"
  });

  const [blockReason, setBlockReason] = useState('');

  // Superadmin settings state
  const [profileForm, setProfileForm] = useState({
    fullName: superUser?.fullName || 'Bosh Administrator',
    email: superUser?.email || 'admin@ecos.uz',
    phone: superUser?.phone || '+998 71 200-00-00',
    newPassword: '',
    newPin: ''
  });
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Mobil ilova va Yordam / FAQ sozlamalari
  const [appInfoForm, setAppInfoForm] = useState({
    about: {
      title: 'EcosHR Platformasi',
      version: 'v2.8.5 Enterprise',
      tagline: 'Avtomatlashtirilgan HR va Biometrik Face ID Tizimi',
      description: 'EcosHR — korxona xodimlarini boshqarish, Hikvision biometrik Face ID terminallari orqali real-vaqt davomati, oylik tabel va vedomostlar tizimi.',
      website: 'https://hr.ecos.uz',
      telegram: '@ecosHR_bot',
      phone: '+998 90 123-45-67',
      email: 'support@ecos.uz',
      copyright: '© 2026 EcosHR Enterprise. Barcha huquqlar himoyalangan.'
    },
    help: {
      support_title: 'Mijozlarni qo‘llab-quvvatlash xizmati',
      support_phone: '+998 71 200-00-00',
      support_telegram: 'https://t.me/ecoshr_support',
      work_hours: 'Dushanba - Shanba, 09:00 - 18:00',
      faqs: [
        {
          q: 'Face ID terminalini qanday ulash mumkin?',
          a: 'Terminal sozlamalariga kirib, ISUP 5.0 bo‘limida server IP manzilini (hr.ecos.uz) va berilgan terminal ID hamda kalitni kiriting.'
        }
      ]
    }
  });
  const [appInfoSavedMsg, setAppInfoSavedMsg] = useState('');
  const [savingAppInfo, setSavingAppInfo] = useState(false);

  // Load all data
  const loadData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const [fetchedStats, fetchedCompanies, fetchedPayments, fetchedLogs, fetchedPlans, fetchedAppInfo] = await Promise.all([
        SuperadminApi.getStats(),
        SuperadminApi.getCompanies(),
        SuperadminApi.getPayments(),
        SuperadminApi.getLogs(),
        SuperadminApi.getPlans(),
        SuperadminApi.getAppInfo()
      ]);

      if (fetchedStats) setStats(fetchedStats);
      if (fetchedCompanies) setCompanies(fetchedCompanies);
      if (fetchedPayments) setPayments(fetchedPayments);
      if (fetchedLogs) setLogs(fetchedLogs);
      if (fetchedPlans && fetchedPlans.length > 0) setPlans(fetchedPlans);
      if (fetchedAppInfo) {
        setAppInfoForm(prev => ({
          about: { ...prev.about, ...(fetchedAppInfo.about || {}) },
          help: { ...prev.help, ...(fetchedAppInfo.help || {}) }
        }));
      }
    } catch (err) {
      console.error("Superadmin ma'lumotlarini yuklashda xatolik:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered companies
  const filteredCompanies = useMemo(() => {
    return companies.filter(c => {
      const matchesSearch = 
        (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.inn || '').includes(searchQuery) ||
        (c.contactPerson || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.subdomain || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = 
        statusFilter === 'all' ? true : c.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [companies, searchQuery, statusFilter]);

  // Handlers
  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      await SuperadminApi.createCompany(addForm);
      setIsAddModalOpen(false);
      setAddForm({
        name: '',
        subdomain: '',
        inn: '',
        contactPerson: '',
        phone: '',
        email: '',
        plan: 'pro',
        monthlyFee: 2500000,
        employeeLimit: 200,
        notes: ''
      });
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleUpdateCompany = async (e) => {
    e.preventDefault();
    if (!editCompany) return;
    try {
      await SuperadminApi.updateCompany(editCompany.id, editCompany);
      setEditCompany(null);
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!blockCompany) return;
    const isCurrentlyBlocked = blockCompany.status === 'blocked';
    const targetStatus = isCurrentlyBlocked ? 'active' : 'blocked';
    try {
      await SuperadminApi.toggleCompanyStatus(blockCompany.id, targetStatus, blockReason);
      setBlockCompany(null);
      setBlockReason('');
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!paymentCompany) return;
    try {
      await SuperadminApi.recordPayment(paymentCompany.id, paymentForm);
      setPaymentCompany(null);
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleDeleteCompany = async (company) => {
    if (!window.confirm(`Haqiqatan ham "${company.name}" tashkilotini butunlay o'chirmoqchimisiz? Ushbu amal qaytarilmaydi!`)) {
      return;
    }
    try {
      await SuperadminApi.deleteCompany(company.id);
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleOpenEditPlan = (plan) => {
    setEditingPlan(plan);
    setPlanForm({
      name: plan.name || '',
      subtitle: plan.subtitle || '',
      monthlyFee: plan.monthlyFee || 0,
      employeeLimit: plan.employeeLimit || 0,
      description: plan.description || '',
      featuresText: (plan.features || []).join('\n')
    });
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;
    const features = planForm.featuresText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    const payload = {
      name: planForm.name,
      subtitle: planForm.subtitle,
      monthlyFee: Number(planForm.monthlyFee),
      employeeLimit: Number(planForm.employeeLimit),
      description: planForm.description,
      features
    };
    try {
      await SuperadminApi.updatePlan(editingPlan.id, payload);
      setEditingPlan(null);
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleResetPlans = async () => {
    if (window.confirm("Barcha tariflarni dastlabki standart holatiga qaytarishni tasdiqlaysizmi?")) {
      try {
        await SuperadminApi.resetPlans();
        loadData(true);
      } catch (err) {
        alert("Xatolik: " + err.message);
      }
    }
  };

  const handleConfirmBindPlan = async (e) => {
    if (e) e.preventDefault();
    if (!bindPlanData || !bindPlanData.companyId || !bindPlanData.planId) return;
    try {
      await SuperadminApi.changeCompanyPlan(
        bindPlanData.companyId,
        bindPlanData.planId,
        bindPlanData.monthlyFee,
        bindPlanData.employeeLimit
      );
      setBindPlanData(null);
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await SuperadminApi.updateProfile(profileForm);
      setSettingsSavedMsg("Ma'lumotlar muvaffaqiyatli saqlandi!");
      setTimeout(() => setSettingsSavedMsg(''), 4000);
      setProfileForm(prev => ({ ...prev, newPassword: '', newPin: '' }));
    } catch (err) {
      alert("Xatolik: " + err.message);
    }
  };

  const handleSaveAppInfo = async (e) => {
    e.preventDefault();
    setSavingAppInfo(true);
    try {
      await SuperadminApi.saveAppInfo(appInfoForm);
      setAppInfoSavedMsg("Mobil ilova va Yordam ma'lumotlari muvaffaqiyatli saqlandi!");
      setTimeout(() => setAppInfoSavedMsg(''), 4000);
      loadData(true);
    } catch (err) {
      alert("Xatolik: " + err.message);
    } finally {
      setSavingAppInfo(false);
    }
  };

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString('uz-UZ') + " so'm";
  };

  const getDaysLeft = (expiresAt) => {
    if (!expiresAt) return null;
    try {
      const exp = new Date(expiresAt);
      const now = new Date();
      const diff = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
      return diff;
    } catch {
      return null;
    }
  };

  // Navigation Menu Sections
  const menuGroups = [
    {
      group: "BOSHQARUV MARKAZI",
      items: [
        {
          id: 'overview',
          label: 'Umumiy Tahlil',
          desc: 'Statistika va real-vaqt ko‘rsatkichlar',
          icon: TrendingUp
        },
        {
          id: 'companies',
          label: 'Tashkilotlar & Akkauntlar',
          desc: 'Kompaniyalar ro‘yxati va holati',
          icon: Building2,
          badge: companies.length,
          badgeColor: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25'
        }
      ]
    },
    {
      group: "MOLIYA VA OBUNA",
      items: [
        {
          id: 'billing',
          label: 'Oylik To‘lovlar & Moliya',
          desc: 'Kvitansiyalar va hisob-kitoblar',
          icon: CreditCard,
          badge: payments.length > 0 ? payments.length : null,
          badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
        },
        {
          id: 'plans',
          label: 'Tarif Rejalari & Paketlar',
          desc: 'Start, Pro va Enterprise narxlari',
          icon: Layers
        }
      ]
    },
    {
      group: "XAVFSIZLIK VA SOZLAMALAR",
      items: [
        {
          id: 'logs',
          label: 'Audit & Tizim Jurnali',
          desc: 'Xavfsizlik va ma‘muriy amallar',
          icon: Activity
        },
        {
          id: 'settings',
          label: 'Superadmin Sozlamalari',
          desc: 'Profil, parol va master PIN-kod',
          icon: Settings
        },
        {
          id: 'app_info',
          label: 'Ilova Haqida & Yordam (FAQ)',
          desc: 'Mobil ilova matnlari, aloqa va savol-javoblar',
          icon: Smartphone
        }
      ]
    }
  ];

  // Current tab info
  const currentTabInfo = useMemo(() => {
    for (const group of menuGroups) {
      const found = group.items.find(i => i.id === activeTab);
      if (found) return found;
    }
    return { label: 'Boshqaruv Markazi', desc: 'ecosHR Platform Hub' };
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07090e] text-slate-900 dark:text-slate-100 font-sans flex overflow-hidden selection:bg-rose-500/30 transition-colors duration-200">
      
      {/* ──────────────────────────────────────────────────────── */}
      {/* 1. EXECUTIVE SUPERADMIN SIDEBAR */}
      {/* ──────────────────────────────────────────────────────── */}

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 md:hidden animate-fadeIn"
        />
      )}

      <aside className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-[#0c0f17] border-r border-slate-200/90 dark:border-white/[0.07] transition-all duration-300 shadow-xl md:shadow-none ${
        isSidebarCollapsed ? 'w-20' : 'w-72'
      } ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        
        {/* Sidebar Brand Top */}
        <div className="h-18 px-5 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 via-indigo-600 to-indigo-400 p-[1.5px] shadow-lg shadow-indigo-500/20 shrink-0">
              <div className="w-full h-full bg-white dark:bg-[#0c0f17] rounded-[14px] flex items-center justify-center">
                <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            
            {!isSidebarCollapsed && (
              <div className="min-w-0 animate-fadeIn">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base tracking-tight text-slate-900 dark:text-white">ecosHR</span>
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                    SPD
                  </span>
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  Master Control Hub
                </div>
              </div>
            )}
          </div>

          {/* Desktop collapse toggle */}
          <button
            onClick={toggleSidebar}
            className="hidden md:flex p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
            title={isSidebarCollapsed ? "Menyuni kengaytirish" : "Menyuni qisqartirish"}
          >
            {isSidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          {/* Mobile close button */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6 no-scrollbar">
          {menuGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1.5">
              {!isSidebarCollapsed && (
                <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.group}
                </div>
              )}
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    title={isSidebarCollapsed ? item.label : undefined}
                    className={`w-full group flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer relative ${
                      isActive 
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/25 font-bold' 
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                    } ${isSidebarCollapsed ? 'justify-center px-0' : ''}`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                    }`} />
                    
                    {!isSidebarCollapsed && (
                      <>
                        <div className="text-left flex-1 min-w-0">
                          <div className="truncate leading-tight">{item.label}</div>
                          {item.desc && !isActive && (
                            <div className="text-[10px] font-normal text-slate-400 dark:text-slate-500 truncate">
                              {item.desc}
                            </div>
                          )}
                        </div>

                        {item.badge !== undefined && item.badge !== null && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                            isActive ? 'bg-white/20 text-white' : (item.badgeColor || 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300')
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}

                    {/* Active left indicator line */}
                    {isActive && (
                      <span className="absolute -left-3.5 top-2 bottom-2 w-1.5 rounded-r-full bg-rose-500 shadow-sm" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer User & Quick Actions */}
        <div className="p-3.5 border-t border-slate-200/80 dark:border-white/[0.06] space-y-2 shrink-0 bg-slate-50/50 dark:bg-black/20">
          
          {/* Quick tenant switcher */}
          <button
            onClick={onGoToTenant}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-white/[0.04] hover:bg-indigo-50 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] transition-all cursor-pointer shadow-xs ${
              isSidebarCollapsed ? 'justify-center px-0' : ''
            }`}
            title="Tashkilot xodimlari kabinetiga o'tish"
          >
            <ExternalLink className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            {!isSidebarCollapsed && <span className="truncate">Tashkilot portali</span>}
          </button>

          {/* User Profile Card */}
          <div className={`flex items-center gap-2.5 p-2 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06] ${
            isSidebarCollapsed ? 'justify-center p-1.5' : ''
          }`}>
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-rose-600 p-[1.5px] shadow-sm">
                <div className="w-full h-full bg-white dark:bg-[#0c0f17] rounded-[10px] flex items-center justify-center font-black text-xs text-indigo-600 dark:text-indigo-300">
                  JA
                </div>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0c0f17]" />
            </div>

            {!isSidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {superUser?.fullName || 'Superadmin'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span>Platforma Egasi</span>
                </div>
              </div>
            )}

            {!isSidebarCollapsed && (
              <button
                onClick={onLogout}
                title="Xavfsiz chiqish"
                className="p-1.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-500/15 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>

      </aside>

      {/* ──────────────────────────────────────────────────────── */}
      {/* 2. MAIN APP CANVAS */}
      {/* ──────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Top Header Bar */}
        <header className="h-18 bg-white/95 dark:bg-[#0c0f17]/90 border-b border-slate-200/80 dark:border-white/[0.06] backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 z-30">
          
          {/* Left: Mobile Toggle & Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white truncate">
                  {currentTabInfo.label}
                </h1>
                <span className="hidden sm:inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                  MASTER SPD
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block truncate">
                {currentTabInfo.desc}
              </p>
            </div>
          </div>

          {/* Right: Actions, Health, Theme, Add CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            
            {/* Live System Health Badges */}
            <div className="hidden lg:flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>API: <b>Online</b></span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 font-medium">
                <Database className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Baza: <b>{stats.totalEmployees} xodim</b></span>
              </div>
            </div>

            {/* Theme Toggle (Sun / Moon) */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] text-xs font-bold transition-all text-slate-700 dark:text-slate-200 cursor-pointer shadow-xs"
              title="Kunduzgi / Tungi rejimni almashtirish"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline">Kunduzgi</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="hidden sm:inline">Tungi</span>
                </>
              )}
            </button>

            {/* Refresh Data Button */}
            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              title="Ma'lumotlarni qayta yangilash"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''}`} />
            </button>

            {/* Primary Action Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Yangi Tashkilot</span>
            </button>

          </div>

        </header>

        {/* Scrollable Main Views Canvas */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 1: OVERVIEW */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Quick Metrics Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-5 hover:border-indigo-500/50 transition-all">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Jami Tashkilotlar</span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <Building2 className="w-4.5 h-4.5" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{stats.totalCompanies} ta</div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{stats.activeCompanies} ta faol mijoz</span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-5 hover:border-emerald-500/50 transition-all">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Oylik Tushum (MRR)</span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <DollarSign className="w-4.5 h-4.5" />
                    </div>
                  </div>
                  <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    {formatMoney(stats.mrr)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1.5">
                    Faol obuna stavkasi
                  </div>
                </div>

                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-5 hover:border-violet-500/50 transition-all">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Jami Xodimlar</span>
                    <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400">
                      <Users className="w-4.5 h-4.5" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">{stats.totalEmployees} nafar</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1.5">
                    Haqiqiy Face ID bazasidan
                  </div>
                </div>

                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-5 hover:border-rose-500/50 transition-all">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Bloklanganlar</span>
                    <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center text-rose-600 dark:text-rose-400">
                      <Ban className="w-4.5 h-4.5" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400">{stats.blockedCompanies} ta</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1.5">
                    To‘xtatilgan akkauntlar
                  </div>
                </div>

              </div>

              {/* Expiring Soon Alert */}
              {stats.expiringSoon > 0 && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <div>
                      <div className="text-sm font-bold">To‘lov muddati yaqinlashmoqda!</div>
                      <div className="text-xs text-amber-700/80 dark:text-amber-400/80">
                        {stats.expiringSoon} ta tashkilotning obuna muddati keyingi 7 kun ichida tugaydi.
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('companies')}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-all cursor-pointer"
                  >
                    Ko‘rish
                  </button>
                </div>
              )}

              {/* Grid 2 Columns: Companies Table Snippet & Recent Logs */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Companies summary */}
                <div className="lg:col-span-2 bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Tashkilotlar Ro‘yxati</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Faol korxona va tashkilotlar holati</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('companies')}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Barchasini ko‘rish</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                          <th className="pb-3">Tashkilot</th>
                          <th className="pb-3">Tarif</th>
                          <th className="pb-3">Xodimlar</th>
                          <th className="pb-3">Holat</th>
                          <th className="pb-3 text-right">Amallar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                        {companies.slice(0, 5).map(comp => (
                          <tr key={comp.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                            <td className="py-3.5">
                              <div className="font-bold text-slate-900 dark:text-white">{comp.name}</div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                                {comp.subdomain}.ecos.uz • STIR: {comp.inn}
                              </div>
                            </td>
                            <td className="py-3.5">
                              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-500/20 uppercase text-[10px]">
                                {comp.plan}
                              </span>
                            </td>
                            <td className="py-3.5 font-mono font-bold text-slate-700 dark:text-slate-300">
                              {comp.employeeCount} / {comp.employeeLimit}
                            </td>
                            <td className="py-3.5">
                              {comp.status === 'active' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 font-bold text-[11px]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  Faol
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 font-bold text-[11px]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                  Bloklangan
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => {
                                  setPaymentCompany(comp);
                                  setPaymentForm(prev => ({
                                    ...prev,
                                    amount: comp.monthlyFee || 2500000
                                  }));
                                }}
                                className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold mr-1.5 cursor-pointer"
                              >
                                To‘lov
                              </button>
                              <button
                                onClick={() => setEditCompany(comp)}
                                className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-semibold cursor-pointer"
                              >
                                Tahrirlash
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Activity / Audit Logs */}
                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Tizim Jurnali</h3>
                    <span className="text-[10px] font-mono font-bold text-slate-400">Audit Stream</span>
                  </div>

                  <div className="space-y-3">
                    {logs.slice(0, 5).map(log => (
                      <div key={log.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.05] text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-bold ${
                            log.type === 'danger' || log.type === 'warning' ? 'text-rose-600 dark:text-rose-400' :
                            log.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'
                          }`}>
                            {log.title}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">{log.details}</p>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-mono">{log.time}</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 2: COMPANIES & ACCOUNTS */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'companies' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Header and Controls */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Tashkilotlar va Akkauntlar</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Platformaga ulangan barcha korxona va kompaniyalar</p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yangi Tashkilot Qo‘shish</span>
                  </button>
                </div>
              </div>

              {/* Filter and Search Bar */}
              <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Nomi, STIR, mas'ul shaxs bo'yicha qidiruv..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  {[
                    { id: 'all', label: `Barchasi (${companies.length})` },
                    { id: 'active', label: `Faol (${companies.filter(c => c.status === 'active').length})` },
                    { id: 'blocked', label: `Bloklangan (${companies.filter(c => c.status === 'blocked').length})` }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setStatusFilter(f.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        statusFilter === f.id
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Companies Grid Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCompanies.map(comp => {
                  const daysLeft = getDaysLeft(comp.expiresAt);
                  const isBlocked = comp.status === 'blocked';
                  const isExpiringSoon = daysLeft !== null && daysLeft <= 7 && !isBlocked;

                  return (
                    <div 
                      key={comp.id}
                      className={`bg-white dark:bg-[#0c0f17] border rounded-3xl p-6 flex flex-col justify-between transition-all hover:border-slate-400 dark:hover:border-slate-600 shadow-sm dark:shadow-none relative overflow-hidden ${
                        isBlocked 
                          ? 'border-rose-400 dark:border-rose-500/40 bg-gradient-to-b from-rose-50/50 to-white dark:from-rose-950/20 dark:to-[#0c0f17]' 
                          : isExpiringSoon 
                            ? 'border-amber-400 dark:border-amber-500/40' 
                            : 'border-slate-200/90 dark:border-white/[0.08]'
                      }`}
                    >
                      {/* Top row */}
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm ${
                              isBlocked ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300' : 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300'
                            }`}>
                              <Building2 className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-1">{comp.name}</h3>
                              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                {comp.subdomain}.ecos.uz
                              </span>
                            </div>
                          </div>

                          <div>
                            {isBlocked ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-[10px] font-black uppercase">
                                <Ban className="w-3 h-3" />
                                Bloklangan
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-black uppercase">
                                <CheckCircle className="w-3 h-3" />
                                Faol
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Block reason alert if blocked */}
                        {isBlocked && comp.blockReason && (
                          <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 text-[11px]">
                            <b>Sabab:</b> {comp.blockReason}
                          </div>
                        )}

                        {/* Details specs */}
                        <div className="space-y-2.5 py-3.5 border-y border-slate-100 dark:border-white/[0.06] text-xs">
                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span>Tarif rejasi:</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase text-xs">{comp.plan}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const currentP = (plans || []).find(p => p.id === comp.plan) || (plans && plans[0]);
                                  setBindPlanData({
                                    companyId: comp.id,
                                    companyName: comp.name,
                                    planId: comp.plan || 'pro',
                                    monthlyFee: comp.monthlyFee || currentP?.monthlyFee || 2500000,
                                    employeeLimit: comp.employeeLimit || currentP?.employeeLimit || 200
                                  });
                                }}
                                className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 font-bold text-[10px] cursor-pointer transition-all border border-indigo-200/60 dark:border-indigo-500/30 flex items-center gap-1"
                                title="Tarifni o'zgartirish yoki qayta bog'lash"
                              >
                                <BadgePercent className="w-3 h-3" />
                                <span>Bog'lash 🔄</span>
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span>Oylik to‘lov:</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{formatMoney(comp.monthlyFee)}</span>
                          </div>

                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span>Xodimlar:</span>
                            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                              {comp.employeeCount} / {comp.employeeLimit} nafar
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span>Mas'ul shaxs:</span>
                            <span className="text-slate-800 dark:text-slate-200 font-semibold">{comp.contactPerson || '—'}</span>
                          </div>

                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span>Telefon:</span>
                            <span className="font-mono text-slate-700 dark:text-slate-300">{comp.phone || '—'}</span>
                          </div>

                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span>Amal qilish muddati:</span>
                            <div className="text-right">
                              <span className="font-mono text-slate-800 dark:text-slate-200">
                                {comp.expiresAt ? comp.expiresAt.substring(0, 10) : '—'}
                              </span>
                              {daysLeft !== null && (
                                <div className={`text-[10px] font-bold ${
                                  daysLeft <= 0 ? 'text-rose-600 dark:text-rose-400' : daysLeft <= 7 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                                }`}>
                                  {daysLeft <= 0 ? 'Muddati tugagan!' : `${daysLeft} kun qoldi`}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions button footer */}
                      <div className="mt-4 pt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {/* Block / Unblock Button */}
                          <button
                            onClick={() => {
                              setBlockCompany(comp);
                              setBlockReason(comp.blockReason || '');
                            }}
                            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                              isBlocked 
                                ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/30 border border-emerald-300 dark:border-emerald-500/30' 
                                : 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/30 border border-rose-300 dark:border-rose-500/30'
                            }`}
                            title={isBlocked ? "Akkauntni qayta ochish" : "Akkauntni bloklash"}
                          >
                            {isBlocked ? <Check className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                            <span>{isBlocked ? 'Ochish' : 'Bloklash'}</span>
                          </button>

                          {/* Payment accept button */}
                          <button
                            onClick={() => {
                              setPaymentCompany(comp);
                              setPaymentForm({
                                amount: comp.monthlyFee || 2500000,
                                months: 1,
                                method: "Bank o'tkazmasi",
                                notes: "Oylik abonent to'lovi"
                              });
                            }}
                            className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 hover:bg-indigo-100 dark:hover:bg-indigo-600/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>To‘lov</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditCompany(comp)}
                            title="Tahrirlash"
                            className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCompany(comp)}
                            title="O'chirish"
                            className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 3: BILLING & PAYMENTS */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'billing' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Oylik To‘lovlar & Moliya</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Kompaniyalardan tushgan abonent to‘lovlari va kvitansiyalar</p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Jami qabul qilingan tushum:</span>
                  <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    {formatMoney(stats.totalCollected)}
                  </div>
                </div>
              </div>

              {/* Payments List Table */}
              <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6">
                {payments.length === 0 ? (
                  <div className="text-center py-14 text-slate-400">
                    <div className="w-14 h-14 rounded-3xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-3">
                      <CreditCard className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Hozircha qabul qilingan to‘lovlar mavjud emas</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                      Tashkilotlar ro‘yxatidagi "To‘lov" tugmasi orqali yangi abonent to‘lovlarini qabul qilib saqlashingiz mumkin.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                          <th className="pb-3">Invoys №</th>
                          <th className="pb-3">Tashkilot</th>
                          <th className="pb-3">Summa</th>
                          <th className="pb-3">Muddati</th>
                          <th className="pb-3">To‘lov Usuli</th>
                          <th className="pb-3">Sana & Vaqt</th>
                          <th className="pb-3">Holat</th>
                          <th className="pb-3 text-right">Kvitansiya</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                        {payments.map(p => (
                          <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                            <td className="py-3.5 font-mono font-bold text-indigo-600 dark:text-indigo-300">
                              {p.invoiceNo}
                            </td>
                            <td className="py-3.5">
                              <div className="font-bold text-slate-900 dark:text-white">{p.companyName}</div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.notes}</div>
                            </td>
                            <td className="py-3.5 font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">
                              {formatMoney(p.amount)}
                            </td>
                            <td className="py-3.5 font-bold text-slate-700 dark:text-slate-300">
                              +{p.months} oy ({p.period})
                            </td>
                            <td className="py-3.5">
                              <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 font-semibold">
                                {p.method}
                              </span>
                            </td>
                            <td className="py-3.5 font-mono text-slate-500 dark:text-slate-400">
                              {p.date}
                            </td>
                            <td className="py-3.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 font-bold">
                                <CheckCircle className="w-3 h-3" />
                                {p.status}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => setViewInvoice(p)}
                                className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 hover:bg-indigo-100 dark:hover:bg-indigo-600/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                <span>Invoys</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 4: PLANS & PRICING */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'plans' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-white/[0.08]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <BadgePercent className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    <span>ecosHR Tarif Rejalari & Paketlar</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Tashkilotlarga taqdim etiladigan oylik obuna narxlari, xodimlar limiti va funksiyalar ro'yxatini boshqarish
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleResetPlans}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Tariflarni dastlabki standart qiymatlariga qaytarish"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                    <span>Standartga Qaytarish</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(plans && plans.length > 0 ? plans : [
                  {
                    id: 'start',
                    name: 'Start',
                    subtitle: 'Kichik jamoalar',
                    monthlyFee: 1200000,
                    employeeLimit: 50,
                    description: "50 tagacha xodim ishlaydigan kichik biznes va ofislar uchun.",
                    features: ['50 tagacha xodim', 'Face ID & Davomat tizimi', 'Oylik tabel va kechikishlar']
                  },
                  {
                    id: 'pro',
                    name: 'Biznes Pro',
                    subtitle: 'O‘rta korxonalar',
                    monthlyFee: 2500000,
                    employeeLimit: 200,
                    description: "200 tagacha xodimi bo'lgan ishlab chiqarish va savdo kompaniyalari.",
                    features: ['200 tagacha xodim', 'Face ID + GPS Mobil Ilova', 'Buxgalteriya, KPI & Jarimalar', 'Telegram Bot bildirishnomalari']
                  },
                  {
                    id: 'enterprise',
                    name: 'Enterprise',
                    subtitle: 'Yirik korxonalar',
                    monthlyFee: 4500000,
                    employeeLimit: 1000,
                    description: "Cheksiz xodimlar, ko'p filialli korxonalar va yirik zavodlar.",
                    features: ['Cheksiz xodimlar soni', 'Alohida ajratilgan Cloud / Server', '1C va ERP integratsiyasi', '24/7 Shaxsiy texnik muhandis']
                  }
                ]).map((plan) => {
                  const isPro = plan.id === 'pro';
                  const connectedCount = companies.filter(c => c.plan === plan.id).length;

                  return (
                    <div 
                      key={plan.id}
                      className={`bg-white dark:bg-[#0c0f17] rounded-3xl p-6 flex flex-col justify-between relative transition-all duration-300 hover:shadow-xl ${
                        isPro 
                          ? 'border-2 border-indigo-500 shadow-xl shadow-indigo-500/10' 
                          : 'border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none'
                      }`}
                    >
                      {isPro && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-indigo-600 text-white font-black text-[10px] tracking-wider uppercase">
                          Eng Ommabop
                        </div>
                      )}

                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                            plan.id === 'start' 
                              ? 'bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300'
                              : plan.id === 'pro'
                              ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                              : 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                          }`}>
                            {plan.name}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            {plan.subtitle}
                          </span>
                        </div>

                        <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">
                          {formatMoney(plan.monthlyFee)}{' '}
                          <span className="text-xs font-normal text-slate-500 dark:text-slate-400">so'm / oy</span>
                        </div>

                        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] text-[11px] font-mono text-slate-600 dark:text-slate-300">
                          <Users className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Limit: <strong>{plan.employeeLimit >= 1000 ? 'Cheksiz (1000+)' : `${plan.employeeLimit} tagacha`}</strong> xodim</span>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed min-h-[36px]">
                          {plan.description}
                        </p>

                        <ul className="mt-5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                          {(plan.features || []).map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span className="leading-snug">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">Ulangan korxonalar:</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                            {connectedCount} ta
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenEditPlan(plan)}
                          className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-indigo-50 dark:bg-white/[0.06] dark:hover:bg-indigo-500/20 text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-white/[0.08] hover:border-indigo-300 dark:hover:border-indigo-500/40 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Tarifni Tahrirlash (Narx & Limit)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setBindPlanData({
                              companyId: companies[0]?.id || '',
                              companyName: companies[0]?.name || '',
                              planId: plan.id,
                              monthlyFee: plan.monthlyFee,
                              employeeLimit: plan.employeeLimit
                            });
                          }}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-600/20"
                        >
                          <BadgePercent className="w-3.5 h-3.5" />
                          <span>⚡ Korxonani Ushbu Tarifga Bog'lash</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 5: AUDIT LOGS */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'logs' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">Tizim Jurnali (Audit Logs)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Platformadagi barcha xavfsizlik va ma‘muriy harakatlar tarixi</p>
              </div>

              <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6">
                <div className="space-y-3">
                  {logs.map(log => (
                    <div key={log.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            log.type === 'danger' || log.type === 'warning' ? 'bg-rose-500' :
                            log.type === 'success' ? 'bg-emerald-500' : 'bg-indigo-500'
                          }`} />
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white">{log.title}</h4>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{log.details}</p>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                        {log.time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 6: SUPERADMIN SETTINGS */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">Superadmin Sozlamalari</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Bosh administrator hisobi xavfsizligi va paroli</p>
              </div>

              {settingsSavedMsg && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span>{settingsSavedMsg}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6 sm:p-8 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Administrator Ism-Familiyasi
                  </label>
                  <input
                    type="text"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-semibold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Elektron Pochta
                    </label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Bog'lanish Telefoni
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08]">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3.5 flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Xavfsizlik & Parolni Yangilash
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                        Yangi Bosh Parol (agar o'zgartirilsa)
                      </label>
                      <input
                        type="password"
                        value={profileForm.newPassword}
                        onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                        placeholder="Bo'sh qoldiring yoki yangi parol"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                        Yangi PIN-kod (4 xona)
                      </label>
                      <input
                        type="password"
                        maxLength={6}
                        value={profileForm.newPin}
                        onChange={(e) => setProfileForm({ ...profileForm, newPin: e.target.value })}
                        placeholder="masalan: 2026"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono tracking-widest"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 text-right">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
                  >
                    O'zgarishlarni Saqlash
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 7: APP INFO & HELP / FAQ (SUPERADMIN) */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'app_info' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Smartphone className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  Mobil Ilova Haqida va Yordam / FAQ Sozlamalari
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Ushbu ma'lumotlar to'g'ridan-to'g'ri mobil ilovadagi «Ilova haqida» va «Yordam va qo‘llab-quvvatlash» oynalarida ko'rsatiladi.
                </p>
              </div>

              {appInfoSavedMsg && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{appInfoSavedMsg}</span>
                </div>
              )}

              <form onSubmit={handleSaveAppInfo} className="space-y-6">
                {/* 1. Ilova haqida */}
                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
                    <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      1. Mobil Ilova Haqidagi Ma'lumotlar
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Ilova Rasmiy Nomi
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.about?.title || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          about: { ...appInfoForm.about, title: e.target.value }
                        })}
                        placeholder="EcosHR Platformasi"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Joriy Versiya
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.about?.version || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          about: { ...appInfoForm.about, version: e.target.value }
                        })}
                        placeholder="v2.8.5 Enterprise"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Ilova Tavsifi (Description)
                    </label>
                    <textarea
                      rows={3}
                      value={appInfoForm.about?.description || ''}
                      onChange={(e) => setAppInfoForm({
                        ...appInfoForm,
                        about: { ...appInfoForm.about, description: e.target.value }
                      })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Rasmiy Veb-Sayt
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.about?.website || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          about: { ...appInfoForm.about, website: e.target.value }
                        })}
                        placeholder="https://hr.ecos.uz"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Telegram Bot / Kanal
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.about?.telegram || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          about: { ...appInfoForm.about, telegram: e.target.value }
                        })}
                        placeholder="@ecosHR_bot"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Bog'lanish Telefoni
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.about?.phone || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          about: { ...appInfoForm.about, phone: e.target.value }
                        })}
                        placeholder="+998 90 123-45-67"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Yordam va Qo'llab-quvvatlash */}
                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
                    <HelpCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      2. Qo'llab-quvvatlash va Aloqa Markazi
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Xizmat Nomi
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.help?.support_title || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          help: { ...appInfoForm.help, support_title: e.target.value }
                        })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Ish Vaqti
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.help?.work_hours || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          help: { ...appInfoForm.help, work_hours: e.target.value }
                        })}
                        placeholder="Dushanba - Shanba, 09:00 - 18:00"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Call-Center Telefoni
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.help?.support_phone || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          help: { ...appInfoForm.help, support_phone: e.target.value }
                        })}
                        placeholder="+998 71 200-00-00"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Telegram Qo'llab-quvvatlash Havolasi
                      </label>
                      <input
                        type="text"
                        value={appInfoForm.help?.support_telegram || ''}
                        onChange={(e) => setAppInfoForm({
                          ...appInfoForm,
                          help: { ...appInfoForm.help, support_telegram: e.target.value }
                        })}
                        placeholder="https://t.me/ecoshr_support"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Ko'p so'raladigan savollar (FAQ) */}
                <div className="bg-white dark:bg-[#0c0f17] border border-slate-200/90 dark:border-white/[0.08] shadow-sm dark:shadow-none rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-amber-500" />
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        3. Ko‘p So‘raladigan Savol-Javoblar (FAQ)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const curFaqs = [...(appInfoForm.help?.faqs || [])];
                        curFaqs.push({ q: 'Yangi savol?', a: 'Javob matni...' });
                        setAppInfoForm({
                          ...appInfoForm,
                          help: { ...appInfoForm.help, faqs: curFaqs }
                        });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Yangi Savol Qo‘shish
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(appInfoForm.help?.faqs || []).map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] space-y-3 relative group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-500">#{idx + 1} Savol</span>
                          <button
                            type="button"
                            onClick={() => {
                              const curFaqs = [...(appInfoForm.help?.faqs || [])];
                              curFaqs.splice(idx, 1);
                              setAppInfoForm({
                                ...appInfoForm,
                                help: { ...appInfoForm.help, faqs: curFaqs }
                              });
                            }}
                            className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            O‘chirish
                          </button>
                        </div>
                        <input
                          type="text"
                          value={faq.q || ''}
                          onChange={(e) => {
                            const curFaqs = [...(appInfoForm.help?.faqs || [])];
                            curFaqs[idx] = { ...curFaqs[idx], q: e.target.value };
                            setAppInfoForm({
                              ...appInfoForm,
                              help: { ...appInfoForm.help, faqs: curFaqs }
                            });
                          }}
                          placeholder="Savol matni..."
                          className="w-full px-3.5 py-2 bg-white dark:bg-white/[0.04] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white font-bold focus:outline-none focus:border-indigo-500"
                        />
                        <textarea
                          rows={2}
                          value={faq.a || ''}
                          onChange={(e) => {
                            const curFaqs = [...(appInfoForm.help?.faqs || [])];
                            curFaqs[idx] = { ...curFaqs[idx], a: e.target.value };
                            setAppInfoForm({
                              ...appInfoForm,
                              help: { ...appInfoForm.help, faqs: curFaqs }
                            });
                          }}
                          placeholder="Batafsil javob matni..."
                          className="w-full px-3.5 py-2 bg-white dark:bg-white/[0.04] border border-slate-300 dark:border-white/[0.08] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 text-right">
                  <button
                    type="submit"
                    disabled={savingAppInfo}
                    className="px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-xl shadow-indigo-600/30 transition-all cursor-pointer flex items-center gap-2 ml-auto"
                  >
                    <Check className="w-4 h-4" />
                    {savingAppInfo ? "Saqlanmoqda..." : "Barcha O‘zgarishlarni Saqlash"}
                  </button>
                </div>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 1: ADD COMPANY */}
      {/* ──────────────────────────────────────────────────────── */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-[#0c0f17] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-2xl relative text-slate-900 dark:text-white">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Yangi Tashkilot Qo‘shish
            </h3>

            <form onSubmit={handleCreateCompany} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Tashkilot Nomi *</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: Orient Tech MCHJ"
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Subdomen / Kod</label>
                  <input
                    type="text"
                    placeholder="orient"
                    value={addForm.subdomain}
                    onChange={(e) => setAddForm({ ...addForm, subdomain: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">STIR / INN</label>
                  <input
                    type="text"
                    placeholder="308123456"
                    value={addForm.inn}
                    onChange={(e) => setAddForm({ ...addForm, inn: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Mas'ul Shaxs</label>
                  <input
                    type="text"
                    placeholder="Ism Familiya"
                    value={addForm.contactPerson}
                    onChange={(e) => setAddForm({ ...addForm, contactPerson: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Telefon</label>
                  <input
                    type="text"
                    placeholder="+998 90 123-45-67"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Tarif</label>
                  <select
                    value={addForm.plan}
                    onChange={(e) => {
                      const p = e.target.value;
                      const matchedPlan = (plans || []).find(item => item.id === p);
                      setAddForm({
                        ...addForm,
                        plan: p,
                        monthlyFee: matchedPlan ? matchedPlan.monthlyFee : (p === 'start' ? 1200000 : (p === 'pro' ? 2500000 : 4500000)),
                        employeeLimit: matchedPlan ? matchedPlan.employeeLimit : (p === 'start' ? 50 : (p === 'pro' ? 200 : 1000))
                      });
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-semibold"
                  >
                    {(plans && plans.length > 0 ? plans : [
                      { id: 'start', name: 'Start', employeeLimit: 50 },
                      { id: 'pro', name: 'Biznes Pro', employeeLimit: 200 },
                      { id: 'enterprise', name: 'Enterprise', employeeLimit: 1000 }
                    ]).map(pl => (
                      <option key={pl.id} value={pl.id}>
                        {pl.name} ({pl.employeeLimit >= 1000 ? 'Cheksiz' : `${pl.employeeLimit} xodim`})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Oylik To‘lov</label>
                  <input
                    type="number"
                    value={addForm.monthlyFee}
                    onChange={(e) => setAddForm({ ...addForm, monthlyFee: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Xodim Limiti</label>
                  <input
                    type="number"
                    value={addForm.employeeLimit}
                    onChange={(e) => setAddForm({ ...addForm, employeeLimit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/30 cursor-pointer"
                >
                  Qo‘shish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 2: EDIT COMPANY */}
      {/* ──────────────────────────────────────────────────────── */}
      {editCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-[#0c0f17] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-2xl relative text-slate-900 dark:text-white">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Tashkilotni Tahrirlash: {editCompany.name}
            </h3>

            <form onSubmit={handleUpdateCompany} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Tashkilot Nomi</label>
                <input
                  type="text"
                  required
                  value={editCompany.name}
                  onChange={(e) => setEditCompany({ ...editCompany, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Mas'ul Shaxs</label>
                  <input
                    type="text"
                    value={editCompany.contactPerson || ''}
                    onChange={(e) => setEditCompany({ ...editCompany, contactPerson: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Telefon</label>
                  <input
                    type="text"
                    value={editCompany.phone || ''}
                    onChange={(e) => setEditCompany({ ...editCompany, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/[0.08] border border-indigo-200/80 dark:border-indigo-500/20 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
                      <BadgePercent className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Biriktirilgan Tarif Rejasi (Oylik Obuna)</span>
                    </label>
                    <span className="px-2 py-0.5 rounded-md bg-white dark:bg-white/[0.08] text-indigo-600 dark:text-indigo-400 font-bold uppercase text-[10px] border border-indigo-100 dark:border-white/[0.08]">
                      Joriy: {editCompany.plan || 'pro'}
                    </span>
                  </div>
                  <select
                    value={editCompany.plan || 'pro'}
                    onChange={(e) => {
                      const p = e.target.value;
                      const matched = (plans || []).find(item => item.id === p);
                      setEditCompany({
                        ...editCompany,
                        plan: p,
                        monthlyFee: matched ? matched.monthlyFee : (p === 'start' ? 1200000 : (p === 'pro' ? 2500000 : 4500000)),
                        employeeLimit: matched ? matched.employeeLimit : (p === 'start' ? 50 : (p === 'pro' ? 200 : 1000))
                      });
                    }}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white font-bold outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {(plans && plans.length > 0 ? plans : [
                      { id: 'start', name: 'Start', monthlyFee: 1200000, employeeLimit: 50 },
                      { id: 'pro', name: 'Biznes Pro', monthlyFee: 2500000, employeeLimit: 200 },
                      { id: 'enterprise', name: 'Enterprise', monthlyFee: 4500000, employeeLimit: 1000 }
                    ]).map(pl => (
                      <option key={pl.id} value={pl.id}>
                        {pl.name} — {formatMoney(pl.monthlyFee)} so'm/oy ({pl.employeeLimit >= 1000 ? 'Cheksiz' : `${pl.employeeLimit} xodim`})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Oylik To‘lov (so'm)</label>
                    <input
                      type="number"
                      value={editCompany.monthlyFee || 0}
                      onChange={(e) => setEditCompany({ ...editCompany, monthlyFee: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/[0.1] rounded-xl text-indigo-600 dark:text-indigo-400 font-mono font-bold outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 text-[11px]">Xodim Limiti</label>
                    <input
                      type="number"
                      value={editCompany.employeeLimit || 0}
                      onChange={(e) => setEditCompany({ ...editCompany, employeeLimit: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Izoh / Eslatma</label>
                <textarea
                  rows={2}
                  value={editCompany.notes || ''}
                  onChange={(e) => setEditCompany({ ...editCompany, notes: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setEditCompany(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 3: ACCEPT PAYMENT */}
      {/* ──────────────────────────────────────────────────────── */}
      {paymentCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0c0f17] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-2xl relative text-slate-900 dark:text-white">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Obuna To‘lovini Qabul Qilish
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-semibold">
              Tashkilot: <span className="text-slate-900 dark:text-white font-bold">{paymentCompany.name}</span>
            </p>

            <form onSubmit={handleConfirmPayment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">To‘lov Summasi (so'm)</label>
                <input
                  type="number"
                  required
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-emerald-600 dark:text-emerald-400 font-mono font-bold text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Muddat</label>
                  <select
                    value={paymentForm.months}
                    onChange={(e) => {
                      const m = Number(e.target.value);
                      const base = paymentCompany.monthlyFee || 2500000;
                      setPaymentForm({
                        ...paymentForm,
                        months: m,
                        amount: base * m
                      });
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-bold"
                  >
                    <option value={1}>1 oyga</option>
                    <option value={3}>3 oyga (+5% chegirma)</option>
                    <option value={6}>6 oyga (+10% chegirma)</option>
                    <option value={12}>1 yilga (12 oy)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">To‘lov Usuli</label>
                  <select
                    value={paymentForm.method}
                    onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="Bank o'tkazmasi">Bank o'tkazmasi</option>
                    <option value="Payme Business">Payme Business</option>
                    <option value="Uzum Business">Uzum Business</option>
                    <option value="Naqd">Naqd pul / Kassa</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">To‘lov Eslatmasi</label>
                <input
                  type="text"
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[11px] leading-relaxed">
                ✓ Ushbu to‘lov saqlanganda, tashkilot hisobi avtomatik ravishda <b>FAOL</b> holatga o‘tkaziladi va obuna muddati tanlangan oylar soniga uzaytiriladi.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setPaymentCompany(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-600/30 cursor-pointer"
                >
                  To‘lovni Tasdiqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 4: BLOCK / UNBLOCK CONFIRMATION */}
      {/* ──────────────────────────────────────────────────────── */}
      {blockCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0c0f17] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-2xl relative text-slate-900 dark:text-white">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              {blockCompany.status === 'blocked' ? (
                <>
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Akkauntni Qayta Ochish (Faollashtirish)
                </>
              ) : (
                <>
                  <Ban className="w-5 h-5 text-rose-500" />
                  Tashkilot Akkauntini Bloklash
                </>
              )}
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Tashkilot: <span className="font-bold text-slate-900 dark:text-white">{blockCompany.name}</span>
            </p>

            {blockCompany.status !== 'blocked' && (
              <div className="space-y-2 mb-4 text-xs">
                <label className="block font-bold text-slate-700 dark:text-slate-300">
                  Bloklash Sababi (Mijoz kirganda ko‘rsatiladi):
                </label>
                <textarea
                  rows={3}
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Masalan: Oylik abonent to'lovi muddati 15 kundan ortiq kechiktirilganligi sababli vaqtincha to'xtatildi."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setBlockCompany(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
              >
                Bekor Qilish
              </button>
              <button
                type="button"
                onClick={handleConfirmToggleStatus}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-lg transition-all cursor-pointer ${
                  blockCompany.status === 'blocked'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                    : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
                }`}
              >
                {blockCompany.status === 'blocked' ? 'Akkauntni Ochish' : 'Bloklashni Tasdiqlash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 5: INVOICE / RECEIPT VIEWER */}
      {/* ──────────────────────────────────────────────────────── */}
      {viewInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            
            {/* Printable header */}
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-4">
              <div>
                <div className="text-xl font-black text-indigo-600 tracking-tight">ecosHR Cloud</div>
                <div className="text-xs text-slate-500 font-medium">Avtomatlashtirilgan Kadrlar & Boshqaruv Tizimi</div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg">
                  {viewInvoice.invoiceNo}
                </span>
                <div className="text-[11px] text-slate-400 mt-1 font-mono">{viewInvoice.date}</div>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-3.5 text-xs mb-6">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Mijoz Tashkilot:</div>
                <div className="text-sm font-black text-slate-900 mt-0.5">{viewInvoice.companyName}</div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-slate-600">
                <div>
                  <span className="font-semibold text-slate-500">To‘lov muddati:</span>
                  <div className="text-slate-900 font-bold mt-0.5">+{viewInvoice.months} oy ({viewInvoice.period})</div>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">To‘lov usuli:</span>
                  <div className="text-slate-900 font-bold mt-0.5">{viewInvoice.method}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">Jami To‘langan Summa:</span>
                <span className="text-xl font-black text-emerald-600 font-mono">
                  {formatMoney(viewInvoice.amount)}
                </span>
              </div>
            </div>

            {/* Stamp & Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                  ✓
                </div>
                <span className="font-semibold">To‘lov to‘liq tasdiqlandi (ecos.uz)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Chop etish</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewInvoice(null)}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer hover:bg-slate-800"
                >
                  Yopish
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 6: EDIT PLAN (TARIFNI TAHRIRLASH)                   */}
      {/* ──────────────────────────────────────────────────────── */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-[#0c0f17] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/[0.08] mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <BadgePercent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    Tarifni Tahrirlash: {editingPlan.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Oylik to'lov summasi, xodimlar limiti va tavsifini o'zgartirish
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Tarif Nomi
                  </label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Kichik Sarlavha
                  </label>
                  <input
                    type="text"
                    value={planForm.subtitle}
                    onChange={(e) => setPlanForm({ ...planForm, subtitle: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Oylik To'lov (so'm)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="50000"
                    value={planForm.monthlyFee}
                    onChange={(e) => setPlanForm({ ...planForm, monthlyFee: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-indigo-600 dark:text-indigo-400 font-mono font-bold focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                    Ko'rinishi: {formatMoney(planForm.monthlyFee)} so'm
                  </span>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Xodimlar Quota Limiti
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={planForm.employeeLimit}
                    onChange={(e) => setPlanForm({ ...planForm, employeeLimit: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {planForm.employeeLimit >= 1000 ? 'Cheksiz korxonalar uchun' : `${planForm.employeeLimit} tagacha xodim`}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tarif Qisqacha Tavsifi
                </label>
                <textarea
                  rows="2"
                  value={planForm.description}
                  onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tarif Imkoniyatlari (Har bir qatorda bittadan funksiya)
                </label>
                <textarea
                  rows="4"
                  value={planForm.featuresText}
                  onChange={(e) => setPlanForm({ ...planForm, featuresText: e.target.value })}
                  placeholder="50 tagacha xodim&#10;Face ID & Davomat tizimi&#10;Oylik tabel va hisobot"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Tarifni Saqlash</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 7: BIND COMPANY TO PLAN (TARIFGA BOG'LASH)          */}
      {/* ──────────────────────────────────────────────────────── */}
      {bindPlanData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-xl bg-white dark:bg-[#0c0f17] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-2xl relative max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/[0.08] mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-rose-600 text-white shadow-md shadow-indigo-600/25">
                  <BadgePercent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    Kompaniyani Oylik Tarifga Bog‘lash
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tashkilotga obuna tarifini biriktirish, oylik to'lov va xodimlar kvotasini o'rnatish
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBindPlanData(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBindPlan} className="space-y-4 text-xs">
              
              {/* 1. Tashkilotni tanlash */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  1. Qaysi Tashkilotni Bog‘lamoqchisiz?
                </label>
                <select
                  value={bindPlanData.companyId}
                  onChange={(e) => {
                    const cId = e.target.value;
                    const comp = companies.find(c => c.id === cId);
                    setBindPlanData({
                      ...bindPlanData,
                      companyId: cId,
                      companyName: comp?.name || ''
                    });
                  }}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-bold outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {companies.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.subdomain}.ecos.uz) — Joriy tarifi: {(c.plan || 'pro').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Tarif rejalarini vizual tanlash */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                  2. Biriktiriladigan Oylik Tarif Rejasini Tanlang:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(plans && plans.length > 0 ? plans : [
                    { id: 'start', name: 'Start', monthlyFee: 1200000, employeeLimit: 50, description: '50 xodim' },
                    { id: 'pro', name: 'Biznes Pro', monthlyFee: 2500000, employeeLimit: 200, description: '200 xodim' },
                    { id: 'enterprise', name: 'Enterprise', monthlyFee: 4500000, employeeLimit: 1000, description: 'Cheksiz xodim' }
                  ]).map((p) => {
                    const isSelected = bindPlanData.planId === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setBindPlanData({
                            ...bindPlanData,
                            planId: p.id,
                            monthlyFee: p.monthlyFee,
                            employeeLimit: p.employeeLimit
                          });
                        }}
                        className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 shadow-sm'
                            : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] hover:border-indigo-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`font-black text-xs uppercase ${
                            isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'
                          }`}>
                            {p.name}
                          </span>
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                            isSelected ? 'bg-indigo-600 text-white font-black' : 'border border-slate-300 dark:border-white/[0.2]'
                          }`}>
                            {isSelected ? '✓' : ''}
                          </span>
                        </div>
                        <div className="font-mono font-black text-slate-900 dark:text-white text-xs">
                          {formatMoney(p.monthlyFee)} <span className="text-[10px] font-normal text-slate-400">so'm</span>
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                          Limit: <b>{p.employeeLimit >= 1000 ? 'Cheksiz' : `${p.employeeLimit} xodim`}</b>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Oylik to'lov va xodimlar limiti sozlamasi */}
              <div className="grid grid-cols-2 gap-3.5 pt-1">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Oylik To‘lov (so'm)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="50000"
                    value={bindPlanData.monthlyFee}
                    onChange={(e) => setBindPlanData({ ...bindPlanData, monthlyFee: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-indigo-600 dark:text-indigo-400 font-mono font-bold focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block font-mono">
                    Format: {formatMoney(bindPlanData.monthlyFee)} so'm/oy
                  </span>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Xodimlar Quota Limiti
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={bindPlanData.employeeLimit}
                    onChange={(e) => setBindPlanData({ ...bindPlanData, employeeLimit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-300 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {bindPlanData.employeeLimit >= 1000 ? 'Cheksiz xodimlar' : `${bindPlanData.employeeLimit} tagacha xodim`}
                  </span>
                </div>
              </div>

              {/* Live Preview Box */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/[0.06] border border-indigo-200/60 dark:border-indigo-500/20 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                <span className="font-bold text-indigo-950 dark:text-indigo-300 block mb-0.5">ℹ️ Biriktirish tafsiloti:</span>
                Tanlangan korxona: <b>{companies.find(c => c.id === bindPlanData.companyId)?.name || 'Kompaniya'}</b> tashkiloti rasmiy ravishda <b>«{((plans || []).find(p => p.id === bindPlanData.planId)?.name || bindPlanData.planId).toUpperCase()}»</b> tarifiga o‘tkaziladi. Oylik hisoblash: <b>{formatMoney(bindPlanData.monthlyFee)} so‘m</b> va xodimlar ruxsati: <b>{bindPlanData.employeeLimit} nafar</b> deb belgilanadi.
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setBindPlanData(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Tarifga Bog‘lash va Saqlash</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
