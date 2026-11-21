import { Menu, User, ShieldCheck, LogIn } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  onMenuClick?: () => void;
}

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Visão Geral',
    subtitle: 'Quadro de avisos e atalhos do apartamento',
  },
  '/tarefas': {
    title: 'Escala da Semana',
    subtitle: 'Acompanhamento de tarefas e folgas atuais',
  },
  '/compras': {
    title: 'Lista de Compras',
    subtitle: 'Itens e reposições necessárias para a casa',
  },
  '/ranking': {
    title: 'Ranking Geral',
    subtitle: 'Desempenho e pontuação acumulada dos moradores',
  },
  '/ranking-da-vergonha': {
    title: 'Ranking dos Porcos',
    subtitle: 'Monitoramento de tarefas perdidas e penalidades',
  },
  '/historico': {
    title: 'Histórico de Escalas',
    subtitle: 'Registro de semanas anteriores arquivadas',
  },
  '/admin': {
    title: 'Administração',
    subtitle: 'Configuração de moradores e tarefas base',
  },
};

export function Header({ onMenuClick }: HeaderProps) {
  const { user } = useAuth();
  const location = useLocation();
  const currentMeta = ROUTE_META[location.pathname] ?? {
    title: 'Apto 404',
    subtitle: 'Sistema de gestão da república',
  };

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menu de navegação"
          className="p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl md:hidden transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate leading-tight">
            {currentMeta.title}
          </h2>
          <p className="text-xs text-slate-500 truncate hidden sm:block">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {user ? (
          <NavLink
            to="/admin"
            className="inline-flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full bg-emerald-50/80 border border-emerald-200/80 text-emerald-800 hover:bg-emerald-100/80 transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold hidden sm:inline max-w-[180px] truncate">
              {user.email || 'Admin Logado'}
            </span>
            <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
          </NavLink>
        ) : (
          <NavLink
            to="/admin"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition-colors"
          >
            <LogIn className="w-3.5 h-3.5 text-slate-500" />
            <span>Acesso Admin</span>
            <span className="w-6 h-6 rounded-full bg-white text-slate-600 flex items-center justify-center shadow-2xs">
              <User className="w-3.5 h-3.5" />
            </span>
          </NavLink>
        )}
      </div>
    </header>
  );
}
