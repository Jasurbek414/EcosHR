import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';
import notificationService from '../services/notificationService';
import { FaceIdApi } from '../services/api';

const DEPARTMENTS = [
  "Axborot Texnologiyalari",
  "Rahbariyat",
  "HR & Kadrlar",
  "Moliya & Buxgalteriya",
  "Savdo & Mijozlar",
  "Ishlab Chiqarish",
  "Marketing & PR"
];

export default function AddEmployeeModal({ isOpen, onClose, onAddEmployee }) {
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    department: 'Axborot Texnologiyalari',
    email: '',
    phone: '+998 ',
    type: "To'liq stavka",
    workMode: 'oybay', // 'oybay' | 'kunbay' | 'soatbay'
    rateAmount: '18000000',
    salary: '18,000,000 UZS',
    joinedDate: new Date().toLocaleDateString('uz-UZ'),
    location: 'Toshkent, Bosh ofis',
    passport: 'AB ',
    inn: '',
    gender: 'Erkak',
    vacationBalance: 21,
    usedVacation: 0,
    skills: 'React, Node.js, Muloqot'
  });

  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.role || !formData.email) {
      alert("Iltimos, asosiy maydonlarni to'ldiring!");
      return;
    }

    const numRate = parseInt(String(formData.rateAmount || formData.salary || '').replace(/[^0-9]/g, '')) || 18000000;
    const empNo = String(Math.floor(1000 + Math.random() * 9000));
    const dailyRate = formData.workMode === 'kunbay' ? numRate : Math.round(numRate / 22);
    const hourlyRate = formData.workMode === 'soatbay' ? numRate : Math.round(numRate / 176);

    setIsSaving(true);
    const res = await FaceIdApi.createUser({
      employee_no: empNo,
      name: formData.name,
      role: formData.role,
      department: formData.department,
      email: formData.email,
      phone: formData.phone,
      workMode: formData.workMode,
      rawSalary: numRate,
      dailyRate,
      hourlyRate,
      joinedDate: formData.joinedDate,
      location: formData.location,
      skills: formData.skills
    });
    setIsSaving(false);

    if (!res || !res.success || !res.user) {
      alert(res?.error || "Xodimni server bazasiga saqlashda xatolik yuz berdi!");
      return;
    }

    const savedEmp = {
      ...res.user,
      type: formData.type,
      gender: formData.gender,
      passport: formData.passport,
      inn: formData.inn
    };

    onAddEmployee(savedEmp);

    notificationService.notify({
      title: "Yangi xodim qabul qilindi",
      desc: `${savedEmp.name} — ${savedEmp.role} (${savedEmp.department}) bazaga saqlandi.`,
      category: "kadrlar",
      iconType: "check",
      targetTab: "xodimlar",
      actionType: "link",
      actionLabel: "Profilni ko'rish"
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#0b0f19] w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-white/10">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/30">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">Yangi Xodim Qo'shish</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Kadrlar hisobi bazasiga yangi mutaxassis kiritish</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">To'liq Ism Sharif (F.I.O) *</label>
              <input
                type="text"
                required
                placeholder="Masalan: Sardor Rustamov"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-400 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Lavozim nomi *</label>
              <input
                type="text"
                required
                placeholder="Masalan: DevOps Muhandisi"
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-400 transition-all font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Bo'lim</label>
              <select
                value={formData.department}
                onChange={e => setFormData({...formData, department: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 cursor-pointer font-medium"
              >
                {DEPARTMENTS.map(deptName => (
                  <option key={deptName} value={deptName} className="bg-white dark:bg-[#090D16] text-slate-900 dark:text-white">{deptName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Bandlik turi</label>
              <select
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 cursor-pointer font-medium"
              >
                <option value="To'liq stavka" className="bg-white dark:bg-[#090D16] text-slate-900 dark:text-white">To'liq stavka (Full-time)</option>
                <option value="Yarim stavka" className="bg-white dark:bg-[#090D16] text-slate-900 dark:text-white">Yarim stavka (Part-time)</option>
                <option value="Gibrid / Masofaviy" className="bg-white dark:bg-[#090D16] text-slate-900 dark:text-white">Gibrid / Masofaviy</option>
                <option value="Amaliyotchi" className="bg-white dark:bg-[#090D16] text-slate-900 dark:text-white">Amaliyotchi (Intern)</option>
              </select>
            </div>
          </div>

          {/* Ish va Haq to'lash Rejimi (Oylik, Kunbay, Soatbay) */}
          <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/[0.06] border border-indigo-200/80 dark:border-indigo-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-indigo-950 dark:text-indigo-200 uppercase tracking-wider block">
                Ish Va Haq To'lash Rejimi *
              </label>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-white dark:bg-white/[0.08] px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-500/30">
                {formData.workMode === 'oybay' ? 'Oylik Oklad' : formData.workMode === 'kunbay' ? 'Kunbay Hisob' : 'Soatbay Hisob'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, workMode: 'oybay', rateAmount: '18000000' })}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  formData.workMode === 'oybay'
                    ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-xs'
                    : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-indigo-300'
                }`}
              >
                <div className="text-xs">💳 Oylik</div>
                <div className="text-[10px] opacity-80 mt-0.5">Standart oklad</div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, workMode: 'kunbay', rateAmount: '450000' })}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  formData.workMode === 'kunbay'
                    ? 'bg-cyan-600 text-white border-cyan-600 font-bold shadow-xs'
                    : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-cyan-300'
                }`}
              >
                <div className="text-xs">📅 Kunbay</div>
                <div className="text-[10px] opacity-80 mt-0.5">Kunlik stavka</div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, workMode: 'soatbay', rateAmount: '60000' })}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  formData.workMode === 'soatbay'
                    ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-xs'
                    : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-amber-300'
                }`}
              >
                <div className="text-xs">⏱️ Soatbay</div>
                <div className="text-[10px] opacity-80 mt-0.5">Soatlik stavka</div>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                  {formData.workMode === 'oybay' && "Oylik Maosh / Oklad (so'm)"}
                  {formData.workMode === 'kunbay' && "Kunlik Stavka (so'm / kun)"}
                  {formData.workMode === 'soatbay' && "Soatlik Stavka (so'm / soat)"}
                </label>
                <input
                  type="number"
                  value={formData.rateAmount}
                  onChange={e => setFormData({...formData, rateAmount: e.target.value})}
                  placeholder="Masalan: 18000000"
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono font-bold"
                />
              </div>

              <div className="flex flex-col justify-end">
                <div className="p-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white block">Hisob-kitob qoidasi:</span>
                  {formData.workMode === 'oybay' && "Oylik qat'iy oklad asosida (oyiga 22 ish kuni)."}
                  {formData.workMode === 'kunbay' && `${Number(formData.rateAmount || 0).toLocaleString()} so'm × turniketda ishlangan kunlar.`}
                  {formData.workMode === 'soatbay' && `${Number(formData.rateAmount || 0).toLocaleString()} so'm × turniketda ishlangan soatlar.`}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Korporativ Email *</label>
              <input
                type="email"
                required
                placeholder="ism.familiya@company.uz"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-400 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Telefon raqam</label>
              <input
                type="text"
                placeholder="+998 (90) 000-00-00"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-400 transition-all font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Oylik maosh (Oklad)</label>
              <input
                type="text"
                value={formData.salary}
                onChange={e => setFormData({...formData, salary: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Boshlanish sanasi</label>
              <input
                type="text"
                value={formData.joinedDate}
                onChange={e => setFormData({...formData, joinedDate: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Jinsi</label>
              <select
                value={formData.gender}
                onChange={e => setFormData({...formData, gender: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="Erkak" className="bg-white dark:bg-[#090D16]">Erkak</option>
                <option value="Ayol" className="bg-white dark:bg-[#090D16]">Ayol</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Ko'nikmalar (vergul bilan)</label>
            <input
              type="text"
              placeholder="Figma, UI/UX, Boshqaruv"
              value={formData.skills}
              onChange={e => setFormData({...formData, skills: e.target.value})}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              {isSaving ? "Saqlanmoqda..." : "Saqlash va Tasdiqlash"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
