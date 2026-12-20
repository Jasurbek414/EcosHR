import React, { useState, useEffect } from 'react';
import {
  X,
  Camera,
  DoorOpen,
  DoorClosed,
  Radio,
  Wifi,
  WifiOff,
  Clock
} from 'lucide-react';

export default function LiveCameraModal({ isOpen, onClose, terminal, recentLogs = [], onUnlockDoor }) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockTimer, setUnlockTimer] = useState(0);

  useEffect(() => {
    let interval = null;
    if (unlockTimer > 0) {
      interval = setInterval(() => {
        setUnlockTimer(t => t - 1);
      }, 1000);
    } else if (unlockTimer === 0 && isUnlocked) {
      setIsUnlocked(false);
    }
    return () => clearInterval(interval);
  }, [unlockTimer, isUnlocked]);

  if (!isOpen || !terminal) return null;

  const isOnline = terminal.status === 'online';
  const latestFaces = Array.isArray(recentLogs) ? recentLogs.slice(0, 3) : [];
  const latestEvent = latestFaces[0] || null;

  const handleDoorUnlock = () => {
    setIsUnlocked(true);
    setUnlockTimer(5);
    if (onUnlockDoor) {
      onUnlockDoor(terminal.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-3xl rounded-3xl bg-[#090d16] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-white">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <Camera className={`w-5 h-5 ${isOnline ? 'text-emerald-400' : 'text-slate-400'}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-white text-base tracking-tight">
                  {terminal.name}
                </h3>
                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                  isOnline
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                }`}>
                  {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {isOnline ? 'ONLAYN • ISUP 5.0' : 'OFLAYN'}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {terminal.model} • SN: {terminal.serialNumber || 'Belgilanmagan'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Telemetry & Latest Capture Canvas */}
        <div className="relative bg-black flex-1 min-h-[320px] flex flex-col items-center justify-center p-6 overflow-hidden select-none">
          <div className="absolute inset-0 bg-radial from-slate-900 via-slate-950 to-black">
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          </div>

          {latestEvent ? (
            <div className="relative z-10 flex flex-col items-center text-center space-y-3">
              <div className="w-32 h-32 rounded-3xl overflow-hidden border-2 border-emerald-400/70 bg-slate-900 flex items-center justify-center shadow-2xl">
                {latestEvent.avatar ? (
                  <img src={latestEvent.avatar} alt={latestEvent.name} className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-10 h-10 text-slate-500" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">So'nggi qayd etilgan o'tish</span>
                <p className="text-lg font-extrabold text-white mt-0.5">{latestEvent.name}</p>
                <p className="text-xs text-slate-400 font-mono flex items-center justify-center gap-1.5 mt-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{latestEvent.time || latestEvent.date} • {latestEvent.type}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center text-center max-w-sm space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400">
                <Radio className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-white text-sm">Real-vaqt hodisalar kutilmoqda</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Terminal ISUP 5.0 (62.169.27.106:7670) yoki HTTP Webhook orqali o'tish yuborganda so'nggi surat va xodim ma'lumoti shu yerda ko'rinadi.
              </p>
            </div>
          )}

          {/* Top Camera Information HUD */}
          <div className="absolute top-4 left-4 z-20 flex flex-col gap-1 text-[11px] font-mono bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
            <span className={`${isOnline ? 'text-emerald-400' : 'text-amber-400'} font-bold`}>● {terminal.name}</span>
            <span className="text-slate-400">Protokol: {terminal.connectionType === 'lan' ? 'LAN ISAPI' : 'ISUP 5.0 (7670/7671)'}</span>
          </div>

          {isUnlocked && (
            <div className="absolute top-1/2 -translate-y-1/2 z-30 px-6 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-black text-sm flex items-center gap-2.5 shadow-2xl animate-bounce">
              <DoorOpen className="w-5 h-5" />
              <span>ESHIK OCHILDI! ({unlockTimer}s)</span>
            </div>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 overflow-x-auto max-w-full">
            <span className="text-xs font-bold text-slate-400 shrink-0">So'nggi o'tishlar:</span>
            {latestFaces.length === 0 ? (
              <span className="text-xs text-slate-500">Hali o'tishlar yo'q</span>
            ) : (
              latestFaces.map((f, idx) => (
                <div key={f.id || idx} className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs shrink-0">
                  <div>
                    <span className="font-bold text-slate-200 block text-[11px] leading-tight">{f.name}</span>
                    <span className="text-[10px] text-emerald-400 font-mono">{f.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            onClick={handleDoorUnlock}
            disabled={isUnlocked}
            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg active:scale-95 shrink-0 ${
              isUnlocked
                ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/20'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
            }`}
          >
            {isUnlocked ? (
              <>
                <DoorOpen className="w-4 h-4" />
                <span>Qulf Ochiq ({unlockTimer}s)</span>
              </>
            ) : (
              <>
                <DoorClosed className="w-4 h-4" />
                <span>Eshikni Ochish (Masofadan)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
