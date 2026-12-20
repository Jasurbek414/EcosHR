/**
 * EcosHR Enterprise Platform API Service
 * Domen: https://ecoshr.uz (API: https://api.ecoshr.uz)
 */

import { AuthService } from './auth';

export const API_BASE = import.meta.env.VITE_API_URL || 'https://api.ecoshr.uz';

export function getAuthHeaders(extraHeaders = {}, includeJson = true) {
  const token = AuthService.getToken();
  const domain = AuthService.getDomain();
  return {
    Accept: 'application/json',
    ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(domain ? { 'X-Company-Domain': domain } : {}),
    ...extraHeaders
  };
}

export async function apiFetch(pathOrUrl, options = {}) {
  const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${API_BASE}${pathOrUrl}`;
  const isFormData = options.body instanceof FormData;
  const headers = getAuthHeaders(options.headers || {}, !isFormData && Boolean(options.body));

  const res = await fetch(url, { ...options, headers });
  if (res.status === 401 && typeof window !== 'undefined') {
    AuthService.logout();
    window.dispatchEvent(new CustomEvent('ecoshr_auth_expired'));
  }
  return res;
}

function formatSalaryDisplay(u) {
  const rawSalary = Number(u.salary || 0);
  if (!rawSalary) return "0 UZS";
  const formatted = rawSalary.toLocaleString('uz-UZ');
  if (u.work_mode === 'kunbay') return `${formatted} UZS/kun`;
  if (u.work_mode === 'soatbay') return `${formatted} UZS/soat`;
  return `${formatted} UZS`;
}

function mapBackendUserToEmployee(u) {
  const cleanName = u.name || `Xodim #${u.employee_no}`;
  const empNo = String(u.employee_no || u.id);
  const faceUrl = u.face_image
    ? (u.face_image.startsWith('http')
        ? u.face_image
        : `${API_BASE}/${u.face_image.replace(/^\//, '')}`)
    : `${API_BASE}/static/uploads/faces/${empNo}.jpg`;

  const rawSkills = u.skills
    ? String(u.skills).split(',').map(s => s.trim()).filter(Boolean)
    : ["Face ID", "Biometrika"];

  return {
    id: empNo,
    employee_no: empNo,
    name: cleanName,
    role: u.position || "Xodim",
    department: u.department || "Umumiy",
    email: u.email || `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'xodim'}@ecoshr.uz`,
    phone: u.phone || "",
    avatar: faceUrl,
    status: u.status || (u.is_active === false ? "inactive" : "active"),
    type: "To'liq stavka",
    workMode: u.work_mode || "oybay",
    dailyRate: Number(u.daily_rate || 0),
    hourlyRate: Number(u.hourly_rate || 0),
    shiftStart: u.shift_start || "09:00",
    shiftEnd: u.shift_end || "18:00",
    location: u.location || "Toshkent, Bosh ofis",
    joinedDate: u.joined_date || (u.created_at ? u.created_at.slice(0, 10) : ""),
    salary: formatSalaryDisplay(u),
    rawSalary: Number(u.salary || 0),
    monthlyRate: Number(u.salary || 0),
    hiringData: u.hiring_data || null,
    scheduleData: u.schedule_data || null,
    vacationBalance: 24,
    usedVacation: 0,
    skills: rawSkills
  };
}

export const FaceIdApi = {
  /**
   * ISUP 5.0 server holatini olish
   */
  async getIsupStatus() {
    try {
      const res = await apiFetch('/api/isup/status', { method: 'GET' });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("ISUP status olishda xatolik:", err);
    }
    return { success: false, running: false, devices: [] };
  },

  /**
   * Terminal(lar) holatini olish
   */
  async getTerminals() {
    try {
      const res = await apiFetch('/api/devices', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.devices) && data.devices.length > 0) {
          return data.devices.map(dev => ({
            id: dev.id,
            name: dev.name || "Face ID Terminal",
            brand: dev.model?.toLowerCase().includes('zk') ? 'ZKTeco' : 'Hikvision',
            model: dev.model || "DS-K1T673DX",
            ip: dev.ipAddress || "192.168.23.51",
            port: dev.port || 7670,
            connectionType: (dev.protocol || '').toLowerCase().includes('isup') ? 'isup' : 'lan',
            serialNumber: dev.serialNumber || "",
            direction: (dev.direction_mode || 'both').toUpperCase(),
            status: dev.isOnline || dev.status === 'online' ? 'online' : 'offline',
            lastPing: dev.lastHeartbeat || dev.lastPing || "Kuzatilmoqda",
            countToday: dev.countToday || 0
          }));
        }
      }
    } catch (err) {
      console.warn("Backend /api/devices ulanishida ogohlantirish:", err.message);
    }
    return [];
  },

  /**
   * Terminal qo'shish / tahrirlash / o'chirish
   */
  async addTerminal(term) {
    const res = await apiFetch('/api/devices', {
      method: 'POST',
      body: JSON.stringify({
        name: term.name,
        model: term.model,
        ipAddress: term.ip || term.ipAddress,
        serialNumber: term.serialNumber,
        location: term.location,
        connectionType: term.connectionType || 'isup',
        direction_mode: (term.direction || 'both').toLowerCase(),
        protocol: term.connectionType === 'isup' ? 'ISUP 5.0 (Ehome)' : 'ISAPI (LAN)'
      })
    });
    return await res.json();
  },

  async updateTerminal(id, term) {
    const res = await apiFetch(`/api/devices/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: term.name,
        model: term.model,
        ipAddress: term.ip || term.ipAddress,
        serialNumber: term.serialNumber,
        location: term.location,
        connectionType: term.connectionType || 'isup',
        direction_mode: (term.direction || 'both').toLowerCase(),
        protocol: term.connectionType === 'isup' ? 'ISUP 5.0 (Ehome)' : 'ISAPI (LAN)'
      })
    });
    return await res.json();
  },

  async deleteTerminal(id) {
    const res = await apiFetch(`/api/devices/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return await res.json();
  },

  /**
   * Barcha real xodimlarni bazadan olish
   */
  async getUsers() {
    try {
      const res = await apiFetch('/api/users', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.users)) {
          return data.users.map(mapBackendUserToEmployee);
        }
      }
    } catch (err) {
      console.warn("Xodimlarni yuklashda xatolik:", err.message);
    }
    return [];
  },

  /**
   * Yangi xodimni bazaga saqlash
   */
  async createUser(empData) {
    try {
      const payload = {
        employee_no: empData.employee_no || empData.id,
        name: empData.name,
        position: empData.role || empData.position,
        department: empData.department,
        phone: empData.phone,
        email: empData.email,
        salary: empData.rawSalary ?? empData.rateAmount ?? empData.salary,
        work_mode: empData.workMode || 'oybay',
        daily_rate: empData.dailyRate || 0,
        hourly_rate: empData.hourlyRate || 0,
        joined_date: empData.joinedDate,
        location: empData.location,
        skills: empData.skills
      };
      const res = await apiFetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.user) {
        return { success: true, user: mapBackendUserToEmployee(data.user) };
      }
      return data;
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Xodim ma'lumotlarini yangilash
   */
  async updateUser(employeeNo, empData) {
    try {
      const res = await apiFetch(`/api/users/${encodeURIComponent(employeeNo)}`, {
        method: 'PUT',
        body: JSON.stringify(empData)
      });
      const data = await res.json();
      if (data.success && data.user) {
        return { success: true, user: mapBackendUserToEmployee(data.user) };
      }
      return data;
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Barcha xodimlarni bazadan butunlay o'chirish
   */
  async deleteAllUsers() {
    try {
      const res = await apiFetch('/api/users/all', { method: 'DELETE' });
      return await res.json();
    } catch (err) {
      console.warn("Barcha xodimlarni o'chirishda xatolik:", err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Bitta xodimni bazadan o'chirish
   */
  async deleteUser(employeeNo) {
    try {
      const res = await apiFetch(`/api/users/${encodeURIComponent(employeeNo)}`, {
        method: 'DELETE'
      });
      return await res.json();
    } catch (err) {
      console.warn("Xodimni o'chirishda xatolik:", err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Terminal eshigini masofadan ochish
   */
  async openDoor(terminalId, doorNo = 1) {
    try {
      const path = terminalId ? `/api/devices/${encodeURIComponent(terminalId)}/open_door` : '/api/door/open';
      const res = await apiFetch(path, {
        method: 'POST',
        body: JSON.stringify({ terminalId, doorNo })
      });
      return await res.json();
    } catch (err) {
      console.warn("Eshikni ochish API xatosi:", err.message);
    }
    return { success: false, error: "Server bilan aloqa o'rnatilmadi" };
  },

  /**
   * Terminalni masofadan qayta yuklash
   */
  async rebootTerminal(terminalId) {
    try {
      const res = await apiFetch('/api/device/reboot', {
        method: 'POST',
        body: JSON.stringify({ terminalId })
      });
      return await res.json();
    } catch (err) {
      console.warn("Qayta yuklash API xatosi:", err.message);
    }
    return { success: false, error: "Server bilan aloqa o'rnatilmadi" };
  },

  /**
   * Real kirish-chiqish hodisalari (loglar)
   */
  async getLogs(page = 1, perPage = 30) {
    try {
      const res = await apiFetch(`/api/logs?page=${page}&per_page=${perPage}`, {
        method: 'GET'
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.logs)) {
          return data.logs.map(log => {
            const timeStr = log.event_time ? log.event_time.replace('T', ' ').slice(11, 19) : "";
            const domPrefix = AuthService.getDomain() || 'orient-tech';
            const faceUrl = log.image_path
              ? (log.image_path.startsWith('http') ? log.image_path : `${API_BASE}${log.image_path.startsWith('/') ? '' : '/'}${log.image_path}`)
              : `${API_BASE}/static/uploads/faces/${domPrefix}_${log.employee_no}.jpg`;

            return {
              id: `LOG-${log.id}`,
              employeeId: String(log.employee_no),
              name: log.name || `Xodim #${log.employee_no}`,
              role: "Xodim",
              time: timeStr,
              date: log.event_time ? log.event_time.slice(0, 10) : "",
              type: String(log.event_type || '').toLowerCase().includes('exit') ? "Chiqish" : (log.event_type || "Kirish"),
              confidence: log.similarity ? `${log.similarity}%` : "99.0%",
              terminal: "Face ID Terminal (ISUP 5.0)",
              avatar: faceUrl,
              status: "success"
            };
          });
        }
      }
    } catch (err) {
      console.warn("Loglarni yuklash API xatosi:", err.message);
    }
    return [];
  },

  /**
   * Xodim yuz suratini yuklash
   */
  async uploadEmployeeFace(employeeNo, fullName, photoFileOrBlob) {
    try {
      const formData = new FormData();
      formData.append('employee_no', String(employeeNo));
      formData.append('name', fullName || `Xodim #${employeeNo}`);

      if (photoFileOrBlob) {
        let blobToSend = photoFileOrBlob;
        if (typeof photoFileOrBlob === 'string' && photoFileOrBlob.startsWith('data:')) {
          const arr = photoFileOrBlob.split(',');
          const mimeMatch = arr[0].match(/:(.*?);/);
          const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
          const bstr = atob(arr[1]);
          let n = bstr.length;
          const u8arr = new Uint8Array(n);
          while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
          }
          blobToSend = new Blob([u8arr], { type: mime });
        }
        formData.append('face_image', blobToSend, `${employeeNo}.jpg`);
      }

      const res = await apiFetch('/api/users', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("Yuz yuklash API xatosi:", err.message);
    }
    return { success: false };
  },

  /**
   * Barcha xodimlarni terminallarga sinxronlash
   */
  async syncAll() {
    try {
      const res = await apiFetch('/api/sync/all', { method: 'POST', body: JSON.stringify({}) });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("Sinxronlash API xatosi:", err.message);
    }
    return { success: false };
  },

  /**
   * Ulanishni tekshirish
   */
  async testConnection() {
    try {
      const res = await apiFetch('/api/device/info', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        return {
          success: Boolean(data.success),
          latency: "14ms",
          firmware: data.data?.DeviceInfo?.firmwareVersion || "V4.10.0",
          message: data.success
            ? "Terminal aloqasi muvaffaqiyatli o'rnatildi (EcosHR ISUP 5.0 Onlayn)"
            : (data.error || "Terminal ulanmagan")
        };
      }
    } catch (err) {
      console.warn("Test ulanish xatosi:", err.message);
    }
    return { success: false, message: "Server bilan aloqa o'rnatilmadi" };
  },

  async pingTerminal(devId, serialNumber = '') {
    try {
      if (devId && !String(devId).startsWith('TERM-')) {
        const res = await apiFetch(`/api/devices/${encodeURIComponent(devId)}/ping`, { method: 'GET' });
        if (res.ok) {
          const data = await res.json();
          if (data.isOnline) {
            return {
              success: true,
              message: `Terminal onlayn (${data.protocol || 'ISUP 5.0'})`
            };
          }
        }
      }
      const isup = await this.getIsupStatus();
      const targetSerial = String(serialNumber || '').trim().toLowerCase();
      if (isup?.success && Array.isArray(isup.devices)) {
        const matched = isup.devices.find(
          d =>
            (targetSerial && String(d.serialNumber || '').toLowerCase() === targetSerial) ||
            (devId && String(d.id || '').toLowerCase() === String(devId).toLowerCase())
        );
        if (matched && matched.status === 'online') {
          return { success: true, message: "Terminal ISUP 5.0 orqali faol ulangan (Onlayn)" };
        }
      }
      return {
        success: false,
        message: "Terminal hozircha onlayn emas. Avval saqlang va terminalda 62.169.27.106:7670 ni yoqing."
      };
    } catch (err) {
      return { success: false, message: err.message || "Tekshiruvda xatolik" };
    }
  }
};

export const SettingsApi = {
  async getCompanyUsers() {
    try {
      const res = await apiFetch('/api/company/users', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.users)) return data.users;
      }
    } catch (e) {
      console.warn("getCompanyUsers warning:", e.message);
    }
    return null;
  },

  async createCompanyUser(user) {
    const res = await apiFetch('/api/company/users', {
      method: 'POST',
      body: JSON.stringify(user)
    });
    return await res.json();
  },

  async updateCompanyUser(id, data) {
    const res = await apiFetch(`/api/company/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    return await res.json();
  },

  async deleteCompanyUser(id) {
    const res = await apiFetch(`/api/company/users/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return await res.json();
  },

  async getProfile() {
    try {
      const res = await apiFetch('/api/settings/profile', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.profile) {
          return data.profile;
        }
      }
    } catch (e) {
      console.warn("Settings getProfile API warning:", e.message);
    }
    return null;
  },

  async saveProfile(profile) {
    try {
      const res = await apiFetch('/api/settings/profile', {
        method: 'POST',
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn("Settings saveProfile API warning:", e.message);
    }
    return { success: false };
  },

  async uploadAvatar(fileOrBlob) {
    try {
      const formData = new FormData();
      formData.append('avatar', fileOrBlob, 'avatar.jpg');
      const res = await apiFetch('/api/settings/avatar', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn("Settings uploadAvatar API warning:", e.message);
    }
    return { success: false };
  },

  async saveSetting(key, data) {
    try {
      const res = await apiFetch(`/api/settings/${encodeURIComponent(key)}`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`Settings saveSetting ${key} API warning:`, e.message);
    }
    return { success: false };
  },

  async getAllSettings() {
    try {
      const res = await apiFetch('/api/settings/all', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        return data.success ? data.settings : null;
      }
    } catch (e) {
      console.warn('Settings getAllSettings API warning:', e.message);
    }
    return null;
  }
};

export const HrApi = {
  async getDashboardSummary() {
    try {
      const res = await apiFetch('/api/dashboard/summary', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data.summary;
      }
    } catch (e) {
      console.warn('Dashboard summary error:', e.message);
    }
    return null;
  },

  async getTimesheet(startDate, endDate) {
    try {
      const q = new URLSearchParams();
      if (startDate) q.set('start_date', startDate);
      if (endDate) q.set('end_date', endDate);
      const res = await apiFetch(`/api/attendance/timesheet?${q.toString()}`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data;
      }
    } catch (e) {
      console.warn('Timesheet fetch error:', e.message);
    }
    return null;
  },

  async getLeaves() {
    try {
      const res = await apiFetch('/api/leaves', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.leaves)) return data.leaves;
      }
    } catch (e) {
      console.warn('Leaves fetch error:', e.message);
    }
    return [];
  },

  async createLeave(payload) {
    const res = await apiFetch('/api/leaves', { method: 'POST', body: JSON.stringify(payload) });
    return await res.json();
  },

  async decideLeave(reqId, status, rejectReason = '') {
    const res = await apiFetch(`/api/leaves/${encodeURIComponent(reqId)}/decision`, {
      method: 'POST',
      body: JSON.stringify({ status, rejectReason })
    });
    return await res.json();
  },

  async getExcused() {
    try {
      const res = await apiFetch('/api/excused', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.excused)) return data.excused;
      }
    } catch (e) {
      console.warn('Excused fetch error:', e.message);
    }
    return [];
  },

  async createExcused(payload) {
    const res = await apiFetch('/api/excused', { method: 'POST', body: JSON.stringify(payload) });
    return await res.json();
  },

  async updateExcused(id, payload) {
    const res = await apiFetch(`/api/excused/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return await res.json();
  },

  async getPenalties() {
    try {
      const res = await apiFetch('/api/penalties', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.penalties)) return data.penalties;
      }
    } catch (e) {
      console.warn('Penalties fetch error:', e.message);
    }
    return [];
  },

  async createPenalty(payload) {
    const res = await apiFetch('/api/penalties', { method: 'POST', body: JSON.stringify(payload) });
    return await res.json();
  },

  async updatePenalty(id, payload) {
    const res = await apiFetch(`/api/penalties/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return await res.json();
  },

  async deletePenalty(id) {
    const res = await apiFetch(`/api/penalties/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return await res.json();
  },

  async getDocuments(employeeNo = '') {
    try {
      const q = employeeNo ? `?employee_no=${encodeURIComponent(employeeNo)}` : '';
      const res = await apiFetch(`/api/documents${q}`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.documents)) return data.documents;
      }
    } catch (e) {
      console.warn('Documents fetch error:', e.message);
    }
    return [];
  },

  async uploadDocument(formDataOrPayload) {
    const isForm = formDataOrPayload instanceof FormData;
    const res = await apiFetch('/api/documents', {
      method: 'POST',
      body: isForm ? formDataOrPayload : JSON.stringify(formDataOrPayload)
    });
    return await res.json();
  },

  async deleteDocument(id) {
    const res = await apiFetch(`/api/documents/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return await res.json();
  },

  async getDepartments() {
    try {
      const res = await apiFetch('/api/departments', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.departments)) return data.departments;
      }
    } catch (e) {
      console.warn('Departments fetch error:', e.message);
    }
    return [];
  },

  async testTelegram(payload = {}) {
    const res = await apiFetch('/api/telegram/test', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return await res.json();
  }
};
