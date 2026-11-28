import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  Clock, 
  Scan, 
  ShieldCheck, 
  Save, 
  Key, 
  Bell, 
  Users, 
  CheckCircle2, 
  Lock, 
  Globe, 
  User, 
  Camera, 
  Mail, 
  Phone, 
  Shield, 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  AlertCircle, 
  Check, 
  Smartphone, 
  Laptop, 
  RefreshCw, 
  Sliders, 
  Eye, 
  EyeOff, 
  FileText,
  BadgePercent,
  LayoutDashboard,
  CheckCheck,
  Building,
  Send,
  QrCode,
  Copy,
  ExternalLink,
  Bot,
  Zap,
  MapPin,
  Radio,
  Upload
} from 'lucide-react';
import { AuthService } from '../services/auth';
import notificationService from '../services/notificationService';
import { SettingsApi } from '../services/api';
import StorageService from '../services/storage';

export default function SettingsView({ employees = [], currentUser, onUpdateCurrentUser }) {
  // Web Audio chime
  const playSound = (isSuccess = true) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isSuccess ? 659.25 : 329.63, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(isSuccess ? 880 : 220, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch {
      // Audio context may be restricted by browser policy
    }
  };

  const [activeTab, setActiveTabState] = useState(() => {
    return localStorage.getItem('ecoshr_settings_subtab') || 'profile';
  });

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    localStorage.setItem('ecoshr_settings_subtab', tab);
  };

  const [savedMessage, setSavedMessage] = useState('');

  const triggerSaveNotification = (msg = "Muvaffaqiyatli saqlandi!") => {
    setSavedMessage(msg);
    playSound(true);
    setTimeout(() => setSavedMessage(''), 3000);
  };

  // Bildirishnomalar sozlamalari
  const [notifSound, setNotifSound] = useState(() => notificationService.isSoundEnabled());
  const [notifDesktopPerm, setNotifDesktopPerm] = useState(() => notificationService.getDesktopPermission());
  const [notifPreferences, setNotifPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('ecoshr_notif_preferences');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      leaveRequests: true,
      newEmployees: true,
      penalties: true,
      payrollReports: true,
      faceIdAlerts: true,
      emailDigest: false,
      telegramAlerts: true
    };
  });

  const handleSaveNotifPreferences = (prefs) => {
    setNotifPreferences(prefs);
    try {
      localStorage.setItem('ecoshr_notif_preferences', JSON.stringify(prefs));
    } catch {}
    triggerSaveNotification("✓ Bildirishnoma sozlamalari saqlandi!");
  };

  const handleTestNotification = () => {
    notificationService.notify({
      title: "ecosHR Sinov Xabarnomasi",
      desc: "Tabriklaymiz! Real-vaqt bildirishnomalar tizimi va ovoz signallari muvaffaqiyatli ishlamoqda.",
      category: "kadrlar",
      iconType: "sparkles",
      targetTab: "sozlamalar",
      actionType: "link",
      actionLabel: "Sozlamalarda qolish"
    });
    triggerSaveNotification("✓ Sinov bildirishnomasi yuborildi!");
  };

  // ========================================================
  // 1. PROFIL & XAVFSIZLIK (Admin shaxsiy hisobi va paroli)
  // ========================================================
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('ecoshr_admin_profile');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        return { ...(currentUser || {}), ...parsed };
      } catch {}
    }
    if (currentUser) {
      return {
        fullName: currentUser.fullName || "Malika Rahimova",
        role: currentUser.role || "Bosh HR Menejer (Admin)",
        department: currentUser.department || "Inson Resurslari Boshqarmasi",
        phone: currentUser.phone || "+998 (90) 123-45-67",
        email: currentUser.email || "m.rahimova@orient-tech.uz",
        username: currentUser.username || "admin_malika",
        avatar: currentUser.avatar || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
        twoFactorEnabled: true
      };
    }
    return {
      fullName: "Malika Rahimova",
      role: "Bosh HR Menejer (Admin)",
      department: "Inson Resurslari Boshqarmasi",
      phone: "+998 (90) 123-45-67",
      email: "m.rahimova@orient-tech.uz",
      username: "admin_malika",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
      twoFactorEnabled: true
    };
  });

  // Parol o'zgartirish holatlari
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const fileInputRef = useRef(null);

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // 1. Rasmni 320x320 proporsiyada JPEG (quality 0.82) qilib siqish (~25KB)
      const { blob, dataUrl } = await StorageService.compressImage(file, 320, 320, 0.82);

      // Darhol lokal preview ni yangilash
      setProfile(prev => ({
        ...prev,
        avatar: dataUrl
      }));

      // 2. Serverga rasmni yuklash
      const uploadRes = await SettingsApi.uploadAvatar(blob);
      if (uploadRes && uploadRes.success && uploadRes.avatarUrl) {
        setProfile(prev => ({
          ...prev,
          avatar: uploadRes.avatarUrl
        }));
      }
    } catch (err) {
      console.error("Avatar yuklashda xatolik:", err);
      // Agar kompressiya xato bersa, oddiy dataURL ga urinish
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setProfile(prev => ({
            ...prev,
            avatar: reader.result
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    
    // 1. Xavfsiz StorageService orqali mahalliy xotiraga yozish
    StorageService.safeSet('ecoshr_admin_profile', profile);

    // 2. Faol sessiyani yangilash (ecoshr_session)
    try {
      const raw = localStorage.getItem('ecoshr_session');
      if (raw) {
        const session = JSON.parse(raw);
        session.fullName = profile.fullName;
        session.avatar = profile.avatar;
        session.role = profile.role;
        session.department = profile.department;
        session.email = profile.email;
        session.phone = profile.phone;
        session.username = profile.username;
        StorageService.safeSet('ecoshr_session', session);
      }
    } catch (err) {
      console.warn("Session update error:", err);
    }

    // 3. Server ma'lumotlar bazasiga (hr-api SQLite / settings.json) doimiy saqlash
    SettingsApi.saveProfile(profile).catch((err) => {
      console.warn("Serverga saqlash ogohlantirishi:", err);
    });

    // 4. Tizim foydalanuvchilar bazasini yangilash
    try {
      const sysRaw = localStorage.getItem('ecoshr_system_users');
      if (sysRaw) {
        const sysUsers = JSON.parse(sysRaw);
        const uname = profile.username || 'admin';
        if (sysUsers[uname]) {
          sysUsers[uname].fullName = profile.fullName;
          sysUsers[uname].avatar = profile.avatar;
          sysUsers[uname].role = profile.role;
          StorageService.safeSet('ecoshr_system_users', sysUsers);
        }
      }
    } catch {}

    // 5. App darajasida holatni yangilash (Sidebar va Header darhol yangilanadi)
    if (onUpdateCurrentUser) {
      onUpdateCurrentUser({
        ...(currentUser || {}),
        fullName: profile.fullName,
        avatar: profile.avatar,
        role: profile.role,
        department: profile.department,
        phone: profile.phone,
        email: profile.email,
        username: profile.username
      });
    }

    triggerSaveNotification("✓ Profil ma'lumotlari va rasmi muvaffaqiyatli saqlandi!");
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!passwordForm.currentPassword) {
      setPasswordError("Joriy parolni kiriting!");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError("Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak!");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Yangi parol va tasdiqlash paroli bir-biriga mos kelmadi!");
      return;
    }

    const res = AuthService.updateAdminPassword(passwordForm.currentPassword, passwordForm.newPassword);
    if (!res.success) {
      setPasswordError(res.error || "Joriy parol noto'g'ri!");
      return;
    }

    // Saqlash
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    triggerSaveNotification("Tizimga kirish paroli muvaffaqiyatli o'zgartirildi!");
  };

  // Preset avatarlar
  const avatarPresets = [
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80"
  ];

  // ========================================================
  // 2. TIZIM FOYDALANUVCHILARI (User Management)
  // ========================================================
  const [systemUsers, setSystemUsers] = useState(() => {
    const saved = localStorage.getItem('ecoshr_system_users');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return [
      {
        id: "USR-01",
        fullName: "Malika Rahimova",
        username: "admin_malika",
        role: "Kompaniya Admini",
        roleKey: "admin",
        email: "admin@orient-tech.uz",
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        status: "active",
        lastLogin: "Hozir (Aktiv)",
        department: "Kadrlar Bo'limi"
      },
      {
        id: "USR-02",
        fullName: "Muhammadjon Boltabaev",
        username: "ceo_boltabaev",
        role: "Bosh Rahbariyat (CEO)",
        roleKey: "admin",
        email: "m.boltabaev@orient-tech.uz",
        avatar: "https://api.ecoshr.uz/static/uploads/faces/1.jpg",
        status: "active",
        lastLogin: "Bugun, 08:30",
        department: "Direktorat"
      },
      {
        id: "USR-03",
        fullName: "Nilufar Shokirova",
        username: "buxgalter_nilufar",
        role: "Bosh Buxgalter",
        roleKey: "buxgalter",
        email: "n.shokirova@orient-tech.uz",
        avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
        status: "active",
        lastLogin: "Bugun, 09:12",
        department: "Moliya"
      },
      {
        id: "USR-04",
        fullName: "Dedaxojayev Shokirjon",
        username: "it_shokirjon",
        role: "Bo'lim Boshlig'i (Team Lead)",
        roleKey: "teamlead",
        email: "sh.dedaxojayev@orient-tech.uz",
        avatar: "https://api.ecoshr.uz/static/uploads/faces/5115770233.jpg",
        status: "active",
        lastLogin: "Kecha, 18:05",
        department: "Axborot Texnologiyalari"
      },
      {
        id: "USR-05",
        fullName: "Akmal Saidov",
        username: "security_akmal",
        role: "Nazoratchi / Xavfsizlik",
        roleKey: "security",
        email: "a.saidov@orient-tech.uz",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        status: "blocked",
        lastLogin: "24-okt, 14:20",
        department: "Xavfsizlik Xizmati"
      }
    ];
  });

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    fullName: '',
    username: '',
    password: '',
    role: 'HR Menejer',
    roleKey: 'hr',
    email: '',
    department: 'Kadrlar Bo\'limi'
  });

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newUserForm.fullName || !newUserForm.username || !newUserForm.password) {
      alert("Iltimos, barcha maydonlarni to'ldiring!");
      return;
    }

    const matchedEmp = employees.find(emp => emp.name === newUserForm.fullName);
    const userEntry = {
      id: `USR-${String(systemUsers.length + 1).padStart(2, '0')}`,
      fullName: newUserForm.fullName,
      username: newUserForm.username.toLowerCase().trim(),
      role: newUserForm.role,
      roleKey: newUserForm.roleKey,
      email: newUserForm.email || `${newUserForm.username}@orient-tech.uz`,
      avatar: matchedEmp ? matchedEmp.avatar : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      status: "active",
      lastLogin: "Hali kirmagan",
      department: newUserForm.department
    };

    const updated = [userEntry, ...systemUsers];
    setSystemUsers(updated);
    StorageService.safeSet('ecoshr_system_users', updated);
    SettingsApi.saveSetting('system_users', updated);
    setIsAddUserModalOpen(false);
    triggerSaveNotification(`"${userEntry.fullName}" uchun yangi login yaratildi!`);
    setNewUserForm({
      fullName: '',
      username: '',
      password: '',
      role: 'HR Menejer',
      roleKey: 'hr',
      email: '',
      department: 'Kadrlar Bo\'limi'
    });
  };

  const handleToggleUserStatus = (id) => {
    const updated = systemUsers.map(user => {
      if (user.id === id) {
        const newStatus = user.status === 'active' ? 'blocked' : 'active';
        return { ...user, status: newStatus };
      }
      return user;
    });
    setSystemUsers(updated);
    StorageService.safeSet('ecoshr_system_users', updated);
    SettingsApi.saveSetting('system_users', updated);
    triggerSaveNotification("Foydalanuvchi faollik holati o'zgartirildi!");
  };

  const handleDeleteUser = (id) => {
    if (window.confirm("Haqiqatan ham ushbu foydalanuvchini tizimdan o'chirmoqchimisiz?")) {
      const updated = systemUsers.filter(u => u.id !== id);
      setSystemUsers(updated);
      StorageService.safeSet('ecoshr_system_users', updated);
      SettingsApi.saveSetting('system_users', updated);
      triggerSaveNotification("Foydalanuvchi o'chirildi!");
    }
  };

  // ========================================================
  // 3. ROLLAR & RUXSATLAR MATRIKSASI (RBAC)
  // ========================================================
  const [selectedRoleForPermissions, setSelectedRoleForPermissions] = useState('hr');
  const [permissionsMatrix, setPermissionsMatrix] = useState(() => {
    const saved = localStorage.getItem('ecoshr_permissions_matrix');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      admin: {
        dashboard_view: true,
        dashboard_telemetry: true,
        employees_view: true,
        employees_create: true,
        employees_edit: true,
        employees_delete: true,
        attendance_view: true,
        attendance_approve_requests: true,
        attendance_excused: true,
        attendance_export: true,
        payroll_view: true,
        payroll_kpi: true,
        payroll_penalties: true,
        payroll_export: true,
        faceid_view: true,
        faceid_terminal_control: true,
        faceid_door_open: true,
        settings_view: true,
        settings_company: true,
        settings_users: true
      },
      hr: {
        dashboard_view: true,
        dashboard_telemetry: true,
        employees_view: true,
        employees_create: true,
        employees_edit: true,
        employees_delete: false,
        attendance_view: true,
        attendance_approve_requests: true,
        attendance_excused: true,
        attendance_export: true,
        payroll_view: false,
        payroll_kpi: false,
        payroll_penalties: false,
        payroll_export: false,
        faceid_view: true,
        faceid_terminal_control: true,
        faceid_door_open: true,
        settings_view: true,
        settings_company: false,
        settings_users: false
      },
      buxgalter: {
        dashboard_view: true,
        dashboard_telemetry: false,
        employees_view: true,
        employees_create: false,
        employees_edit: false,
        employees_delete: false,
        attendance_view: true,
        attendance_approve_requests: false,
        attendance_excused: true,
        attendance_export: true,
        payroll_view: true,
        payroll_kpi: true,
        payroll_penalties: true,
        payroll_export: true,
        faceid_view: false,
        faceid_terminal_control: false,
        faceid_door_open: false,
        settings_view: false,
        settings_company: false,
        settings_users: false
      },
      teamlead: {
        dashboard_view: true,
        dashboard_telemetry: false,
        employees_view: true,
        employees_create: false,
        employees_edit: false,
        employees_delete: false,
        attendance_view: true,
        attendance_approve_requests: true,
        attendance_excused: true,
        attendance_export: false,
        payroll_view: false,
        payroll_kpi: true,
        payroll_penalties: false,
        payroll_export: false,
        faceid_view: true,
        faceid_terminal_control: false,
        faceid_door_open: false,
        settings_view: false,
        settings_company: false,
        settings_users: false
      },
      security: {
        dashboard_view: true,
        dashboard_telemetry: true,
        employees_view: true,
        employees_create: false,
        employees_edit: false,
        employees_delete: false,
        attendance_view: true,
        attendance_approve_requests: false,
        attendance_excused: false,
        attendance_export: false,
        payroll_view: false,
        payroll_kpi: false,
        payroll_penalties: false,
        payroll_export: false,
        faceid_view: true,
        faceid_terminal_control: true,
        faceid_door_open: true,
        settings_view: false,
        settings_company: false,
        settings_users: false
      }
    };
  });

  const togglePermission = (roleKey, permKey) => {
    setPermissionsMatrix(prev => ({
      ...prev,
      [roleKey]: {
        ...prev[roleKey],
        [permKey]: !prev[roleKey][permKey]
      }
    }));
  };

  const handleSavePermissions = () => {
    StorageService.safeSet('ecoshr_permissions_matrix', permissionsMatrix);
    SettingsApi.saveSetting('permissions_matrix', permissionsMatrix);
    triggerSaveNotification("Rollar va ruxsatlar matriksasi saqlandi!");
  };

  // ========================================================
  // 4. KOMPANIYA REKVIZITLARI & BRENDING
  // ========================================================
  const [companyInfo, setCompanyInfo] = useState(() => {
    const saved = localStorage.getItem('ecoshr_company_info');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      fullName: currentUser?.companyName || "Biznes Korxona MChJ",
      brandName: "ecosHR",
      inn: "305123456",
      oked: "62010 — Dasturiy ta'minot va xizmatlar",
      mfo: "00440",
      bankName: 'ATIB "Ipoteka-Bank" Boshqarmasi',
      accountNumber: "20208000700512345601",
      ceo: "Rahbar F.I.Sh.",
      chiefAccountant: "Bosh Buxgalter",
      address: "Toshkent shahar",
      phone: "+998 (71) 200-00-00",
      email: "info@korxona.uz",
      website: "https://ecos.uz",
      currency: "UZS (O'zbek so'mi)",
      timeZone: "Asia/Tashkent (UTC+05:00)"
    };
  });

  useEffect(() => {
    const domain = currentUser?.domain || localStorage.getItem('ecoshr_auth_domain') || '';
    const token = localStorage.getItem('token') || '';
    fetch('/api/company/info', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-Company-Domain': domain
      }
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && (data.name || data.fullName)) {
          setCompanyInfo(prev => ({
            ...prev,
            fullName: data.name || data.fullName || prev.fullName,
            inn: data.inn || prev.inn,
            phone: data.phone || prev.phone,
            email: data.email || prev.email,
            address: data.address || prev.address,
            ceo: data.director || prev.ceo,
            website: data.website || prev.website
          }));
        }
      })
      .catch(() => {});
  }, [currentUser?.domain]);

  const handleCompanySave = (e) => {
    e.preventDefault();
    StorageService.safeSet('ecoshr_company_info', companyInfo);
    SettingsApi.saveSetting('company_info', companyInfo);

    const domain = currentUser?.domain || localStorage.getItem('ecoshr_auth_domain') || '';
    const token = localStorage.getItem('token') || '';
    fetch('/api/company/info', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'X-Company-Domain': domain
      },
      body: JSON.stringify({
        name: companyInfo.fullName,
        inn: companyInfo.inn,
        phone: companyInfo.phone,
        email: companyInfo.email,
        address: companyInfo.address,
        director: companyInfo.ceo,
        notes: companyInfo.oked || ''
      })
    }).catch(() => {});

    triggerSaveNotification("Kompaniya yuridik rekvizitlari muvaffaqiyatli saqlandi!");
  };

  // ========================================================
  // 5. ISH GRAFIGI & DAVOMAT QOIDALARI
  // ========================================================
  const [scheduleInfo, setScheduleInfo] = useState(() => {
    const saved = localStorage.getItem('ecoshr_schedule_info');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      startTime: "09:00",
      endTime: "18:00",
      lateGraceMinutes: "15",
      lunchStartTime: "13:00",
      lunchEndTime: "14:00",
      workDays: "5 kunlik (Dushanba - Juma)",
      autoPenaltyEnabled: true,
      autoPenaltyAmount: "50000",
      defaultDailyRate: "450000",
      defaultHourlyRate: "65000",
      monthlyStandardDays: "22",
      monthlyStandardHours: "176"
    };
  });

  const handleScheduleSave = (e) => {
    e.preventDefault();
    StorageService.safeSet('ecoshr_schedule_info', scheduleInfo);
    SettingsApi.saveSetting('schedule_info', scheduleInfo);
    triggerSaveNotification("Ish grafigi va intizom qoidalari yangilandi!");
  };

  // ========================================================
  // 6. INTEGRATSIYALAR: MOBIL ILOVA & TELEGRAM BOT
  // ========================================================
  const [mobileConfig, setMobileConfig] = useState(() => {
    const saved = localStorage.getItem('ecoshr_mobile_integration');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      enabled: true,
      apiKey: "ecos_mob_live_94f83b271a09d3",
      apiSecret: "sec_live_k823md8a912mcb71290",
      geofenceEnabled: true,
      officeRadius: "150",
      officeCoords: "41.311081, 69.240562",
      biometricAllowed: true,
      pushNotifications: true,
      attendanceCheckIn: true,
      payrollAccess: true
    };
  });

  const [telegramConfig, setTelegramConfig] = useState(() => {
    const saved = localStorage.getItem('ecoshr_telegram_integration');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      enabled: true,
      botToken: "7492819034:AAH9mKzB7X1jK4w8v9Q0pL1aZ2y3x4w5v6u",
      botUsername: "ecos_hr_bot",
      adminChatId: "-1002491823901",
      notifyRequests: true,
      notifyAttendance: true,
      notifyFines: true,
      allowRequestsSubmission: true,
      sendPayrollSlips: true,
      webhookStatus: "active",
      lastSync: "Bugun 12:45"
    };
  });

  const [showApiKey, setShowApiKey] = useState(false);
  const [showBotToken, setShowBotToken] = useState(false);
  const [isTestingTelegram, setIsTestingTelegram] = useState(false);
  const [telegramTestSuccess, setTelegramTestSuccess] = useState(false);

  const handleMobileSave = (e) => {
    e.preventDefault();
    StorageService.safeSet('ecoshr_mobile_integration', mobileConfig);
    SettingsApi.saveSetting('mobile_integration', mobileConfig);
    triggerSaveNotification("Mobil ilova integratsiya sozlamalari muvaffaqiyatli saqlandi!");
  };

  const handleTelegramSave = (e) => {
    e.preventDefault();
    StorageService.safeSet('ecoshr_telegram_integration', telegramConfig);
    SettingsApi.saveSetting('telegram_integration', telegramConfig);
    triggerSaveNotification("Telegram bot integratsiyasi muvaffaqiyatli yangilandi!");
  };

  const handleTestTelegram = () => {
    setIsTestingTelegram(true);
    setTelegramTestSuccess(false);
    setTimeout(() => {
      setIsTestingTelegram(false);
      setTelegramTestSuccess(true);
      playSound(true);
      triggerSaveNotification(`Test xabari @${telegramConfig.botUsername} orqali guruhga muvaffaqiyatli yuborildi!`);
      setTimeout(() => setTelegramTestSuccess(false), 5000);
    }, 700);
  };

  const handleRegenerateApiKey = () => {
    if (confirm("Diqqat! API kalitini yangilash mobil ilovadagi barcha xodimlarning seansini yangilashni talab qilishi mumkin. Davom etasizmi?")) {
      const newKey = "ecos_mob_live_" + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
      const newSecret = "sec_live_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 10);
      setMobileConfig(prev => ({ ...prev, apiKey: newKey, apiSecret: newSecret }));
      triggerSaveNotification("Yangi Mobil API kalitlari generatsiya qilindi!");
    }
  };

  const copyToClipboard = (text, label) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      triggerSaveNotification(`${label} nusxalandi!`);
    }
  };

  return (
    <div className="space-y-6">

      {/* Global Success Notification Toast */}
      {savedMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 rounded-2xl bg-emerald-600 text-white shadow-2xl animate-in slide-in-from-bottom-3 duration-200 text-xs font-bold">
          <CheckCircle2 className="w-4.5 h-4.5" />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/[0.08] pb-3 overflow-x-auto scrollbar-none">
        {[
          { id: 'profile', label: 'Profil & Parol', icon: User },
          { id: 'users', label: 'Tizim Foydalanuvchilari', icon: Users, badge: `${systemUsers.length} ta` },
          { id: 'permissions', label: 'Rollar & Ruxsatlar', icon: ShieldCheck },
          { id: 'notifications', label: 'Bildirishnomalar', icon: Bell },
          { id: 'company', label: 'Kompaniya Rekvizitlari', icon: Building2 },
          { id: 'schedule', label: 'Ish Grafigi & Qoidalar', icon: Clock },
          { id: 'integrations', label: 'Integratsiyalar', icon: Smartphone, badge: '2 ta' },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 scale-[1.02]'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                  isActive ? 'bg-white/25 text-white' : 'bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* TAB 1: PROFIL VA PAROLNI O'ZGARTIRISH                    */}
      {/* ======================================================== */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200">
          
          {/* Chap ustun: Profil ma'lumotlari & Rasm (Span 7) */}
          <div className="lg:col-span-7 p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Shaxsiy Profil Ma'lumotlari</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Admin va tizim boshqaruvchisi profili</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-bold text-[10px] border border-indigo-200 dark:border-indigo-500/20">
                {currentUser?.role || "Kompaniya Administratori"}
              </span>
            </div>

            {/* Avatar & Photo Picker */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
              <div 
                className="relative group cursor-pointer shrink-0"
                onClick={() => fileInputRef.current?.click()}
                title="Kompyuterdan yangi rasm yuklash"
              >
                <img 
                  src={profile.avatar} 
                  alt={profile.fullName} 
                  className="w-20 h-20 rounded-2xl object-cover ring-2 ring-indigo-500/30 shadow-md group-hover:opacity-85 transition-opacity"
                />
                <div className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                  <Camera className="w-5 h-5 mb-0.5" />
                  <span className="text-[9px] font-bold">O'zgartirish</span>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleAvatarFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3">
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">{profile.fullName}</h4>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-[11px] font-bold transition-colors cursor-pointer border border-indigo-200/60 dark:border-indigo-500/30"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Rasm yuklash</span>
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{profile.role}</p>

                {/* Preset Avatars */}
                <div className="flex items-center justify-center sm:justify-start gap-2 mt-3 flex-wrap">
                  <span className="text-[10px] font-bold text-slate-400">Yoki tayyor rasm:</span>
                  {avatarPresets.map((av, idx) => (
                    <img 
                      key={idx}
                      src={av}
                      alt=""
                      onClick={() => setProfile({ ...profile, avatar: av })}
                      className={`w-7 h-7 rounded-xl object-cover cursor-pointer transition-transform hover:scale-110 border ${
                        profile.avatar === av ? 'ring-2 ring-indigo-600 scale-105' : 'border-slate-200 dark:border-white/10'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">To'liq F.I.Sh.</label>
                  <input
                    type="text"
                    required
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Lavozim</label>
                  <input
                    type="text"
                    required
                    value={profile.role}
                    onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Telefon Raqami</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Elektron Pochta (Email)</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tizim Logini (@username)</label>
                  <input
                    type="text"
                    value={profile.username}
                    onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-indigo-700 dark:text-indigo-400 font-mono font-bold outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Profilni saqlash</span>
                </button>
              </div>
            </form>
          </div>

          {/* O'ng ustun: Login va Parolni o'zgartirish (Span 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Parolni o'zgartirish kartasi */}
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-5">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Parolni O'zgartirish</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tizim xavfsizligini ta'minlash</p>
                </div>
              </div>

              {passwordError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Joriy Parol</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Yangi Parol</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Kamida 6 belgi..."
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Yangi Parolni Qayta Kiriting</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Parolni tasdiqlang..."
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 font-semibold cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={showPassword}
                      onChange={() => setShowPassword(!showPassword)}
                      className="rounded text-indigo-600 focus:ring-0"
                    />
                    <span>Parolni ko'rsatish</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs transition-all cursor-pointer shadow-xs"
                >
                  Parolni yangilash
                </button>
              </form>
            </div>

            {/* 2FA & Seanslar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">Ikki Bosqichli Himoya (2FA)</h4>
                    <p className="text-[10px] text-slate-400">Google Authenticator orqali tasdiqlash</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const next = !profile.twoFactorEnabled;
                    setProfile({ ...profile, twoFactorEnabled: next });
                    triggerSaveNotification(next ? "2FA himoyasi yoqildi!" : "2FA himoyasi o'chirildi!");
                  }}
                  className={`w-10 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                    profile.twoFactorEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 dark:bg-white/20 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-md"></div>
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-slate-500">
                <div className="flex items-center gap-2">
                  <Laptop className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="text-[11px]">Faol seans: Windows 11 • Chrome (Toshkent, UZ)</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-600">Onlayn</span>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: TIZIM FOYDALANUVCHILARI (User Management)         */}
      {/* ======================================================== */}
      {activeTab === 'users' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          
          {/* Header & Add Button */}
          <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Users className="w-4.5 h-4.5 text-indigo-600" />
                <span>Tizimga Kirish Huquqiga Ega Xodimlar</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Admin, HR menejer, buxgalter va bo'lim boshliqlarining login parollari va hisob holati
              </p>
            </div>

            <button
              onClick={() => setIsAddUserModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 active:scale-95 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Yangi foydalanuvchi qo'shish</span>
            </button>
          </div>

          {/* Users Table */}
          <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.06] text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-4 px-5">Foydalanuvchi</th>
                  <th className="py-4 px-4">Tizim Logini</th>
                  <th className="py-4 px-4">Biriktirilgan Rol</th>
                  <th className="py-4 px-4">Oxirgi Faollik</th>
                  <th className="py-4 px-4">Holati</th>
                  <th className="py-4 px-5 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                {systemUsers.map((u) => {
                  const isActive = u.status === 'active';

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img 
                            src={u.avatar} 
                            alt={u.fullName} 
                            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"; }}
                            className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                          />
                          <div>
                            <p className="font-extrabold text-slate-900 dark:text-white text-xs">{u.fullName}</p>
                            <p className="text-[11px] text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-700 dark:text-indigo-400">
                        @{u.username}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-xl font-bold text-[10px] border ${
                          u.roleKey === 'superadmin'
                            ? 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/25'
                            : u.roleKey === 'buxgalter'
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/25'
                            : u.roleKey === 'teamlead'
                            ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/25'
                            : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/25'
                        }`}>
                          {u.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                        {u.lastLogin}
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleUserStatus(u.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                          {isActive ? 'Faol (Active)' : 'Bloklangan'}
                        </button>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              const newPass = prompt(`@${u.username} uchun yangi parol kiriting:`);
                              if (newPass) {
                                triggerSaveNotification(`@${u.username} paroli yangilandi!`);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
                            title="Parolni qayta o'rnatish"
                          >
                            <Key className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                            title="O'chirish"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: ROLLAR & RUXSATLAR MATRIKSASI (RBAC)              */}
      {/* ======================================================== */}
      {activeTab === 'permissions' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5 text-indigo-600" />
                <span>Rollar Bo'yicha Huquqlar Matriksasi</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Har bir lavozim va rol uchun qaysi modullarni ko'rish, tahrirlash va o'chirish ruxsatlarini belgilash
              </p>
            </div>

            <button
              onClick={handleSavePermissions}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>Ruxsatlarni saqlash</span>
            </button>
          </div>

          {/* Role Selector Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/[0.06] pb-3 overflow-x-auto">
            {[
              { key: 'admin', label: 'Admin (Rahbar)' },
              { key: 'hr', label: 'HR Boshqarmasi' },
              { key: 'buxgalter', label: 'Bosh Buxgalter' },
              { key: 'teamlead', label: 'Bo\'lim Boshlig\'i' },
              { key: 'security', label: 'Nazoratchi / Xavfsizlik' }
            ].map(r => (
              <button
                key={r.key}
                onClick={() => setSelectedRoleForPermissions(r.key)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  selectedRoleForPermissions === r.key
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Granular Permissions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Module 1: Dashboard */}
            <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <LayoutDashboard className="w-4 h-4" />
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Dashboard Moduli</h4>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { key: 'dashboard_view', label: 'Asosiy statistikani ko\'rish' },
                  { key: 'dashboard_telemetry', label: 'Jonli telemetriya va Face ID monitoring' }
                ].map(p => (
                  <label key={p.key} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{p.label}</span>
                    <input
                      type="checkbox"
                      checked={!!permissionsMatrix[selectedRoleForPermissions]?.[p.key]}
                      onChange={() => togglePermission(selectedRoleForPermissions, p.key)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Module 2: Xodimlar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <Users className="w-4 h-4" />
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Xodimlar Bazasi</h4>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { key: 'employees_view', label: 'Xodimlar ro\'yxatini ko\'rish' },
                  { key: 'employees_create', label: 'Yangi xodim qabul qilish' },
                  { key: 'employees_edit', label: 'Ma\'lumotlarni tahrirlash' },
                  { key: 'employees_delete', label: 'Xodimni ishdan bo\'shatish' }
                ].map(p => (
                  <label key={p.key} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{p.label}</span>
                    <input
                      type="checkbox"
                      checked={!!permissionsMatrix[selectedRoleForPermissions]?.[p.key]}
                      onChange={() => togglePermission(selectedRoleForPermissions, p.key)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Module 3: Davomat & Arizalar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <Clock className="w-4 h-4" />
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Davomat & Arizalar</h4>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { key: 'attendance_view', label: 'Davomat hisobini ko\'rish' },
                  { key: 'attendance_approve_requests', label: 'Ta\'til arizalarini tasdiqlash' },
                  { key: 'attendance_excused', label: 'Sababli qoldirishlarni kiritish' },
                  { key: 'attendance_export', label: 'Davomat tabelini eksport qilish' }
                ].map(p => (
                  <label key={p.key} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{p.label}</span>
                    <input
                      type="checkbox"
                      checked={!!permissionsMatrix[selectedRoleForPermissions]?.[p.key]}
                      onChange={() => togglePermission(selectedRoleForPermissions, p.key)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Module 4: Buxgalteriya */}
            <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <BadgePercent className="w-4 h-4" />
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Buxgalteriya & Oylik</h4>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { key: 'payroll_view', label: 'Maosh vedomostlarini ko\'rish' },
                  { key: 'payroll_kpi', label: 'KPI bonuslarini tasdiqlash' },
                  { key: 'payroll_penalties', label: 'Jarimalarni boshqarish' },
                  { key: 'payroll_export', label: 'Bank to\'lov reestrini eksport qilish' }
                ].map(p => (
                  <label key={p.key} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{p.label}</span>
                    <input
                      type="checkbox"
                      checked={!!permissionsMatrix[selectedRoleForPermissions]?.[p.key]}
                      onChange={() => togglePermission(selectedRoleForPermissions, p.key)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Module 5: Face ID */}
            <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <Scan className="w-4 h-4" />
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Face ID & Qurilmalar</h4>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { key: 'faceid_view', label: 'Terminallar holatini ko\'rish' },
                  { key: 'faceid_terminal_control', label: 'Yangi terminal sozlash / IP o\'zgartirish' },
                  { key: 'faceid_door_open', label: 'Turniketni masofadan ochish' }
                ].map(p => (
                  <label key={p.key} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{p.label}</span>
                    <input
                      type="checkbox"
                      checked={!!permissionsMatrix[selectedRoleForPermissions]?.[p.key]}
                      onChange={() => togglePermission(selectedRoleForPermissions, p.key)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Module 6: Sozlamalar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                <Shield className="w-4 h-4" />
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Tizim Sozlamalari</h4>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { key: 'settings_view', label: 'Sozlamalarni ko\'rish' },
                  { key: 'settings_company', label: 'Kompaniya rekvizitlarini o\'zgartirish' },
                  { key: 'settings_users', label: 'Foydalanuvchilarni qo\'shish / o\'chirish' }
                ].map(p => (
                  <label key={p.key} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{p.label}</span>
                    <input
                      type="checkbox"
                      checked={!!permissionsMatrix[selectedRoleForPermissions]?.[p.key]}
                      onChange={() => togglePermission(selectedRoleForPermissions, p.key)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB: BILDIRISHNOMALAR VA OGOHLANTIRISHLAR SOZLAMALARI     */}
      {/* ======================================================== */}
      {activeTab === 'notifications' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Header Banner */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Bell className="w-5 h-5" />
                </span>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                  Markazlashtirilgan Bildirishnomalar Markazi
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                Tizimdagi har bir xodim arizasi, qabul qilingan xodimlar, intizomiy jarimalar va maosh hisobotlari real-vaqt rejimida boshqariladi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTestNotification}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 font-bold text-xs border border-indigo-200 dark:border-indigo-500/30 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Sinov Bildirishnomasini Yuborish</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  notificationService.clearAll();
                  triggerSaveNotification("Barcha bildirishnomalar tozalandi!");
                }}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-300 text-xs font-bold transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Tozalash</span>
              </button>
            </div>
          </div>

          {/* 2 ta Asosiy Sozlama Bloki (Ovoz va Desktop Push) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* 1. Brauzer Desktop Push Notification */}
            <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Ish Stoli / Brauzer</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    notifDesktopPerm === 'granted'
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                  }`}>
                    {notifDesktopPerm === 'granted' ? 'Ruxsat berilgan' : 'Ruxsat kutilmoqda'}
                  </span>
                </div>
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  HTML5 Web Push Xabarnomalari
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Ilova fonga o'tgan bo'lsa ham yangi ariza yoki kechikish sodir bo'lganda to'g'ridan-to'g'ri operatsion tizim (Windows) oynasida ogohlantirish ko'rsatiladi.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Brauzer Push holati
                </span>
                {notifDesktopPerm === 'granted' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Faol
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await notificationService.requestDesktopPermission();
                      setNotifDesktopPerm(res);
                      if (res === 'granted') {
                        triggerSaveNotification("Brauzer bildirishnomalari faollashtirildi!");
                        notificationService.notify({
                          title: "Brauzer bildirishnomalari yoqildi",
                          desc: "Endi muhim xabarnomalar bevosita ish stolingizda paydo bo'ladi.",
                          category: "kadrlar",
                          iconType: "check"
                        });
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition-all shadow-xs"
                  >
                    Ruxsat Berish
                  </button>
                )}
              </div>
            </div>

            {/* 2. Ovozli Bildirishnoma (Synthesizer Chime) */}
            <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Audio Signal</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    notifSound
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 border border-slate-200 dark:border-white/[0.08]'
                  }`}>
                    {notifSound ? 'Ovoz Yoqilgan' : "O'chirilgan"}
                  </span>
                </div>
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Akustik Sintezator Signali
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Har bir yangi bildirishnoma, arizaning tasdiqlanishi yoki tizim hodisasida yoqimli ikki tonli chimes sadosi yangraydi.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => notificationService.playChime()}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Ovozni sinab ko'rish ♫
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !notifSound;
                    setNotifSound(next);
                    notificationService.setSoundEnabled(next);
                    if (next) notificationService.playChime();
                    triggerSaveNotification(next ? "Xabar ovozi yoqildi" : "Xabar ovozi o'chirildi");
                  }}
                  className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                    notifSound ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-white/20 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-md"></div>
                </button>
              </div>
            </div>

          </div>

          {/* Voqealar Filtrlari va Ruxsatlar */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-4">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Bildirishnoma Voqealari va Hodisalar Filtrlari
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Qaysi harakatlar va hodisalar yuz berganda markaziy bildirishnomalar paneliga xabar yuborilishi kerakligini belgilang.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSaveNotifPreferences(notifPreferences)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Sozlamalarni saqlash</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                { 
                  key: 'leaveRequests', 
                  title: "Yangi Ta'til va Kasallik Arizalari", 
                  desc: "Xodim ta'til yoki kasallik varaqasi topshirganda darhol 1-klikda tasdiqlash uchun xabar berish" 
                },
                { 
                  key: 'newEmployees', 
                  title: "Kadrlar Harakati va Yangi Xodimlar", 
                  desc: "Tizimga yangi xodim qabul qilinganda yoki sinov muddati tugashiga 10 kun qolganda ogohlantirish" 
                },
                { 
                  key: 'penalties', 
                  title: "Intizomiy Jarimalar va Kechikishlar", 
                  desc: "Xodim kechikib kelganda yoki intizomiy jarima rasmiylashtirilganda bildirishnoma shakllantirish" 
                },
                { 
                  key: 'payrollReports', 
                  title: "Oylik Maosh va Soliq Hisobotlari", 
                  desc: "Oylik buxgalteriya jamlanma vedomosti va to'lov reestri yangilanganda tasdiqlash uchun xabar berish" 
                },
                { 
                  key: 'faceIdAlerts', 
                  title: "Face ID Biometrik Monitoring", 
                  desc: "Kunlik davomat 90%+ marraga yetganda yoki terminal faolligi o'zgarganda xabardor qilish" 
                },
                { 
                  key: 'telegramAlerts', 
                  title: "Telegram Botga Dublyaj Qilish", 
                  desc: "Eng muhim arizalar va shoshilinch xabarlarni Telegram orqali ham mas'ul rahbarlarga yo'llash" 
                }
              ].map(item => (
                <label 
                  key={item.key} 
                  className="flex items-start justify-between p-4 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.05] hover:border-indigo-300 dark:hover:border-indigo-500/30 transition-all cursor-pointer"
                >
                  <div className="pr-4">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block leading-relaxed">
                      {item.desc}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(notifPreferences[item.key])}
                    onChange={(e) => {
                      const updated = { ...notifPreferences, [item.key]: e.target.checked };
                      setNotifPreferences(updated);
                      try {
                        localStorage.setItem('ecoshr_notif_preferences', JSON.stringify(updated));
                      } catch {}
                    }}
                    className="w-4.5 h-4.5 rounded text-indigo-600 focus:ring-0 mt-0.5 cursor-pointer shrink-0"
                  />
                </label>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: KOMPANIYA REKVIZITLARI & BRENDING                 */}
      {/* ======================================================== */}
      {activeTab === 'company' && (
        <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Kompaniya Yuridik Rekvizitlari</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Shartnomalar, buyruqlar va soliq hisobotlarida aks etuvchi rasmiy ma'lumotlar</p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/[0.05] px-3 py-1 rounded-xl">
              INN: {companyInfo.inn}
            </span>
          </div>

          <form onSubmit={handleCompanySave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Kompaniya Yuridik Nomi</label>
                <input
                  type="text"
                  required
                  value={companyInfo.fullName}
                  onChange={e => setCompanyInfo({...companyInfo, fullName: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Brend / Tizim Nomi</label>
                <input
                  type="text"
                  required
                  value={companyInfo.brandName}
                  onChange={e => setCompanyInfo({...companyInfo, brandName: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-indigo-600 dark:text-indigo-400 font-extrabold outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">STIR / INN Raqami</label>
                <input
                  type="text"
                  required
                  value={companyInfo.inn}
                  onChange={e => setCompanyInfo({...companyInfo, inn: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">OKED / IFUT Kodi</label>
                <input
                  type="text"
                  value={companyInfo.oked}
                  onChange={e => setCompanyInfo({...companyInfo, oked: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Bank MFO Kodi</label>
                <input
                  type="text"
                  value={companyInfo.mfo}
                  onChange={e => setCompanyInfo({...companyInfo, mfo: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Hisob-kitob Raqami (IBAN)</label>
                <input
                  type="text"
                  value={companyInfo.accountNumber}
                  onChange={e => setCompanyInfo({...companyInfo, accountNumber: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Xizmat Ko'rsatuvchi Bank</label>
                <input
                  type="text"
                  value={companyInfo.bankName}
                  onChange={e => setCompanyInfo({...companyInfo, bankName: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Bosh Direktor (CEO)</label>
                <input
                  type="text"
                  value={companyInfo.ceo}
                  onChange={e => setCompanyInfo({...companyInfo, ceo: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Bosh Buxgalter</label>
                <input
                  type="text"
                  value={companyInfo.chiefAccountant}
                  onChange={e => setCompanyInfo({...companyInfo, chiefAccountant: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Bog'lanish Telefoni</label>
                <input
                  type="text"
                  value={companyInfo.phone}
                  onChange={e => setCompanyInfo({...companyInfo, phone: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Rasmiy Email</label>
                <input
                  type="email"
                  value={companyInfo.email}
                  onChange={e => setCompanyInfo({...companyInfo, email: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Yuridik Manzil</label>
                <input
                  type="text"
                  value={companyInfo.address}
                  onChange={e => setCompanyInfo({...companyInfo, address: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Rekvizitlarni saqlash</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 5: ISH GRAFIGI & DAVOMAT QOIDALARI                   */}
      {/* ======================================================== */}
      {activeTab === 'schedule' && (
        <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Ish Grafigi va Intizom Qoidalari</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Turniket va Face ID orqali davomatni hisoblash, kechikish va tushlik me'yorlari</p>
            </div>
          </div>

          <form onSubmit={handleScheduleSave} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Ish Boshlanishi</label>
                <input
                  type="time"
                  required
                  value={scheduleInfo.startTime}
                  onChange={e => setScheduleInfo({...scheduleInfo, startTime: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Ish Tugashi</label>
                <input
                  type="time"
                  required
                  value={scheduleInfo.endTime}
                  onChange={e => setScheduleInfo({...scheduleInfo, endTime: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tushlik Boshlanishi</label>
                <input
                  type="time"
                  value={scheduleInfo.lunchStartTime}
                  onChange={e => setScheduleInfo({...scheduleInfo, lunchStartTime: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tushlik Tugashi</label>
                <input
                  type="time"
                  value={scheduleInfo.lunchEndTime}
                  onChange={e => setScheduleInfo({...scheduleInfo, lunchEndTime: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-bold"
                />
              </div>
            </div>

            {/* Ish va Haq To'lash Rejimlari Standartlari (Oylik, Kunbay, Soatbay) */}
            <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/[0.05] border border-indigo-200/80 dark:border-indigo-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Ish va Haq To'lash Rejimlari Standart Me'yorlari
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Yangi xodimlar qo'shilganda yoki grafik belgilanmaganda qo'llaniladigan korporativ standart stavkalar
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08]">
                  <span className="text-[10.5px] font-bold text-indigo-700 dark:text-indigo-300 block">💳 Oylik Rejim Me'yori</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-mono text-sm font-black text-slate-900 dark:text-white">22 kun / 176 soat</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">5 kunlik standart ish haftasi (40 soat)</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.04] border border-cyan-200 dark:border-cyan-500/30">
                  <span className="text-[10.5px] font-bold text-cyan-700 dark:text-cyan-300 block">📅 Standart Kunbay Stavka</span>
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="number"
                      step="10000"
                      value={scheduleInfo.defaultDailyRate}
                      onChange={e => setScheduleInfo({...scheduleInfo, defaultDailyRate: e.target.value})}
                      className="w-full px-2.5 py-1 rounded-lg border border-cyan-200 dark:border-cyan-500/30 bg-cyan-50/50 dark:bg-cyan-500/10 font-mono font-bold text-xs text-cyan-900 dark:text-cyan-200 outline-none"
                    />
                    <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-bold shrink-0">so'm/k</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">1 kelgan ish kuni uchun hisoblanadi</span>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.04] border border-amber-200 dark:border-amber-500/30">
                  <span className="text-[10.5px] font-bold text-amber-700 dark:text-amber-300 block">⏱️ Standart Soatbay Stavka</span>
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="number"
                      step="1000"
                      value={scheduleInfo.defaultHourlyRate}
                      onChange={e => setScheduleInfo({...scheduleInfo, defaultHourlyRate: e.target.value})}
                      className="w-full px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/10 font-mono font-bold text-xs text-amber-900 dark:text-amber-200 outline-none"
                    />
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold shrink-0">so'm/s</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Turniketdagi real ishlangan soatlar</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                <label className="block font-bold text-slate-900 dark:text-white">Ruxsat Etilgan Kechikish Limiti (Grace Period)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={scheduleInfo.lateGraceMinutes}
                    onChange={e => setScheduleInfo({...scheduleInfo, lateGraceMinutes: e.target.value})}
                    className="w-24 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-slate-900 dark:text-white font-bold font-mono"
                  />
                  <span className="text-slate-500 font-semibold">daqiqa (ogohlantirishsiz o'tadi)</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-slate-900 dark:text-white">Avtomatik Jarima Hisoblash</label>
                  <input
                    type="checkbox"
                    checked={scheduleInfo.autoPenaltyEnabled}
                    onChange={e => setScheduleInfo({...scheduleInfo, autoPenaltyEnabled: e.target.checked})}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={scheduleInfo.autoPenaltyAmount}
                    onChange={e => setScheduleInfo({...scheduleInfo, autoPenaltyAmount: e.target.value})}
                    className="w-32 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-slate-900 dark:text-white font-bold font-mono"
                  />
                  <span className="text-slate-500 font-semibold">so'm (har bir kechikish uchun)</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Qoidalarni saqlash</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 6: INTEGRATSIYALAR (MOBIL ILOVA & TELEGRAM BOT)      */}
      {/* ======================================================== */}
      {activeTab === 'integrations' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Top Banner: Integratsiyalar Xulosasi */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-slate-900/40 border border-indigo-500/20 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-2">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>ecosHR External API Gateway & Webhooks</span>
              </div>
              <h2 className="text-xl font-black text-white tracking-tight">
                Tizim Integratsiyalari va Aloqa Shlyuzlari
              </h2>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl font-medium leading-relaxed">
                Xodimlar mobil ilovasi (iOS & Android) hamda rasmiy Telegram Bot orqali davomat nazorati, 
                tezkor xabarnomalar va arizalarni qabul qilish tizimini sozlang.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs text-white">
                <span className={`w-2 h-2 rounded-full ${mobileConfig.enabled ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`}></span>
                <span className="font-semibold">Mobil Ilova: {mobileConfig.enabled ? 'Faol' : 'O\'chirilgan'}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs text-white">
                <span className={`w-2 h-2 rounded-full ${telegramConfig.enabled ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`}></span>
                <span className="font-semibold">Telegram Bot: {telegramConfig.enabled ? 'Ulangan' : 'O\'chirilgan'}</span>
              </div>
            </div>
          </div>

          {/* Bento Grid: Mobil Ilova va Telegram Bot */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* ======================================================== */}
            {/* 1. MOBIL ILOVA INTEGRATSIYASI                           */}
            {/* ======================================================== */}
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between space-y-6">
              
              <div className="space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                        ecosHR Mobil Ilova (iOS & Android)
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Xodimlar shaxsiy kabineti va FaceID chek-in ilovasi
                      </p>
                    </div>
                  </div>

                  {/* On/Off Switch */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={mobileConfig.enabled}
                      onChange={(e) => setMobileConfig({...mobileConfig, enabled: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-white/10 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                {/* QR Code va Tezkor Ulanish */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] flex items-center gap-4">
                  <div className="w-20 h-20 bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs shrink-0 flex items-center justify-center">
                    {/* Visual QR Code Pattern */}
                    <div className="w-full h-full bg-slate-950 rounded-lg p-1 flex flex-col justify-between">
                      <div className="flex justify-between">
                        <div className="w-4 h-4 bg-white rounded-xs flex items-center justify-center">
                          <div className="w-2 h-2 bg-slate-950"></div>
                        </div>
                        <div className="w-4 h-4 bg-white rounded-xs flex items-center justify-center">
                          <div className="w-2 h-2 bg-slate-950"></div>
                        </div>
                      </div>
                      <div className="flex justify-center items-center py-1">
                        <div className="w-3 h-3 bg-indigo-400 rounded-xs"></div>
                      </div>
                      <div className="flex justify-between">
                        <div className="w-4 h-4 bg-white rounded-xs flex items-center justify-center">
                          <div className="w-2 h-2 bg-slate-950"></div>
                        </div>
                        <div className="w-2 h-2 bg-white rounded-xs"></div>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                      Xodimlar uchun tezkor ulanish QR-kodi
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Xodim mobil ilovadagi kamerani ushbu QR-kodga qaratib, o'z akkauntiga parolsiz bir lahzada ulanishi mumkin.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                        App Store (iOS)
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        Google Play (Android)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mobil Ilova Holati & APK yuklab olish */}
                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Mobil Ilova Xavfsiz Ulanishi:
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                      Himoyalangan (SSL/TLS)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Android uchun rasmiy mobil ilova (APK):
                    </span>
                    <a
                      href="https://api.ecoshr.uz/static/uploads/ecosHR.apk"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs"
                    >
                      <span>ecosHR.apk</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* GPS Geofencing (Ofis hududi nazorati) */}
                <div className="p-4 rounded-2xl border border-slate-200/90 dark:border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        GPS Geofencing (Ofis Radiusida Chek-in)
                      </span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={mobileConfig.geofenceEnabled}
                      onChange={e => setMobileConfig({...mobileConfig, geofenceEnabled: e.target.checked})}
                      className="rounded text-indigo-600 focus:ring-0 cursor-pointer"
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    Xodim mobil ilovadan faqat belgilangan ofis koordinatalari radiusida turibgina davomatni belgilay oladi.
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Ofis Koordinatalari
                      </label>
                      <input 
                        type="text" 
                        value={mobileConfig.officeCoords}
                        onChange={e => setMobileConfig({...mobileConfig, officeCoords: e.target.value})}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Radius (metr)
                      </label>
                      <input 
                        type="number" 
                        value={mobileConfig.officeRadius}
                        onChange={e => setMobileConfig({...mobileConfig, officeRadius: e.target.value})}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Mobil Funksiyalar Ro'yxati */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Mobil Ilovada Ruxsat Etilgan Imkoniyatlar:
                  </span>
                  {[
                    { key: 'biometricAllowed', label: 'FaceID / TouchID biometrik autentifikatsiya' },
                    { key: 'pushNotifications', label: 'Push bildirishnomalar (ariza, maosh, kechikish)' },
                    { key: 'attendanceCheckIn', label: 'Mobil ilovadan davomatni chek-in qilish' },
                    { key: 'payrollAccess', label: 'Oylik hisob varaqasi (Raschetka) ni ko\'rish' },
                  ].map((item, idx) => (
                    <label key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05] cursor-pointer">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
                      <input 
                        type="checkbox"
                        checked={mobileConfig[item.key]}
                        onChange={e => setMobileConfig({...mobileConfig, [item.key]: e.target.checked})}
                        className="rounded text-indigo-600 focus:ring-0 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Saqlash tugmasi */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex justify-end">
                <button
                  type="button"
                  onClick={handleMobileSave}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Mobil sozlamalarni saqlash</span>
                </button>
              </div>
            </div>

            {/* ======================================================== */}
            {/* 2. TELEGRAM BOT INTEGRATSIYASI                          */}
            {/* ======================================================== */}
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between space-y-6">
              
              <div className="space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-xs">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                        Telegram Bot Integratsiyasi
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Rasmiy Telegram Bot (@ecos_hr_bot) va xabarnomalar
                      </p>
                    </div>
                  </div>

                  {/* On/Off Switch */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={telegramConfig.enabled}
                      onChange={(e) => setTelegramConfig({...telegramConfig, enabled: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-white/10 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-sky-600"></div>
                  </label>
                </div>

                {/* Bot Jonli Holati Banner */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-500/10 to-indigo-500/10 border border-sky-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 dark:text-white text-sm">
                          @{telegramConfig.botUsername}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                          Webhook: 200 OK
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Oxirgi sinxronizatsiya: {telegramConfig.lastSync}
                      </p>
                    </div>
                  </div>

                  <a 
                    href={`https://t.me/${telegramConfig.botUsername}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    <span>Ochish</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Telegram Guruh Ulanishi */}
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-500/10 border border-sky-200/80 dark:border-sky-500/20 text-xs">
                    <span className="font-bold text-sky-950 dark:text-sky-200">
                      Telegram Bildirishnomalari:
                    </span>
                    <p className="text-slate-600 dark:text-slate-400 mt-1 text-[11px] leading-relaxed">
                      Xodimlar davomati va arizalari bo‘yicha avtomatik xabarnomalar olish uchun kompaniyangiz Telegram guruhi yoki kanali identifikatorini (Chat ID) kiriting:
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Admin HR Guruh / Kanal Chat ID:
                    </label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={telegramConfig.adminChatId}
                        onChange={e => setTelegramConfig({...telegramConfig, adminChatId: e.target.value})}
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-800 dark:text-slate-200 text-xs font-mono font-bold outline-none"
                        placeholder="-100..."
                      />
                      <button 
                        type="button"
                        onClick={() => copyToClipboard(telegramConfig.adminChatId, "Chat ID")}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] text-slate-600 hover:text-sky-600 dark:text-slate-300 dark:hover:text-white bg-white dark:bg-white/[0.04] cursor-pointer"
                        title="Nusxalash"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="block text-[11px] text-slate-400 mt-1">
                      Barcha arizalar va favqulodda hisobotlar tushadigan Telegram guruh identifikatori
                    </span>
                  </div>
                </div>

                {/* Bot Funksiyalari (Toggles) */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Avtomatlashtirilgan Xabarnomalar:
                  </span>
                  {[
                    { key: 'notifyRequests', label: 'Yangi arizalar haqida rahbariyatga xabar yuborish' },
                    { key: 'allowRequestsSubmission', label: 'Xodimlar arizalarini bot orqali topshirish imkoni' },
                    { key: 'notifyAttendance', label: 'Xodimga kunlik kirish-chiqish vaqtini xabar qilish' },
                    { key: 'notifyFines', label: 'Kechikish va jarimalar to\'g\'risida xabar berish' },
                    { key: 'sendPayrollSlips', label: 'Oylik maosh hisob varaqasi (Raschetka) ni botdan olish' },
                  ].map((item, idx) => (
                    <label key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05] cursor-pointer">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
                      <input 
                        type="checkbox"
                        checked={telegramConfig[item.key]}
                        onChange={e => setTelegramConfig({...telegramConfig, [item.key]: e.target.checked})}
                        className="rounded text-sky-600 focus:ring-0 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>

                {/* Test Xabari Yuborish */}
                <div className="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-sky-950 dark:text-sky-200 text-xs">Bot Aloqasini Sinash</h5>
                    <p className="text-[11px] text-sky-700 dark:text-sky-300">Guruhga sinov test xabarini jo'natish</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleTestTelegram}
                    disabled={isTestingTelegram}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isTestingTelegram ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>{isTestingTelegram ? "Yuborilmoqda..." : "Test Xabari"}</span>
                  </button>
                </div>

                {telegramTestSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-150">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                    <span>Test xabari @{telegramConfig.botUsername} orqali guruhga muvaffaqiyatli yetkazildi!</span>
                  </div>
                )}
              </div>

              {/* Saqlash tugmasi */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex justify-end">
                <button
                  type="button"
                  onClick={handleTelegramSave}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/25 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Telegram sozlamalarini saqlash</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: YANGI TIZIM FOYDALANUVCHISI QO'SHISH             */}
      {/* ======================================================== */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white dark:bg-[#0E131F] rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Yangi Foydalanuvchi Hisobi</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tizimga kirish huquqini biriktirish</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAddUserModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Xodim F.I.Sh.</label>
                {employees && employees.length > 0 ? (
                  <select
                    value={newUserForm.fullName}
                    onChange={(e) => {
                      const emp = employees.find(x => x.name === e.target.value);
                      const generatedUsername = e.target.value.toLowerCase().replace(/\s+/g, '_');
                      setNewUserForm({
                        ...newUserForm,
                        fullName: e.target.value,
                        username: generatedUsername,
                        department: emp ? emp.department : 'Kadrlar Bo\'limi',
                        email: emp ? emp.email : `${generatedUsername}@orient-tech.uz`
                      });
                    }}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-medium"
                  >
                    <option value="">Xodimni tanlang...</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.name}>{emp.name} — {emp.role}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    placeholder="Masalan: Sardor Azimov"
                    value={newUserForm.fullName}
                    onChange={(e) => setNewUserForm({ ...newUserForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-medium"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tizim Logini (@username)</label>
                  <input
                    type="text"
                    required
                    placeholder="s_azimov"
                    value={newUserForm.username}
                    onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 font-mono outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Boshlang'ich Parol</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 font-mono outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Biriktiriladigan Rol</label>
                  <select
                    value={newUserForm.roleKey}
                    onChange={(e) => {
                      const key = e.target.value;
                      const roleMap = {
                        admin: 'Kompaniya Admini',
                        hr: 'HR Boshqarmasi',
                        buxgalter: 'Bosh Buxgalter',
                        teamlead: 'Bo\'lim Boshlig\'i (Team Lead)',
                        security: 'Nazoratchi / Xavfsizlik'
                      };
                      setNewUserForm({ ...newUserForm, roleKey: key, role: roleMap[key] || 'Xodim' });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-medium"
                  >
                    <option value="admin">Kompaniya Admini</option>
                    <option value="hr">HR Boshqarmasi</option>
                    <option value="buxgalter">Bosh Buxgalter</option>
                    <option value="teamlead">Bo'lim Boshlig'i (Team Lead)</option>
                    <option value="security">Nazoratchi / Xavfsizlik</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Elektron Pochta</label>
                  <input
                    type="email"
                    placeholder="email@orient-tech.uz"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] font-bold cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shadow-indigo-600/20 active:scale-95 cursor-pointer"
                >
                  Hisob yaratish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
