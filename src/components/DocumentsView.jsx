import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  Upload,
  Search,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  X,
  FilePlus
} from 'lucide-react';
import { API_BASE, HrApi } from '../services/api';

export default function DocumentsView({ employees = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    employeeId: '',
    type: 'Mehnat shartnomasi',
    category: 'Mehnat shartnomasi',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: 'Muddatsiz',
    signStatus: 'Imzolangan (E-imzo)'
  });

  const loadDocs = async () => {
    setLoading(true);
    const docs = await HrApi.getDocuments();
    setContracts(Array.isArray(docs) ? docs : []);
    setLoading(false);
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      const emp = employees.find(x => String(x.id) === String(form.employeeId));
      const fd = new FormData();
      if (selectedFile) fd.append('file', selectedFile);
      fd.append('employeeId', form.employeeId);
      fd.append('employeeName', emp ? emp.name : 'Umumiy kompaniya hujjati');
      fd.append('type', form.type || selectedFile?.name || 'Hujjat');
      fd.append('category', form.category);
      fd.append('startDate', form.startDate);
      fd.append('endDate', form.endDate || 'Muddatsiz');
      fd.append('signStatus', form.signStatus);

      const res = await HrApi.uploadDocument(fd);
      if (res?.success && res.document) {
        setContracts(prev => [res.document, ...prev]);
        setIsUploadOpen(false);
        setSelectedFile(null);
        if (fileRef.current) fileRef.current.value = '';
      } else {
        alert(res?.error || "Hujjatni yuklashda xatolik!");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`"${title}" hujjatini o'chirishni tasdiqlaysizmi?`)) return;
    await HrApi.deleteDocument(id);
    setContracts(prev => prev.filter(c => c.id !== id));
  };

  const filtered = contracts.filter(c => {
    const q = searchTerm.toLowerCase();
    return (
      String(c.employeeName || '').toLowerCase().includes(q) ||
      String(c.type || '').toLowerCase().includes(q) ||
      String(c.id || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-500/[0.06] border border-amber-200 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-amber-950 dark:text-white">Mehnat munosabatlari va hujjatlar nazorati</h3>
            <p className="text-xs text-amber-800 dark:text-amber-200/80 mt-0.5">
              Xodimlar shartnomalari, buyruqlar va NDA hujjatlarining markaziy arxiv reestri.
            </p>
          </div>
        </div>
        <button
          onClick={loadDocs}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white dark:text-black rounded-2xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shadow-xs"
        >
          Ro'yxatni yangilash
        </button>
      </div>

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
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md shadow-indigo-600/25 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Yangi hujjat yuklash</span>
        </button>
      </div>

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
                <th className="py-4 px-5 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">Yuklanmoqda...</td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">Hozircha yuklangan hujjatlar yo'q</td>
                </tr>
              )}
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
                    {item.startDate} — <span className="text-slate-700 dark:text-slate-300">{item.endDate}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/25">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      {item.signStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {item.filePath && (
                        <a
                          href={`${API_BASE}${item.filePath}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-200 font-mono text-[11px] transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{item.fileSize}</span>
                        </a>
                      )}
                      <button
                        onClick={() => handleDelete(item.id, item.type)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                        title="O'chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-[#0d121f] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FilePlus className="w-5 h-5 text-indigo-500" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Yangi Hujjat Yuklash</h3>
              </div>
              <button onClick={() => setIsUploadOpen(false)} className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Xodim</label>
                <select
                  value={form.employeeId}
                  onChange={e => setForm({ ...form, employeeId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                >
                  <option value="">Umumiy kompaniya hujjati</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} (#{emp.id})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Hujjat Nomi *</label>
                <input
                  type="text"
                  required
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Boshlanish</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tugash muddati</label>
                  <input type="text" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fayl biriktirish (PDF/DOCX/JPG)</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-500"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsUploadOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 font-bold cursor-pointer">Bekor qilish</button>
                <button type="submit" disabled={isUploading} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
                  {isUploading ? "Yuklanmoqda..." : "Saqlash"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
