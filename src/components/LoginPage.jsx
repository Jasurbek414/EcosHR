import React, { useState } from 'react';
import {
  Building2,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sun,
  Moon,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Users,
  CalendarDays,
  BarChart3,
  ChevronDown,
  Download
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { AuthService } from '../services/auth';
import loginHeroImg from '../assets/login-hero.png';

const LOGIN_COPY = {
  uz: {
    brandSub: "Xodimlar, jarayonlar va samaradorlik — bitta tizimda",
    eyebrow: "HR boshqaruv platformasi",
    heroTitle1: "Kadrlar, ish va",
    heroTitle2: "jarayonlar nazorati",
    heroDesc: "Xodimlar, davomat, ta'til, KPI va hisobotlarni bitta zamonaviy tizimda boshqaring.",
    feat1Title: "Xodimlar boshqaruvi",
    feat1Desc: "Kadrlar ma'lumotlari, lavozim va bo'limlar",
    feat2Title: "Davomat va ta'til",
    feat2Desc: "Ish vaqti, kirish-chiqish, ta'til so'rovlar",
    feat3Title: "Hisobot va tahlil",
    feat3Desc: "Samaradorlik, KPI va statistikalar",
    cardTitle: "Tizimga kirish",
    cardSubtitle: "Korporativ HR platformasiga xush kelibsiz",
    domainLabel: "Kompaniya identifikatori",
    userLabel: "Foydalanuvchi nomi",
    passLabel: "Parol",
    remember: "Meni eslab qolish",
    forgot: "Parolni unutdingizmi?",
    submit: "Tizimga kirish",
    checking: "Tekshirilmoqda...",
    ssoDivider: "Yoki SSO orqali kirish",
    ssoBtn: "Microsoft (SSO)",
    ssoInfo: "Microsoft SSO korporativ administrator tomonidan ulanmagan — kompaniya logini bilan kiring.",
    forgotInfo: "Parolni tiklash uchun kompaniyangiz HR administratoriga murojaat qiling.",
    successMsg: "Muvaffaqiyatli! Boshqaruv paneli yuklanmoqda...",
    footerCopy: "© 2026 ecosHR. Barcha huquqlar himoyalangan.",
    sslBadge: "SSL himoya",
    version: "Ver. 1.0.0"
  },
  ru: {
    brandSub: "Сотрудники, процессы и эффективность — в одной системе",
    eyebrow: "Платформа управления HR",
    heroTitle1: "Контроль кадров,",
    heroTitle2: "работы и процессов",
    heroDesc: "Управляйте сотрудниками, посещаемостью, отпусками, KPI и отчётами в одной современной системе.",
    feat1Title: "Управление персоналом",
    feat1Desc: "Данные сотрудников, должности и отделы",
    feat2Title: "Посещаемость и отпуска",
    feat2Desc: "Рабочее время, проходы, заявки на отпуск",
    feat3Title: "Отчёты и аналитика",
    feat3Desc: "Эффективность, KPI и статистика",
    cardTitle: "Вход в систему",
    cardSubtitle: "Добро пожаловать в корпоративную HR-платформу",
    domainLabel: "Идентификатор компании",
    userLabel: "Имя пользователя",
    passLabel: "Пароль",
    remember: "Запомнить меня",
    forgot: "Забыли пароль?",
    submit: "Войти в систему",
    checking: "Проверка...",
    ssoDivider: "Или войти через SSO",
    ssoBtn: "Microsoft (SSO)",
    ssoInfo: "Microsoft SSO не настроен администратором компании — используйте логин и пароль.",
    forgotInfo: "Для сброса пароля обратитесь к HR-администратору вашей компании.",
    successMsg: "Успешно! Загрузка панели управления...",
    footerCopy: "© 2026 ecosHR. Все права защищены.",
    sslBadge: "SSL защита",
    version: "Ver. 1.0.0"
  },
  en: {
    brandSub: "People, workflows, and performance — in one system",
    eyebrow: "HR Management Platform",
    heroTitle1: "Workforce, operations",
    heroTitle2: "and process control",
    heroDesc: "Manage employees, attendance, leave requests, KPIs, and analytics in one modern workspace.",
    feat1Title: "People Directory",
    feat1Desc: "Employee records, roles, and departments",
    feat2Title: "Attendance & Leave",
    feat2Desc: "Working hours, access logs, leave requests",
    feat3Title: "Reports & Analytics",
    feat3Desc: "Performance metrics, KPIs, and insights",
    cardTitle: "Sign in",
    cardSubtitle: "Welcome to the corporate HR platform",
    domainLabel: "Company ID",
    userLabel: "Username",
    passLabel: "Password",
    remember: "Remember me",
    forgot: "Forgot password?",
    submit: "Sign in",
    checking: "Verifying...",
    ssoDivider: "Or sign in with SSO",
    ssoBtn: "Microsoft (SSO)",
    ssoInfo: "Microsoft SSO is not enabled by your company administrator yet — sign in with your credentials.",
    forgotInfo: "Please contact your company HR administrator to reset your password.",
    successMsg: "Success! Loading your dashboard...",
    footerCopy: "© 2026 ecosHR. All rights reserved.",
    sslBadge: "SSL Secured",
    version: "Ver. 1.0.0"
  }
};

export default function LoginPage({ onLoginSuccess, onBackToLanding }) {
  const { theme, toggleTheme } = useTheme();

  const [lang, setLang] = useState('uz');
  const [domain, setDomain] = useState(() => {
    return localStorage.getItem('ecoshr_auth_domain') || 'orient-tech';
  });
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('ecoshr_auth_user') || 'admin';
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const t = LOGIN_COPY[lang] || LOGIN_COPY.uz;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setIsLoading(true);

    try {
      const result = await AuthService.login({
        domain,
        username,
        password,
        rememberMe
      });

      if (!result.success) {
        setIsLoading(false);
        setErrorMessage(result.error || "Login yoki parol noto'g'ri!");
        return;
      }

      setIsSuccess(true);
      setTimeout(() => {
        setIsLoading(false);
        if (onLoginSuccess) {
          onLoginSuccess(result.session);
        }
      }, 300);
    } catch {
      setIsLoading(false);
      setErrorMessage("Tizimga ulanishda kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.");
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[#F4F5FB] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 relative overflow-x-hidden transition-colors duration-200">
      {/* Atmospheric soft radial gradients */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/3 w-[700px] h-[500px] rounded-full bg-indigo-400/15 dark:bg-indigo-600/15 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[520px] h-[420px] rounded-full bg-violet-400/15 dark:bg-violet-700/15 blur-[110px]" />
      </div>

      {/* Top Header */}
      <header className="relative z-20 w-full max-w-[1320px] mx-auto px-5 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-4">
        <div
          onClick={() => onBackToLanding?.()}
          role={onBackToLanding ? 'button' : undefined}
          tabIndex={onBackToLanding ? 0 : undefined}
          onKeyDown={(e) => {
            if (onBackToLanding && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onBackToLanding();
            }
          }}
          className={`flex items-center gap-3.5 ${onBackToLanding ? 'cursor-pointer group' : ''}`}
          title={onBackToLanding ? 'Bosh sahifaga qaytish' : undefined}
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6C47FF] to-[#4F46E5] flex items-center justify-center text-white shadow-lg shadow-indigo-600/25 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xl sm:text-[22px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                ecosHR
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/90 dark:bg-indigo-500/15 text-slate-600 dark:text-indigo-300 border border-slate-200/80 dark:border-indigo-500/25 shadow-2xs">
                ENTERPRISE CLOUD
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
              {t.brandSub}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/70 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-sm backdrop-blur transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {lang === 'ru' ? 'Главная' : lang === 'en' ? 'Home' : 'Bosh sahifa'}
            </button>
          )}
          <button
            onClick={toggleTheme}
            type="button"
            aria-label="Mavzuni o'zgartirish"
            className="w-10 h-10 rounded-xl bg-white/90 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.1] text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white flex items-center justify-center shadow-2xs transition-all cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-500" />}
          </button>

          <div className="relative">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label="Tilni tanlash"
              className="appearance-none h-10 pl-3.5 pr-8 rounded-xl bg-white/90 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.1] text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              <option value="uz">O'zbek</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 py-4 lg:py-6 flex-1 flex items-center">
        {/* Desktop Seamless Hero Illustration aligned exactly like reference mockup */}
        <div
          aria-hidden="true"
          className="hidden lg:flex items-center justify-center pointer-events-none select-none absolute lg:left-[265px] lg:right-[410px] xl:left-[295px] xl:right-[435px] top-1/2 -translate-y-[42%] z-10"
        >
          {/* Soft ambient lavender tilted backdrop shapes behind laptop */}
          <div className="relative w-full max-w-[590px] xl:max-w-[640px]">
            <div className="absolute -top-6 right-16 w-48 h-64 rounded-[36px] bg-gradient-to-br from-indigo-300/30 via-violet-300/20 to-transparent dark:from-indigo-500/20 dark:to-transparent rotate-12 blur-[1px]" />
            <div className="absolute bottom-2 left-12 w-56 h-44 rounded-[32px] bg-gradient-to-tr from-indigo-200/40 via-purple-200/20 to-transparent dark:from-purple-500/15 dark:to-transparent -rotate-6 blur-[1px]" />
            <img
              src={loginHeroImg}
              alt=""
              className="relative z-10 w-full h-auto object-contain drop-shadow-[0_18px_36px_rgba(79,70,229,0.14)]"
            />
          </div>
        </div>

        <div className="relative z-20 w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          {/* Left Hero Showcase */}
          <section className="w-full lg:max-w-[500px] flex flex-col justify-center">
            <div className="inline-flex items-center gap-2.5 mb-3.5">
              <span className="w-6 h-[2.5px] rounded-full bg-[#6C47FF]" />
              <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-indigo-300">
                {t.eyebrow}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl xl:text-[44px] font-extrabold text-slate-950 dark:text-white tracking-tight leading-[1.12] max-w-lg">
              {t.heroTitle1}
              <br />
              {t.heroTitle2}
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 mt-3.5 max-w-[360px] leading-relaxed">
              {t.heroDesc}
            </p>

            {/* Clean borderless feature rows matching reference mockup */}
            <div className="mt-7 max-w-[285px] xl:max-w-[300px] space-y-4 relative z-20">
              {[
                { icon: Users, title: t.feat1Title, desc: t.feat1Desc },
                { icon: CalendarDays, title: t.feat2Title, desc: t.feat2Desc },
                { icon: BarChart3, title: t.feat3Title, desc: t.feat3Desc }
              ].map((item, idx) => {
                const IconComp = item.icon;
                return (
                  <div key={idx} className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#EDEAFF] dark:bg-indigo-500/15 text-[#6C47FF] dark:text-indigo-300 flex items-center justify-center shrink-0 shadow-2xs">
                      <IconComp className="w-[18px] h-[18px]" />
                    </div>
                    <div className="min-w-0 pt-0.5">
                      <div className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile/Tablet Hero Illustration */}
            <div className="lg:hidden mt-6 max-w-md mx-auto">
              <img
                src={loginHeroImg}
                alt="ecosHR Dashboard & Mobile App"
                className="w-full h-auto object-contain select-none drop-shadow-[0_14px_28px_rgba(79,70,229,0.14)]"
              />
            </div>
          </section>

          {/* Right Login Card */}
          <section className="w-full lg:w-[400px] xl:w-[420px] shrink-0 flex justify-center lg:justify-end relative z-20">
            <div className="w-full max-w-[420px] bg-white/95 dark:bg-[#111624]/95 border border-slate-200/80 dark:border-white/[0.09] rounded-3xl p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(79,70,229,0.16)] dark:shadow-black/60 backdrop-blur-xl relative overflow-hidden">
              {/* Top gradient bar */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#6C47FF] via-[#6366F1] to-[#22D3EE]" />

              <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                  {t.cardTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {t.cardSubtitle}
                </p>
              </div>

              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="font-medium">{errorMessage}</span>
                </div>
              )}

              {infoMessage && (
                <div className="mb-4 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-medium">
                  {infoMessage}
                </div>
              )}

              {isSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.successMsg}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Company Domain */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.domainLabel}
                  </label>
                  <div className="relative flex items-center">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      placeholder="orient-tech"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      className="w-full h-11 pl-10 pr-24 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-[#FAFAFC] dark:bg-white/[0.03] text-slate-900 dark:text-white text-sm outline-none focus:bg-white dark:focus:bg-white/[0.05] focus:border-[#6C47FF] focus:ring-3 focus:ring-indigo-500/15 transition-all font-medium"
                    />
                    <span className="absolute right-3.5 text-xs text-slate-400 select-none pointer-events-none font-medium">
                      .ecoshr.uz
                    </span>
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.userLabel}
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      placeholder="admin"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-[#FAFAFC] dark:bg-white/[0.03] text-slate-900 dark:text-white text-sm outline-none focus:bg-white dark:focus:bg-white/[0.05] focus:border-[#6C47FF] focus:ring-3 focus:ring-indigo-500/15 transition-all font-medium"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.passLabel}
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 pl-10 pr-11 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-[#FAFAFC] dark:bg-white/[0.03] text-slate-900 dark:text-white text-sm outline-none focus:bg-white dark:focus:bg-white/[0.05] focus:border-[#6C47FF] focus:ring-3 focus:ring-indigo-500/15 transition-all font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                      aria-label={showPassword ? "Parolni berkitish" : "Parolni ko'rsatish"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember & Forgot */}
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 accent-[#6C47FF] cursor-pointer"
                    />
                    <span className="font-medium">{t.remember}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setInfoMessage(t.forgotInfo)}
                    className="text-xs text-[#6C47FF] dark:text-indigo-400 hover:underline cursor-pointer font-semibold"
                  >
                    {t.forgot}
                  </button>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 mt-1 rounded-xl bg-gradient-to-r from-[#6C47FF] to-[#5636EE] hover:from-[#5E3BF0] hover:to-[#4A2CD9] active:scale-[0.99] text-white font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-indigo-600/25"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t.checking}</span>
                    </div>
                  ) : (
                    <>
                      <span>{t.submit}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* SSO Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200/80 dark:bg-white/[0.08]" />
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap">
                  {t.ssoDivider}
                </span>
                <div className="h-px flex-1 bg-slate-200/80 dark:bg-white/[0.08]" />
              </div>

              {/* Microsoft SSO Button */}
              <button
                type="button"
                onClick={() => setInfoMessage(t.ssoInfo)}
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.06] text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2.5"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
                  <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                  <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                  <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                  <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
                </svg>
                <span>{t.ssoBtn}</span>
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 py-4 border-t border-slate-200/60 dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>{t.footerCopy}</span>

        <div className="flex items-center gap-4">
          <a
            href="/ecosHR.apk"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Android APK</span>
          </a>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t.sslBadge}</span>
          </span>
          <span className="text-slate-400 dark:text-slate-500">{t.version}</span>
        </div>
      </footer>
    </div>
  );
}
