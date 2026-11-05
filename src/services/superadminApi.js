// ecosHR Superadmin Platform API Service
import StorageService from './storage';

const API_BASE = '/api/superadmin';

export const SuperadminApi = {
  // Session check
  getStoredSession() {
    try {
      const raw = localStorage.getItem('ecoshr_superadmin_session');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setStoredSession(user) {
    if (!user) {
      localStorage.removeItem('ecoshr_superadmin_session');
    } else {
      StorageService.safeSet('ecoshr_superadmin_session', user);
    }
  },

  logout() {
    localStorage.removeItem('ecoshr_superadmin_session');
  },

  // Login
  async login(username, password, pin = '') {
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, pin })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Login yoki parol noto'g'ri");
      }
      this.setStoredSession(data.user);
      return data;
    } catch (err) {
      // Local fallback for offline mode
      if (username === 'superadmin' && password === 'ecos2026!') {
        const fallbackUser = {
          username: 'superadmin',
          fullName: 'Bosh Platforma Administratori',
          role: 'SUPER_ADMIN',
          email: 'superadmin@ecos.uz',
          token: `local_spd_${Date.now()}`,
          loginTime: new Date().toISOString()
        };
        this.setStoredSession(fallbackUser);
        return { success: true, user: fallbackUser };
      }
      throw err;
    }
  },

  // Get Stats Overview
  async getStats() {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      const data = await res.json();
      if (data.success && data.stats) {
        StorageService.safeSet('ecoshr_spd_stats_cache', data.stats);
        return data.stats;
      }
    } catch (err) {
      console.warn("Stats API error, fallback to cache:", err);
    }
    return StorageService.safeGet('ecoshr_spd_stats_cache', {
      totalCompanies: 1,
      activeCompanies: 1,
      blockedCompanies: 0,
      totalEmployees: 257,
      mrr: 4500000,
      expiringSoon: 0,
      totalCollected: 0
    });
  },

  // Get Companies
  async getCompanies() {
    try {
      const res = await fetch(`${API_BASE}/companies`);
      const data = await res.json();
      if (data.success && Array.isArray(data.companies)) {
        StorageService.safeSet('ecoshr_spd_companies_cache', data.companies);
        return data.companies;
      }
    } catch (err) {
      console.warn("Companies API error, fallback to cache:", err);
    }
    return StorageService.safeGet('ecoshr_spd_companies_cache', []);
  },

  // Create Company
  async createCompany(companyData) {
    const res = await fetch(`${API_BASE}/companies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(companyData)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Tashkilot qo'shishda xatolik yuz berdi");
    }
    return data.company;
  },

  // Update Company
  async updateCompany(companyId, updateData) {
    const res = await fetch(`${API_BASE}/companies/${companyId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Tashkilotni tahrirlashda xatolik");
    }
    return data;
  },

  // Change / Bind Company to Plan
  async changeCompanyPlan(companyId, planId, monthlyFee, employeeLimit) {
    const res = await fetch(`${API_BASE}/companies/${companyId}/plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: planId, monthlyFee, employeeLimit })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Tarifni o'zgartirishda xatolik");
    }
    return data;
  },

  // Toggle Status (Block / Unblock)
  async toggleCompanyStatus(companyId, newStatus, reason = '') {
    const res = await fetch(`${API_BASE}/companies/${companyId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, reason })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Holatni o'zgartirishda xatolik");
    }
    return data;
  },

  // Record Payment
  async recordPayment(companyId, paymentData) {
    const res = await fetch(`${API_BASE}/companies/${companyId}/payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "To'lovni qayd etishda xatolik");
    }
    return data;
  },

  // Delete Company
  async deleteCompany(companyId) {
    const res = await fetch(`${API_BASE}/companies/${companyId}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Tashkilotni o'chirishda xatolik");
    }
    return data;
  },

  // Get Payments
  async getPayments() {
    try {
      const res = await fetch(`${API_BASE}/payments`);
      const data = await res.json();
      if (data.success && Array.isArray(data.payments)) {
        StorageService.safeSet('ecoshr_spd_payments_cache', data.payments);
        return data.payments;
      }
    } catch (err) {
      console.warn("Payments API error:", err);
    }
    return StorageService.safeGet('ecoshr_spd_payments_cache', []);
  },

  // Get Audit Logs
  async getLogs() {
    try {
      const res = await fetch(`${API_BASE}/logs`);
      const data = await res.json();
      if (data.success && Array.isArray(data.logs)) {
        return data.logs;
      }
    } catch (err) {
      console.warn("Logs API error:", err);
    }
    return [];
  },

  // Update Superadmin Profile
  async updateProfile(profileData) {
    const res = await fetch(`${API_BASE}/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Profilni saqlashda xatolik");
    }
    return data;
  },

  // Get Plans & Pricing
  async getPlans() {
    try {
      const res = await fetch(`${API_BASE}/plans`);
      const data = await res.json();
      if (data.success && Array.isArray(data.plans)) {
        StorageService.safeSet('ecoshr_spd_plans_cache', data.plans);
        return data.plans;
      }
    } catch (err) {
      console.warn("Plans API error:", err);
    }
    return StorageService.safeGet('ecoshr_spd_plans_cache', [
      {
        id: "start",
        key: "start",
        name: "Start Rejasi",
        subtitle: "Kichik jamoalar uchun",
        monthlyFee: 1200000,
        employeeLimit: 50,
        description: "50 tagacha xodim ishlaydigan kichik biznes va ofislar uchun.",
        isPopular: false,
        features: ["50 tagacha xodim", "Face ID & Davomat tizimi", "Oylik tabel va kechikishlar hisobi"]
      },
      {
        id: "pro",
        key: "pro",
        name: "Biznes Pro",
        subtitle: "O'rta korxonalar uchun",
        monthlyFee: 2500000,
        employeeLimit: 200,
        description: "200 tagacha xodimi bo'lgan ishlab chiqarish va savdo kompaniyalari.",
        isPopular: true,
        features: ["200 tagacha xodim", "Face ID + GPS Mobil Ilova", "Buxgalteriya, KPI & Jarimalar", "Telegram Bot bildirishnomalari"]
      },
      {
        id: "enterprise",
        key: "enterprise",
        name: "Enterprise Cheksiz",
        subtitle: "Yirik korxonalar uchun",
        monthlyFee: 4500000,
        employeeLimit: 1000,
        description: "Cheksiz xodimlar, ko'p filialli korxonalar va yirik zavodlar.",
        isPopular: false,
        features: ["Cheksiz xodimlar soni", "Alohida ajratilgan Cloud / Server", "1C va ERP integratsiyasi", "24/7 Shaxsiy texnik muhandis"]
      }
    ]);
  },

  // Update Plan (Tarifni tahrirlash - narx, limit, nom va h.k.)
  async updatePlan(planId, planData) {
    const res = await fetch(`${API_BASE}/plans/${planId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(planData)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Tarifni yangilashda xatolik");
    }
    return data;
  },

  // Reset Plans to Default
  async resetPlans() {
    const res = await fetch(`${API_BASE}/plans/reset`, {
      method: 'POST'
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Tariflarni tiklashda xatolik");
    }
    return data;
  },

  // Get App Info (Ilova haqida va Yordam)
  async getAppInfo() {
    try {
      const res = await fetch(`${API_BASE}/app-info`);
      const data = await res.json();
      if (data.success && data.app_info) {
        return data.app_info;
      }
    } catch (e) {
      console.warn("App info fetch error:", e);
    }
    return null;
  },

  // Save App Info (Ilova haqida va Yordam)
  async saveAppInfo(info) {
    const res = await fetch(`${API_BASE}/app-info`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(info)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Ilova ma'lumotlarini saqlashda xatolik");
    }
    return data;
  }
};

export default SuperadminApi;
