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
  Send,
  Globe,
  Menu,
  Search,
  Plus,
  LayoutDashboard,
  FileText
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { API_BASE } from '../services/api';
import StorageService from '../services/storage';
import loginHeroImg from '../assets/login-hero.png';

const LANDING_COPY = {
  uz: {
    navHome: 'Bosh sahifa',
    navFeatures: 'Imkoniyatlar',
    navSolutions: 'Yechimlar',
    navPricing: 'Narxlar',
    navFaq: 'Savollar',
    login: 'Kirish',
    requestDemo: "Demo so'rash",
    heroPill: 'Korporativ HR platforma',
    heroTitle: 'Xodimlar, jarayonlar va samaradorlik — bitta tizimda',
    heroDesc:
      "Kadrlar hisobi, Face ID davomati, ta'til, KPI, baholash va oylik hisobotlarni avtomatlashtiring. Kompaniyangiz HR jarayonlarini raqamlashtiring.",
    freeDemo: "Bepul demo so'rash",
    videoTour: '2 daqiqalik taqdimot',
    trustBadges: ['Tez joriy etish', 'Xavfsiz va ishonchli', "Mahalliy qo'llab-quvvatlash"],
    trustedBy: 'Bizga ishonishadi',
    featEyebrow: 'IMKONIYATLAR',
    featTitle: "HR jarayonlarining to'liq yechimi",
    featDesc: 'Kompaniyangiz ehtiyojiga mos, zamonaviy va qulay modullar.',
    modEyebrow: "Mahsulot ko'rinishi",
    modTitle: 'Tizim ichidagi asosiy modullar',
    modDesc: 'Sodda va tushunarli interfeys. Komandangiz birinchi kundan boshlab samarali ishlaydi.',
    whyEyebrow: 'AFZALLIKLAR',
    whyTitle: 'Nega aynan ecosHR?',
    priceEyebrow: 'NARXLAR',
    priceTitle: 'Sizga mos tarifni tanlang',
    priceDesc: "Shaffof narxlar, yashirin to'lovlarsiz.",
    popular: 'Eng ommabop',
    startBtn: 'Boshlash',
    contactBtn: "Bog'lanish",
    testEyebrow: 'MIJOZLAR FIKRI',
    testTitle: 'Biz haqimizda nima deyishadi?',
    faqEyebrow: "TEZ-TEZ SO'RALADIGAN SAVOLLAR",
    faqTitle: 'Savollaringiz bormi?',
    faqDesc: "Eng ko'p beriladigan savollar va ularga qisqa javoblar.",
    ctaTitle: 'HR jarayonlaringizni bugunoq raqamlashtiring!',
    ctaDesc: "Bepul 7 kunlik demo hisobini oching va ecosHR imkoniyatlarini amaliyotda sinab ko'ring.",
    footerSub: 'Korporativ HR platforma',
    colProduct: 'Mahsulot',
    colCompany: 'Kompaniya',
    colHelp: 'Yordam',
    colContact: 'Aloqa',
    copyright: '© 2026 ecosHR. Barcha huquqlar himoyalangan.',
    privacy: 'Maxfiylik siyosati',
    terms: 'Foydalanish shartlari'
  },
  ru: {
    navHome: 'Главная',
    navFeatures: 'Возможности',
    navSolutions: 'Решения',
    navPricing: 'Тарифы',
    navFaq: 'Вопросы',
    login: 'Войти',
    requestDemo: 'Запросить демо',
    heroPill: 'Корпоративная HR-платформа',
    heroTitle: 'Сотрудники, процессы и эффективность — в одной системе',
    heroDesc:
      'Автоматизируйте кадровый учет, Face ID посещаемость, отпуска, KPI, оценку и расчет зарплаты. Оцифруйте HR-процессы вашей компании.',
    freeDemo: 'Бесплатное демо',
    videoTour: 'Обзор за 2 минуты',
    trustBadges: ['Быстрое внедрение', 'Безопасность данных', 'Локальная поддержка 24/7'],
    trustedBy: 'Нам доверяют',
    featEyebrow: 'ВОЗМОЖНОСТИ',
    featTitle: 'Полное решение для HR-процессов',
    featDesc: 'Современные и удобные модули под задачи вашей компании.',
    modEyebrow: 'Интерфейс системы',
    modTitle: 'Ключевые модули платформы',
    modDesc: 'Простой и понятный интерфейс. Ваша команда начнет эффективно работать с первого дня.',
    whyEyebrow: 'ПРЕИМУЩЕСТВА',
    whyTitle: 'Почему выбирают ecosHR?',
    priceEyebrow: 'ТАРИФЫ',
    priceTitle: 'Выберите подходящий тариф',
    priceDesc: 'Прозрачные условия без скрытых платежей.',
    popular: 'Популярный',
    startBtn: 'Начать',
    contactBtn: 'Связаться',
    testEyebrow: 'ОТЗЫВЫ КЛИЕНТОВ',
    testTitle: 'Что говорят о нас?',
    faqEyebrow: 'ЧАСТЫЕ ВОПРОСЫ',
    faqTitle: 'Остались вопросы?',
    faqDesc: 'Краткие ответы на самые частые вопросы о внедрении.',
    ctaTitle: 'Оцифруйте HR-процессы уже сегодня!',
    ctaDesc: 'Откройте бесплатный 7-дневный доступ и протестируйте возможности ecosHR на практике.',
    footerSub: 'Корпоративная HR-платформа',
    colProduct: 'Продукт',
    colCompany: 'Компания',
    colHelp: 'Помощь',
    colContact: 'Контакты',
    copyright: '© 2026 ecosHR. Все права защищены.',
    privacy: 'Политика конфиденциальности',
    terms: 'Условия использования'
  },
  en: {
    navHome: 'Home',
    navFeatures: 'Features',
    navSolutions: 'Solutions',
    navPricing: 'Pricing',
    navFaq: 'FAQ',
    login: 'Sign in',
    requestDemo: 'Request demo',
    heroPill: 'Enterprise HR Platform',
    heroTitle: 'People, workflows and performance — in one system',
    heroDesc:
      'Automate employee records, Face ID attendance, leave requests, KPI reviews, and payroll reports in one modern cloud HR suite.',
    freeDemo: 'Start free trial',
    videoTour: '2-minute overview',
    trustBadges: ['Fast onboarding', 'Isolated & secure', 'Local support team'],
    trustedBy: 'Trusted by',
    featEyebrow: 'CAPABILITIES',
    featTitle: 'Complete end-to-end HR suite',
    featDesc: 'Modern, modular tools tailored to growing and enterprise teams.',
    modEyebrow: 'Product preview',
    modTitle: 'Core modules inside the platform',
    modDesc: 'Clean, intuitive interface so your HR team can be productive from day one.',
    whyEyebrow: 'WHY ECOSHR',
    whyTitle: 'Built for speed and accuracy',
    priceEyebrow: 'PRICING',
    priceTitle: 'Choose a plan that fits',
    priceDesc: 'Transparent monthly pricing with no hidden fees.',
    popular: 'Most popular',
    startBtn: 'Get started',
    contactBtn: 'Contact sales',
    testEyebrow: 'TESTIMONIALS',
    testTitle: 'What our customers say',
    faqEyebrow: 'FAQ',
    faqTitle: 'Have questions?',
    faqDesc: 'Quick answers to common setup and integration questions.',
    ctaTitle: 'Digitize your HR operations today!',
    ctaDesc: 'Launch a free 7-day company workspace and test ecosHR with your own team.',
    footerSub: 'Enterprise HR Platform',
    colProduct: 'Product',
    colCompany: 'Company',
    colHelp: 'Support',
    colContact: 'Contact',
    copyright: '© 2026 ecosHR. All rights reserved.',
    privacy: 'Privacy policy',
    terms: 'Terms of service'
  }
};

const MODULE_SLIDES = [
  {
    id: 'employees',
    title: 'Xodimlar',
    navLabel: 'Xodimlar bazasi',
    badge: 'Kadrlar moduli • 248 xodim',
    cta: "+ Xodim qo'shish",
    headers: ['F.I.Sh.', 'Lavozim', "Bo'lim", 'Holat'],
    rows: [
      { initials: 'AB', color: 'from-indigo-500 to-violet-600', name: 'Aliyev Bekzod', role: 'Dasturchi', dept: 'IT', status: 'Faol' },
      { initials: 'KD', color: 'from-pink-500 to-rose-600', name: 'Karimova Dildora', role: 'HR menejer', dept: 'HR', status: 'Faol' },
      { initials: 'IJ', color: 'from-amber-500 to-orange-600', name: 'Ismoilov Jahongir', role: 'Hisobchi', dept: 'Moliya', status: 'Faol' },
      { initials: 'YS', color: 'from-emerald-500 to-teal-600', name: 'Yusupov Sardor', role: 'PM menejer', dept: 'Operatsiya', status: 'Faol' }
    ]
  },
  {
    id: 'attendance',
    title: 'Davomat',
    navLabel: 'Face ID & Davomat',
    badge: 'ISUP 5.0 Real-vaqt • 231/248 ishda',
    cta: '+ Terminal ulash',
    headers: ['Xodim', 'Vaqt / Kirish', 'Manba', 'Holat'],
    rows: [
      { initials: 'RM', color: 'from-violet-500 to-purple-600', name: 'Rahimova Malika', role: '08:54 • Kirish', dept: 'Face ID #1', status: "O'z vaqtida" },
      { initials: 'SA', color: 'from-sky-500 to-blue-600', name: 'Saidov Akmal', role: '08:58 • Kirish', dept: 'Face ID #1', status: "O'z vaqtida" },
      { initials: 'DS', color: 'from-amber-500 to-red-500', name: 'Dedaxojayev Sh.', role: '09:07 • Kirish', dept: 'Face ID #2', status: '7 daq kech', warn: true },
      { initials: 'SN', color: 'from-emerald-500 to-green-600', name: 'Shokirova Nilufar', role: '08:45 • Kirish', dept: 'GPS ilova', status: 'Faol' }
    ]
  },
  {
    id: 'payroll',
    title: 'Hisobotlar',
    navLabel: 'Oylik & KPI',
    badge: 'Avtomatik tabel & Vedomost',
    cta: '+ Excel eksport',
    headers: ["Bo'lim", 'Xodimlar', 'Davomat', 'Holat'],
    rows: [
      { initials: 'IT', color: 'from-indigo-500 to-blue-600', name: 'Dasturlash va IT', role: '8 xodim', dept: '96.4%', status: 'Tasdiqlandi' },
      { initials: 'BX', color: 'from-emerald-500 to-teal-600', name: 'Buxgalteriya', role: '4 xodim', dept: '98.1%', status: 'Tasdiqlandi' },
      { initials: 'HR', color: 'from-purple-500 to-pink-600', name: 'Inson Resurslari', role: '3 xodim', dept: '99.0%', status: 'Tasdiqlandi' },
      { initials: 'LX', color: 'from-orange-500 to-amber-600', name: 'Logistika', role: '5 xodim', dept: '92.5%', status: 'Hisoblandi' }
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
  const t = LANDING_COPY[lang] || LANDING_COPY.uz;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Modals
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('Business');
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'terms' | null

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
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openDemoModal = (plan = 'Business') => {
    setMobileMenuOpen(false);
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
    <div className="min-h-screen w-full bg-[#F7F8FD] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors duration-200 selection:bg-indigo-600 selection:text-white">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#0B101B]/90 backdrop-blur-xl border-b border-slate-200/70 dark:border-white/[0.07]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6C47FF] to-[#4F46E5] flex items-center justify-center text-white shadow-md shadow-indigo-600/25">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[19px] font-extrabold tracking-tight text-slate-950 dark:text-white">
              ecosHR
            </span>
          </button>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-semibold text-slate-600 dark:text-slate-300">
            <button type="button" onClick={() => scrollTo('hero')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              {t.navHome}
            </button>
            <button type="button" onClick={() => scrollTo('features')} className="inline-flex items-center gap-1 hover:text-[#6C47FF] transition-colors cursor-pointer">
              <span>{t.navFeatures}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            <button type="button" onClick={() => scrollTo('modules')} className="inline-flex items-center gap-1 hover:text-[#6C47FF] transition-colors cursor-pointer">
              <span>{t.navSolutions}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>
            <button type="button" onClick={() => scrollTo('pricing')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              {t.navPricing}
            </button>
            <button type="button" onClick={() => scrollTo('faq')} className="hover:text-[#6C47FF] transition-colors cursor-pointer">
              {t.navFaq}
            </button>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Mavzuni almashtirish"
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 flex items-center justify-center hover:border-indigo-300 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="hidden sm:inline-flex items-center h-9 pl-2.5 pr-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-200">
              <Globe className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label="Til"
                className="bg-transparent text-xs font-bold cursor-pointer focus:outline-none pr-1 [&>option]:bg-white [&>option]:text-slate-900 dark:[&>option]:bg-slate-900 dark:[&>option]:text-white"
              >
                <option value="uz">UZ</option>
                <option value="ru">RU</option>
                <option value="en">EN</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onGoToLogin}
              className="h-9 px-3.5 sm:px-4 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-xs font-bold text-slate-800 dark:text-white transition-all cursor-pointer"
            >
              {t.login}
            </button>

            <button
              type="button"
              onClick={() => openDemoModal('Business')}
              className="hidden sm:inline-flex h-9 px-4 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] hover:from-[#5E3BF0] hover:to-[#4A2CD9] text-white text-xs font-bold shadow-md shadow-indigo-600/25 items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>{t.requestDemo}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menyu"
              className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0D1322] px-5 py-4 space-y-2">
            {[
              ['hero', t.navHome],
              ['features', t.navFeatures],
              ['modules', t.navSolutions],
              ['pricing', t.navPricing],
              ['faq', t.navFaq]
            ].map(([secId, label]) => (
              <button
                key={secId}
                type="button"
                onClick={() => scrollTo(secId)}
                className="block w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-white/[0.05]"
              >
                {label}
              </button>
            ))}
            <div className="pt-2 flex items-center gap-2">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label="Til"
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-xs font-bold"
              >
                <option value="uz">UZ</option>
                <option value="ru">RU</option>
                <option value="en">EN</option>
              </select>
              <button
                type="button"
                onClick={() => openDemoModal('Business')}
                className="flex-1 h-10 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <span>{t.requestDemo}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section id="hero" className="scroll-mt-20 relative overflow-hidden pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Clean soft ambient radial glow matching mockup */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 left-1/3 w-[700px] h-[440px] rounded-full bg-[#DDD6FE]/45 dark:bg-indigo-600/15 blur-[110px]" />
          <div className="absolute top-10 right-0 w-[560px] h-[440px] rounded-full bg-[#E0E7FF]/55 dark:bg-violet-700/15 blur-[110px]" />
        </div>

        <div className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDEAFF] dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/30 text-[#5B3DF5] dark:text-indigo-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.heroPill}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl xl:text-[44px] font-extrabold text-slate-950 dark:text-white tracking-tight leading-[1.12]">
              {t.heroTitle}
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
              {t.heroDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openDemoModal('Business')}
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] hover:from-[#5E3BF0] hover:to-[#4A2CD9] text-white text-sm font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
              >
                <span>{t.freeDemo}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="h-11 px-5 rounded-xl border border-slate-200/90 dark:border-white/[0.12] bg-white dark:bg-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <span className="w-5 h-5 rounded-full bg-[#EDEAFF] dark:bg-indigo-500/20 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center">
                  <Play className="w-3 h-3 fill-current" />
                </span>
                <span>{t.videoTour}</span>
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.trustBadges.map((txt) => (
                <span key={txt} className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-[#EDEAFF] dark:bg-indigo-500/20 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>{txt}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right Hero Mockup */}
          <div className="lg:col-span-7 relative flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-[660px] rounded-3xl dark:bg-white/[0.03] dark:p-4 dark:border dark:border-white/[0.06]">
              <img
                src={loginHeroImg}
                alt="ecosHR Bosh sahifa va Face ID QR ilovasi"
                className="relative z-10 w-full h-auto object-contain drop-shadow-[0_24px_45px_rgba(79,70,229,0.16)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED BY STRIP */}
      <section className="border-y border-slate-200/70 dark:border-white/[0.06] bg-white/80 dark:bg-white/[0.02]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-5">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0">
            {t.trustedBy}
          </span>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-9 gap-y-3 text-slate-500 dark:text-slate-400 font-extrabold text-sm tracking-tight">
            <span className="inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity">
              <Building2 className="w-4 h-4 text-slate-400" />
              ORIENT <span className="text-[10px] font-semibold text-slate-400">GROUP</span>
            </span>
            <span className="inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity">
              <Layers className="w-4 h-4 text-indigo-400" />
              EuroGlass
            </span>
            <span className="inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity">
              <Activity className="w-4 h-4 text-emerald-500" />
              AgroInvest
            </span>
            <span className="inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity">
              <ShieldCheck className="w-4 h-4 text-violet-500" />
              MEDUP <span className="text-[10px] font-semibold text-slate-400">ACADEMY</span>
            </span>
            <span className="inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity">
              <Zap className="w-4 h-4 text-[#6C47FF]" />
              ECOS <span className="text-[10px] font-semibold text-slate-400">TECH</span>
            </span>
          </div>
        </div>
      </section>

      {/* FEATURES GRID (8 CARDS) */}
      <section id="features" className="scroll-mt-20 py-16 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-11">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
              {t.featEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-2">
              {t.featTitle}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              {t.featDesc}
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
                  className="h-full p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] shadow-sm hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-all flex items-start gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EFEAFF] dark:bg-indigo-500/15 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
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
      <section id="modules" className="scroll-mt-20 pb-16 lg:pb-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#EEE9FF] via-[#F4F1FF] to-[#E6EAFF] dark:from-[#14182B] dark:via-[#111526] dark:to-[#161B30] border border-indigo-200/60 dark:border-white/[0.08] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden relative">
            {/* Left Copy & Arrows */}
            <div className="lg:col-span-4 space-y-4 relative z-10">
              <span className="text-xs font-bold text-[#6C47FF] dark:text-indigo-400">
                {t.modEyebrow}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-tight">
                {t.modTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.modDesc}
              </p>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx((prev) => (prev - 1 + MODULE_SLIDES.length) % MODULE_SLIDES.length)}
                  aria-label="Oldingi modul"
                  className="w-9 h-9 rounded-full bg-white dark:bg-white/[0.08] border border-slate-200 dark:border-white/[0.12] flex items-center justify-center text-slate-700 dark:text-white hover:border-[#6C47FF] transition-colors cursor-pointer shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx((prev) => (prev + 1) % MODULE_SLIDES.length)}
                  aria-label="Keyingi modul"
                  className="w-9 h-9 rounded-full bg-white dark:bg-white/[0.08] border border-slate-200 dark:border-white/[0.12] flex items-center justify-center text-slate-700 dark:text-white hover:border-[#6C47FF] transition-colors cursor-pointer shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5 ml-2">
                  {MODULE_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      aria-label={s.navLabel}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        activeSlideIdx === idx ? 'w-5 bg-[#6C47FF]' : 'w-1.5 bg-indigo-300 dark:bg-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Interactive UI Triptych Preview */}
            <div className="lg:col-span-8 relative">
              {/* Decorative flanking preview peek cards on desktop */}
              <div className="hidden xl:block absolute -left-8 top-6 bottom-6 w-36 rounded-2xl bg-white/70 dark:bg-[#0D1220]/70 border border-white dark:border-white/[0.06] shadow-lg p-3 -rotate-3 pointer-events-none select-none">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 mb-2">Ta&apos;til arizalari</div>
                <div className="space-y-1.5">
                  <div className="h-2 w-20 rounded bg-indigo-200/70 dark:bg-indigo-500/20" />
                  <div className="h-2 w-16 rounded bg-slate-200/80 dark:bg-white/10" />
                  <div className="h-6 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/60 dark:border-emerald-500/20" />
                  <div className="h-6 rounded-lg bg-slate-50 dark:bg-white/[0.03]" />
                </div>
              </div>

              <div className="hidden xl:block absolute -right-8 top-6 bottom-6 w-36 rounded-2xl bg-white/70 dark:bg-[#0D1220]/70 border border-white dark:border-white/[0.06] shadow-lg p-3 rotate-3 pointer-events-none select-none">
                <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300 mb-2">Hisobotlar</div>
                <div className="flex items-end gap-1.5 h-20 pt-3">
                  <div className="w-4 h-7 rounded-t bg-indigo-300/70 dark:bg-indigo-500/30" />
                  <div className="w-4 h-12 rounded-t bg-indigo-500/80" />
                  <div className="w-4 h-9 rounded-t bg-violet-400/80" />
                  <div className="w-4 h-14 rounded-t bg-[#6C47FF]" />
                </div>
              </div>

              {/* Main Interactive Window */}
              <div className="relative z-10 rounded-2xl bg-white dark:bg-[#0D1220] border border-slate-200/90 dark:border-white/[0.1] shadow-2xl shadow-indigo-950/10 overflow-hidden">
                {/* Top App Chrome */}
                <div className="h-10 px-4 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-white/[0.02]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-[10px] text-slate-400 w-48">
                    <Search className="w-3 h-3" />
                    <span>Qidiruv...</span>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    {activeSlide.badge}
                  </span>
                </div>

                <div className="flex">
                  {/* Mini dark sidebar */}
                  <div className="hidden sm:flex flex-col w-36 bg-[#1C1B44] text-white p-3.5 gap-1.5 shrink-0">
                    <div className="flex items-center gap-2 font-extrabold text-sm pb-2.5 mb-1 border-b border-white/10">
                      <ShieldCheck className="w-4 h-4 text-indigo-300" />
                      <span>ecosHR</span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-slate-400">
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span>Bosh sahifa</span>
                    </div>
                    {MODULE_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlideIdx(idx)}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                          activeSlideIdx === idx ? 'bg-[#6C47FF] text-white shadow-sm' : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {s.id === 'employees' ? (
                          <Users className="w-3.5 h-3.5 shrink-0" />
                        ) : s.id === 'attendance' ? (
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="truncate">{s.title}</span>
                      </button>
                    ))}
                  </div>

                  {/* Main Table Content */}
                  <div className="flex-1 p-4 sm:p-5 min-w-0">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-2">
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                        {activeSlide.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => openDemoModal('Business')}
                        className="px-3 py-1.5 rounded-lg bg-[#6C47FF] hover:bg-[#5B3DF5] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{activeSlide.cta.replace('+ ', '')}</span>
                      </button>
                    </div>

                    {/* Table Column Headers */}
                    <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1.05fr)_minmax(0,0.85fr)_auto] items-center gap-3 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-white/[0.06]">
                      <span>{activeSlide.headers[0]}</span>
                      <span>{activeSlide.headers[1]}</span>
                      <span>{activeSlide.headers[2]}</span>
                      <span className="text-right">{activeSlide.headers[3]}</span>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                      {activeSlide.rows.map((row, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1.05fr)_minmax(0,0.85fr)_auto] items-center gap-3 px-3 py-2.5 text-xs hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full bg-gradient-to-br ${row.color} text-white text-[9px] font-extrabold flex items-center justify-center shrink-0`}
                            >
                              {row.initials}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white truncate">
                              {row.name}
                            </span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 truncate text-[11px]">
                            {row.role}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 truncate text-[11px]">
                            {row.dept}
                          </div>
                          <div className="text-right">
                            <span
                              className={`inline-block whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                row.warn
                                  ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                                  : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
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
      <section className="py-10 lg:py-12">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
              {t.whyEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-2">
              {t.whyTitle}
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
                <div key={idx} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#EFEAFF] dark:bg-indigo-500/15 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0">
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
          <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] px-6 py-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-100 dark:lg:divide-white/[0.06] shadow-sm">
            {[
              { icon: Building2, val: '500+', label: 'Kompaniya' },
              { icon: UserCheck, val: '50 000+', label: 'Faol foydalanuvchi' },
              { icon: Puzzle, val: '10+', label: 'Integratsiya' },
              { icon: Activity, val: '99.9%', label: 'Uptime' },
              { icon: Headphones, val: '24/7', label: "Texnik qo'llab-quvvatlash", spanFullMobile: true }
            ].map((st, idx) => {
              const IconComp = st.icon;
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-start lg:justify-center gap-3 lg:px-4 ${
                    st.spanFullMobile ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#F0ECFF] dark:bg-indigo-500/15 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-950 dark:text-white leading-none tabular-nums">
                      {st.val}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{st.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING + TESTIMONIAL SPLIT */}
      <section id="pricing" className="scroll-mt-20 py-14 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 cols: Pricing */}
          <div className="lg:col-span-8">
            <div className="text-center lg:text-left mb-7">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
                {t.priceEyebrow}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-1.5">
                {t.priceTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t.priceDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {/* Starter */}
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between shadow-sm">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Starter</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Kichik jamoalar uchun</p>
                  <div className="mt-4 pb-4 min-h-[52px] flex items-baseline border-b border-slate-100 dark:border-white/[0.06]">
                    <span className="text-2xl font-extrabold text-slate-950 dark:text-white tabular-nums">390 000</span>
                    <span className="text-xs text-slate-500 ml-1">so&apos;m / oy</span>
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
                  {t.startBtn}
                </button>
              </div>

              {/* Business (Popular) */}
              <div className="rounded-2xl bg-white dark:bg-[#111626] border-2 border-[#6C47FF] p-5 flex flex-col justify-between shadow-xl shadow-indigo-600/12 relative">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Business</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#6C47FF] text-white shrink-0">
                      {t.popular}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">O&apos;sib borayotgan kompaniyalar uchun</p>
                  <div className="mt-4 pb-4 min-h-[52px] flex items-baseline border-b border-slate-100 dark:border-white/[0.06]">
                    <span className="text-2xl font-extrabold text-slate-950 dark:text-white tabular-nums">990 000</span>
                    <span className="text-xs text-slate-500 ml-1">so&apos;m / oy</span>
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
                  <span>{t.startBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Enterprise */}
              <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between shadow-sm">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Enterprise</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Yirik kompaniyalar uchun</p>
                  <div className="mt-4 pb-4 min-h-[52px] flex items-baseline border-b border-slate-100 dark:border-white/[0.06]">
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
                  {t.contactBtn}
                </button>
              </div>
            </div>
          </div>

          {/* Right 4 cols: Testimonial */}
          <div className="lg:col-span-4 space-y-4">
            <div className="text-center lg:text-left">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
                {t.testEyebrow}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight mt-1">
                {t.testTitle}
              </h3>
            </div>

            <div className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] p-6 shadow-sm space-y-4 relative overflow-hidden">
              <div className="text-4xl font-serif leading-none text-[#6C47FF]/25 dark:text-indigo-400/30 select-none">
                &ldquo;
              </div>
              <p className="-mt-3 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeTestimonial.quote}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6C47FF] to-[#4F46E5] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {activeTestimonial.author.split(' ').map((w) => w[0]).join('')}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                      {activeTestimonial.author}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {activeTestimonial.role}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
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
      <section id="faq" className="scroll-mt-20 py-12 lg:py-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6C47FF] dark:text-indigo-400">
              {t.faqEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              {t.faqTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {t.faqDesc}
            </p>
          </div>

          <div className="lg:col-span-8 space-y-2.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] overflow-hidden shadow-xs"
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
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#5B3DF5] via-[#6C47FF] to-[#4338CA] px-6 sm:px-10 py-8 sm:py-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl shadow-indigo-600/20">
            <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
            <h2 className="relative z-10 text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight max-w-md leading-snug">
              {t.ctaTitle}
            </h2>
            <p className="relative z-10 text-xs sm:text-sm text-indigo-100 max-w-md leading-relaxed">
              {t.ctaDesc}
            </p>
            <button
              type="button"
              onClick={() => openDemoModal('Business')}
              className="relative z-10 h-11 px-6 rounded-xl bg-white text-[#5B3DF5] hover:bg-indigo-50 text-xs sm:text-sm font-extrabold flex items-center gap-2 shrink-0 shadow-md transition-all cursor-pointer"
            >
              <span>{t.requestDemo}</span>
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
                  <div className="text-[11px] text-slate-400 mt-1">{t.footerSub}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-xs">
              <div className="font-bold text-white">{t.colProduct}</div>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => scrollTo('features')} className="hover:text-white cursor-pointer">{t.navFeatures}</button></li>
                <li><button type="button" onClick={() => scrollTo('modules')} className="hover:text-white cursor-pointer">{t.navSolutions}</button></li>
                <li><button type="button" onClick={() => scrollTo('pricing')} className="hover:text-white cursor-pointer">{t.navPricing}</button></li>
                <li>
                  <a href="/ecosHR.apk" className="inline-flex items-center gap-1 hover:text-white">
                    <Download className="w-3 h-3" /> Android APK
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-xs">
              <div className="font-bold text-white">{t.colCompany}</div>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => scrollTo('hero')} className="hover:text-white cursor-pointer">{t.navHome}</button></li>
                <li><button type="button" onClick={onGoToLogin} className="hover:text-white cursor-pointer">{t.login}</button></li>
                <li><button type="button" onClick={() => openDemoModal('Enterprise')} className="hover:text-white cursor-pointer">{t.contactBtn}</button></li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-xs">
              <div className="font-bold text-white">{t.colHelp}</div>
              <ul className="space-y-2 text-slate-400">
                <li><button type="button" onClick={() => scrollTo('faq')} className="hover:text-white cursor-pointer">Qo&apos;llanma</button></li>
                <li><button type="button" onClick={() => scrollTo('faq')} className="hover:text-white cursor-pointer">FAQ</button></li>
                <li><a href="https://t.me/ecosHR_bot" target="_blank" rel="noreferrer" className="hover:text-white">Telegram yordam</a></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2.5 text-xs">
              <div className="font-bold text-white">{t.colContact}</div>
              <ul className="space-y-2 text-slate-400">
                <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-indigo-400" /> +998 71 200 00 00</li>
                <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-indigo-400" /> info@ecoshr.uz</li>
                <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-indigo-400" /> Toshkent, O&apos;zbekiston</li>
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
            <span>{t.copyright}</span>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-slate-300 cursor-pointer">
                {t.privacy}
              </button>
              <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-slate-300 cursor-pointer">
                {t.terms}
              </button>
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
                {demoLoading ? 'Yaratilmoqda...' : 'Hisobni ochish va kirish →'}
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
                Bepul sinab ko&apos;rish →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEGAL INFO MODAL */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111624] border border-slate-200 dark:border-white/[0.1] shadow-2xl p-6 sm:p-7 relative">
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-500 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
              {legalModal === 'privacy' ? t.privacy : t.terms}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
              {legalModal === 'privacy'
                ? "ecosHR platformasida har bir kompaniyaning xodim ma'lumotlari, Face ID terminallari va biometrik yozuvlari alohida izolyatsiyalangan muhitda SSL shifrlash orqali saqlanadi va uchinchi shaxslarga uzatilmaydi."
                : "ecosHR SaaS xizmati korporativ HR, davomat va ish haqi jarayonlarini boshqarish uchun mo'ljallangan. Sinov davri (7 kun) yakunlangach, tanlangan tarif asosida xizmat davom ettiriladi."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
