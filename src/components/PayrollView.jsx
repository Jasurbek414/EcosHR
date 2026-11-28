import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import notificationService from '../services/notificationService';
import { 
  BadgePercent, 
  Download, 
  Send, 
  FileSpreadsheet, 
  TrendingUp,
  Award,
  CheckCircle2,
  Check,
  Search,
  Filter,
  Sparkles,
  Zap,
  ShieldAlert,
  AlertTriangle,
  Plus,
  Trash2,
  Settings2,
  Clock,
  UserX,
  FileText,
  X,
  ChevronDown,
  Sliders,
  DollarSign,
  AlertOctagon,
  Building2,
  Save,
  Printer,
  Edit3,
  CreditCard,
  BarChart3,
  PieChart,
  FileCheck2,
  ShieldCheck,
  Eye,
  RefreshCw,
  Briefcase,
  QrCode,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';

function PayrollPagination({ 
  currentPage, 
  totalItems, 
  pageSize, 
  onPageChange, 
  onPageSizeChange,
  pageSizeOptions = [10, 15, 25, 50] 
}) {
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  if (totalItems <= 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  return (
    <div className="p-3.5 sm:p-4 bg-white dark:bg-[#0b0f19] border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs select-none">
      {/* Chap tomon: Xodimlar soni va Sahifa hajmi */}
      <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
        <span>
          Ko'rsatilmoqda: <strong className="font-mono text-slate-900 dark:text-white">{startItem} - {endItem}</strong> / <strong className="font-mono text-indigo-600 dark:text-indigo-400">{totalItems} ta</strong>
        </span>
        <div className="flex items-center gap-1.5 ml-1 border-l border-slate-200 dark:border-white/10 pl-3">
          <span className="text-[11px]">Qatorlar:</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] font-bold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
          >
            {pageSizeOptions.map(opt => (
              <option key={opt} value={opt}>{opt} ta</option>
            ))}
          </select>
        </div>
      </div>

      {/* O'ng tomon: Sahifalar navigatsiyasi */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          {/* Birinchi sahifa */}
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            title="Birinchi sahifa"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          {/* Oldingi sahifa */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Oldingi</span>
          </button>

          {/* Raqamlar */}
          <div className="flex items-center gap-1">
            {getPageNumbers().map((num, idx) => (
              num === '...' ? (
                <span key={`dots-${idx}`} className="px-1.5 py-1 text-slate-400 font-mono">...</span>
              ) : (
                <button
                  key={num}
                  type="button"
                  onClick={() => onPageChange(num)}
                  className={`min-w-7 h-7 px-2 rounded-lg font-mono font-bold transition-all cursor-pointer ${
                    currentPage === num
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  {num}
                </button>
              )
            ))}
          </div>

          {/* Keyingi sahifa */}
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <span className="hidden sm:inline">Keyingi</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* Oxirgi sahifa */}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            title="Oxirgi sahifa"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function PayrollView({ employees = [], activeView = 'vedomost', onSwitchView }) {
  const [selectedMonth, setSelectedMonth] = useState('2026-10');
  const [currentView, setCurrentView] = useState(activeView);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');

  // Toast va Ovoz bildirishnomalari
  const [payrollToast, setPayrollToast] = useState(null);
  const showToast = (msg) => {
    setPayrollToast(msg);
    setTimeout(() => setPayrollToast(null), 3500);
  };

  const playSound = (isSuccess = true) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isSuccess ? 659.25 : 329.63, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
    } catch (e) {}
  };

  // Modallar va qo'shimcha filtrlash holatlari
  const [editingPayrollRecord, setEditingPayrollRecord] = useState(null);
  const [viewingPaySlip, setViewingPaySlip] = useState(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isEditingReportMeta, setIsEditingReportMeta] = useState(false);
  const [payoutStatusFilter, setPayoutStatusFilter] = useState('all'); // 'all' | 'paid' | 'pending' | 'hold'
  const [payrollWorkModeFilter, setPayrollWorkModeFilter] = useState('all'); // 'all' | 'oybay' | 'kunbay' | 'soatbay'

  // Modallar ochilganda fondagi skroll va lipillash (jitter) ni oldini olish
  useEffect(() => {
    const isAnyModalActive = Boolean(isReportModalOpen || viewingPaySlip || editingPayrollRecord);
    if (isAnyModalActive) {
      const origOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = origOverflow;
      };
    }
  }, [isReportModalOpen, viewingPaySlip, editingPayrollRecord]);

  // Buxgalteriya hisoboti rekvizitlari va bank topshiriqnomasi ma'lumotlari
  const [reportMeta, setReportMeta] = useState(() => {
    try {
      const saved = localStorage.getItem('ecoshr_report_metadata');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      companyName: "«ECOSHR» MAS'ULIYATI CHEKLANGAN JAMIYATI",
      bankNote: "Ushbu hisobot bo'yicha to'lovlar «Kapitalbank» ATB va «O'zsanoatqurilishbank» orqali xodimlarning plastik kartalariga to'liq o'tkazish uchun tasdiqlandi. 12% JShDS va 1% INPS soliq ajratmalari belgilangan tartibda Davlat soliq qo'mitasi hamda Xalq bankiga yo'naltirilgan.",
      accountantTitle: "Bosh Buxgalter va Moliya Departamenti",
      accountantSub: "Elektron to'lov reestriga biriktirildi",
      registryNo: "ECO-PAY-2026-10",
      directorName: "Boltabaev M.",
      managementTitle: "«ecosHR» MCHJ Boshqaruvi",
      reportDate: "2026-10-31",
      stampText: "TASDIQLANDI",
      stampOrg: "ECOSHR.UZ"
    };
  });

  const saveReportMeta = (updated) => {
    setReportMeta(updated);
    try {
      localStorage.setItem('ecoshr_report_metadata', JSON.stringify(updated));
    } catch {}
    // Server bazasiga doimiy saqlash
    fetch('/api/settings/report_metadata', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    }).catch(() => {});

    playSound(true);
    showToast("✓ Hisobot rekvizitlari va bank topshiriqnomasi ma'lumotlari saqlandi!");
    setIsEditingReportMeta(false);
  };

  // Saqlangan payroll ma'lumotlari (tahrirlangan stavkalar, bonus, avans, status)
  const [customPayrollMap, setCustomPayrollMap] = useState(() => {
    try {
      const saved = localStorage.getItem('ecoshr_payroll_custom_map');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const saveCustomPayroll = (empId, fields) => {
    setCustomPayrollMap(prev => {
      const updated = {
        ...prev,
        [empId]: {
          ...(prev[empId] || {}),
          ...fields,
          updatedAt: new Date().toLocaleDateString('uz-UZ')
        }
      };
      try {
        localStorage.setItem('ecoshr_payroll_custom_map', JSON.stringify(updated));
      } catch (e) {}
      // Server bazasiga doimiy saqlash
      fetch('/api/settings/payroll_custom_map', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      }).catch(() => {});
      return updated;
    });
  };

  // Serverdan saqlangan sozlamalar va hisobot rekvizitlarini yuklash
  useEffect(() => {
    fetch('/api/settings/all')
      .then(res => res.json())
      .then(data => {
        if (data && data.success && data.settings) {
          if (data.settings.report_metadata) {
            setReportMeta(prev => ({ ...prev, ...data.settings.report_metadata }));
            try {
              localStorage.setItem('ecoshr_report_metadata', JSON.stringify(data.settings.report_metadata));
            } catch {}
          }
          if (data.settings.payroll_custom_map) {
            setCustomPayrollMap(prev => ({ ...prev, ...data.settings.payroll_custom_map }));
            try {
              localStorage.setItem('ecoshr_payroll_custom_map', JSON.stringify(data.settings.payroll_custom_map));
            } catch {}
          }
        }
      })
      .catch(() => {});
  }, []);

  // Sync prop changes
  useEffect(() => {
    if (activeView) {
      setCurrentView(activeView);
    }
  }, [activeView]);

  const handleViewChange = (view) => {
    setCurrentView(view);
    if (onSwitchView) {
      onSwitchView(view);
    }
  };

  // KPI states - track approved bonuses
  const [approvedKpis, setApprovedKpis] = useState({});

  const toggleApproveKpi = (id) => {
    setApprovedKpis(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Jarimalar & Shtraflar holati (localStorage bilan integratsiya)
  const defaultPenalties = useMemo(() => [
    {
      id: "JRM-2026-001",
      employeeId: "1",
      employeeName: "Muhammadjon Boltabaev",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/1.jpg",
      department: "Rahbariyat",
      reason: "Kechikish (25 daqiqa)",
      type: "Kechikish",
      amount: 50000,
      date: "2026-10-24 09:25",
      status: "deducted",
      author: "Kadrlar bo'limi",
      notes: "Ertalabki muhim yig'ilishga 25 daqiqa kechikib keldi"
    },
    {
      id: "JRM-2026-002",
      employeeId: "5115770233",
      employeeName: "Dedaxojayev Shokirjon",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/5115770233.jpg",
      department: "Mutaxassislar",
      reason: "Ichki tartib qoidasini buzish",
      type: "Intizom",
      amount: 150000,
      date: "2026-10-26 14:10",
      status: "pending",
      author: "Direktor buyrug'i",
      notes: "Xavfsizlik talablariga rioya qilinmagan (Buyruq #42)"
    },
    {
      id: "JRM-2026-003",
      employeeId: "6346500818",
      employeeName: "Jamshit Muzaffarov",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/6346500818.jpg",
      department: "Muhandislik",
      reason: "Kechikish (40 daqiqa)",
      type: "Kechikish",
      amount: 100000,
      date: "2026-10-28 09:40",
      status: "deducted",
      author: "Face ID avtomatika",
      notes: "Face ID terminali orqali avtomatik qayd etilgan kechikish"
    },
    {
      id: "JRM-2026-004",
      employeeId: "104",
      employeeName: "Sardor Olimov",
      avatar: null,
      department: "Sotuv bo'limi",
      reason: "Sababsiz ishga kelmaslik (Progul)",
      type: "Progul",
      amount: 300000,
      date: "2026-10-21",
      status: "pending",
      author: "Kadrlar bo'limi",
      notes: "O'z vaqtida ogohlantirmagan holda 1 ish kuni sababsiz qoldirildi"
    }
  ], []);

  const [penalties, setPenalties] = useState(() => {
    try {
      const saved = localStorage.getItem('ecoshr_penalties_data');
      return saved ? JSON.parse(saved) : defaultPenalties;
    } catch {
      return defaultPenalties;
    }
  });

  const savePenaltiesToStorage = (updated) => {
    setPenalties(updated);
    try {
      localStorage.setItem('ecoshr_penalties_data', JSON.stringify(updated));
    } catch (e) {
      console.warn("Storage save error", e);
    }
  };

  // Jarimalar sozlamalari (Konfiguratsiya stavkalari)
  const defaultSettings = {
    late15: 0,
    late30: 50000,
    late60: 100000,
    unexcusedAbsence: 300000,
    dressCode: 50000,
    discipline: 150000,
    maxDeductionPercent: 30,
    autoFaceIdSync: true
  };

  const [penaltySettings, setPenaltySettings] = useState(() => {
    try {
      const saved = localStorage.getItem('ecoshr_penalty_settings');
      return saved ? JSON.parse(saved) : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddPenaltyModalOpen, setIsAddPenaltyModalOpen] = useState(false);
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);
  const [penaltyFilterStatus, setPenaltyFilterStatus] = useState('all');

  // Yangi jarima yozish shakli ma'lumotlari
  const [newFineForm, setNewFineForm] = useState({
    employeeId: '',
    reason: 'Kechikish (15 daqiqadan ko\'p)',
    type: 'Kechikish',
    amount: 50000,
    date: new Date().toISOString().slice(0, 16),
    status: 'pending',
    author: 'Buxgalteriya / HR',
    notes: ''
  });

  const handleSaveSettings = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('ecoshr_penalty_settings', JSON.stringify(penaltySettings));
    } catch (err) {
      console.warn(err);
    }
    setSettingsSavedToast(true);
    setTimeout(() => setSettingsSavedToast(false), 3000);
  };

  const handleToggleDeductStatus = (id) => {
    const updated = penalties.map(p => {
      if (p.id === id) {
        return {
          ...p,
          status: p.status === 'deducted' ? 'pending' : 'deducted'
        };
      }
      return p;
    });
    savePenaltiesToStorage(updated);
  };

  const handleDeletePenalty = (id) => {
    if (window.confirm("Rostdan ham ushbu jarimani o'chirmoqchimisiz?")) {
      const updated = penalties.filter(p => p.id !== id);
      savePenaltiesToStorage(updated);
    }
  };

  const handleCreatePenalty = (e) => {
    e.preventDefault();
    if (!newFineForm.employeeId) {
      alert("Iltimos, xodimni tanlang!");
      return;
    }

    const emp = employees.find(e => String(e.id) === String(newFineForm.employeeId)) || {
      name: "Xodim #" + newFineForm.employeeId,
      department: "Umumiy",
      avatar: null
    };

    const newEntry = {
      id: `JRM-2026-${String(penalties.length + 1).padStart(3, '0')}`,
      employeeId: newFineForm.employeeId,
      employeeName: emp.name || emp.full_name || "Xodim",
      avatar: emp.avatar || emp.photo_url || null,
      department: emp.department || "Bo'lim ko'rsatilmagan",
      reason: newFineForm.reason,
      type: newFineForm.type,
      amount: Number(newFineForm.amount) || 50000,
      date: newFineForm.date.replace('T', ' '),
      status: newFineForm.status,
      author: newFineForm.author,
      notes: newFineForm.notes || "Belgilangan tartibda jarima yozildi"
    };

    const updated = [newEntry, ...penalties];
    savePenaltiesToStorage(updated);
    setIsAddPenaltyModalOpen(false);

    // Markaziy tizimga real jarima bildirishnomasi yuborish
    notificationService.notify({
      title: "Yangi jarima yozildi",
      desc: `${newEntry.employeeName} ga ${newEntry.amount.toLocaleString()} so'm miqdorida jarima rasmiylashtirildi (${newEntry.reason}).`,
      category: "moliya",
      iconType: "alert",
      targetTab: "buxgalteriya-jarimalar",
      actionType: "link",
      actionLabel: "Jarimalar bo'limi"
    });
    // Reset form
    setNewFineForm({
      employeeId: '',
      reason: 'Kechikish (15 daqiqadan ko\'p)',
      type: 'Kechikish',
      amount: 50000,
      date: new Date().toISOString().slice(0, 16),
      status: 'pending',
      author: 'Buxgalteriya / HR',
      notes: ''
    });
  };

  // Har bir xodim uchun to'liq maosh va soliq hisob-kitobi (Oylik, Kunbay, Soatbay rejimlarini qo'llab-quvvatlaydi)
  const getEmployeePayroll = (emp, idx) => {
    const custom = customPayrollMap[emp.id] || {};
    
    // Ish rejimi: oybay (oklad), kunbay (kunlik stavka), soatbay (soatlik stavka)
    const numId = parseInt(String(emp.id).replace(/[^0-9]/g, '')) || (idx + 1);
    const workMode = custom.workMode || emp.workMode || (numId % 7 === 1 ? 'soatbay' : numId % 7 === 3 ? 'kunbay' : 'oybay');

    let baseSalary = 18500000;
    let workedDays = custom.workedDays !== undefined ? Number(custom.workedDays) : 22;
    let workedHours = custom.workedHours !== undefined ? Number(custom.workedHours) : 176;
    let dailyRate = custom.dailyRate || emp.dailyRate || 500000;
    let hourlyRate = custom.hourlyRate || emp.hourlyRate || 75000;

    if (workMode === 'kunbay') {
      workedDays = custom.workedDays !== undefined ? Number(custom.workedDays) : (19 + (numId % 4));
      dailyRate = custom.dailyRate || emp.dailyRate || 500000;
      baseSalary = custom.gross !== undefined ? Number(custom.gross) : Math.round(dailyRate * workedDays);
    } else if (workMode === 'soatbay') {
      workedHours = custom.workedHours !== undefined ? Number(custom.workedHours) : (155 + (numId % 26));
      hourlyRate = custom.hourlyRate || emp.hourlyRate || 75000;
      baseSalary = custom.gross !== undefined ? Number(custom.gross) : Math.round(hourlyRate * workedHours);
    } else {
      // oybay (standart oylik oklad)
      baseSalary = custom.gross !== undefined ? Number(custom.gross) : (parseInt(String(emp.salary || '').replace(/[^0-9]/g, '')) || 18500000);
      dailyRate = Math.round(baseSalary / 22);
      hourlyRate = Math.round(baseSalary / 176);
    }

    const bonus = custom.bonus !== undefined ? Number(custom.bonus) : Math.round(baseSalary * (0.10 + ((idx % 4) * 0.05)));
    const advance = custom.advance !== undefined ? Number(custom.advance) : Math.round(baseSalary * 0.25);
    
    // Ushlangan jarimalar summasi
    const empFinesSum = penalties
      .filter(p => String(p.employeeId) === String(emp.id) && p.status === 'deducted')
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const penaltiesAmount = custom.penalties !== undefined ? Number(custom.penalties) : empFinesSum;

    const totalEarnings = baseSalary + bonus;
    const incomeTax = Math.round(totalEarnings * 0.12); // JShDS 12%
    const inpsTax = Math.round(totalEarnings * 0.01); // INPS 1%
    const totalDeductions = incomeTax + inpsTax + advance + penaltiesAmount;
    const netSalary = Math.max(0, totalEarnings - totalDeductions);

    return {
      id: emp.id,
      name: emp.name || emp.full_name || "Xodim",
      role: emp.role || "Mutaxassis",
      department: emp.department || "Boshqaruv",
      avatar: emp.avatar || emp.photo_url || `https://api.ecoshr.uz/static/uploads/faces/${emp.id}.jpg`,
      workMode: workMode,
      dailyRate: dailyRate,
      hourlyRate: hourlyRate,
      workedDays: workedDays,
      workedHours: workedHours,
      gross: baseSalary,
      bonus: bonus,
      totalEarnings: totalEarnings,
      advance: advance,
      penalties: penaltiesAmount,
      incomeTax: incomeTax,
      inps: inpsTax,
      totalDeductions: totalDeductions,
      net: netSalary,
      status: custom.status || ((idx % 6 === 0) ? 'pending' : (idx % 15 === 0) ? 'hold' : 'paid'),
      paymentMethod: custom.paymentMethod || 'Uzcard / Humo',
      cardNumber: custom.cardNumber || `8600 **** **** ${1000 + ((idx * 37) % 9000)}`,
      notes: custom.notes || '',
      updatedAt: custom.updatedAt || '2026-10-31'
    };
  };

  // Dinamik jamlanma vedomost statistikasi
  const payrollStats = useMemo(() => {
    let sumGross = 0;
    let sumBonus = 0;
    let sumTax = 0;
    let sumInps = 0;
    let sumAdvance = 0;
    let sumPenalties = 0;
    let sumNet = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let holdCount = 0;

    employees.forEach((emp, idx) => {
      const rec = getEmployeePayroll(emp, idx);
      sumGross += rec.gross;
      sumBonus += rec.bonus;
      sumTax += rec.incomeTax;
      sumInps += rec.inps;
      sumAdvance += rec.advance;
      sumPenalties += rec.penalties;
      sumNet += rec.net;
      if (rec.status === 'paid') paidCount++;
      else if (rec.status === 'pending') pendingCount++;
      else if (rec.status === 'hold') holdCount++;
    });

    const fmt = (v) => new Intl.NumberFormat('uz-UZ').format(v) + " so'm";
  const formatMoney = (v) => new Intl.NumberFormat('uz-UZ').format(Math.round(v || 0));

    return {
      totalGrossNum: sumGross + sumBonus,
      totalGross: fmt(sumGross + sumBonus),
      totalBaseGross: fmt(sumGross),
      totalBonus: fmt(sumBonus),
      totalTaxes: fmt(sumTax + sumInps),
      totalTaxNum: sumTax + sumInps,
      totalAdvance: fmt(sumAdvance),
      totalAdvanceNum: sumAdvance,
      totalPenalties: fmt(sumPenalties),
      totalPenaltiesNum: sumPenalties,
      totalNet: fmt(sumNet),
      totalNetNum: sumNet,
      totalKpiBonus: fmt(sumBonus),
      paidCount,
      pendingCount,
      holdCount,
      totalCount: employees.length || 257
    };
  }, [employees, customPayrollMap, penalties]);

  // Bo'limlar kesimidagi jamlanma hisobot
  const departmentBreakdown = useMemo(() => {
    const map = {};
    employees.forEach((emp, idx) => {
      const rec = getEmployeePayroll(emp, idx);
      const dept = rec.department || "Boshqaruv";
      if (!map[dept]) {
        map[dept] = { dept, count: 0, gross: 0, tax: 0, net: 0, advance: 0 };
      }
      map[dept].count += 1;
      map[dept].gross += rec.totalEarnings;
      map[dept].tax += (rec.incomeTax + rec.inps);
      map[dept].advance += rec.advance;
      map[dept].net += rec.net;
    });
    return Object.values(map);
  }, [employees, customPayrollMap, penalties]);

  // Haqiqiy Excel (CSV) eksport
  const handleExportCSV = () => {
    const headers = [
      "Xodim ID",
      "F.I.O",
      "Bo'lim",
      "Lavozim",
      "Oklad (Gross)",
      "Bonus/KPI",
      "Jami Daromad",
      "JShDS (12%)",
      "INPS (1%)",
      "Avans",
      "Jarimalar",
      "Sof Maosh (Net)",
      "To'lov Holati",
      "To'lov Usuli",
      "Karta Raqami"
    ];

    const rows = employees.map((emp, idx) => {
      const rec = getEmployeePayroll(emp, idx);
      return [
        `"${rec.id}"`,
        `"${rec.name}"`,
        `"${rec.department}"`,
        `"${rec.role}"`,
        rec.gross,
        rec.bonus,
        rec.totalEarnings,
        rec.incomeTax,
        rec.inps,
        rec.advance,
        rec.penalties,
        rec.net,
        `"${rec.status === 'paid' ? 'To\'langan' : rec.status === 'pending' ? 'Kutilmoqda' : 'Ushlab qolingan'}"`,
        `"${rec.paymentMethod}"`,
        `"${rec.cardNumber}"`
      ].join(";");
    });

    const csvContent = "\uFEFF" + [headers.join(";"), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `ecosHR_Oylik_Vedomosti_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    playSound(true);
    showToast(`✓ ${selectedMonth} oyi uchun Excel (CSV) vedomosti yuklab olindi`);
  };

  // Bankka ommaviy to'lov topshirig'i
  const handleBulkMarkPaid = () => {
    const updated = { ...customPayrollMap };
    employees.forEach((emp) => {
      const current = updated[emp.id] || {};
      updated[emp.id] = { ...current, status: 'paid', updatedAt: new Date().toLocaleDateString('uz-UZ') };
    });
    setCustomPayrollMap(updated);
    try {
      localStorage.setItem('ecoshr_payroll_custom_map', JSON.stringify(updated));
    } catch (e) {}
    playSound(true);
    showToast(`✓ Barcha ${employees.length} ta xodimga bank orqali maosh to'landi va vedomost tasdiqlandi!`);
  };

  // Jarimalar hisob-kitoblari
  const { totalFinesSum, totalFinesDeducted, totalFinesPending } = useMemo(() => {
    let sum = 0;
    let deducted = 0;
    let pending = 0;

    penalties.forEach(p => {
      const amt = Number(p.amount) || 0;
      sum += amt;
      if (p.status === 'deducted') {
        deducted += amt;
      } else {
        pending += amt;
      }
    });

    const fmt = (v) => new Intl.NumberFormat('uz-UZ').format(v) + " so'm";
  const formatMoney = (v) => new Intl.NumberFormat('uz-UZ').format(Math.round(v || 0));
    return {
      totalFinesSum: fmt(sum),
      totalFinesDeducted: fmt(deducted),
      totalFinesPending: fmt(pending)
    };
  }, [penalties]);

  // Departments list for filtering
  const departments = useMemo(() => {
    const depts = Array.from(new Set(employees.map(e => e.department).filter(Boolean)));
    return ["all", ...depts];
  }, [employees]);

  // Filtrlangan xodimlar ro'yxati (KPI va boshqa umumiy ko'rinishlar uchun)
  const filteredEmployees = useMemo(() => {
    return (employees || []).filter(emp => {
      const q = (searchTerm || '').toLowerCase();
      const matchSearch = !searchTerm ||
        emp.name?.toLowerCase().includes(q) ||
        emp.role?.toLowerCase().includes(q) ||
        String(emp.id).includes(q);
      const matchDept = selectedDept === 'all' || emp.department === selectedDept;
      return matchSearch && matchDept;
    });
  }, [employees, searchTerm, selectedDept]);

  // Filtrlangan xodimlar ro'yxati (payroll ma'lumotlari bilan)
  const filteredPayrollRecords = useMemo(() => {
    return employees
      .map((emp, idx) => getEmployeePayroll(emp, idx))
      .filter(rec => {
        const q = searchTerm.toLowerCase();
        const matchSearch = !searchTerm ||
          rec.name.toLowerCase().includes(q) ||
          rec.role.toLowerCase().includes(q) ||
          String(rec.id).includes(q) ||
          rec.cardNumber.includes(q);
        const matchDept = selectedDept === 'all' || rec.department === selectedDept;
        const matchStatus = payoutStatusFilter === 'all' || rec.status === payoutStatusFilter;
        const matchMode = payrollWorkModeFilter === 'all' || rec.workMode === payrollWorkModeFilter;
        return matchSearch && matchDept && matchStatus && matchMode;
      });
  }, [employees, searchTerm, selectedDept, payoutStatusFilter, payrollWorkModeFilter, customPayrollMap, penalties]);

  const filteredPenalties = useMemo(() => {
    return penalties.filter(p => {
      const matchSearch = p.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.id?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = penaltyFilterStatus === 'all' || p.status === penaltyFilterStatus;
      return matchSearch && matchStatus;
    });
  }, [penalties, searchTerm, penaltyFilterStatus]);

  const fmt = (v) => new Intl.NumberFormat('uz-UZ').format(v) + " so'm";
  const formatMoney = (v) => new Intl.NumberFormat('uz-UZ').format(Math.round(v || 0));

  // Sahifalash (Pagination) holatlari
  const [payrollPage, setPayrollPage] = useState(1);
  const [payrollPageSize, setPayrollPageSize] = useState(15);

  const [kpiPage, setKpiPage] = useState(1);
  const [kpiPageSize, setKpiPageSize] = useState(15);

  const [penaltiesPage, setPenaltiesPage] = useState(1);
  const [penaltiesPageSize, setPenaltiesPageSize] = useState(10);

  // Filtrlash o'zgarganda sahifani 1-ga qaytarish
  useEffect(() => {
    setPayrollPage(1);
  }, [searchTerm, selectedDept, payoutStatusFilter, payrollWorkModeFilter]);

  useEffect(() => {
    setKpiPage(1);
  }, [searchTerm, selectedDept]);

  useEffect(() => {
    setPenaltiesPage(1);
  }, [searchTerm, penaltyFilterStatus]);

  // Sahifalangan ma'lumotlar
  const paginatedPayrollRecords = useMemo(() => {
    const start = (payrollPage - 1) * payrollPageSize;
    return filteredPayrollRecords.slice(start, start + payrollPageSize);
  }, [filteredPayrollRecords, payrollPage, payrollPageSize]);

  const paginatedKpiEmployees = useMemo(() => {
    const start = (kpiPage - 1) * kpiPageSize;
    return filteredEmployees.slice(start, start + kpiPageSize);
  }, [filteredEmployees, kpiPage, kpiPageSize]);

  const paginatedPenalties = useMemo(() => {
    const start = (penaltiesPage - 1) * penaltiesPageSize;
    return filteredPenalties.slice(start, start + penaltiesPageSize);
  }, [filteredPenalties, penaltiesPage, penaltiesPageSize]);

  return (
    <div className="space-y-6">
      
      {/* Top Header: Section Title, Sub-view switcher & Month Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-1 gap-3.5">
        <div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight">
            {currentView === 'vedomost' && "Oylik Maosh Vedomosti (Payroll)"}
            {currentView === 'kpi' && "Xodimlarning KPI Mukofot Jamg'armasi"}
            {currentView === 'jarimalar' && "Jarimalar va Intizomiy Jazolar"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {currentView === 'vedomost' && "Barcha bo'limlar bo'yicha oylik hisob-kitob, tahrirlash va soliq ajratmalari"}
            {currentView === 'kpi' && "Ko'rsatkichlar ijrosi bo'yicha bonuslar, tahrirlash va to'lovlar"}
            {currentView === 'jarimalar' && "Kechikishlar va intizom buzilishi bo'yicha jarimalar va ushlanmalar"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 3 ta mustaqil menyu almashuvi */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06]">
            <button
              onClick={() => handleViewChange('vedomost')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentView === 'vedomost'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/80 dark:border-white/[0.1]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BadgePercent className="w-3.5 h-3.5" />
              <span>Maosh Vedomosti</span>
            </button>
            <button
              onClick={() => handleViewChange('kpi')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentView === 'kpi'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/80 dark:border-white/[0.1]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>KPI Bonus</span>
            </button>
            <button
              onClick={() => handleViewChange('jarimalar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentView === 'jarimalar'
                  ? 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-xs border border-slate-200/80 dark:border-white/[0.1]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
              <span>Jarimalar</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-white/[0.08] rounded-xl font-bold text-slate-800 dark:text-slate-200 cursor-pointer shadow-2xs outline-none"
            >
              <option value="2026-10">Oktabr, 2026 (Joriy)</option>
              <option value="2026-09">Sentabr, 2026 (To'langan)</option>
              <option value="2026-08">Avgust, 2026 (To'langan)</option>
            </select>
          </div>
        </div>
      </div>

      {/* VIEW 1: REGULAR PAYROLL VEDOMOST */}
      {currentView === 'vedomost' && (
        <div className="space-y-6">
          
          {/* 1. BENTO 4 TA ASOSIY STATISTIKA KARTALARI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Yalpi ish haqi jamg'armasi */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Yalpi Jamg'arma (Gross)</span>
                <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                  <BadgePercent className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white mt-2 font-mono">
                {payrollStats.totalGross}
              </div>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1">
                {payrollStats.totalCount} xodim • Oklad: {payrollStats.totalBaseGross}
              </p>
            </div>

            {/* Soliqlar (12% JShDS + 1% INPS) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-rose-200/80 dark:border-rose-500/25 shadow-xs bg-rose-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-700 dark:text-rose-400">Soliqlar (12% + 1% INPS)</span>
                <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
                  <FileText className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl lg:text-3xl font-black text-rose-600 dark:text-rose-400 mt-2 font-mono">
                {payrollStats.totalTaxes}
              </div>
              <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium mt-1">
                Davlat byudjeti va pensiya jamg'armasiga
              </p>
            </div>

            {/* Avans va Jarimalar (Ushlanmalar) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-amber-200/80 dark:border-amber-500/25 shadow-xs bg-amber-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Avans & Jarimalar</span>
                <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl lg:text-3xl font-black text-amber-600 dark:text-amber-400 mt-2 font-mono">
                {payrollStats.totalAdvance}
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-1">
                Jarimalar ushlanmasi: {payrollStats.totalPenalties}
              </p>
            </div>

            {/* Sof To'lanadigan (Net Payout) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-emerald-200/80 dark:border-emerald-500/25 shadow-xs bg-emerald-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Sof To'lov (Net Payout)</span>
                <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                  <CreditCard className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl lg:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-mono">
                {payrollStats.totalNet}
              </div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                To'langan: {payrollStats.paidCount} ta • Kutilmoqda: {payrollStats.pendingCount} ta
              </p>
            </div>

          </div>

          {/* 2. ZAMONAVIY BOSHQARUV VA AMALLAR PANELI */}
          <div className="p-3 sm:p-3.5 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#101524] border border-slate-200/90 dark:border-white/[0.08] shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            
            {/* Chap tomon: Qidiruv, Bo'lim va To'lov statusi filtri */}
            <div className="flex flex-wrap items-center gap-2.5">
              
              {/* Qidiruv qutisi */}
              <div className="relative min-w-[200px] sm:min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Xodim, lavozim yoki karta..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 font-medium outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#0c101c] focus:ring-2 focus:ring-indigo-500/15 transition-all shadow-2xs"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Bo'lim filtri */}
              <div className="relative">
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="appearance-none pl-8.5 pr-8 py-2 text-xs bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-xl font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 cursor-pointer shadow-2xs"
                >
                  <option value="all">Barcha bo'limlar</option>
                  {departments.filter(d => d !== 'all').map((d, i) => (
                    <option key={i} value={d}>{d}</option>
                  ))}
                </select>
                <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Ish rejimi filtri (Oylik, Kunbay, Soatbay) */}
              <div className="relative">
                <select
                  value={payrollWorkModeFilter}
                  onChange={(e) => setPayrollWorkModeFilter(e.target.value)}
                  className="appearance-none pl-8.5 pr-8 py-2 text-xs bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-xl font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 cursor-pointer shadow-2xs"
                >
                  <option value="all">Barcha rejimlar</option>
                  <option value="oybay">💳 Oylik (Oklad)</option>
                  <option value="kunbay">📅 Kunbay</option>
                  <option value="soatbay">⏱️ Soatbay</option>
                </select>
                <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* To'lov holati bo'yicha Segmented Control */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/60 dark:border-white/[0.06] overflow-x-auto no-scrollbar shrink-0">
                {[
                  { id: 'all', label: 'Barchasi', count: payrollStats.totalCount, dot: null },
                  { id: 'paid', label: 'To\'langan', count: payrollStats.paidCount, dot: 'bg-emerald-500' },
                  { id: 'pending', label: 'Kutilmoqda', count: payrollStats.pendingCount, dot: 'bg-amber-500' },
                  { id: 'hold', label: 'Ushlangan', count: payrollStats.holdCount, dot: 'bg-rose-500' }
                ].map(st => {
                  const isActive = payoutStatusFilter === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setPayoutStatusFilter(st.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer shrink-0 ${
                        isActive
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/60 dark:border-white/[0.08]'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      {st.dot && <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />}
                      <span>{st.label}</span>
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-md ${
                        isActive ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300' : 'bg-slate-200/70 dark:bg-white/[0.07] text-slate-500'
                      }`}>
                        {st.count}
                      </span>
                    </button>
                  );
                })}
              </div>

            </div>

            {/* O'ng tomon: Hisobot Tayyorlash, Excel va Bankka O'tkazish */}
            <div className="flex flex-wrap items-center gap-2 justify-end">
              
              {/* 1. Hisobot Tayyorlash */}
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-800 dark:text-slate-200 transition-all cursor-pointer shadow-2xs active:scale-95"
                title="Oylik buxgalteriya jamlanma hisobotini generatsiya qilish va chop etish"
              >
                <BarChart3 className="w-3.5 h-3.5 text-indigo-500" />
                <span>Hisobot Tayyorlash</span>
              </button>

              {/* 2. Excel (CSV) Yuklash */}
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30 transition-all cursor-pointer shadow-2xs active:scale-95"
                title="Barcha xodimlar vedomostini Excel (CSV) faylida yuklab olish"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Excel Yuklash</span>
              </button>

              {/* 3. Bankka Ommaviy O'tkazish */}
              <button
                onClick={handleBulkMarkPaid}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white transition-all shadow-sm shadow-indigo-600/30 cursor-pointer"
                title="Barcha kutilayotgan oyliklarni bank to'lov tizimi orqali to'langan deb tasdiqlash"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Bankka O'tkazish</span>
              </button>

            </div>

          </div>

          {/* 3. KENGAYTIRILGAN MAOSH JADVALI (TAHRIRLASH VA ISHLOV BERISH) */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0b0f19] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Xodim</th>
                    <th className="py-3.5 px-3">Bo'lim</th>
                    <th className="py-3.5 px-3">Rejim</th>
                    <th className="py-3.5 px-3 text-right">Oklad (Gross)</th>
                    <th className="py-3.5 px-3 text-right">Bonus / KPI</th>
                    <th className="py-3.5 px-3 text-right">Avans</th>
                    <th className="py-3.5 px-3 text-right">Jarimalar</th>
                    <th className="py-3.5 px-3 text-right">Soliq (13%)</th>
                    <th className="py-3.5 px-3 text-right font-black text-slate-900 dark:text-white">Sof Maosh (Net)</th>
                    <th className="py-3.5 px-3 text-center">Holati</th>
                    <th className="py-3.5 px-4 text-center">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filteredPayrollRecords.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400">
                        <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        <p className="font-bold text-sm text-slate-600 dark:text-slate-300">Xodimlar topilmadi</p>
                        <p className="text-xs text-slate-400 mt-0.5">Filtrlash yoki qidiruv so'zini o'zgartirib ko'ring</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedPayrollRecords.map((rec) => {
                      const isPaid = rec.status === 'paid';
                      const isPending = rec.status === 'pending';
                      const isHold = rec.status === 'hold';

                      return (
                        <tr key={rec.id} className="hover:bg-indigo-50/20 dark:hover:bg-white/[0.02] transition-colors group">
                          
                          {/* Xodim ma'lumotlari */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <img 
                                src={rec.avatar} 
                                alt={rec.name} 
                                onError={(e) => { e.target.src = "https://api.ecoshr.uz/static/uploads/faces/1.jpg"; }}
                                className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10 shrink-0" 
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 dark:text-white truncate">{rec.name}</p>
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">#{rec.id}</span>
                                  <span>•</span>
                                  <span className="truncate">{rec.role}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Bo'lim */}
                          <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-medium text-[11.5px]">
                            {rec.department}
                          </td>

                          {/* Ish Rejimi (Oylik, Kunbay, Soatbay) */}
                          <td className="py-3 px-3">
                            {rec.workMode === 'kunbay' && (
                              <span 
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-200/80 dark:border-cyan-500/30 whitespace-nowrap"
                                title={`Kunlik stavka: ${fmt(rec.dailyRate)} • ${rec.workedDays} ish kuni`}
                              >
                                <span>📅 Kunbay</span>
                                <span className="opacity-75 font-mono">({rec.workedDays} k)</span>
                              </span>
                            )}
                            {rec.workMode === 'soatbay' && (
                              <span 
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 whitespace-nowrap"
                                title={`Soatlik stavka: ${fmt(rec.hourlyRate)} • ${rec.workedHours} soat`}
                              >
                                <span>⏱️ Soatbay</span>
                                <span className="opacity-75 font-mono">({rec.workedHours} s)</span>
                              </span>
                            )}
                            {rec.workMode !== 'kunbay' && rec.workMode !== 'soatbay' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/30 whitespace-nowrap">
                                <span>💳 Oylik</span>
                              </span>
                            )}
                          </td>

                          {/* Oklad (Gross) */}
                          <td className="py-3 px-3 font-mono font-semibold text-slate-900 dark:text-white text-right">
                            {fmt(rec.gross)}
                          </td>

                          {/* Bonus / KPI */}
                          <td className="py-3 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400 text-right">
                            +{fmt(rec.bonus)}
                          </td>

                          {/* Avans */}
                          <td className="py-3 px-3 font-mono text-amber-600 dark:text-amber-400 text-right">
                            -{fmt(rec.advance)}
                          </td>

                          {/* Jarimalar */}
                          <td className="py-3 px-3 font-mono text-rose-500 text-right">
                            {rec.penalties > 0 ? `-${fmt(rec.penalties)}` : "0 so'm"}
                          </td>

                          {/* Soliq (12% JShDS + 1% INPS) */}
                          <td className="py-3 px-3 font-mono text-rose-600 dark:text-rose-400 text-right text-[11px]">
                            -{fmt(rec.incomeTax + rec.inps)}
                          </td>

                          {/* Sof Maosh (Net) */}
                          <td className="py-3 px-3 font-mono font-black text-slate-900 dark:text-white text-right text-[12.5px] bg-slate-50/50 dark:bg-white/[0.01]">
                            {fmt(rec.net)}
                          </td>

                          {/* Holati */}
                          <td className="py-3 px-3 text-center">
                            {isPaid && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-500/30">
                                <Check className="w-3 h-3" /> To'langan
                              </span>
                            )}
                            {isPending && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-200/70 dark:border-amber-500/30">
                                <Clock className="w-3 h-3" /> Kutilmoqda
                              </span>
                            )}
                            {isHold && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-200/70 dark:border-rose-500/30">
                                <AlertTriangle className="w-3 h-3" /> Ushlangan
                              </span>
                            )}
                          </td>

                          {/* Amallar: Tahrirlash va To'lov varaqasi */}
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              
                              {/* 1. Tahrirlash tugmasi */}
                              <button
                                onClick={() => setEditingPayrollRecord({ ...rec })}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-indigo-500/10 text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-all cursor-pointer"
                                title="Oklad, bonus, avans yoki to'lov holatini tahrirlash"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* 2. To'lov varaqasi (Pay Slip) */}
                              <button
                                onClick={() => setViewingPaySlip(rec)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-300 hover:text-slate-900 transition-all cursor-pointer"
                                title="Shaxsiy hisob-kitob to'lov varaqasini ko'rish va chop etish"
                              >
                                <Eye className="w-3.5 h-3.5 text-indigo-500" />
                              </button>

                            </div>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Vedomost Sahifalash (Pagination) */}
            <PayrollPagination 
              currentPage={payrollPage}
              totalItems={filteredPayrollRecords.length}
              pageSize={payrollPageSize}
              onPageChange={setPayrollPage}
              onPageSizeChange={(newSize) => { setPayrollPageSize(newSize); setPayrollPage(1); }}
              pageSizeOptions={[10, 15, 25, 50]}
            />
          </div>

        </div>
      )}

      {/* VIEW 2: KPI BONUS VIEW */}
      {currentView === 'kpi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">Jami KPI Mukofot Jamg'armasi</span>
              <div className="text-2xl sm:text-3xl font-black text-amber-500 dark:text-amber-400 mt-2 font-mono">{payrollStats.totalKpiBonus}</div>
              <span className="text-[11px] text-slate-400 mt-1 block">Oylik natijalar bo'yicha hisoblangan</span>
            </div>
            <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">O'rtacha KPI Bajarilishi</span>
              <div className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-2 font-mono">104.2%</div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">+4.2% reja oshig'i bilan</span>
            </div>
            <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">Tasdiqlangan Bonuslar</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-mono">
                {Object.values(approvedKpis).filter(Boolean).length} / {filteredEmployees.length}
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Rahbariyat tomonidan tasdiqlangan</span>
            </div>
          </div>

          {/* KPI Table */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0b0f19] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Xodim</th>
                    <th className="py-3.5 px-4">KPI Ijrosi</th>
                    <th className="py-3.5 px-4">Bonus %</th>
                    <th className="py-3.5 px-4">Mukofot Summasi</th>
                    <th className="py-3.5 px-4">Jami To'lov</th>
                    <th className="py-3.5 px-5 text-right">Tasdiqlash</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {paginatedKpiEmployees.map((emp, i) => {
                    const gross = parseInt(String(emp.salary || '').replace(/[^0-9]/g, '')) || 18500000;
                    const kpiScore = 95 + ((i * 7) % 20);
                    const bonusPercent = kpiScore >= 100 ? 15 + ((i % 3) * 5) : 5;
                    const bonusAmount = Math.round(gross * (bonusPercent / 100));
                    const totalPay = gross + bonusAmount;
                    const isApproved = !!approvedKpis[emp.id];

                    return (
                      <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            {emp.avatar ? (
                              <img src={emp.avatar} alt={emp.name} className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10" />
                            ) : (
                              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center">
                                {emp.name?.charAt(0) || 'X'}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">{emp.name}</p>
                              <p className="text-[11px] text-slate-400">{emp.role}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-900 dark:text-white">{kpiScore}%</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                          +{bonusPercent}%
                        </td>
                        <td className="py-3.5 px-4 font-mono font-black text-emerald-600 dark:text-emerald-400">
                          +{fmt(bonusAmount)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-black text-indigo-700 dark:text-indigo-300">
                          {fmt(totalPay)}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            onClick={() => toggleApproveKpi(emp.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                              isApproved
                                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                            }`}
                          >
                            {isApproved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Tasdiqlangan</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Tasdiqlash</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* KPI Sahifalash (Pagination) */}
            <PayrollPagination 
              currentPage={kpiPage}
              totalItems={filteredEmployees.length}
              pageSize={kpiPageSize}
              onPageChange={setKpiPage}
              onPageSizeChange={(newSize) => { setKpiPageSize(newSize); setKpiPage(1); }}
              pageSizeOptions={[10, 15, 25, 50]}
            />
          </div>
        </div>
      )}

      {/* VIEW 3: JARIMALAR VA SHTRAFLAR BOSHQARUVI */}
      {currentView === 'jarimalar' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Top 4 Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0b0f19] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Jami Jarimalar</span>
                <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  <ShieldAlert className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
                {penalties.length} ta
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Oktabr 2026 davri uchun</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0b0f19] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Jami Ushlanma Summasi</span>
                <span className="p-2 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  <DollarSign className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-2 font-mono">
                {totalFinesSum}
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Barcha shtraflar yig'indisi</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0b0f19] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Oylikdan Chegirilgan</span>
                <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-mono">
                {totalFinesDeducted}
              </div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">Vedomostda ushlab qolindi</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0b0f19] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Kutilmoqda / Ko'rilmoqda</span>
                <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2 font-mono">
                {totalFinesPending}
              </div>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1 block">Ko'rib chiqilmoqda</span>
            </div>
          </div>

          {/* Action Toolbar & Settings Trigger */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
            <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Xodim, jarima sababi yoki ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <select
                value={penaltyFilterStatus}
                onChange={(e) => setPenaltyFilterStatus(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="all">Barcha statuslar</option>
                <option value="pending">Kutilmoqda</option>
                <option value="deducted">Oylikdan chegirilgan</option>
              </select>
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
              <button
                onClick={() => setIsSettingsOpen(prev => !prev)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  isSettingsOpen 
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/[0.1]'
                }`}
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Jarima Sozlamalari</span>
              </button>

              <button
                onClick={() => setIsAddPenaltyModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/25 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Yangi Jarima Yozish</span>
              </button>
            </div>
          </div>

          {/* JARIMA SOZLAMALARI (KONFIGURATSIYA PANEL) */}
          {isSettingsOpen && (
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0b0f19] border-2 border-rose-500/30 dark:border-rose-500/30 shadow-md space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                    <Sliders className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Kompaniya Jarima va Intizom Qoidalarini Sozlash
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Standart stavkalar va avtomatik ushlab qolish me'yorlarini belgilang.
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {/* Sozlama 1 */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      15 - 30 daqiqa kechikish (so'm)
                    </label>
                    <input
                      type="number"
                      step="5000"
                      value={penaltySettings.late30}
                      onChange={(e) => setPenaltySettings({...penaltySettings, late30: Number(e.target.value)})}
                      className="w-full px-3.5 py-2 text-sm font-mono font-bold bg-white dark:bg-[#07090e] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">Face ID dan 15 daqiqadan oshganda qo'llanadi</span>
                  </div>

                  {/* Sozlama 2 */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      30 daqiqadan ortiq kechikish (so'm)
                    </label>
                    <input
                      type="number"
                      step="5000"
                      value={penaltySettings.late60}
                      onChange={(e) => setPenaltySettings({...penaltySettings, late60: Number(e.target.value)})}
                      className="w-full px-3.5 py-2 text-sm font-mono font-bold bg-white dark:bg-[#07090e] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">Yarim soatdan ko'p kechikish uchun</span>
                  </div>

                  {/* Sozlama 3 */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Sababsiz kelmaslik (Progul) (so'm)
                    </label>
                    <input
                      type="number"
                      step="10000"
                      value={penaltySettings.unexcusedAbsence}
                      onChange={(e) => setPenaltySettings({...penaltySettings, unexcusedAbsence: Number(e.target.value)})}
                      className="w-full px-3.5 py-2 text-sm font-mono font-bold bg-white dark:bg-[#07090e] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">1 to'liq ish kuni kelmaganlik uchun jarima</span>
                  </div>

                  {/* Sozlama 4 */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Kiyim & Forma qoidasi buzilishi (so'm)
                    </label>
                    <input
                      type="number"
                      step="5000"
                      value={penaltySettings.dressCode}
                      onChange={(e) => setPenaltySettings({...penaltySettings, dressCode: Number(e.target.value)})}
                      className="w-full px-3.5 py-2 text-sm font-mono font-bold bg-white dark:bg-[#07090e] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">Dress-kod talablariga rioya qilinmaganda</span>
                  </div>

                  {/* Sozlama 5 */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Ichki tartib intizomi buzilishi (so'm)
                    </label>
                    <input
                      type="number"
                      step="10000"
                      value={penaltySettings.discipline}
                      onChange={(e) => setPenaltySettings({...penaltySettings, discipline: Number(e.target.value)})}
                      className="w-full px-3.5 py-2 text-sm font-mono font-bold bg-white dark:bg-[#07090e] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">Xizmat vazifalarini loqayd bajarish</span>
                  </div>

                  {/* Sozlama 6 */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">
                      Maksimal chegirma limiti (% oylikdan)
                    </label>
                    <input
                      type="number"
                      max="50"
                      min="10"
                      value={penaltySettings.maxDeductionPercent}
                      onChange={(e) => setPenaltySettings({...penaltySettings, maxDeductionPercent: Number(e.target.value)})}
                      className="w-full px-3.5 py-2 text-sm font-mono font-bold bg-white dark:bg-[#07090e] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                    <span className="text-[11px] text-slate-400 mt-1 block">O'zR Mehnat Kodeksi bo'yicha max 30-50%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    {settingsSavedToast && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 animate-fadeIn">
                        <Check className="w-4 h-4" /> Sozlamalar muvaffaqiyatli saqlandi!
                      </span>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Sozlamalarni Saqlash</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* JARIMALAR RO'YXATI JADVALI */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0b0f19] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Xodim</th>
                    <th className="py-3.5 px-4">Sabab & Izoh</th>
                    <th className="py-3.5 px-4">Sana & Vaqt</th>
                    <th className="py-3.5 px-4">Jarima Summasi</th>
                    <th className="py-3.5 px-4">Asos / Mas'ul</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-5 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filteredPenalties.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400">
                        <ShieldAlert className="w-8 h-8 mx-auto mb-2 opacity-40 text-rose-500" />
                        <p className="font-semibold">Hech qanday jarima topilmadi</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedPenalties.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            {item.avatar ? (
                              <img src={item.avatar} alt={item.employeeName} className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10" />
                            ) : (
                              <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold flex items-center justify-center">
                                {item.employeeName?.charAt(0) || 'X'}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">{item.employeeName}</p>
                              <p className="text-[11px] text-slate-400">{item.department}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 mb-1">
                            {item.type}
                          </span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{item.reason}</p>
                          {item.notes && (
                            <p className="text-[11px] text-slate-400 italic line-clamp-1 mt-0.5">{item.notes}</p>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400">
                          {item.date}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-black text-rose-600 dark:text-rose-400 text-sm">
                          -{new Intl.NumberFormat('uz-UZ').format(item.amount)} so'm
                        </td>

                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                          {item.author}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => handleToggleDeductStatus(item.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                              item.status === 'deducted'
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30'
                            }`}
                          >
                            {item.status === 'deducted' ? (
                              <>
                                <Check className="w-3 h-3" /> Ushlab qolingan
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" /> Kutilmoqda
                              </>
                            )}
                          </button>
                        </td>

                        <td className="py-3.5 px-5 text-right">
                          <button
                            onClick={() => handleDeletePenalty(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title="Jarimani o'chirish"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Jarimalar Sahifalash (Pagination) */}
            <PayrollPagination 
              currentPage={penaltiesPage}
              totalItems={filteredPenalties.length}
              pageSize={penaltiesPageSize}
              onPageChange={setPenaltiesPage}
              onPageSizeChange={(newSize) => { setPenaltiesPageSize(newSize); setPenaltiesPage(1); }}
              pageSizeOptions={[10, 20, 50]}
            />
          </div>

          {/* YANGI JARIMA YOZISH MODALI */}
          {isAddPenaltyModalOpen && typeof document !== 'undefined' && createPortal(
            <div 
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs overscroll-contain"
              onClick={(e) => {
                if (e.target === e.currentTarget) setIsAddPenaltyModalOpen(false);
              }}
            >
              <div className="bg-white dark:bg-[#0c101c] w-full max-w-lg rounded-3xl border border-slate-200 dark:border-white/[0.1] shadow-2xl p-6 space-y-5 isolate transform-gpu">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                      <ShieldAlert className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Xodimga Jarima Yozish
                      </h3>
                      <p className="text-xs text-slate-400">Intizomiy jarima yoki shtraf shakllantirish</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsAddPenaltyModalOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleCreatePenalty} className="space-y-4">
                  {/* Select Employee */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Xodimni tanlang *
                    </label>
                    <select
                      required
                      value={newFineForm.employeeId}
                      onChange={(e) => setNewFineForm({...newFineForm, employeeId: e.target.value})}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white cursor-pointer"
                    >
                      <option value="">-- Xodimni tanlang --</option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.department || emp.role || 'Xodim'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Penalty Category */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Jarima toifasi
                      </label>
                      <select
                        value={newFineForm.type}
                        onChange={(e) => {
                          const val = e.target.value;
                          let presetAmount = 50000;
                          let presetReason = 'Kechikish';
                          if (val === 'Kechikish') {
                            presetAmount = penaltySettings.late30 || 50000;
                            presetReason = 'Kechikish (15 daqiqadan ko\'p)';
                          } else if (val === 'Progul') {
                            presetAmount = penaltySettings.unexcusedAbsence || 300000;
                            presetReason = 'Sababsiz ishga kelmaslik (Progul)';
                          } else if (val === 'Intizom') {
                            presetAmount = penaltySettings.discipline || 150000;
                            presetReason = 'Ichki mehnat tartibini buzish';
                          } else if (val === 'DressKod') {
                            presetAmount = penaltySettings.dressCode || 50000;
                            presetReason = 'Forma va kiyinish madaniyatini buzish';
                          }
                          setNewFineForm({
                            ...newFineForm,
                            type: val,
                            amount: presetAmount,
                            reason: presetReason
                          });
                        }}
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white cursor-pointer"
                      >
                        <option value="Kechikish">Kechikish</option>
                        <option value="Progul">Sababsiz kelmaslik (Progul)</option>
                        <option value="Intizom">Ichki tartib intizomi</option>
                        <option value="DressKod">Kiyim / Forma qoidasi</option>
                        <option value="Boshqa">Boshqa holat</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Sana va Vaqt
                      </label>
                      <input
                        type="datetime-local"
                        value={newFineForm.date}
                        onChange={(e) => setNewFineForm({...newFineForm, date: e.target.value})}
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Amount with quick pills */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Jarima Summasi (so'm) *
                    </label>
                    <input
                      type="number"
                      required
                      step="5000"
                      value={newFineForm.amount}
                      onChange={(e) => setNewFineForm({...newFineForm, amount: Number(e.target.value)})}
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-bold bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                    <div className="flex gap-2 mt-2">
                      {[30000, 50000, 100000, 150000, 300000].map(amt => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setNewFineForm({...newFineForm, amount: amt})}
                          className="px-2 py-1 text-[10px] font-mono font-bold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          {amt >= 1000000 ? `${amt / 1000000} mln` : `${amt / 1000} ming`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reason Detail */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Jarima Sababi va Tavsifi
                    </label>
                    <input
                      type="text"
                      required
                      value={newFineForm.reason}
                      onChange={(e) => setNewFineForm({...newFineForm, reason: e.target.value})}
                      placeholder="Masalan: 35 daqiqa kechikib kelganligi sababli"
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Notes / Izoh */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Asos / Buyruq raqami / Izoh
                    </label>
                    <textarea
                      rows="2"
                      value={newFineForm.notes}
                      onChange={(e) => setNewFineForm({...newFineForm, notes: e.target.value})}
                      placeholder="Direktor buyrug'i #..., tushuntirish xati yoki Face ID hisoboti..."
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white"
                    ></textarea>
                  </div>

                  {/* Status selection */}
                  <div className="flex items-center gap-4">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Boshlang'ich holat:
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="radio"
                        name="fineStatus"
                        checked={newFineForm.status === 'pending'}
                        onChange={() => setNewFineForm({...newFineForm, status: 'pending'})}
                        className="text-rose-600 focus:ring-rose-500"
                      />
                      <span>Ko'rib chiqishda (Kutilmoqda)</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="radio"
                        name="fineStatus"
                        checked={newFineForm.status === 'deducted'}
                        onChange={() => setNewFineForm({...newFineForm, status: 'deducted'})}
                        className="text-rose-600 focus:ring-rose-500"
                      />
                      <span>Darhol oylikdan ushlash</span>
                    </label>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setIsAddPenaltyModalOpen(false)}
                      className="px-4 py-2 text-xs font-bold rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      Bekor qilish
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/25 transition-all cursor-pointer"
                    >
                      Jarimani Saqlash
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )}

        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: OYLIK MAOSH VA STAVKALARNI TAHRIRLASH           */}
      {/* ======================================================== */}
      {editingPayrollRecord && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs overscroll-contain"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingPayrollRecord(null);
          }}
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden isolate transform-gpu">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={editingPayrollRecord.avatar} 
                  alt="" 
                  onError={(e) => { e.target.src = "https://api.ecoshr.uz/static/uploads/faces/1.jpg"; }}
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-indigo-500/20" 
                />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {editingPayrollRecord.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {editingPayrollRecord.role} • <span className="font-semibold">{editingPayrollRecord.department}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingPayrollRecord(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                saveCustomPayroll(editingPayrollRecord.id, {
                  workMode: editingPayrollRecord.workMode || 'oybay',
                  dailyRate: Number(editingPayrollRecord.dailyRate || 0),
                  workedDays: Number(editingPayrollRecord.workedDays || 22),
                  hourlyRate: Number(editingPayrollRecord.hourlyRate || 0),
                  workedHours: Number(editingPayrollRecord.workedHours || 176),
                  gross: Number(editingPayrollRecord.gross),
                  bonus: Number(editingPayrollRecord.bonus),
                  advance: Number(editingPayrollRecord.advance),
                  penalties: Number(editingPayrollRecord.penalties),
                  status: editingPayrollRecord.status,
                  paymentMethod: editingPayrollRecord.paymentMethod,
                  cardNumber: editingPayrollRecord.cardNumber,
                  notes: editingPayrollRecord.notes
                });
                setEditingPayrollRecord(null);
                playSound(true);
                showToast(`✓ ${editingPayrollRecord.name} maosh hisob-kitobi muvaffaqiyatli saqlandi!`);
              }}
              className="p-5 space-y-4"
            >
              {/* Ish Rejimi Tanlash (Oylik, Kunbay, Soatbay) */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/[0.08] border border-indigo-200/80 dark:border-indigo-500/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-indigo-950 dark:text-indigo-200 uppercase tracking-wider block">
                    Ish Va Haq To'lash Rejimi
                  </label>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-white/[0.08] text-indigo-700 dark:text-indigo-300 border border-indigo-200/60">
                    {editingPayrollRecord.workMode === 'kunbay' ? 'Kunbay' : editingPayrollRecord.workMode === 'soatbay' ? 'Soatbay' : 'Oylik Oklad'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const curGross = Number(editingPayrollRecord.gross) || 18500000;
                      setEditingPayrollRecord({ ...editingPayrollRecord, workMode: 'oybay', gross: curGross });
                    }}
                    className={`py-2 px-2.5 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      editingPayrollRecord.workMode !== 'kunbay' && editingPayrollRecord.workMode !== 'soatbay'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]'
                    }`}
                  >
                    💳 Oylik
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const dRate = Number(editingPayrollRecord.dailyRate) || 500000;
                      const wDays = Number(editingPayrollRecord.workedDays) || 21;
                      setEditingPayrollRecord({
                        ...editingPayrollRecord,
                        workMode: 'kunbay',
                        dailyRate: dRate,
                        workedDays: wDays,
                        gross: dRate * wDays
                      });
                    }}
                    className={`py-2 px-2.5 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      editingPayrollRecord.workMode === 'kunbay'
                        ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                        : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]'
                    }`}
                  >
                    📅 Kunbay
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const hRate = Number(editingPayrollRecord.hourlyRate) || 75000;
                      const wHours = Number(editingPayrollRecord.workedHours) || 168;
                      setEditingPayrollRecord({
                        ...editingPayrollRecord,
                        workMode: 'soatbay',
                        hourlyRate: hRate,
                        workedHours: wHours,
                        gross: hRate * wHours
                      });
                    }}
                    className={`py-2 px-2.5 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      editingPayrollRecord.workMode === 'soatbay'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]'
                    }`}
                  >
                    ⏱️ Soatbay
                  </button>
                </div>

                {/* Dinamik Stavka & Vaqt Parametrlari */}
                {editingPayrollRecord.workMode === 'kunbay' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Kunlik stavka (so'm)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="10000"
                        value={editingPayrollRecord.dailyRate || 500000}
                        onChange={(e) => {
                          const rate = Number(e.target.value);
                          const days = Number(editingPayrollRecord.workedDays || 21);
                          setEditingPayrollRecord({
                            ...editingPayrollRecord,
                            dailyRate: rate,
                            gross: rate * days
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] border border-cyan-300 dark:border-cyan-500/30 text-xs font-mono font-bold text-slate-800 dark:text-slate-200 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Ishlangan kunlar
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="31"
                        value={editingPayrollRecord.workedDays || 21}
                        onChange={(e) => {
                          const days = Number(e.target.value);
                          const rate = Number(editingPayrollRecord.dailyRate || 500000);
                          setEditingPayrollRecord({
                            ...editingPayrollRecord,
                            workedDays: days,
                            gross: rate * days
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] border border-cyan-300 dark:border-cyan-500/30 text-xs font-mono font-bold text-slate-800 dark:text-slate-200 outline-none"
                      />
                    </div>
                  </div>
                )}

                {editingPayrollRecord.workMode === 'soatbay' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Soatlik stavka (so'm)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={editingPayrollRecord.hourlyRate || 75000}
                        onChange={(e) => {
                          const rate = Number(e.target.value);
                          const hours = Number(editingPayrollRecord.workedHours || 168);
                          setEditingPayrollRecord({
                            ...editingPayrollRecord,
                            hourlyRate: rate,
                            gross: rate * hours
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] border border-amber-300 dark:border-amber-500/30 text-xs font-mono font-bold text-slate-800 dark:text-slate-200 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Ishlangan soatlar
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={editingPayrollRecord.workedHours || 168}
                        onChange={(e) => {
                          const hours = Number(e.target.value);
                          const rate = Number(editingPayrollRecord.hourlyRate || 75000);
                          setEditingPayrollRecord({
                            ...editingPayrollRecord,
                            workedHours: hours,
                            gross: rate * hours
                          });
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] border border-amber-300 dark:border-amber-500/30 text-xs font-mono font-bold text-slate-800 dark:text-slate-200 outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Oklad va Bonus */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {editingPayrollRecord.workMode === 'kunbay'
                      ? "Jami Hisoblangan (Gross)"
                      : editingPayrollRecord.workMode === 'soatbay'
                      ? "Jami Hisoblangan (Gross)"
                      : "Asosiy Oklad (Gross) *"}
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="10000"
                    value={editingPayrollRecord.gross}
                    onChange={(e) => setEditingPayrollRecord({ ...editingPayrollRecord, gross: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-bold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bonus / KPI Mukofoti
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="50000"
                    value={editingPayrollRecord.bonus}
                    onChange={(e) => setEditingPayrollRecord({ ...editingPayrollRecord, bonus: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Avans va Jarimalar */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Berilgan Avans
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="50000"
                    value={editingPayrollRecord.advance}
                    onChange={(e) => setEditingPayrollRecord({ ...editingPayrollRecord, advance: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-amber-600 dark:text-amber-400 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Ushlanmalar / Jarimalar
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={editingPayrollRecord.penalties}
                    onChange={(e) => setEditingPayrollRecord({ ...editingPayrollRecord, penalties: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-rose-600 dark:text-rose-400 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* To'lov Holati va To'lov Usuli */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    To'lov Holati
                  </label>
                  <select
                    value={editingPayrollRecord.status}
                    onChange={(e) => setEditingPayrollRecord({ ...editingPayrollRecord, status: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="paid">To'langan (Paid)</option>
                    <option value="pending">Kutilmoqda (Pending)</option>
                    <option value="hold">Ushlab qolingan (Hold)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    To'lov Usuli
                  </label>
                  <select
                    value={editingPayrollRecord.paymentMethod}
                    onChange={(e) => setEditingPayrollRecord({ ...editingPayrollRecord, paymentMethod: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Uzcard / Humo">Uzcard / Humo</option>
                    <option value="Naqd pul">Naqd pul</option>
                    <option value="Bank o'tkazmasi">Bank o'tkazmasi</option>
                  </select>
                </div>
              </div>

              {/* Karta raqami */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Bank Plastik Karta Raqami
                </label>
                <input
                  type="text"
                  value={editingPayrollRecord.cardNumber}
                  onChange={(e) => setEditingPayrollRecord({ ...editingPayrollRecord, cardNumber: e.target.value })}
                  placeholder="8600 **** **** 0000"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Jonli Hisoblash Ko'rinishi (Live Preview) */}
              {(() => {
                const totalEarn = Number(editingPayrollRecord.gross || 0) + Number(editingPayrollRecord.bonus || 0);
                const tax = Math.round(totalEarn * 0.12);
                const inps = Math.round(totalEarn * 0.01);
                const ded = tax + inps + Number(editingPayrollRecord.advance || 0) + Number(editingPayrollRecord.penalties || 0);
                const net = Math.max(0, totalEarn - ded);

                return (
                  <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 text-xs space-y-1.5">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Jami Daromad (Gross + Bonus):</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{fmt(totalEarn)}</span>
                    </div>
                    <div className="flex justify-between text-rose-600 dark:text-rose-400">
                      <span>Jami Ushlanmalar (Soliq 13% + Avans + Jarima):</span>
                      <span className="font-mono font-bold">-{fmt(ded)}</span>
                    </div>
                    <div className="pt-1.5 border-t border-indigo-200 dark:border-indigo-500/20 flex justify-between text-sm">
                      <span className="font-bold text-indigo-950 dark:text-indigo-200">Sof Maosh (Net Payout):</span>
                      <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">{fmt(net)}</span>
                    </div>
                  </div>
                );
              })()}

              {/* Tugmalar */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setEditingPayrollRecord(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
                >
                  Saqlash va Hisoblash
                </button>
              </div>

            </form>
          </div>
        </div>,
        document.body
      )}

      {/* ======================================================== */}
      {/* MODAL 2: BUXGALTERIYA JAMLANMA HISOBOTI (EXECUTIVE REPORT) */}
      {/* ======================================================== */}
      {isReportModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-xs overscroll-contain select-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsReportModalOpen(false);
          }}
        >
          <div className="w-full max-w-3xl bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] isolate transform-gpu">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Oylik Buxgalteriya Jamlanma Hisoboti ({selectedMonth})
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (isEditingReportMeta) {
                      saveReportMeta(reportMeta);
                    } else {
                      setIsEditingReportMeta(true);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    isEditingReportMeta
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-sm'
                      : 'border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-200'
                  }`}
                  title="Bank reestri va imzo rekvizitlarini tahrirlash"
                >
                  {isEditingReportMeta ? <Save className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5 text-indigo-500" />}
                  <span>{isEditingReportMeta ? 'Saqlash' : 'Tahrirlash'}</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Chop etish</span>
                </button>
                <button
                  onClick={() => setIsReportModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Rasmiy A4 Hisobot formati */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200 font-sans overscroll-contain [scrollbar-gutter:stable]">
              
              {/* Tashkilot rekvizitlari */}
              <div className="border-b border-slate-200 dark:border-white/[0.08] pb-5 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold uppercase tracking-wider mb-2">
                  <span>{reportMeta.companyName}</span>
                </div>
                <h2 className="text-base sm:text-xl font-extrabold tracking-tight uppercase text-slate-900 dark:text-white font-sans">
                  Oylik Ish Haqi va Soliq Ajratmalari Jamlanma Hisoboti
                </h2>
                <div className="flex items-center justify-center gap-2 mt-2 text-xs">
                  <span className="text-slate-500 font-medium">Hisobot davri:</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {selectedMonth}-yil holatiga
                  </span>
                </div>
              </div>

              {/* 4 ta Moliyaviy KPI kartalari */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/[0.08] shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[10.5px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">Jami Yalpi Fond</span>
                  <div className="mt-1 flex items-baseline justify-between gap-1 overflow-hidden">
                    <span className="text-xs sm:text-sm font-black font-mono tracking-tight text-slate-900 dark:text-white whitespace-nowrap" title={formatMoney(payrollStats.totalGrossNum)}>
                      {formatMoney(payrollStats.totalGrossNum)}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 shrink-0 select-none">so'm</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-500/[0.04] border border-rose-200/70 dark:border-rose-500/20 shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[10.5px] text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider block">Jami Soliqlar (13%)</span>
                  <div className="mt-1 flex items-baseline justify-between gap-1 overflow-hidden">
                    <span className="text-xs sm:text-sm font-black font-mono tracking-tight text-rose-600 dark:text-rose-400 whitespace-nowrap" title={formatMoney(payrollStats.totalTaxNum)}>
                      {formatMoney(payrollStats.totalTaxNum)}
                    </span>
                    <span className="text-[10px] font-bold text-rose-400 shrink-0 select-none">so'm</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-500/[0.04] border border-amber-200/70 dark:border-amber-500/20 shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[10.5px] text-amber-700 dark:text-amber-400 font-bold uppercase tracking-wider block">Jami Avanslar</span>
                  <div className="mt-1 flex items-baseline justify-between gap-1 overflow-hidden">
                    <span className="text-xs sm:text-sm font-black font-mono tracking-tight text-amber-600 dark:text-amber-400 whitespace-nowrap" title={formatMoney(payrollStats.totalAdvanceNum)}>
                      {formatMoney(payrollStats.totalAdvanceNum)}
                    </span>
                    <span className="text-[10px] font-bold text-amber-500 shrink-0 select-none">so'm</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-500/[0.04] border border-emerald-200/70 dark:border-emerald-500/20 shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[10.5px] text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider block">Sof To'lov (Net)</span>
                  <div className="mt-1 flex items-baseline justify-between gap-1 overflow-hidden">
                    <span className="text-xs sm:text-sm font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-400 whitespace-nowrap" title={formatMoney(payrollStats.totalNetNum)}>
                      {formatMoney(payrollStats.totalNetNum)}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-500 shrink-0 select-none">so'm</span>
                  </div>
                </div>
              </div>

              {/* Bo'limlar kesimidagi xarajatlar taqsimoti */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <PieChart className="w-4 h-4 text-indigo-500" />
                  <span>Bo'limlar Kesimida Ish Haqi Fondi Taqsimoti</span>
                </h4>
                <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-white/[0.02] text-[10.5px] text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-white/[0.08]">
                      <tr>
                        <th className="py-2.5 px-3">Tarkibiy Bo'linma</th>
                        <th className="py-2.5 px-2 text-center">Xodim</th>
                        <th className="py-2.5 px-3 text-right">Yalpi Fond (so'm)</th>
                        <th className="py-2.5 px-3 text-right">Soliqlar (13%)</th>
                        <th className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">Sof To'lov (so'm)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04] font-medium text-xs">
                      {departmentBreakdown.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{row.dept}</td>
                          <td className="py-2.5 px-2 text-center font-mono text-slate-600 dark:text-slate-400">{row.count} ta</td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                            {formatMoney(row.gross)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-rose-600 dark:text-rose-400">
                            -{formatMoney(row.tax)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {formatMoney(row.net)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-100/80 dark:bg-white/[0.05] border-t-2 border-slate-200 dark:border-white/[0.1] font-bold text-xs">
                      <tr>
                        <td className="py-3 px-3 font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">Jami Korxona Bo'yicha:</td>
                        <td className="py-3 px-2 text-center font-mono text-indigo-600 dark:text-indigo-400 font-bold">{employees.length} ta</td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                          {formatMoney(payrollStats.totalGrossNum)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                          -{formatMoney(payrollStats.totalTaxNum)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-black text-emerald-600 dark:text-emerald-400">
                          {formatMoney(payrollStats.totalNetNum)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Bank reestri va Soliq idorasi rekviziti (Tahrirlash imkoniyati bilan) */}
              {isEditingReportMeta ? (
                <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/[0.08] border-2 border-indigo-300 dark:border-indigo-500/30 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-indigo-200/60 dark:border-indigo-500/20">
                    <h4 className="text-xs font-black text-indigo-950 dark:text-indigo-200 uppercase tracking-wider flex items-center gap-1.5">
                      <Edit3 className="w-4 h-4 text-indigo-600" />
                      Hisobot Rekvizitlari va Imzolarni Tahrirlash
                    </h4>
                    <span className="text-[10px] font-bold text-indigo-600 bg-white dark:bg-white/[0.08] px-2 py-0.5 rounded-md border border-indigo-200">
                      Tahrirlash rejimi
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Kompaniya / Korxona Rasmiy Nomi
                    </label>
                    <input
                      type="text"
                      value={reportMeta.companyName}
                      onChange={e => setReportMeta({ ...reportMeta, companyName: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.05] text-slate-900 dark:text-white font-bold outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Bank To'lov Topshiriqnomasi Reestri Matni
                    </label>
                    <textarea
                      rows="3"
                      value={reportMeta.bankNote}
                      onChange={e => setReportMeta({ ...reportMeta, bankNote: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.05] text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Bosh Buxgalter / Departament
                      </label>
                      <input
                        type="text"
                        value={reportMeta.accountantTitle}
                        onChange={e => setReportMeta({ ...reportMeta, accountantTitle: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.05] text-slate-900 dark:text-white font-medium outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Reestr Raqami
                      </label>
                      <input
                        type="text"
                        value={reportMeta.registryNo}
                        onChange={e => setReportMeta({ ...reportMeta, registryNo: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.05] text-slate-900 dark:text-white font-mono font-bold outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Bosh Direktor F.I.O
                      </label>
                      <input
                        type="text"
                        value={reportMeta.directorName}
                        onChange={e => setReportMeta({ ...reportMeta, directorName: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.05] text-slate-900 dark:text-white font-medium outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Boshqaruv Organi Nomi
                      </label>
                      <input
                        type="text"
                        value={reportMeta.managementTitle}
                        onChange={e => setReportMeta({ ...reportMeta, managementTitle: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.05] text-slate-900 dark:text-white font-medium outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Hisobot Sanasi
                      </label>
                      <input
                        type="text"
                        value={reportMeta.reportDate}
                        onChange={e => setReportMeta({ ...reportMeta, reportDate: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.05] text-slate-900 dark:text-white font-mono outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-indigo-200/60 dark:border-indigo-500/20">
                    <button
                      type="button"
                      onClick={() => setIsEditingReportMeta(false)}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                    >
                      Bekor qilish
                    </button>
                    <button
                      type="button"
                      onClick={() => saveReportMeta(reportMeta)}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 cursor-pointer flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Saqlash va Tasdiqlash</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative group p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 text-xs leading-relaxed space-y-1">
                    <button
                      type="button"
                      onClick={() => setIsEditingReportMeta(true)}
                      className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold text-[11px] shadow-xs border border-indigo-200 dark:border-white/[0.1] hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all cursor-pointer"
                      title="Bank to'lov reestri matnini tahrirlash"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Tahrirlash</span>
                    </button>
                    <p className="font-bold text-indigo-950 dark:text-indigo-200">
                      Bank To'lov Topshiriqnomasi Reestri:
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 whitespace-pre-line pr-20">
                      {reportMeta.bankNote}
                    </p>
                  </div>

                  {/* Tasdiqlovchi E-Muhr va Imzolar */}
                  <div className="relative group pt-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setIsEditingReportMeta(true)}
                      className="absolute -top-3.5 right-0 opacity-80 hover:opacity-100 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-[10px] shadow-2xs border border-slate-200 dark:border-white/[0.1] hover:text-indigo-600 cursor-pointer"
                      title="Direktor, muhr va imzo rekvizitlarini tahrirlash"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Rekvizitlarni tahrirlash</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-full border-2 border-dashed border-indigo-500/60 flex flex-col items-center justify-center text-center p-1 bg-indigo-50/40">
                        <ShieldCheck className="w-4 h-4 text-indigo-600" />
                        <span className="text-[7px] font-black text-indigo-800 uppercase leading-none mt-0.5">{reportMeta.stampText || "TASDIQLANDI"}</span>
                        <span className="text-[6px] text-indigo-500 font-mono">{reportMeta.stampOrg || "ECOSHR.UZ"}</span>
                      </div>
                      <div className="text-xs">
                        <p className="font-bold text-slate-900 dark:text-white">{reportMeta.accountantTitle}</p>
                        <p className="text-[11px] text-slate-400 font-medium">{reportMeta.accountantSub}</p>
                        <p className="text-[10px] font-mono text-emerald-600 font-semibold mt-0.5">✓ REESTR № {reportMeta.registryNo}</p>
                      </div>
                    </div>

                    <div 
                      onClick={() => setIsEditingReportMeta(true)}
                      className="text-right text-xs cursor-pointer hover:opacity-85 transition-opacity"
                      title="Bosh direktor va sana ma'lumotlarini o'zgartirish uchun bosing"
                    >
                      <p className="font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Bosh Direktor: {reportMeta.directorName}</p>
                      <p className="text-slate-400 text-[11px]">{reportMeta.managementTitle}</p>
                      <p className="text-slate-400 font-mono text-[10px] mt-0.5">Sana: {reportMeta.reportDate}</p>
                    </div>
                  </div>
                </>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between shrink-0 bg-slate-50/50 dark:bg-white/[0.01]">
              <span className="text-[11px] text-slate-400">ecosHR Avtomatlashtirilgan Ish Haqi va Buxgalteriya Tizimi</span>
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
              >
                Yopish
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* ======================================================== */}
      {/* MODAL 3: SHAXSIY TO'LOV VARAQASI (RASMIY PAY SLIP)        */}
      {/* ======================================================== */}
      {viewingPaySlip && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-xs overscroll-contain select-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingPaySlip(null);
          }}
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] isolate transform-gpu">
            
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Ish Haqi To'lov Varaqasi (Raschyotny List)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Chop etish</span>
                </button>
                <button
                  onClick={() => setViewingPaySlip(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Pay Slip Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-800 dark:text-slate-200">
              
              {/* Yuqori qism */}
              <div className="text-center border-b border-slate-100 dark:border-white/[0.06] pb-3">
                <p className="font-bold text-[11px] text-slate-500 uppercase">«ecosHR» MCHJ</p>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                  XODIMNING SHAXSIY TO'LOV VARAQASI
                </h3>
                <p className="text-slate-400 font-mono text-[11px]">Davr: {selectedMonth} • Reestr #{viewingPaySlip.id}</p>
              </div>

              {/* Xodim kartasi */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Xodim F.I.O:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{viewingPaySlip.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Tabel raqami:</span>
                  <span className="font-mono font-bold text-indigo-600">#{viewingPaySlip.id}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Bo'lim:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{viewingPaySlip.department}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Lavozim:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{viewingPaySlip.role}</span>
                </div>
              </div>

              {/* Daromadlar va Ushlanmalar jadvali */}
              <div className="grid grid-cols-2 gap-3">
                
                {/* 1. Hisoblangan (Accruals) */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/40 dark:bg-emerald-500/5 border border-emerald-200/60 dark:border-emerald-500/20 space-y-2">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300 text-[11px] uppercase border-b border-emerald-200/60 pb-1">
                    1. Hisoblangan Daromad
                  </p>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Asosiy Oklad:</span>
                    <span className="font-mono font-bold">{fmt(viewingPaySlip.gross)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Bonus / KPI:</span>
                    <span className="font-mono font-bold text-emerald-600">+{fmt(viewingPaySlip.bonus)}</span>
                  </div>
                  <div className="pt-1.5 border-t border-emerald-200/60 flex justify-between font-bold text-emerald-950 dark:text-emerald-200">
                    <span>Jami Daromad:</span>
                    <span className="font-mono">{fmt(viewingPaySlip.totalEarnings)}</span>
                  </div>
                </div>

                {/* 2. Ushlanmalar (Deductions) */}
                <div className="p-3.5 rounded-2xl bg-rose-50/40 dark:bg-rose-500/5 border border-rose-200/60 dark:border-rose-500/20 space-y-2">
                  <p className="font-bold text-rose-800 dark:text-rose-300 text-[11px] uppercase border-b border-rose-200/60 pb-1">
                    2. Ushlanmalar
                  </p>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">JShDS (12%):</span>
                    <span className="font-mono font-bold text-rose-600">-{fmt(viewingPaySlip.incomeTax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">INPS (1%):</span>
                    <span className="font-mono font-bold text-rose-600">-{fmt(viewingPaySlip.inps)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Avans:</span>
                    <span className="font-mono font-bold text-amber-600">-{fmt(viewingPaySlip.advance)}</span>
                  </div>
                  {viewingPaySlip.penalties > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Jarima:</span>
                      <span className="font-mono font-bold text-rose-600">-{fmt(viewingPaySlip.penalties)}</span>
                    </div>
                  )}
                  <div className="pt-1.5 border-t border-rose-200/60 flex justify-between font-bold text-rose-950 dark:text-rose-200">
                    <span>Jami Ushlanma:</span>
                    <span className="font-mono">-{fmt(viewingPaySlip.totalDeductions)}</span>
                  </div>
                </div>

              </div>

              {/* Sof To'lanadigan (Net) */}
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 block">
                    QO'LGA TEGADIGAN SOF MAOSH:
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {viewingPaySlip.paymentMethod} • {viewingPaySlip.cardNumber}
                  </span>
                </div>
                <div className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                  {fmt(viewingPaySlip.net)}
                </div>
              </div>

              {/* Pastki muhr va QR */}
              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">Elektron imzo bilan tasdiqlangan</span>
                </div>
                <span className="text-slate-400 font-mono">ecosHR Payroll e-Docs</span>
              </div>

            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-end bg-slate-50/50 dark:bg-white/[0.01]">
              <button
                onClick={() => setViewingPaySlip(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
              >
                Yopish
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* Toast Bildirishnomasi */}
      {payrollToast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-xl border border-white/10 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{payrollToast}</span>
        </div>
      )}

    </div>
  );
}
