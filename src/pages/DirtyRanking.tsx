import { useDirtyRanking } from '../hooks/useDirtyRanking';
import { Loader } from '../components/ui/Loader';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import {
  Skull,
  Trash2,
  AlertTriangle,
  Flame,
} from 'lucide-react';

function getDirtyTitle(score: number) {
  if (score >= 100) {
    return {
      title: '🐷 Porco de chernobyl',
      text: 'Transformou a sujeira em estilo de vida',
      severity: 'critical' as const,
    };
  }

  if (score >= 80) {
    return {
      title: '🐀 Rato da Savassi',
      text: 'Já considera a bagunça um habitat natural',
      severity: 'high' as const,
    };
  }

  if (score >= 60) {
    return {
      title: '🌊 Rio Tietê',
      text: 'Um ecossistema próprio surgiu aqui',
      severity: 'high' as const,
    };
  }

  if (score >= 40) {
    return {
      title: '🗑️ Lixeira Ambulante',
      text: 'Deixa sua marca por onde passa',
      severity: 'medium' as const,
    };
  }

  if (score >= 25) {
    return {
      title: '🦠 Colônia de Bactérias',
      text: 'A ciência está investigando',
      severity: 'medium' as const,
    };
  }

  if (score >= 10) {
    return {
      title: '🐭 Rato de Esgoto',
      text: 'Pouca sujeira, grande potencial',
      severity: 'low' as const,
    };
  }

  return {
    title: '✨ Quase Limpo',
    text: 'Ainda há esperança',
    severity: 'clean' as const,
  };
}

export function DirtyRanking() {
  const { ranking, isLoading } = useDirtyRanking();

  if (isLoading) {
    return (
      <Loader
        size="lg"
        className="mt-20"
        label="Calculando índice de penalidades..."
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <PageHeader
        title="Ranking dos Porcos"
        description="Monitoramento de tarefas não cumpridas e pontuação de alerta acumulada no sistema Detox."
        badge="Ficha Suja"
        tone="crimson"
        icon={<Skull className="w-6 h-6" />}
      />

      {/* Lista */}
      {ranking.length === 0 ? (
        <EmptyState
          icon={<Skull className="w-6 h-6" />}
          title="Nenhum registro disponível"
          description="Ainda não há moradores listados no ranking de penalidades."
        />
      ) : (
        <div className="space-y-3.5">
          {ranking.map((user, index) => {
            const score = user.tarefas_perdidas * 20 + user.peso_acumulado;
            const level = getDirtyTitle(score);
            const isTopOffender = index === 0 && user.tarefas_perdidas > 0;

            return (
              <div
                key={user.morador_id}
                className={`rounded-2xl border p-5 transition-all duration-200 ${
                  isTopOffender
                    ? 'bg-rose-50/70 border-rose-300 shadow-sm'
                    : user.tarefas_perdidas > 0
                    ? 'bg-white border-rose-200/80 shadow-2xs hover:shadow-md'
                    : 'bg-white border-slate-200/80 shadow-2xs hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-extrabold text-base shrink-0 ${
                        index === 0 && user.tarefas_perdidas > 0
                          ? 'bg-rose-600 text-white shadow-xs'
                          : index < 3 && user.tarefas_perdidas > 0
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      #{index + 1}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-bold text-lg text-slate-900">
                          {user.nome}
                        </h2>
                        <Badge
                          variant={
                            level.severity === 'clean'
                              ? 'success'
                              : level.severity === 'low'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {level.title}
                        </Badge>
                      </div>

                      <p className="text-sm text-slate-600 mt-1">
                        {level.text}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-100/80 text-rose-800 border border-rose-200/80">
                      {score >= 60 ? (
                        <Flame className="w-4 h-4 text-rose-600" />
                      ) : (
                        <Trash2 className="w-4 h-4 text-rose-600" />
                      )}
                      <span className="font-mono font-extrabold text-sm">
                        {score} pts
                      </span>
                    </div>

                    <span className="text-xs font-medium text-slate-500 mt-1.5">
                      {user.tarefas_perdidas} furos • {user.peso_acumulado} pts de histórico
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rodapé informativo */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 text-xs sm:text-sm text-slate-600 shadow-2xs">
        <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <span>
          Quanto maior a pontuação, pior a situação. Cada tarefa não cumprida
          adiciona <strong className="text-slate-900">20 pontos</strong> extras ao índice.
        </span>
      </div>
    </div>
  );
}
