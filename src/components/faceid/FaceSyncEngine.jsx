import React, { useState } from 'react';
import { 
  Scan, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Search, 
  Filter, 
  Sparkles, 
  ShieldCheck, 
  Check, 
  UserCheck, 
  UserX,
  Send
} from 'lucide-react';

export default function FaceSyncEngine({ employees, onOpenUploadModal, onSyncSingleEmployee, onSyncAllEmployees }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [faceStatusFilter, setFaceStatusFilter] = useState('all'); // all, enrolled, missing
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncingId, setSyncingId] = useState(null);

  // Departments list for filter
  const departments = ['all', ...Array.from(new Set(employees.map(e => e.department)))];

  const filteredEmployees = employees.filter(emp => {
    if (departmentFilter !== 'all' && emp.department !== departmentFilter) return false;
    const hasFace = !!emp.avatar;
    if (faceStatusFilter === 'enrolled' && !hasFace) return false;
    if (faceStatusFilter === 'missing' && hasFace) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return emp.name.toLowerCase().includes(q) || emp.id.toLowerCase().includes(q);
    }
    return true;
  });

  const handleSyncSingle = (emp) => {
    setSyncingId(emp.id);
    if (onSyncSingleEmployee) {
      onSyncSingleEmployee(emp);
    }
    setTimeout(() => {
      setSyncingId(null);
    }, 1200);
  };

  const handleSyncAll = () => {
    setIsSyncingAll(true);
    setSyncProgress(0);

    let current = 0;
    const interval = setInterval(() => {
      current += 15;
      if (current >= 100) {
        setSyncProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          setIsSyncingAll(false);
          setSyncProgress(0);
          if (onSyncAllEmployees) onSyncAllEmployees();
        }, 800);
      } else {
        setSyncProgress(current);
      }
    }, 200);
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
      
      {/* Header and Bulk Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
        <div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight">
            Xodimlar va Biometrik Yuzlar Sinxronizatsiyasi
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Xodimlarning yuz fotosuratlarini Hikvision va ZKTeco terminallariga yozish va yangilash
          </p>
        </div>

        <button
          onClick={handleSyncAll}
          disabled={isSyncingAll}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer self-start md:self-auto active:scale-95"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAll ? 'animate-spin' : ''}`} />
          <span>{isSyncingAll ? `Sinxronlanmoqda (${syncProgress}%)...` : "Barcha Xodimlarni Terminallarga Yuklash"}</span>
        </button>
      </div>

      {/* Progress Bar during Bulk Sync */}
      {isSyncingAll && (
        <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-900 dark:text-indigo-300">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Neyrotarmoq modellari terminallarga yuklanmoqda...</span>
            </span>
            <span className="font-mono">{syncProgress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div 
              className="h-full bg-indigo-600 rounded-full transition-all duration-200" 
              style={{ width: `${syncProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Xodim ismi yoki ID..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48 sm:w-56"
            />
          </div>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={e => setDepartmentFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            {departments.map(d => (
              <option key={d} value={d}>
                {d === 'all' ? "Barcha bo'limlar" : d}
              </option>
            ))}
          </select>

          {/* Face Status Filter */}
          <select
            value={faceStatusFilter}
            onChange={e => setFaceStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Barcha yuz holatlari</option>
            <option value="enrolled">Yuzi bor (Enrolled)</option>
            <option value="missing">Yuzi yo'q (Yuklanmagan)</option>
          </select>
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Ko'rsatilmoqda: <strong>{filteredEmployees.length} nafar xodim</strong>
        </span>
      </div>

      {/* Employees Face Table */}
      <div className="overflow-x-auto border border-slate-100 dark:border-white/[0.06] rounded-2xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.06] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider text-[10px]">
            <tr>
              <th className="py-3 px-4">Xodim</th>
              <th className="py-3 px-3">Biometrik ID</th>
              <th className="py-3 px-3">Bo'lim</th>
              <th className="py-3 px-3">Yuz Holati</th>
              <th className="py-3 px-3">Terminalda Ro'yxatdan O'tganmi</th>
              <th className="py-3 px-4 text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            {filteredEmployees.map((emp) => {
              const hasFace = !!emp.avatar;
              const isSyncing = syncingId === emp.id;

              return (
                <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={emp.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"}
                          alt={emp.name}
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                        />
                        {hasFace ? (
                          <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center">
                            <Check className="w-2 h-2 text-white stroke-[3]" />
                          </div>
                        ) : (
                          <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900"></div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{emp.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{emp.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {emp.id}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 font-medium">
                    {emp.department}
                  </td>
                  <td className="py-2.5 px-3">
                    {hasFace ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>Yuz Mavjud (HD)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25">
                        <AlertCircle className="w-3 h-3 text-rose-600" />
                        <span>Rasm Yo'q</span>
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    {hasFace ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Sinxronlangan</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Kutilmoqda</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onOpenUploadModal(emp)}
                        className="p-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                        title="Yuz rasmini yuklash yoki yangilash"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Rasm</span>
                      </button>

                      {hasFace && (
                        <button
                          onClick={() => handleSyncSingle(emp)}
                          disabled={isSyncing}
                          className="p-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                          title="Faqat ushbu xodimni terminalga push qilish"
                        >
                          <Send className={`w-3.5 h-3.5 ${isSyncing ? 'animate-pulse' : ''}`} />
                          <span className="hidden sm:inline">{isSyncing ? "Yuborilmoqda..." : "Push"}</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
