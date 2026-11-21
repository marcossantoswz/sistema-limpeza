import React from 'react';
import { useRanking } from '../hooks/useRanking';
import { Loader } from '../components/ui/Loader';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';
import {
  Trophy,
  Target,
  Coffee,
  XCircle,
  Medal,
  TrendingUp,
} from 'lucide-react';

export function Ranking() {
  const { ranking, isLoading } = useRanking();

  if (isLoading) {
    return (
      <Loader
        size="lg"
        className="mt-20"
        label="Calculando ranking dos moradores..."
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <PageHeader
        title="Ranking do Apartamento"
        description="Classificação geral baseada no esforço acumulado, tarefas concluídas, folgas e histórico."
        badge="Desempenho"
        icon={<Trophy className="w-6 h-6" />}
      />

      {/* Ranking List */}
      {ranking.length === 0 ? (
        <EmptyState
          icon={<Trophy className="w-6 h-6" />}
          title="Nenhum morador cadastrado ainda"
          description="Adicione moradores no painel administrativo para acompanhar as estatísticas de desempenho."
        />
      ) : (
        <div className="space-y-3.5">
          {ranking.map((item, index) => {
            const isFirst = index === 0;
            const isSecond = index === 1;
            const isThird = index === 2;

            return (
              <div
                key={item.morador_id}
                className={`group bg-white rounded-2xl border transition-all duration-200 p-5 ${
                  isFirst
                    ? 'border-amber-300/80 shadow-sm ring-1 ring-amber-200/50'
                    : 'border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Morador & Posição */}
                  <div className="flex items-center gap-4">
                    <div
                      className={`relative w-13 h-13 rounded-2xl flex items-center justify-center font-extrabold text-base shrink-0 shadow-2xs ${
                        isFirst
                          ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white'
                          : isSecond
                          ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-white'
                          : isThird
                          ? 'bg-gradient-to-br from-orange-400 to-amber-600 text-white'
                          : 'bg-slate-100 text-slate-700 font-mono'
                      }`}
                    >
                      {index < 3 ? (
                        <Medal className="w-6 h-6" />
                      ) : (
                        `#${index + 1}`
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-900">
                          {item.nome}
                        </h2>
                        {isFirst && (
                          <Badge variant="warning">Líder de Pontuação</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mt-1">
                        <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                        <span>
                          {isFirst
                            ? 'Melhor desempenho acumulado'
                            : `${index + 1}º colocado na classificação geral`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Estatísticas */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <StatCard
                      icon={<Target className="w-4 h-4" />}
                      label="Feitas"
                      value={item.tarefas_concluidas}
                      tone="emerald"
                    />

                    <StatCard
                      icon={<XCircle className="w-4 h-4" />}
                      label="Falhas"
                      value={item.tarefas_perdidas}
                      tone="rose"
                    />

                    <StatCard
                      icon={<Coffee className="w-4 h-4" />}
                      label="Folgas"
                      value={item.total_folgas}
                      tone="amber"
                    />

                    <StatCard
                      icon={<Trophy className="w-4 h-4" />}
                      label="Pontos"
                      value={item.peso_acumulado}
                      tone="indigo"
                      highlight
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: 'emerald' | 'rose' | 'amber' | 'indigo';
  highlight?: boolean;
}) {
  const iconColors = {
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    indigo: 'text-indigo-600 bg-indigo-100/80 border-indigo-200/60',
  }[tone];

  return (
    <div
      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${
        highlight
          ? 'bg-indigo-50/70 border-indigo-200/80'
          : 'bg-slate-50/80 border-slate-200/60'
      }`}
    >
      <span
        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${iconColors}`}
      >
        {icon}
      </span>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="font-mono font-extrabold text-sm text-slate-900 leading-tight">
          {value}
        </p>
      </div>
    </div>
  );
}
