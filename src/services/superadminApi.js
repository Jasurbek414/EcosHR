// ecosHR Superadmin Platform API Service
import StorageService from './storage';

const API_BASE = '/api/superadmin';

function getSuperadminHeaders(includeJson = true) {
  const session = SuperadminApi.getStoredSession();
  return {
    Accept: 'application/json',
    ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {})
  };
}

async function superadminFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...getSuperadminHeaders(Boolean(options.body)),
      ...(options.headers || {})
    }
  });
  if (res.status === 401 && typeof window !== 'undefined') {
    SuperadminApi.logout();
    window.dispatchEvent(new CustomEvent('ecoshr_superadmin_auth_expired'));
  }
  return res;
}

export const SuperadminApi = {
  getStoredSession() {
    try {
      const raw = localStorage.getItem('ecoshr_superadmin_session');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.token ? parsed : null;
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

  // Login (faqat haqiqiy backend tekshiruvi)
  async login(username, password, pin = '') {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, pin })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.user?.token) {
      throw new Error(data.error || "Login, parol yoki PIN noto'g'ri");
    }
    this.setStoredSession(data.user);
    return data;
  },

  // Get Stats Overview
  async getStats() {
    try {
      const res = await superadminFetch('/stats');
      const data = await res.json();
      if (data.success && data.stats) {
        StorageService.safeSet('ecoshr_spd_stats_cache', data.stats);
        return data.stats;
      }
    } catch (err) {
      console.warn("Stats API error, fallback to cache:", err);
    }
    return StorageService.safeGet('ecoshr_spd_stats_cache', {
      totalCompanies: 0,
      activeCompanies: 0,
      blockedCompanies: 0,
      totalEmployees: 0,
      mrr: 0,
      expiringSoon: 0,
      totalCollected: 0
    });
  },

  // Get Companies
  async getCompanies() {
    try {
      const res = await superadminFetch('/companies');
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
    const res = await superadminFetch('/companies', {
      method: 'POST',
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
    const res = await superadminFetch(`/companies/${encodeURIComponent(companyId)}`, {
      method: 'POST',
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
    const res = await superadminFetch(`/companies/${encodeURIComponent(companyId)}/plan`, {
      method: 'POST',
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
    const res = await superadminFetch(`/companies/${encodeURIComponent(companyId)}/status`, {
      method: 'POST',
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
    const res = await superadminFetch(`/companies/${encodeURIComponent(companyId)}/payment`, {
      method: 'POST',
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
    const res = await superadminFetch(`/companies/${encodeURIComponent(companyId)}`, {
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
      const res = await superadminFetch('/payments');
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
      const res = await superadminFetch('/logs');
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
    const res = await superadminFetch('/profile', {
      method: 'POST',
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
      const res = await superadminFetch('/plans');
      const data = await res.json();
      if (data.success && Array.isArray(data.plans)) {
        StorageService.safeSet('ecoshr_spd_plans_cache', data.plans);
        return data.plans;
      }
    } catch (err) {
      console.warn("Plans API error:", err);
    }
    return StorageService.safeGet('ecoshr_spd_plans_cache', []);
  },

  // Update Plan
  async updatePlan(planId, planData) {
    const res = await superadminFetch(`/plans/${encodeURIComponent(planId)}`, {
      method: 'POST',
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
    const res = await superadminFetch('/plans/reset', {
      method: 'POST'
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Tariflarni tiklashda xatolik");
    }
    return data;
  },

  // Get App Info
  async getAppInfo() {
    try {
      const res = await superadminFetch('/app-info');
      const data = await res.json();
      if (data.success && data.app_info) {
        return data.app_info;
      }
    } catch (e) {
      console.warn("App info fetch error:", e);
    }
    return null;
  },

  // Save App Info
  async saveAppInfo(info) {
    const res = await superadminFetch('/app-info', {
      method: 'POST',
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
