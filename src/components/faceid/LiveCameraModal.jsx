import React, { useState, useEffect } from 'react';
import { 
  X, 
  Camera, 
  DoorOpen, 
  DoorClosed, 
  Maximize2, 
  Volume2, 
  VolumeX 
} from 'lucide-react';

export default function LiveCameraModal({ isOpen, onClose, terminal, onUnlockDoor }) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockTimer, setUnlockTimer] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [detectedFaces] = useState([
    { name: "Alisher Qodirov", time: "Hozir", match: "99.8%", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" },
    { name: "Malika Rahimova", time: "2 daqiqa oldin", match: "99.4%", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80" },
  ]);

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
              <Camera className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-white text-base tracking-tight">
                  {terminal.name}
                </h3>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  JONLI EFIR • 1080P
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {terminal.model} • IP: {terminal.ip || '192.168.23.51'} • RTSP / WebRTC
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

        {/* Video Canvas Container */}
        <div className="relative bg-black flex-1 min-h-[360px] flex items-center justify-center overflow-hidden select-none">
          {/* Simulated Camera Video Stream */}
          <div className="absolute inset-0 bg-radial from-slate-900 via-slate-950 to-black">
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          </div>

          {/* Crosshair / Face Detection Box Overlay */}
          <div className="relative z-10 w-48 h-56 rounded-3xl border-2 border-dashed border-emerald-400/80 flex flex-col items-center justify-center p-3">
            <div className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-2 border-l-2 border-emerald-400"></div>
            <div className="absolute -top-1.5 -right-1.5 w-4 h-4 border-t-2 border-r-2 border-emerald-400"></div>
            <div className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-b-2 border-l-2 border-emerald-400"></div>
            <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-2 border-r-2 border-emerald-400"></div>

            {/* Scanning line animation */}
            <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-pulse"></div>

            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80"
              alt="Detected Target"
              className="w-28 h-28 rounded-2xl object-cover ring-2 ring-emerald-400 shadow-xl"
            />
            
            <div className="mt-3 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
              MOSLIK: 99.8% (ALISHER Q.)
            </div>
          </div>

          {/* Top Camera Information HUD */}
          <div className="absolute top-4 left-4 z-20 flex flex-col gap-1 text-[11px] font-mono bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
            <span className="text-emerald-400 font-bold">● {terminal.name}</span>
            <span className="text-slate-400">FPS: 25.0 | Bitrate: 2480 Kbps</span>
            <span className="text-slate-400">Holat: Normal</span>
          </div>

          {/* Top Right Controls */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white cursor-pointer transition-all"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              onClick={() => alert("To'liq ekran rejimi")}
              className="p-2 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white cursor-pointer transition-all"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Door Status Banner Overlay */}
          {isUnlocked && (
            <div className="absolute top-1/2 -translate-y-1/2 z-30 px-6 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-black text-sm flex items-center gap-2.5 shadow-2xl animate-bounce">
              <DoorOpen className="w-5 h-5" />
              <span>ESHIK OCHILDI! ({unlockTimer}s)</span>
            </div>
          )}
        </div>

        {/* Bottom Control Bar & Recent Recognitions */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Recognized Employees strip */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400">So'nggi aniqlanganlar:</span>
            <div className="flex items-center gap-2">
              {detectedFaces.map((f, idx) => (
                <div key={idx} className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                  <img src={f.avatar} alt={f.name} className="w-6 h-6 rounded-lg object-cover ring-1 ring-emerald-400" />
                  <div>
                    <span className="font-bold text-slate-200 block text-[11px] leading-tight">{f.name}</span>
                    <span className="text-[10px] text-emerald-400 font-mono">{f.match}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Remote Door Unlock Button */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={handleDoorUnlock}
              disabled={isUnlocked}
              className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg active:scale-95 ${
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
    </div>
  );
}
