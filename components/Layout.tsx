import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  Package,
  BarChart3,
  LogOut,
  Menu,
  Bell,
  Coins,
  User,
  Settings
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
}

const SidebarLink = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
          ? 'bg-blue-600 text-white shadow-md'
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`
      }
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </NavLink>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const { alerts, currency, toggleCurrency } = useData();
  const { user } = useAuth();
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/upload': return 'Importar Datos';
      case '/inventory': return 'Inventario y Stock';
      case '/reports': return 'Informes y Análisis';
      case '/settings': return 'Configuración';
      default: return 'SAP Traceability';
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${isSidebarOpen ? 'w-64' : 'w-20'
          } bg-slate-900 text-white transition-all duration-300 flex flex-col shadow-xl z-20`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-700 h-16">
          {isSidebarOpen && <h1 className="text-xl font-bold tracking-tight text-blue-400">SAP Hub</h1>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-700 rounded">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <SidebarLink to="/" icon={LayoutDashboard} label={isSidebarOpen ? "Resumen" : ""} />
          <SidebarLink to="/upload" icon={Upload} label={isSidebarOpen ? "Importar" : ""} />
          <SidebarLink to="/inventory" icon={Package} label={isSidebarOpen ? "Inventario" : ""} />
          <SidebarLink to="/reports" icon={BarChart3} label={isSidebarOpen ? "Reportes" : ""} />
          <SidebarLink to="/settings" icon={Settings} label={isSidebarOpen ? "Configuración" : ""} />
        </nav>

        <div className="p-4 border-t border-slate-700">
          {isSidebarOpen && (
            <div className="mb-4 px-4 py-2 bg-slate-800 rounded-lg">
              <p className="text-xs text-slate-400">Empresa</p>
              <p className="text-sm font-semibold truncate">{user?.company || 'Mi Empresa'}</p>
            </div>
          )}
          <button
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-slate-800 hover:text-red-300 rounded-lg w-full transition-colors"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">Salir</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-8 shadow-sm z-10">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white">{getPageTitle()}</h2>

          <div className="flex items-center gap-6">
            {/* Currency Toggler */}
            <button
              onClick={toggleCurrency}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-full text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition"
              title="Cambiar Moneda"
            >
              <Coins size={16} />
              <span>{currency}</span>
            </button>

            <div className="relative">
              <Bell className="text-slate-500 hover:text-blue-500 cursor-pointer" size={24} />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                  {alerts.length > 9 ? '9+' : alerts.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 pl-6 border-l border-slate-200 dark:border-slate-700">
              <div className="text-right hidden md:block">
                <p className="text-sm font-semibold text-slate-800 dark:text-white leading-none">{user?.name}</p>
                <p className="text-xs text-slate-500 mt-1">{user?.role === 'admin' ? 'Administrador' : 'Usuario'}</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold text-sm ring-2 ring-white dark:ring-slate-700">
                {user?.avatar ? (
                  <img src={user.avatar} alt="avatar" className="rounded-full" />
                ) : (
                  <User size={18} />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-900 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};