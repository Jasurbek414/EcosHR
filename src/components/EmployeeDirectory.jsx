import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  Download, 
  Plus, 
  Phone, 
  Mail, 
  Building2, 
  MapPin, 
  MoreVertical,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Trash2,
  AlertTriangle,
  X,
  Check
} from 'lucide-react';

export default function EmployeeDirectory({ 
  employees = [], 
  onSelectEmployee, 
  onOpenAddModal, 
  onDeleteAllEmployees, 
  onDeleteEmployee 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedWorkMode, setSelectedWorkMode] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12); // Sahifadagi xodimlar soni (standart 12 ta)

  // O'chirish holatlari
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  const departments = useMemo(() => {
    const uniqueDepts = Array.from(new Set(employees.map(e => e.department).filter(Boolean)));
    return [
      { id: "all", name: "Barcha bo'limlar", count: employees.length },
      ...uniqueDepts.map(d => ({
        id: d,
        name: d,
        count: employees.filter(e => e.department === d).length
      }))
    ];
  }, [employees]);

  const getEmpWorkMode = (emp) => {
    if (emp.workMode) return emp.workMode;
    const numId = parseInt(String(emp.id).replace(/[^0-9]/g, '')) || 1;
    return numId % 7 === 1 ? 'soatbay' : numId % 7 === 3 ? 'kunbay' : 'oybay';
  };

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchSearch = 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchDept = selectedDept === 'all' || emp.department === selectedDept;
      const matchStatus = selectedStatus === 'all' || emp.status === selectedStatus;
      
      const empMode = getEmpWorkMode(emp);
      const matchWorkMode = selectedWorkMode === 'all' || empMode === selectedWorkMode;

      return matchSearch && matchDept && matchStatus && matchWorkMode;
    });
  }, [employees, searchTerm, selectedDept, selectedStatus, selectedWorkMode]);

  // Filtrlash o'zgarganda yoki sahifa hajmi o'zgarganda 1-sahifaga qaytarish
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedDept, selectedStatus, selectedWorkMode, pageSize]);

  // Jami sahifalar soni
  const totalPages = useMemo(() => {
    if (pageSize === 'all') return 1;
    return Math.max(1, Math.ceil(filteredEmployees.length / Number(pageSize)));
  }, [filteredEmployees.length, pageSize]);

  // Joriy sahifada ko'rsatiladigan xodimlar ro'yxati
  const paginatedEmployees = useMemo(() => {
    if (pageSize === 'all') return filteredEmployees;
    const size = Number(pageSize);
    const start = (currentPage - 1) * size;
    return filteredEmployees.slice(start, start + size);
  }, [filteredEmployees, currentPage, pageSize]);

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  const getWorkModeBadge = (mode) => {
    switch (mode) {
      case 'kunbay':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-200/80 dark:border-cyan-500/30">
            <span>📅</span>
            <span>Kunbay</span>
          </span>
        );
      case 'soatbay':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30">
            <span>⏱️</span>
            <span>Soatbay</span>
          </span>
        );
      case 'oybay':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/30">
            <span>💳</span>
            <span>Oylik</span>
          </span>
        );
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Faol
          </span>
        );
      case 'on_leave':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Ta'tilda
          </span>
        );
      case 'probation':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            Sinov muddati
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold dark:bg-white/[0.05] bg-slate-100 text-slate-600 dark:text-slate-400">
            {status}
          </span>
        );
    }
  };

  const exportCSV = () => {
    const headers = ["ID,Ism,Lavozim,Bo'lim,Telefon,Email,Holat,Oylik\n"];
    const rows = filteredEmployees.map(e => 
      `"${e.id}","${e.name}","${e.role}","${e.department}","${e.phone}","${e.email}","${e.status}","${e.salary}"\n`
    );
    const blob = new Blob([headers.concat(rows)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "xodimlar_royxati.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmDeleteAll = async (e) => {
    if (e) e.preventDefault();
    const cleanText = deleteConfirmText.trim().toUpperCase();
    if (cleanText !== 'OCHIRISH' && cleanText !== 'DELETE') {
      alert("Iltimos, tasdiqlash uchun 'OCHIRISH' so'zini kiriting.");
      return;
    }
    setIsDeleting(true);
    try {
      if (onDeleteAllEmployees) {
        await onDeleteAllEmployees();
      }
      setIsDeleteAllModalOpen(false);
      setDeleteConfirmText('');
    } catch (err) {
      alert("Xodimlarni o'chirishda xatolik: " + (err.message || err));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmDeleteSingle = async () => {
    if (!employeeToDelete) return;
    setIsDeleting(true);
    try {
      if (onDeleteEmployee) {
        await onDeleteEmployee(employeeToDelete.id);
      }
      setEmployeeToDelete(null);
    } catch (err) {
      alert("Xodimni o'chirishda xatolik: " + (err.message || err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bento Controls Bar */}
      <div className="bg-white dark:bg-[#101522] border-2 border-slate-200/80 dark:border-white/[0.08] p-4 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Ism, lavozim, ID yoki email orqali tezkor qidiruv..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 text-xs dark:bg-white/[0.03] bg-slate-100/70 border dark:border-white/[0.08] border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500 dark:text-white text-slate-900 placeholder:text-slate-400 transition-all font-medium"
          />
        </div>

        {/* Filters & View Toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3.5 py-2.5 text-xs font-bold dark:bg-[#0d121f] bg-white border dark:border-white/[0.08] border-slate-200 rounded-2xl dark:text-slate-200 text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-xs"
          >
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id} className="dark:bg-[#090D16] bg-white text-slate-900 dark:text-white">
                {dept.name} ({dept.count})
              </option>
            ))}
          </select>

          {/* Work Mode Filter (Oylik, Kunbay, Soatbay) */}
          <select
            value={selectedWorkMode}
            onChange={(e) => setSelectedWorkMode(e.target.value)}
            className="px-3.5 py-2.5 text-xs font-bold dark:bg-[#0d121f] bg-white border dark:border-white/[0.08] border-slate-200 rounded-2xl dark:text-slate-200 text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-xs"
          >
            <option value="all" className="dark:bg-[#090D16] bg-white">Barcha rejimlar</option>
            <option value="oybay" className="dark:bg-[#090D16] bg-white">💳 Oylik (Oklad)</option>
            <option value="kunbay" className="dark:bg-[#090D16] bg-white">📅 Kunbay</option>
            <option value="soatbay" className="dark:bg-[#090D16] bg-white">⏱️ Soatbay</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3.5 py-2.5 text-xs font-bold dark:bg-[#0d121f] bg-white border dark:border-white/[0.08] border-slate-200 rounded-2xl dark:text-slate-200 text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-xs"
          >
            <option value="all" className="dark:bg-[#090D16] bg-white">Barcha holatlar</option>
            <option value="active" className="dark:bg-[#090D16] bg-white">Faol</option>
            <option value="on_leave" className="dark:bg-[#090D16] bg-white">Ta'tilda</option>
            <option value="probation" className="dark:bg-[#090D16] bg-white">Sinov muddatida</option>
          </select>

          {/* Grid / Table Toggle */}
          <div className="flex items-center dark:bg-white/[0.03] bg-slate-100 p-1 rounded-2xl border dark:border-white/[0.08] border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl text-xs transition-all cursor-pointer ${
                viewMode === 'grid' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
              }`}
              title="Bento kartalar"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-xl text-xs transition-all cursor-pointer ${
                viewMode === 'table' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
              }`}
              title="Jadval"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Export Button */}
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] hover:bg-slate-50 dark:hover:bg-white/[0.08] rounded-2xl cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">CSV Eksport</span>
          </button>

          {/* Barcha Xodimlarni O'chirish Button */}
          {employees.length > 0 && onDeleteAllEmployees && (
            <button
              type="button"
              onClick={() => {
                setDeleteConfirmText('');
                setIsDeleteAllModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 rounded-2xl cursor-pointer transition-all shadow-2xs"
              title="Barcha xodimlarni bazadan butunlay o'chirib tashlash"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Barcha Xodimlarni O'chirish</span>
            </button>
          )}
        </div>
      </div>

      {/* Counter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold px-2">
        <div>
          <span>Ko'rsatilmoqda: </span>
          <strong className="text-slate-900 dark:text-white font-mono">
            {filteredEmployees.length === 0 ? 0 : (currentPage - 1) * (pageSize === 'all' ? filteredEmployees.length : Number(pageSize)) + 1}
            {' - '}
            {pageSize === 'all' ? filteredEmployees.length : Math.min(currentPage * Number(pageSize), filteredEmployees.length)}
          </strong>
          <span> dan </span>
          <strong className="text-indigo-600 dark:text-indigo-400 font-mono">{filteredEmployees.length}</strong>
          <span> ta xodim</span>
        </div>
        
        <div className="flex items-center gap-3">
          <span>Jami shtat: <strong className="text-slate-900 dark:text-white font-mono">{employees.length || 257}</strong> nafar</span>
          {totalPages > 1 && (
            <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.06] text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300">
              Sahifa {currentPage} / {totalPages}
            </span>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredEmployees.length === 0 && (
        <div className="bg-white dark:bg-[#101522] border-2 border-slate-200/80 dark:border-white/[0.08] p-12 text-center rounded-3xl shadow-xs">
          <div className="w-12 h-12 rounded-2xl dark:bg-white/[0.04] bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold dark:text-white text-slate-900">Qidiruv bo'yicha xodim topilmadi</h3>
          <p className="text-xs dark:text-slate-400 text-slate-500 mt-1">Filtrlarni tozalab qayta urinib ko'ring</p>
        </div>
      )}

      {/* Bento Grid Cards */}
      {viewMode === 'grid' && paginatedEmployees.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {paginatedEmployees.map((emp) => (
            <div
              key={emp.id}
              onClick={() => onSelectEmployee(emp)}
              className="bg-white dark:bg-[#101522] border-2 border-slate-200/90 dark:border-white/[0.08] hover:border-indigo-500 dark:hover:border-indigo-500 rounded-2xl p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-200 hover:-translate-y-1"
            >
              {/* Yuqori nozik chiziq effekti hoverda */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-gradient-to-r group-hover:from-indigo-500 group-hover:to-violet-500 transition-all"></div>

              <div>
                <div className="flex items-start justify-between mb-3.5">
                  <div className="relative">
                    <img
                      src={emp.avatar}
                      alt={emp.name}
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"; }}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-100 dark:ring-white/10 group-hover:ring-indigo-500 transition-all shadow-sm"
                    />
                    <span className="absolute -bottom-1 -right-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-slate-900 text-white dark:bg-slate-800 border border-slate-700 dark:border-white/10 shadow-xs">
                      {emp.id}
                    </span>
                  </div>
                  <div>{getStatusBadge(emp.status)}</div>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold dark:text-white text-slate-900 tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {emp.name}
                  </h3>
                  <p className="text-xs font-semibold dark:text-slate-400 text-slate-500 mt-0.5 line-clamp-1">
                    {emp.role}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl dark:bg-white/[0.03] bg-slate-50 border dark:border-white/[0.06] border-slate-200/80 text-[11px] font-semibold dark:text-slate-300 text-slate-700 truncate">
                    <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate max-w-[130px]">{emp.department}</span>
                  </div>
                  {getWorkModeBadge(getEmpWorkMode(emp))}
                </div>

                <div className="mt-4 pt-3 border-t dark:border-white/[0.04] border-slate-100 space-y-1.5 text-xs dark:text-slate-400 text-slate-500">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-[11px] font-medium">{emp.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-[11px] font-mono">{emp.phone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t dark:border-white/[0.04] border-slate-100 flex items-center justify-between text-[11px]">
                <span className="dark:text-slate-500 text-slate-400 font-mono">Boshlandi: {emp.joinedDate}</span>
                <div className="flex items-center gap-1.5">
                  {onDeleteEmployee && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEmployeeToDelete(emp);
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                      title="Xodimni o'chirish"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 group-hover:underline flex items-center gap-0.5">
                    Profil <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && paginatedEmployees.length > 0 && (
        <div className="bg-white dark:bg-[#101522] border-2 border-slate-200/80 dark:border-white/[0.08] rounded-3xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="dark:bg-white/[0.03] bg-slate-50 border-b dark:border-white/[0.06] border-slate-200 dark:text-slate-400 text-slate-500 uppercase font-bold tracking-wider text-[10px]">
                <tr>
                  <th className="py-4 px-5">Xodim</th>
                  <th className="py-4 px-4">Bo'lim</th>
                  <th className="py-4 px-4">Rejim</th>
                  <th className="py-4 px-4">Holati</th>
                  <th className="py-4 px-4">Bandlik</th>
                  <th className="py-4 px-4">Aloqa</th>
                  <th className="py-4 px-4">Sana</th>
                  <th className="py-4 px-5 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-white/[0.04] divide-slate-100">
                {paginatedEmployees.map((emp) => (
                  <tr
                    key={emp.id}
                    onClick={() => onSelectEmployee(emp)}
                    className="hover:bg-indigo-50/50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          className="w-9 h-9 rounded-xl object-cover ring-1 dark:ring-white/10 ring-slate-200"
                        />
                        <div>
                          <div className="font-bold dark:text-white text-slate-900 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {emp.name}
                          </div>
                          <div className="text-[11px] dark:text-slate-400 text-slate-500">
                            {emp.role} • <span className="font-mono text-slate-400">{emp.id}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 dark:text-slate-300 text-slate-700 font-bold">
                      {emp.department}
                    </td>
                    <td className="py-3.5 px-4">
                      {getWorkModeBadge(getEmpWorkMode(emp))}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(emp.status)}
                    </td>
                    <td className="py-3.5 px-4 dark:text-slate-400 text-slate-600">
                      {emp.type}
                    </td>
                    <td className="py-3.5 px-4 dark:text-slate-400 text-slate-500 text-[11px]">
                      <div>{emp.email}</div>
                      <div className="font-mono text-slate-400">{emp.phone}</div>
                    </td>
                    <td className="py-3.5 px-4 dark:text-slate-400 text-slate-600 font-mono text-[11px]">
                      {emp.joinedDate}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onSelectEmployee(emp); }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-bold hover:bg-indigo-100 dark:hover:bg-indigo-500/25 border border-indigo-200 dark:border-indigo-500/30 text-[11px] transition-colors cursor-pointer"
                        >
                          Profil
                        </button>
                        {onDeleteEmployee && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEmployeeToDelete(emp);
                            }}
                            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                            title="Xodimni o'chirish"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {filteredEmployees.length > 0 && (
        <div className="bg-white dark:bg-[#101522] border-2 border-slate-200/80 dark:border-white/[0.08] p-4 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          
          {/* Sahifadagi elementlar soni tanlagichi */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span>Har sahifada:</span>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200/80 dark:border-white/[0.06]">
              {[12, 24, 48, 'all'].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setPageSize(size)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    pageSize === size
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.08]'
                  }`}
                >
                  {size === 'all' ? 'Barchasi' : size}
                </button>
              ))}
            </div>
          </div>

          {/* Sahifalar navigatsiyasi */}
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {/* Birinchi sahifa */}
              <button
                type="button"
                onClick={() => changePage(1)}
                disabled={currentPage === 1}
                title="Birinchi sahifa"
                className="p-2 rounded-xl border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>

              {/* Oldingi sahifa */}
              <button
                type="button"
                onClick={() => changePage(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Oldingi</span>
              </button>

              {/* Sahifa raqamlari */}
              <div className="flex items-center gap-1">
                {getPageNumbers().map((num, idx) => (
                  num === '...' ? (
                    <span key={`dots-${idx}`} className="px-1.5 py-1 text-slate-400 text-xs font-mono select-none">...</span>
                  ) : (
                    <button
                      key={num}
                      type="button"
                      onClick={() => changePage(num)}
                      className={`min-w-8 h-8 px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                        currentPage === num
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] border border-transparent hover:border-slate-200 dark:hover:border-white/[0.08]'
                      }`}
                    >
                      {num}
                    </button>
                  )
                ))}
              </div>

              {/* Keyingi sahifa */}
              <button
                type="button"
                onClick={() => changePage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <span className="hidden sm:inline">Keyingi</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {/* Oxirgi sahifa */}
              <button
                type="button"
                onClick={() => changePage(totalPages)}
                disabled={currentPage === totalPages}
                title="Oxirgi sahifa"
                className="p-2 rounded-xl border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL: BARCHA XODIMLARNI O'CHIRISH (CONFIRM DELETE ALL)  */}
      {/* ──────────────────────────────────────────────────────── */}
      {isDeleteAllModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#0c0f17] border border-rose-200 dark:border-rose-500/30 rounded-3xl p-6 sm:p-7 shadow-2xl relative text-slate-900 dark:text-white">
            <div className="flex items-center justify-between pb-3 border-b border-rose-100 dark:border-rose-500/20 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-rose-600 dark:text-rose-400">
                    Barcha Xodimlarni O‘chirish
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ma'lumotlar bazasini butunlay tozalash
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDeleteAllModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDeleteAll} className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 leading-relaxed">
                <p className="font-bold mb-1">⚠️ DIQQAT! Ushbu amal qaytarilmaydi:</p>
                <p>
                  Tizimdagi barcha <b>{employees.length} nafar</b> xodimlarning profillari, shaxsiy kartalari va yuz biometrik ma'lumotlari butunlay o‘chiriladi.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tasdiqlash uchun quyidagi maydonga <span className="font-mono text-rose-600 dark:text-rose-400 font-black">OCHIRISH</span> so‘zini kiriting:
                </label>
                <input
                  type="text"
                  required
                  placeholder="OCHIRISH"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-white/[0.03] border-2 border-slate-300 dark:border-white/[0.1] rounded-xl text-slate-900 dark:text-white font-mono font-bold tracking-wider focus:outline-none focus:border-rose-500 uppercase"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setIsDeleteAllModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Bekor Qilish
                </button>
                <button
                  type="submit"
                  disabled={
                    isDeleting || 
                    (deleteConfirmText.trim().toUpperCase() !== 'OCHIRISH' && deleteConfirmText.trim().toUpperCase() !== 'DELETE')
                  }
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold shadow-lg shadow-rose-600/25 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isDeleting ? "O‘chirilmoqda..." : "Ha, Barchasini O‘chirish"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL: BITTA XODIMNI O'CHIRISH (CONFIRM SINGLE DELETE)   */}
      {/* ──────────────────────────────────────────────────────── */}
      {employeeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#0c0f17] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 shadow-2xl relative text-slate-900 dark:text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Xodimni O‘chirish
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ID: {employeeToDelete.id}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
              Haqiqatan ham <strong className="text-slate-900 dark:text-white">«{employeeToDelete.name}»</strong> xodimini tizimdan o‘chirib tashlamoqchimisiz?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-white/[0.06] text-xs">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setEmployeeToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
              >
                Bekor Qilish
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDeleteSingle}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-md shadow-rose-600/20 cursor-pointer"
              >
                {isDeleting ? "O‘chirilmoqda..." : "O‘chirish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
