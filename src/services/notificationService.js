// ========================================================
// ecosHR - Real-time Markazlashtirilgan Bildirishnomalar Xizmati
// LocalStorage, CustomEvents va Brauzer Web Push API bilan
// ========================================================

const STORAGE_KEY = 'ecoshr_notifications';
const SOUND_KEY = 'ecoshr_notif_sound';
const LEAVE_REQUESTS_KEY = 'ecoshr_leave_requests';

// Dastlabki namunaviy va real tizim xabarnomalari
const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "Yangi ta'til arizasi topshirildi",
    desc: "Dedaxojayev Shokirjon (Bosh Mutaxassis) 4 kunlik kasallik varaqasini tasdiqlash uchun yubordi.",
    time: "15 daqiqa oldin",
    timestamp: Date.now() - 15 * 60 * 1000,
    category: "davomat",
    iconType: "clock",
    color: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20",
    isRead: false,
    targetTab: "arizalar",
    actionType: "approval",
    relatedId: "ARZ-2026-102",
    approvalStatus: null
  },
  {
    id: "notif-2",
    title: "Sinov muddati yakunlanmoqda",
    desc: "Otabek Ergashev (Product Designer) 3 oylik sinov muddati 10 kunda tugaydi. Baholash varaqasini to'ldiring.",
    time: "1 soat oldin",
    timestamp: Date.now() - 60 * 60 * 1000,
    category: "kadrlar",
    iconType: "warning",
    color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20",
    isRead: false,
    targetTab: "xodimlar",
    actionType: "link",
    actionLabel: "Xodim profiliga o'tish"
  },
  {
    id: "notif-3",
    title: "Face ID Biometrik Davomat",
    desc: "Bugungi davomat 94.8% ga yetdi. Bosh Kirish terminali orqali 242 xodim muvaffaqiyatli qayd etildi.",
    time: "3 soat oldin",
    timestamp: Date.now() - 3 * 3600 * 1000,
    category: "davomat",
    iconType: "check",
    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20",
    isRead: false,
    targetTab: "faceid",
    actionType: "link",
    actionLabel: "Face ID monitoringi"
  },
  {
    id: "notif-4",
    title: "Oylik Maosh Vedomosti Tayyor",
    desc: "Oktyabr oyi bo'yicha hisob-kitob, soliq ajratmalari va bank to'lov reestri shakllantirildi.",
    time: "5 soat oldin",
    timestamp: Date.now() - 5 * 3600 * 1000,
    category: "moliya",
    iconType: "sparkles",
    color: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20",
    isRead: true,
    targetTab: "buxgalteriya",
    actionType: "link",
    actionLabel: "Vedomostni ko'rish"
  }
];

class NotificationService {
  constructor() {
    this.listeners = new Set();
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
          this.emitChange();
        }
      });
    }
  }

  // Ovoz chiqarish (yoqimli ikki tonli xabar signali)
  playChime() {
    if (typeof window === 'undefined') return;
    try {
      const isSoundOn = localStorage.getItem(SOUND_KEY) !== 'false';
      if (!isSoundOn) return;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch {}
  }

  // Brauzer Desktop Push Notification (agar ruxsat berilgan bo'lsa)
  async sendDesktopNotification(title, body) {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      if (Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico'
        });
      }
    } catch {}
  }

  // Brauzerdan bildirishnomalarga ruxsat so'rash
  async requestDesktopPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    try {
      const perm = await Notification.requestPermission();
      return perm;
    } catch {
      return 'denied';
    }
  }

  getDesktopPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  }

  // Barcha bildirishnomalarni olish
  getAll() {
    if (typeof window === 'undefined') return INITIAL_NOTIFICATIONS;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
        return INITIAL_NOTIFICATIONS;
      }
      return JSON.parse(raw);
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  }

  // Saqlash va obunachilarni xabardor qilish
  save(notifications) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
      this.emitChange();
    } catch (e) {
      console.error("Bildirishnomalarni saqlashda xatolik:", e);
    }
  }

  emitChange() {
    const list = this.getAll();
    this.listeners.forEach(fn => fn(list));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ecoshr_notifications_updated', { detail: list }));
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getAll());
    return () => this.listeners.delete(fn);
  }

  // Yangi bildirishnoma qo'shish (markaziy API)
  notify({
    title,
    desc,
    category = 'davomat', // 'kadrlar' | 'davomat' | 'moliya'
    iconType = 'check', // 'clock' | 'check' | 'warning' | 'alert' | 'sparkles'
    targetTab = 'dashboard',
    actionType = 'link', // 'link' | 'approval' | 'none'
    actionLabel = "Ko'rish",
    relatedId = null
  }) {
    const colorMap = {
      clock: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20",
      check: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20",
      warning: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20",
      alert: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20",
      sparkles: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20"
    };

    const newNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      desc,
      time: "Hozirginagina",
      timestamp: Date.now(),
      category,
      iconType,
      color: colorMap[iconType] || colorMap.check,
      isRead: false,
      targetTab,
      actionType,
      actionLabel,
      relatedId,
      approvalStatus: null
    };

    const list = this.getAll();
    const updated = [newNotif, ...list].slice(0, 30); // Oxirgi 30 ta xabarni saqlash
    this.save(updated);
    this.playChime();
    this.sendDesktopNotification(title, desc);

    return newNotif;
  }

  // O'qilgan deb belgilash
  markAsRead(id) {
    const list = this.getAll();
    const updated = list.map(n => n.id === id ? { ...n, isRead: true } : n);
    this.save(updated);
  }

  // Barchasini o'qilgan qilish
  markAllAsRead() {
    const list = this.getAll();
    const updated = list.map(n => ({ ...n, isRead: true }));
    this.save(updated);
    this.playChime();
  }

  // O'chirish
  dismiss(id) {
    const list = this.getAll();
    const updated = list.filter(n => n.id !== id);
    this.save(updated);
  }

  // Barchasini tozalash
  clearAll() {
    this.save([]);
  }

  // Ovoz holatini tekshirish / almashtirish
  isSoundEnabled() {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(SOUND_KEY) !== 'false';
  }

  setSoundEnabled(enabled) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(SOUND_KEY, String(enabled));
  }

  // ========================================================
  // REAL HARAKATLAR: Arizani tasdiqlash yoki rad etish
  // Bildirishnoma orqali bosilganda haqiqiy AttendanceView bazasini yangilaydi!
  // ========================================================
  handleApprovalAction(notifId, status, rejectReason = '') {
    const list = this.getAll();
    const targetNotif = list.find(n => n.id === notifId);
    
    // 1. Bildirishnomaning o'zini yangilash
    const updatedList = list.map(n => {
      if (n.id === notifId) {
        return {
          ...n,
          approvalStatus: status, // 'approved' | 'rejected'
          isRead: true
        };
      }
      return n;
    });
    this.save(updatedList);
    this.playChime();

    // 2. Agar bildirishnoma biror arizaga biriktirilgan bo'lsa (relatedId: "ARZ-...")
    const requestId = targetNotif?.relatedId;
    if (requestId && typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(LEAVE_REQUESTS_KEY);
        let reqs = raw ? JSON.parse(raw) : null;
        if (reqs && Array.isArray(reqs)) {
          reqs = reqs.map(r => {
            if (String(r.id) === String(requestId)) {
              return {
                ...r,
                status: status === 'approved' ? 'Approved' : 'Rejected',
                rejectReason: status === 'rejected' ? (rejectReason || "Rahbariyat tomonidan rad etildi") : undefined,
                updatedAt: new Date().toISOString()
              };
            }
            return r;
          });
          localStorage.setItem(LEAVE_REQUESTS_KEY, JSON.stringify(reqs));
        }

        // AttendanceView ga jonli xabar yuborish
        window.dispatchEvent(new CustomEvent('ecoshr_leave_request_status_changed', {
          detail: { requestId, status: status === 'approved' ? 'Approved' : 'Rejected', rejectReason }
        }));
      } catch (err) {
        console.warn("Arizani sinxronlashda xatolik:", err);
      }
    }

    // 3. Tasdiqlangan / Rad etilganligi haqida tizimga aks-sado xabari
    if (targetNotif) {
      const actionText = status === 'approved' ? 'tasdiqlandi' : 'rad etildi';
      this.notify({
        title: `Ariza ${actionText}`,
        desc: `${targetNotif.title} - muvaffaqiyatli ${actionText}. Barcha jurnallar yangilandi.`,
        category: 'davomat',
        iconType: status === 'approved' ? 'check' : 'alert',
        targetTab: 'arizalar',
        actionType: 'link',
        actionLabel: "Arizalar jurnalini ochish"
      });
    }
  }
}

export const notificationService = new NotificationService();
export default notificationService;
