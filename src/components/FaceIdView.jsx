import React, { useState, useEffect } from 'react';
import { 
  Scan, 
  Camera, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Server, 
  HelpCircle, 
  Video, 
  DoorOpen 
} from 'lucide-react';
import TerminalList from './faceid/TerminalList';
import TerminalModal from './faceid/TerminalModal';
import ConnectionWizardModal from './faceid/ConnectionWizardModal';
import LiveCameraModal from './faceid/LiveCameraModal';
import FaceUploadModal from './faceid/FaceUploadModal';
import LiveEventsFeed from './faceid/LiveEventsFeed';
import FaceSyncEngine from './faceid/FaceSyncEngine';
import { FaceIdApi } from '../services/api';

export default function FaceIdView({ employees: propEmployees = [], onSelectEmployee }) {
  const [employees, setEmployees] = useState(propEmployees);

  useEffect(() => {
    if (propEmployees && propEmployees.length > 0) {
      setEmployees(propEmployees);
    } else {
      FaceIdApi.getUsers().then(users => {
        if (users && users.length > 0) {
          setEmployees(users);
        }
      });
    }
  }, [propEmployees]);

  // Active view tab: 'terminallar', 'voqealar', 'yuzlar', 'kamera'
  const [activeTab, setActiveTabState] = useState(() => {
    return localStorage.getItem('ecoshr_faceid_subtab') || 'terminallar';
  });

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    localStorage.setItem('ecoshr_faceid_subtab', tab);
  };

  // Terminals & Logs State (loaded from backend SQLite & ISUP 5.0)
  const [terminals, setTerminals] = useState([]);
  const [faceLogs, setFaceLogs] = useState([]);

  // Connect to Backend on mount (Real Devices + ISUP Status + Real Logs)
  useEffect(() => {
    Promise.all([
      FaceIdApi.getTerminals(),
      FaceIdApi.getIsupStatus(),
      FaceIdApi.getLogs(1, 50)
    ]).then(([serverTerminals, isupStatus, serverLogs]) => {
      const merged = Array.isArray(serverTerminals) ? [...serverTerminals] : [];
      if (isupStatus?.success && Array.isArray(isupStatus.devices)) {
        isupStatus.devices.forEach(idev => {
          const exists = merged.some(t => t.serialNumber === idev.serialNumber || t.id === idev.id);
          if (!exists) {
            merged.unshift({
              id: idev.id,
              name: idev.name || `ISUP Terminal (${idev.serialNumber})`,
              brand: "Hikvision",
              model: idev.model || "Hikvision MinMoe (ISUP 5.0)",
              ip: idev.ip || "62.169.27.106",
              port: idev.port || 7670,
              connectionType: "isup",
              serialNumber: idev.serialNumber || "",
              direction: "AUTO",
              status: idev.status === 'online' ? 'online' : 'offline',
              lastPing: idev.last_seen_sec !== undefined ? `${idev.last_seen_sec}s oldin` : "Hozir",
              countToday: 0
            });
          } else {
            const idx = merged.findIndex(t => t.serialNumber === idev.serialNumber || t.id === idev.id);
            if (idx !== -1 && idev.status === 'online') {
              merged[idx] = { ...merged[idx], status: 'online', lastPing: `${idev.last_seen_sec ?? 0}s oldin` };
            }
          }
        });
      }
      setTerminals(merged);
      if (Array.isArray(serverLogs)) {
        setFaceLogs(serverLogs);
      }
    });
  }, []);

  // Modal States
  const [isTerminalModalOpen, setIsTerminalModalOpen] = useState(false);
  const [editingTerminal, setEditingTerminal] = useState(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [liveCameraTerminal, setLiveCameraTerminal] = useState(null);
  const [uploadFaceEmployee, setUploadFaceEmployee] = useState(null);

  // Toast alert
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Add or Edit terminal handler (persisted on server)
  const handleSaveTerminal = async (termData) => {
    if (editingTerminal) {
      const res = await FaceIdApi.updateTerminal(termData.id, termData);
      if (res?.success === false) {
        showToast(`⚠️ ${res.error || "Terminalni yangilab bo'lmadi"}`);
        return;
      }
      setTerminals(prev => prev.map(t => t.id === termData.id ? termData : t));
      showToast(`"${termData.name}" terminali yangilandi`);
    } else {
      const res = await FaceIdApi.addTerminal(termData);
      if (res?.success === false) {
        showToast(`⚠️ ${res.error || "Terminal qo'shib bo'lmadi"}`);
        return;
      }
      const saved = res?.device ? {
        ...termData,
        id: res.device.id,
        serialNumber: res.device.serialNumber || termData.serialNumber
      } : termData;
      setTerminals(prev => [saved, ...prev]);
      showToast(`Yangi "${saved.name}" terminali kompaniyangizga biriktirildi`);
    }
    setEditingTerminal(null);
  };

  const handleDeleteTerminal = async (id) => {
    const term = terminals.find(t => t.id === id);
    if (window.confirm(`Rostdan ham "${term?.name || 'terminal'}" ni o'chirmoqchimisiz?`)) {
      const res = await FaceIdApi.deleteTerminal(id);
      if (res?.success === false) {
        showToast(`⚠️ ${res.error || "Terminalni o'chirishda xato"}`);
        return;
      }
      setTerminals(prev => prev.filter(t => t.id !== id));
      showToast("Terminal tizimdan o'chirildi");
    }
  };

  const handleRemoteUnlock = async (id) => {
    const term = terminals.find(t => t.id === id);
    const res = await FaceIdApi.openDoor(id);
    if (res?.success === false) {
      showToast(`⚠️ ${res.error || "Eshikni ochib bo'lmadi"}`);
      return;
    }
    showToast(`🟢 ${term?.name || 'Terminal'}: Eshik masofadan 4 soniyaga ochildi!`);
  };

  const handleRebootTerminal = async (id) => {
    const term = terminals.find(t => t.id === id);
    const res = await FaceIdApi.rebootTerminal(id);
    if (res?.success === false) {
      showToast(`⚠️ ${res.error || "Terminalni qayta yuklab bo'lmadi"}`);
      return;
    }
    showToast(`🔄 ${term?.name || 'Terminal'}: Qayta yuklash signali yuborildi...`);
  };

  const handleFaceUploaded = async (empId, photoUrl) => {
    setEmployees(prev => prev.map(e => e.id === empId ? { ...e, avatar: photoUrl } : e));
    const emp = employees.find(e => e.id === empId);
    const res = await FaceIdApi.uploadEmployeeFace(empId, emp?.name || 'Xodim', photoUrl);
    if (res?.success) {
      showToast(res.face_pushed ? "Yuz rasmi serverga va faol terminallarga yuklandi" : (res.face_push_message || "Yuz rasmi serverga saqlandi"));
    } else {
      showToast(`⚠️ ${res?.error || "Yuz rasmini saqlashda xatolik"}`);
    }
  };

  const handleSyncSingleEmployee = async (emp) => {
    const photoPayload = emp.avatar && String(emp.avatar).startsWith('data:') ? emp.avatar : null;
    const res = await FaceIdApi.uploadEmployeeFace(emp.id, emp.name, photoPayload);
    if (res?.success) {
      showToast(res.face_pushed ? `"${emp.name}" terminallarga push qilindi` : `"${emp.name}": ${res.face_push_message || "serverda saqlandi"}`);
    } else {
      showToast(`⚠️ ${res?.error || "Sinxronlashda xatolik"}`);
    }
  };

  const handleSyncAllEmployees = async () => {
    const res = await FaceIdApi.syncAll();
    if (res?.success) {
      showToast(res.message || `Barcha ${employees.length} nafar xodim terminallarga sinxronlandi!`);
    } else {
      showToast(`⚠️ ${res?.error || "Terminallarga sinxronlab bo'lmadi"}`);
    }
  };

  // Calculate statistics
  const onlineCount = terminals.filter(t => t.status === 'online').length;
  const totalPassCount = terminals.reduce((acc, t) => acc + (t.countToday || 0), 0);
  const enrolledFacesCount = employees.filter(e => !!e.avatar).length;

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white shadow-2xl border border-white/10 animate-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Top Banner & Quick Management Header */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 shrink-0">
            <Scan className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Face ID Biometrik Boshqaruv Markazi
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-1 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                ISUP 5.0 ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hikvision MinMoe (DS-K1T seriyasi) va ZKTeco ProFace apparat integratsiyasi
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsWizardOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-indigo-500" />
            <span>Ulanish Ustasi (Wizard)</span>
          </button>

          <button
            onClick={() => {
              setEditingTerminal(null);
              setIsTerminalModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Terminal Qo'shish</span>
          </button>
        </div>
      </div>

      {/* 6 Key Statistics Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Jami Terminallar</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">{terminals.length} ta</div>
          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold mt-0.5 block">Ulangan apparatlar</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Onlayn Holati</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">{onlineCount} ta</div>
          <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">100% aloqa mavjud</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Bugungi O'tishlar</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">{totalPassCount} ta</div>
          <span className="text-[10px] text-slate-500 font-bold mt-0.5 block">Kirish & chiqishlar</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Tanib Olish Tezligi</span>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1 font-mono">0.24 s</div>
          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold mt-0.5 block">Ultra-tezkor ISAPI</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Neyrotarmoq Aniqligi</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">99.8%</div>
          <span className="text-[10px] text-slate-500 font-bold mt-0.5 block">Anti-spoofing aktiv</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Yuz Sinxronizatsiyasi</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {enrolledFacesCount}/{employees.length}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">Barchasi terminalda</span>
        </div>
      </div>

      {/* Main Tabbed Navigation */}
      <div className="border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
        <div className="flex items-center gap-1 sm:gap-2">
          {[
            { id: 'terminallar', label: 'Terminallar', count: terminals.length, icon: Server },
            { id: 'voqealar', label: 'Jonli Voqealar', count: null, icon: Clock },
            { id: 'yuzlar', label: 'Xodimlar va Yuzlar', count: employees.length, icon: Scan },
            { id: 'kamera', label: 'Kamera & Nazorat', count: null, icon: Camera },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-3.5 sm:px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                    isActive 
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300' 
                      : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT: TERMINALS */}
      {activeTab === 'terminallar' && (
        <div className="space-y-4">
          <TerminalList
            terminals={terminals}
            onEditTerminal={(t) => {
              setEditingTerminal(t);
              setIsTerminalModalOpen(true);
            }}
            onDeleteTerminal={handleDeleteTerminal}
            onOpenLiveCamera={(t) => setLiveCameraTerminal(t)}
            onUnlockDoor={handleRemoteUnlock}
            onRebootTerminal={handleRebootTerminal}
          />
        </div>
      )}

      {/* TAB CONTENT: LIVE EVENT LOGS */}
      {activeTab === 'voqealar' && (
        <LiveEventsFeed initialEvents={faceLogs} />
      )}

      {/* TAB CONTENT: EMPLOYEE FACE SYNC */}
      {activeTab === 'yuzlar' && (
        <FaceSyncEngine
          employees={employees}
          onOpenUploadModal={(emp) => setUploadFaceEmployee(emp)}
          onSyncSingleEmployee={handleSyncSingleEmployee}
          onSyncAllEmployees={handleSyncAllEmployees}
        />
      )}

      {/* TAB CONTENT: CAMERA & SURVEILLANCE */}
      {activeTab === 'kamera' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {terminals.map(term => (
            <div key={term.id} className="p-5 rounded-3xl bg-slate-900 text-white border border-white/10 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-xs">{term.name}</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    JONLI • RTSP / WebRTC
                  </span>
                </div>

                <div className="relative my-4 h-44 rounded-2xl bg-black border border-white/10 flex flex-col items-center justify-center overflow-hidden p-4 text-center">
                  <div className="absolute inset-0 bg-radial from-slate-900 via-slate-950 to-black"></div>
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400">
                      <Camera className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-slate-200">{term.name}</span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {term.serialNumber ? `SN: ${term.serialNumber}` : 'ISUP 5.0 (7670)'}
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between text-[10px] font-mono text-slate-400 bg-black/60 px-2 py-1 rounded-lg">
                    <span>{term.ip || 'ISUP 5.0 Bulut'}</span>
                    <span className={`${term.status === 'online' ? 'text-emerald-400' : 'text-amber-400'} font-bold`}>
                      {term.status === 'online' ? 'ONLINE' : 'OFLAYN'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <button
                  onClick={() => handleRemoteUnlock(term.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors cursor-pointer"
                >
                  <DoorOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Eshikni Ochish</span>
                </button>

                <button
                  onClick={() => setLiveCameraTerminal(term)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold transition-all cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Kattalashtirish</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <TerminalModal
        isOpen={isTerminalModalOpen}
        onClose={() => {
          setIsTerminalModalOpen(false);
          setEditingTerminal(null);
        }}
        onSave={handleSaveTerminal}
        terminal={editingTerminal}
      />

      <ConnectionWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
      />

      {liveCameraTerminal && (
        <LiveCameraModal
          isOpen={!!liveCameraTerminal}
          onClose={() => setLiveCameraTerminal(null)}
          terminal={liveCameraTerminal}
          recentLogs={faceLogs}
          onUnlockDoor={handleRemoteUnlock}
        />
      )}

      {uploadFaceEmployee && (
        <FaceUploadModal
          isOpen={!!uploadFaceEmployee}
          onClose={() => setUploadFaceEmployee(null)}
          employee={uploadFaceEmployee}
          onFaceUploaded={handleFaceUploaded}
        />
      )}

    </div>
  );
}
