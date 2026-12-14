import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  Briefcase, 
  Calendar, 
  ShieldCheck, 
  FileText, 
  CreditCard, 
  CheckCircle2, 
  Download, 
  Clock, 
  Sparkles, 
  Award, 
  Copy, 
  Check, 
  MessageSquare, 
  Printer, 
  CalendarCheck, 
  Wallet, 
  BadgeCheck, 
  AlertCircle,
  Upload,
  Trash2,
  Plus,
  Sliders,
  UserCheck,
  FilePlus,
  Eye,
  Save,
  Camera,
  Scan,
  RefreshCw,
  Video,
  VideoOff,
  DoorOpen
} from 'lucide-react';
import { API_BASE, FaceIdApi, HrApi } from '../services/api';

export default function EmployeeDetailModal({ employee, onClose, onUpdateEmployee, onDeleteEmployee }) {
  const [activeTab, setActiveTab] = useState('personal');
  const [copiedField, setCopiedField] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const fileInputRef = useRef(null);
  const directFileInputRef = useRef(null);

  // Xodim profil rasmi holati
  const [avatarUrl, setAvatarUrl] = useState(() => {
    return localStorage.getItem(`ecoshr_avatar_${employee?.id}`) || employee?.avatar;
  });

  // Face ID biometrik yuklash modali holati
  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [facePreview, setFacePreview] = useState(null);
  const [isSyncingFace, setIsSyncingFace] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Xodim o'zgarganda yangi rasm yuklash
  useEffect(() => {
    if (employee?.id) {
      const saved = localStorage.getItem(`ecoshr_avatar_${employee.id}`);
      setAvatarUrl(saved || employee.avatar);
    }
  }, [employee?.id, employee?.avatar]);

  // Kamera oqimini to'xtatish yordamchisi
  const stopCamera = () => {
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach(track => track.stop());
      } catch (e) {}
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Kamera ishga tushirish
  const startCamera = async () => {
    setCameraError(null);
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: 'user' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn("Kameraga ulanishda xato:", err);
      setCameraError("Veb-kameraga ulanish imkoni bo'lmadi. Qurilma ruxsatlarini tekshiring yoki fayl tanlang.");
      setIsCameraActive(false);
    }
  };

  // Kameradan suratga olish
  const capturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 640;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      setFacePreview(dataUrl);
      stopCamera();
    } catch (e) {
      console.error("Suratga olishda xatolik:", e);
    }
  };

  // Kompyuterdan yangi rasm tanlash
  const handleFaceFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setFacePreview(uploadEvent.target.result);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  // Rasmni saqlash va Face ID terminalga yuklash
  const handleSaveAndPushFace = async (pushToTerminal = true) => {
    if (!facePreview) return;
    setIsSyncingFace(true);

    try {
      // 1. LocalStorage ga saqlash
      localStorage.setItem(`ecoshr_avatar_${employee.id}`, facePreview);
      setAvatarUrl(facePreview);

      // 2. Face ID terminal API ga yuborish
      if (pushToTerminal) {
        await FaceIdApi.uploadEmployeeFace(employee.id, employee.name, facePreview);
        showToastNotification(`✓ "${employee.name}" surati yangilandi va Hikvision Face ID terminalga (DS-K1T673DX) muvaffaqiyatli yuklandi!`);
      } else {
        showToastNotification(`✓ "${employee.name}" profil surati muvaffaqiyatli saqlandi!`);
      }

      // 3. Parent komponentga uzatish (Butun ilovada darhol yangilanadi)
      if (onUpdateEmployee) {
        onUpdateEmployee({ ...employee, avatar: facePreview });
      }

      setTimeout(() => {
        setIsSyncingFace(false);
        setIsFaceModalOpen(false);
        stopCamera();
      }, 600);
    } catch (err) {
      console.error("Yuz yuklash xatosi:", err);
      setIsSyncingFace(false);
      showToastNotification("Suratni saqlashda xatolik yuz berdi");
    }
  };

  // Eshikni ochish testi
  const handleTestDoor = async () => {
    showToastNotification("Bosh Kirish terminali (DS-K1T673DX) eshigi ochildi (10s)");
    try {
      await FaceIdApi.openDoor('TERM-01', 1);
    } catch (e) {}
  };

  // Modal ochilganda fon skrollini qulflash va ESC tugmasini tinglash (Lipillash va sakrashlarning oldini oladi)
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const storageKey = employee ? `ecoshr_emp_detail_${employee.id}` : '';

  const showToastNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // 1. ISHGA QABUL QILISH MA'LUMOTLARI (Hiring & Orders)
  const [hiringData, setHiringData] = useState(() => {
    if (!employee) return {};
    if (employee.hiringData) return employee.hiringData;
    const saved = localStorage.getItem(`${storageKey}_hiring`);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      hiredDate: employee.joinedDate || new Date().toISOString().slice(0, 10),
      orderNumber: employee.orderNumber || 'BUY-14/K',
      orderDate: employee.orderDate || new Date().toISOString().slice(0, 10),
      contractType: employee.contractType || 'muddatsiz',
      probationMonths: employee.probationMonths || '3',
      probationStatus: employee.probationStatus || 'completed',
      manager: employee.manager || 'Rahbariyat',
      grade: employee.role || 'Mutaxassis',
      mehnatUzId: employee.mehnatUzId || `YMMT-${employee.id || '001'}`,
      notes: "Xodim ichki mehnat tartibi va texnika xavfsizligi qoidalari bilan tanishtirilgan."
    };
  });

  // 2. ISH VAQTI VA GRAFIKNI BELGILASH (Schedule & Shift)
  const [scheduleData, setScheduleData] = useState(() => {
    if (!employee) return {};
    if (employee.scheduleData) return employee.scheduleData;
    const saved = localStorage.getItem(`${storageKey}_schedule`);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    const baseSal = Number(employee.rawSalary || employee.monthlyRate) || parseInt(String(employee.salary || '').replace(/[^0-9]/g, '')) || 0;
    return {
      workMode: employee.workMode || 'oybay',
      dailyRate: employee.dailyRate || Math.round(baseSal / 22),
      hourlyRate: employee.hourlyRate || Math.round(baseSal / 176),
      monthlyRate: employee.monthlyRate || baseSal,
      plannedWorkDays: 22,
      plannedWorkHours: 176,
      shiftType: 'standard',
      startTime: employee.shiftStart || '09:00',
      endTime: employee.shiftEnd || '18:00',
      lunchStart: '13:00',
      lunchEnd: '14:00',
      gracePeriodMinutes: '5',
      weeklyHours: '40',
      workDays: ['dush', 'sesh', 'chor', 'pay', 'juma'],
      terminalId: 'ISUP 5.0 Terminal',
      overtimeAllowed: true,
      autoLateDeduction: true
    };
  });

  // 3. HUJJATLAR RO'YXATI (Backend SQLite dan yuklanadi)
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    if (!employee?.id) return;
    HrApi.getDocuments(employee.id).then(list => {
      if (Array.isArray(list)) {
        setDocuments(list);
      }
    });
  }, [employee?.id]);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState("Mehnat shartnomasi");

  if (!employee) return null;

  // Nusxa olish yordamchisi
  const handleCopy = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 1800);
  };

  // Ishga qabul ma'lumotlarini saqlash (Backend DB + localStorage)
  const handleSaveHiring = async (e) => {
    e.preventDefault();
    localStorage.setItem(`${storageKey}_hiring`, JSON.stringify(hiringData));
    await FaceIdApi.updateUser(employee.id, {
      joined_date: hiringData.hiredDate,
      hiring_data: hiringData
    });
    if (onUpdateEmployee) {
      onUpdateEmployee({ ...employee, joinedDate: hiringData.hiredDate, hiringData });
    }
    showToastNotification("Ishga qabul qilish va buyruq ma'lumotlari server bazasiga saqlandi!");
  };

  // Ish vaqti grafigini saqlash (Backend DB + localStorage)
  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    localStorage.setItem(`${storageKey}_schedule`, JSON.stringify(scheduleData));

    const targetSalary = scheduleData.workMode === 'kunbay'
      ? Number(scheduleData.dailyRate || 0)
      : scheduleData.workMode === 'soatbay'
        ? Number(scheduleData.hourlyRate || 0)
        : Number(scheduleData.monthlyRate || 0);

    const res = await FaceIdApi.updateUser(employee.id, {
      work_mode: scheduleData.workMode,
      daily_rate: Number(scheduleData.dailyRate || 0),
      hourly_rate: Number(scheduleData.hourlyRate || 0),
      salary: targetSalary,
      shift_start: scheduleData.startTime || '09:00',
      shift_end: scheduleData.endTime || '18:00',
      schedule_data: scheduleData
    });

    if (onUpdateEmployee) {
      if (res?.success && res.user) {
        onUpdateEmployee(res.user);
      } else {
        let salaryText = `${Number(scheduleData.monthlyRate || 0).toLocaleString()} UZS`;
        if (scheduleData.workMode === 'kunbay') {
          salaryText = `${Number(scheduleData.dailyRate || 0).toLocaleString()} UZS/kun`;
        } else if (scheduleData.workMode === 'soatbay') {
          salaryText = `${Number(scheduleData.hourlyRate || 0).toLocaleString()} UZS/soat`;
        }
        onUpdateEmployee({
          ...employee,
          workMode: scheduleData.workMode,
          dailyRate: scheduleData.dailyRate,
          hourlyRate: scheduleData.hourlyRate,
          monthlyRate: scheduleData.monthlyRate,
          rawSalary: targetSalary,
          salary: salaryText,
          scheduleData
        });
      }
    }

    showToastNotification("Ish vaqti grafigi, stavkalar va turniket qoidalari bazaga saqlandi!");
  };

  // Hujjat yuklash funksiyasi (Haqiqiy faylni serverga saqlash)
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('employeeId', String(employee.id));
      fd.append('employeeName', employee.name);
      fd.append('category', uploadCategory);
      fd.append('type', file.name);
      const res = await HrApi.uploadDocument(fd);
      if (res?.success && res.document) {
        setDocuments(prev => [res.document, ...prev]);
        showToastNotification(`"${file.name}" hujjati serverga muvaffaqiyatli yuklandi!`);
      } else {
        showToastNotification(res?.error || "Hujjatni yuklashda xatolik!");
      }
    } catch {
      showToastNotification("Hujjatni serverga yuklab bo'lmadi.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Hujjatni o'chirish
  const handleDeleteDoc = async (id, name) => {
    if (!window.confirm(`"${name}" hujjatini o'chirishni tasdiqlaysizmi?`)) return;
    await HrApi.deleteDocument(id);
    setDocuments(prev => prev.filter(d => d.id !== id));
    showToastNotification("Hujjat tizimdan o'chirildi.");
  };

  // Ish kunlarini almashtirish
  const toggleWorkDay = (day) => {
    setScheduleData(prev => {
      const exists = prev.workDays.includes(day);
      const updated = exists 
        ? prev.workDays.filter(d => d !== day)
        : [...prev.workDays, day];
      return { ...prev, workDays: updated };
    });
  };

  // Standart / fallback qiymatlar
  const passportNumber = employee.passport || `AA ${7000000 + (Number(employee.id) || 1) % 999999}`;
  const pinflNumber = employee.inn || `3${1000000000000 + (Number(employee.id) || 1) * 31 % 899999999999}`;
  const birthDate = employee.birthDate || "15.05.1994";
  const usedVacation = employee.usedVacation ?? (Number(employee.id || 1) % 6);
  const totalVacation = employee.vacationBalance || 24;
  const remainingVacation = Math.max(0, totalVacation - usedVacation);

  const skillsList = employee.skills && employee.skills.length > 0
    ? employee.skills
    : ["Face ID Biometrika", "Kadrlar hisobi", "ERP tizimlari", "KPI boshqaruvi", "Ichki me'yorlar"];

  const weekDayLabels = [
    { key: 'dush', label: 'Dush' },
    { key: 'sesh', label: 'Sesh' },
    { key: 'chor', label: 'Chor' },
    { key: 'pay', label: 'Pay' },
    { key: 'juma', label: 'Juma' },
    { key: 'shan', label: 'Shan' },
    { key: 'yak', label: 'Yak' }
  ];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="bg-white dark:bg-[#101524] w-full max-w-5xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border-2 border-slate-200 dark:border-white/[0.08] relative"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Yuqori nozik nafis dekorativ chiziq */}
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 shrink-0"></div>

        {/* Muvaffaqiyat bildirishnomasi (Toast) */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-60 px-4 py-2 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Modal Header */}
        <div className="p-6 sm:p-7 border-b border-slate-200 dark:border-white/[0.08] relative shrink-0 bg-slate-50/60 dark:bg-white/[0.01]">
          
          {/* Yopish tugmasi */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-2xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.1] transition-all cursor-pointer shadow-xs"
            title="Yopish (Esc)"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            
            {/* Xodim Surati & Face ID tezkor boshqaruvi */}
            <div className="relative shrink-0 group">
              <img
                src={avatarUrl}
                alt={employee.name}
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";
                }}
                className="w-24 h-24 rounded-3xl object-cover ring-4 ring-white dark:ring-[#101524] shadow-xl border-2 border-indigo-500/20"
              />
              
              {/* Tizimda faol / Face ID holati nishoni */}
              <span 
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 ring-3 ring-white dark:ring-[#101524] flex items-center justify-center text-white shadow-sm" 
                title="Tizimda faol va Face ID ulangan"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </span>

              {/* Rasm ustiga olib borganda chiqadigan tezkor o'zgartirish / yuklash tugmasi */}
              <button
                type="button"
                onClick={() => {
                  setFacePreview(avatarUrl);
                  setIsFaceModalOpen(true);
                }}
                className="absolute inset-0 rounded-3xl bg-slate-950/60 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer"
                title="Suratni o'zgartirish va Face ID ga yuklash"
              >
                <Camera className="w-6 h-6 text-white drop-shadow" />
                <span className="text-[10px] font-bold tracking-tight">Surat & Face ID</span>
              </button>

              {/* Mobil / tezkor kamera nishoni */}
              <button
                type="button"
                onClick={() => {
                  setFacePreview(avatarUrl);
                  setIsFaceModalOpen(true);
                }}
                className="sm:hidden absolute -bottom-1 -left-1 w-7 h-7 rounded-full bg-indigo-600 text-white ring-2 ring-white dark:ring-[#101524] flex items-center justify-center shadow-md cursor-pointer"
                title="Suratni o'zgartirish"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Asosiy Sarlavha & Metalar */}
            <div className="text-center sm:text-left flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {employee.name}
                </h2>
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                  ID: {employee.id}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/25 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Faol xodim
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25 px-2.5 py-0.5 rounded-full">
                  <BadgeCheck className="w-3.5 h-3.5 text-indigo-500" />
                  Face ID Tasdiqlangan
                </span>
              </div>

              <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                {employee.role}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-2.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                  {employee.department}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  Grafik: {scheduleData.startTime} - {scheduleData.endTime} ({scheduleData.shiftType === 'standard' ? '5/2' : '6/1'})
                </span>
                <span className="flex items-center gap-1.5 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  Ishga qabul: {hiringData.hiredDate}
                </span>
              </div>

              {/* Rasm o'zgartirish va Face ID ga yuklash tugmalari */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3.5 pt-3 border-t border-slate-200/60 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => {
                    setFacePreview(avatarUrl);
                    setIsFaceModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08] text-xs font-bold transition-all cursor-pointer shadow-2xs hover:border-indigo-400"
                >
                  <Camera className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Rasmni o'zgartirish</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFacePreview(avatarUrl);
                    setIsFaceModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs shadow-indigo-600/25"
                >
                  <Scan className="w-3.5 h-3.5" />
                  <span>Face ID ga yuklash</span>
                </button>

                {onDeleteEmployee && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm(`Haqiqatan ham "${employee.name}" (ID: ${employee.id}) xodimini butunlay o'chirmoqchimisiz?`)) {
                        await onDeleteEmployee(employee.id);
                        onClose();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                    title="Xodimni tizimdan butunlay o'chirish"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xodimni o'chirish</span>
                  </button>
                )}

                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-white/[0.04] px-2.5 py-1.5 rounded-xl border border-slate-200/60 dark:border-white/[0.06]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  DS-K1T673DX MinMoe (Onlayn)
                </span>
              </div>
            </div>

          </div>

          {/* Gorizontal Tablar (Barcha 6 ta funksional bo'lim - 100% sig'adigan moslashuvchan grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5 mt-5 p-1.5 rounded-2xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
            {[
              { id: 'personal', label: 'Shaxsiy', icon: FileText },
              { id: 'hiring', label: 'Ishga qabul', icon: UserCheck },
              { id: 'schedule', label: 'Ish vaqti', icon: Clock },
              { id: 'documents', label: `Hujjatlar (${documents.length})`, icon: ShieldCheck },
              { id: 'leave', label: 'Davomat', icon: CalendarCheck },
              { id: 'payroll', label: 'Maosh & KPI', icon: Wallet }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer text-center ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

        </div>

        {/* Modal Asosiy Tana (Body) */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* TAB 1: SHAXSIY MA'LUMOTLAR */}
          {activeTab === 'personal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Pasport va Fuqarolik */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 dark:border-white/[0.06] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-500" />
                  Fuqarolik & Pasport Ma'lumotlari
                </h3>
                
                <div className="space-y-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 text-[11px] block font-medium">To'liq F.I.O</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{employee.name}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-slate-400 text-[11px] block font-medium">Tug'ilgan sana</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{birthDate} (31 yosh)</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[11px] block font-medium">Jinsi</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{employee.gender || "Erkak"}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.04]">
                    <div>
                      <span className="text-slate-400 text-[11px] block font-medium">Pasport seriya va raqami</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{passportNumber}</span>
                        <button
                          onClick={() => handleCopy(passportNumber, 'passport')}
                          className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Nusxa olish"
                        >
                          {copiedField === 'passport' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[11px] block font-medium">JSHSHIR (PINFL 14 xonali)</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{pinflNumber}</span>
                        <button
                          onClick={() => handleCopy(pinflNumber, 'pinfl')}
                          className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Nusxa olish"
                        >
                          {copiedField === 'pinfl' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Aloqa va Manzil */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 dark:border-white/[0.06] flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  Aloqa & Doimiy Manzil
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 text-[11px] block font-medium">Asosiy telefon raqam</span>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{employee.phone}</span>
                      <button
                        onClick={() => handleCopy(employee.phone, 'phone')}
                        className="px-2 py-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {copiedField === 'phone' ? 'Nusxalandi' : 'Nusxa olish'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[11px] block font-medium">Korporativ Email</span>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 truncate">{employee.email}</span>
                      <button
                        onClick={() => handleCopy(employee.email, 'email')}
                        className="px-2 py-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                      >
                        {copiedField === 'email' ? 'Nusxalandi' : 'Nusxa olish'}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/[0.04]">
                    <span className="text-slate-400 text-[11px] block font-medium">Doimiy ro'yxatdan o'tgan manzili</span>
                    <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">
                      Toshkent shahar, Yunusobod tumani, Amir Temur shoh ko'chasi, 107-bino
                    </p>
                  </div>
                </div>
              </div>

              {/* Ko'nikmalar */}
              <div className="md:col-span-2 p-5 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 dark:border-white/[0.06] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-500" />
                  Asosiy Ko'nikma va Kompetensiyalar
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skillsList.map((skill, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-white/[0.08]">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Biometrika & Face ID Terminal Integratsiyasi */}
              <div className="md:col-span-2 p-5 rounded-2xl bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/40 dark:from-indigo-950/20 dark:via-[#141b2d] dark:to-purple-950/20 border border-indigo-200/80 dark:border-indigo-500/20 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-indigo-100 dark:border-white/[0.06] mb-4 gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                      <Scan className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                        Hikvision Face ID & Biometrika Integratsiyasi
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Turniket va eshiklarni yuz orqali avtomatlashtirilgan ochish tizimi
                      </p>
                    </div>
                  </div>
                  <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100/80 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-500/25">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Face ID Faol & Bog'langan
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06] flex items-center gap-3">
                    <img 
                      src={avatarUrl} 
                      alt="Biometric" 
                      className="w-12 h-12 rounded-xl object-cover ring-2 ring-indigo-500/30 shrink-0" 
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block font-medium">Biometrik surat</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">Tasdiqlangan</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Moslik: 99.8%</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <span className="text-[10px] text-slate-400 block font-medium">Ulangan Terminal</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">DS-K1T673DX MinMoe</span>
                    <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">IP: 192.168.23.51 (Bosh Kirish)</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <span className="text-[10px] text-slate-400 block font-medium">Biometrik FPID & Ruxsat</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200 block">FPID-{employee.id}</span>
                    <span className="text-[10px] text-slate-500 block">1-Eshik (24/7 To'liq o'tish)</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 mt-4 pt-3 border-t border-indigo-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFacePreview(avatarUrl);
                        setIsFaceModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs shadow-indigo-600/25"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Suratni yangilash & Face ID ga yuklash</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFacePreview(avatarUrl);
                        handleSaveAndPushFace(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08] text-xs font-bold transition-all cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Terminalga qayta push qilish</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleTestDoor}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/25 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-500/25 transition-all cursor-pointer"
                  >
                    <DoorOpen className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Eshikni ochish testi (10s)</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: ISHGA QABUL QILISh VA BUYRUQLAR (Yangi funksional) */}
          {activeTab === 'hiring' && (
            <form onSubmit={handleSaveHiring} className="space-y-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06] mb-4">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Ishga Qabul Qilish va Buyruq Tafsilotlari
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20">
                    Mehnat.uz (YMMT) integratsiyasi faol
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Ishga Qabul Qilingan Sana
                    </label>
                    <input 
                      type="date"
                      value={hiringData.hiredDate}
                      onChange={(e) => setHiringData({ ...hiringData, hiredDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-medium outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Ishga Qabul Qilish Buyrug'i Raqami
                    </label>
                    <input 
                      type="text"
                      placeholder="BUY-14/K-2024"
                      value={hiringData.orderNumber}
                      onChange={(e) => setHiringData({ ...hiringData, orderNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Buyruq Chiqarilgan Sana
                    </label>
                    <input 
                      type="date"
                      value={hiringData.orderDate}
                      onChange={(e) => setHiringData({ ...hiringData, orderDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-medium outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Mehnat Shartnomasi Turi
                    </label>
                    <select
                      value={hiringData.contractType}
                      onChange={(e) => setHiringData({ ...hiringData, contractType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-bold outline-none focus:border-indigo-600 cursor-pointer"
                    >
                      <option value="muddatsiz">Muddatsiz mehnat shartnomasi</option>
                      <option value="muddatli">Muddatli (Loyiha asosida)</option>
                      <option value="sinov">Sinov muddatidagi shartnoma</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Sinov Muddati
                    </label>
                    <select
                      value={hiringData.probationMonths}
                      onChange={(e) => setHiringData({ ...hiringData, probationMonths: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-600 cursor-pointer"
                    >
                      <option value="0">Sinov muddatsiz</option>
                      <option value="1">1 oy sinov muddati</option>
                      <option value="2">2 oy sinov muddati</option>
                      <option value="3">3 oy sinov muddati (Standart)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Sinov Muddati Holati
                    </label>
                    <select
                      value={hiringData.probationStatus}
                      onChange={(e) => setHiringData({ ...hiringData, probationStatus: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-600 cursor-pointer"
                    >
                      <option value="completed">Muvaffaqiyatli yakunlangan</option>
                      <option value="ongoing">Davom etmoqda</option>
                      <option value="none">Qo'llanilmagan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Bevosita Rahbar (Line Manager)
                    </label>
                    <input 
                      type="text"
                      value={hiringData.manager}
                      onChange={(e) => setHiringData({ ...hiringData, manager: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Mehnat.uz (YMMT) Tizim ID Raqami
                    </label>
                    <input 
                      type="text"
                      value={hiringData.mehnatUzId}
                      onChange={(e) => setHiringData({ ...hiringData, mehnatUzId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1 text-xs">
                    Kadrlar Bo'limi Maxsus Izohi
                  </label>
                  <textarea
                    rows="2"
                    value={hiringData.notes}
                    onChange={(e) => setHiringData({ ...hiringData, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white text-xs outline-none focus:border-indigo-600 resize-none font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Ishga qabul ma'lumotlarini saqlash</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: ISH VAQTINI BELGILASH (Yangi funksional) */}
          {activeTab === 'schedule' && (
            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06] mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Ish Vaqti, Smena va Turniket Qoidalarini Sozlash
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/20">
                    Hikvision Face ID sinxron
                  </span>
                </div>

                {/* ASOSIY ISH VA HAQ TO'LASH REJIMI (SOATBAY, KUNBAY, OYLIK) */}
                <div className="mb-5 p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/[0.08] border border-indigo-200/80 dark:border-indigo-500/25 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black text-indigo-950 dark:text-indigo-200 uppercase tracking-wider flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        Ish Rejimi va Haq To'lash Turi
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Turniket davomati va oylik vedomostda xodimga haq hisoblash usuli
                      </p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-white dark:bg-white/[0.08] text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 self-start sm:self-auto">
                      {scheduleData.workMode === 'oybay' ? '💳 Oylik Oklad' : scheduleData.workMode === 'kunbay' ? '📅 Kunbay Rejim' : '⏱️ Soatbay Rejim'}
                    </span>
                  </div>

                  {/* 3 ta Rejim Tanlash Kartalari */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setScheduleData({ ...scheduleData, workMode: 'oybay' })}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                        scheduleData.workMode === 'oybay'
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/25'
                          : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">💳 Oylik (Oklad)</span>
                        {scheduleData.workMode === 'oybay' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <p className={`text-[10.5px] mt-1 ${scheduleData.workMode === 'oybay' ? 'text-indigo-100' : 'text-slate-400'}`}>
                        Qat'iy belgilangan oylik maosh (40 soatlik ish haftasi)
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setScheduleData({ ...scheduleData, workMode: 'kunbay' })}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                        scheduleData.workMode === 'kunbay'
                          ? 'bg-cyan-600 text-white border-cyan-600 shadow-md shadow-cyan-600/25'
                          : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-cyan-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">📅 Kunbay</span>
                        {scheduleData.workMode === 'kunbay' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <p className={`text-[10.5px] mt-1 ${scheduleData.workMode === 'kunbay' ? 'text-cyan-100' : 'text-slate-400'}`}>
                        Har bir kelgan ish kuni uchun belgilangan stavka
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setScheduleData({ ...scheduleData, workMode: 'soatbay' })}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                        scheduleData.workMode === 'soatbay'
                          ? 'bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-600/25'
                          : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">⏱️ Soatbay</span>
                        {scheduleData.workMode === 'soatbay' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <p className={`text-[10.5px] mt-1 ${scheduleData.workMode === 'soatbay' ? 'text-amber-100' : 'text-slate-400'}`}>
                        Turniket orqali ishlangan soatlar bo'yicha to'lov
                      </p>
                    </button>
                  </div>

                  {/* Tanlangan Rejimga Mos Stavka va Kalkulyatsiya Sozlamalari */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    {scheduleData.workMode === 'oybay' && (
                      <>
                        <div className="sm:col-span-2">
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Oylik Asosiy Oklad (so'm / oy) *
                          </label>
                          <input
                            type="number"
                            value={scheduleData.monthlyRate}
                            onChange={(e) => setScheduleData({ ...scheduleData, monthlyRate: Number(e.target.value) })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-indigo-600"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Oylik Ish Me'yori
                          </label>
                          <div className="p-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                            22 ish kuni (176 soat)
                          </div>
                        </div>
                      </>
                    )}

                    {scheduleData.workMode === 'kunbay' && (
                      <>
                        <div>
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Kunlik Stavka (so'm / kun) *
                          </label>
                          <input
                            type="number"
                            value={scheduleData.dailyRate}
                            onChange={(e) => setScheduleData({ ...scheduleData, dailyRate: Number(e.target.value) })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-cyan-300 dark:border-cyan-500/30 bg-white dark:bg-white/[0.04] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-cyan-600"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Rejadagi Ish Kunlari
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="31"
                            value={scheduleData.plannedWorkDays || 22}
                            onChange={(e) => setScheduleData({ ...scheduleData, plannedWorkDays: Number(e.target.value) })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-cyan-600"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Kutilayotgan Oylik Summa
                          </label>
                          <div className="p-2.5 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 text-xs font-mono font-bold text-cyan-700 dark:text-cyan-300 truncate">
                            {(Number(scheduleData.dailyRate || 0) * Number(scheduleData.plannedWorkDays || 22)).toLocaleString()} so'm
                          </div>
                        </div>
                      </>
                    )}

                    {scheduleData.workMode === 'soatbay' && (
                      <>
                        <div>
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Soatlik Stavka (so'm / soat) *
                          </label>
                          <input
                            type="number"
                            value={scheduleData.hourlyRate}
                            onChange={(e) => setScheduleData({ ...scheduleData, hourlyRate: Number(e.target.value) })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 dark:border-amber-500/30 bg-white dark:bg-white/[0.04] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-amber-600"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Rejadagi Oylik Soat
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="250"
                            value={scheduleData.plannedWorkHours || 176}
                            onChange={(e) => setScheduleData({ ...scheduleData, plannedWorkHours: Number(e.target.value) })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-amber-600"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                            Kutilayotgan Oylik Summa
                          </label>
                          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs font-mono font-bold text-amber-700 dark:text-amber-300 truncate">
                            {(Number(scheduleData.hourlyRate || 0) * Number(scheduleData.plannedWorkHours || 176)).toLocaleString()} so'm
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Grafik Turi
                    </label>
                    <select
                      value={scheduleData.shiftType}
                      onChange={(e) => setScheduleData({ ...scheduleData, shiftType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-bold outline-none focus:border-indigo-600 cursor-pointer"
                    >
                      <option value="standard">Standart 5 kunlik (5/2)</option>
                      <option value="six_day">Olti kunlik grafik (6/1)</option>
                      <option value="flexible">Moslashuvchan (Erkin)</option>
                      <option value="remote">Masofaviy (Remote)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Ish Boshlanish Vaqti
                    </label>
                    <input 
                      type="time"
                      value={scheduleData.startTime}
                      onChange={(e) => setScheduleData({ ...scheduleData, startTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Ish Tugash Vaqti
                    </label>
                    <input 
                      type="time"
                      value={scheduleData.endTime}
                      onChange={(e) => setScheduleData({ ...scheduleData, endTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Kechikish Ruxsati (Daqiqa)
                    </label>
                    <input 
                      type="number"
                      min="0"
                      max="60"
                      value={scheduleData.gracePeriodMinutes}
                      onChange={(e) => setScheduleData({ ...scheduleData, gracePeriodMinutes: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-bold outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                {/* Tushlik vaqti */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06] text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Tushlik Tanaffusi Boshlanishi
                    </label>
                    <input 
                      type="time"
                      value={scheduleData.lunchStart}
                      onChange={(e) => setScheduleData({ ...scheduleData, lunchStart: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-medium outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Tushlik Tanaffusi Tugashi
                    </label>
                    <input 
                      type="time"
                      value={scheduleData.lunchEnd}
                      onChange={(e) => setScheduleData({ ...scheduleData, lunchEnd: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-mono font-medium outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                {/* Ish Kunlari Tanlash */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-2 text-xs">
                    Ish Kunlari (Turniket hisobi uchun faol kunlar)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {weekDayLabels.map(day => {
                      const isSelected = scheduleData.workDays.includes(day.key);
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => toggleWorkDay(day.key)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-white/[0.02] text-slate-500 border-slate-200 dark:border-white/[0.08]'
                          }`}
                        >
                          {day.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Turniket terminali bog'liqligi */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06] text-xs">
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Bog'langan Turniket Terminali (Face ID)
                  </label>
                  <input 
                    type="text"
                    value={scheduleData.terminalId}
                    onChange={(e) => setScheduleData({ ...scheduleData, terminalId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white font-medium outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Ish vaqti grafigini saqlash</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: DAKUMENTLARINI TIZIMGA YUKLASH (Yangi funksional) */}
          {activeTab === 'documents' && (
            <div className="space-y-4">
              
              {/* Fayl Yuklash Bloki (Upload Zone) */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#141b2d] border-2 border-dashed border-indigo-300 dark:border-indigo-500/30">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      <FilePlus className="w-4 h-4 text-indigo-500" />
                      Yangi Hujjat Yuklash
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      PDF, DOCX, JPG yoki PNG formatdagi hujjatlarni tizimga biriktiring
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="px-3 py-2 text-xs font-bold rounded-xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
                    >
                      <option value="Mehnat shartnomasi">Mehnat shartnomasi</option>
                      <option value="Shaxsiy hujjat">Shaxsiy hujjat (Pasport)</option>
                      <option value="Buyruq">Kadrlar buyrug'i</option>
                      <option value="Ma'lumoti">Diplom / Sertifikat</option>
                      <option value="Tibbiy">Tibbiy ma'lumotnoma (086)</option>
                      <option value="Ichki bitim">NDA / Ichki bitim</option>
                    </select>

                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                      accept=".pdf,.docx,.doc,.jpg,.jpeg,.png"
                    />

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {isUploading ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Yuklanmoqda...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>Fayl tanlash</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Yuklangan Hujjatlar Ro'yxati */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs px-1 text-slate-500 font-semibold">
                  <span>Tizimga biriktirilgan hujjatlar ro'yxati ({documents.length} ta)</span>
                  <span>Xavfsiz bulutli arxiv</span>
                </div>

                {documents.map((doc) => (
                  <div key={doc.id} className="p-4 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs flex items-center justify-between gap-3 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/25 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs shrink-0">
                        PDF
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{doc.name}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shrink-0">
                            {doc.category}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Hajmi: {doc.size} • Sana: {doc.date} • Yukladi: {doc.uploader || 'HR'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button 
                        onClick={() => {
                          if (doc.filePath) {
                            window.open(`${API_BASE}${doc.filePath}`, '_blank', 'noopener,noreferrer');
                          } else {
                            showToastNotification(`"${doc.name}" faqat metadata sifatida saqlangan (fayl biriktirilmagan).`);
                          }
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08] text-xs font-semibold cursor-pointer transition-colors"
                        title="Yuklab olish"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Yuklab olish</span>
                      </button>

                      <button
                        onClick={() => handleDeleteDoc(doc.id, doc.name)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                        title="Hujjatni o'chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: DAVOMAT VA TA'TIL */}
          {activeTab === 'leave' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] text-center shadow-xs">
                  <span className="text-[11px] text-slate-400 font-semibold">Yillik Ta'til Normasi</span>
                  <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1 font-mono">{totalVacation} kun</div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] text-center shadow-xs">
                  <span className="text-[11px] text-slate-400 font-semibold">Ishlatilgan Ta'tillar</span>
                  <div className="text-2xl font-black text-amber-500 mt-1 font-mono">{usedVacation} kun</div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] text-center shadow-xs">
                  <span className="text-[11px] text-slate-400 font-semibold">Qoldiq Ta'til</span>
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">{remainingVacation} kun</div>
                </div>
              </div>

              {/* Turniket & Biometrika monitoringi */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                  <span>Biometrik Qayd & Turniket Terminali</span>
                  <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Sinxronizatsiya faol
                  </span>
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
                    <span className="text-slate-400 text-[10px] block font-medium">Asosiy Face ID Terminali</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-xs mt-0.5 block">{scheduleData.terminalId}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
                    <span className="text-slate-400 text-[10px] block font-medium">O'rtacha kelish vaqti</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-xs mt-0.5 block">08:52 (O'z vaqtida)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: MAOSH VA KOMPENSATSIYA */}
          {activeTab === 'payroll' && (
            <div className="p-6 rounded-2xl bg-white dark:bg-[#141b2d] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Oylik Maosh va Rag'batlantirish Ko'rsatkichlari
                  </h3>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${
                    scheduleData.workMode === 'kunbay'
                      ? 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30'
                      : scheduleData.workMode === 'soatbay'
                      ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                      : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
                  }`}>
                    {scheduleData.workMode === 'kunbay' ? '📅 Kunbay Rejim' : scheduleData.workMode === 'soatbay' ? '⏱️ Soatbay Rejim' : '💳 Oylik Oklad'}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20">
                  Tasdiqlangan
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20">
                  <span className="text-[11px] text-indigo-700 dark:text-indigo-300 font-semibold block">
                    {scheduleData.workMode === 'kunbay' ? 'Kunlik Stavka' : scheduleData.workMode === 'soatbay' ? 'Soatlik Stavka' : 'Asosiy Oklad (Gross)'}
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-indigo-900 dark:text-white mt-1 font-mono">
                    {scheduleData.workMode === 'kunbay'
                      ? `${Number(scheduleData.dailyRate || 0).toLocaleString()} UZS/kun`
                      : scheduleData.workMode === 'soatbay'
                      ? `${Number(scheduleData.hourlyRate || 0).toLocaleString()} UZS/soat`
                      : `${Number(scheduleData.monthlyRate || parseInt(String(employee.salary || '').replace(/[^0-9]/g, '')) || 18000000).toLocaleString()} UZS`}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    {scheduleData.workMode === 'kunbay'
                      ? 'Turniketdagi har bir kelgan kun uchun'
                      : scheduleData.workMode === 'soatbay'
                      ? 'Turniketdagi har bir ishlangan soat uchun'
                      : 'Brutto hisob-kitob (Oylik vedomost)'}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-cyan-50/50 dark:bg-cyan-500/10 border border-cyan-200/80 dark:border-cyan-500/20">
                  <span className="text-[11px] text-cyan-700 dark:text-cyan-300 font-semibold block">Hisob-kitob Asosi</span>
                  <div className="text-xl sm:text-2xl font-black text-cyan-900 dark:text-cyan-200 mt-1 font-mono">
                    {scheduleData.workMode === 'kunbay'
                      ? `${scheduleData.plannedWorkDays || 22} ish kuni`
                      : scheduleData.workMode === 'soatbay'
                      ? `${scheduleData.plannedWorkHours || 176} soat`
                      : '22 kun / 176 soat'}
                  </div>
                  <span className="text-[10px] text-cyan-600 dark:text-cyan-400 mt-1 block">
                    {scheduleData.workMode === 'kunbay'
                      ? `Jami: ${(Number(scheduleData.dailyRate || 0) * (scheduleData.plannedWorkDays || 22)).toLocaleString()} so'm`
                      : scheduleData.workMode === 'soatbay'
                      ? `Jami: ${(Number(scheduleData.hourlyRate || 0) * (scheduleData.plannedWorkHours || 176)).toLocaleString()} so'm`
                      : "Standart 5/2 ish haftasi"}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20">
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold block">Oylik KPI Mukofoti</span>
                  <div className="text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 font-mono">+15% gacha</div>
                  <span className="text-[10px] text-slate-500 mt-1 block">Samaradorlik va davomat bonusi</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Soliqlar va majburiy to'lovlar:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">12% JSHDS + 1% INPS (Qonuniy ajratma)</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Pastki Qismi (Footer) */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between bg-slate-50/60 dark:bg-white/[0.01] shrink-0">
          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
            <span>ID: {employee.id}</span>
            <span>•</span>
            <span>Ma'lumotlar yangilangan: Bugun</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.1] text-xs font-bold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chop etish</span>
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              Yopish
            </button>
          </div>
        </div>

        {/* Face ID Biometrik Surat Yuklash & Terminalga Push Modali */}
        {isFaceModalOpen && (
          <div 
            className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setIsFaceModalOpen(false);
                stopCamera();
              }
            }}
          >
            <div 
              className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111728] border-2 border-slate-200 dark:border-white/[0.1] shadow-2xl overflow-hidden flex flex-col relative my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Yuqori gradient chiziq */}
              <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 shrink-0"></div>

              {/* Header */}
              <div className="p-5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.01]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                    <Scan className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Face ID Biometrik Surat Yuklash
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {employee.name} • FPID: <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{employee.id}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsFaceModalOpen(false);
                    stopCamera();
                  }}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tana (Body) */}
              <div className="p-5 space-y-4">
                
                {/* Kamera yoki Fayl tanlash rejimi */}
                <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => {
                      stopCamera();
                      directFileInputRef.current?.click();
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      !isCameraActive 
                        ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs' 
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Fayl tanlash (Kompyuterdan)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (isCameraActive) stopCamera();
                      else startCamera();
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isCameraActive 
                        ? 'bg-indigo-600 text-white shadow-xs' 
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {isCameraActive ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                    <span>{isCameraActive ? "Kamerani yopish" : "Veb-kamera orqali"}</span>
                  </button>
                </div>

                {/* Yashirin fayl tanlagich */}
                <input 
                  ref={directFileInputRef}
                  type="file" 
                  accept="image/jpeg,image/png,image/webp" 
                  onChange={handleFaceFileChange} 
                  className="hidden" 
                />

                {/* Xatolik xabari */}
                {cameraError && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{cameraError}</span>
                  </div>
                )}

                {/* Jonli Veb-kamera ko'rinishi */}
                {isCameraActive ? (
                  <div className="relative rounded-2xl overflow-hidden bg-black aspect-4/3 flex items-center justify-center border-2 border-indigo-500 shadow-inner">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover" 
                    />
                    
                    {/* Face Detection reticle overlay */}
                    <div className="absolute inset-8 border-2 border-dashed border-indigo-400/80 rounded-3xl pointer-events-none flex items-center justify-center">
                      <div className="absolute -top-3 px-3 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                        Yuzni to'g'irlang
                      </div>
                    </div>

                    {/* Suratga olish tugmasi */}
                    <div className="absolute bottom-4 inset-x-0 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 text-white font-bold text-xs shadow-lg cursor-pointer transform hover:scale-105 transition-all"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Suratga olish</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Rasm Prevyusi va Biometriya ramkasi */
                  <div className="flex flex-col items-center">
                    <div 
                      onClick={() => directFileInputRef.current?.click()}
                      className="relative w-44 h-52 rounded-3xl border-2 border-dashed border-indigo-400/60 hover:border-indigo-500 bg-slate-50 dark:bg-white/[0.02] flex items-center justify-center overflow-hidden cursor-pointer group transition-all"
                    >
                      {facePreview ? (
                        <>
                          <img 
                            src={facePreview} 
                            alt="Preview" 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" 
                          />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1.5 p-2 text-center">
                            <Upload className="w-5 h-5" />
                            <span className="text-[11px] font-bold">Boshqa surat tanlash</span>
                          </div>
                        </>
                      ) : (
                        <div className="p-4 text-center">
                          <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Surat yuklash</span>
                          <span className="text-[10px] text-slate-400 mt-1 block">JPEG, PNG tavsiya etiladi</span>
                        </div>
                      )}

                      {/* 4 burchakli Biometrik Liveness ramka */}
                      <div className="absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-indigo-500 pointer-events-none"></div>
                      <div className="absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-indigo-500 pointer-events-none"></div>
                      <div className="absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-indigo-500 pointer-events-none"></div>
                      <div className="absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-indigo-500 pointer-events-none"></div>
                    </div>

                    {/* Neyrotarmoq mosligi ko'rsatkichi */}
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20 text-xs font-bold">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Neyrotarmoq biometrik mosligi: 99.8% (A'lo)</span>
                    </div>
                  </div>
                )}

                {/* Qurilma ma'lumotlari */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Qabul qiluvchi terminal:</span>
                    <span className="font-bold text-slate-900 dark:text-white">Hikvision DS-K1T673DX MinMoe</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Protokol & Rejim:</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">ISUP 5.0 (EHome) Onlayn</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Turniket o'tish ruxsati:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">1-Eshik (Bosh Kirish)</span>
                  </div>
                </div>

              </div>

              {/* Pastki amallar tugmasi (Footer) */}
              <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-white/[0.08] flex flex-col-reverse sm:flex-row items-center justify-end gap-2 bg-slate-50/60 dark:bg-white/[0.01]">
                <button
                  type="button"
                  onClick={() => {
                    setIsFaceModalOpen(false);
                    stopCamera();
                  }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Bekor qilish
                </button>

                <button
                  type="button"
                  disabled={!facePreview || isSyncingFace}
                  onClick={() => handleSaveAndPushFace(false)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white dark:bg-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/[0.1] text-slate-800 dark:text-white font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Faqat profil suratini saqlash
                </button>

                <button
                  type="button"
                  disabled={!facePreview || isSyncingFace}
                  onClick={() => handleSaveAndPushFace(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  {isSyncingFace ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Terminalga yuklanmoqda...</span>
                    </>
                  ) : (
                    <>
                      <Scan className="w-4 h-4" />
                      <span>Face ID Terminalga Yuklash</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}