import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import {
  CheckCircle2,
  Search,
  Download
} from 'lucide-react';
import { API_BASE } from '../../services/api';
import { AuthService } from '../../services/auth';

export default function LiveEventsFeed({ initialEvents = [] }) {
  const [events, setEvents] = useState(initialEvents);
  const [filterType, setFilterType] = useState('all'); // all, entry, exit, late
  const [filterTerminal] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiveActive, setIsLiveActive] = useState(true);
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);

  // Haqiqiy Flask-SocketIO orqali real-vaqt Face ID hodisalarini tinglash
  useEffect(() => {
    if (!isLiveActive) {
      setSocketConnected(false);
      return;
    }

    const currentDomain = (AuthService.getDomain() || '').toLowerCase();
    const token = AuthService.getToken();

    const socket = io(API_BASE, {
      auth: { token },
      query: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5
    });

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));

    const handleIncomingLog = (log) => {
      if (!log) return;
      if (log.domain && currentDomain && String(log.domain).toLowerCase() !== currentDomain) {
        return;
      }
      const empNo = String(log.employee_no || log.employeeNo || '');
      const eventTime = log.event_time ? String(log.event_time).replace('T', ' ').slice(11, 19) : new Date().toTimeString().slice(0, 8);
      const photoPath = log.image_path || log.photo || '';
      const avatar = photoPath
        ? (photoPath.startsWith('http') ? photoPath : `${API_BASE}${photoPath.startsWith('/') ? '' : '/'}${photoPath}`)
        : `${API_BASE}/static/uploads/faces/${currentDomain || 'orient-tech'}_${empNo}.jpg`;

      const mapped = {
        id: `LOG-${log.id || Date.now()}`,
        employeeId: empNo,
        name: log.name || `Xodim #${empNo}`,
        role: 'Xodim',
        time: eventTime,
        type: String(log.event_type || '').toLowerCase().includes('exit') ? 'Chiqish' : (log.event_type || 'Kirish (ISUP 5.0)'),
        confidence: log.similarity ? `${log.similarity}%` : '99.0%',
        terminal: 'Face ID Terminal (ISUP 5.0)',
        avatar,
        status: 'success'
      };

      setEvents(prev => {
        if (prev.some(e => e.id === mapped.id)) return prev;
        return [mapped, ...prev.slice(0, 49)];
      });
    };

    socket.on('new_access_log', handleIncomingLog);
    socket.on('new_event', handleIncomingLog);

    return () => {
      socket.off('new_access_log', handleIncomingLog);
      socket.off('new_event', handleIncomingLog);
      socket.disconnect();
    };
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
              <span className={`w-1.5 h-1.5 rounded-full ${isLiveActive ? (socketConnected ? 'bg-emerald-500 animate-ping' : 'bg-amber-400') : 'bg-slate-400'}`}></span>
              <span>{isLiveActive ? (socketConnected ? "LIVE • WebSocket" : "LIVE KUTILMOQDA") : "TO'XTATILGAN"}</span>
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
