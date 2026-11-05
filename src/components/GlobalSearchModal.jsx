import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

export default function GlobalSearchModal({ isOpen, onClose, onSelectEmployee, employees = [] }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredEmployees = employees.filter(e => 
    e.name?.toLowerCase().includes(query.toLowerCase()) ||
    e.role?.toLowerCase().includes(query.toLowerCase()) ||
    e.department?.toLowerCase().includes(query.toLowerCase()) ||
    String(e.id).includes(query)
  ).slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
      <div className="glass-card bg-[#0b0f19]/95 w-full max-w-xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden flex flex-col">
        {/* Input Bar */}
        <div className="p-4 border-b border-white/[0.08] flex items-center gap-3">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            autoFocus
            type="text"
            placeholder="Xodim ismi, lavozimi, ID yoki bo'limi..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-xs font-semibold outline-none bg-transparent text-white placeholder:text-slate-500"
          />
          <button 
            onClick={onClose}
            className="p-1 rounded-xl glass-button text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="p-3 max-h-96 overflow-y-auto space-y-3 text-xs">
          <div>
            <div className="px-2 py-1 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Xodimlar ({filteredEmployees.length})
            </div>
            {filteredEmployees.length === 0 ? (
              <div className="p-4 text-center text-slate-500">Hech qanday ma'lumot topilmadi</div>
            ) : (
              filteredEmployees.map(emp => (
                <div 
                  key={emp.id}
                  onClick={() => {
                    onSelectEmployee(emp);
                    onClose();
                  }}
                  className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-white/[0.04] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={emp.avatar} 
                      alt="" 
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"; }}
                      className="w-8 h-8 rounded-xl object-cover ring-1 ring-white/10" 
                    />
                    <div>
                      <div className="font-bold text-white text-xs">{emp.name}</div>
                      <div className="text-[11px] text-slate-400">{emp.role} • {emp.department}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20">
                    #{emp.id}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 border-t border-white/[0.06] bg-black/20 flex items-center justify-between text-[11px] text-slate-500">
          <span>Tanlash uchun bosing</span>
          <span className="font-mono">ESC yopish</span>
        </div>
      </div>
    </div>
  );
}