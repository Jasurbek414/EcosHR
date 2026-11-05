import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Search, 
  Filter, 
  Download, 
  Radio, 
  Play, 
  Pause,
  User,
  Sparkles
} from 'lucide-react';

export default function LiveEventsFeed({ initialEvents = [] }) {
  const [events, setEvents] = useState(initialEvents);
  const [filterType, setFilterType] = useState('all'); // all, entry, exit, late
  const [filterTerminal, setFilterTerminal] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiveActive, setIsLiveActive] = useState(true);

  // Live real-time incoming events simulation when isLiveActive is true
  useEffect(() => {
    if (!isLiveActive) return;

    const interval = setInterval(() => {
      const sampleNames = [
        { name: "Alisher Qodirov", role: "CEO", id: "EMP-001", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" },
        { name: "Malika Rahimova", role: "HR Director", id: "EMP-002", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80" },
        { name: "Javohir Toshmatov", role: "CTO", id: "EMP-003", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" },
        { name: "Sardor Azimov", role: "Lead Frontend", id: "EMP-005", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80" },
        { name: "Zarina Usmonova", role: "CFO", id: "EMP-004", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80" },
        { name: "Otabek Ergashev", role: "Product Designer", id: "EMP-009", avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80" },
      ];

      const randomPerson = sampleNames[Math.floor(Math.random() * sampleNames.length)];
      const types = ['Kirish', 'Kirish', 'Chiqish'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      const terminals = ["Bosh Kirish (DS-K1T673DX)", "IT Hub Kirish (Turniket #2)", "Orqa Chiqish (Eshik #3)"];
      const chosenTerminal = terminals[Math.floor(Math.random() * terminals.length)];
      const score = (99.0 + Math.random() * 0.9).toFixed(1);

      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];

      const newLog = {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        employeeId: randomPerson.id,
        name: randomPerson.name,
        role: randomPerson.role,
        time: timeStr,
        type: chosenType,
        confidence: `${score}%`,
        terminal: chosenTerminal,
        avatar: randomPerson.avatar,
        status: chosenType.includes('Kechikish') ? 'late' : 'success'
      };

      setEvents(prev => [newLog, ...prev.slice(0, 49)]); // keep latest 50
    }, 6000);

    return () => clearInterval(interval);
  }, [isLiveActive]);

  const filteredEvents = events.filter(ev => {
    if (filterType === 'entry' && !ev.type.toLowerCase().includes('kirish')) return false;
    if (filterType === 'exit' && !ev.type.toLowerCase().includes('chiqish')) return false;
    if (filterType === 'late' && ev.status !== 'late') return false;
    if (filterTerminal !== 'all' && ev.terminal !== filterTerminal) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return ev.name.toLowerCase().includes(q) || ev.employeeId.toLowerCase().includes(q);
    }
    return true;
  });

  const handleExportCSV = () => {
    const headers = "ID,Xodim Kodi,Ism,Lavozim,Vaqt,Harakat,Aniqlik,Terminal\n";
    const rows = filteredEvents.map(e => 
      `"${e.id}","${e.employeeId}","${e.name}","${e.role}","${e.time}","${e.type}","${e.confidence}","${e.terminal}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `faceid_events_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
      
      {/* Top Filter and Controls Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-white/[0.06] flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-sm tracking-tight">
              Real-Vaqt Face ID Kirish-Chiqish Jurnali
            </h3>
            <button
              onClick={() => setIsLiveActive(!isLiveActive)}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                isLiveActive
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-500 border-slate-200 dark:border-white/10'
              }`}
              title="Jonli oqimni yoqish / to'xtatish"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isLiveActive ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}></span>
              <span>{isLiveActive ? "LIVE AKTIV" : "TO'XTATILGAN"}</span>
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hikvision va ZKTeco terminallaridan kelayotgan jonli o'tishlar oqimi
          </p>
        </div>

        {/* Search, Filter & Export */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Xodim yoki ID qidirish..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44 sm:w-52"
            />
          </div>

          {/* Type Filter */}
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Barcha harakatlar</option>
            <option value="entry">Faqat Kirish</option>
            <option value="exit">Faqat Chiqish</option>
            <option value="late">Kechikishlar</option>
          </select>

          {/* Export button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title="CSV yuklab olish"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Eksport</span>
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.06] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider text-[10px]">
            <tr>
              <th className="py-3.5 px-5">Xodim</th>
              <th className="py-3.5 px-4">Vaqt</th>
              <th className="py-3.5 px-4">Harakat Turi</th>
              <th className="py-3.5 px-4">Aniqlik (Score)</th>
              <th className="py-3.5 px-4">Terminal & Lokatsiya</th>
              <th className="py-3.5 px-5 text-right">Ruxsat Holati</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <img 
                        src={log.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"} 
                        alt={log.name} 
                        className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10 shrink-0" 
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{log.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {log.role} • <span className="font-mono text-slate-400">{log.employeeId}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {log.time}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      log.status === 'late'
                        ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/25'
                        : log.type.includes('Chiqish')
                          ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/25'
                          : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25'
                    }`}>
                      {log.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {log.confidence}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-medium">
                    {log.terminal}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tasdiqlandi
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                  Tanlangan parametrlar bo'yicha hodisalar topilmadi
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
