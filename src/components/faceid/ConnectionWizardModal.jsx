import React, { useState } from 'react';
import { 
  X, 
  HelpCircle, 
  Check, 
  Copy, 
  Globe, 
  ShieldCheck, 
  Key, 
  Server, 
  Camera, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  ExternalLink,
  Clock,
  Radio,
  Cpu
} from 'lucide-react';
import { AuthService } from '../../services/auth';

export default function ConnectionWizardModal({ isOpen, onClose }) {
  const [activeStep, setActiveStep] = useState(2); // Odatiy bo'lib ISUP 5.0 qadamida ochiladi
  const [copiedKey, setCopiedKey] = useState(null);
  const companyDomain = AuthService.getDomain() || 'orient-tech';
  const companyWebhookPath = `/api/events/webhook?domain=${companyDomain}`;

  if (!isOpen) return null;

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const steps = [
    {
      num: 1,
      title: "1. Tarmoq & DNS",
      subtitle: "IP manzil va DNS sozlash"
    },
    {
      num: 2,
      title: "2. ISUP 5.0 (EHome)",
      subtitle: "Asosiy bulutga ulash"
    },
    {
      num: 3,
      title: "3. HTTP Webhook",
      subtitle: "Voqealarni qabul qilish"
    },
    {
      num: 4,
      title: "4. Vaqt & Sinov",
      subtitle: "GMT+05:00 va yakunlash"
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-3xl rounded-3xl bg-white dark:bg-[#0c1019] border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.01]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-900 dark:text-white text-lg tracking-tight">
                  Face ID Terminalni Ulash Ustasi (Wizard)
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  ISUP 5.0
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Hikvision MinMoe (DS-K1T seriyasi) terminallarini EcosHR platformasiga to'liq ulash yo'riqnomasi
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 hover:text-slate-700 dark:text-slate-400 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="px-6 py-3 bg-slate-100/70 dark:bg-white/[0.02] border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-2 overflow-x-auto">
          {steps.map((st) => {
            const isCurrent = activeStep === st.num;
            const isCompleted = activeStep > st.num;

            return (
              <button
                key={st.num}
                onClick={() => setActiveStep(st.num)}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl cursor-pointer transition-all whitespace-nowrap ${
                  isCurrent 
                    ? 'bg-white dark:bg-slate-900 shadow-sm border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-bold' 
                    : isCompleted
                      ? 'text-emerald-600 hover:bg-white/60 dark:hover:bg-white/5 font-semibold'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 font-medium'
                }`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 dark:bg-white/[0.1] text-slate-500 dark:text-slate-400'
                }`}>
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : st.num}
                </div>
                <div className="text-xs">{st.title}</div>
              </button>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          
          {/* STEP 1: Tarmoq & DNS */}
          {activeStep === 1 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20">
                <div className="flex items-center gap-2 font-bold text-indigo-950 dark:text-indigo-200 text-sm mb-1">
                  <Globe className="w-4 h-4 text-indigo-600" />
                  <span>1-Qadam: Terminalning Tarmoq va DNS Sozlamalari</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-2.5">
                  Terminal menyusidan (yoki brauzer orqali uning IP-siga kirib) quyidagi manzilga o'ting:
                </p>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/60 dark:border-white/10 font-mono text-xs text-indigo-700 dark:text-indigo-300 font-semibold break-all">
                  Configuration → Network → Basic Settings → TCP/IP
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white text-xs">1. IP Manzil va Standart Shlyuz (Default Gateway)</div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Ofis routeringiz tarmog'idagi bo'sh statik IP-ni kiriting (masalan: <code className="font-mono text-slate-800 dark:text-slate-200 font-bold">192.168.1.100</code>).
                    IPv4 Default Gateway maydoniga esa albatta ofis routeringiz IP manzilini kiriting (masalan: <code className="font-mono text-slate-800 dark:text-slate-200 font-bold">192.168.1.1</code>).
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/5 space-y-2.5">
                  <div className="font-bold text-amber-900 dark:text-amber-300 text-xs flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Eng Muhim: DNS Server Parametri</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Terminal <strong className="text-slate-900 dark:text-white">ecoshr.uz</strong> serverini internetdan topa olishi uchun DNS bo'sh qolmasligi shart:
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-white/10 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Preferred DNS:</span>
                        <strong className="text-slate-900 dark:text-white">8.8.8.8</strong>
                      </div>
                      <button 
                        onClick={() => copyText("8.8.8.8", "dns1")}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-sans font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        {copiedKey === 'dns1' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'dns1' ? "Nusxalandi" : "Nusxa"}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-white/10 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Alternate DNS:</span>
                        <strong className="text-slate-900 dark:text-white">1.1.1.1</strong>
                      </div>
                      <button 
                        onClick={() => copyText("1.1.1.1", "dns2")}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-sans font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        {copiedKey === 'dns2' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'dns2' ? "Nusxalandi" : "Nusxa"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ISUP 5.0 (EHome) — Asosiy */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 font-bold text-indigo-950 dark:text-indigo-200 text-sm">
                    <Radio className="w-4 h-4 text-indigo-600" />
                    <span>2-Qadam: ISUP 5.0 (EHome 5.0) Protokolini Sozlash</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white uppercase tracking-wider">
                    Asosiy
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                  Terminal menyusidan Platform Access bo'limiga o'ting:
                </p>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/60 dark:border-white/10 font-mono text-xs text-indigo-700 dark:text-indigo-300 font-semibold break-all">
                  Configuration → Network → Advanced Settings → Platform Access
                </div>
              </div>

              {/* Parametrlar ro'yxati */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: "Platform Access Mode", value: "ISUP", hint: "yoki EHome 5.0", key: "isup" },
                  { label: "ISUP Version", value: "V5.0", hint: "versiya tanlovi", key: "ver" },
                  { label: "Server Address Type", value: "IP Address", hint: "to'g'ridan-to'g'ri IP", key: "addrType" },
                  { label: "Server Address (Manzil)", value: "62.169.27.106", hint: "EcosHR server IP", key: "server", highlight: true },
                  { label: "Server Port (CMS Port)", value: "7670", hint: "EcosHR mustaqil ISUP (Alarm: 7671)", key: "port", highlight: true },
                  { label: "ISUP Key (Maxfiy Kalit)", value: "Ecos2026", hint: "terminal paroli", key: "key", highlight: true },
                ].map(param => (
                  <div 
                    key={param.key} 
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      param.highlight 
                        ? 'bg-indigo-50/40 dark:bg-indigo-500/[0.06] border-indigo-200 dark:border-indigo-500/30' 
                        : 'bg-slate-50/70 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white block truncate">{param.label}</span>
                      <span className="text-[10px] text-slate-400 block">{param.hint}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono font-extrabold text-xs text-indigo-600 dark:text-indigo-300 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/10 shadow-2xs">
                        {param.value}
                      </span>
                      <button
                        onClick={() => copyText(param.value, param.key)}
                        className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:text-slate-400 transition-colors cursor-pointer"
                        title="Nusxalash"
                      >
                        {copiedKey === param.key ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Domain Name bo'yicha muhim eslatma */}
              <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                  <span className="font-bold text-amber-900 dark:text-amber-300">Muhim tarmoq qoidasi:</span>
                  <p className="mt-0.5">
                    <code className="font-mono font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded text-indigo-600 dark:text-indigo-400">ecoshr.uz</code> Cloudflare himoyasi orqali ishlagani uchun oddiy TCP/UDP <code className="font-mono font-bold">7670</code> portini o'tkazmaydi. Shu sabab ISUP 5.0 uchun <strong>IP Address: <code className="font-mono font-bold">62.169.27.106</code></strong> va <strong>Port: <code className="font-mono font-bold">7670</code></strong> kiriting.
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    Agar HTTP Listening (3-qadam) ishlatsangiz, domen sifatida <code className="font-mono font-bold">api.ecoshr.uz</code> (HTTPS 443) ishlaydi.
                  </p>
                </div>
              </div>

              {/* Status va Eslatma */}
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed space-y-1">
                  <p className="font-bold text-emerald-900 dark:text-emerald-300">Kompaniyaga qat'iy biriktirish (Izolyatsiya):</p>
                  <p>
                    1) Terminalga parametrlarni kiritib <strong>"Save"</strong> bosing (Register Status → <span className="font-bold text-emerald-600 dark:text-emerald-400 underline">"Online"</span>).
                  </p>
                  <p>
                    2) Shundan so'ng <strong>Terminallar → Yangi terminal</strong> tugmasi orqali terminalning aniq <strong>Serial Number (Device ID)</strong> raqamini kompaniyangizga (<code className="font-mono font-bold">{companyDomain}</code>) qo'shib qo'ying. Ro'yxatdan o'tmagan yoki boshqa kompaniya terminallari ma'lumotlari bu kabinetga kirmaydi!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: HTTP Webhook */}
          {activeStep === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20">
                <div className="flex items-center gap-2 font-bold text-indigo-950 dark:text-indigo-200 text-sm mb-1">
                  <Server className="w-4 h-4 text-indigo-600" />
                  <span>3-Qadam: Qo'shimcha HTTP Webhook (Listening) Sozlash</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                  Xodim yuzini ko'rsatganda surat va log darhol kelishi uchun terminal menyusidan:
                </p>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/60 dark:border-white/10 font-mono text-xs text-indigo-700 dark:text-indigo-300 font-semibold break-all">
                  Configuration → Network → Advanced Settings → HTTP Listening
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: "Host Name / IP", value: "api.ecoshr.uz", key: "hname" },
                  { label: "Port", value: "443", key: "hport" },
                  { label: "Protocol", value: "HTTPS", key: "hproto" },
                  { label: "URL (Path)", value: companyWebhookPath, key: "hurl" },
                  { label: "Data Format", value: "JSON yoki XML", key: "hformat" },
                  { label: "Enable (Yoqish)", value: "Checked (✓)", key: "henable" }
                ].map(param => (
                  <div key={param.key} className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08]">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{param.label}:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-extrabold text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/10">
                        {param.value}
                      </span>
                      {param.key !== 'henable' && (
                        <button
                          onClick={() => copyText(param.value, param.key)}
                          className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                          title="Nusxalash"
                        >
                          {copiedKey === param.key ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Vaqt va Sinov */}
          {activeStep === 4 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20">
                <div className="flex items-center gap-2 font-bold text-indigo-950 dark:text-indigo-200 text-sm mb-1">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <span>4-Qadam: Toshkent Vaqtini Sozlash (Time Settings)</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                  Davomat, kechikish va jadvallar soniyagacha aniq bo'lishi uchun:
                </p>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/60 dark:border-white/10 font-mono text-xs text-indigo-700 dark:text-indigo-300 font-semibold break-all">
                  Configuration → System → System Settings → Time Settings
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
                    <span className="text-[10px] text-slate-400 block">Time Zone:</span>
                    <strong className="text-slate-900 dark:text-white text-xs">(GMT+05:00) Tashkent</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
                    <span className="text-[10px] text-slate-400 block">NTP Server:</span>
                    <strong className="text-slate-900 dark:text-white text-xs">pool.ntp.org (Port: 123)</strong>
                  </div>
                </div>
              </div>

              {/* Hammasi tayyor kartochkasi */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/25 space-y-3">
                <div className="flex items-center gap-2.5 font-extrabold text-emerald-950 dark:text-emerald-200 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Sozlamalar Yakunlandi!</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Terminal endi <strong>EcosHR</strong> tizimi bilan to'liq bog'langan. Xodimlar terminal oldiga kelganda yuz darhol taniladi va ma'lumotlar real vaqtda bazaga yozilib, Web va Mobil ilovalarda aks etadi.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.01]">
          <button
            onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
            disabled={activeStep === 1}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeStep === 1 
                ? 'opacity-30 cursor-not-allowed text-slate-400' 
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10'
            }`}
          >
            Orqaga
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              Bosqich {activeStep} / 4
            </span>
            {activeStep < 4 ? (
              <button
                onClick={() => setActiveStep(prev => Math.min(4, prev + 1))}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 transition-all cursor-pointer active:scale-95"
              >
                <span>Keyingi qadam</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/25 transition-all cursor-pointer active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Tushundim (Tayyor)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
