/**
 * EcosHR - Xavfsiz Storage va Rasm Kompressiya Xizmati
 * Brauzer xotirasi (localStorage 5MB kvotasi) to'lib qolishi va
 * ma'lumotlar saqlanmay qolishining oldini oladi.
 */

export const StorageService = {
  /**
   * localStorage to'lib qolgan bo'lsa eski va o'ta katta ma'lumotlarni tozalash
   */
  cleanBloatedData() {
    if (typeof window === 'undefined') return;
    try {
      const keysToInspect = Object.keys(localStorage);
      for (const k of keysToInspect) {
        const val = localStorage.getItem(k);
        // Agar biror kalit 300KB dan katta bo'lsa (masalan noto'g'ri yuklangan katta base64 rasm)
        if (val && val.length > 300000) {
          console.warn(`[StorageService] Katta hajm aniqlandi (${k}: ${Math.round(val.length / 1024)}KB). Tozalanmoqda.`);
          if (k === 'ecoshr_admin_profile') {
            try {
              const p = JSON.parse(val);
              // Agar avatar juda katta bo'lsa uni standart rasmga almashtirish
              if (p.avatar && p.avatar.length > 100000) {
                p.avatar = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80";
                localStorage.setItem(k, JSON.stringify(p));
              }
            } catch {
              localStorage.removeItem(k);
            }
          } else if (k === 'ecoshr_session') {
            try {
              const s = JSON.parse(val);
              if (s.avatar && s.avatar.length > 100000) {
                s.avatar = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80";
                localStorage.setItem(k, JSON.stringify(s));
              }
            } catch {
              // Ignore
            }
          } else if (k.startsWith('ecoshr_avatar_')) {
            localStorage.removeItem(k);
          }
        }
      }
    } catch (e) {
      console.error("[StorageService] Clean error:", e);
    }
  },

  /**
   * Xavfsiz setItem: QuotaExceededError bo'lsa avtomatik tozalab qayta urinadi
   */
  safeSet(key, value) {
    if (typeof window === 'undefined') return false;
    const strVal = typeof value === 'string' ? value : JSON.stringify(value);
    try {
      localStorage.setItem(key, strVal);
      return true;
    } catch (e) {
      console.warn(`[StorageService] setItem xatosi (${key}):`, e.name);
      // QuotaExceededError bo'lsa
      this.cleanBloatedData();
      try {
        localStorage.setItem(key, strVal);
        return true;
      } catch (err2) {
        console.error(`[StorageService] Saqlash mutlaqo imkonsiz (${key}):`, err2);
        return false;
      }
    }
  },

  safeGet(key, defaultVal = null) {
    if (typeof window === 'undefined') return defaultVal;
    try {
      const item = localStorage.getItem(key);
      if (!item) return defaultVal;
      try {
        return JSON.parse(item);
      } catch {
        return item;
      }
    } catch {
      return defaultVal;
    }
  },

  /**
   * Rasmni brauzer Canvas orqali kichik formatga (max 320x320 JPEG, ~25KB) siqish
   */
  compressImage(file, maxWidth = 320, maxHeight = 320, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        return reject(new Error("Yaroqsiz rasm fayli"));
      }

      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;

          // Proporsional o'lchamni qisqartirish
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Kichik hajmli DataURL (JPEG)
          const dataUrl = canvas.toDataURL('image/jpeg', quality);

          // Blob formatga o'tkazish (Serverga yuklash uchun)
          canvas.toBlob((blob) => {
            resolve({ blob, dataUrl, width, height });
          }, 'image/jpeg', quality);
        };
        img.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi"));
        img.src = readerEvent.target.result;
      };
      reader.onerror = () => reject(new Error("Faylni yuklashda xatolik"));
      reader.readAsDataURL(file);
    });
  }
};

export default StorageService;
