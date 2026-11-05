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
  ExternalLink
} from 'lucide-react';

export default function ConnectionWizardModal({ isOpen, onClose }) {
  const [activeStep, setActiveStep] = useState(1);
  const [copiedKey, setCopiedKey] = useState(null);

  if (!isOpen) return null;

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const steps = [
    {
      num: 1,
      title: "Tarmoq & DNS",
      subtitle: "IP manzil va DNS 8.8.8.8 sozlash"
    },
    {
      num: 2,
      title: "ISUP 5.0 (EHome)",
      subtitle: "Platform Access orqali bulutga ulash"
    },
    {
      num: 3,
      title: "HTTP Webhook",
      subtitle: "Hodisalarni real-vaqtda qabul qilish"
    },
    {
      num: 4,
      title: "Tekshirish",
      subtitle: "Aloqani tasdiqlash va ishga tushirish"
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0c1019] border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight">
                Face ID Terminalni Ulash Ustasi (Wizard)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hikvision MinMoe va ZKTeco terminallarini HR platformasiga ulash bo'yicha to'liq qo'llanma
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

        {/* Step Indicator Bar */}
        <div className="px-6 py-3.5 bg-slate-50/80 dark:bg-white/[0.02] border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          {steps.map((st) => (
            <button
              key={st.num}
              onClick={() => setActiveStep(st.num)}
              className={`flex items-center gap-2 text-left cursor-pointer transition-all ${
                activeStep === st.num 
                  ? 'text-indigo-600 dark:text-indigo-400 font-bold' 
                  : activeStep > st.num
                    ? 'text-emerald-600 font-medium'
                    : 'text-slate-400 font-medium'
              }`}
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                activeStep === st.num
                  ? 'bg-indigo-600 text-white'
                  : activeStep > st.num
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 dark:bg-white/[0.1] text-slate-500 dark:text-slate-400'
              }`}>
                {activeStep > st.num ? <Check className="w-3.5 h-3.5" /> : st.num}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs">{st.title}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Step Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* STEP 1 */}
          {activeStep === 1 && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-200/80 dark:border-indigo-500/15">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm mb-1">
                  1-Qadam: Terminalning Tarmoq Sozlamalari
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  Hikvision ekranidan yoki brauzer orqali uning IP-siga kiring:
                  <code className="mx-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border font-mono">
                    Configuration → Network → Basic Settings → TCP/IP
                  </code>
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02]">
                  <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">1. IP Manzil va Shlyuz (Gateway)</div>
                  <p className="text-slate-500 mb-2">Ofis routeringiz tarmog'idagi statik IP kiriting (masalan: 192.168.1.101 yoki 192.168.23.51).</p>
                </div>

                <div className="p-3.5 rounded-2xl border border-amber-200 dark:border-amber-500/20 bg-amber-50/50 dark:bg-amber-500/5">
                  <div className="font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Muhim: DNS Serverni Yoqish</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mb-2">
                    Terminal tashqi server domenini to'g'ri aniqlashi uchun DNS parametrini yoqing:
                  </p>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/[0.08] font-mono">
                    <span>Preferred DNS: <strong>8.8.8.8</strong> | Alternate: <strong>8.8.4.4</strong></span>
                    <button 
                      onClick={() => copyText("8.8.8.8", "dns")}
                      className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-sans text-xs cursor-pointer font-bold"
                    >
                      {copiedKey === 'dns' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'dns' ? "Nusxalandi" : "Nusxalash"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {activeStep === 2 && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-200/80 dark:border-indigo-500/15">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm mb-1">
                  2-Qadam: ISUP 5.0 (EHome) Protokolini Sozlash
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  Terminal menyusidan quyidagi yo'lga o'ting:
                  <code className="mx-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border font-mono">
                    Configuration → Network → Advanced Settings → Platform Access
                  </code>
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  { label: "Platform Access Mode", value: "ISUP", key: "isup" },
                  { label: "ISUP Version", value: "V5.0", key: "ver" },
                  { label: "Server Address Type", value: "Domain Name", key: "addrType" },
                  { label: "Server Address", value: "crm.ecos.uz", key: "server" },
                  { label: "Server Port (CMS Port)", value: "7660", key: "port" },
                  { label: "ISUP Key (EHomeKey / Parol)", value: "Ecos2026", key: "key" },
                ].map(param => (
                  <div key={param.key} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08]">
                    <span className="font-medium text-slate-600 dark:text-slate-400">{param.label}:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-900 px-2 py-1 rounded-lg border border-slate-200 dark:border-white/[0.08]">
                        {param.value}
                      </span>
                      <button
                        onClick={() => copyText(param.value, param.key)}
                        className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 transition-colors cursor-pointer"
                        title="Nusxalash"
                      >
                        {copiedKey === param.key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                <span className="font-bold">Eslatma:</span> "Save" tugmasini bosgandan so'ng, Register Status <strong>"Online"</strong> ga o'tishi kerak.
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {activeStep === 3 && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-200/80 dark:border-indigo-500/15">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm mb-1">
                  3-Qadam: HTTP Host (Voqealar Webhook) Sozlash
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  Xodim yuzini ko'rsatganda surat va log darhol kelishi uchun:
                  <code className="mx-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border font-mono">
                    Configuration → Event → Basic Event → Notification Method → HTTP Host
                  </code>
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  { label: "Host Name / IP", value: "crm.ecos.uz", key: "hname" },
                  { label: "Port", value: "443", key: "hport" },
                  { label: "Protocol", value: "HTTPS", key: "hproto" },
                  { label: "URL", value: "/api/public/devices/webhook", key: "hurl" },
                  { label: "Format", value: "XML / JSON", key: "hformat" }
                ].map(param => (
                  <div key={param.key} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08]">
                    <span className="font-medium text-slate-600 dark:text-slate-400">{param.label}:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-900 px-2 py-1 rounded-lg border border-slate-200 dark:border-white/[0.08]">
                        {param.value}
                      </span>
                      <button
                        onClick={() => copyText(param.value, param.key)}
                        className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 transition-colors cursor-pointer"
                        title="Nusxalash"
                      >
                        {copiedKey === param.key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {activeStep === 4 && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25">
                <div className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-300 text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Sozlamalar Yakunlandi!</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  Terminal sozlamalari saqlandi. Endi terminal va server o'rtasida to'liq ikki tomonlama aloqa o'rnatilgan.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] space-y-3">
                <div className="font-bold text-slate-800 dark:text-slate-200">Terminal Nimalarni Qo'llab-quvvatlaydi:</div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>0.2s ultra-tezkor yuz tanish</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Real-vaqtda eshikni ochish</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Jonli 1080P kamera oqimi</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Avtomatik xodimlar sinxi</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div className="p-5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          <button
            onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
            disabled={activeStep === 1}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeStep === 1 
                ? 'opacity-40 cursor-not-allowed text-slate-400' 
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            Orqaga
          </button>

          {activeStep < 4 ? (
            <button
              onClick={() => setActiveStep(prev => Math.min(4, prev + 1))}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <span>Keyingi qadam</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Tayyor</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
