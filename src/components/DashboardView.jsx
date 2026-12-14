import React, { useState, useMemo, useEffect } from 'react';
import { HrApi } from '../services/api';
import { 
  Users, 
  ArrowUpRight, 
  Clock, 
  CalendarDays, 
  FileCheck, 
  TrendingUp, 
  Activity, 
  ChevronRight, 
  Sparkles,
  Briefcase,
  BadgePercent,
  Scan,
  ShieldAlert,
  Award,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserPlus,
  Wallet,
  PieChart,
  BarChart3,
  ShieldCheck,
  Target,
  Layers,
  ArrowDownRight
} from 'lucide-react';

export default function DashboardView({ onSelectEmployee, onOpenAddModal, setActiveTab, employees = [] }) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let active = true;
    HrApi.getDashboardSummary().then(data => {
      if (active && data) setSummary(data);
    });
    return () => { active = false; };
  }, [employees.length]);

  const totalEmployees = summary?.totalEmployees ?? employees.length;
  const activeCount = summary?.presentToday ?? 0;
  const onLeaveCount = summary?.onLeaveToday ?? 0;
  const lateCount = summary?.lateToday ?? 0;
  const attendanceRate = summary?.attendanceRate ?? 0;
  const pendingLeavesCount = summary?.pendingLeaves ?? 0;
  const deductedPenaltiesMln = summary ? Math.round((summary.deductedPenalties || 0) / 1000) : 0;
  const totalBudgetDisplay = summary
    ? `${(Number(summary.totalPayrollBudget || 0) / 1_000_000).toFixed(1)} mln`
    : `${(employees.reduce((s, e) => s + Number(e.rawSalary || 0), 0) / 1_000_000).toFixed(1)} mln`;
  const avgSalaryDisplay = summary
    ? `${(Number(summary.averageSalary || 0) / 1_000_000).toFixed(1)} mln UZS`
    : '0 mln UZS';

  // Hafta kunlari bo'yicha real davomat statistikasi
  const weeklyAttendance = summary?.weeklyAttendance || [
    { day: "Dush", fullDay: "Dushanba", rate: 0, count: 0, late: 0 },
    { day: "Sesh", fullDay: "Seshanba", rate: 0, count: 0, late: 0 },
    { day: "Chor", fullDay: "Chorshanba", rate: 0, count: 0, late: 0 },
    { day: "Pay", fullDay: "Payshanba", rate: 0, count: 0, late: 0 },
    { day: "Juma", fullDay: "Bugun", rate: 0, count: 0, late: 0, isToday: true }
  ];

  // Bo'limlar statistikasi (real bazadan)
  const departmentStats = useMemo(() => {
    if (summary?.departmentStats && summary.departmentStats.length > 0) {
      return summary.departmentStats;
    }
    if (!employees || employees.length === 0) return [];
    const counts = {};
    employees.forEach(e => {
      const d = e.department || "Umumiy";
      if (!counts[d]) counts[d] = { count: 0, salarySum: 0 };
      counts[d].count += 1;
      counts[d].salarySum += Number(e.rawSalary || 0);
    });
    const colors = ["bg-indigo-500", "bg-cyan-500", "bg-purple-500", "bg-amber-500", "bg-emerald-500", "bg-rose-500"];
    return Object.entries(counts).map(([name, info], idx) => ({
      name,
      count: info.count,
      percent: Math.round((info.count / employees.length) * 100),
      budget: `${(info.salarySum / 1_000_000).toFixed(1)} mln`,
      color: colors[idx % colors.length]
    }));
  }, [summary, employees]);

  // Umumiy tahliliy statistika ma'lumotlari (Xodimlar ro'yxatlari o'rniga agregatsiyalangan tahlil)
  const workTimeAnalytics = {
    planHours: "43,200",
    actualHours: "41,560",
    overtimeHours: "1,240",
    leaveHours: "1,640",
    completionRate: 98.4,
    segments: [
      { label: "Asosiy ish soatlari", hours: "38,680 soat", percent: 89.5, color: "bg-indigo-600" },
      { label: "Ortiqcha ish (Overtime)", hours: "1,240 soat", percent: 2.9, color: "bg-amber-500" },
      { label: "Rejali mehnat ta'tili", hours: "920 soat", percent: 2.1, color: "bg-cyan-500" },
      { label: "Kasallik va sababli", hours: "720 soat", percent: 1.7, color: "bg-emerald-500" },
      { label: "Dam olish / dam olish kunlari", hours: "1,640 soat", percent: 3.8, color: "bg-slate-300 dark:bg-white/20" }
    ]
  };

  const payrollStructure = {
    totalBudget: "4.75 mlrd",
    growth: "+4.2%",
    components: [
      { name: "Asosiy maoshlar (Oklad)", amount: "3.82 mlrd UZS", percent: 80.4, color: "bg-indigo-500" },
      { name: "KPI va mukofotlar", amount: "610 mln UZS", percent: 12.8, color: "bg-emerald-500" },
      { name: "Soliqlar & INPS (Ijtimoiy)", amount: "308 mln UZS", percent: 6.5, color: "bg-cyan-500" },
      { name: "Intizomiy ushlanmalar", amount: "-12.4 mln UZS", percent: 0.3, color: "bg-rose-500" }
    ],
    averageSalary: "18.5 mln UZS",
    medianSalary: "16.2 mln UZS"
  };

  const talentVelocity = {
    quarterHired: 24,
    quarterResigned: 3,
    retentionRate: 98.9,
    onboardingDays: 14,
    genderRatio: { men: 64, women: 36 },
    avgAge: 29.4
  };

  const kpiDepartmentIndex = [
    { name: "Axborot Texnologiyalari (IT)", score: 96.4, target: 90, status: "A'lo", color: "text-emerald-500", bar: "bg-emerald-500" },
    { name: "Moliya & Buxgalteriya", score: 98.0, target: 95, status: "Yetakchi", color: "text-indigo-500", bar: "bg-indigo-500" },
    { name: "HR & Ma'muriy Boshqaruv", score: 95.0, target: 90, status: "A'lo", color: "text-cyan-500", bar: "bg-cyan-500" },
    { name: "Savdo & Mijozlar Servisi", score: 92.5, target: 88, status: "Yaxshi", color: "text-amber-500", bar: "bg-amber-500" },
    { name: "Ishlab Chiqarish & Logistika", score: 91.2, target: 85, status: "Yaxshi", color: "text-purple-500", bar: "bg-purple-500" }
  ];

  const contractCompliance = {
    indefinite: 226,
    probation: 17,
    projectBased: 10,
    expiringSoon: 4,
    total: 257,
    complianceScore: 100
  };

  return (
    <div className="space-y-6">

      {/* 1. TOP HERO BANNER: KORPORATIV STATISTIK XULOSA */}
      <div className="p-7 rounded-3xl bg-gradient-to-br from-indigo-900/40 via-purple-950/30 to-slate-900/50 border border-indigo-500/20 backdrop-blur-xl relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-3 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Orient Tech Cloud • v3.2 Jonli Tizim</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
            Xush kelibsiz, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-indigo-200 to-cyan-300">HR Administrator!</span>
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed font-medium">
            Tizimda jami <strong className="text-white font-bold">{totalEmployees} nafar</strong> xodim ro'yxatdan o'tgan. 
            Bugungi davomat ko'rsatkichi <strong className="text-emerald-400 font-bold">{attendanceRate}%</strong>, joriy tashriflar real-vaqtda qayd etilmoqda.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 mt-5">
            <button
              onClick={() => setActiveTab('arizalar')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/30 cursor-pointer active:scale-95"
            >
              <span>Arizalarni ko'rib chiqish</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-mono">{pendingLeavesCount} ta faol</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/15 backdrop-blur-md transition-all cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Yangi xodim qo'shish</span>
            </button>

            <button
              onClick={() => setActiveTab('faceid')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/15 backdrop-blur-md transition-all cursor-pointer"
            >
              <Scan className="w-3.5 h-3.5 text-cyan-400" />
              <span>Face ID monitoring</span>
            </button>
          </div>
        </div>

        {/* Tezkor Ko'rsatkichlar Pillelari */}
        <div className="relative z-10 grid grid-cols-2 gap-3 shrink-0 lg:w-80">
          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
            <span className="text-[11px] text-slate-300 font-semibold block">Bugun Ishda</span>
            <div className="text-2xl font-black text-white mt-0.5">{activeCount}</div>
            <span className="text-[10px] text-emerald-300 font-bold inline-flex items-center gap-1 mt-0.5">
              ↑ {attendanceRate}% davomat
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
            <span className="text-[11px] text-slate-300 font-semibold block">Kechikkanlar</span>
            <div className="text-2xl font-black text-amber-300 mt-0.5">{lateCount}</div>
            <span className="text-[10px] text-amber-200 font-bold inline-flex items-center gap-1 mt-0.5">
              -{deductedPenaltiesMln} ming so'm shtraf
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
            <span className="text-[11px] text-slate-300 font-semibold block">Ta'tilda</span>
            <div className="text-2xl font-black text-cyan-300 mt-0.5">{onLeaveCount}</div>
            <span className="text-[10px] text-cyan-200 font-semibold block mt-0.5">
              Rejali ta'tillar
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
            <span className="text-[11px] text-slate-300 font-semibold block">Terminallar</span>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">1 ta</div>
            <span className="text-[10px] text-emerald-300 font-bold inline-flex items-center gap-1 mt-0.5">
              ● ISUP Onlayn (14ms)
            </span>
          </div>
        </div>
      </div>

      {/* 2. ASOSIY 4 TA KPI METRIKA KARTASI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Karta 1: Xodimlar */}
        <div 
          onClick={() => setActiveTab('xodimlar')}
          className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
              +12 yangi xodim
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{totalEmployees} nafar</h3>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">Jami Kadrlar Soni</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">226 doimiy, 17 sinov muddatida</p>
          </div>
        </div>

        {/* Karta 2: Oylik Maosh */}
        <div 
          onClick={() => setActiveTab('buxgalteriya')}
          className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-emerald-400 dark:hover:border-emerald-500/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <BadgePercent className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
              Oktabr, 2026
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{totalBudgetDisplay}</h3>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">Oylik Maosh Jamg'armasi</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">O'rtacha maosh: {avgSalaryDisplay}</p>
          </div>
        </div>

        {/* Karta 3: KPI & Bonus */}
        <div 
          onClick={() => setActiveTab('kpi')}
          className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-amber-400 dark:hover:border-amber-500/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
              A'lo samaradorlik
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">92.4%</h3>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">O'rtacha KPI Ko'rsatkichi</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">48 xodim mukofot bonusiga loyiq</p>
          </div>
        </div>

        {/* Karta 4: Jarimalar & Shtraflar */}
        <div 
          onClick={() => setActiveTab('jarimalar')}
          className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-rose-400 dark:hover:border-rose-500/40 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
              Avtomat ushlangan
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{deductedPenaltiesMln} ming</h3>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-0.5">Kechikish Jarimalari</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{lateCount} ta bugungi kechikish</p>
          </div>
        </div>

      </div>

      {/* 3. VIZUAL STATISTIKA: HAFTALIK DAVOMAT DINAMIKASI & BO'LIMLAR TAQSIMOTI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Chap: Haftalik Davomat Ustunli Grafik (Span 7) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Haftalik Davomat Dinamikasi (Dush — Juma)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Xodimlarning ishga kelish darajasi va kechikishlar statistikasi
                </p>
              </div>
              <button 
                onClick={() => setActiveTab('davomat')}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>To'liq hisobot</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Visual Bar Columns */}
            <div className="grid grid-cols-5 gap-3 pt-6 pb-2 items-end h-52">
              {weeklyAttendance.map((item, idx) => (
                <div key={idx} className="flex flex-col items-center justify-end h-full group">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1 group-hover:scale-110 transition-transform">
                    {item.rate}%
                  </span>
                  
                  {/* Dynamic Height Bar */}
                  <div className="w-full bg-slate-100 dark:bg-white/[0.04] rounded-2xl h-36 flex items-end p-1.5">
                    <div 
                      className={`w-full rounded-xl transition-all duration-500 ${
                        item.isToday 
                          ? 'bg-gradient-to-t from-indigo-600 to-cyan-400 shadow-md shadow-indigo-500/30' 
                          : 'bg-indigo-500/70 hover:bg-indigo-600'
                      }`}
                      style={{ height: `${item.rate}%` }}
                    ></div>
                  </div>

                  <span className={`text-xs mt-2 font-bold ${item.isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {item.day}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {item.count} kishi
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                <span>O'z vaqtida: <strong>95.4%</strong></span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span>Kechikish: <strong>4.6%</strong></span>
              </span>
            </div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Eng faol kun: <strong className="text-emerald-600 dark:text-emerald-400">Chorshanba (97%)</strong>
            </span>
          </div>
        </div>

        {/* O'ng: Bo'limlar Bo'yicha Taqsimot (Span 5) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Bo'limlar Taqsimoti
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Kadrlar va oylik byudjet taqsimoti
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/[0.06] px-2.5 py-1 rounded-xl">
                {totalEmployees} shtat
              </span>
            </div>

            <div className="space-y-3.5 mt-4">
              {departmentStats.map((dep, idx) => (
                <div key={idx} className="group">
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-slate-800 dark:text-slate-200 font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {dep.name}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                      {dep.count} nafar ({dep.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-white/[0.05] rounded-full overflow-hidden p-[1px]">
                    <div 
                      className={`h-full ${dep.color} rounded-full transition-all duration-500`}
                      style={{ width: `${dep.percent}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06]">
            <button
              onClick={() => setActiveTab('xodimlar')}
              className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] text-xs font-bold text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Kadrlar tarkibini boshqarish</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* 4. STATISTIK DIAGRAMMALAR VA RESURSLAR TAHLILI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Chap: Oylik Ish Vaqti va Resurslar Tahlili (Span 6) */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Oylik Ish Vaqti va Resurslar Taqsimoti
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Reja, haqiqiy sarflangan soatlar va yo'qotishlar balansi
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-1 rounded-xl border border-indigo-200 dark:border-indigo-500/25">
                Reja: {workTimeAnalytics.planHours} soat
              </span>
            </div>

            {/* Asosiy ko'rsatkich va progress */}
            <div className="mt-5">
              <div className="flex items-baseline justify-between mb-2">
                <div>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">
                    {workTimeAnalytics.completionRate}%
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ml-2 font-medium">
                    umumiy ish vaqti samaradorligi
                  </span>
                </div>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +1.4% o'sish
                </span>
              </div>

              {/* Segmentli stacked bar */}
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 dark:bg-white/[0.05] p-[1px] gap-0.5">
                <div style={{ width: '89.5%' }} className="h-full bg-indigo-600 rounded-l-full" title="Asosiy soatlar: 89.5%"></div>
                <div style={{ width: '2.9%' }} className="h-full bg-amber-500" title="Overtime: 2.9%"></div>
                <div style={{ width: '2.1%' }} className="h-full bg-cyan-500" title="Ta'tillar: 2.1%"></div>
                <div style={{ width: '1.7%' }} className="h-full bg-emerald-500" title="Kasallik: 1.7%"></div>
                <div style={{ width: '3.8%' }} className="h-full bg-slate-300 dark:bg-white/20 rounded-r-full" title="Boshqa: 3.8%"></div>
              </div>

              {/* Segmentlar izohi */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-4">
                {workTimeAnalytics.segments.map((seg, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04]">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`w-2 h-2 rounded-full ${seg.color}`}></span>
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">{seg.label}</span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">{seg.hours}</span>
                      <span className="text-[10px] font-semibold text-slate-400">{seg.percent}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 ta mini xulosa */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="text-center p-2 rounded-xl bg-slate-50 dark:bg-white/[0.02]">
                <span className="text-[10px] text-slate-400 block font-medium">Haqiqiy ishlangan</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono mt-0.5 block">{workTimeAnalytics.actualHours} soat</span>
              </div>
              <div className="text-center p-2 rounded-xl bg-amber-50/50 dark:bg-amber-500/5">
                <span className="text-[10px] text-amber-600 dark:text-amber-400 block font-medium">Overtime</span>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300 font-mono mt-0.5 block">+{workTimeAnalytics.overtimeHours} soat</span>
              </div>
              <div className="text-center p-2 rounded-xl bg-cyan-50/50 dark:bg-cyan-500/5">
                <span className="text-[10px] text-cyan-600 dark:text-cyan-400 block font-medium">Ta'til & Kasallik</span>
                <span className="text-xs font-bold text-cyan-700 dark:text-cyan-300 font-mono mt-0.5 block">{workTimeAnalytics.leaveHours} soat</span>
              </div>
              <div className="text-center p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-500/5">
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-medium">O'rtacha smena</span>
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 font-mono mt-0.5 block">8.2 soat/kun</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] mt-4">
            <button
              onClick={() => setActiveTab('davomat')}
              className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] text-xs font-bold text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>To'liq davomat va soatlar tahliliga o'tish</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* O'ng: Maosh Fondi & Moliyaviy Xarajatlar Tahlili (Span 6) */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Maosh Fondi & Xarajatlar Strukturasi
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Oylik kompensatsiyalar, KPI mukofotlari va soliq ajratmalari
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/25">
                {payrollStructure.totalBudget} so'm / oy
              </span>
            </div>

            {/* Asosiy byudjet ko'rsatkichi */}
            <div className="mt-5">
              <div className="flex items-baseline justify-between mb-2">
                <div>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">
                    4,750,000,000 UZS
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ml-2 font-medium">
                    tasdiqlangan oylik limit
                  </span>
                </div>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  Barqaror • 98.2% sarf
                </span>
              </div>

              {/* Segmentli rangli progress bar */}
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 dark:bg-white/[0.05] p-[1px] gap-0.5">
                <div style={{ width: '80.4%' }} className="h-full bg-indigo-500 rounded-l-full" title="Asosiy: 80.4%"></div>
                <div style={{ width: '12.8%' }} className="h-full bg-emerald-500" title="KPI: 12.8%"></div>
                <div style={{ width: '6.5%' }} className="h-full bg-cyan-500" title="Soliqlar: 6.5%"></div>
                <div style={{ width: '0.3%' }} className="h-full bg-rose-500 rounded-r-full" title="Jarima ushlanmalari: 0.3%"></div>
              </div>

              {/* Byudjet komponentlari ro'yxati */}
              <div className="space-y-2.5 mt-4">
                {payrollStructure.components.map((comp, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04]">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-md ${comp.color}`}></span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{comp.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">{comp.amount}</span>
                      <span className="text-[11px] font-bold text-slate-400 font-mono w-10 text-right">{comp.percent}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* O'rtacha ko'rsatkichlar */}
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="p-3 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/10">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">O'rtacha oylik maosh</span>
                <span className="text-sm font-black text-indigo-700 dark:text-indigo-300 font-mono mt-0.5 block">{payrollStructure.averageSalary}</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 block">↑ O'tgan chorakdan +6.8%</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04]">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Mediana maosh ko'rsatkichi</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-200 font-mono mt-0.5 block">{payrollStructure.medianSalary}</span>
                <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">Kompaniya bo'yicha tenglik: 0.84</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] mt-4">
            <button
              onClick={() => setActiveTab('buxgalteriya')}
              className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] text-xs font-bold text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Buxgalteriya va to'lov vedomostiga o'tish</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* 5. TAHLILIY HISOBOT BENTO KARTALARI (3 TA KARTA) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Karta 1: Kadrlar Oqimi & Demografiya */}
        <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">Kadrlar Oqimi & Demografiya</h4>
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-md">
                3-chorak
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <div className="p-3 rounded-2xl bg-emerald-50/50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 block font-semibold">Qabul qilinganlar</span>
                <span className="text-xl font-black text-emerald-700 dark:text-emerald-300 font-mono mt-0.5 block">+{talentVelocity.quarterHired}</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 block">↑ +8.5% o'sish</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04]">
                <span className="text-[10px] text-slate-500 block font-semibold">Ishdan bo'shaganlar</span>
                <span className="text-xl font-black text-slate-700 dark:text-slate-300 font-mono mt-0.5 block">{talentVelocity.quarterResigned} nafar</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 block">Qo'nimsizlik: 1.1%</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04]">
                <span className="text-[10px] text-slate-500 block font-semibold">Moslashuv (Onboarding)</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-200 mt-0.5 block">{talentVelocity.onboardingDays} kun</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Me'yor: 20 kun</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04]">
                <span className="text-[10px] text-slate-500 block font-semibold">O'rtacha yosh</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-200 mt-0.5 block">{talentVelocity.avgAge} yosh</span>
                <span className="text-[10px] text-indigo-500 font-semibold block mt-0.5">Yosh va faol jamoa</span>
              </div>
            </div>

            {/* Demografik nisbat */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="flex justify-between text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                <span>Erkaklar: {talentVelocity.genderRatio.men}%</span>
                <span>Ayollar: {talentVelocity.genderRatio.women}%</span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-100 dark:bg-white/[0.05]">
                <div style={{ width: `${talentVelocity.genderRatio.men}%` }} className="h-full bg-indigo-500"></div>
                <div style={{ width: `${talentVelocity.genderRatio.women}%` }} className="h-full bg-purple-400"></div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Kadrlar zaxirasi:</span>
            <strong className="text-indigo-600 dark:text-indigo-400 font-mono">38 ta rezyume saralangan</strong>
          </div>
        </div>

        {/* Karta 2: Bo'limlar KPI & Samaradorlik */}
        <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">Bo'limlar KPI Reytingi</h4>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-md">
                O'rtacha: 94.6%
              </span>
            </div>

            <div className="space-y-3 mt-4">
              {kpiDepartmentIndex.map((dep, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-800 dark:text-slate-200 truncate pr-2">{dep.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{dep.score}%</span>
                      <span className={`text-[10px] font-bold ${dep.color}`}>({dep.status})</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden bg-slate-100 dark:bg-white/[0.05]">
                    <div 
                      className={`h-full ${dep.bar} rounded-full transition-all duration-500`}
                      style={{ width: `${dep.score}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Yuqori bonus zonasi:</span>
            <strong className="text-emerald-600 dark:text-emerald-400 font-mono">48 nafar xodim (100%+)</strong>
          </div>
        </div>

        {/* Karta 3: Shartnomalar & Muvofiqlik Matritsasi */}
        <div className="p-6 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">Shartnomalar & Muvofiqlik</h4>
              </div>
              <span className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-500/15 px-2 py-0.5 rounded-md">
                100% Yuridik nazorat
              </span>
            </div>

            <div className="space-y-2 mt-4 text-xs">
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-500/20">
                <span className="font-semibold">Muddatsiz mehnat shartnomalari</span>
                <span className="font-mono font-bold">{contractCompliance.indefinite} ta (88%)</span>
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/20">
                <span className="font-semibold">Sinov muddatidagi xodimlar</span>
                <span className="font-mono font-bold">{contractCompliance.probation} ta (6.6%)</span>
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-cyan-50/60 dark:bg-cyan-500/10 text-cyan-800 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-500/20">
                <span className="font-semibold">Muddatli loyiha shartnomalari</span>
                <span className="font-mono font-bold">{contractCompliance.projectBased} ta (3.9%)</span>
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-500/20">
                <span className="font-semibold">10 kunda tugaydiganlar</span>
                <span className="font-mono font-bold">{contractCompliance.expiringSoon} ta (Ogohlantirilgan)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Kompaniya eNPS indeksi:</span>
            <strong className="text-cyan-600 dark:text-cyan-400 font-mono">+78 (A'lo daraja)</strong>
          </div>
        </div>

      </div>

    </div>
  );
}
