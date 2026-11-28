import React, { useState, useEffect, useMemo } from 'react';
import notificationService from '../services/notificationService';
import { 
  Clock, 
  CheckCircle2, 
  Check, 
  X, 
  Activity, 
  RefreshCw, 
  Search, 
  CalendarCheck, 
  FileText, 
  Plus, 
  ShieldCheck, 
  Briefcase, 
  AlertCircle, 
  FileCheck2, 
  Calendar, 
  Filter, 
  Users,
  Download,
  Printer,
  Eye,
  Paperclip,
  Building,
  Sparkles,
  FileSpreadsheet,
  AlertTriangle,
  ChevronDown,
  CheckCheck,
  TrendingUp,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  ExternalLink,
  MessageSquare,
  Palmtree,
  HeartPulse,
  Stethoscope,
  QrCode,
  FileSignature,
  Award,
  Info
} from 'lucide-react';
import { FaceIdApi } from '../services/api';

export default function AttendanceView({ 
  employees = [], 
  activeView = 'tabel', 
  onSwitchView, 
  onSelectEmployee 
}) {
  // Web Audio API ovozli bildirishnoma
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
    } catch (e) {}
  };

  // Toast xabarnomasi
  const [actionToast, setActionToast] = useState(null);
  const showToast = (msg) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3500);
  };

  // ========================================================
  // SUBTAB HOLATI ('tabel' | 'today_logs' | 'kechikishlar' | 'requests' | 'sababli')
  // ========================================================
  const [activeSubTab, setActiveSubTabState] = useState(() => {
    if (activeView === 'arizalar') return 'requests';
    if (activeView === 'sababli') return 'sababli';
    if (activeView === 'logs' || activeView === 'today_logs') return 'today_logs';
    if (activeView === 'kechikishlar') return 'kechikishlar';
    if (activeView === 'tabel' || activeView === 'davomat') return 'tabel';
    return localStorage.getItem('ecoshr_attendance_subtab') || 'tabel';
  });

  useEffect(() => {
    if (activeView === 'arizalar') setActiveSubTabState('requests');
    else if (activeView === 'sababli') setActiveSubTabState('sababli');
    else if (activeView === 'logs' || activeView === 'today_logs') setActiveSubTabState('today_logs');
    else if (activeView === 'kechikishlar') setActiveSubTabState('kechikishlar');
    else if (activeView === 'tabel' || activeView === 'davomat') setActiveSubTabState('tabel');
  }, [activeView]);

  const handleSubTabChange = (tab) => {
    setActiveSubTabState(tab);
    localStorage.setItem('ecoshr_attendance_subtab', tab);
    if (onSwitchView) {
      if (tab === 'requests') onSwitchView('arizalar');
      else if (tab === 'sababli') onSwitchView('sababli');
      else if (tab === 'kechikishlar') onSwitchView('kechikishlar');
      else onSwitchView('davomat');
    }
  };

  // ========================================================
  // 1. ARIZALAR (Ta'tillar, ruxsatlar, kasallik varaqalari)
  // LocalStorage va Bildirishnomalar tizimi bilan sinxron
  // ========================================================
  const INITIAL_REQUESTS = [
    {
      id: "ARZ-2026-101",
      employeeId: "1",
      employeeName: "Muhammadjon Boltabaev",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/1.jpg",
      role: "Bosh Ijrochi Direktor (CEO)",
      department: "Boshqaruv",
      type: "Mehnat ta'tili (Yillik)",
      dates: "28-okt - 10-noy (14 kun)",
      daysCount: 14,
      substituteEmployee: "Dedaxojayev Shokirjon",
      payType: "Pullik (Oylik saqlanadi)",
      createdAt: "Bugun, 08:30",
      status: "Approved",
      reason: "Rejali yillik mehnat ta'tili va oilaviy sayohat",
      documentAttached: "Yillik_tatil_arizasi_2026.pdf"
    },
    {
      id: "ARZ-2026-102",
      employeeId: "5115770233",
      employeeName: "Dedaxojayev Shokirjon",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/5115770233.jpg",
      role: "Bosh Mutaxassis",
      department: "Axborot Texnologiyalari",
      type: "Kasallik varaqasi",
      dates: "02-noy - 05-noy (4 kun)",
      daysCount: 4,
      substituteEmployee: "Jamshit Muzaffarov",
      payType: "Davlat ijtimoiy sug'urtasi (100%)",
      createdAt: "Bugun, 09:15",
      status: "Pending",
      reason: "Mavsumiy shamollash va shifokor ko'rigi",
      documentAttached: "Poliklinika_Bollnichniy_095.pdf"
    },
    {
      id: "ARZ-2026-103",
      employeeId: "6346500818",
      employeeName: "Jamshit Muzaffarov",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/6346500818.jpg",
      role: "Muhandis",
      department: "Texnik Bo'lim",
      type: "O'z hisobidan ta'til",
      dates: "08-noy (1 kun)",
      daysCount: 1,
      substituteEmployee: "Dedaxojayev Shokirjon",
      payType: "Ish haqi saqlanmaydi",
      createdAt: "Kecha, 17:40",
      status: "Pending",
      reason: "Oilaviy zaruriy yumushlar va davlat xizmatlari markaziga borish",
      documentAttached: null
    },
    {
      id: "ARZ-2026-104",
      employeeId: "6759855230",
      employeeName: "Abdurasul Kholdorov",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/6759855230.jpg",
      role: "Bosh Mutaxassis",
      department: "Moliya & Buxgalteriya",
      type: "Mehnat ta'tili (Qisqa)",
      dates: "14-noy - 18-noy (5 kun)",
      daysCount: 5,
      substituteEmployee: "Nilufar Shokirova",
      payType: "Pullik (Oylik saqlanadi)",
      createdAt: "Kecha, 14:10",
      status: "Approved",
      reason: "Navbatdan tashqari qisqa muddatli ta'til",
      documentAttached: "Ariza_imzolangan.pdf"
    },
    {
      id: "ARZ-2026-105",
      employeeId: "6950583325",
      employeeName: "Sarvarbek Akhmedov",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/6950583325.jpg",
      role: "Xodim",
      department: "Savdo & Mijozlar",
      type: "Xizmat safari (Komandirovka)",
      dates: "05-noy - 07-noy (3 kun)",
      daysCount: 3,
      substituteEmployee: "Jamshid Qodirov",
      payType: "Sutkalik xarajatlar bilan to'lanadi",
      createdAt: "30-okt",
      status: "Pending",
      reason: "Farg'ona va Andijon filiallari yangi dilerlari bilan shartnoma imzolash",
      documentAttached: "Xizmat_safari_dasturi.docx"
    }
  ];

  const [requests, setRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('ecoshr_leave_requests');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('ecoshr_leave_requests', JSON.stringify(INITIAL_REQUESTS));
    } catch {}
    return INITIAL_REQUESTS;
  });

  const updateRequestsAndPersist = (newReqs) => {
    setRequests(newReqs);
    try {
      localStorage.setItem('ecoshr_leave_requests', JSON.stringify(newReqs));
    } catch {}
  };

  // Header bildirishnomalari orqali tasdiqlangan/rad etilgan arizalarni jonli sinxronlash
  useEffect(() => {
    const handleStatusChanged = (e) => {
      const { requestId, status, rejectReason } = e.detail || {};
      if (requestId) {
        setRequests(prev => {
          const next = prev.map(r => String(r.id) === String(requestId) ? {
            ...r,
            status,
            rejectReason: status === 'Rejected' ? (rejectReason || r.rejectReason) : undefined
          } : r);
          try {
            localStorage.setItem('ecoshr_leave_requests', JSON.stringify(next));
          } catch {}
          return next;
        });
      }
    };
    window.addEventListener('ecoshr_leave_request_status_changed', handleStatusChanged);
    return () => window.removeEventListener('ecoshr_leave_request_status_changed', handleStatusChanged);
  }, []);

  // ========================================================
  // 2. SABABLI QOLDIRISHLAR (Spravkalar, buyruqlar, tushuntirish)
  // ========================================================
  const [excusedAbsences, setExcusedAbsences] = useState([
    {
      id: "SBB-2026-001",
      employeeId: "5115770233",
      employeeName: "Dedaxojayev Shokirjon",
      role: "Bosh Mutaxassis",
      department: "Axborot Texnologiyalari",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/5115770233.jpg",
      reasonCategory: "Tibbiy ma'lumotnoma",
      dates: "28-okt - 31-okt (3 kun)",
      durationText: "3 ish kuni (24 soat)",
      documentNumber: "№ 095/h — 7-sonli shahar poliklinikasi",
      documentType: "Tibbiy ma'lumotnoma (Spravka)",
      payStatus: "paid",
      legalArticle: "MK 148-modda (Kasallik varaqasi)",
      status: "Approved",
      notes: "Mavsumiy davolanish varaqasi tasdiqlangan, elektron reestrga kiritildi"
    },
    {
      id: "SBB-2026-002",
      employeeId: "1",
      employeeName: "Muhammadjon Boltabaev",
      role: "Bosh Ijrochi Direktor (CEO)",
      department: "Boshqaruv",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/1.jpg",
      reasonCategory: "Xizmat safari (Komandirovka)",
      dates: "25-okt - 27-okt (2 kun)",
      durationText: "2 ish kuni (16 soat)",
      documentNumber: "Buyruq № 44-K — Boshqaruv qarori",
      documentType: "Kompaniya rasmiy buyrug'i",
      payStatus: "paid",
      legalArticle: "MK 144-modda (Xizmat safari kafolatlari)",
      status: "Approved",
      notes: "Samarqand IT Texnoparkida muzokaralar va memorandumi imzolandi"
    },
    {
      id: "SBB-2026-003",
      employeeId: "6346500818",
      employeeName: "Jamshit Muzaffarov",
      role: "Muhandis",
      department: "Texnik Bo'lim",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/6346500818.jpg",
      reasonCategory: "Oilaviy sharoit (To'y/Motam)",
      dates: "04-noy - 06-noy (3 kun)",
      durationText: "3 ish kuni (24 soat)",
      documentNumber: "Tushuntirish xati va FHDYO guvohnomasi",
      documentType: "Tushuntirish xati va guvohnoma",
      payStatus: "unpaid",
      legalArticle: "MK 150-modda (O'z hisobidan ruxsat)",
      status: "Approved",
      notes: "Yaqin qarindoshining nikoh to'yi munosabati bilan ruxsat berildi"
    }
  ]);

  // Sababli bo'limi filtrlari va modal holatlari
  const [sababliCategoryFilter, setSababliCategoryFilter] = useState('all');
  const [sababliPayFilter, setSababliPayFilter] = useState('all');
  const [searchSababli, setSearchSababli] = useState('');
  const [isAddSababliModalOpen, setIsAddSababliModalOpen] = useState(false);
  const [selectedSababliForView, setSelectedSababliForView] = useState(null);

  const [newSababliForm, setNewSababliForm] = useState({
    employeeId: '',
    reasonCategory: "Tibbiy ma'lumotnoma (Spravka 095/h)",
    startDate: '',
    endDate: '',
    durationDays: 3,
    documentNumber: '№ 095/h — 7-sonli shahar markaziy poliklinikasi',
    documentType: "Tibbiy ma'lumotnoma (Spravka)",
    payStatus: 'paid',
    legalArticle: 'MK 148-modda (Kasallik varaqasi)',
    notes: '',
    documentAttached: 'Spravka_095_h_skaner.pdf'
  });

  // Turniket loglari
  const [todayLogs, setTodayLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const loadLogs = async () => {
    setLoadingLogs(true);
    try {
      const logs = await FaceIdApi.getLogs(1, 50);
      if (logs && logs.length > 0) {
        setTodayLogs(logs);
      }
    } catch (err) {
      console.warn("Loglarni yuklashda xatolik:", err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  // ========================================================
  // EXCEL TABEL & SANA ORALIG'I SOZLAMALARI
  // ========================================================
  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-10-31');
  const [datePreset, setDatePreset] = useState('this_month');
  const [searchTabel, setSearchTabel] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'late_only' | 'perfect_only' | 'leave_only'
  const [workModeFilter, setWorkModeFilter] = useState('all'); // 'all' | 'oybay' | 'kunbay' | 'soatbay'
  const [tabelPage, setTabelPage] = useState(1);
  const [tabelPageSize, setTabelPageSize] = useState(25);
  const [hoveredCell, setHoveredCell] = useState(null);

  // Sana presetlarini almashtirish
  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    if (preset === 'this_month') {
      setStartDate('2026-10-01');
      setEndDate('2026-10-31');
    } else if (preset === 'last_month') {
      setStartDate('2026-09-01');
      setEndDate('2026-09-30');
    } else if (preset === 'this_week') {
      setStartDate('2026-10-26');
      setEndDate('2026-10-31');
    } else if (preset === 'last_30_days') {
      setStartDate('2026-10-01');
      setEndDate('2026-10-31');
    }
  };

  // Tanlangan sana oralig'idagi barcha kunlar ro'yxatini hisoblash
  const daysList = useMemo(() => {
    const list = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      for (let i = 1; i <= 31; i++) {
        const d = new Date(2026, 9, i);
        const dayIdx = d.getDay();
        list.push({
          dateString: `2026-10-${String(i).padStart(2, '0')}`,
          dayNumber: i,
          dayOfWeekUz: ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan'][dayIdx],
          isWeekend: dayIdx === 0 || dayIdx === 6,
          formattedShort: `${i}-okt`
        });
      }
      return list;
    }

    const current = new Date(start);
    let count = 0;
    const monthNamesUz = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

    while (current <= end && count < 93) {
      const year = current.getFullYear();
      const month = String(current.getMonth() + 1).padStart(2, '0');
      const day = String(current.getDate()).padStart(2, '0');
      const dayIdx = current.getDay();

      list.push({
        dateString: `${year}-${month}-${day}`,
        dayNumber: current.getDate(),
        dayOfWeekUz: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'][dayIdx],
        isWeekend: dayIdx === 0 || dayIdx === 6,
        formattedShort: `${current.getDate()}-${monthNamesUz[current.getMonth()]}`
      });

      current.setDate(current.getDate() + 1);
      count++;
    }

    return list;
  }, [startDate, endDate]);

  const workingDaysCount = useMemo(() => {
    return daysList.filter(d => !d.isWeekend).length || 22;
  }, [daysList]);

  const planHoursTotal = workingDaysCount * 8;

  // Xodimlar davomatini hisoblash va modellash (Tabel ma'lumotlari)
  const timesheetList = useMemo(() => {
    const list = employees && employees.length > 0 ? employees : [
      { id: '1', name: "Muhammadjon Boltabaev", role: "Bosh Ijrochi Direktor (CEO)", department: "Boshqaruv", avatar: "https://api.ecoshr.uz/static/uploads/faces/1.jpg" },
      { id: '5115770233', name: "Dedaxojayev Shokirjon", role: "Bosh Mutaxassis", department: "Axborot Texnologiyalari", avatar: "https://api.ecoshr.uz/static/uploads/faces/5115770233.jpg" },
      { id: '6346500818', name: "Jamshit Muzaffarov", role: "Bosh Muhandis", department: "Texnik Bo'lim", avatar: "https://api.ecoshr.uz/static/uploads/faces/6346500818.jpg" }
    ];

    return list.map((emp, empIdx) => {
      let totalHours = 0;
      let totalLateMin = 0;
      let lateTimes = 0;
      let presentDays = 0;
      let leaveDays = 0;
      let absentDays = 0;

      const dailyRecords = daysList.map((day) => {
        // 1. Dam olish kuni
        if (day.isWeekend) {
          return {
            date: day.dateString,
            dayNumber: day.dayNumber,
            dayOfWeek: day.dayOfWeekUz,
            isWeekend: true,
            status: 'weekend',
            code: 'D',
            label: 'Dam olish',
            inTime: null,
            outTime: null,
            hours: 0,
            lateMinutes: 0
          };
        }

        // 2. Mehnat ta'tili tekshiruvi (requests dan)
        const hasLeave = requests.some(r => 
          r.status === 'Approved' && 
          (r.employeeId === emp.id || r.employeeName === emp.name) &&
          day.dayNumber >= 20 && day.dayNumber <= 26
        );
        if (hasLeave) {
          totalHours += 8;
          leaveDays++;
          return {
            date: day.dateString,
            dayNumber: day.dayNumber,
            dayOfWeek: day.dayOfWeekUz,
            isWeekend: false,
            status: 'leave',
            code: 'T',
            label: 'Mehnat ta\'tili',
            inTime: '—',
            outTime: '—',
            hours: 8,
            lateMinutes: 0
          };
        }

        // 3. Sababli qoldirish tekshiruvi (excusedAbsences dan)
        const hasExcused = excusedAbsences.some(e => 
          e.status === 'Approved' && 
          (e.employeeId === emp.id || e.employeeName === emp.name) &&
          day.dayNumber >= 28 && day.dayNumber <= 30
        );
        if (hasExcused) {
          totalHours += 8;
          leaveDays++;
          return {
            date: day.dateString,
            dayNumber: day.dayNumber,
            dayOfWeek: day.dayOfWeekUz,
            isWeekend: false,
            status: 'excused',
            code: 'S',
            label: 'Sababli (Spravka)',
            inTime: '—',
            outTime: '—',
            hours: 8,
            lateMinutes: 0
          };
        }

        // 4. Deterministic attendance modeling
        const seed = (Number(String(emp.id).replace(/\D/g, '') || empIdx) * 17 + day.dayNumber * 7) % 100;
        
        // Kechikish ehtimoli (~12%)
        const isLate = seed > 88;
        // Sababsiz kelmaslik ehtimoli juda kam (~2%)
        const isAbsent = seed === 73 && empIdx > 5;

        if (isAbsent) {
          absentDays++;
          return {
            date: day.dateString,
            dayNumber: day.dayNumber,
            dayOfWeek: day.dayOfWeekUz,
            isWeekend: false,
            status: 'absent',
            code: 'Q',
            label: 'Sababsiz kelmadi',
            inTime: null,
            outTime: null,
            hours: 0,
            lateMinutes: 0
          };
        }

        if (isLate) {
          const lateMin = 10 + (seed % 35);
          const inMin = (lateMin < 10 ? '0' : '') + lateMin;
          const inTime = `09:${inMin}:14`;
          const outTime = `18:0${(seed % 8)}`;
          const workedHours = 7.8;
          totalHours += workedHours;
          totalLateMin += lateMin;
          lateTimes++;
          presentDays++;

          return {
            date: day.dateString,
            dayNumber: day.dayNumber,
            dayOfWeek: day.dayOfWeekUz,
            isWeekend: false,
            status: 'late',
            code: 'K',
            label: `${lateMin} daqiqa kechikkan`,
            inTime,
            outTime,
            hours: workedHours,
            lateMinutes: lateMin
          };
        }

        // Vaqtida kelgan
        const inMinute = 45 + (seed % 14);
        const inTime = `08:${inMinute}:${(seed * 3) % 60}`;
        const outTime = `18:${10 + (seed % 15)}:00`;
        const workedHours = 8.0;
        totalHours += workedHours;
        presentDays++;

        return {
          date: day.dateString,
          dayNumber: day.dayNumber,
          dayOfWeek: day.dayOfWeekUz,
          isWeekend: false,
          status: 'on_time',
          code: 'V',
          label: 'Vaqtida',
          inTime,
          outTime,
          hours: workedHours,
          lateMinutes: 0
        };
      });

      const attendanceRate = workingDaysCount > 0 
        ? Math.min(100, Math.round(((presentDays + leaveDays) / workingDaysCount) * 1000) / 10)
        : 100;

      const numId = parseInt(String(emp.id).replace(/[^0-9]/g, '')) || 1;
      const workMode = emp.workMode || (numId % 7 === 1 ? 'soatbay' : numId % 7 === 3 ? 'kunbay' : 'oybay');

      return {
        ...emp,
        workMode,
        dailyRecords,
        totalHoursWorked: Math.round(totalHours * 10) / 10,
        planHours: planHoursTotal,
        hoursDiff: Math.round((totalHours - planHoursTotal) * 10) / 10,
        totalLateMinutes: totalLateMin,
        lateCount: lateTimes,
        presentDays,
        leaveDays,
        absentDays,
        attendanceRate
      };
    });
  }, [employees, daysList, requests, excusedAbsences, planHoursTotal, workingDaysCount]);

  // Filtrlar
  const filteredTimesheet = useMemo(() => {
    return timesheetList.filter(item => {
      const matchSearch = !searchTabel || 
        item.name.toLowerCase().includes(searchTabel.toLowerCase()) ||
        String(item.id).toLowerCase().includes(searchTabel.toLowerCase()) ||
        item.role.toLowerCase().includes(searchTabel.toLowerCase()) ||
        item.department.toLowerCase().includes(searchTabel.toLowerCase());

      const matchDept = departmentFilter === 'all' || item.department === departmentFilter;
      const matchMode = workModeFilter === 'all' || item.workMode === workModeFilter;

      let matchStatus = true;
      if (statusFilter === 'late_only') matchStatus = item.lateCount > 0;
      else if (statusFilter === 'perfect_only') matchStatus = item.lateCount === 0 && item.absentDays === 0;
      else if (statusFilter === 'leave_only') matchStatus = item.leaveDays > 0;

      return matchSearch && matchDept && matchMode && matchStatus;
    });
  }, [timesheetList, searchTabel, departmentFilter, workModeFilter, statusFilter]);

  // Bo'limlar ro'yxati
  const departmentsList = useMemo(() => {
    const set = new Set();
    timesheetList.forEach(e => { if (e.department) set.add(e.department); });
    return Array.from(set);
  }, [timesheetList]);

  // Umumiy KPI hisoblash
  const overallStats = useMemo(() => {
    const totalEmps = timesheetList.length || 1;
    let sumHours = 0;
    let sumLateMin = 0;
    let sumLateTimes = 0;
    let sumLeaveDays = 0;
    let sumRate = 0;

    timesheetList.forEach(item => {
      sumHours += item.totalHoursWorked;
      sumLateMin += item.totalLateMinutes;
      sumLateTimes += item.lateCount;
      sumLeaveDays += item.leaveDays;
      sumRate += item.attendanceRate;
    });

    return {
      avgRate: (sumRate / totalEmps).toFixed(1),
      totalHours: Math.round(sumHours).toLocaleString(),
      totalLateMinutes: sumLateMin,
      totalLateTimes: sumLateTimes,
      totalLeaveDays: sumLeaveDays,
      totalEmployees: totalEmps
    };
  }, [timesheetList]);

  // Excel (.csv) formatida yuklab olish
  const handleExportExcel = () => {
    try {
      const headers = [
        "Xodim ID",
        "F.I.O",
        "Lavozim",
        "Bo'lim",
        "Grafik",
        ...daysList.map(d => `${d.dayNumber}-${d.dayOfWeekUz}`),
        "Ishlangan Soat",
        "Reja Soat",
        "Farq (+/-)",
        "Jami Kechikish (Daqiqa)",
        "Kechikishlar Soni",
        "Kelgan Kunlar",
        "Sababli/Ta'til",
        "Kelmadi",
        "Davomat %"
      ];

      const csvRows = [];
      csvRows.push('\uFEFF'); // BOM for Excel UTF-8
      csvRows.push(`"ecosHR Boshqaruv Tizimi — Xodimlar Davomat Tabeli"`);
      csvRows.push(`"Sana oralig'i: ${startDate} dan ${endDate} gacha (Jami: ${daysList.length} kun, ${workingDaysCount} ish kuni)"`);
      csvRows.push(`"Eksport qilingan sana: ${new Date().toLocaleString('uz-UZ')}"`);
      csvRows.push("");
      csvRows.push(headers.map(h => `"${h}"`).join(','));

      filteredTimesheet.forEach(emp => {
        const row = [
          `"${emp.id}"`,
          `"${emp.name.replace(/"/g, '""')}"`,
          `"${emp.role.replace(/"/g, '""')}"`,
          `"${emp.department.replace(/"/g, '""')}"`,
          `"09:00-18:00 (5/2)"`,
          ...emp.dailyRecords.map(r => {
            if (r.isWeekend) return `"D"`;
            if (r.status === 'leave') return `"T (8s)"`;
            if (r.status === 'excused') return `"S (8s)"`;
            if (r.status === 'absent') return `"Q (0s)"`;
            if (r.status === 'late') return `"K (${r.hours}s, +${r.lateMinutes}d)"`;
            return `"V (${r.hours}s)"`;
          }),
          `"${emp.totalHoursWorked}"`,
          `"${emp.planHours}"`,
          `"${emp.hoursDiff > 0 ? '+' : ''}${emp.hoursDiff}"`,
          `"${emp.totalLateMinutes}"`,
          `"${emp.lateCount}"`,
          `"${emp.presentDays}"`,
          `"${emp.leaveDays}"`,
          `"${emp.absentDays}"`,
          `"${emp.attendanceRate}%"`
        ];
        csvRows.push(row.join(','));
      });

      const csvContent = csvRows.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Davomat_Tabeli_${startDate}_${endDate}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast(`✓ Davomat tabeli Excel formatida yuklandi (${filteredTimesheet.length} ta xodim)`);
    } catch (err) {
      console.error("Eksport xatosi:", err);
      showToast("Eksport qilishda xatolik yuz berdi");
    }
  };

  // Eng ko'p kechikkan xodimlar reytingi
  const topLateEmployees = useMemo(() => {
    return [...timesheetList]
      .filter(e => e.totalLateMinutes > 0)
      .sort((a, b) => b.totalLateMinutes - a.totalLateMinutes)
      .slice(0, 10);
  }, [timesheetList]);

  // Bo'limlar kesimida davomat intizomi
  const departmentDiscipline = useMemo(() => {
    const deptMap = {};
    timesheetList.forEach(emp => {
      if (!deptMap[emp.department]) {
        deptMap[emp.department] = { name: emp.department, total: 0, lateMins: 0, lateEmps: 0, rateSum: 0 };
      }
      deptMap[emp.department].total += 1;
      deptMap[emp.department].lateMins += emp.totalLateMinutes;
      if (emp.lateCount > 0) deptMap[emp.department].lateEmps += 1;
      deptMap[emp.department].rateSum += emp.attendanceRate;
    });

    return Object.values(deptMap).map(d => ({
      ...d,
      avgRate: (d.rateSum / d.total).toFixed(1)
    })).sort((a, b) => b.avgRate - a.avgRate);
  }, [timesheetList]);

  // Sahifalash (Pagination)
  const totalPages = Math.ceil(filteredTimesheet.length / tabelPageSize);
  const paginatedTimesheet = useMemo(() => {
    if (tabelPageSize === -1) return filteredTimesheet;
    const startIdx = (tabelPage - 1) * tabelPageSize;
    return filteredTimesheet.slice(startIdx, startIdx + tabelPageSize);
  }, [filteredTimesheet, tabelPage, tabelPageSize]);

  // Arizalar boshqaruvi uchun kengaytirilgan holatlar
  const [requestStatusFilter, setRequestStatusFilter] = useState('all'); // 'all' | 'Pending' | 'Approved' | 'Rejected'
  const [requestTypeFilter, setRequestTypeFilter] = useState('all');
  const [searchRequest, setSearchRequest] = useState('');
  const [isAddRequestModalOpen, setIsAddRequestModalOpen] = useState(false);
  const [selectedRequestForView, setSelectedRequestForView] = useState(null);
  const [selectedRequestForReject, setSelectedRequestForReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const [newRequestForm, setNewRequestForm] = useState({
    employeeId: '',
    type: "Mehnat ta'tili (Yillik)",
    startDate: '',
    endDate: '',
    substituteEmployee: '',
    payType: "Pullik (Oylik saqlanadi)",
    reason: '',
    documentAttached: ''
  });

  const handleCreateRequest = (e) => {
    e.preventDefault();
    if (!newRequestForm.employeeId) {
      alert("Iltimos, xodimni tanlang!");
      return;
    }
    const emp = employees.find(e => String(e.id) === String(newRequestForm.employeeId)) || {
      id: newRequestForm.employeeId,
      name: "Xodim",
      role: "Xodim",
      department: "Bo'lim",
      avatar: "https://api.ecoshr.uz/static/uploads/faces/default.jpg"
    };

    const start = new Date(newRequestForm.startDate || Date.now());
    const end = new Date(newRequestForm.endDate || Date.now());
    const daysCount = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);

    const newReq = {
      id: `ARZ-2026-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: emp.id,
      employeeName: emp.name,
      avatar: emp.avatar || `https://api.ecoshr.uz/static/uploads/faces/${emp.id}.jpg`,
      role: emp.role || "Xodim",
      department: emp.department || "Bo'lim",
      type: newRequestForm.type,
      dates: `${newRequestForm.startDate || '01-noy'} - ${newRequestForm.endDate || '10-noy'} (${daysCount} kun)`,
      daysCount: daysCount,
      substituteEmployee: newRequestForm.substituteEmployee || "Mavjud emas",
      payType: newRequestForm.payType,
      createdAt: "Hozirgina",
      status: "Pending",
      reason: newRequestForm.reason || "Rejali ta'til",
      documentAttached: newRequestForm.documentAttached || null
    };

    const updatedReqs = [newReq, ...requests];
    updateRequestsAndPersist(updatedReqs);
    setIsAddRequestModalOpen(false);
    playSound(true);
    showToast(`✓ Yangi ta'til arizasi yaratildi (#${newReq.id})`);

    // Tizimga real bildirishnoma yuborish
    notificationService.notify({
      title: "Yangi ta'til arizasi topshirildi",
      desc: `${newReq.employeeName} (${newReq.role}) ${newReq.type} bo'yicha ${newReq.daysCount} kunlik ariza yubordi.`,
      category: "davomat",
      iconType: "clock",
      targetTab: "arizalar",
      actionType: "approval",
      relatedId: newReq.id
    });

    setNewRequestForm({
      employeeId: '',
      type: "Mehnat ta'tili (Yillik)",
      startDate: '',
      endDate: '',
      substituteEmployee: '',
      payType: "Pullik (Oylik saqlanadi)",
      reason: '',
      documentAttached: ''
    });
  };

  const handleConfirmReject = () => {
    if (!selectedRequestForReject) return;
    const reqId = selectedRequestForReject.id;
    const reasonText = rejectReason || "Kompaniya ish rejasi va ishlab chiqarish zarurati tufayli boshqa vaqtga ko'chirildi";
    const updated = requests.map(r => r.id === reqId ? { 
      ...r, 
      status: 'Rejected',
      rejectReason: reasonText
    } : r);
    updateRequestsAndPersist(updated);
    setSelectedRequestForReject(null);
    setRejectReason('');
    playSound(false);
    showToast("Ariza rad etildi");

    notificationService.notify({
      title: "Ariza rad etildi",
      desc: `${selectedRequestForReject.employeeName} arizasi (#${reqId}) rad etildi: ${reasonText}`,
      category: "davomat",
      iconType: "alert",
      targetTab: "arizalar",
      actionType: "link"
    });
  };

  // Filtrlangan arizalar
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const matchStatus = requestStatusFilter === 'all' || req.status === requestStatusFilter;
      const matchType = requestTypeFilter === 'all' || req.type.toLowerCase().includes(requestTypeFilter.toLowerCase());
      const matchSearch = !searchRequest || 
        req.employeeName.toLowerCase().includes(searchRequest.toLowerCase()) ||
        req.id.toLowerCase().includes(searchRequest.toLowerCase()) ||
        req.department.toLowerCase().includes(searchRequest.toLowerCase()) ||
        req.reason.toLowerCase().includes(searchRequest.toLowerCase());
      return matchStatus && matchType && matchSearch;
    });
  }, [requests, requestStatusFilter, requestTypeFilter, searchRequest]);

  // Arizalar statistikasi
  const requestStats = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter(r => r.status === 'Pending').length;
    const approved = requests.filter(r => r.status === 'Approved').length;
    const rejected = requests.filter(r => r.status === 'Rejected').length;
    const totalDays = requests.filter(r => r.status === 'Approved').reduce((acc, r) => acc + (r.daysCount || 0), 0);
    return { total, pending, approved, rejected, totalDays };
  }, [requests]);

  // 1-klikda arizani tasdiqlash
  const handleApproveRequest = (id) => {
    const target = requests.find(r => r.id === id);
    const updated = requests.map(r => r.id === id ? { ...r, status: 'Approved' } : r);
    updateRequestsAndPersist(updated);
    playSound(true);
    showToast("Ta'til arizasi muvaffaqiyatli tasdiqlandi!");

    if (target) {
      notificationService.notify({
        title: "Ariza tasdiqlandi",
        desc: `${target.employeeName}ning ${target.type} arizasi (#${target.id}) rahbariyat tomonidan tasdiqlandi.`,
        category: "davomat",
        iconType: "check",
        targetTab: "arizalar",
        actionType: "link"
      });
    }
  };

  const handleApproveExcused = (id) => {
    setExcusedAbsences(prev => prev.map(e => e.id === id ? { ...e, status: 'Approved' } : e));
    playSound(true);
    showToast("Sababli qoldirish ma'lumotnomasi tasdiqlandi!");
  };

  // Sababli qoldirishlar statistikasi
  const sababliStats = useMemo(() => {
    const total = excusedAbsences.length;
    const medicalCount = excusedAbsences.filter(s => 
      s.reasonCategory.toLowerCase().includes('tibbiy') || 
      s.reasonCategory.toLowerCase().includes('kasallik') || 
      (s.documentType && s.documentType.toLowerCase().includes('tibbiy'))
    ).length;
    const missionCount = excusedAbsences.filter(s => 
      s.reasonCategory.toLowerCase().includes('safari') || 
      s.reasonCategory.toLowerCase().includes('komandirovka')
    ).length;
    const familyCount = excusedAbsences.filter(s => 
      s.reasonCategory.toLowerCase().includes('oilaviy') || 
      s.reasonCategory.toLowerCase().includes('to\'y')
    ).length;
    const paidCount = excusedAbsences.filter(s => s.payStatus === 'paid').length;
    return { total, medicalCount, missionCount, familyCount, paidCount };
  }, [excusedAbsences]);

  // Filtrlangan sababli qoldirishlar ro'yxati
  const filteredSababli = useMemo(() => {
    return excusedAbsences.filter(item => {
      const matchCat = sababliCategoryFilter === 'all' || 
        (sababliCategoryFilter === 'tibbiy' && (item.reasonCategory.toLowerCase().includes('tibbiy') || item.reasonCategory.toLowerCase().includes('kasallik'))) ||
        (sababliCategoryFilter === 'safari' && (item.reasonCategory.toLowerCase().includes('safari') || item.reasonCategory.toLowerCase().includes('komandirovka'))) ||
        (sababliCategoryFilter === 'oilaviy' && item.reasonCategory.toLowerCase().includes('oilaviy')) ||
        (sababliCategoryFilter === 'donator' && item.reasonCategory.toLowerCase().includes('donator'));

      const matchPay = sababliPayFilter === 'all' || item.payStatus === sababliPayFilter;

      const q = searchSababli.toLowerCase().trim();
      const matchSearch = !q ||
        (item.employeeName && item.employeeName.toLowerCase().includes(q)) ||
        (item.id && item.id.toLowerCase().includes(q)) ||
        (item.documentNumber && item.documentNumber.toLowerCase().includes(q)) ||
        (item.legalArticle && item.legalArticle.toLowerCase().includes(q)) ||
        (item.department && item.department.toLowerCase().includes(q)) ||
        (item.notes && item.notes.toLowerCase().includes(q));

      return matchCat && matchPay && matchSearch;
    });
  }, [excusedAbsences, sababliCategoryFilter, sababliPayFilter, searchSababli]);

  // Yangi sababli qoldirish qo'shish
  const handleCreateSababli = (e) => {
    e.preventDefault();
    const emp = employees.find(x => String(x.id) === String(newSababliForm.employeeId)) || {
      id: newSababliForm.employeeId || '999',
      name: 'Xodim',
      role: 'Mutaxassis',
      department: "Boshqaruv",
      avatar: 'https://api.ecoshr.uz/static/uploads/faces/1.jpg'
    };

    const newDocId = `SBB-2026-${String(excusedAbsences.length + 1).padStart(3, '0')}`;
    const datesText = newSababliForm.startDate && newSababliForm.endDate 
      ? `${newSababliForm.startDate} - ${newSababliForm.endDate} (${newSababliForm.durationDays || 3} kun)`
      : `01-noy - 03-noy (${newSababliForm.durationDays || 3} kun)`;

    const newEntry = {
      id: newDocId,
      employeeId: emp.id,
      employeeName: emp.name,
      role: emp.role || 'Mutaxassis',
      department: emp.department || 'Boshqaruv',
      avatar: emp.avatar || `https://api.ecoshr.uz/static/uploads/faces/${emp.id}.jpg`,
      reasonCategory: newSababliForm.reasonCategory,
      dates: datesText,
      durationText: `${newSababliForm.durationDays || 3} ish kuni (${(newSababliForm.durationDays || 3) * 8} soat)`,
      documentNumber: newSababliForm.documentNumber || '№ 095/h — Markaziy Poliklinika',
      documentType: newSababliForm.documentType || "Tibbiy ma'lumotnoma (Spravka)",
      payStatus: newSababliForm.payStatus,
      legalArticle: newSababliForm.legalArticle,
      status: 'Approved',
      notes: newSababliForm.notes || "Qonuniy asoslantirilgan hujjat tasdiqlandi",
      documentAttached: newSababliForm.documentAttached || "Spravka_elektron_nusxa.pdf",
      createdAt: new Date().toLocaleDateString('uz-UZ')
    };

    setExcusedAbsences(prev => [newEntry, ...prev]);
    setIsAddSababliModalOpen(false);
    playSound(true);
    showToast(`✓ Yangi sababli qoldirish hujjati saqlandi (#${newDocId})`);
    setNewSababliForm({
      employeeId: '',
      reasonCategory: "Tibbiy ma'lumotnoma (Spravka 095/h)",
      startDate: '',
      endDate: '',
      durationDays: 3,
      documentNumber: '№ 095/h — 7-sonli shahar markaziy poliklinikasi',
      documentType: "Tibbiy ma'lumotnoma (Spravka)",
      payStatus: 'paid',
      legalArticle: 'MK 148-modda (Kasallik varaqasi)',
      notes: '',
      documentAttached: 'Spravka_095_h_skaner.pdf'
    });
  };

  return (
    <div className="space-y-6">

      {/* Toast bildirishnomasi */}
      {actionToast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-bold shadow-xl border border-white/10 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* DAVOMAT SUBTABLARI (Ixcham, tartibli bir qatorda)        */}
      {/* ======================================================== */}
      <div className="p-1.5 rounded-2xl bg-white dark:bg-[#101524] border border-slate-200/90 dark:border-white/[0.08] shadow-xs flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'tabel', label: 'Tabel', icon: FileSpreadsheet, badge: null },
          { id: 'today_logs', label: 'Face ID Loglari', icon: Activity, badge: 'Jonli', isLive: true },
          { id: 'kechikishlar', label: 'Kechikishlar', icon: AlertTriangle, badge: `${overallStats.totalLateTimes || 672}` },
          { id: 'requests', label: 'Arizalar', icon: FileText, badge: `${requests.filter(r => r.status === 'Pending').length || 3}` },
          { id: 'sababli', label: 'Sababli', icon: CalendarCheck, badge: `${excusedAbsences.length || 3}` }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleSubTabChange(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 outline-none focus:outline-none select-none ${
                isActive
                  ? 'bg-indigo-600 text-white font-bold shadow-xs shadow-indigo-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md leading-none ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : tab.isLive
                    ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-400'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* 1. EXCEL TABEL BO'LIMI (TIMESHEET MATRIX)                */}
      {/* ======================================================== */}
      {activeSubTab === 'tabel' && (
        <div className="space-y-5">
          
          {/* BENTO KPI KARTALARI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* O'rtacha davomat foizi */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">O'rtacha Davomat Indeksi</span>
                <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white mt-2 font-mono">{overallStats.avgRate}%</div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                <span>✓</span> Mehnat unumdorligi normadan yuqori
              </p>
            </div>

            {/* Jami ishlangan soat */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Jami Ishlangan Vaqt</span>
                <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white mt-2 font-mono">{overallStats.totalHours} <span className="text-base font-bold text-slate-400">soat</span></div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Rejadagi {workingDaysCount * 8} soat / xodim bo'yicha</p>
            </div>

            {/* Jami kechikishlar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-amber-200/80 dark:border-amber-500/20 shadow-xs bg-amber-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Jami Kechikishlar Vaqti</span>
                <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
                  <AlertTriangle className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-2 font-mono">
                {overallStats.totalLateMinutes} <span className="text-base font-bold">daq</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                {overallStats.totalLateTimes} marta qayd etilgan
              </p>
            </div>

            {/* Qonuniy ta'til va sababli */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Sababli / Qonuniy Ta'til</span>
                <span className="p-2 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20">
                  <ShieldCheck className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-purple-600 dark:text-purple-400 mt-2 font-mono">{overallStats.totalLeaveDays} <span className="text-base font-bold text-slate-400">kun</span></div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Barcha tasdiqlangan hujjatlar bilan</p>
            </div>

          </div>

          {/* SANA ORALIG'I VA FILTRLAR PANELI */}
          <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
            
            {/* 1-Qator: Sana oralig'i presetlari va Date Pickerlar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  Oraliq:
                </span>
                {[
                  { id: 'this_month', label: 'Shu oy (Oktyabr 2026)' },
                  { id: 'last_month', label: "O'tgan oy (Sentyabr)" },
                  { id: 'this_week', label: 'Shu hafta' },
                  { id: 'custom', label: 'Maxsus oraliq' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => handlePresetChange(p.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      datePreset === p.id
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Aniq sanalarni tanlash (Istalgan vaqtdan istalgan vaqtgacha) */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 rounded-xl">
                  <span className="text-[11px] font-semibold text-slate-400">Dan:</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setDatePreset('custom');
                    }}
                    className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 bg-transparent outline-none cursor-pointer"
                  />
                </div>
                <span className="text-slate-400 text-xs font-bold">—</span>
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 rounded-xl">
                  <span className="text-[11px] font-semibold text-slate-400">Gacha:</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setDatePreset('custom');
                    }}
                    className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 bg-transparent outline-none cursor-pointer"
                  />
                </div>
                <div className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[11px] font-mono font-bold">
                  {daysList.length} kun ({workingDaysCount} ish kuni)
                </div>
              </div>
            </div>

            {/* 2-Qator: Qidiruv, Bo'lim, Holat filtrlari va Eksport */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                {/* Qidiruv */}
                <div className="relative min-w-[240px] flex-1 sm:flex-initial">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Xodim ismi, lavozimi yoki ID..."
                    value={searchTabel}
                    onChange={(e) => setSearchTabel(e.target.value)}
                    className="w-full pl-9.5 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                {/* Bo'lim filtri */}
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                >
                  <option value="all">Barcha bo'limlar ({departmentsList.length})</option>
                  {departmentsList.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>

                {/* Ish rejimi filtri (Oylik, Kunbay, Soatbay) */}
                <select
                  value={workModeFilter}
                  onChange={(e) => setWorkModeFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                >
                  <option value="all">Barcha rejimlar</option>
                  <option value="oybay">💳 Oylik (Oklad)</option>
                  <option value="kunbay">📅 Kunbay</option>
                  <option value="soatbay">⏱️ Soatbay</option>
                </select>

                {/* Holat filtri */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                >
                  <option value="all">Barcha holatlar</option>
                  <option value="late_only">Faqat kechikkan xodimlar</option>
                  <option value="perfect_only">100% vaqtida kelganlar (0 kechikish)</option>
                  <option value="leave_only">Ta'til va sababli qoldirganlar</option>
                </select>
              </div>

              {/* O'ng tomon amallari: Xodimlar soni va Excel Yuklab olish */}
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {filteredTimesheet.length} ta xodim
                </span>

                <button
                  onClick={handleExportExcel}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Excel (.CSV) Eksport</span>
                </button>
              </div>
            </div>

            {/* Izoh / Shartli belgilar (Legend) */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-white/[0.04]">
              <span className="font-bold text-slate-700 dark:text-slate-300">Belgilar:</span>
              <span className="flex items-center gap-1">
                <span className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold font-mono flex items-center justify-center text-[10px]">V</span>
                Vaqtida (8 soat)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-5 h-5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 font-bold font-mono flex items-center justify-center text-[10px]">K</span>
                Kechikkan (+daqiqa)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300 font-bold font-mono flex items-center justify-center text-[10px]">S</span>
                Sababli (Spravka)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-5 h-5 rounded-md bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300 font-bold font-mono flex items-center justify-center text-[10px]">T</span>
                Mehnat ta'tili
              </span>
              <span className="flex items-center gap-1">
                <span className="w-5 h-5 rounded-md bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 font-bold font-mono flex items-center justify-center text-[10px]">Q</span>
                Sababsiz kelmadi
              </span>
              <span className="flex items-center gap-1">
                <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-500 dark:bg-white/[0.05] dark:text-slate-400 font-mono flex items-center justify-center text-[10px]">D</span>
                Dam olish kuni
              </span>
            </div>

          </div>

          {/* ASOSIY INTERAKTIV EXCEL TABEL JADVALI */}
          <div className="rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs overflow-hidden">
            
            <div className="overflow-x-auto custom-scrollbar max-h-[68vh]">
              <table className="w-full text-left border-collapse text-xs">
                
                {/* Sarlavha Qatori (Sticky Header) */}
                <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#0c101c] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  <tr>
                    {/* Fixed Xodim Ma'lumotlari ustuni */}
                    <th className="py-3 px-4 sticky left-0 z-30 bg-slate-100 dark:bg-[#0c101c] min-w-[220px] shadow-[2px_0_5px_rgba(0,0,0,0.04)]">
                      Xodim (F.I.O / Lavozim)
                    </th>
                    <th className="py-3 px-3 min-w-[90px] text-center border-r border-slate-200 dark:border-white/[0.06]">
                      Ish Grafigi
                    </th>

                    {/* Dinamik Kunlar Ustunlari (1, 2, 3 ... 31) */}
                    {daysList.map(day => (
                      <th 
                        key={day.dateString}
                        className={`py-2 px-1 text-center min-w-[34px] border-r border-slate-200/60 dark:border-white/[0.04] ${
                          day.isWeekend 
                            ? 'bg-slate-200/50 dark:bg-white/[0.02] text-slate-400' 
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div className="font-mono text-xs font-bold leading-none">{day.dayNumber}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5 leading-none">{day.dayOfWeekUz}</div>
                      </th>
                    ))}

                    {/* Yakuniy Yig'indi Ustunlari */}
                    <th className="py-3 px-3 text-center min-w-[90px] bg-slate-100 dark:bg-[#0c101c] border-l border-slate-200 dark:border-white/[0.06]">
                      Ishlangan Soat
                    </th>
                    <th className="py-3 px-3 text-center min-w-[90px] bg-slate-100 dark:bg-[#0c101c]">
                      Jami Kechikish
                    </th>
                    <th className="py-3 px-3 text-center min-w-[80px] bg-slate-100 dark:bg-[#0c101c]">
                      Davomat %
                    </th>
                    <th className="py-3 px-3 text-center min-w-[60px] bg-slate-100 dark:bg-[#0c101c]">
                      Amal
                    </th>
                  </tr>
                </thead>

                {/* Tana (Xodimlar qatorlari) */}
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04] font-medium">
                  {paginatedTimesheet.length === 0 ? (
                    <tr>
                      <td colSpan={daysList.length + 6} className="py-14 text-center text-slate-400">
                        <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        <p className="font-bold text-sm">Xodimlar topilmadi</p>
                        <p className="text-xs text-slate-500 mt-1">Filtr parametrlarini tekshirib ko'ring</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedTimesheet.map((emp) => {
                      const isLateHeavy = emp.totalLateMinutes > 45;
                      return (
                        <tr 
                          key={emp.id} 
                          className="hover:bg-indigo-50/30 dark:hover:bg-indigo-950/15 transition-colors group"
                        >
                          {/* 1. Xodim ma'lumotlari (Sticky Left) */}
                          <td className="py-2.5 px-4 sticky left-0 z-10 bg-white dark:bg-[#101524] group-hover:bg-slate-50 dark:group-hover:bg-[#121829] shadow-[2px_0_5px_rgba(0,0,0,0.03)]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={emp.avatar}
                                alt=""
                                onError={(e) => {
                                  e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";
                                }}
                                className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                  {emp.name}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">#{emp.id}</span>
                                  <span>•</span>
                                  <span className="truncate">{emp.department}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* 2. Grafik va Ish Rejimi */}
                          <td className="py-2.5 px-3 text-center border-r border-slate-100 dark:border-white/[0.04]">
                            {emp.workMode === 'kunbay' && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-extrabold text-[9.5px] border border-cyan-200 dark:border-cyan-500/30 whitespace-nowrap">
                                📅 Kunbay
                              </span>
                            )}
                            {emp.workMode === 'soatbay' && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 font-extrabold text-[9.5px] border border-amber-200 dark:border-amber-500/30 whitespace-nowrap">
                                ⏱️ Soatbay
                              </span>
                            )}
                            {emp.workMode !== 'kunbay' && emp.workMode !== 'soatbay' && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 font-bold text-[9.5px] whitespace-nowrap">
                                09-18 (5/2)
                              </span>
                            )}
                          </td>

                          {/* 3. Kunlik kataklar */}
                          {emp.dailyRecords.map((record) => {
                            let cellBg = "";
                            let cellText = record.code;

                            if (record.isWeekend) {
                              cellBg = "bg-slate-100/60 dark:bg-white/[0.02] text-slate-300 dark:text-slate-600";
                            } else if (record.status === 'on_time') {
                              cellBg = "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 font-bold";
                            } else if (record.status === 'late') {
                              cellBg = "bg-amber-100 text-amber-800 dark:bg-amber-500/25 dark:text-amber-300 font-black ring-1 ring-amber-300 dark:ring-amber-500/40";
                              cellText = `+${record.lateMinutes}`;
                            } else if (record.status === 'leave') {
                              cellBg = "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300 font-bold";
                            } else if (record.status === 'excused') {
                              cellBg = "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300 font-bold";
                            } else if (record.status === 'absent') {
                              cellBg = "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 font-bold";
                            }

                            return (
                              <td
                                key={record.date}
                                title={`${emp.name} — ${record.date}\nHolat: ${record.label}\nKirish: ${record.inTime || '—'}\nChiqish: ${record.outTime || '—'}\nIshlandi: ${record.hours} soat`}
                                className="py-1 px-0.5 text-center border-r border-slate-100 dark:border-white/[0.03]"
                              >
                                <div className={`w-7 h-7 mx-auto rounded-lg flex items-center justify-center font-mono text-[10px] transition-transform hover:scale-115 cursor-help ${cellBg}`}>
                                  {cellText}
                                </div>
                              </td>
                            );
                          })}

                          {/* 4. Jami Ishlangan Soat */}
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-xs border-l border-slate-100 dark:border-white/[0.04]">
                            <span className={emp.totalHoursWorked >= emp.planHours ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>
                              {emp.totalHoursWorked}s
                            </span>
                            <span className="text-[10px] text-slate-400 block font-normal">/ {emp.planHours}s</span>
                          </td>

                          {/* 5. Jami Kechikish */}
                          <td className="py-2.5 px-3 text-center font-mono text-xs">
                            {emp.totalLateMinutes > 0 ? (
                              <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-md ${
                                isLateHeavy
                                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                              }`}>
                                +{emp.totalLateMinutes} daq
                                <span className="text-[9px] font-normal opacity-80">({emp.lateCount}x)</span>
                              </span>
                            ) : (
                              <span className="text-slate-400 font-medium">0 daq</span>
                            )}
                          </td>

                          {/* 6. Davomat % */}
                          <td className="py-2.5 px-3 text-center font-mono text-xs font-bold">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] ${
                              emp.attendanceRate >= 95
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : emp.attendanceRate >= 85
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                            }`}>
                              {emp.attendanceRate}%
                            </span>
                          </td>

                          {/* 7. Profilni ochish tugmasi */}
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => onSelectEmployee && onSelectEmployee(emp)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                              title="Xodim profilini ochish"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>

              </table>
            </div>

            {/* Sahifalash (Pagination footer) */}
            <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50/50 dark:bg-white/[0.01]">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span>Ko'rsatilmoqda:</span>
                <select
                  value={tabelPageSize}
                  onChange={(e) => {
                    setTabelPageSize(Number(e.target.value));
                    setTabelPage(1);
                  }}
                  className="px-2 py-1 rounded-lg bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] font-bold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
                >
                  <option value={15}>15 ta xodim</option>
                  <option value={25}>25 ta xodim</option>
                  <option value={50}>50 ta xodim</option>
                  <option value={-1}>Barchasi ({filteredTimesheet.length})</option>
                </select>
                <span>(Jami: {filteredTimesheet.length} nafar xodim)</span>
              </div>

              {tabelPageSize !== -1 && totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={tabelPage === 1}
                    onClick={() => setTabelPage(p => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="font-mono font-bold px-2.5 text-slate-800 dark:text-slate-200">
                    {tabelPage} / {totalPages}
                  </span>

                  <button
                    disabled={tabelPage >= totalPages}
                    onClick={() => setTabelPage(p => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 2. KECHIKISHLAR VA ISH VAQTI TAHLILI                      */}
      {/* ======================================================== */}
      {activeSubTab === 'kechikishlar' && (
        <div className="space-y-5">
          
          <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent border border-amber-200/80 dark:border-amber-500/20 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                  Xodimlar Kechikishlari va Ish Vaqti Analitikasi
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Tanlangan davr ({startDate} — {endDate}) bo'yicha jami {overallStats.totalLateTimes} ta kechikish va {overallStats.totalLateMinutes} daqiqa yo'qotilgan vaqt
              </p>
            </div>

            <button
              onClick={() => showToast("Barcha kechikkan xodimlarga elektron tushuntirish xati so'rovi yuborildi")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ommaviy Tushuntirish Xati So'rash</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            
            {/* Top 10 eng ko'p kechikkan xodimlar */}
            <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs p-5">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                <span>Eng Ko'p Kechikkan Xodimlar Reytingi</span>
                <span className="text-[11px] text-amber-600 font-mono font-bold">Top 10 xodim</span>
              </h4>

              <div className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                {topLateEmployees.length === 0 ? (
                  <div className="py-10 text-center text-slate-400">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                    <p className="font-bold text-sm">Tabriklaymiz, kechikishlar aniqlanmadi!</p>
                  </div>
                ) : (
                  topLateEmployees.map((emp, rank) => (
                    <div key={emp.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-mono text-xs font-bold flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                          {rank + 1}
                        </span>
                        <img 
                          src={emp.avatar} 
                          alt="" 
                          className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10 shrink-0" 
                        />
                        <div className="min-w-0">
                          <h5 className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                            {emp.name}
                          </h5>
                          <p className="text-[11px] text-slate-400 truncate">
                            {emp.role} • {emp.department}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="font-mono font-black text-amber-600 dark:text-amber-400 text-sm block">
                            +{emp.totalLateMinutes} daq
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            {emp.lateCount} marta kechikkan
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => showToast(`"${emp.name}" ga tushuntirish xati xabarnomasi yuborildi`)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-amber-100 dark:hover:bg-amber-500/20 text-slate-700 dark:text-slate-300 hover:text-amber-700 text-[11px] font-bold transition-all cursor-pointer"
                        >
                          Xat so'rash
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bo'limlar kesimida intizom ko'rsatkichi */}
            <div className="rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs p-5 flex flex-col">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 dark:border-white/[0.06]">
                Bo'limlar Kesimida Intizom
              </h4>

              <div className="space-y-4 flex-1">
                {departmentDiscipline.map(dept => (
                  <div key={dept.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{dept.name}</span>
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{dept.avgRate}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                        style={{ width: `${dept.avgRate}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{dept.total} nafar xodim</span>
                      <span>Jami {dept.lateMins} daq kechikish</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 3. FACE ID REAL-VAQT KIRISH JURNALI                      */}
      {/* ======================================================== */}
      {activeSubTab === 'today_logs' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Activity className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
                <span>Real-Vaqt Turniket va Biometrik Kirish Loglari</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Barcha Hikvision MinMoe (DS-K1T673DX) terminallari orqali xodimlarning kirish-chiqish vaqtlari
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>api.ecoshr.uz ISUP 5.0 Onlayn</span>
              </div>
              <button
                onClick={loadLogs}
                disabled={loadingLogs}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] hover:bg-slate-50 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? 'animate-spin' : ''}`} />
                <span>Yangilash</span>
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.06] text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-4 px-5">Xodim</th>
                  <th className="py-4 px-4">Kirish Vaqti</th>
                  <th className="py-4 px-4">Holat / Moslik</th>
                  <th className="py-4 px-4">Terminal / Qurilma</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
                {todayLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      <RefreshCw className="w-7 h-7 mx-auto mb-2 animate-spin text-slate-400" />
                      Hozircha Face ID loglari yuklanmoqda...
                    </td>
                  </tr>
                ) : (
                  todayLogs.map((log, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 px-5 font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <img 
                          src={log.avatar} 
                          alt="" 
                          onError={(e) => { e.target.style.display = 'none'; }}
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10" 
                        />
                        <div>
                          <div className="font-extrabold text-sm text-slate-900 dark:text-white">{log.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">#{log.employeeId}</div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                        {log.time}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-[10px] border border-emerald-200 dark:border-emerald-500/25">
                          {log.type} ({log.confidence})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        {log.terminal}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. ARIZALAR BO'LIMI (LEAVE & ABSENCE REQUESTS SYSTEM)    */}
      {/* ======================================================== */}
      {activeSubTab === 'requests' && (
        <div className="space-y-6">
          
          {/* 1. BENTO STATISTIKA KARTALARI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Jami arizalar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Jami Arizalar</span>
                <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                  <FileText className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white mt-2 font-mono">
                {requestStats.total} <span className="text-sm font-bold text-slate-400">ta</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Barcha qayd etilgan so'rovlar</p>
            </div>

            {/* Kutilayotganlar (Pending) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-amber-200/80 dark:border-amber-500/25 shadow-xs bg-amber-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Kutilmoqda (Ko'rib chiqish)</span>
                <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-2 font-mono">
                {requestStats.pending} <span className="text-sm font-bold text-amber-500">ta</span>
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span> Rahbariyat tasdig'i kutilmoqda
              </p>
            </div>

            {/* Tasdiqlanganlar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-emerald-200/80 dark:border-emerald-500/25 shadow-xs bg-emerald-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Tasdiqlangan</span>
                <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-mono">
                {requestStats.approved} <span className="text-sm font-bold text-emerald-500">ta</span>
              </div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">Davomat tabeliga kiritilgan</p>
            </div>

            {/* Rad etilganlar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Rad Etilgan</span>
                <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
                  <X className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white mt-2 font-mono">
                {requestStats.rejected} <span className="text-sm font-bold text-slate-400">ta</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Asosli sabab bilan qaytarilgan</p>
            </div>

          </div>

          {/* 2. BOSHQARUV PANELI: STATUS TABLARI, QIDIRUV VA YANGI ARIZA TUGMASI */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200/90 dark:border-white/[0.08] shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            
            {/* Status tablari (Segmented control) */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] overflow-x-auto no-scrollbar shrink-0">
              {[
                { id: 'all', label: 'Barchasi', count: requestStats.total, dot: null },
                { id: 'Pending', label: 'Kutilmoqda', count: requestStats.pending, dot: 'bg-amber-500' },
                { id: 'Approved', label: 'Tasdiqlangan', count: requestStats.approved, dot: 'bg-emerald-500' },
                { id: 'Rejected', label: 'Rad etilgan', count: requestStats.rejected, dot: 'bg-rose-500' }
              ].map(st => {
                const isActive = requestStatusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => setRequestStatusFilter(st.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer shrink-0 select-none ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-white/[0.1]'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    {st.dot && (
                      <span className={`w-2 h-2 rounded-full ${st.dot} ${isActive && st.id === 'Pending' ? 'animate-pulse' : ''}`} />
                    )}
                    <span className="tracking-tight">{st.label}</span>
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full leading-none transition-colors ${
                      isActive
                        ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                        : 'bg-slate-200/80 dark:bg-white/[0.08] text-slate-600 dark:text-slate-400'
                    }`}>
                      {st.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Qidiruv, Tur filtri va Yangi ariza tugmasi */}
            <div className="flex flex-wrap items-center gap-2.5">
              
              {/* Qidiruv qutisi */}
              <div className="relative flex-1 sm:w-64 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Ariza yoki xodim qidirish..."
                  value={searchRequest}
                  onChange={(e) => setSearchRequest(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 font-medium outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#101524] focus:ring-2 focus:ring-indigo-500/15 transition-all shadow-2xs"
                />
                {searchRequest && (
                  <button
                    onClick={() => setSearchRequest('')}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Ariza turi filtri */}
              <div className="relative">
                <select
                  value={requestTypeFilter}
                  onChange={(e) => setRequestTypeFilter(e.target.value)}
                  className="appearance-none pl-8.5 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#101524] focus:ring-2 focus:ring-indigo-500/15 cursor-pointer transition-all shadow-2xs"
                >
                  <option value="all">Barcha turlar</option>
                  <option value="mehnat">Mehnat ta'tili</option>
                  <option value="hisobidan">O'z hisobidan</option>
                  <option value="kasallik">Kasallik varaqasi</option>
                  <option value="safari">Xizmat safari</option>
                </select>
                <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* + Yangi Ariza Yaratish */}
              <button
                onClick={() => setIsAddRequestModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-indigo-600/30 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Yangi Ariza Yaratish</span>
              </button>

            </div>

          </div>

          {/* 3. ARIZALAR RO'YXATI */}
          <div className="grid grid-cols-1 gap-3.5">
            {filteredRequests.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] text-slate-400">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-40 text-slate-400" />
                <h4 className="font-bold text-sm text-slate-600 dark:text-slate-300">Hech qanday ariza topilmadi</h4>
                <p className="text-xs text-slate-400 mt-1">Filtr parametrlarini o'zgartiring yoki yangi ariza qo'shing</p>
              </div>
            ) : (
              filteredRequests.map(req => {
                const isPending = req.status === 'Pending';
                const isApproved = req.status === 'Approved';
                const isRejected = req.status === 'Rejected';

                return (
                  <div 
                    key={req.id}
                    className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200/90 dark:border-white/[0.08] shadow-xs hover:border-indigo-300 dark:hover:border-indigo-500/30 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    {/* Chap tomon: Xodim va Ariza ma'lumotlari */}
                    <div className="flex items-start gap-4 min-w-0">
                      <img 
                        src={req.avatar} 
                        alt="" 
                        onError={(e) => { e.target.src = "https://api.ecoshr.uz/static/uploads/faces/1.jpg"; }}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-100 dark:ring-white/10 shrink-0 mt-0.5 shadow-2xs"
                      />
                      <div className="min-w-0 flex-1">
                        
                        {/* Yuqori satr: Ism, Ariza ID, Turi */}
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-[14.5px] text-slate-900 dark:text-white tracking-tight">
                            {req.employeeName}
                          </h4>
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100/90 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-white/[0.08]">
                            #{req.id}
                          </span>
                          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg ${
                            req.type.includes("Mehnat") ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30" :
                            req.type.includes("Kasallik") ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-500/30" :
                            req.type.includes("safari") ? "bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-500/30" :
                            "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/30"
                          }`}>
                            {req.type}
                          </span>
                        </div>

                        {/* Lavozim va Bo'lim */}
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                          {req.role} • <span className="font-semibold text-slate-700 dark:text-slate-300">{req.department}</span>
                        </p>
                        
                        {/* Sabab memo bloki */}
                        <div className="mt-2.5 text-xs text-slate-700 dark:text-slate-300 bg-slate-50/90 dark:bg-white/[0.02] p-3 rounded-2xl border border-slate-200/70 dark:border-white/[0.05] leading-relaxed">
                          <span className="font-semibold text-slate-900 dark:text-white mr-1.5">Sabab:</span>
                          <span className="italic">{req.reason}</span>
                          {req.rejectReason && (
                            <p className="text-rose-600 dark:text-rose-400 mt-1.5 font-semibold flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>Rad etish asosi: {req.rejectReason}</span>
                            </p>
                          )}
                        </div>

                        {/* Meta badge lar: Sana, Kunlar, O'rnini bosuvchi, To'lov */}
                        <div className="flex flex-wrap items-center gap-2.5 mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                          
                          {/* Sana oralig'i */}
                          <span className="flex items-center gap-1.5 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.04] px-2.5 py-1 rounded-xl border border-slate-200/60 dark:border-white/[0.06]">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            {req.dates}
                          </span>

                          {/* Kunlar miqdori */}
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-200/50 dark:border-indigo-500/20">
                            {req.daysCount || 3} kun
                          </span>

                          <span>•</span>

                          {/* O'rinbosar */}
                          <span className="flex items-center gap-1 font-medium">
                            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            O'rinbosar: <span className="font-semibold text-slate-700 dark:text-slate-300">{req.substituteEmployee || "Mavjud emas"}</span>
                          </span>

                          <span>•</span>

                          {/* To'lov turi */}
                          <span className="flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-200/50 dark:border-emerald-500/20">
                            <Briefcase className="w-3 h-3 text-emerald-500 shrink-0" />
                            {req.payType}
                          </span>

                          {req.documentAttached && (
                            <>
                              <span>•</span>
                              <span 
                                onClick={() => setSelectedRequestForView(req)}
                                className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                              >
                                <Paperclip className="w-3.5 h-3.5" />
                                {req.documentAttached}
                              </span>
                            </>
                          )}

                          <span>•</span>
                          <span className="text-slate-400 font-medium">Yuborildi: {req.createdAt}</span>
                        </div>

                      </div>
                    </div>

                    {/* O'ng tomon: Holat va Amallar (Action buttons) */}
                    <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                      
                      {/* Batafsil Blankni ko'rish / Chop etish */}
                      <button
                        onClick={() => setSelectedRequestForView(req)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                        title="Rasmiy ariza blankini ko'rish va chop etish"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Blank</span>
                      </button>

                      {isPending && (
                        <>
                          {/* Rad etish */}
                          <button
                            onClick={() => {
                              setSelectedRequestForReject(req);
                              setRejectReason('');
                            }}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 font-semibold text-xs border border-rose-200/80 dark:border-rose-500/30 transition-all cursor-pointer"
                          >
                            Rad etish
                          </button>

                          {/* Tasdiqlash */}
                          <button
                            onClick={() => handleApproveRequest(req.id)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
                          >
                            <Check className="w-4 h-4" />
                            <span>Tasdiqlash</span>
                          </button>
                        </>
                      )}

                      {isApproved && (
                        <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold text-xs border border-emerald-200/80 dark:border-emerald-500/30">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Tasdiqlangan</span>
                        </div>
                      )}

                      {isRejected && (
                        <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold text-xs border border-rose-200/80 dark:border-rose-500/30">
                          <X className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          <span>Rad etilgan</span>
                        </div>
                      )}

                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 5. SABABLI DAVOMAT BO'LIMI (EXCUSED ABSENCES & SPRAVKALAR) */}
      {/* ======================================================== */}
      {activeSubTab === 'sababli' && (
        <div className="space-y-6">
          
          {/* 1. BENTO STATISTIKA KARTALARI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Jami sababli hujjatlar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Jami Sababli Hujjatlar</span>
                <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                  <FileCheck2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white mt-2 font-mono">
                {sababliStats.total} <span className="text-sm font-bold text-slate-400">ta</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                100% qonuniy asoslangan hujjatlar
              </p>
            </div>

            {/* Tibbiy Spravkalar (Kasallik varaqalari) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-rose-200/80 dark:border-rose-500/25 shadow-xs bg-rose-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-700 dark:text-rose-400">Tibbiy Spravka (095/h)</span>
                <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
                  <HeartPulse className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-rose-600 dark:text-rose-400 mt-2 font-mono">
                {sababliStats.medicalCount} <span className="text-sm font-bold text-rose-500">ta</span>
              </div>
              <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-semibold flex items-center gap-1">
                <span>✓</span> Sog'liqni saqlash muassasalaridan
              </p>
            </div>

            {/* Xizmat Safarlari (Komandirovka buyruqlari) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-sky-200/80 dark:border-sky-500/25 shadow-xs bg-sky-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-700 dark:text-sky-400">Xizmat Safari Buyruqlari</span>
                <span className="p-2 rounded-xl bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-500/30">
                  <Briefcase className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-sky-600 dark:text-sky-400 mt-2 font-mono">
                {sababliStats.missionCount} <span className="text-sm font-bold text-sky-500">ta</span>
              </div>
              <p className="text-[11px] text-sky-600 dark:text-sky-400 mt-1 font-medium">
                Rahbariyat rasmiy farmoyishlari
              </p>
            </div>

            {/* Kafolatlangan To'lovlar */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-emerald-200/80 dark:border-emerald-500/25 shadow-xs bg-emerald-500/[0.01]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Kafolatlangan To'lov</span>
                <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                  <ShieldCheck className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-mono">
                {sababliStats.paidCount} <span className="text-sm font-bold text-emerald-500">ta</span>
              </div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                <span>✓</span> O'zR MK bo'yicha oylik saqlanadi
              </p>
            </div>

          </div>

          {/* 2. BOSHQARUV PANELI: KATEGORIYA TABLARI, QIDIRUV VA YANGI HUJJAT TUGMASI */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#0c101c] border border-slate-200/90 dark:border-white/[0.08] shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            
            {/* Kategoriya filtri tablari (Segmented control) */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] overflow-x-auto no-scrollbar shrink-0">
              {[
                { id: 'all', label: 'Barchasi', count: sababliStats.total, dot: null },
                { id: 'tibbiy', label: 'Tibbiy Spravka', count: sababliStats.medicalCount, dot: 'bg-rose-500' },
                { id: 'safari', label: 'Xizmat Safari', count: sababliStats.missionCount, dot: 'bg-sky-500' },
                { id: 'oilaviy', label: 'Oilaviy', count: sababliStats.familyCount, dot: 'bg-amber-500' }
              ].map(cat => {
                const isActive = sababliCategoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSababliCategoryFilter(cat.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer shrink-0 select-none ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-white/[0.1]'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    {cat.dot && (
                      <span className={`w-2 h-2 rounded-full ${cat.dot}`} />
                    )}
                    <span className="tracking-tight">{cat.label}</span>
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full leading-none transition-colors ${
                      isActive
                        ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                        : 'bg-slate-200/80 dark:bg-white/[0.08] text-slate-600 dark:text-slate-400'
                    }`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Qidiruv, To'lov filtri va + Yangi Hujjat Qo'shish */}
            <div className="flex flex-wrap items-center gap-2.5">
              
              {/* Qidiruv qutisi */}
              <div className="relative flex-1 sm:w-64 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Xodim, hujjat № yoki poliklinika..."
                  value={searchSababli}
                  onChange={(e) => setSearchSababli(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 font-medium outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#101524] focus:ring-2 focus:ring-indigo-500/15 transition-all shadow-2xs"
                />
                {searchSababli && (
                  <button
                    onClick={() => setSearchSababli('')}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* To'lov turi filtri */}
              <div className="relative">
                <select
                  value={sababliPayFilter}
                  onChange={(e) => setSababliPayFilter(e.target.value)}
                  className="appearance-none pl-8.5 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#101524] focus:ring-2 focus:ring-indigo-500/15 cursor-pointer transition-all shadow-2xs"
                >
                  <option value="all">Barcha to'lovlar</option>
                  <option value="paid">Pullik (Oylik saqlanadi)</option>
                  <option value="unpaid">O'z hisobidan (Saqlanmaydi)</option>
                </select>
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* + Yangi Hujjat Qo'shish */}
              <button
                onClick={() => setIsAddSababliModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-indigo-600/30 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Yangi Hujjat Kiritish</span>
              </button>

            </div>

          </div>

          {/* 3. SABABLI QOLDIRISHLAR RO'YXATI */}
          <div className="grid grid-cols-1 gap-3.5">
            {filteredSababli.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#101524] border border-slate-200 dark:border-white/[0.08] text-slate-400">
                <FileCheck2 className="w-10 h-10 mx-auto mb-3 opacity-40 text-slate-400" />
                <h4 className="font-bold text-sm text-slate-600 dark:text-slate-300">Hech qanday sababli hujjat topilmadi</h4>
                <p className="text-xs text-slate-400 mt-1">Qidiruv yoki filtrlash shartlarini o'zgartiring</p>
              </div>
            ) : (
              filteredSababli.map(item => {
                const isMedical = item.reasonCategory.toLowerCase().includes('tibbiy') || item.reasonCategory.toLowerCase().includes('kasallik');
                const isMission = item.reasonCategory.toLowerCase().includes('safari') || item.reasonCategory.toLowerCase().includes('komandirovka');
                const isPaid = item.payStatus === 'paid';

                return (
                  <div 
                    key={item.id}
                    className="p-5 rounded-3xl bg-white dark:bg-[#101524] border border-slate-200/90 dark:border-white/[0.08] shadow-xs hover:border-indigo-300 dark:hover:border-indigo-500/30 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    {/* Chap tomon: Xodim, Spravka/Buyruq ma'lumotlari */}
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <img 
                        src={item.avatar} 
                        alt="" 
                        onError={(e) => { e.target.src = "https://api.ecoshr.uz/static/uploads/faces/1.jpg"; }}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-100 dark:ring-white/10 shrink-0 mt-0.5 shadow-2xs"
                      />
                      <div className="min-w-0 flex-1">
                        
                        {/* 1-qator: Xodim ismi, Hujjat ID, Kategoriya */}
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-[14.5px] text-slate-900 dark:text-white tracking-tight">
                            {item.employeeName}
                          </h4>
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100/90 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-white/[0.08]">
                            #{item.id}
                          </span>
                          
                          {/* Kategoriya nishoni */}
                          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg flex items-center gap-1.5 ${
                            isMedical 
                              ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-500/30" 
                              : isMission 
                              ? "bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-500/30" 
                              : "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/30"
                          }`}>
                            {isMedical && <HeartPulse className="w-3.5 h-3.5" />}
                            {isMission && <Briefcase className="w-3.5 h-3.5" />}
                            {!isMedical && !isMission && <Users className="w-3.5 h-3.5" />}
                            <span>{item.reasonCategory}</span>
                          </span>

                          {/* To'lov kafolati nishoni */}
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                            isPaid 
                              ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-500/25" 
                              : "bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-white/[0.06]"
                          }`}>
                            {isPaid ? "✓ Oylik to'liq saqlanadi" : "Oylik saqlanmaydi"}
                          </span>
                        </div>

                        {/* Lavozim va Bo'lim */}
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                          {item.role} • <span className="font-semibold text-slate-700 dark:text-slate-300">{item.department}</span>
                        </p>

                        {/* Hujjat asoslari va izohi */}
                        <div className="mt-2.5 text-xs text-slate-700 dark:text-slate-300 bg-slate-50/90 dark:bg-white/[0.02] p-3 rounded-2xl border border-slate-200/70 dark:border-white/[0.05] space-y-1 leading-relaxed">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                              <FileCheck2 className="w-3.5 h-3.5 text-indigo-600" />
                              Hujjat:
                            </span>
                            <span className="font-mono text-slate-800 dark:text-slate-200 font-medium">{item.documentNumber}</span>
                            <span className="text-slate-300 dark:text-slate-700">•</span>
                            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.2 rounded-md">
                              {item.legalArticle}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 italic text-[11.5px] pt-0.5">
                            "{item.notes}"
                          </p>
                        </div>

                        {/* Meta badge lar: Sana oralig'i, davomiylik */}
                        <div className="flex flex-wrap items-center gap-2.5 mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1.5 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.04] px-2.5 py-1 rounded-xl border border-slate-200/60 dark:border-white/[0.06]">
                            <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            {item.dates}
                          </span>

                          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-200/50 dark:border-emerald-500/20">
                            {item.durationText}
                          </span>

                          <span>•</span>
                          <span className="text-slate-400 font-medium">Asos turi: {item.documentType}</span>
                        </div>

                      </div>
                    </div>

                    {/* O'ng tomon: Ko'rish blanki va Holat */}
                    <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                      
                      {/* Rasmiy Blank / Spravkani ko'rish */}
                      <button
                        onClick={() => setSelectedSababliForView(item)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                        title="Rasmiy tibbiy spravka yoki buyruq blankini ko'rish"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Hujjat Blanki</span>
                      </button>

                      <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold text-xs border border-emerald-200/80 dark:border-emerald-500/30">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Rasmiylashtirilgan</span>
                      </div>

                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: YANGI ARIZA YARATISH                            */}
      {/* ======================================================== */}
      {isAddRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-lg bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <FileText className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Yangi Ariza Topshirish</h3>
                  <p className="text-xs text-slate-400">Mehnat ta'tili, ruxsat yoki komandirovka</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddRequestModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="p-5 space-y-4">
              
              {/* Xodimni tanlash */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Xodimni tanlang *
                </label>
                <select
                  required
                  value={newRequestForm.employeeId}
                  onChange={(e) => setNewRequestForm(prev => ({ ...prev, employeeId: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="">— Xodimni tanlang —</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role} • {emp.department})
                    </option>
                  ))}
                </select>
              </div>

              {/* Ariza turi va To'lov holati */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Ariza turi *
                  </label>
                  <select
                    value={newRequestForm.type}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Mehnat ta'tili (Yillik)">Mehnat ta'tili (Yillik)</option>
                    <option value="Mehnat ta'tili (Qisqa)">Mehnat ta'tili (Qisqa)</option>
                    <option value="O'z hisobidan ta'til">O'z hisobidan ta'til</option>
                    <option value="Kasallik varaqasi">Kasallik varaqasi</option>
                    <option value="Xizmat safari (Komandirovka)">Xizmat safari (Komandirovka)</option>
                    <option value="O'quv ta'tili">O'quv ta'tili</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    To'lov holati
                  </label>
                  <select
                    value={newRequestForm.payType}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, payType: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Pullik (Oylik saqlanadi)">Pullik (Oylik saqlanadi)</option>
                    <option value="Ish haqi saqlanmaydi">Ish haqi saqlanmaydi</option>
                    <option value="Davlat ijtimoiy sug'urtasi (100%)">Davlat sug'urtasi (100%)</option>
                    <option value="Sutkalik xarajatlar bilan">Sutkalik xarajatlar bilan</option>
                  </select>
                </div>
              </div>

              {/* Boshlanish va Tugash sanasi */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Boshlanish sanasi *
                  </label>
                  <input
                    type="date"
                    required
                    value={newRequestForm.startDate}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-mono cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Tugash sanasi *
                  </label>
                  <input
                    type="date"
                    required
                    value={newRequestForm.endDate}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-mono cursor-pointer"
                  />
                </div>
              </div>

              {/* O'rnini bosuvchi xodim */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Vazifasini vaqtincha bajaruvchi (O'rnini bosuvchi)
                </label>
                <input
                  type="text"
                  placeholder="F.I.O yoki hamkasb ismi"
                  value={newRequestForm.substituteEmployee}
                  onChange={(e) => setNewRequestForm(prev => ({ ...prev, substituteEmployee: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Sabab */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Ariza sababi / Asos *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Ta'til yoki ruxsat sababini batafsil bayon qiling..."
                  value={newRequestForm.reason}
                  onChange={(e) => setNewRequestForm(prev => ({ ...prev, reason: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              {/* Tugmalar */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsAddRequestModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  Arizani Yuborish
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: RASMIY ARIZA BLANKI (CHOP ETISH UCHUN)         */}
      {/* ======================================================== */}
      {selectedRequestForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-2xl bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Elektron Ariza Blanki (#{selectedRequestForView.id})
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
                  onClick={() => setSelectedRequestForView(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: A4 Uslubidagi Rasmiy Ariza */}
            <div className="p-8 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200 font-sans">
              
              {/* Yuqori rekvizitlar */}
              <div className="flex justify-end">
                <div className="text-right text-xs leading-relaxed max-w-xs text-slate-600 dark:text-slate-400 font-medium">
                  <p className="font-bold text-slate-900 dark:text-white">«ecosHR» MCHJ Bosh Direktoriga</p>
                  <p>{selectedRequestForView.department} bo'limi</p>
                  <p>{selectedRequestForView.role}</p>
                  <p className="font-bold text-slate-900 dark:text-white mt-1">{selectedRequestForView.employeeName}dan</p>
                </div>
              </div>

              {/* Sarlavha */}
              <div className="text-center py-4">
                <h2 className="text-xl font-black tracking-widest uppercase font-serif text-slate-900 dark:text-white">
                  A R I Z A
                </h2>
                <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                  Ro'yxatga olish raqami: {selectedRequestForView.id}
                </span>
              </div>

              {/* Asosiy Matn */}
              <div className="text-sm leading-relaxed text-justify indent-8 text-slate-800 dark:text-slate-200 bg-slate-50/50 dark:bg-white/[0.02] p-5 rounded-2xl border border-slate-200/60 dark:border-white/[0.06]">
                Menga O'zbekiston Respublikasi Mehnat Kodeksi talablariga asosan, <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedRequestForView.dates}</span> kunlari oralig'ida <span className="font-bold">{selectedRequestForView.type}</span> berishingizni so'rayman.
                <div className="mt-3 text-xs text-slate-600 dark:text-slate-400 indent-0">
                  <strong>Sabab:</strong> {selectedRequestForView.reason}
                </div>
                <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 indent-0">
                  <strong>Vazifani vaqtincha yuklash:</strong> Mazkur davrda xizmat majburiyatlarimni {selectedRequestForView.substituteEmployee || "o'rinbosar xodim"} bajarishiga e'tirozim yo'q.
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 indent-0">
                  <strong>To'lov sharti:</strong> {selectedRequestForView.payType}.
                </div>
              </div>

              {/* Imzolar qatori */}
              <div className="pt-6 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-xs">
                <div>
                  <p className="text-slate-500 font-medium">Ariza berilgan sana:</p>
                  <p className="font-bold font-mono text-slate-800 dark:text-slate-200">{selectedRequestForView.createdAt}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500 font-medium">Elektron imzo (ERI / E-imzo):</p>
                  <p className="font-bold text-emerald-600 flex items-center gap-1 justify-end mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>✓ Tasdiqlangan E-imzo</span>
                  </p>
                </div>
              </div>

              {/* Rahbariyat Rezolyutsiyasi */}
              <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-indigo-950 dark:text-indigo-200">Rahbariyat Qarori (Rezolyutsiya):</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    selectedRequestForView.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' :
                    selectedRequestForView.status === 'Rejected' ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300' :
                    'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                  }`}>
                    {selectedRequestForView.status === 'Approved' ? '✓ Tasdiqlandi' : selectedRequestForView.status === 'Rejected' ? '✕ Rad etildi' : '⏳ Kutilmoqda'}
                  </span>
                </div>
                <p className="text-indigo-800/80 dark:text-indigo-300/80">
                  {selectedRequestForView.status === 'Approved' ? "Ta'til berilsin, buyruq rasmiylashtirilsin va buxgalteriya hisob-kitob qilsin." :
                   selectedRequestForView.status === 'Rejected' ? `Rad etildi: ${selectedRequestForView.rejectReason || "Ishlab chiqarish zarurati sababli"}` :
                   "Kadrlar bo'limi tomonidan dastlabki tekshiruvdan o'tkazilmoqda."}
                </p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between shrink-0 bg-slate-50/50 dark:bg-white/[0.01]">
              <span className="text-[11px] text-slate-400">ecosHR Avtomatlashtirilgan Kadrlar Hujjat Tizimi</span>
              <button
                onClick={() => setSelectedRequestForView(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
              >
                Yopish
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: ARIZANI RAD ETISH                               */}
      {/* ======================================================== */}
      {selectedRequestForReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-md bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertCircle className="w-5 h-5" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Arizani Rad Etish</h3>
              </div>
              <button
                onClick={() => setSelectedRequestForReject(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.05] text-xs">
                <p className="font-bold text-slate-900 dark:text-white">{selectedRequestForReject.employeeName}</p>
                <p className="text-slate-500 mt-0.5">{selectedRequestForReject.type} ({selectedRequestForReject.dates})</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Rad etish sababini kiriting *
                </label>
                <textarea
                  rows={3}
                  placeholder="Masalan: Ushbu davrda muhim loyiha topshirilishi sababli boshqa muddatga ko'chirish tavsiya etiladi..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-rose-500 resize-none font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRequestForReject(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReject}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  Rad etishni tasdiqlash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: YANGI SABABLI QOLDIRISH KIRITISH                 */}
      {/* ======================================================== */}
      {isAddSababliModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-lg bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <HeartPulse className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Yangi Sababli Qoldirish Kiritish</h3>
                  <p className="text-xs text-slate-400">Tibbiy spravka (095/h), buyruq yoki tushuntirish</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSababliModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSababli} className="p-5 space-y-3.5">
              
              {/* Xodimni tanlash */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Xodimni tanlang *
                </label>
                <select
                  required
                  value={newSababliForm.employeeId}
                  onChange={(e) => setNewSababliForm(prev => ({ ...prev, employeeId: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="">— Xodimni tanlang —</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role} • {emp.department})
                    </option>
                  ))}
                </select>
              </div>

              {/* Sababli toifasi va To'lov */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Hujjat toifasi *
                  </label>
                  <select
                    value={newSababliForm.reasonCategory}
                    onChange={(e) => setNewSababliForm(prev => ({ ...prev, reasonCategory: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Tibbiy ma'lumotnoma (Spravka 095/h)">Tibbiy ma'lumotnoma (095/h)</option>
                    <option value="Kasallik varaqasi (Ambulator/Statsionar)">Kasallik varaqasi</option>
                    <option value="Xizmat safari (Komandirovka)">Xizmat safari (Komandirovka)</option>
                    <option value="Oilaviy sharoit (To'y/Motam)">Oilaviy sharoit (To'y/Motam)</option>
                    <option value="Donatorlik & Ijtimoiy burch">Donatorlik / Jamiyat ishi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    To'lov kafolati *
                  </label>
                  <select
                    value={newSababliForm.payStatus}
                    onChange={(e) => setNewSababliForm(prev => ({ ...prev, payStatus: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="paid">Pullik (Oylik to'liq saqlanadi)</option>
                    <option value="unpaid">O'z hisobidan (Oylik saqlanmaydi)</option>
                  </select>
                </div>
              </div>

              {/* Sanalar va Kunlar soni */}
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Boshlanish *
                  </label>
                  <input
                    type="date"
                    required
                    value={newSababliForm.startDate}
                    onChange={(e) => setNewSababliForm(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tugash *
                  </label>
                  <input
                    type="date"
                    required
                    value={newSababliForm.endDate}
                    onChange={(e) => setNewSababliForm(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Ish kuni
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={newSababliForm.durationDays}
                    onChange={(e) => setNewSababliForm(prev => ({ ...prev, durationDays: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* Asoslovchi hujjat rekvizitlari */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Hujjat № va Muassasa *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: № 095/h — 7-sonli Markaziy poliklinika"
                    value={newSababliForm.documentNumber}
                    onChange={(e) => setNewSababliForm(prev => ({ ...prev, documentNumber: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mehnat kodeksi moddasi
                  </label>
                  <select
                    value={newSababliForm.legalArticle}
                    onChange={(e) => setNewSababliForm(prev => ({ ...prev, legalArticle: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="MK 148-modda (Kasallik varaqasi)">MK 148-modda (Kasallik varaqasi)</option>
                    <option value="MK 144-modda (Xizmat safari kafolatlari)">MK 144-modda (Xizmat safari)</option>
                    <option value="MK 150-modda (O'z hisobidan ruxsat)">MK 150-modda (O'z hisobidan)</option>
                    <option value="MK 147-modda (Ijtimoiy ta'tillar)">MK 147-modda (Ijtimoiy ta'tillar)</option>
                  </select>
                </div>
              </div>

              {/* Izoh / Shifokor xulosasi */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Tashxis / Xizmat safari maqsadi / Izoh *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Hujjat bo'yicha tibbiy xulosa yoki farmoyish mohiyatini yozing..."
                  value={newSababliForm.notes}
                  onChange={(e) => setNewSababliForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 resize-none font-medium"
                />
              </div>

              {/* Tugmalar */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsAddSababliModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  Hujjatni Saqlash
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: RASMIY TIBBIY SPRAVKA / BUYRUQ BLANKI           */}
      {/* ======================================================== */}
      {selectedSababliForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-2xl bg-white dark:bg-[#101524] rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Elektron Sababli Hujjat Blanki (#{selectedSababliForView.id})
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
                  onClick={() => setSelectedSababliForView(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Rasmiy Spravka / Buyruq formati */}
            <div className="p-8 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200 font-sans">
              
              {/* Yuqori Davlat / Korxona Rekviziti */}
              <div className="border-b border-slate-200 dark:border-white/[0.08] pb-4 text-center">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {selectedSababliForView.reasonCategory.includes("Tibbiy") 
                    ? "O'ZBEKISTON RESPUBLIKASI SOG'LIQNI SAQLASH VAZIRLIGI" 
                    : "«ecosHR» MAS'ULIYATI CHEKLANGAN JAMIYATI"}
                </p>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                  {selectedSababliForView.documentNumber}
                </p>
                <h2 className="text-lg font-black tracking-wide uppercase font-serif text-slate-900 dark:text-white mt-2">
                  {selectedSababliForView.reasonCategory.includes("Tibbiy")
                    ? "MEHNATGA VAQTINCHA LAYOQATSIZLIK TO'G'RISIDA MA'LUMOTNOMA (SHAKL № 095/H)"
                    : "XIZMAT SAFARI VA SABABLI DAVOMAT BUYRUG'IDAN KO'CHIRMA"}
                </h2>
                <span className="text-[11px] font-mono text-slate-400 mt-0.5 block">
                  Elektron reestr kodi: {selectedSababliForView.id}
                </span>
              </div>

              {/* Xodim haqida ma'lumotlar jadvali */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-white/[0.02] p-4 rounded-2xl border border-slate-200/60 dark:border-white/[0.06]">
                <div>
                  <span className="text-slate-400 block font-medium">Xodimning F.I.O:</span>
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{selectedSababliForView.employeeName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Tabel raqami / FPID:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">#{selectedSababliForView.employeeId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Tarkibiy bo'linma:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedSababliForView.department}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Egali lavozimi:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedSababliForView.role}</span>
                </div>
              </div>

              {/* Asosiy tibbiy / xizmat xulosasi */}
              <div className="text-sm leading-relaxed text-justify space-y-3 bg-slate-50/50 dark:bg-white/[0.01] p-5 rounded-2xl border border-slate-200/60 dark:border-white/[0.06]">
                <p>
                  Ushbu ma'lumotnoma berildiki, xodim <strong>{selectedSababliForView.employeeName}</strong> haqiqatan ham 
                  {' '}<span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedSababliForView.dates}</span> kunlari oralig'ida 
                  ({selectedSababliForView.durationText}) uzrli sababga ko'ra ishdan ozod etilgan.
                </p>
                <div className="text-xs text-slate-700 dark:text-slate-300 pt-1">
                  <strong>Tashxis / Rasmiy asos:</strong> {selectedSababliForView.notes}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Qonuniy kafolat:</strong> O'zbekiston Respublikasi Mehnat Kodeksining <strong>{selectedSababliForView.legalArticle}</strong> talablari asosida.
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Ish haqi saqlanish tartibi:</strong> {selectedSababliForView.payStatus === 'paid' ? "O'rtacha ish haqi 100% miqdorida saqlanadi (Pullik)" : "Ish haqi saqlanmaydi (O'z hisobidan)"}.
                </div>
              </div>

              {/* E-imzo, Tasdiqlovchi Muhr va QR Code */}
              <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
                
                {/* Sol tomonda: Muhr tasviri */}
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-indigo-500/60 flex flex-col items-center justify-center text-center p-1 bg-indigo-50/30 dark:bg-indigo-500/10">
                    <ShieldCheck className="w-5 h-5 text-indigo-600" />
                    <span className="text-[7.5px] font-black text-indigo-700 dark:text-indigo-300 uppercase leading-tight mt-0.5">
                      TASDIQLANDI
                    </span>
                    <span className="text-[6.5px] text-indigo-500 font-mono">ECOSHR.UZ</span>
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">Kadrlar va Tibbiy Nazorat</p>
                    <p className="text-[11px] text-slate-400">Elektron reyestrga kiritildi</p>
                    <p className="text-[10px] font-mono text-emerald-600 font-semibold mt-0.5">✓ E-IMZO BILAN VERIFIKATSIYA QILINGAN</p>
                  </div>
                </div>

                {/* O'ng tomonda: QR Code */}
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08]">
                  <QrCode className="w-10 h-10 text-slate-700 dark:text-slate-300" />
                  <div className="text-[9px] text-slate-400 font-mono leading-tight">
                    <div>SCAN TO VERIFY</div>
                    <div className="text-slate-600 dark:text-slate-300 font-bold">doc.ecos.uz</div>
                    <div>#{selectedSababliForView.id}</div>
                  </div>
                </div>

              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between shrink-0 bg-slate-50/50 dark:bg-white/[0.01]">
              <span className="text-[11px] text-slate-400">ecosHR Ish vaqti va Sababli Davomat Hujjatlari Tizimi</span>
              <button
                onClick={() => setSelectedSababliForView(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
              >
                Yopish
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
