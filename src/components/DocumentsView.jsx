import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Upload, 
  Search, 
  AlertTriangle, 
  CheckCircle2
} from 'lucide-react';

const INITIAL_CONTRACTS = [
  {
    id: "SH-2024/098",
    employeeName: "Muhammadjon Boltabaev",
    type: "Mehnat shartnomasi (Muddatsiz)",
    startDate: "10.01.2024",
    endDate: "Muddatsiz",
    status: "active",
    fileSize: "1.8 MB",
    signStatus: "Imzolangan (E-imzo)"
  },
  {
    id: "SH-2023/452",
    employeeName: "Dedaxojayev Shokirjon",
    type: "Masofaviy ish shartnomasi",
    startDate: "18.09.2022",
    endDate: "18.09.2025",
    status: "active",
    fileSize: "2.4 MB",
    signStatus: "Imzolangan (E-imzo)"
  },
  {
    id: "SH-2021/112",
    employeeName: "Jamshit Muzaffarov",
    type: "Muddatsiz mehnat shartnomasi",
    startDate: "01.03.2021",
    endDate: "Muddatsiz",
    status: "active",
    fileSize: "3.1 MB",
    signStatus: "Imzolangan (E-imzo)"
  },
  {
    id: "NDA-2024/014",
    employeeName: "Abdurasul Kholdorov",
    type: "Konfidensiallik to'g'risida bitim (NDA)",
    startDate: "12.01.2022",
    endDate: "12.01.2027",
    status: "active",
    fileSize: "950 KB",
    signStatus: "Imzolangan (E-imzo)"
  },
  {
    id: "BUY-2024/31",
    employeeName: "Dedaxojayev Shokirjon",
    type: "Rag'batlantirish to'g'risida buyruq",
    startDate: "01.02.2024",
    endDate: "-",
    status: "active",
    fileSize: "620 KB",
    signStatus: "Tasdiqlangan"
  }
];

export default function DocumentsView() {
  const [searchTerm, setSearchTerm] = useState('');
  const [contracts] = useState(INITIAL_CONTRACTS);

  const filtered = contracts.filter(c => {
    const matchSearch = c.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        c.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        c.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-500/[0.06] border border-amber-200 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-amber-950 dark:text-white">Mehnat munosabatlari va hujjatlar nazorati</h3>
            <p className="text-xs text-amber-800 dark:text-amber-200/80 mt-0.5">
              Barcha xodimlarning mehnat shartnomalari va buyruqlari E-imzo orqali tasdiqlangan.
            </p>
          </div>
        </div>
        <button 
          onClick={() => alert("Hujjatlar sinxronizatsiyasi muvaffaqiyatli amalga oshirildi.")}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white dark:text-black rounded-2xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shadow-xs"
        >
          Hujjatlarni tekshirish
        </button>
      </div>

      {/* Action Bar */}
      <div className="p-4 rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Hujjat raqami yoki xodim ismini kiriting..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] rounded-2xl focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium"
          />
        </div>

        <button 
          onClick={() => alert("Yangi shartnoma yuklash")}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md shadow-indigo-600/25 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Yangi hujjat yuklash</span>
        </button>
      </div>

      {/* Contracts Table */}
      <div className="rounded-3xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-sm tracking-tight">Kadrlar Hujjatlari va E-imzo Reestri</h3>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">Jami: {contracts.length} ta hujjat</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.06] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider text-[10px]">
              <tr>
                <th className="py-4 px-5">Raqam</th>
                <th className="py-4 px-4">Xodim</th>
                <th className="py-4 px-4">Hujjat Turi</th>
                <th className="py-4 px-4">Muddati</th>
                <th className="py-4 px-4">E-imzo Holati</th>
                <th className="py-4 px-5 text-right">Yuklab olish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                  <td className="py-3.5 px-5 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {item.id}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                    {item.employeeName}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium">
                    {item.type}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    {item.startDate} — <span className={item.status === 'expiring_soon' ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-slate-700 dark:text-slate-300'}>{item.endDate}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/25">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      {item.signStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button 
                      onClick={() => alert(`${item.id} hujjati yuklab olinmoqda...`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 font-mono text-[11px] cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{item.fileSize}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}