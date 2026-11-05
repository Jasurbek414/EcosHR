import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  BadgePercent, 
  Scan, 
  Settings,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Award,
  ShieldAlert,
  FileText,
  CalendarCheck,
  LogOut,
  Activity,
  FileSpreadsheet,
  AlertTriangle,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  onLogout,
  isCollapsed = false,
  onToggleCollapse
}) {
  const isDavomatGroup = ['davomat', 'tabel', 'kechikishlar', 'arizalar', 'sababli', 'davomat-arizalar', 'davomat-sababli'].includes(activeTab);
  const isBuxgalteriyaGroup = ['buxgalteriya', 'kpi', 'jarimalar', 'buxgalteriya-kpi', 'buxgalteriya-jarimalar'].includes(activeTab);

  // Faqat o'zi tanlanganda faol bo'ladi (ichki kichik menyular alohida mustaqil menyu)
  const isDavomatActive = activeTab === 'davomat' || activeTab === 'tabel' || activeTab === 'today_logs';
  const isBuxgalteriyaActive = activeTab === 'buxgalteriya';

  const [isDavomatOpen, setIsDavomatOpen] = useState(() => isDavomatGroup);
  const [isBuxgalteriyaOpen, setIsBuxgalteriyaOpen] = useState(() => isBuxgalteriyaGroup);

  useEffect(() => {
    if (isDavomatGroup) setIsDavomatOpen(true);
  }, [isDavomatGroup]);

  useEffect(() => {
    if (isBuxgalteriyaGroup) setIsBuxgalteriyaOpen(true);
  }, [isBuxgalteriyaGroup]);

  return (
    <aside className={`bg-white dark:bg-[#080B12] border-r border-slate-200 dark:border-white/[0.08] flex flex-col justify-between shrink-0 select-none relative z-30 transition-all duration-300 ease-in-out h-screen overflow-hidden ${
      isCollapsed ? 'w-20' : 'w-76 xl:w-80'
    }`}>
      
      {/* Brand Header */}
      <div className={`h-17 px-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center shrink-0 ${
        isCollapsed ? 'justify-center' : 'justify-between'
      }`}>
        <div className="flex items-center gap-3 min-w-0">
          <button 
            onClick={onToggleCollapse}
            className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 active:scale-95 transition-transform shadow-md shadow-indigo-600/25 bg-slate-900"
            title={isCollapsed ? "Menyuni ochish (Ctrl+B)" : "ecosHR"}
          >
            <img src="/logo_icon.svg" alt="EcosHR" className="w-9 h-9 object-cover" />
          </button>
          {!isCollapsed && (
            <div className="truncate flex flex-col">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-black text-slate-900 dark:text-white text-xl tracking-tight font-display">
                  Ecos<span className="text-indigo-600 dark:text-indigo-400">HR</span>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" title="Tizim onlayn"></span>
              </div>
              <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase mt-0.5">
                Smart Attendance & Payroll
              </span>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
              v3.2
            </span>
            {onToggleCollapse && (
              <button
                onClick={onToggleCollapse}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Menyuni yig'ish (Ctrl+B)"
              >
                <PanelLeftClose className="w-4.5 h-4.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Navigation Menus */}
      <nav className={`overflow-y-auto flex-1 custom-scrollbar ${
        isCollapsed ? 'p-2.5 space-y-3 flex flex-col items-center' : 'p-3.5 space-y-2'
      }`}>
        
        {/* 1. Dashboard */}
        {isCollapsed ? (
          <button
            onClick={() => setActiveTab('dashboard')}
            title="Dashboard • Boshqaruv paneli"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-50/70 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.07]'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full group flex items-center justify-between p-2.5 rounded-2xl transition-all duration-150 cursor-pointer text-left border ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30 font-bold'
                : 'bg-slate-50/70 hover:bg-slate-100/90 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/[0.14] text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                activeTab === 'dashboard'
                  ? 'bg-white/20 text-white border-white/20'
                  : 'bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-white/[0.08] shadow-2xs'
              }`}>
                <LayoutDashboard className="w-4.5 h-4.5" />
              </div>
              <div className="truncate">
                <p className={`text-[13.5px] leading-tight font-bold tracking-tight ${activeTab === 'dashboard' ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                  Dashboard
                </p>
                <p className={`text-[11px] leading-tight mt-0.5 truncate ${activeTab === 'dashboard' ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                  Boshqaruv paneli
                </p>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-white' : 'text-slate-400'}`} />
          </button>
        )}

        {/* 2. Xodimlar */}
        {isCollapsed ? (
          <button
            onClick={() => setActiveTab('xodimlar')}
            title="Xodimlar (257 ta)"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer relative ${
              activeTab === 'xodimlar'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-50/70 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.07]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500" />
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('xodimlar')}
            className={`w-full group flex items-center justify-between p-2.5 rounded-2xl transition-all duration-150 cursor-pointer text-left border ${
              activeTab === 'xodimlar'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30 font-bold'
                : 'bg-slate-50/70 hover:bg-slate-100/90 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/[0.14] text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                activeTab === 'xodimlar'
                  ? 'bg-white/20 text-white border-white/20'
                  : 'bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-white/[0.08] shadow-2xs'
              }`}>
                <Users className="w-4.5 h-4.5" />
              </div>
              <div className="truncate">
                <p className={`text-[13.5px] leading-tight font-bold tracking-tight ${activeTab === 'xodimlar' ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                  Xodimlar
                </p>
                <p className={`text-[11px] leading-tight mt-0.5 truncate ${activeTab === 'xodimlar' ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                  Kadrlar hisobi
                </p>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
              activeTab === 'xodimlar' ? 'bg-white/20 text-white border-white/25' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.08]'
            }`}>
              257
            </span>
          </button>
        )}

        {/* 3. Davomat */}
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-1.5 w-full">
            <button
              onClick={() => setActiveTab('davomat')}
              title="Davomat • Excel Tabel & Ish vaqti"
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                isDavomatActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-50/70 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.07]'
              }`}
            >
              <Clock className="w-5 h-5" />
            </button>
            <div className="flex flex-col gap-1 w-full items-center">
              <button
                onClick={() => setActiveTab('arizalar')}
                title="Arizalar (3 ta)"
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeTab === 'arizalar' || activeTab === 'davomat-arizalar'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-white/[0.04] text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('sababli')}
                title="Sababli Davomat (5 ta)"
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeTab === 'sababli' || activeTab === 'davomat-sababli'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-white/[0.04] text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <CalendarCheck className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <button
              onClick={() => {
                setActiveTab('davomat');
                setIsDavomatOpen(true);
              }}
              className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition-all duration-150 cursor-pointer text-left border outline-none select-none ${
                isDavomatActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30 font-bold'
                  : 'bg-slate-50/70 hover:bg-slate-100/90 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/[0.14] text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  isDavomatActive
                    ? 'bg-white/20 text-white border-white/20'
                    : 'bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-white/[0.08] shadow-2xs'
                }`}>
                  <Clock className="w-4.5 h-4.5" />
                </div>
                <div className="truncate">
                  <p className={`text-[13.5px] leading-tight font-bold tracking-tight ${isDavomatActive ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                    Davomat
                  </p>
                  <p className={`text-[11px] leading-tight mt-0.5 truncate ${isDavomatActive ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                    Excel Tabel & Ish vaqti
                  </p>
                </div>
              </div>
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDavomatOpen(prev => !prev);
                }}
                className="p-1 shrink-0 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg cursor-pointer transition-colors"
                title="Kichik menyuni yopish/ochish"
              >
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isDavomatOpen ? 'rotate-180' : 'rotate-0'} ${isDavomatActive ? 'text-white' : 'text-slate-400'}`} />
              </div>
            </button>

            {/* Davomat Kichik Menulari */}
            {isDavomatOpen && (
              <div className="ml-4 pl-3 border-l-2 border-indigo-200 dark:border-indigo-500/30 space-y-1 py-1">
                <button
                  onClick={() => setActiveTab('arizalar')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border outline-none select-none ${
                    activeTab === 'arizalar' || activeTab === 'davomat-arizalar'
                      ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-xs'
                      : 'bg-white/70 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Arizalar</span>
                  </div>
                  <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded-md ${
                    activeTab === 'arizalar' || activeTab === 'davomat-arizalar'
                      ? 'bg-white/20 text-white'
                      : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                  }`}>
                    3 ta
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('sababli')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border outline-none select-none ${
                    activeTab === 'sababli' || activeTab === 'davomat-sababli'
                      ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-xs'
                      : 'bg-white/70 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>Sababli</span>
                  </div>
                  <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded-md ${
                    activeTab === 'sababli' || activeTab === 'davomat-sababli'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    5 ta
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. Buxgalteriya */}
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-1.5 w-full">
            <button
              onClick={() => setActiveTab('buxgalteriya')}
              title="Buxgalteriya • Oylik Maosh Vedomosti"
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                isBuxgalteriyaActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-50/70 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.07]'
              }`}
            >
              <BadgePercent className="w-5 h-5" />
            </button>
            <div className="flex flex-col gap-1 w-full items-center">
              <button
                onClick={() => setActiveTab('kpi')}
                title="KPI Bonus"
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeTab === 'kpi' || activeTab === 'buxgalteriya-kpi'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-white/[0.04] text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10'
                }`}
              >
                <Award className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('jarimalar')}
                title="Jarimalar (4 ta)"
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeTab === 'jarimalar' || activeTab === 'buxgalteriya-jarimalar'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-white/[0.04] text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <button
              onClick={() => {
                setActiveTab('buxgalteriya');
                setIsBuxgalteriyaOpen(true);
              }}
              className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition-all duration-150 cursor-pointer text-left border outline-none select-none ${
                isBuxgalteriyaActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30 font-bold'
                  : 'bg-slate-50/70 hover:bg-slate-100/90 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/[0.14] text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  isBuxgalteriyaActive
                    ? 'bg-white/20 text-white border-white/20'
                    : 'bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-white/[0.08] shadow-2xs'
                }`}>
                  <BadgePercent className="w-4.5 h-4.5" />
                </div>
                <div className="truncate">
                  <p className={`text-[13.5px] leading-tight font-bold tracking-tight ${isBuxgalteriyaActive ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                    Buxgalteriya
                  </p>
                  <p className={`text-[11px] leading-tight mt-0.5 truncate ${isBuxgalteriyaActive ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                    Hisob-kitob va maosh
                  </p>
                </div>
              </div>
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsBuxgalteriyaOpen(prev => !prev);
                }}
                className="p-1 shrink-0 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg cursor-pointer transition-colors"
                title="Kichik menyuni yopish/ochish"
              >
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isBuxgalteriyaOpen ? 'rotate-180' : 'rotate-0'} ${isBuxgalteriyaActive ? 'text-white' : 'text-slate-400'}`} />
              </div>
            </button>

            {/* Buxgalteriya Kichik Menulari */}
            {isBuxgalteriyaOpen && (
              <div className="ml-4 pl-3 border-l-2 border-indigo-200 dark:border-indigo-500/30 space-y-1 py-1">
                <button
                  onClick={() => setActiveTab('kpi')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border outline-none select-none ${
                    activeTab === 'kpi' || activeTab === 'buxgalteriya-kpi'
                      ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-xs'
                      : 'bg-white/70 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Award className={`w-3.5 h-3.5 ${activeTab === 'kpi' || activeTab === 'buxgalteriya-kpi' ? 'text-amber-300' : 'text-amber-500'}`} />
                    <span>KPI bonus</span>
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('jarimalar')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border outline-none select-none ${
                    activeTab === 'jarimalar' || activeTab === 'buxgalteriya-jarimalar'
                      ? 'bg-rose-600 text-white border-rose-600 font-bold shadow-xs'
                      : 'bg-white/70 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className={`w-3.5 h-3.5 ${activeTab === 'jarimalar' || activeTab === 'buxgalteriya-jarimalar' ? 'text-white' : 'text-rose-500'}`} />
                    <span>Jarimalar</span>
                  </div>
                  <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded-md ${
                    activeTab === 'jarimalar' || activeTab === 'buxgalteriya-jarimalar'
                      ? 'bg-white/20 text-white'
                      : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}>
                    4 ta
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 5. Face ID */}
        {isCollapsed ? (
          <button
            onClick={() => setActiveTab('faceid')}
            title="Face ID • Biometrik terminallar"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer relative ${
              activeTab === 'faceid'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-50/70 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.07]'
            }`}
          >
            <Scan className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500" />
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('faceid')}
            className={`w-full group flex items-center justify-between p-2.5 rounded-2xl transition-all duration-150 cursor-pointer text-left border ${
              activeTab === 'faceid'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30 font-bold'
                : 'bg-slate-50/70 hover:bg-slate-100/90 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/[0.14] text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                activeTab === 'faceid'
                  ? 'bg-white/20 text-white border-white/20'
                  : 'bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-white/[0.08] shadow-2xs'
              }`}>
                <Scan className="w-4.5 h-4.5" />
              </div>
              <div className="truncate">
                <p className={`text-[13.5px] leading-tight font-bold tracking-tight ${activeTab === 'faceid' ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                  Face ID
                </p>
                <p className={`text-[11px] leading-tight mt-0.5 truncate ${activeTab === 'faceid' ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                  Biometrik terminallar
                </p>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
              activeTab === 'faceid' ? 'bg-white/20 text-white border-white/25' : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
            }`}>
              Onlayn
            </span>
          </button>
        )}

        {/* 6. Sozlamalar */}
        {isCollapsed ? (
          <button
            onClick={() => setActiveTab('sozlamalar')}
            title="Sozlamalar • Tizim konfiguratsiyasi"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
              activeTab === 'sozlamalar'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-50/70 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.07]'
            }`}
          >
            <Settings className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('sozlamalar')}
            className={`w-full group flex items-center justify-between p-2.5 rounded-2xl transition-all duration-150 cursor-pointer text-left border ${
              activeTab === 'sozlamalar'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30 font-bold'
                : 'bg-slate-50/70 hover:bg-slate-100/90 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/[0.14] text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                activeTab === 'sozlamalar'
                  ? 'bg-white/20 text-white border-white/20'
                  : 'bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-white/[0.08] shadow-2xs'
              }`}>
                <Settings className="w-4.5 h-4.5" />
              </div>
              <div className="truncate">
                <p className={`text-[13.5px] leading-tight font-bold tracking-tight ${activeTab === 'sozlamalar' ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                  Sozlamalar
                </p>
                <p className={`text-[11px] leading-tight mt-0.5 truncate ${activeTab === 'sozlamalar' ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                  Tizim konfiguratsiyasi
                </p>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${activeTab === 'sozlamalar' ? 'text-white' : 'text-slate-400'}`} />
          </button>
        )}
      </nav>

      {/* User Profile (Pastki qism - Mukammal dizayn) */}
      <div className={`border-t border-slate-200/80 dark:border-white/[0.08] shrink-0 ${
        isCollapsed ? 'p-2.5 flex flex-col items-center gap-2' : 'p-3'
      }`}>
        {isCollapsed ? (
          <>
            <div 
              onClick={() => setActiveTab('sozlamalar')}
              className="relative cursor-pointer hover:scale-105 active:scale-95 transition-all group"
              title={`${currentUser?.fullName || "Malika Rahimova"} • ${currentUser?.role || "Bosh HR Menejer"} (Sozlamalar)`}
            >
              <img
                src={currentUser?.avatar || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"}
                alt=""
                className="w-10.5 h-10.5 rounded-xl object-cover ring-2 ring-indigo-500/25 group-hover:ring-indigo-500/60 transition-all shadow-xs"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white dark:border-[#080B12]"></span>
              </span>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 active:scale-95 transition-all cursor-pointer"
                title="Tizimdan chiqish"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </>
        ) : (
          <div className="relative flex items-center justify-between p-2.5 rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100/70 dark:from-white/[0.04] dark:to-white/[0.015] border border-slate-200/90 dark:border-white/[0.08] hover:border-indigo-400/50 dark:hover:border-indigo-500/40 transition-all duration-200 shadow-xs hover:shadow-sm group">
            
            {/* Profil bosilganda sozlamalar sahifasiga o'tadi */}
            <div 
              className="flex items-center gap-3 min-w-0 cursor-pointer flex-1 mr-1.5" 
              onClick={() => setActiveTab('sozlamalar')}
              title="Profil va hisob sozlamalarini ochish"
            >
              <div className="relative shrink-0">
                <img
                  src={currentUser?.avatar || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"}
                  alt={currentUser?.fullName || "Foydalanuvchi"}
                  className="w-10.5 h-10.5 rounded-xl object-cover ring-2 ring-indigo-500/25 group-hover:ring-indigo-500/50 transition-all shadow-2xs"
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white dark:border-[#080B12]"></span>
                </span>
              </div>
              
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-[13px] font-extrabold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {currentUser?.fullName || "Malika Rahimova"}
                  </h4>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                    {currentUser?.role || "Bosh HR Menejer"}
                  </p>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/25 shrink-0 uppercase tracking-wider">
                    Admin
                  </span>
                </div>
              </div>
            </div>

            {/* Chiqish tugmasi */}
            {onLogout && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onLogout();
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 active:scale-90 transition-all cursor-pointer shrink-0 border border-transparent hover:border-rose-200 dark:hover:border-rose-500/30"
                title="Tizimdan xavfsiz chiqish"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
