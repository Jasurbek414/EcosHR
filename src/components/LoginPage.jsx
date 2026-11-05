import React, { useState } from 'react';
import { 
  Building2, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sun, 
  Moon, 
  AlertCircle,
  CheckCircle2,
  Globe,
  ShieldCheck
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { AuthService } from '../services/auth';

export default function LoginPage({ onLoginSuccess }) {
  const { theme, toggleTheme } = useTheme();

  // Boshlang'ich qiymatlar: admin va admin123
  const [domain, setDomain] = useState(() => {
    return localStorage.getItem('ecoshr_auth_domain') || 'orient-tech';
  });
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('ecoshr_auth_user') || 'admin';
  });
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    setIsLoading(true);

    try {
      // Haqiqiy tekshiruv bilan xavfsiz login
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
      }, 350);
    } catch {
      setIsLoading(false);
      setErrorMessage("Tizimga ulanishda kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.");
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-slate-50 dark:bg-[#0A0D14] text-slate-800 dark:text-slate-100 relative overflow-hidden transition-colors duration-200">
      
      {/* Jonlantirilgan zamonaviy orqa fon elementlari */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[450px] bg-gradient-to-b from-indigo-500/15 via-violet-500/10 to-transparent dark:from-indigo-600/20 dark:via-purple-600/10 dark:to-transparent rounded-full blur-3xl pointer-events-none animate-pulse duration-1000"></div>
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 dark:bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 -left-20 w-[450px] h-[300px] bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Yuqori Header */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-600/25">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                ecos<span className="text-indigo-600 dark:text-indigo-400">HR</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/20">
                Enterprise Cloud
              </span>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">Orient Technologies HRMS</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Server onlayn</span>
          </div>

          <button
            onClick={toggleTheme}
            type="button"
            aria-label="Mavzuni o'zgartirish"
            className="p-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-white/80 dark:bg-white/[0.04] backdrop-blur-sm transition-all hover:border-slate-300 dark:hover:border-white/[0.15] cursor-pointer shadow-xs"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>
        </div>
      </header>

      {/* Asosiy kirish kartasi */}
      <main className="relative z-10 w-full max-w-md mx-auto px-5 py-6 flex-1 flex flex-col justify-center">
        <div className="bg-white/95 dark:bg-[#101522]/95 border border-slate-200/90 dark:border-white/[0.09] rounded-2xl p-7 sm:p-9 shadow-2xl shadow-indigo-500/5 dark:shadow-black/60 backdrop-blur-xl relative overflow-hidden">
          
          {/* Yuqori nafis rangli chiziq */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500"></div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Tizimga kirish
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Kompaniyangiz boshqaruv paneliga xavfsiz ulanish
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          {isSuccess && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Muvaffaqiyatli! Boshqaruv paneli yuklanmoqda...</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Domen */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Kompaniya domeni
              </label>
              <div className="relative flex items-center">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="orient-tech"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full pl-10 pr-24 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] bg-white dark:bg-white/[0.03] text-slate-900 dark:text-white text-sm outline-none focus:border-indigo-600 focus:ring-3 focus:ring-indigo-500/15 transition-all font-medium"
                />
                <span className="absolute right-3.5 text-xs text-slate-400 select-none pointer-events-none font-semibold">
                  .ecos.uz
                </span>
              </div>
            </div>

            {/* Login */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Login yoki email
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="admin_malika"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] bg-white dark:bg-white/[0.03] text-slate-900 dark:text-white text-sm outline-none focus:border-indigo-600 focus:ring-3 focus:ring-indigo-500/15 transition-all font-medium"
                />
              </div>
            </div>

            {/* Parol */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Parol
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] bg-white dark:bg-white/[0.03] text-slate-900 dark:text-white text-sm outline-none focus:border-indigo-600 focus:ring-3 focus:ring-indigo-500/15 transition-all font-medium"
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

            {/* Eslab qolish & Parolni unutdingizmi */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span>Meni eslab qolish</span>
              </label>

              <button
                type="button"
                onClick={() => alert("Parolni tiklash uchun tizim administratoriga murojaat qiling.")}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline transition-all cursor-pointer font-medium"
              >
                Parolni unutdingizmi?
              </button>
            </div>

            {/* Kirish tugmasi */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-3 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:from-indigo-700 active:to-violet-700 text-white font-semibold text-sm transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 active:scale-[0.99]"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Tekshirilmoqda...</span>
                </div>
              ) : (
                <>
                  <span>Tizimga kirish</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Pastki xavfsizlik belgisi (minimal va korporativ) */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>256-bit SSL xavfsiz shifrlangan ulanish</span>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-6 py-5 flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
        <span>© 2026 ecosHR • Barcha huquqlar himoyalangan.</span>
      </footer>

    </div>
  );
}
