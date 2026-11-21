import { useState, useEffect } from 'react';
import { useSchedule } from '../hooks/useSchedule';
import { useRanking } from '../hooks/useRanking';
import { useAuth } from '../contexts/AuthContext';
import { Loader } from '../components/ui/Loader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { closeAndGenerateWeek } from '../services/api';
import { supabase } from '../services/supabase';
import type { Task } from '../types';
import {
  AlertTriangle,
  Coffee,
  CheckCircle2,
  ClipboardList,
  Copy,
  Check,
  Sparkles,
  Clock,
  Weight,
  Pencil,
  X,
  Save,
  DollarSign,
} from 'lucide-react';

export function Tasks() {
  const { assignments, isLoading, toggleTaskStatus, refetch } = useSchedule();
  const { ranking } = useRanking();
  const { user } = useAuth();

  const [isClosing, setIsClosing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Estados para o Modo de Edição da Escala Atual
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('folga');
  const [todasTarefas, setTodasTarefas] = useState<Task[]>([]);

  useEffect(() => {
    async function fetchTarefas() {
      const { data } = await supabase
        .from('tarefas')
        .select('*')
        .eq('ativo', true);
      if (data) setTodasTarefas(data as Task[]);
    }
    fetchTarefas();
  }, []);

  const tarefasDaSemana = assignments.filter((a) => a.tarefas !== null);
  const folgasDaSemana = assignments.filter((a) => a.tarefas === null);
  const devedoresDaSemana = assignments.filter(
    (a) => a.moradores?.pagamento_pendente
  );

  const totalTarefas = tarefasDaSemana.length;
  const feitas = tarefasDaSemana.filter((a) => a.status === 'concluida').length;
  const pendentes = totalTarefas - feitas;

  const progresso = totalTarefas > 0 ? (feitas / totalTarefas) * 100 : 0;

  const pioresMoradores = [...ranking]
    .sort((a, b) => b.tarefas_perdidas - a.tarefas_perdidas)
    .filter((m) => m.tarefas_perdidas > 0)
    .slice(0, 2);

  function formatResidentNameForGroup(a: {
    moradores: { nome: string; pagamento_pendente?: boolean };
  }) {
    if (a.moradores?.pagamento_pendente) {
      return `${a.moradores.nome} 💸`;
    }
    return a.moradores.nome;
  }

  async function handleCloseWeek() {
    if (!window.confirm('Fechar semana e gerar nova escala?')) return;

    // Monta o relatório ANTES de fechar, usando os dados atuais da semana
    const feitasList = assignments.filter(
      (a) => a.tarefas !== null && a.status === 'concluida'
    );

    const naoFeitasList = assignments.filter(
      (a) => a.tarefas !== null && a.status === 'pendente'
    );

    let relatorio = '📋 Semana finalizada (Resumo Gerado Automaticamente): \n\n';

    relatorio += '✅ Fizeram a tarefa:\n';
    relatorio +=
      feitasList.length > 0
        ? feitasList
            .map(
              (a) => `${formatResidentNameForGroup(a)} - ${a.tarefas!.nome}`
            )
            .join('\n')
        : 'Ninguém';

    relatorio += '\n\n❌ Não fizeram:\n';
    relatorio +=
      naoFeitasList.length > 0
        ? naoFeitasList
            .map(
              (a) => `${formatResidentNameForGroup(a)} - ${a.tarefas!.nome}`
            )
            .join('\n')
        : 'Ninguém';

    try {
      await navigator.clipboard.writeText(relatorio);
    } catch {
      console.warn('Não foi possível copiar o relatório automaticamente.');
    }

    setIsClosing(true);
    await closeAndGenerateWeek();
    await refetch();
    setIsClosing(false);
  }

  function handleCopySchedule() {
    const linhas = assignments.map((a) => {
      const tarefa = a.tarefas ? a.tarefas.nome : 'Folga';
      return `${formatResidentNameForGroup(a)} - ${tarefa}`;
    });

    const texto = linhas.join('\n');

    navigator.clipboard
      .writeText(texto)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        alert('Não foi possível copiar. Tente novamente.');
      });
  }

  async function handleSaveEdit(assignmentId: string) {
    const task = todasTarefas.find((t) => t.id === selectedTaskId);
    const taskId = task ? task.id : null;
    const peso = task ? task.peso : 0;

    const { error } = await supabase
      .from('atribuicoes')
      .update({
        tarefa_id: taskId,
        peso_historico: peso,
        status: 'pendente',
      })
      .eq('id', assignmentId);

    if (!error) {
      setEditingId(null);
      refetch();
    } else {
      alert('Erro ao atualizar tarefa.');
    }
  }

  if (isLoading) {
    return (
      <Loader
        size="lg"
        className="mt-20"
        label="Carregando escala da semana..."
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ALERTA DE PENDÊNCIAS DE LIMPEZA */}
      {pioresMoradores.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-950 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-2.5 bg-rose-600 text-white rounded-xl shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-rose-950">
                Atenção ao histórico recente na escala
              </h3>
              <p className="text-xs sm:text-sm text-rose-800 mt-0.5">
                <span className="font-semibold">
                  {pioresMoradores.map((m) => m.nome).join(' e ')}
                </span>{' '}
                possuem registros de tarefas pendentes acumuladas.
              </p>
            </div>
          </div>
          <Badge variant="danger" className="self-start sm:self-center shrink-0">
            Prioridade Detox
          </Badge>
        </div>
      )}

      {/* ALERTA DE PAGAMENTO PENDENTE (TRAVADOS SEM FOLGA) */}
      {devedoresDaSemana.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200/90 text-amber-950 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-2.5 bg-amber-500 text-white rounded-xl shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-amber-950">
                Moradores travados sem folga (Pagamento Pendente)
              </h3>
              <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                <span className="font-semibold">
                  {devedoresDaSemana.map((a) => a.moradores.nome).join(', ')}
                </span>{' '}
                não concorrem a folgas até regularizarem a contribuição mensal.
              </p>
            </div>
          </div>
          <Badge variant="warning" className="self-start sm:self-center shrink-0">
            💸 Flag ativa ao copiar escala
          </Badge>
        </div>
      )}

      {/* HEADER PRINCIPAL */}
      <PageHeader
        title="Escala da Semana"
        description="Distribuição semanal automatizada por peso, histórico e equilíbrio de folgas."
        badge="Ciclo Ativo"
        icon={<ClipboardList className="w-6 h-6" />}
        actions={
          <>
            <Button
              onClick={handleCopySchedule}
              variant="ghost"
              className="bg-white/10 text-white hover:bg-white/20 hover:text-white border border-white/15"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar escala</span>
                </>
              )}
            </Button>

            {user && (
              <Button
                onClick={handleCloseWeek}
                isLoading={isClosing}
                variant="success"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
              >
                <Sparkles className="w-4 h-4" />
                <span>Finalizar semana</span>
              </Button>
            )}
          </>
        }
      >
        {/* BARRA DE PROGRESSO E MÉTRICAS */}
        <div className="pt-4 border-t border-white/10 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
              <span className="text-[11px] font-medium text-slate-400 block">
                Total de Tarefas
              </span>
              <span className="text-lg font-extrabold text-white font-mono">
                {totalTarefas}
              </span>
            </div>
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/20 px-3.5 py-2.5">
              <span className="text-[11px] font-medium text-emerald-300 block">
                Concluídas
              </span>
              <span className="text-lg font-extrabold text-emerald-300 font-mono">
                {feitas}
              </span>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/20 px-3.5 py-2.5">
              <span className="text-[11px] font-medium text-amber-300 block">
                Pendentes
              </span>
              <span className="text-lg font-extrabold text-amber-300 font-mono">
                {pendentes}
              </span>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
              <span className="text-[11px] font-medium text-slate-400 block">
                Moradores de Folga
              </span>
              <span className="text-lg font-extrabold text-white font-mono">
                {folgasDaSemana.length}
              </span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs sm:text-sm mb-2">
              <span className="text-slate-300 font-medium">
                Progresso de limpeza da semana
              </span>
              <span className="font-mono font-bold text-emerald-300">
                {Math.round(progresso)}% concluído
              </span>
            </div>

            <div className="h-3 bg-white/15 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-700 ease-out"
                style={{ width: `${progresso}%` }}
              />
            </div>
          </div>
        </div>
      </PageHeader>

      {/* LISTA DE ATRIBUIÇÕES */}
      {assignments.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-6 h-6" />}
          title="Nenhuma tarefa atribuída nesta semana"
          description="Finalize ou inicie um novo ciclo semanal para distribuir as tarefas entre os moradores ativos."
        />
      ) : (
        <div className="space-y-3">
          {assignments.map((assignment) => {
            const isEditing = editingId === assignment.id;
            const isFolga = !assignment.tarefas;
            const isDone = assignment.status === 'concluida';
            const isPaymentPending = Boolean(
              assignment.moradores?.pagamento_pendente
            );

            return (
              <div
                key={assignment.id}
                className={`group rounded-2xl border p-4 sm:p-5 transition-all duration-200 ${
                  isEditing
                    ? 'bg-indigo-50/50 border-indigo-300 ring-2 ring-indigo-500/20 shadow-md'
                    : isFolga
                    ? 'bg-amber-50/70 border-amber-200/80'
                    : isDone
                    ? 'bg-emerald-50/40 border-emerald-200/80 shadow-2xs'
                    : 'bg-white border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300'
                }`}
              >
                {isEditing ? (
                  <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-end w-full">
                    <div className="flex-1 w-full">
                      <label
                        htmlFor={`edit-schedule-${assignment.id}`}
                        className="block text-xs font-semibold text-slate-600 mb-1.5"
                      >
                        Alterar atribuição de{' '}
                        <span className="font-bold text-slate-900">
                          {assignment.moradores.nome}
                        </span>
                        :
                      </label>
                      <select
                        id={`edit-schedule-${assignment.id}`}
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm font-medium bg-white text-slate-900"
                        value={selectedTaskId}
                        onChange={(e) => setSelectedTaskId(e.target.value)}
                      >
                        <option value="folga">☕ Folga (Peso 0)</option>
                        {todasTarefas.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.nome} (Peso {t.peso})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditingId(null)}
                        title="Cancelar"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancelar</span>
                      </Button>
                      <Button
                        type="button"
                        onClick={() => handleSaveEdit(assignment.id)}
                      >
                        <Save className="w-4 h-4" />
                        <span>Salvar</span>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
                    <div className="flex items-start sm:items-center gap-4">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isFolga
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : isDone
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                        }`}
                      >
                        {isFolga ? (
                          <Coffee className="w-5 h-5" />
                        ) : isDone ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <ClipboardList className="w-5 h-5" />
                        )}
                      </div>

                      <div>
                        {isFolga ? (
                          <>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-slate-900 text-base">
                                {assignment.moradores.nome}
                              </h3>
                              <Badge variant="warning">Folga da Semana</Badge>
                              {isPaymentPending && (
                                <Badge variant="danger">
                                  💸 Pagamento Pendente
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-amber-800/80 mt-0.5">
                              Está de folga neste ciclo semanal
                            </p>
                          </>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                className={`font-bold text-base ${
                                  isDone
                                    ? 'text-emerald-950'
                                    : 'text-slate-900'
                                }`}
                              >
                                {assignment.tarefas?.nome}
                              </h3>
                              <Badge variant={isDone ? 'success' : 'neutral'}>
                                {isDone ? (
                                  <>
                                    <Check className="w-3 h-3" /> Concluída
                                  </>
                                ) : (
                                  <>
                                    <Clock className="w-3 h-3" /> Pendente
                                  </>
                                )}
                              </Badge>
                              <Badge variant="outline" className="font-mono">
                                <Weight className="w-3 h-3 text-slate-400" />
                                Peso {assignment.peso_historico}
                              </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <p className="text-sm text-slate-600">
                                Responsável:{' '}
                                <span className="font-semibold text-slate-900">
                                  {assignment.moradores.nome}
                                </span>
                              </p>
                              {isPaymentPending && (
                                <Badge variant="danger">
                                  💸 Pagamento Pendente • Sem folga
                                </Badge>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {user && (
                      <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(assignment.id);
                            setSelectedTaskId(
                              assignment.tarefas
                                ? assignment.tarefas.id
                                : 'folga'
                            );
                          }}
                          className="p-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
                          title="Trocar Tarefa"
                          aria-label={`Trocar tarefa de ${assignment.moradores.nome}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        {!isFolga && (
                          <button
                            type="button"
                            onClick={() =>
                              toggleTaskStatus(assignment.id, assignment.status)
                            }
                            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200/80 border border-emerald-200'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs'
                            }`}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Feito</span>
                              </>
                            ) : (
                              <span>Marcar como feito</span>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
