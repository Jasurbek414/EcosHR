import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Download, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  Users, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  FileSpreadsheet, 
  Printer, 
  Building2, 
  DollarSign, 
  Check,
  ChevronDown,
  Percent,
  Sparkles
} from 'lucide-react';

export default function ReportsView({ employees = [] }) {
  const [selectedPeriod, setSelectedPeriod] = useState('2026-10');
  const [selectedDept, setSelectedDept] = useState('all');
  const [activeReportTab, setActiveReportTab] = useState('davomat');
  const [isExporting, setIsExporting] = useState(false);

  const totalEmployeesCount = employees.length > 0 ? employees.length : 257;

  // Bo'limlar ro'yxati
  const departments = useMemo(() => {
    const depts = new Set(['Barcha bo\'limlar']);
    employees.forEach(emp => {
      if (emp.department) depts.add(emp.department);
    });
    if (depts.size <= 1) {
      return [
        { id: 'all', name: 'Barcha bo\'limlar' },
        { id: 'it', name: 'IT & Dasturlash' },
        { id: 'sales', name: 'Sotuv & Savdo' },
        { id: 'bux', name: 'Buxgalteriya & Moliya' },
        { id: 'hr', name: 'Kadrlar bo\'limi' },
        { id: 'production', name: 'Ishlab chiqarish' }
      ];
    }
    return Array.from(depts).map((d, i) => ({
      id: i === 0 ? 'all' : `dept-${i}`,
      name: d
    }));
  }, [employees]);

  // Davomat haftalik statistikasi
  const weeklyAttendance = [
    { day: 'Dushanba', rate: 98, present: 252, late: 3, absent: 2 },
    { day: 'Seshanba', rate: 97, present: 250, late: 4, absent: 3 },
    { day: 'Chorshanba', rate: 96, present: 248, late: 6, absent: 3 },
    { day: 'Payshanba', rate: 99, present: 254, late: 2, absent: 1 },
    { day: 'Juma', rate: 95, present: 245, late: 7, absent: 5 },
    { day: 'Shanba', rate: 92, present: 190, late: 5, absent: 6 }
  ];

  // Bo'limlar kesimida statistika
  const departmentStats = [
    { name: 'IT & Dasturlash', count: 48, attendance: 98.2, kpi: 104, budget: '360,000,000' },
    { name: 'Sotuv & Mijozlar', count: 65, attendance: 95.8, kpi: 98, budget: '410,000,000' },
    { name: 'Buxgalteriya & Moliya', count: 18, attendance: 99.1, kpi: 101, budget: '145,000,000' },
    { name: 'Ishlab chiqarish & Sex', count: 94, attendance: 94.5, kpi: 96, budget: '420,000,000' },
    { name: 'Kadrlar & Ma\'muriyat', count: 32, attendance: 97.4, kpi: 100, budget: '150,000,000' }
  ];

  // Top namunali xodimlar
  const topPerformers = useMemo(() => {
    if (employees.length >= 4) {
      return employees.slice(0, 4).map((emp, idx) => ({
        name: emp.name || emp.full_name || 'Xodim',
        role: emp.role || emp.department || 'Mutaxassis',
        score: 100 - idx * 2,
        ontime: '100%',
        avatar: emp.avatar || emp.photo_url || null
      }));
    }
    return [
      { name: "Muhammadjon Boltabaev", role: "Bosh Ijrochi Direktor", score: 100, ontime: '100%', avatar: "https://api.ecoshr.uz/static/uploads/faces/1.jpg" },
      { name: "Dedaxojayev Shokirjon", role: "Bosh Mutaxassis", score: 98, ontime: '99%', avatar: "https://api.ecoshr.uz/static/uploads/faces/5115770233.jpg" },
      { name: "Jamshit Muzaffarov", role: "Muhandis", score: 97, ontime: '98%', avatar: "https://api.ecoshr.uz/static/uploads/faces/6346500818.jpg" },
      { name: "Alisher Rasulov", role: "Yetakchi dasturchi", score: 96, ontime: '98%', avatar: null }
    ];
  }, [employees]);

  // CSV eksport qilish funksiyasi
  const handleExportCSV = () => {
    setIsExporting(true);
    setTimeout(() => {
      try {
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Bo'lim,Xodimlar soni,Davomat foizi,KPI ijrosi,Oylik fondi (UZS)\n";
        departmentStats.forEach(d => {
          csvContent += `"${d.name}",${d.count},${d.attendance}%,${d.kpi}%,${d.budget}\n`;
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `hisobot_${selectedPeriod}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } finally {
        setIsExporting(false);
      }
    }, 600);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Hisobotlar va Analitika
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kompaniya xodimlari, davomat intizomi, oylik maoshlar va KPI ko'rsatkichlarining to'liq tahlili.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Period selector */}
          <div className="relative">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="appearance-none pl-9 pr-8 py-2.5 rounded-xl text-sm font-semibold bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              <option value="2026-10">Oktyabr 2026</option>
              <option value="2026-09">Sentyabr 2026</option>
              <option value="2026-08">Avgust 2026</option>
              <option value="2026-q3">3-Chorak 2026</option>
              <option value="2026-year">Yillik 2026</option>
            </select>
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Export Buttons */}
          <button
            onClick={handleExportCSV}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all cursor-pointer disabled:opacity-60"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{isExporting ? 'Yuklanmoqda...' : 'Excel (.csv)'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/[0.1] hover:bg-slate-200 dark:hover:bg-white/[0.1] transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Chop etish</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              O'rtacha Davomat
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">96.8%</span>
            <span className="flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="w-3.5 h-3.5" /> +1.4%
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">O'tgan oyga nisbatan yuqori</p>
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '96.8%' }}></div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Ishlagan Soatlar
            </span>
            <span className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">41,840</span>
            <span className="text-xs font-bold text-slate-400">soat</span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Reja: 40,500 soat (+3.3%)</p>
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-indigo-500 h-full rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Kechikishlar Soni
            </span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">27</span>
            <span className="flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <ArrowDownRight className="w-3.5 h-3.5" /> -12 ta
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Intizom 31% ga yaxshilandi</p>
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: '22%' }}></div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Oylik Ish Haqi Fondi
            </span>
            <span className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">1.48 mlrd</span>
            <span className="text-xs font-bold text-slate-400">so'm</span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Mukofot & KPI: 182 mln so'm</p>
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-purple-500 h-full rounded-full" style={{ width: '88%' }}></div>
          </div>
        </div>
      </div>

      {/* Report Categories Tabs */}
      <div className="flex border-b border-slate-200 dark:border-white/[0.08] gap-4">
        <button
          onClick={() => setActiveReportTab('davomat')}
          className={`pb-3 px-2 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeReportTab === 'davomat'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Davomat Dinamikasi</span>
        </button>
        <button
          onClick={() => setActiveReportTab('bolimlar')}
          className={`pb-3 px-2 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeReportTab === 'bolimlar'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Bo'limlar va KPI Ko'rsatkichlari</span>
        </button>
        <button
          onClick={() => setActiveReportTab('reyting')}
          className={`pb-3 px-2 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeReportTab === 'reyting'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Eng Faol va Namunali Xodimlar</span>
        </button>
      </div>

      {/* Dynamic Tab Contents */}
      {activeReportTab === 'davomat' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Haftalik davomat diagrammasi */}
          <div className="lg:col-span-2 bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Haftalik Davomat Grafigi (Kunlar kesimida)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Har bir kun uchun xodimlarning ishga o'z vaqtida kelish ulushi
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
                Jami: {totalEmployeesCount} xodim
              </span>
            </div>

            <div className="space-y-4">
              {weeklyAttendance.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-200 w-24">
                      {item.day}
                    </span>
                    <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
                      <span>Kelgan: <strong className="text-emerald-600 dark:text-emerald-400">{item.present}</strong></span>
                      <span>Kechikkan: <strong className="text-amber-500">{item.late}</strong></span>
                      <span>Kelmagan: <strong className="text-rose-500">{item.absent}</strong></span>
                      <span className="font-extrabold text-slate-900 dark:text-white w-12 text-right">{item.rate}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-white/[0.06] h-3 rounded-full overflow-hidden flex">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-500" 
                      style={{ width: `${item.rate}%` }}
                    ></div>
                    <div 
                      className="bg-amber-400 h-full" 
                      style={{ width: `${(item.late / totalEmployeesCount) * 100}%` }}
                    ></div>
                    <div 
                      className="bg-rose-400 h-full" 
                      style={{ width: `${(item.absent / totalEmployeesCount) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                <span>O'z vaqtida kelgan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                <span>Kechikib kelgan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400"></span>
                <span>Sababsiz kelmagan</span>
              </div>
            </div>
          </div>

          {/* Oylik tahliliy xulosa */}
          <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                HR Tizimi Tahlili
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Sun'iy intellekt va Face ID terminallaridan yig'ilgan umumiy ko'rsatkichlar.
              </p>

              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Eng namunali kun</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">Payshanba (99% davomat)</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Kechikishlar yuqori bo'lgan vaqt</p>
                  <p className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-1">09:05 - 09:20 oralig'ida</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Terminal orqali qaydlar</p>
                  <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-1">100% Face ID biometrik integratsiya</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Kompaniya ichki intizom talablariga to'liq mos</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bo'limlar kesimidagi hisobot */}
      {activeReportTab === 'bolimlar' && (
        <div className="bg-white dark:bg-[#0b0f19] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200/80 dark:border-white/[0.08]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Bo'limlar Kesimida Samaradorlik & Ish Haqi Xarajati
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Har bir departament bo'yicha xodimlar soni, o'rtacha davomat, KPI va oylik byudjet sarfi.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Bo'lim Nomi</th>
                  <th className="py-4 px-6 text-center">Xodimlar</th>
                  <th className="py-4 px-6 text-center">Davomat %</th>
                  <th className="py-4 px-6 text-center">KPI Ijrosi</th>
                  <th className="py-4 px-6 text-right">Oylik Fondi (so'm)</th>
                  <th className="py-4 px-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {departmentStats.map((dept, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                          {dept.name.charAt(0)}
                        </div>
                        <span>{dept.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center font-semibold text-slate-700 dark:text-slate-300">
                      {dept.count} nafar
                    </td>
                    <td className="py-4 px-6 text-center font-bold text-emerald-600 dark:text-emerald-400">
                      {dept.attendance}%
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        dept.kpi >= 100
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30'
                      }`}>
                        {dept.kpi}%
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-extrabold text-slate-900 dark:text-white">
                      {dept.budget}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" /> Normal
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Eng namunali xodimlar reytingi */}
      {activeReportTab === 'reyting' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {topPerformers.map((user, idx) => (
            <div 
              key={idx}
              className="bg-white dark:bg-[#0b0f19] p-5 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col items-center text-center relative overflow-hidden"
            >
              <div className="absolute top-3 left-3 w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center">
                #{idx + 1}
              </div>

              {user.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/20 shadow-md mt-2" 
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md mt-2">
                  {user.name.charAt(0)}
                </div>
              )}

              <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-3 line-clamp-1">
                {user.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                {user.role}
              </p>

              <div className="w-full grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06] text-center">
                <div className="bg-slate-50 dark:bg-white/[0.03] p-2 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">KPI Bali</span>
                  <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">{user.score}%</p>
                </div>
                <div className="bg-slate-50 dark:bg-white/[0.03] p-2 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">O'z vaqtida</span>
                  <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{user.ontime}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
