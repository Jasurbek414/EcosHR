import React, { useState, useMemo } from 'react';
import {
  Users,
  Building2,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';

export default function OrgChartView({ employees = [], onSelectEmployee }) {
  const [zoomLevel, setZoomLevel] = useState(1);

  const { ceo, deptGroups } = useMemo(() => {
    if (!employees || employees.length === 0) {
      return { ceo: null, deptGroups: [] };
    }
    const root =
      employees.find(e =>
        String(e.role || '').toLowerCase().includes('direktor') ||
        String(e.role || '').toLowerCase().includes('ceo') ||
        String(e.id) === '1'
      ) || employees[0];

    const others = employees.filter(e => String(e.id) !== String(root.id));
    const map = {};
    others.forEach(emp => {
      const dept = emp.department || 'Umumiy';
      if (!map[dept]) map[dept] = [];
      map[dept].push(emp);
    });

    const groups = Object.entries(map).map(([department, members]) => ({
      department,
      head: members[0],
      members: members.slice(1)
    }));

    return { ceo: root, deptGroups: groups };
  }, [employees]);

  const handleZoom = (delta) => {
    setZoomLevel(prev => Math.min(Math.max(0.7, prev + delta), 1.25));
  };

  const renderCard = (emp, isRoot = false, reportsCount = 0) => {
    if (!emp) return null;
    return (
      <div
        onClick={() => onSelectEmployee && onSelectEmployee(emp)}
        className={`rounded-3xl p-4 text-center cursor-pointer group relative overflow-hidden transition-all duration-200 ${
          isRoot
            ? 'border-2 border-indigo-500 bg-white dark:bg-indigo-950/20 shadow-md w-72'
            : 'border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.03] hover:border-indigo-400 dark:hover:border-indigo-500/40 shadow-xs hover:shadow-md w-64'
        }`}
      >
        <div className="relative inline-block mx-auto mb-2.5">
          <img
            src={emp.avatar}
            alt={emp.name}
            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-200 dark:ring-white/10 group-hover:ring-indigo-500 transition-all shadow-xs"
          />
          <span className="absolute -bottom-1 -right-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-slate-900 text-white border border-slate-700">
            {emp.id}
          </span>
        </div>

        <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {emp.name}
        </h4>
        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
          {emp.role}
        </p>

        <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] text-[10px] font-semibold text-slate-700 dark:text-slate-300">
          <Building2 className="w-3 h-3 text-indigo-500" />
          <span>{emp.department}</span>
        </div>

        {reportsCount > 0 && (
          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-white/[0.04] flex items-center justify-center gap-1.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
            <Users className="w-3 h-3" />
            <span>{reportsCount} nafar xodim</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">Kompaniya Tashkiliy Ierarxiyasi</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Bo'limlar va boshqaruv pog'onalarining real tuzilmasi</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-white/[0.04] p-1 rounded-2xl border border-slate-200 dark:border-white/[0.08]">
            <button
              onClick={() => handleZoom(-0.1)}
              className="p-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Kichraytirish"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => handleZoom(0.1)}
              className="p-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Kattalashtirish"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="p-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer border-l border-slate-200 dark:border-white/[0.08] ml-1"
              title="Tiklash"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl p-8 overflow-x-auto min-h-[420px] flex justify-center bg-white/70 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] relative">
        {!ceo ? (
          <div className="text-center text-slate-400 text-xs self-center">
            Tashkiliy tuzilma uchun hali xodimlar mavjud emas.
          </div>
        ) : (
          <div
            className="transition-transform duration-200 origin-top flex flex-col items-center"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            <div className="flex flex-col items-center">
              {renderCard(ceo, true, employees.length - 1)}
              {deptGroups.length > 0 && <div className="w-0.5 h-10 bg-indigo-400"></div>}
            </div>

            {deptGroups.length > 0 && (
              <div className="relative">
                <div className="h-0.5 bg-indigo-300 dark:bg-indigo-500/40 w-full max-w-4xl mx-auto absolute top-0 left-0 right-0"></div>
                <div className="flex flex-wrap justify-center gap-8 pt-6">
                  {deptGroups.map((grp) => (
                    <div key={grp.department} className="flex flex-col items-center">
                      <div className="w-0.5 h-6 bg-indigo-400 -mt-6 mb-0"></div>
                      {renderCard(grp.head, false, grp.members.length)}

                      {grp.members.length > 0 && (
                        <>
                          <div className="w-0.5 h-8 bg-indigo-300 dark:bg-indigo-500/30"></div>
                          <div className="flex flex-col gap-3">
                            {grp.members.slice(0, 5).map(sub => (
                              <div key={sub.id}>
                                {renderCard(sub)}
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
