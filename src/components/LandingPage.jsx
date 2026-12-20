import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  Play,
  Check,
  Users,
  Clock,
  CalendarOff,
  BarChart3,
  FileSpreadsheet,
  KeyRound,
  Bell,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Zap,
  Lock,
  SlidersHorizontal,
  Headphones,
  Building2,
  UserCheck,
  Puzzle,
  Activity,
  Phone,
  Mail,
  MapPin,
  Sun,
  Moon,
  X,
  CheckCircle2,
  AlertCircle,
  Download,
  Send
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { API_BASE } from '../services/api';
import StorageService from '../services/storage';
import loginHeroImg from '../assets/login-hero.png';

const MODULE_SLIDES = [
  {
    id: 'employees',
    title: 'Xodimlar bazasi',
    badge: 'Kadrlar moduli',
    rows: [
      { name: 'Aliyev Bekzod', role: 'Dasturchi', dept: 'IT', status: 'Faol' },
      { name: 'Karimova Dildora', role: 'HR menejer', dept: 'HR', status: 'Faol' },
      { name: 'Ismoilov Jahongir', role: 'Hisobchi', dept: 'Buxgalteriya', status: 'Faol' },
      { name: 'Yusupov Sardor', role: 'Loyiha menejeri', dept: 'Operatsiya', status: 'Faol' }
    ]
  },
  {
    id: 'attendance',
    title: 'Face ID & Davomat',
    badge: 'ISUP 5.0 Real-vaqt',
    rows: [
      { name: 'Rahimova Malika', role: '08:54 • Kirish', dept: 'Face ID #1', status: "O'z vaqtida" },
      { name: 'Saidov Akmal', role: '08:58 • Kirish', dept: 'Face ID #1', status: "O'z vaqtida" },
      { name: 'Dedaxojayev Shokirjon', role: '09:07 • Kirish', dept: 'Face ID #2', status: '7 daq kech' },
      { name: 'Shokirova Nilufar', role: '08:45 • Kirish', dept: 'GPS Check-in', status: 'Faol' }
    ]
  },
  {
    id: 'payroll',
    title: 'Oylik & KPI Hisoboti',
    badge: 'Avtomatik tabel',
    rows: [
      { name: 'Dasturlash va IT', role: '8 xodim • 100%', dept: '96.4% davomat', status: 'Tasdiqlangan' },
      { name: 'Buxgalteriya', role: '4 xodim • 100%', dept: '98.1% davomat', status: 'Tasdiqlangan' },
      { name: 'Inson Resurslari', role: '3 xodim • 100%', dept: '99.0% davomat', status: 'Tasdiqlangan' },
      { name: 'Logistika va Xarid', role: '5 xodim • 94%', dept: '92.5% davomat', status: 'Hisoblandi' }
    ]
  }
];

const TESTIMONIALS = [
  {
    quote:
      "ecosHR bizning HR jarayonlarimizni to'liq raqamlashtirdi. Davomat, ta'til va hisobotlar endi bir joyda. Jamoa uchun juda qulay!",
    author: 'Bekzod Aliyev',
    role: 'HR direktori, Orient Group'
  },
  {
    quote:
      "Hikvision Face ID terminallarini 10 daqiqada ISUP 5.0 orqali uladik. Telegram bot va oylik tabel hisob-kitobi HR bo'limining yarim kunlik ishini tejayapti.",
    author: 'Dildora Karimova',
    role: 'Bosh HR menejer, EuroGlass'
  },
  {
    quote:
      "Har bir filial o'z xodimlarini va davomatini mustaqil boshqaradi, ma'lumotlar xavfsizligi va tezkor qo'llab-quvvatlash yuqori darajada.",
    author: 'Sardor Yusupov',
    role: 'Operatsion direktor, AgroInvest'
  }
];

const FAQ_ITEMS = [
  {
    q: 'ecosHR qanday kompaniyalar uchun mos?',
    a: "Kichik, o'rta va yirik bizneslar uchun mos. 10 nafardan 10 000+ gacha xodimlar bilan ishlaydigan kompaniyalarda muvaffaqiyatli joriy etilgan — har bir kompaniya alohida ajratilgan muhitda ishlaydi."
  },
  {
    q: 'Tizimni joriy etish qancha vaqt oladi?',
    a: "Bulutli hisobni ochish 2 daqiqa, xodimlar ro'yxatini yuklash va Face ID terminallarini ulash odatda 15–30 daqiqa vaqt oladi."
  },
  {
    q: 'Davomat qurilmalari bilan integratsiya bormi?',
    a: "Ha! Hikvision MinMoe terminallari to'g'ridan-to'g'ri mustaqil ISUP 5.0 (port 7670/7671) yoki HTTP Webhook orqali ulanadi, shuningdek mobil GPS Check-in ham mavjud."
  },
  {
    q: "Ma'lumotlar xavfsizligi qanday ta'minlanadi?",
    a: "Barcha ulanishlar SSL bilan shifrlanadi, har bir kompaniya ma'lumotlari, terminallari va fayllari qat'iy izolyatsiya qilingan hamda kunlik avtomatik zaxira nusxa (backup) olinadi."
  }
];

export default function LandingPage({ onGoToLogin, onTrialSuccess }) {
  const { theme, toggleTheme } = useTheme();
  const [lang, setLang] = useState('uz');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Demo / Trial Registration Modal state
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('Business');
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  const [demoForm, setDemoForm] = useState({
    companyName: '',
    username: '',
    phone: '',
    password: ''
  });
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState('');
  const [demoSuccess, setDemoSuccess] = useState('');

  const activeSlide = MODULE_SLIDES[activeSlideIdx];
  const activeTestimonial = TESTIMONIALS[activeTestimonialIdx];

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openDemoModal = (plan = 'Business') => {
    setSelectedPlan(plan);
    setDemoError('');
    setDemoSuccess('');
    setIsDemoOpen(true);
  };

  const handleTrialSubmit = async (e) => {
    e.preventDefault();
    setDemoError('');
    setDemoSuccess('');
    setDemoLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/register-trial`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: demoForm.companyName.trim(),
          username: demoForm.username.trim().toLowerCase(),
          phone: demoForm.phone.trim(),
          password: demoForm.password
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setDemoLoading(false);
        setDemoError(data.error || "Ro'yxatdan o'tishda xatolik yuz berdi");
        return;
      }

      const session = {
        domain: data.domain,
        username: data.user?.username || demoForm.username,
        fullName: data.user?.fullName || `${demoForm.companyName} (Admin)`,
        role: data.user?.role || 'Bosh HR Menejer (Admin)',
        roleKey: data.user?.roleKey || 'admin',
        permissions: data.user?.permissions || ['all'],
        companyName: demoForm.companyName,
        token: data.token,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000
      };
      StorageService.safeSet('ecoshr_session', session);
      StorageService.safeSet('ecoshr_auth_domain', data.domain);
      StorageService.safeSet('ecoshr_auth_user', session.username);
      setDemoSuccess(`"${demoForm.companyName}" uchun 7 kunlik hisob yaratildi (domen: ${data.domain})! Kirilmoqda...`);
      setDemoLoading(false);
      setTimeout(() => {
        setIsDemoOpen(false);
        if (onTrialSuccess) onTrialSuccess(session);
      }, 650);
    } catch {
      setDemoLoading(false);
      setDemoError("Server bilan aloqa o'rnatilmadi. Qayta urinib ko'ring.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FD] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors duration-200 selection:bg-indigo-600 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/85 dark:bg-[#0B101B]/85 backdrop-blur-xl border-b border-slate-200/70 dark:border-white/[0.07]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6C47FF] to-[#4F46E5] flex items-center justify-center text-white shadow-md shadow-indigo-600/25">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">
              ecosHR
            </span>
          </button>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-semibold text-slate-600 dark:text-slate-300">
            <button type="button" onClick={() => scrollTo('hero')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              Bosh sahifa
            </button>
            <button type="button" onClick={() => scrollTo('features')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              Imkoniyatlar
            </button>
            <button type="button" onClick={() => scrollTo('modules')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              Yechimlar
            </button>
            <button type="button" onClick={() => scrollTo('pricing')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              Narxlar
            </button>
            <button type="button" onClick={() => scrollTo('faq')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              Savollar
            </button>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Mavzuni almashtirish"
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 flex items-center justify-center hover:border-indigo-300 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label="Til"
              className="hidden sm:block h-9 px-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer focus:outline-none"
            >
              <option value="uz">UZ</option>
              <option value="ru">RU</option>
              <option value="en">EN</option>
            </select>

            <button
              type="button"
              onClick={onGoToLogin}
              className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-xs font-bold text-slate-800 dark:text-white transition-all cursor-pointer"
            >
              Kirish
            </button>

            <button
              type="button"
              onClick={() => openDemoModal('Business')}
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] hover:from-[#5E3BF0] hover:to-[#4A2CD9] text-white text-xs font-bold shadow-md shadow-indigo-600/25 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Demo so'rash</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="hero" className="relative overflow-hidden pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/4 w-[620px] h-[420px] rounded-full bg-indigo-400/15 dark:bg-indigo-600/15 blur-[110px]" />
          <div className="absolute top-12 right-0 w-[520px] h-[420px] rounded-full bg-violet-400/15 dark:bg-violet-700/15 blur-[110px]" />
        </div>

        <div className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDEAFF] dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/30 text-[#5B3DF5] dark:text-indigo-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Korporativ HR platforma</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-slate-950 dark:text-white tracking-tight leading-[1.12]">
              Xodimlar, jarayonlar va samaradorlik — bitta tizimda
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              Kadrlar hisobi, Face ID davomati, ta'til, KPI, baholash va oylik hisobotlarni avtomatlashtiring. Kompaniyangiz HR jarayonlarini raqamlashtiring.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openDemoModal('Business')}
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] hover:from-[#5E3BF0] hover:to-[#4A2CD9] text-white text-sm font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
              >
                <span>Bepul demo so'rash</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="h-11 px-5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <span className="w-5 h-5 rounded-full bg-[#EDEAFF] dark:bg-indigo-500/20 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center">
                  <Play className="w-3 h-3 fill-current" />
                </span>
                <span>2 daqiqalik taqdimot</span>
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              {['Tez joriy etish', 'Xavfsiz va ishonchli', "Mahalliy qo'llab-quvvatlash"].map((txt) => (
                <span key={txt} className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#6C47FF] dark:text-indigo-400" />
                  <span>{txt}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right Hero Mockup */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-[610px]">
              <div className="absolute -top-6 right-10 w-52 h-64 rounded-[36px] bg-gradient-to-br from-indigo-300/35 via-violet-300/20 to-transparent dark:from-indigo-500/20 dark:to-transparent rotate-12 blur-[1px]" />
              <div className="absolute bottom-2 left-8 w-56 h-44 rounded-[32px] bg-gradient-to-tr from-indigo-200/45 via-purple-200/20 to-transparent dark:from-purple-500/15 dark:to-transparent -rotate-6 blur-[1px]" />
              <img
                src={loginHeroImg}
                alt="ecosHR Bosh sahifa va Face ID QR ilovasi"
                className="relative z-10 w-full h-auto object-contain drop-shadow-[0_22px_40px_rgba(79,70,229,0.16)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED BY STRIP */}
      <section className="border-y border-slate-200/70 dark:border-white/[0.06] bg-white/75 dark:bg-white/[0.02]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-6">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Bizga ishonishadi
          </span>
          <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-12 text-slate-500 dark:text-slate-400 font-extrabold text-sm tracking-tight">
            <span className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">ORIENT <span className="text-[10px] font-semibold text-slate-400">GROUP</span></span>
            <span className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">EuroGlass</span>
            <span className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">AgroInvest</span>
            <span className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">MEDUP <span className="text-[10px] font-semibold text-slate-400">ACADEMY</span></span>
            <span className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">ECOS <span className="text-[10px] font-semibold text-slate-400">TECH</span></span>
          </div>
        </div>
      </section>

      {/* FEATURES GRID (8 CARDS) */}
      <section id="features" className="py-16 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
              IMKONIYATLAR
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-2">
              HR jarayonlarining to'liq yechimi
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Kompaniyangiz ehtiyojiga mos, zamonaviy va qulay modullar.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Users, title: 'Xodimlar bazasi', desc: "Xodimlar ma'lumotlari, hujjatlar va lavozimlar" },
              { icon: Clock, title: 'Davomat', desc: 'Kirish-chiqish, smenalar va kechikish hisobotlari' },
              { icon: CalendarOff, title: "Ta'til va chiqishlar", desc: "Ta'til, xizmat safari va boshqa so'rovlar" },
              { icon: BarChart3, title: 'KPI va baholash', desc: "Samaradorlikni o'lchash va xodimlarni baholash" },
              { icon: FileSpreadsheet, title: 'Hisobotlar', desc: 'Tayyor analitik hisobotlar va eksport (Excel, PDF)' },
              { icon: KeyRound, title: 'Ruxsatlar va rollar', desc: 'Moslashuvchan kirish huquqlari va izolyatsiya' },
              { icon: Bell, title: 'Bildirishnomalar', desc: 'Telegram bot va real-vaqt WebSocket xabarlar' },
              { icon: Layers, title: 'Integratsiya', desc: 'Hikvision Face ID (ISUP 5.0), GPS, Telegram va API' }
            ].map((feat, idx) => {
              const IconComp = feat.icon;
              return (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] shadow-xs hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-all flex items-start gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EDEAFF] dark:bg-indigo-500/15 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{feat.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRODUCT MODULES CAROUSEL SHOWCASE */}
      <section id="modules" className="pb-16 lg:pb-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#EFEAFF] via-[#F4F1FF] to-[#E8ECFF] dark:from-[#14182B] dark:via-[#111526] dark:to-[#161B30] border border-indigo-200/50 dark:border-white/[0.08] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
            {/* Left Copy & Arrows */}
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold text-[#6C47FF] dark:text-indigo-400">
                Mahsulot ko'rinishi
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                Tizim ichidagi asosiy modullar
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Sodda va tushunarli interfeys. Komandangiz birinchi kundan boshlab samarali ishlaydi.
              </p>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx((prev) => (prev - 1 + MODULE_SLIDES.length) % MODULE_SLIDES.length)}
                  aria-label="Oldingi modul"
                  className="w-9 h-9 rounded-full bg-white dark:bg-white/[0.08] border border-slate-200 dark:border-white/[0.12] flex items-center justify-center text-slate-700 dark:text-white hover:border-[#6C47FF] transition-colors cursor-pointer shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx((prev) => (prev + 1) % MODULE_SLIDES.length)}
                  aria-label="Keyingi modul"
                  className="w-9 h-9 rounded-full bg-white dark:bg-white/[0.08] border border-slate-200 dark:border-white/[0.12] flex items-center justify-center text-slate-700 dark:text-white hover:border-[#6C47FF] transition-colors cursor-pointer shadow-xs"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="ml-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  {activeSlide.title} ({activeSlideIdx + 1}/{MODULE_SLIDES.length})
                </span>
              </div>
            </div>

            {/* Right Interactive UI Card Preview */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-white dark:bg-[#0D1220] border border-slate-200/80 dark:border-white/[0.1] shadow-2xl shadow-indigo-900/10 overflow-hidden">
                <div className="flex">
                  {/* Mini dark sidebar */}
                  <div className="hidden sm:flex flex-col w-36 bg-[#1C1B44] text-white p-4 gap-2 shrink-0">
                    <div className="flex items-center gap-2 font-extrabold text-sm pb-3 border-b border-white/10">
                      <ShieldCheck className="w-4 h-4 text-indigo-300" />
                      <span>ecosHR</span>
                    </div>
                    {MODULE_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlideIdx(idx)}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          activeSlideIdx === idx ? 'bg-[#6C47FF] text-white' : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {s.title}
                      </button>
                    ))}
                  </div>

                  {/* Main Preview Table */}
                  <div className="flex-1 p-5">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 dark:border-white/[0.08]">
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                          {activeSlide.title}
                        </h3>
                        <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                          {activeSlide.badge}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDemoModal('Business')}
                        className="px-3 py-1.5 rounded-lg bg-[#6C47FF] text-white text-[11px] font-bold cursor-pointer"
                      >
                        + Sinab ko'rish
                      </button>
                    </div>

                    <div className="space-y-2">
                      {activeSlide.rows.map((row, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-12 items-center gap-2 px-3 py-2 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] text-xs"
                        >
                          <div className="col-span-5 font-bold text-slate-900 dark:text-white truncate">
                            {row.name}
                          </div>
                          <div className="col-span-3 text-slate-500 dark:text-slate-400 truncate text-[11px]">
                            {row.role}
                          </div>
                          <div className="col-span-2 text-slate-500 dark:text-slate-400 truncate text-[11px]">
                            {row.dept}
                          </div>
                          <div className="col-span-2 text-right">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                              {row.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY ECOSHR + STATS BAR */}
      <section className="py-10">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
              AFZALLIKLAR
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-2">
              Nega aynan ecosHR?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              { icon: Zap, title: 'Samaradorlik', desc: 'HR jarayonlari 70% gacha tezlashadi' },
              { icon: Lock, title: 'Ishonchlilik', desc: "Ma'lumotlaringiz xavfsiz va izolyatsiyada saqlanadi" },
              { icon: SlidersHorizontal, title: 'Moslashuvchanlik', desc: "Har qanday biznes o'lchamiga mos yechim" },
              { icon: Headphones, title: "Mahalliy qo'llab-quvvatlash", desc: "O'zbek tilida tezkor yordam va joriy etish" }
            ].map((b, idx) => {
              const IconComp = b.icon;
              return (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EDEAFF] dark:bg-indigo-500/15 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{b.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{b.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Stats Strip */}
          <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] px-6 py-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 shadow-xs">
            {[
              { icon: Building2, val: '500+', label: 'Kompaniya' },
              { icon: UserCheck, val: '50 000+', label: 'Faol foydalanuvchi' },
              { icon: Puzzle, val: '10+', label: 'Integratsiya' },
              { icon: Activity, val: '99.9%', label: 'Uptime' },
              { icon: Headphones, val: '24/7', label: "Texnik qo'llab-quvvatlash" }
            ].map((st, idx) => {
              const IconComp = st.icon;
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F0ECFF] dark:bg-indigo-500/15 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-950 dark:text-white leading-none">{st.val}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{st.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING + TESTIMONIAL SPLIT */}
      <section id="pricing" className="py-14 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 cols: Pricing */}
          <div className="lg:col-span-8">
            <div className="text-center lg:text-left mb-7">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
                NARXLAR
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-1.5">
                Sizga mos tarifni tanlang
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Shaffof narxlar, yashirin to'lovlarsiz.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Starter */}
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between shadow-xs">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Starter</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Kichik jamoalar uchun</p>
                  <div className="mt-4 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                    <span className="text-2xl font-extrabold text-slate-950 dark:text-white">390 000</span>
                    <span className="text-xs text-slate-500 ml-1">so'm / oy</span>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    {['50 tagacha xodim', 'Asosiy HR modullari', "Email qo'llab-quvvatlash"].map((it) => (
                      <li key={it} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#6C47FF] shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => openDemoModal('Starter')}
                  className="mt-6 w-full h-10 rounded-xl border border-slate-200 dark:border-white/[0.12] hover:border-[#6C47FF] text-xs font-bold text-slate-800 dark:text-white transition-all cursor-pointer"
                >
                  Boshlash
                </button>
              </div>

              {/* Business (Popular) */}
              <div className="rounded-2xl bg-white dark:bg-[#111626] border-2 border-[#6C47FF] p-5 flex flex-col justify-between shadow-xl shadow-indigo-600/10 relative">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Business</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#6C47FF] text-white">
                      Eng ommabop
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">O'sib borayotgan kompaniyalar uchun</p>
                  <div className="mt-4 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                    <span className="text-2xl font-extrabold text-slate-950 dark:text-white">990 000</span>
                    <span className="text-xs text-slate-500 ml-1">so'm / oy</span>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    {['500 tagacha xodim', 'Barcha HR modullari', 'Face ID (ISUP 5.0) integratsiya', 'Ustuvor texnik yordam'].map((it) => (
                      <li key={it} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#6C47FF] shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => openDemoModal('Business')}
                  className="mt-6 w-full h-10 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] hover:from-[#5E3BF0] hover:to-[#4A2CD9] text-white text-xs font-bold shadow-md shadow-indigo-600/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>Boshlash</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Enterprise */}
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between shadow-xs">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Enterprise</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Yirik kompaniyalar uchun</p>
                  <div className="mt-4 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                    <span className="text-xl font-extrabold text-slate-950 dark:text-white">Individual narx</span>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    {['Cheksiz xodimlar', 'Maxsus integratsiyalar', 'Alohida SLA', 'Shaxsiy menejer'].map((it) => (
                      <li key={it} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#6C47FF] shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => openDemoModal('Enterprise')}
                  className="mt-6 w-full h-10 rounded-xl border border-slate-200 dark:border-white/[0.12] hover:border-[#6C47FF] text-xs font-bold text-slate-800 dark:text-white transition-all cursor-pointer"
                >
                  Bog'lanish
                </button>
              </div>
            </div>
          </div>

          {/* Right 4 cols: Testimonial */}
          <div className="lg:col-span-4 space-y-4">
            <div className="text-center lg:text-left">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
                MIJOZLAR FIKRI
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-1">
                Biz haqimizda nima deyishadi?
              </h3>
            </div>

            <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] p-6 shadow-sm space-y-5">
              <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed italic">
                "{activeTestimonial.quote}"
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6C47FF] to-[#4F46E5] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {activeTestimonial.author.split(' ').map((w) => w[0]).join('')}
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {activeTestimonial.author}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {activeTestimonial.role}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTestimonialIdx((p) => (p - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                    aria-label="Oldingi fikr"
                    className="w-7 h-7 rounded-full border border-slate-200 dark:border-white/[0.1] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTestimonialIdx((p) => (p + 1) % TESTIMONIALS.length)}
                    aria-label="Keyingi fikr"
                    className="w-7 h-7 rounded-full border border-slate-200 dark:border-white/[0.1] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5">
              {TESTIMONIALS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTestimonialIdx(idx)}
                  aria-label={`Fikr ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeTestimonialIdx === idx ? 'w-5 bg-[#6C47FF]' : 'w-1.5 bg-slate-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-12 lg:py-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
              TEZ-TEZ SO'RALADIGAN SAVOLLAR
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Savollaringiz bormi?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Eng ko'p beriladigan savollar va ularga qisqa javoblar.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-2.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#6C47FF]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-white/[0.05] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BOTTOM GRADIENT CTA */}
      <section className="pb-16 pt-4">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#5B3DF5] via-[#6C47FF] to-[#4338CA] px-6 sm:px-10 py-8 sm:py-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl shadow-indigo-600/20">
            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight max-w-md leading-snug">
              HR jarayonlaringizni bugunoq raqamlashtiring!
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 max-w-md leading-relaxed">
              Bepul 7 kunlik demo hisobini oching va ecosHR imkoniyatlarini amaliyotda sinab ko'ring.
            </p>
            <button
              type="button"
              onClick={() => openDemoModal('Business')}
              className="h-11 px-6 rounded-xl bg-white text-[#5B3DF5] hover:bg-indigo-50 text-xs sm:text-sm font-extrabold flex items-center gap-2 shrink-0 shadow-md transition-all cursor-pointer"
            >
              <span>Demo so'rash</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* DARK FOOTER */}
      <footer className="bg-[#12102B] text-slate-300 pt-14 pb-8">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#6C47FF] flex items-center justify-center text-white">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-white text-base leading-none">ecosHR</div>
                  <div className="text-[11px] text-slate-400 mt-1">Korporativ HR platforma</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-xs">
              <div className="font-bold text-white">Mahsulot</div>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => scrollTo('features')} className="hover:text-white cursor-pointer">Imkoniyatlar</button></li>
                <li><button type="button" onClick={() => scrollTo('modules')} className="hover:text-white cursor-pointer">Yechimlar</button></li>
                <li><button type="button" onClick={() => scrollTo('pricing')} className="hover:text-white cursor-pointer">Narxlar</button></li>
                <li>
                  <a href="/ecosHR.apk" className="inline-flex items-center gap-1 hover:text-white">
                    <Download className="w-3 h-3" /> Android APK
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-xs">
              <div className="font-bold text-white">Kompaniya</div>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => scrollTo('hero')} className="hover:text-white cursor-pointer">Biz haqimizda</button></li>
                <li><button type="button" onClick={onGoToLogin} className="hover:text-white cursor-pointer">Kabinetga kirish</button></li>
                <li><button type="button" onClick={() => openDemoModal('Enterprise')} className="hover:text-white cursor-pointer">Aloqa</button></li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-xs">
              <div className="font-bold text-white">Yordam</div>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => scrollTo('faq')} className="hover:text-white cursor-pointer">Qo'llanma</button></li>
                <li><button type="button" onClick={() => scrollTo('faq')} className="hover:text-white cursor-pointer">FAQ</button></li>
                <li><a href="https://t.me/ecosHR_bot" target="_blank" rel="noreferrer" className="hover:text-white">Telegram yordam</a></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2.5 text-xs">
              <div className="font-bold text-white">Aloqa</div>
              <ul className="space-y-2 text-slate-400">
                <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-indigo-400" /> +998 71 200 00 00</li>
                <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-indigo-400" /> info@ecoshr.uz</li>
                <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-indigo-400" /> Toshkent, O'zbekiston</li>
              </ul>
              <div className="flex items-center gap-2 pt-2">
                <a
                  href="https://t.me/ecosHR_bot"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Telegram"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#6C47FF] flex items-center justify-center text-white transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>© 2026 ecosHR. Barcha huquqlar himoyalangan.</span>
            <div className="flex items-center gap-5">
              <span>Maxfiylik siyosati</span>
              <span>Foydalanish shartlari</span>
            </div>
          </div>
        </div>
      </footer>

      {/* FREE DEMO / 7-DAY TRIAL REGISTRATION MODAL */}
      {isDemoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111624] border border-slate-200 dark:border-white/[0.1] shadow-2xl p-6 sm:p-7 relative">
            <button
              type="button"
              onClick={() => setIsDemoOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-500 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6C47FF] dark:text-indigo-400">
                7 kunlik bepul sinov • {selectedPlan}
              </span>
              <h3 className="text-xl font-extrabold text-slate-950 dark:text-white mt-1">
                Kompaniya hisobini ochish
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Alohida himoyalangan kompaniya muhiti avtomatik yaratiladi.
              </p>
            </div>

            {demoError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{demoError}</span>
              </div>
            )}

            {demoSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{demoSuccess}</span>
              </div>
            )}

            <form onSubmit={handleTrialSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Kompaniya nomi</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: Techno Soft MCHJ"
                  value={demoForm.companyName}
                  onChange={(e) => setDemoForm({ ...demoForm, companyName: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-sm focus:outline-none focus:border-[#6C47FF]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Admin login</label>
                  <input
                    type="text"
                    required
                    placeholder="admin"
                    value={demoForm.username}
                    onChange={(e) => setDemoForm({ ...demoForm, username: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-sm focus:outline-none focus:border-[#6C47FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Telefon raqam</label>
                  <input
                    type="text"
                    required
                    placeholder="+998 90 123 45 67"
                    value={demoForm.phone}
                    onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-sm focus:outline-none focus:border-[#6C47FF]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Parol</label>
                <input
                  type="password"
                  required
                  minLength={4}
                  placeholder="Kamida 4 ta belgi"
                  value={demoForm.password}
                  onChange={(e) => setDemoForm({ ...demoForm, password: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-sm focus:outline-none focus:border-[#6C47FF]"
                />
              </div>

              <button
                type="submit"
                disabled={demoLoading}
                className="w-full h-11 mt-2 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] text-white text-sm font-bold shadow-lg shadow-indigo-600/25 cursor-pointer disabled:opacity-60"
              >
                {demoLoading ? "Yaratilmoqda..." : "Hisobni ochish va kirish →"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2-MINUTE TOUR MODAL */}
      {isVideoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#111624] border border-slate-200 dark:border-white/[0.1] shadow-2xl p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setIsVideoOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-500 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-extrabold text-slate-950 dark:text-white">
              ecosHR — Qisqa tizim sharhi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5">
              Platformani ishga tushirish uchun 3 ta oddiy qadam:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {[
                { step: '01', title: 'Kompaniya oching', desc: '2 daqiqada alohida domen va admin hisobini yarating.' },
                { step: '02', title: 'Face ID ulang', desc: 'Hikvision terminalingizga 62.169.27.106:7670 ni kiriting.' },
                { step: '03', title: 'Avtomat boshqaring', desc: 'Real-vaqt davomat, tabel, oylik va Telegram xabarlari tayyor.' }
              ].map((s) => (
                <div key={s.step} className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08]">
                  <span className="text-xs font-extrabold text-[#6C47FF]">{s.step}</span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{s.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsVideoOpen(false);
                  openDemoModal('Business');
                }}
                className="h-10 px-5 rounded-xl bg-[#6C47FF] text-white text-xs font-bold cursor-pointer"
              >
                Bepul sinab ko'rish →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
