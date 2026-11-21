import { NavLink } from 'react-router-dom';
import {
  Home,
  Trophy,
  Settings,
  Skull,
  X,
  ClipboardList,
  CalendarDays,
  ShoppingCart,
  Building2,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  open: boolean;
  setOpen: (value: boolean) => void;
}

export function Sidebar({ open, setOpen }: SidebarProps) {
  const { user } = useAuth();

  const mainLinks = [
    { to: '/', icon: Home, label: 'Início', badge: null },
    { to: '/tarefas', icon: ClipboardList, label: 'Escala da Semana', badge: null },
    { to: '/compras', icon: ShoppingCart, label: 'Lista de Compras', badge: null },
  ];

  const performanceLinks = [
    { to: '/ranking', icon: Trophy, label: 'Ranking Geral', danger: false },
    { to: '/ranking-da-vergonha', icon: Skull, label: 'Ranking dos Porcos', danger: true },
    { to: '/historico', icon: CalendarDays, label: 'Histórico', danger: false },
  ];

  return (
    <>
      {/* Backdrop overlay on mobile */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Navegação lateral"
        className={`
          fixed md:sticky top-0 left-0 z-50
          w-72 h-screen bg-white border-r border-slate-200/80
          flex flex-col
          transition-transform duration-300 ease-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <NavLink
            to="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 group"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs group-hover:bg-indigo-600 transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-extrabold text-base tracking-tight text-slate-900 block leading-none">
                Apto 404
              </span>
              <span className="text-[11px] font-medium text-slate-400 block mt-0.5">
                Gestão da República
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            aria-label="Fechar menu"
            className="md:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            onClick={() => setOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-5 space-y-6 overflow-y-auto">
          <div>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Cotidiano
            </p>
            <div className="space-y-1">
              {mainLinks.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 shadow-2xs ring-1 ring-indigo-600/10'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          <div>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Desempenho & Transparência
            </p>
            <div className="space-y-1">
              {performanceLinks.map(({ to, icon: Icon, label, danger }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? danger
                          ? 'bg-rose-50 text-rose-700 shadow-2xs ring-1 ring-rose-600/15'
                          : 'bg-indigo-50 text-indigo-700 shadow-2xs ring-1 ring-indigo-600/10'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? danger
                              ? 'text-rose-600'
                              : 'text-indigo-600'
                            : 'text-slate-400'
                        }`}
                      />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          <div>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Gestão
            </p>
            <div className="space-y-1">
              <NavLink
                to="/admin"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 shadow-2xs ring-1 ring-indigo-600/10'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Settings
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      <span>Administração</span>
                    </span>
                    {!user && (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </>
                )}
              </NavLink>
            </div>
          </div>
        </nav>

        {/* Footer Auth Status Card */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <NavLink
            to={user ? '/admin' : '/login'}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-colors"
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                user
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/60'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {user ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user ? 'Administrador Ativo' : 'Modo Visualização'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {user ? user.email : 'Clique para fazer login'}
              </p>
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
