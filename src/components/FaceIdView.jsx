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

  // Terminals State (persisted in localStorage or default)
  const [terminals, setTerminals] = useState(() => {
    const saved = localStorage.getItem('ecoshr_faceid_terminals');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [
      {
        id: "TERM-01",
        name: "Bosh Kirish (DS-K1T673DX)",
        brand: "Hikvision",
        model: "DS-K1T673DX MinMoe",
        ip: "192.168.23.51",
        port: 80,
        connectionType: "isup",
        serialNumber: "DS-K1T673DX20240326V041000ENFD2880612",
        direction: "AUTO",
        status: "online",
        lastPing: "Hozir",
        countToday: 184
      },
      {
        id: "TERM-02",
        name: "IT Hub Kirish (Turniket #2)",
        brand: "Hikvision",
        model: "DS-K1T341AM FaceStation",
        ip: "192.168.1.102",
        port: 80,
        connectionType: "lan",
        serialNumber: "DS-K1T341AM20230815V030200EN",
        direction: "ENTRANCE",
        status: "online",
        lastPing: "3 soniya oldin",
        countToday: 96
      },
      {
        id: "TERM-03",
        name: "Orqa Chiqish (Eshik #3)",
        brand: "ZKTeco",
        model: "ProFace X Biometrics",
        ip: "192.168.1.103",
        port: 80,
        connectionType: "lan",
        serialNumber: "ZK-PFX-88219401",
        direction: "EXIT",
        status: "online",
        lastPing: "5 soniya oldin",
        countToday: 62
      }
    ];
  });

  // Save terminals to localStorage
  useEffect(() => {
    localStorage.setItem('ecoshr_faceid_terminals', JSON.stringify(terminals));
  }, [terminals]);

  // Initial event logs
  const [faceLogs, setFaceLogs] = useState([
    {
      id: "LOG-981",
      employeeId: "EMP-001",
      name: "Alisher Qodirov",
      role: "CEO",
      time: "08:45:12",
      type: "Kirish",
      confidence: "99.8%",
      terminal: "Bosh Kirish (DS-K1T673DX)",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      status: "success"
    },
    {
      id: "LOG-980",
      employeeId: "EMP-002",
      name: "Malika Rahimova",
      role: "HR Director",
      time: "08:52:44",
      type: "Kirish",
      confidence: "99.4%",
      terminal: "Bosh Kirish (DS-K1T673DX)",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      status: "success"
    },
    {
      id: "LOG-979",
      employeeId: "EMP-003",
      name: "Javohir Toshmatov",
      role: "CTO",
      time: "09:12:05",
      type: "Kirish (Kechikish)",
      confidence: "98.9%",
      terminal: "IT Hub Kirish (Turniket #2)",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      status: "late"
    },
    {
      id: "LOG-978",
      employeeId: "EMP-006",
      name: "Dilnoza Karimova",
      role: "Senior Recruiter",
      time: "08:50:19",
      type: "Kirish",
      confidence: "99.6%",
      terminal: "Bosh Kirish (DS-K1T673DX)",
      avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80",
      status: "success"
    },
    {
      id: "LOG-977",
      employeeId: "EMP-009",
      name: "Otabek Ergashev",
      role: "Product Designer",
      time: "09:02:30",
      type: "Kirish",
      confidence: "99.1%",
      terminal: "IT Hub Kirish (Turniket #2)",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      status: "success"
    },
    {
      id: "LOG-976",
      employeeId: "EMP-004",
      name: "Zarina Usmonova",
      role: "CFO",
      time: "08:58:11",
      type: "Kirish",
      confidence: "99.7%",
      terminal: "Bosh Kirish (DS-K1T673DX)",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      status: "success"
    }
  ]);

  // Connect to Backend on mount
  useEffect(() => {
    FaceIdApi.getTerminals().then(serverTerminals => {
      if (serverTerminals && serverTerminals.length > 0) {
        setTerminals(serverTerminals);
      }
    });

    FaceIdApi.getLogs().then(serverLogs => {
      if (serverLogs && serverLogs.length > 0) {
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

  // Add or Edit terminal handler
  const handleSaveTerminal = (termData) => {
    if (editingTerminal) {
      setTerminals(prev => prev.map(t => t.id === termData.id ? termData : t));
      showToast(`"${termData.name}" terminali yangilandi`);
    } else {
      setTerminals(prev => [termData, ...prev]);
      showToast(`Yangi "${termData.name}" terminali muvaffaqiyatli qo'shildi`);
    }
    setEditingTerminal(null);
  };

  const handleDeleteTerminal = (id) => {
    const term = terminals.find(t => t.id === id);
    if (window.confirm(`Rostdan ham "${term?.name || 'terminal'}" ni o'chirmoqchimisiz?`)) {
      setTerminals(prev => prev.filter(t => t.id !== id));
      showToast("Terminal tizimdan o'chirildi");
    }
  };

  const handleRemoteUnlock = async (id) => {
    const term = terminals.find(t => t.id === id);
    await FaceIdApi.openDoor(id);
    showToast(`🟢 ${term?.name || 'Terminal'}: Eshik masofadan 4 soniyaga ochildi!`);
  };

  const handleRebootTerminal = async (id) => {
    const term = terminals.find(t => t.id === id);
    await FaceIdApi.rebootTerminal(id);
    showToast(`🔄 ${term?.name || 'Terminal'}: Qayta yuklash signali yuborildi...`);
  };

  const handleFaceUploaded = async (empId, photoUrl) => {
    setEmployees(prev => prev.map(e => e.id === empId ? { ...e, avatar: photoUrl } : e));
    const emp = employees.find(e => e.id === empId);
    await FaceIdApi.uploadEmployeeFace(empId, emp?.name || 'Xodim', null);
    showToast("Yuz rasmi qabul qilindi va barcha faol terminallarga yuborildi");
  };

  const handleSyncSingleEmployee = async (emp) => {
    await FaceIdApi.uploadEmployeeFace(emp.id, emp.name, null);
    showToast(`"${emp.name}" biometrik profili terminallarga push qilindi`);
  };

  const handleSyncAllEmployees = async () => {
    await FaceIdApi.syncAll();
    showToast(`Barcha ${employees.length} nafar xodim yuz modellari terminallarga to'liq sinxronlandi!`);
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

                <div className="relative my-4 h-48 rounded-2xl bg-black border border-white/10 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-radial from-slate-900 via-slate-950 to-black"></div>
                  
                  {/* Scanner Face Box */}
                  <div className="relative z-10 w-32 h-36 rounded-2xl border-2 border-dashed border-emerald-400 flex flex-col items-center justify-center p-2">
                    <img
                      src={employees[0]?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
                      alt="Recognized"
                      className="w-18 h-18 rounded-xl object-cover ring-2 ring-emerald-400"
                    />
                    <span className="text-[9px] font-mono text-emerald-400 mt-2 font-bold">MATCH: 99.8%</span>
                  </div>

                  <div className="absolute bottom-2 left-2 right-2 flex justify-between text-[10px] font-mono text-slate-400 bg-black/60 px-2 py-1 rounded-lg">
                    <span>IP: {term.ip || '192.168.23.51'}</span>
                    <span className="text-emerald-400 font-bold">0.2s</span>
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
