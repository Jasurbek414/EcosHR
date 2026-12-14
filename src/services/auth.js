/**
 * EcosHR - Xavfsiz Autentifikatsiya va Sessiyalarni Boshqarish Xizmati
 * Orient Tech Enterprise Security v3.3
 */

const SESSION_KEY = 'ecoshr_session';
const REMEMBER_DOMAIN_KEY = 'ecoshr_auth_domain';
const REMEMBER_USER_KEY = 'ecoshr_auth_user';
const API_BASE = import.meta.env.VITE_API_URL || 'https://api.ecoshr.uz';

export const AuthService = {
  /**
   * Joriy faol sessiyani olish.
   * Agar sessiya mavjud bo'lmasa yoki muddati o'tgan bo'lsa, qat'iyan null qaytaradi.
   */
  getCurrentSession() {
    if (typeof window === 'undefined') return null;

    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;

      const session = JSON.parse(raw);

      if (!session || !session.token || !session.username || !session.domain) {
        this.logout();
        return null;
      }

      if (session.expiresAt && Date.now() > session.expiresAt) {
        this.logout();
        return null;
      }

      try {
        const savedAdminRaw = localStorage.getItem('ecoshr_admin_profile');
        if (savedAdminRaw) {
          const savedAdmin = JSON.parse(savedAdminRaw);
          if (savedAdmin.fullName) session.fullName = savedAdmin.fullName;
          if (savedAdmin.avatar) session.avatar = savedAdmin.avatar;
          if (savedAdmin.role) session.role = savedAdmin.role;
          if (savedAdmin.department) session.department = savedAdmin.department;
          if (savedAdmin.phone) session.phone = savedAdmin.phone;
          if (savedAdmin.email) session.email = savedAdmin.email;
        }
      } catch {
        // ignore storage parse error
      }

      return session;
    } catch {
      this.logout();
      return null;
    }
  },

  getToken() {
    const session = this.getCurrentSession();
    return session?.token || '';
  },

  getDomain() {
    const session = this.getCurrentSession();
    if (session?.domain) return session.domain;
    try {
      return localStorage.getItem(REMEMBER_DOMAIN_KEY) || 'orient-tech';
    } catch {
      return 'orient-tech';
    }
  },

  /**
   * Backend /api/auth/login orqali haqiqiy autentifikatsiya
   */
  async login({ domain, username, password, rememberMe = true }) {
    const cleanDomain = (domain || '').trim().toLowerCase();
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (!cleanDomain) {
      return { success: false, error: "Kompaniya domenini kiriting (masalan: orient-tech)!" };
    }
    if (!cleanUser) {
      return { success: false, error: "Login yoki elektron pochtani kiriting (masalan: admin)!" };
    }
    if (!cleanPass) {
      return { success: false, error: "Parolni kiriting!" };
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Company-Domain': cleanDomain
        },
        body: JSON.stringify({
          domain: cleanDomain,
          username: cleanUser,
          password: cleanPass
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success || !data.token || !data.user) {
        return {
          success: false,
          isBlocked: Boolean(data?.isBlocked),
          error: data?.error || "Kompaniya kodi, login yoki parol noto'g'ri!"
        };
      }

      const sessionDurationMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
      const expiresAt = Date.now() + sessionDurationMs;

      const session = {
        ...data.user,
        domain: data.user.domain || cleanDomain,
        token: data.token,
        loginTime: new Date().toISOString(),
        expiresAt
      };

      localStorage.setItem(SESSION_KEY, JSON.stringify(session));

      if (rememberMe) {
        localStorage.setItem(REMEMBER_DOMAIN_KEY, session.domain);
        localStorage.setItem(REMEMBER_USER_KEY, cleanUser);
      } else {
        localStorage.removeItem(REMEMBER_USER_KEY);
      }

      return { success: true, session };
    } catch {
      return {
        success: false,
        error: "Serverga ulanib bo'lmadi. Internet yoki API holatini tekshiring."
      };
    }
  },

  /**
   * Tizimdan chiqish
   */
  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem('ecoshr_active_tab');
    }
  },

  /**
   * Admin parolini serverda yangilash (SettingsView uchun)
   */
  async updateAdminPassword(_oldPassword, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "Yangi parol kamida 6 ta belgidan iborat bo'lishi lozim!" };
    }

    try {
      const session = this.getCurrentSession();
      const res = await fetch(`${API_BASE}/api/settings/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
          ...(session?.domain ? { 'X-Company-Domain': session.domain } : {})
        },
        body: JSON.stringify({ old_password: _oldPassword, new_password: newPassword })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Parolni saqlashda xatolik" };
      }
      return { success: true };
    } catch {
      return { success: false, error: "Serverga ulanishda xatolik" };
    }
  }
};
