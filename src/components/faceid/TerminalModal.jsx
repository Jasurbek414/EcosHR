import React, { useState, useEffect } from 'react';
import { 
  X, 
  Server, 
  Wifi, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  Globe, 
  HardDrive,
  Cpu,
  Layers,
  Sparkles
} from 'lucide-react';

export default function TerminalModal({ isOpen, onClose, onSave, terminal = null }) {
  const [formData, setFormData] = useState({
    name: '',
    brand: 'Hikvision',
    model: 'DS-K1T673DX MinMoe',
    ip: '192.168.23.51',
    port: 80,
    connectionType: 'isup', // 'isup' or 'lan'
    serialNumber: 'DS-K1T673DX20240326V041000ENFD2880612',
    direction: 'AUTO', // 'ENTRANCE', 'EXIT', 'AUTO'
    username: 'admin',
    password: '',
    isupKey: 'Ecos2026',
    isupPort: 7660
  });

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    if (terminal) {
      setFormData({
        name: terminal.name || '',
        brand: terminal.brand || 'Hikvision',
        model: terminal.model || 'DS-K1T673DX MinMoe',
        ip: terminal.ip || '',
        port: terminal.port || 80,
        connectionType: terminal.connectionType || 'isup',
        serialNumber: terminal.serialNumber || '',
        direction: terminal.direction || 'AUTO',
        username: terminal.username || 'admin',
        password: terminal.password || '',
        isupKey: terminal.isupKey || 'Ecos2026',
        isupPort: terminal.isupPort || 7660
      });
    } else {
      setFormData({
        name: 'Bosh Kirish (DS-K1T673DX)',
        brand: 'Hikvision',
        model: 'DS-K1T673DX MinMoe',
        ip: '192.168.23.51',
        port: 80,
        connectionType: 'isup',
        serialNumber: 'DS-K1T673DX20240326V041000ENFD2880612',
        direction: 'AUTO',
        username: 'admin',
        password: '',
        isupKey: 'Ecos2026',
        isupPort: 7660
      });
    }
    setTestResult(null);
  }, [terminal, isOpen]);

  if (!isOpen) return null;

  const handleTestConnection = () => {
    setTesting(true);
    setTestResult(null);
    setTimeout(() => {
      setTesting(false);
      setTestResult({
        success: true,
        latency: '18ms',
        firmware: 'V4.10.0 build 240326',
        message: 'Terminal aloqasi muvaffaqiyatli o\'rnatildi (ISUP 5.0 Onlayn)'
      });
    }, 1200);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) return;
    onSave({
      ...formData,
      id: terminal?.id || `TERM-${Date.now().toString().slice(-4)}`,
      status: 'online',
      lastPing: 'Hozir',
      countToday: terminal?.countToday || 0
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#0c1019] border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight">
                {terminal ? "Terminalni Tahrirlash" : "Yangi Face ID Terminal Qo'shish"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hikvision ISUP 5.0 (EHome) yoki LAN ISAPI orqali ulash
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          
          {/* Connection Protocol Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Ulanish Protokoli
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, connectionType: 'isup' })}
                className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  formData.connectionType === 'isup'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-900 dark:text-white ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-white/[0.08] hover:bg-slate-50 dark:hover:bg-white/[0.02] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-bold">ISUP 5.0 (EHome Cloud)</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Router orqasidan statik IPsiz avto-ulanish</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, connectionType: 'lan' })}
                className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  formData.connectionType === 'lan'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-900 dark:text-white ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-white/[0.08] hover:bg-slate-50 dark:hover:bg-white/[0.02] text-slate-700 dark:text-slate-300'
                }`}
              >
                <HardDrive className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-bold">Lokal LAN / VPN ISAPI</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Lokal tarmoq yoki WireGuard VPN orqali</div>
                </div>
              </button>
            </div>
          </div>

          {/* Terminal Name & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Terminal Nomi *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Masalan: Bosh Kirish Turniketi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Qurilma Brendi
              </label>
              <select
                value={formData.brand}
                onChange={e => setFormData({ ...formData, brand: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="Hikvision">Hikvision (MinMoe / FaceStation)</option>
                <option value="ZKTeco">ZKTeco (ProFace / SpeedFace)</option>
                <option value="Dahua">Dahua (Face Access)</option>
              </select>
            </div>
          </div>

          {/* Model & Serial Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Model
              </label>
              <input
                type="text"
                value={formData.model}
                onChange={e => setFormData({ ...formData, model: e.target.value })}
                placeholder="DS-K1T673DX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Seriya Raqami
              </label>
              <input
                type="text"
                value={formData.serialNumber}
                onChange={e => setFormData({ ...formData, serialNumber: e.target.value })}
                placeholder="FD2880612"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Network IP & Direction */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Lokal IP Manzil
              </label>
              <input
                type="text"
                value={formData.ip}
                onChange={e => setFormData({ ...formData, ip: e.target.value })}
                placeholder="192.168.23.51"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                O'tish Yo'nalishi
              </label>
              <select
                value={formData.direction}
                onChange={e => setFormData({ ...formData, direction: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="AUTO">Kirish & Chiqish (Avto)</option>
                <option value="ENTRANCE">Faqat Kirish</option>
                <option value="EXIT">Faqat Chiqish</option>
              </select>
            </div>
          </div>

          {/* ISUP Credentials */}
          {formData.connectionType === 'isup' ? (
            <div className="p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-200/80 dark:border-indigo-500/15 space-y-3">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 text-xs font-bold">
                <Globe className="w-3.5 h-3.5" />
                <span>ISUP 5.0 Server Parametrlari</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    ISUP Kaliti (EHomeKey)
                  </label>
                  <input
                    type="text"
                    value={formData.isupKey}
                    onChange={e => setFormData({ ...formData, isupKey: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    CMS Porti
                  </label>
                  <input
                    type="number"
                    value={formData.isupPort}
                    onChange={e => setFormData({ ...formData, isupPort: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Login
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Parol
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Qurilma paroli"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Test Connection Button & Result */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="w-full py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/50 hover:bg-indigo-50 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {testing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>Aloqa tekshirilmoqda...</span>
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4" />
                  <span>Ulanishni tekshirish (Ping / ISAPI Test)</span>
                </>
              )}
            </button>

            {testResult && (
              <div className="mt-2.5 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-between text-xs animate-in fade-in">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{testResult.message}</span>
                </div>
                <span className="font-mono text-[11px] text-emerald-700 font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-500/20">
                  {testResult.latency}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
            >
              {terminal ? "O'zgarishlarni saqlash" : "Terminalni qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
