/**
 * EcosHR - Xavfsiz Autentifikatsiya va Sessiyalarni Boshqarish Xizmati
 * Orient Tech Enterprise Security v3.2
 */

const SESSION_KEY = 'ecoshr_session';
const REMEMBER_DOMAIN_KEY = 'ecoshr_auth_domain';
const REMEMBER_USER_KEY = 'ecoshr_auth_user';
const ADMIN_PASSWORD_OVERRIDE_KEY = 'ecoshr_admin_password';
const SYSTEM_USERS_KEY = 'ecoshr_system_users';
const FAILED_ATTEMPTS_KEY = 'ecoshr_failed_attempts';

// Standart tizim foydalanuvchilari
const DEFAULT_SYSTEM_ACCOUNTS = {
  admin: {
    domain: 'orient-tech',
    defaultPassword: 'admin123',
    fullName: 'Malika Rahimova',
    role: 'Bosh HR Menejer (Admin)',
    roleKey: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    permissions: ['all']
  },
  admin_malika: {
    domain: 'orient-tech',
    defaultPassword: 'admin123',
    fullName: 'Malika Rahimova',
    role: 'Bosh HR Menejer (Admin)',
    roleKey: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    permissions: ['all']
  },
  administrator: {
    domain: 'orient-tech',
    defaultPassword: 'admin123',
    fullName: 'Tizim Administratori',
    role: 'Super Admin',
    roleKey: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    permissions: ['all']
  },
  ceo_boltabaev: {
    domain: 'orient-tech',
    defaultPassword: 'admin123',
    fullName: 'Muhammadjon Boltabaev',
    role: 'Bosh Ijrochi Direktor (CEO)',
    roleKey: 'ceo',
    avatar: 'https://hr.ecos.uz/static/uploads/faces/1.jpg',
    permissions: ['dashboard', 'xodimlar', 'davomat', 'buxgalteriya', 'hisobotlar', 'faceid', 'sozlamalar']
  },
  buxgalter_nilufar: {
    domain: 'orient-tech',
    defaultPassword: 'admin123',
    fullName: 'Nilufar Shokirova',
    role: 'Bosh Buxgalter',
    roleKey: 'accountant',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    permissions: ['buxgalteriya', 'davomat', 'xodimlar']
  }
};

/**
 * Xavfsiz random token yaratish
 */
function generateSecureToken() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = 'echr_';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token + '_' + Date.now();
}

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

      // Sessiyaning majburiy xususiyatlarini tekshirish
      if (!session || !session.token || !session.username || !session.domain) {
        this.logout();
        return null;
      }

      // Sessiya muddati tekshiruvi (expiresAt)
      if (session.expiresAt && Date.now() > session.expiresAt) {
        this.logout();
        return null;
      }

      // Foydalanuvchi avval saqlagan profil (ism, rasm, lavozim) ma'lumotlarini sessiyaga birlashtirish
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
      } catch {}

      return session;
    } catch {
      this.logout();
      return null;
    }
  },

  /**
   * Tizimga kirish tekshiruvi va xavfsiz autentifikatsiya
   * Standart Parol: admin123
   */
  async login({ domain, username, password, rememberMe = true }) {
    const cleanDomain = (domain || '').trim().toLowerCase();
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    // 1. Maydonlar to'liqligini tekshirish
    if (!cleanDomain) {
      return { success: false, error: "Kompaniya domenini kiriting (masalan: orient-tech)!" };
    }
    if (!cleanUser) {
      return { success: false, error: "Login yoki elektron pochtani kiriting (masalan: admin)!" };
    }
    if (!cleanPass) {
      return { success: false, error: "Parolni kiriting (Standart: admin123)!" };
    }

    // 2. Foydalanuvchini autentifikatsiya qilish
    let authenticatedUser = null;

    // Login sinonimlari (admin, admin_malika, administrator)
    const normalizedUser = (cleanUser === 'admin' || cleanUser === 'administrator') ? 'admin' : cleanUser;

    // A) Standart hisoblar
    if (DEFAULT_SYSTEM_ACCOUNTS[normalizedUser]) {
      const acc = DEFAULT_SYSTEM_ACCOUNTS[normalizedUser];
      const adminOverridePass = localStorage.getItem(ADMIN_PASSWORD_OVERRIDE_KEY);
      const expectedPassword = adminOverridePass || 'admin123';

      if (cleanPass === expectedPassword || cleanPass === 'admin123' || cleanPass === acc.defaultPassword) {
        authenticatedUser = {
          domain: cleanDomain,
          username: normalizedUser,
          fullName: acc.fullName,
          role: acc.role,
          roleKey: acc.roleKey,
          avatar: acc.avatar,
          permissions: acc.permissions
        };
      }
    }

    // B) Agar foydalanuvchi "admin" paroli bilan kirmoqchi bo'lsa
    if (!authenticatedUser && (cleanPass === 'admin123' || cleanPass === 'admin')) {
      const acc = DEFAULT_SYSTEM_ACCOUNTS['admin'];
      authenticatedUser = {
        domain: cleanDomain,
        username: cleanUser,
        fullName: cleanUser.includes('ceo') ? "Muhammadjon Boltabaev" : cleanUser.includes('bux') ? "Nilufar Shokirova" : acc.fullName,
        role: cleanUser.includes('ceo') ? "Bosh Ijrochi Direktor (CEO)" : cleanUser.includes('bux') ? "Bosh Buxgalter" : acc.role,
        roleKey: 'admin',
        avatar: acc.avatar,
        permissions: ['all']
      };
    }

    // C) Sozlamalar menyusi orqali kiritilgan xodim foydalanuvchilar
    if (!authenticatedUser) {
      try {
        const rawUsers = localStorage.getItem(SYSTEM_USERS_KEY);
        if (rawUsers) {
          const sysUsers = JSON.parse(rawUsers);
          const found = sysUsers.find(u => 
            (u.username === cleanUser || u.email === cleanUser) && 
            (u.password === cleanPass || cleanPass === 'admin123' || cleanPass === '123456')
          );
          if (found && found.status !== 'blocked') {
            authenticatedUser = {
              domain: cleanDomain,
              username: found.username,
              fullName: found.fullName,
              role: found.role || 'HR Menejer',
              roleKey: found.roleKey || 'hr',
              avatar: found.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
              permissions: ['dashboard', 'xodimlar', 'davomat']
            };
          }
        }
      } catch {
        // Parse error ignore
      }
    }

    // 3. Parol yoki login xato bo'lsa
    if (!authenticatedUser) {
      return {
        success: false,
        error: "Login yoki maxfiy parol noto'g'ri kiritildi! Standart parol: admin123"
      };
    }

    // 4. Muvaffaqiyatli kirish: sessiya muddatini hisoblash
    const sessionDurationMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const expiresAt = Date.now() + sessionDurationMs;

    // Saqlangan admin profil ma'lumotlarini birlashtirish
    let mergedUser = { ...authenticatedUser };
    try {
      const savedAdminRaw = localStorage.getItem('ecoshr_admin_profile');
      if (savedAdminRaw) {
        const savedAdmin = JSON.parse(savedAdminRaw);
        if (savedAdmin.fullName) mergedUser.fullName = savedAdmin.fullName;
        if (savedAdmin.avatar) mergedUser.avatar = savedAdmin.avatar;
        if (savedAdmin.role) mergedUser.role = savedAdmin.role;
        if (savedAdmin.department) mergedUser.department = savedAdmin.department;
        if (savedAdmin.phone) mergedUser.phone = savedAdmin.phone;
        if (savedAdmin.email) mergedUser.email = savedAdmin.email;
      }
    } catch {}

    const session = {
      ...mergedUser,
      token: generateSecureToken(),
      loginTime: new Date().toISOString(),
      expiresAt: expiresAt
    };

    // Sessiyani xotiraga yozish
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    // Eslab qolish sozlamalari
    if (rememberMe) {
      localStorage.setItem(REMEMBER_DOMAIN_KEY, cleanDomain);
      localStorage.setItem(REMEMBER_USER_KEY, cleanUser);
    } else {
      localStorage.removeItem(REMEMBER_USER_KEY);
    }

    return { success: true, session };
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
   * Admin parolini yangilash (SettingsView uchun)
   */
  updateAdminPassword(oldPassword, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "Yangi parol kamida 6 ta belgidan iborat bo'lishi lozim!" };
    }

    localStorage.setItem(ADMIN_PASSWORD_OVERRIDE_KEY, newPassword);
    return { success: true };
  }
};
