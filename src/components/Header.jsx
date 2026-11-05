import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  Bell, 
  Plus, 
  Calendar,
  CheckCircle2, 
  Clock, 
  FileWarning, 
  Sun, 
  Moon,
  Check,
  X,
  Trash2,
  ExternalLink,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Filter,
  PanelLeft,
  PanelLeftOpen
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import notificationService from '../services/notificationService';

const getNotificationIcon = (iconType) => {
  switch (iconType) {
    case 'clock': return Clock;
    case 'warning': return FileWarning;
    case 'check': return CheckCircle2;
    case 'alert': return ShieldAlert;
    case 'sparkles': return Sparkles;
    default: return CheckCircle2;
  }
};

export default function Header({ 
  onOpenAddModal, 
  onOpenSearchModal,
  activeTabTitle,
  setActiveTab,
  onSelectEmployee,
  isSidebarCollapsed,
  onToggleSidebar
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifCategory, setNotifCategory] = useState('all'); // 'all' | 'unread' | 'kadrlar' | 'davomat' | 'moliya'
  const [soundEnabled, setSoundEnabled] = useState(() => notificationService.isSoundEnabled());
  const [desktopPerm, setDesktopPerm] = useState(() => notificationService.getDesktopPermission());
  const { theme, toggleTheme } = useTheme();
  const dropdownRef = useRef(null);

  // Markaziy servisdan real-time bildirishnomalar holatini olish
  const [notifications, setNotifications] = useState(() => notificationService.getAll());

  useEffect(() => {
    const unsub = notificationService.subscribe((list) => {
      setNotifications(list);
    });
    return unsub;
  }, []);

  const playChime = () => {
    notificationService.playChime();
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    notificationService.setSoundEnabled(next);
    if (next) notificationService.playChime();
  };

  const requestDesktopNotifications = async () => {
    const res = await notificationService.requestDesktopPermission();
    setDesktopPerm(res);
    if (res === 'granted') {
      notificationService.notify({
        title: "Brauzer bildirishnomalari faollashtirildi!",
        desc: "Muhim arizalar, kadrlar va moliya xabarlari to'g'ridan-to'g'ri ekranda aks etadi.",
        category: "kadrlar",
        iconType: "check"
      });
    }
  };

  // Click outside to close notifications dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Filtered notifications list
  const filteredNotifications = notifications.filter(n => {
    if (notifCategory === 'unread') return !n.isRead;
    if (notifCategory === 'kadrlar') return n.category === 'kadrlar';
    if (notifCategory === 'davomat') return n.category === 'davomat';
    if (notifCategory === 'moliya') return n.category === 'moliya';
    return true;
  });

  const markAllAsRead = () => {
    notificationService.markAllAsRead();
  };

  const clearAllNotifications = () => {
    notificationService.clearAll();
  };

  const toggleReadStatus = (id) => {
    const target = notifications.find(n => n.id === id);
    if (target?.isRead) {
      const updated = notifications.map(n => n.id === id ? { ...n, isRead: false } : n);
      notificationService.save(updated);
    } else {
      notificationService.markAsRead(id);
    }
  };

  const dismissNotification = (id) => {
    notificationService.dismiss(id);
  };

  const handleApproval = (id, status) => {
    notificationService.handleApprovalAction(id, status);
  };

  const handleNavigate = (targetTab) => {
    if (setActiveTab && targetTab) {
      setActiveTab(targetTab);
      setShowNotifications(false);
    }
  };

  // Real-time formatted date in clean Uzbek (bir qatorda, 2 qatorga tushib ketmaydigan formatda)
  const todayFormatted = useMemo(() => {
    const now = new Date();
    const months = [
      "yanvar", "fevral", "mart", "aprel", "may", "iyun",
      "iyul", "avgust", "sentyabr", "oktyabr", "noyabr", "dekabr"
    ];
    return `${now.getDate()}-${months[now.getMonth()]}, ${now.getFullYear()}`;
  }, []);

  return (
    <header className="h-18 bg-white/95 dark:bg-[#0a0e1a]/95 backdrop-blur-xl border-b border-slate-200 dark:border-white/[0.08] px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-40 transition-colors duration-200 gap-3">
      {/* Title & Dynamic Breadcrumb & Sidebar Toggle */}
      <div className="flex items-center gap-2.5 shrink-0 min-w-fit">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-2 -ml-1 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-white/[0.08]"
            title={isSidebarCollapsed ? "Yon menyuni ochish (Ctrl+B)" : "Yon menyuni yig'ish (Ctrl+B)"}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <PanelLeft className="w-5 h-5" />
            )}
          </button>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              {activeTabTitle}
            </h2>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
          </div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            ecosHR Boshqaruv Tizimi • Real-vaqt monitoringi
          </p>
        </div>
      </div>

      {/* Middle Spotlight Search */}
      <div className="flex-1 max-w-xs md:max-w-sm lg:max-w-md mx-2 lg:mx-4 hidden md:block min-w-0">
        <button
          onClick={onOpenSearchModal}
          className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs bg-slate-100/90 dark:bg-white/[0.04] hover:bg-slate-200/80 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.08] rounded-2xl cursor-pointer transition-all shadow-xs group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Search className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform shrink-0" />
            <span className="text-slate-600 dark:text-slate-300 font-medium truncate">Xodim, buyruq, shartnoma izlash...</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-[10px] text-slate-600 dark:text-slate-400 bg-white dark:bg-white/[0.08] border border-slate-200 dark:border-white/[0.1] px-1.5 py-0.5 rounded-lg shadow-2xs font-semibold shrink-0 ml-2">
            <span>Ctrl</span>
            <span>K</span>
          </div>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        
        {/* Day / Night Mode Toggle Switch */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] transition-all cursor-pointer border border-slate-200 dark:border-white/[0.1] shadow-xs active:scale-95 whitespace-nowrap shrink-0"
          title={theme === 'dark' ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish"}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 animate-spin-slow shrink-0" />
              <span className="text-xs font-bold text-slate-200 hidden sm:inline">Kunduzgi</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="text-xs font-bold text-slate-700 hidden sm:inline">Tungi</span>
            </>
          )}
        </button>

        {/* Live Date Pill (Yil va oy bitta qatorda) */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-xs text-slate-700 dark:text-slate-300 font-semibold shadow-xs whitespace-nowrap shrink-0">
          <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="whitespace-nowrap font-medium">{todayFormatted}</span>
        </div>

        {/* Notification Bell with Full Interactive Dropdown */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button 
            onClick={() => {
              setShowNotifications(prev => !prev);
              if (!showNotifications) playChime();
            }}
            className={`p-2.5 rounded-2xl transition-all cursor-pointer relative shadow-xs ${
              showNotifications
                ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-500/40'
                : 'bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300'
            }`}
            title="Bildirishnomalar markazi"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white dark:ring-[#090D16] shadow-sm animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Interactive Notifications Popover */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-88 sm:w-[420px] bg-white dark:bg-[#0e1424] rounded-3xl p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-3 duration-200 border border-slate-200/90 dark:border-white/10 overflow-hidden flex flex-col max-h-[85vh]">
              
              {/* Header */}
              <div className="pb-3 border-b border-slate-100 dark:border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm tracking-tight">
                    Bildirishnomalar
                  </span>
                  {unreadCount > 0 ? (
                    <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-500/30">
                      {unreadCount} ta o'qilmagan
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/30">
                      Hammasi o'qilgan
                    </span>
                  )}
                </div>

                {/* Top Action Icons */}
                <div className="flex items-center gap-1.5">
                  {desktopPerm !== 'granted' && desktopPerm !== 'unsupported' && (
                    <button
                      type="button"
                      onClick={requestDesktopNotifications}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 transition-colors cursor-pointer"
                      title="Brauzer ish stoli bildirishnomalarini faollashtirish"
                    >
                      Push Yoqish
                    </button>
                  )}
                  <button
                    onClick={toggleSound}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    title={soundEnabled ? "Bildirishnoma ovozini o'chirish" : "Ovozni yoqish"}
                  >
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="w-3.5 h-3.5" />}
                  </button>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline px-2 py-1 rounded-lg cursor-pointer"
                      title="Barchasini o'qilgan deb belgilash"
                    >
                      Barchasini o'qish
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="py-2.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none border-b border-slate-100 dark:border-white/[0.06]">
                {[
                  { id: 'all', label: 'Barchasi', count: notifications.length },
                  { id: 'unread', label: 'O\'qilmagan', count: unreadCount },
                  { id: 'kadrlar', label: 'Kadrlar' },
                  { id: 'davomat', label: 'Davomat' },
                  { id: 'moliya', label: 'Moliya' },
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setNotifCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                      notifCategory === cat.id
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {cat.label} {cat.count !== undefined && <span className="opacity-75">({cat.count})</span>}
                  </button>
                ))}
              </div>

              {/* Notifications List */}
              <div className="divide-y divide-slate-100 dark:divide-white/[0.04] overflow-y-auto flex-1 my-1">
                {filteredNotifications.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 dark:text-slate-500">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <p className="text-xs font-semibold">Bildirishnomalar mavjud emas</p>
                    <p className="text-[10px] mt-0.5">Barcha jarayonlar me'yorda ishlamoqda</p>
                  </div>
                ) : (
                  filteredNotifications.map((item) => {
                    const Icon = item.icon || getNotificationIcon(item.iconType);
                    return (
                      <div 
                        key={item.id} 
                        className={`p-3 rounded-2xl transition-all my-1 border ${
                          !item.isRead 
                            ? 'bg-indigo-50/40 dark:bg-indigo-500/[0.07] border-indigo-100 dark:border-indigo-500/20' 
                            : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-white/[0.02]'
                        }`}
                      >
                        <div className="flex gap-3">
                          {/* Category Icon */}
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border mt-0.5 ${item.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>

                          {/* Content Body */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                {item.title}
                              </h4>
                              <div className="flex items-center gap-1 shrink-0">
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {item.time}
                                </span>
                                <button
                                  onClick={() => dismissNotification(item.id)}
                                  className="p-1 rounded-md text-slate-300 hover:text-rose-500 transition-colors"
                                  title="O'chirish"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                              {item.desc}
                            </p>

                            {/* Action Buttons inside notification */}
                            <div className="mt-2.5 pt-2 border-t border-slate-200/50 dark:border-white/[0.04] flex items-center justify-between">
                              {item.actionType === 'approval' ? (
                                <div className="flex items-center gap-2">
                                  {item.approvalStatus === 'approved' ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                                      <Check className="w-3.5 h-3.5" /> Tasdiqlandi
                                    </span>
                                  ) : item.approvalStatus === 'rejected' ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 rounded-lg">
                                      <X className="w-3.5 h-3.5" /> Rad etildi
                                    </span>
                                  ) : (
                                    <>
                                      <button
                                        onClick={() => handleApproval(item.id, 'approved')}
                                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-2xs transition-all cursor-pointer"
                                      >
                                        <Check className="w-3 h-3" />
                                        Tasdiqlash
                                      </button>
                                      <button
                                        onClick={() => handleApproval(item.id, 'rejected')}
                                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold transition-all cursor-pointer"
                                      >
                                        <X className="w-3 h-3" />
                                        Rad etish
                                      </button>
                                    </>
                                  )}
                                </div>
                              ) : item.actionType === 'link' ? (
                                <button
                                  onClick={() => handleNavigate(item.targetTab)}
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                                >
                                  <span>{item.actionLabel || "Bo'limga o'tish"}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              ) : null}

                              {/* Toggle read status icon */}
                              <button
                                onClick={() => toggleReadStatus(item.id)}
                                className="text-[10px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors ml-auto"
                              >
                                {item.isRead ? "O'qilmagan qilish" : "O'qildi"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-between text-xs">
                <button
                  onClick={clearAllNotifications}
                  disabled={notifications.length === 0}
                  className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-rose-600 transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Barchasini tozalash</span>
                </button>
                <button
                  onClick={() => {
                    handleNavigate('davomat');
                  }}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Arizalar & Davomat jurnali →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Add Employee CTA */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md shadow-indigo-600/30 active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Yangi xodim</span>
        </button>
      </div>
    </header>
  );
}
