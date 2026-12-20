import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import EmployeeDirectory from './components/EmployeeDirectory';
import AttendanceView from './components/AttendanceView';
import PayrollView from './components/PayrollView';
import ReportsView from './components/ReportsView';
import FaceIdView from './components/FaceIdView';
import SettingsView from './components/SettingsView';
import EmployeeDetailModal from './components/EmployeeDetailModal';
import AddEmployeeModal from './components/AddEmployeeModal';
import GlobalSearchModal from './components/GlobalSearchModal';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import SuperAdminLogin from './components/superadmin/SuperAdminLogin';
import SuperAdminView from './components/superadmin/SuperAdminView';
import SuperadminApi from './services/superadminApi';
import { Ban, ShieldCheck } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { apiFetch, FaceIdApi, SettingsApi } from './services/api';
import { AuthService } from './services/auth';
import StorageService from './services/storage';

const VALID_TABS = [
  'dashboard', 
  'xodimlar', 
  'davomat', 
  'tabel',
  'kechikishlar',
  'arizalar', 
  'sababli', 
  'buxgalteriya', 
  'kpi', 
  'jarimalar', 
  'faceid', 
  'sozlamalar',
  'davomat-arizalar',
  'davomat-sababli',
  'buxgalteriya-kpi',
  'buxgalteriya-jarimalar',
  'hisobotlar'
];

const getInitialTab = () => {
  if (typeof window !== 'undefined') {
    // 1. URL hash orqali tekshirish (masalan, #faceid yoki #davomat)
    const hash = window.location.hash.replace('#', '').trim().toLowerCase();
    if (VALID_TABS.includes(hash)) {
      return hash;
    }
    // 2. localStorage orqali tekshirish
    const saved = localStorage.getItem('ecoshr_active_tab');
    if (saved && VALID_TABS.includes(saved)) {
      return saved;
    }
  }
  return 'dashboard';
};

function MainApp() {
  // Superadmin Routing Check (/spd yoki #/spd yoki #spd)
  const [isSpdRoute, setIsSpdRoute] = useState(() => {
    if (typeof window === 'undefined') return false;
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    return path.startsWith('/spd') || hash.startsWith('#/spd') || hash === '#spd';
  });

  const [showLogin, setShowLogin] = useState(() => {
    if (typeof window === 'undefined') return false;
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    return path === '/login' || hash === '#login';
  });

  const [superUser, setSuperUser] = useState(() => {
    return SuperadminApi.getStoredSession();
  });

  const [companyStatus, setCompanyStatus] = useState(null);

  // Sync /spd and #login routes across history events
  useEffect(() => {
    const handleLocationSync = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      setIsSpdRoute(path.startsWith('/spd') || hash.startsWith('#/spd') || hash === '#spd');
      setShowLogin(path === '/login' || hash === '#login');
    };

    window.addEventListener('popstate', handleLocationSync);
    window.addEventListener('hashchange', handleLocationSync);
    return () => {
      window.removeEventListener('popstate', handleLocationSync);
      window.removeEventListener('hashchange', handleLocationSync);
    };
  }, []);

  // Check company status & auth expiration listeners
  useEffect(() => {
    const handleAuthExpired = () => setCurrentUser(null);
    const handleSpdAuthExpired = () => setSuperUser(null);
    window.addEventListener('ecoshr_auth_expired', handleAuthExpired);
    window.addEventListener('ecoshr_superadmin_auth_expired', handleSpdAuthExpired);

    apiFetch('/api/company/status')
      .then(res => res.json())
      .then(data => {
        if (data && data.success) {
          setCompanyStatus(data);
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener('ecoshr_auth_expired', handleAuthExpired);
      window.removeEventListener('ecoshr_superadmin_auth_expired', handleSpdAuthExpired);
    };
  }, []);

  // Faqat haqiqiy faol va muddati o'tmagan sessiyani qabul qiladi, admin profil o'zgarishlarini birlashtiradi
  const [currentUser, setCurrentUser] = useState(() => {
    const session = AuthService.getCurrentSession();
    if (!session) return null;
    try {
      const savedAdmin = localStorage.getItem('ecoshr_admin_profile');
      if (savedAdmin) {
        const parsed = JSON.parse(savedAdmin);
        return { ...session, ...parsed };
      }
    } catch {}
    return session;
  });

  const handleUpdateCurrentUser = (updatedUser) => {
    setCurrentUser(prev => ({
      ...(prev || {}),
      ...updatedUser
    }));
    StorageService.safeSet('ecoshr_admin_profile', updatedUser);
    try {
      const sessionRaw = localStorage.getItem('ecoshr_session');
      if (sessionRaw) {
        const session = JSON.parse(sessionRaw);
        StorageService.safeSet('ecoshr_session', { ...session, ...updatedUser });
      }
    } catch {}
    // Server bazasiga ham parallel saqlash
    SettingsApi.saveProfile(updatedUser);
  };

  const [activeTab, setActiveTabState] = useState(getInitialTab);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const { theme } = useTheme();

  const handleLogout = () => {
    AuthService.logout();
    setCurrentUser(null);
  };

  const handleLoginSuccess = (session) => {
    let finalUser = session;
    const saved = StorageService.safeGet('ecoshr_admin_profile');
    if (saved) {
      finalUser = { ...session, ...saved };
    }
    setCurrentUser(finalUser);
    setActiveTabState('dashboard');
  };

  const setActiveTab = (tab) => {
    if (VALID_TABS.includes(tab)) {
      setActiveTabState(tab);
      localStorage.setItem('ecoshr_active_tab', tab);
      if (window.location.hash !== `#${tab}`) {
        window.history.pushState(null, '', `#${tab}`);
      }
    }
  };

  // Brauzer orqaga/oldinga (Back/Forward) va hash o'zgarishini sinxronlash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').trim().toLowerCase();
      if (VALID_TABS.includes(hash)) {
        setActiveTabState(hash);
        localStorage.setItem('ecoshr_active_tab', hash);
      }
    };

    // Agar URL da hash bo'lmasa, joriy tab bilan URL ni yangilash
    const currentHash = window.location.hash.replace('#', '').trim().toLowerCase();
    if (!VALID_TABS.includes(currentHash)) {
      window.history.replaceState(null, '', `#${activeTab}`);
    }

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, [activeTab]);

  // Load real employees and profile only when authenticated
  useEffect(() => {
    StorageService.cleanBloatedData();
    if (!currentUser?.token) {
      setEmployees([]);
      setLoadingEmployees(false);
      return;
    }

    setLoadingEmployees(true);

    apiFetch('/api/company/status')
      .then(res => res.json())
      .then(data => {
        if (data && data.success) {
          setCompanyStatus(data);
        }
      })
      .catch(() => {});

    SettingsApi.getProfile()
      .then(srvProfile => {
        if (srvProfile && srvProfile.fullName) {
          StorageService.safeSet('ecoshr_admin_profile', srvProfile);
          setCurrentUser(prev => prev ? { ...prev, ...srvProfile } : prev);
        }
      })
      .catch(() => {});

    FaceIdApi.getUsers()
      .then(users => {
        if (Array.isArray(users)) {
          setEmployees(users);
        }
      })
      .catch(err => {
        console.warn("Xodimlarni yuklashda xatolik:", err);
      })
      .finally(() => {
        setLoadingEmployees(false);
      });
  }, [currentUser?.token, currentUser?.domain]);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('ecoshr_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('ecoshr_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  // Global Ctrl+K and Ctrl+B listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(prev => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleToggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAddEmployee = (newEmp) => {
    setEmployees(prev => [newEmp, ...prev]);
  };

  const handleUpdateEmployee = (updatedEmp) => {
    setEmployees(prev => prev.map(e => String(e.id) === String(updatedEmp.id) ? { ...e, ...updatedEmp } : e));
    setSelectedEmployee(prev => (prev && String(prev.id) === String(updatedEmp.id)) ? { ...prev, ...updatedEmp } : prev);
  };

  const handleDeleteAllEmployees = async () => {
    try {
      const res = await FaceIdApi.deleteAllUsers();
      setEmployees([]);
      setSelectedEmployee(null);
      return res;
    } catch (err) {
      console.error("Barcha xodimlarni o'chirishda xatolik:", err);
      throw err;
    }
  };

  const handleDeleteSingleEmployee = async (employeeId) => {
    try {
      await FaceIdApi.deleteUser(employeeId);
      setEmployees(prev => prev.filter(e => String(e.id) !== String(employeeId)));
      if (selectedEmployee && String(selectedEmployee.id) === String(employeeId)) {
        setSelectedEmployee(null);
      }
    } catch (err) {
      console.error("Xodimni o'chirishda xatolik:", err);
      throw err;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard';
      case 'xodimlar':
        return 'Xodimlar';
      case 'davomat':
      case 'tabel':
        return 'Davomat (Excel Tabel & Timesheet)';
      case 'kechikishlar':
        return 'Kechikishlar & Ish Vaqti Tahlili';
      case 'arizalar':
      case 'davomat-arizalar':
        return 'Arizalar';
      case 'sababli':
      case 'davomat-sababli':
        return 'Sababli Qoldirishlar';
      case 'buxgalteriya':
        return 'Buxgalteriya (Oylik Maosh)';
      case 'kpi':
      case 'buxgalteriya-kpi':
        return 'KPI & Bonus Tizimi';
      case 'jarimalar':
      case 'buxgalteriya-jarimalar':
        return 'Jarimalar & Shtraflar';
      case 'hisobotlar':
        return 'Hisobotlar va Tahlil';
      case 'faceid':
        return 'Face ID';
      case 'sozlamalar':
        return 'Sozlamalar';
      default:
        return 'ecosHR';
    }
  };

  // 1. Superadmin Portal Route (/spd)
  if (isSpdRoute) {
    if (!superUser) {
      return (
        <SuperAdminLogin 
          onLoginSuccess={(user) => setSuperUser(user)}
          onGoBack={() => {
            window.history.pushState(null, '', '/');
            setIsSpdRoute(false);
          }}
        />
      );
    }
    return (
      <SuperAdminView 
        superUser={superUser}
        onLogout={() => {
          SuperadminApi.logout();
          setSuperUser(null);
        }}
        onGoToTenant={() => {
          window.history.pushState(null, '', '/');
          setIsSpdRoute(false);
        }}
      />
    );
  }

  // 2. Tashkilot hisobi bloklangan bo'lsa
  if (companyStatus?.isBlocked) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-[#07090e] text-slate-800 dark:text-slate-100 flex items-center justify-center p-4 transition-colors">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-500/30 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
            <Ban className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Tashkilot Hisobi To'xtatilgan</h2>
          <p className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl p-3 mb-4 leading-relaxed">
            {companyStatus.blockReason || "Oylik obuna to'lovi muddati kechiktirilganligi sababli xizmat ko'rsatish vaqtincha to'xtatildi."}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            Obunani qayta faollashtirish uchun platforma administratoriga murojaat qiling: <b>+998 71 200-00-00</b>
          </p>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => window.location.reload()}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs cursor-pointer shadow-md transition-all"
            >
              Holatni Qayta Tekshirish
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    if (showLogin) {
      return (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onBackToLanding={() => {
            if (window.location.pathname.toLowerCase() === '/login') {
              window.history.pushState(null, '', '/');
            } else {
              window.location.hash = '';
            }
            setShowLogin(false);
          }}
        />
      );
    }
    return (
      <LandingPage
        onGoToLogin={() => {
          window.location.hash = '#login';
          setShowLogin(true);
        }}
        onTrialSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden dark:bg-[#07090e] bg-[#f8fafc] dark:text-slate-100 text-slate-800 font-sans relative selection:bg-indigo-500/30 transition-colors duration-200">
      
      {/* Aurora Ambient Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[650px] h-[650px] dark:bg-indigo-600/[0.12] bg-indigo-500/[0.08] rounded-full blur-[140px]"></div>
        <div className="absolute top-1/3 -right-40 w-[550px] h-[550px] dark:bg-violet-600/[0.09] bg-violet-400/[0.06] rounded-full blur-[140px]"></div>
        <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] dark:bg-cyan-500/[0.07] bg-cyan-400/[0.06] rounded-full blur-[150px]"></div>
      </div>

      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser}
        onLogout={handleLogout}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        <Header 
          activeTabTitle={getTabTitle()}
          setActiveTab={setActiveTab}
          onSelectEmployee={(emp) => setSelectedEmployee(emp)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenSearchModal={() => setIsSearchModalOpen(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        {/* Dynamic Scroll View - Kengaytirilgan va qulay kontent konteyneri */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1550px] 2xl:max-w-[1720px] w-full mx-auto pb-16">
            {activeTab === 'dashboard' && (
              <DashboardView 
                employees={employees}
                onSelectEmployee={(emp) => setSelectedEmployee(emp)}
                onOpenAddModal={() => setIsAddModalOpen(true)}
                setActiveTab={setActiveTab}
              />
            )}

            {activeTab === 'xodimlar' && (
              <EmployeeDirectory 
                employees={employees}
                onSelectEmployee={(emp) => setSelectedEmployee(emp)}
                onOpenAddModal={() => setIsAddModalOpen(true)}
                onDeleteAllEmployees={handleDeleteAllEmployees}
                onDeleteEmployee={handleDeleteSingleEmployee}
              />
            )}

            {/* Davomat & Tabel Tizimi (Yagona barqaror komponent) */}
            {['davomat', 'tabel', 'kechikishlar', 'arizalar', 'sababli', 'davomat-arizalar', 'davomat-sababli'].includes(activeTab) && (
              <AttendanceView 
                employees={employees}
                activeView={
                  activeTab === 'kechikishlar' ? 'kechikishlar' : 
                  (activeTab === 'arizalar' || activeTab === 'davomat-arizalar') ? 'arizalar' : 
                  (activeTab === 'sababli' || activeTab === 'davomat-sababli') ? 'sababli' : 
                  'tabel'
                }
                onSwitchView={(view) => {
                  if (view === 'arizalar') setActiveTab('arizalar');
                  else if (view === 'sababli') setActiveTab('sababli');
                  else if (view === 'kechikishlar') setActiveTab('kechikishlar');
                  else setActiveTab('davomat');
                }}
                onSelectEmployee={(emp) => setSelectedEmployee(emp)}
              />
            )}

            {/* Buxgalteriya - Oylik Maosh Vedomosti */}
            {activeTab === 'buxgalteriya' && (
              <PayrollView 
                employees={employees}
                activeView="vedomost"
                onSwitchView={(view) => {
                  if (view === 'kpi') setActiveTab('kpi');
                  else if (view === 'jarimalar') setActiveTab('jarimalar');
                  else setActiveTab('buxgalteriya');
                }}
              />
            )}

            {/* KPI Bonus */}
            {(activeTab === 'kpi' || activeTab === 'buxgalteriya-kpi') && (
              <PayrollView 
                employees={employees}
                activeView="kpi"
                onSwitchView={(view) => {
                  if (view === 'kpi') setActiveTab('kpi');
                  else if (view === 'jarimalar') setActiveTab('jarimalar');
                  else setActiveTab('buxgalteriya');
                }}
              />
            )}

            {/* Jarimalar */}
            {(activeTab === 'jarimalar' || activeTab === 'buxgalteriya-jarimalar') && (
              <PayrollView 
                employees={employees}
                activeView="jarimalar"
                onSwitchView={(view) => {
                  if (view === 'kpi') setActiveTab('kpi');
                  else if (view === 'jarimalar') setActiveTab('jarimalar');
                  else setActiveTab('buxgalteriya');
                }}
              />
            )}

            {activeTab === 'hisobotlar' && (
              <ReportsView 
                employees={employees}
              />
            )}

            {activeTab === 'faceid' && (
              <FaceIdView 
                employees={employees}
                onSelectEmployee={(emp) => setSelectedEmployee(emp)}
              />
            )}

            {activeTab === 'sozlamalar' && (
              <SettingsView 
                employees={employees} 
                currentUser={currentUser}
                onUpdateCurrentUser={handleUpdateCurrentUser}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      {selectedEmployee && (
        <EmployeeDetailModal
          employee={selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
          onUpdateEmployee={handleUpdateEmployee}
          onDeleteEmployee={handleDeleteSingleEmployee}
        />
      )}

      {isAddModalOpen && (
        <AddEmployeeModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddEmployee={handleAddEmployee}
        />
      )}

      {isSearchModalOpen && (
        <GlobalSearchModal
          isOpen={isSearchModalOpen}
          employees={employees}
          onClose={() => setIsSearchModalOpen(false)}
          onSelectEmployee={(emp) => setSelectedEmployee(emp)}
          setActiveTab={setActiveTab}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}