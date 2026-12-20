import React, { useState } from 'react';
import { 
  Wifi, 
  WifiOff, 
  DoorOpen, 
  DoorClosed, 
  Camera, 
  RefreshCw, 
  Edit2, 
  Trash2, 
  Globe, 
  HardDrive,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Play
} from 'lucide-react';

export default function TerminalList({ 
  terminals, 
  onEditTerminal, 
  onDeleteTerminal, 
  onOpenLiveCamera,
  onUnlockDoor,
  onRebootTerminal
}) {
  const [unlockingId, setUnlockingId] = useState(null);
  const [rebootingId, setRebootingId] = useState(null);

  const handleDoorUnlock = (id) => {
    setUnlockingId(id);
    if (onUnlockDoor) onUnlockDoor(id);
    setTimeout(() => {
      setUnlockingId(null);
    }, 4000);
  };

  const handleReboot = (id) => {
    if (window.confirm("Rostdan ham ushbu Face ID terminalini masofadan qayta yuklamoqchimisiz?")) {
      setRebootingId(id);
      if (onRebootTerminal) onRebootTerminal(id);
      setTimeout(() => {
        setRebootingId(null);
      }, 3000);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {terminals.map(term => {
        const isUnlocked = unlockingId === term.id;
        const isRebooting = rebootingId === term.id;

        return (
          <div 
            key={term.id} 
            className="p-5 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm hover:shadow-md transition-all flex flex-col justify-between group relative overflow-hidden"
          >
            {/* Top Indicator & Device Name */}
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    term.status === 'online'
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
                      : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
                  }`}>
                    {term.status === 'online' ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {term.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                      {term.connectionType === 'isup' ? (
                        <>
                          <Globe className="w-3 h-3 text-indigo-500" />
                          <span>ISUP 5.0 Cloud</span>
                        </>
                      ) : (
                        <>
                          <HardDrive className="w-3 h-3 text-slate-400" />
                          <span>Lokal ISAPI</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  term.status === 'online'
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
                    : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
                }`}>
                  {term.status === 'online' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>}
                  {term.status === 'online' ? 'Onlayn' : 'Oflayn'}
                </span>
              </div>

              {/* Hardware Specifications */}
              <div className="py-3.5 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                  <span>Brend & Model:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-200">{term.brand} {term.model}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                  <span>Tarmoq / IP:</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.04] px-1.5 py-0.5 rounded">
                    {term.ip || 'ISUP 5.0 Bulut'}
                  </span>
                </div>
                {term.serialNumber && (
                  <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                    <span>Seriya raqami:</span>
                    <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate max-w-[170px]" title={term.serialNumber}>
                      {term.serialNumber}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                  <span>Yo'nalish:</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {term.direction === 'AUTO' ? "Kirish & Chiqish (Avto)" : term.direction === 'ENTRANCE' ? "Faqat Kirish" : "Faqat Chiqish"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                  <span>Bugungi o'tishlar:</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{term.countToday || 0} marta</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-3.5 border-t border-slate-100 dark:border-white/[0.06] space-y-2.5">
              
              {/* Primary Interactive Controls (Door Unlock + Live Camera) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDoorUnlock(term.id)}
                  disabled={isUnlocked}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                    isUnlocked
                      ? 'bg-emerald-500 text-slate-950 font-black animate-pulse'
                      : 'bg-emerald-50 hover:bg-emerald-100/80 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25'
                  }`}
                  title="Eshik qulfini masofadan ochish"
                >
                  {isUnlocked ? <DoorOpen className="w-3.5 h-3.5" /> : <DoorClosed className="w-3.5 h-3.5" />}
                  <span>{isUnlocked ? "Ochildi (4s)" : "Eshikni Ochish"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenLiveCamera(term)}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100/80 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/25 transition-all cursor-pointer active:scale-95"
                  title="Jonli kamera videosini ko'rish"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Jonli Kamera</span>
                </button>
              </div>

              {/* Secondary Utility Controls */}
              <div className="flex items-center justify-between text-[11px] pt-1">
                <button
                  type="button"
                  onClick={() => handleReboot(term.id)}
                  disabled={isRebooting}
                  className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  title="Qurilmani qayta yuklash"
                >
                  <RefreshCw className={`w-3 h-3 ${isRebooting ? 'animate-spin text-amber-500' : ''}`} />
                  <span>{isRebooting ? "Yuklanmoqda..." : "Qayta yuklash"}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEditTerminal(term)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
                    title="Tahrirlash"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTerminal(term.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                    title="O'chirish"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

          </div>
        );
      })}
    </div>
  );
}
