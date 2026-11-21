import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  useHistory,
  type HistoryWeek,
  type HistoryAssignment,
  type AssignmentUpdateInput,
} from '../hooks/useHistory';
import { useAuth } from '../contexts/AuthContext';
import { Loader } from '../components/ui/Loader';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Coffee,
  ChevronDown,
  History,
  Edit3,
  Save,
  X,
  Lock,
  Check,
} from 'lucide-react';

interface DraftAssignmentState {
  tarefa_id: string | null;
  status: 'pendente' | 'concluida';
  peso_historico: number;
}

export function Historico() {
  const {
    weeks,
    availableTasks,
    isLoading,
    toggleAssignmentStatus,
    updateWeekAssignments,
  } = useHistory();
  const { user } = useAuth();

  const [opened, setOpened] = useState<string | null>(null);
  const [editingWeekId, setEditingWeekId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, DraftAssignmentState>>(
    {}
  );
  const [isSaving, setIsSaving] = useState(false);
  const [savedFeedbackWeekId, setSavedFeedbackWeekId] = useState<string | null>(
    null
  );

  function startEditingWeek(week: HistoryWeek) {
    const initialDrafts: Record<string, DraftAssignmentState> = {};

    week.atribuicoes.forEach((a) => {
      const resolvedTaskId = a.tarefa_id ?? a.tarefas?.id ?? null;
      initialDrafts[a.id] = {
        tarefa_id: resolvedTaskId,
        status: resolvedTaskId ? a.status : 'concluida',
        peso_historico: resolvedTaskId ? a.peso_historico : 0,
      };
    });

    setDrafts(initialDrafts);
    setEditingWeekId(week.id);
    setOpened(week.id);
  }

  function cancelEditingWeek() {
    setEditingWeekId(null);
    setDrafts({});
  }

  function handleDraftTaskChange(assignmentId: string, newTaskId: string) {
    if (newTaskId === '__FOLGA__') {
      setDrafts((prev) => ({
        ...prev,
        [assignmentId]: {
          tarefa_id: null,
          status: 'concluida',
          peso_historico: 0,
        },
      }));
      return;
    }

    const foundTask = availableTasks.find((t) => t.id === newTaskId);
    setDrafts((prev) => {
      const current = prev[assignmentId];
      return {
        ...prev,
        [assignmentId]: {
          tarefa_id: newTaskId,
          status: current?.status || 'concluida',
          peso_historico: foundTask ? foundTask.peso : current?.peso_historico || 1,
        },
      };
    });
  }

  function handleDraftStatusChange(
    assignmentId: string,
    newStatus: 'pendente' | 'concluida'
  ) {
    setDrafts((prev) => {
      const current = prev[assignmentId];
      if (!current || !current.tarefa_id) return prev;
      return {
        ...prev,
        [assignmentId]: {
          ...current,
          status: newStatus,
        },
      };
    });
  }

  async function handleSaveWeek(week: HistoryWeek) {
    const updates: AssignmentUpdateInput[] = [];

    week.atribuicoes.forEach((a) => {
      const draft = drafts[a.id];
      if (!draft) return;

      const originalTaskId = a.tarefa_id ?? a.tarefas?.id ?? null;
      const hasChanged =
        draft.tarefa_id !== originalTaskId ||
        draft.status !== a.status ||
        draft.peso_historico !== a.peso_historico;

      if (hasChanged) {
        updates.push({
          id: a.id,
          tarefa_id: draft.tarefa_id,
          status: draft.tarefa_id ? draft.status : 'concluida',
          peso_historico: draft.tarefa_id ? draft.peso_historico : 0,
        });
      }
    });

    if (updates.length === 0) {
      cancelEditingWeek();
      return;
    }

    setIsSaving(true);
    try {
      await updateWeekAssignments(week.id, updates);
      setEditingWeekId(null);
      setDrafts({});
      setSavedFeedbackWeekId(week.id);
      setTimeout(() => {
        setSavedFeedbackWeekId((prev) => (prev === week.id ? null : prev));
      }, 2500);
    } catch {
      alert('Não foi possível salvar as alterações da semana. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleQuickToggleStatus(
    weekId: string,
    assignment: HistoryAssignment
  ) {
    if (!user) return;
    try {
      await toggleAssignmentStatus(weekId, assignment);
    } catch {
      alert('Não foi possível atualizar o status da tarefa.');
    }
  }

  if (isLoading) {
    return (
      <Loader
        size="lg"
        className="mt-20"
        label="Carregando histórico de escalas..."
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Histórico de Escalas"
        description="Consulte e edite as semanas já finalizadas, ajustando o que cada morador fez e o status de conclusão."
        badge="Arquivo & Auditoria"
        icon={<CalendarDays className="w-6 h-6" />}
        actions={
          <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold">
            Semanas arquivadas:{' '}
            <span className="font-mono font-bold">{weeks.length}</span>
          </div>
        }
      />

      {weeks.length === 0 ? (
        <EmptyState
          icon={<History className="w-6 h-6" />}
          title="Nenhuma semana arquivada ainda"
          description="Assim que a primeira semana for finalizada na tela de Escala, o registro completo aparecerá aqui."
        />
      ) : (
        <div className="space-y-4">
          {weeks.map((week) => {
            const tarefasDaSemana = week.atribuicoes.filter(
              (a) => a.tarefas !== null
            );

            const total = tarefasDaSemana.length;
            const concluidas = tarefasDaSemana.filter(
              (a) => a.status === 'concluida'
            ).length;

            const porcentagem = total
              ? Math.round((concluidas / total) * 100)
              : 0;

            const isOpen = opened === week.id;
            const isEditing = editingWeekId === week.id;
            const showSavedBadge = savedFeedbackWeekId === week.id;

            return (
              <div
                key={week.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                  isEditing
                    ? 'border-indigo-400 ring-2 ring-indigo-500/15 shadow-lg'
                    : isOpen
                    ? 'border-indigo-200 shadow-md'
                    : 'border-slate-200/80 shadow-2xs hover:border-slate-300'
                }`}
              >
                {/* Cabeçalho do Acordeão */}
                <button
                  type="button"
                  onClick={() => {
                    if (isEditing) return;
                    setOpened(isOpen ? null : week.id);
                  }}
                  aria-expanded={isOpen}
                  className="w-full p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <CalendarDays className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-bold text-base sm:text-lg text-slate-900">
                          {new Date(week.data_inicio).toLocaleDateString(
                            'pt-BR'
                          )}
                          {' - '}
                          {new Date(week.data_fim).toLocaleDateString('pt-BR')}
                        </h2>
                        <Badge
                          variant={
                            porcentagem === 100
                              ? 'success'
                              : porcentagem >= 60
                              ? 'primary'
                              : 'warning'
                          }
                        >
                          {porcentagem}% concluída
                        </Badge>
                        {showSavedBadge && (
                          <Badge variant="success">
                            <Check className="w-3 h-3" />
                            Alterações salvas
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 mt-1">
                        {concluidas} de {total} tarefas realizadas neste ciclo
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                    <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden hidden md:block">
                      <div
                        className={`h-full rounded-full transition-all ${
                          porcentagem === 100
                            ? 'bg-emerald-500'
                            : 'bg-indigo-500'
                        }`}
                        style={{ width: `${porcentagem}%` }}
                      />
                    </div>

                    <div
                      className={`w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-indigo-50 text-indigo-600' : ''
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </button>

                {/* Conteúdo Expandido da Semana */}
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-5 sm:p-6 space-y-5">
                    {/* Barra de Ações da Semana */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {isEditing
                            ? 'Editando atribuições e status da semana'
                            : 'Atribuições registradas na semana'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {isEditing
                            ? 'Altere a tarefa ou folga de cada morador e marque quem fez ou não fez.'
                            : user
                            ? 'Clique no status de uma tarefa para alternar rapidamente ou em "Editar semana" para alterar as tarefas.'
                            : 'Visualização do histórico semanal de tarefas e folgas.'}
                        </p>
                      </div>

                      {user ? (
                        isEditing ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={cancelEditingWeek}
                              disabled={isSaving}
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancelar</span>
                            </Button>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => handleSaveWeek(week)}
                              isLoading={isSaving}
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>Salvar alterações</span>
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => startEditingWeek(week)}
                            className="self-start sm:self-auto shrink-0"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Editar semana</span>
                          </Button>
                        )
                      ) : (
                        <NavLink
                          to="/login"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-colors self-start sm:self-auto shrink-0"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Login para editar</span>
                        </NavLink>
                      )}
                    </div>

                    {/* Grid de Atribuições (Modo Visualização vs Modo Edição) */}
                    {isEditing ? (
                      <div className="space-y-3">
                        {week.atribuicoes.map((a) => {
                          const draft = drafts[a.id] ?? {
                            tarefa_id: a.tarefa_id ?? a.tarefas?.id ?? null,
                            status: a.status,
                            peso_historico: a.peso_historico,
                          };
                          const isFolgaDraft = draft.tarefa_id === null;

                          // Garante que uma tarefa antiga apareça no select mesmo que não esteja na lista
                          const hasTaskInList =
                            !draft.tarefa_id ||
                            availableTasks.some(
                              (t) => t.id === draft.tarefa_id
                            );

                          return (
                            <div
                              key={a.id}
                              className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                            >
                              {/* Morador */}
                              <div className="flex items-center gap-3 min-w-[180px]">
                                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                                  {(a.moradores?.nome || 'M')
                                    .slice(0, 2)
                                    .toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-bold text-sm text-slate-900">
                                    {a.moradores?.nome}
                                  </p>
                                  <span className="text-[11px] font-mono text-slate-400">
                                    {isFolgaDraft
                                      ? 'Sem peso (Folga)'
                                      : `Peso ${draft.peso_historico}`}
                                  </span>
                                </div>
                              </div>

                              {/* Seletor: O que cada pessoa fez */}
                              <div className="flex-1 max-w-md">
                                <label
                                  htmlFor={`task-select-${a.id}`}
                                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1"
                                >
                                  O que fez na semana
                                </label>
                                <select
                                  id={`task-select-${a.id}`}
                                  value={draft.tarefa_id ?? '__FOLGA__'}
                                  onChange={(e) =>
                                    handleDraftTaskChange(a.id, e.target.value)
                                  }
                                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                                >
                                  <option value="__FOLGA__">
                                    ☕ Folga (Peso 0)
                                  </option>
                                  {!hasTaskInList && draft.tarefa_id && (
                                    <option value={draft.tarefa_id}>
                                      {a.tarefas?.nome || 'Tarefa anterior'}{' '}
                                      (Peso {draft.peso_historico})
                                    </option>
                                  )}
                                  {availableTasks.map((t) => (
                                    <option key={t.id} value={t.id}>
                                      {t.nome} (Peso {t.peso})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Seletor: Fez ou Não fez */}
                              <div className="shrink-0">
                                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  Cumprimento
                                </span>
                                {isFolgaDraft ? (
                                  <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/70 text-xs font-semibold">
                                    <Coffee className="w-3.5 h-3.5" />
                                    <span>Morador de folga</span>
                                  </div>
                                ) : (
                                  <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200/70">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDraftStatusChange(
                                          a.id,
                                          'concluida'
                                        )
                                      }
                                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                        draft.status === 'concluida'
                                          ? 'bg-emerald-600 text-white shadow-2xs'
                                          : 'text-slate-600 hover:text-slate-900'
                                      }`}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Fez</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDraftStatusChange(
                                          a.id,
                                          'pendente'
                                        )
                                      }
                                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                        draft.status === 'pendente'
                                          ? 'bg-rose-600 text-white shadow-2xs'
                                          : 'text-slate-600 hover:text-slate-900'
                                      }`}
                                    >
                                      <XCircle className="w-3.5 h-3.5" />
                                      <span>Não fez</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {week.atribuicoes.map((a) => {
                          const isFolga = !a.tarefas;
                          const isConcluida = a.status === 'concluida';

                          return (
                            <div
                              key={a.id}
                              className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-bold text-sm text-slate-900 truncate">
                                    {a.tarefas ? a.tarefas.nome : 'Folga'}
                                  </h3>
                                  {a.tarefas && (
                                    <Badge
                                      variant="primary"
                                      className="font-mono"
                                    >
                                      Peso {a.peso_historico}
                                    </Badge>
                                  )}
                                </div>

                                <p className="text-xs text-slate-500 mt-1 truncate">
                                  {a.moradores.nome}
                                </p>
                              </div>

                              <div className="shrink-0 flex items-center gap-1.5">
                                {isFolga ? (
                                  <span
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200/60"
                                    title="Em folga"
                                  >
                                    <Coffee className="w-3.5 h-3.5" />
                                    Folga
                                  </span>
                                ) : user ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuickToggleStatus(week.id, a)
                                    }
                                    title="Clique para alternar entre Feita e Falhou"
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                      isConcluida
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100'
                                        : 'bg-rose-50 text-rose-700 border-rose-200/80 hover:bg-rose-100'
                                    }`}
                                  >
                                    {isConcluida ? (
                                      <>
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Feita
                                      </>
                                    ) : (
                                      <>
                                        <XCircle className="w-3.5 h-3.5" />
                                        Falhou
                                      </>
                                    )}
                                  </button>
                                ) : isConcluida ? (
                                  <span
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/60"
                                    title="Tarefa concluída"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Feita
                                  </span>
                                ) : (
                                  <span
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200/60"
                                    title="Não realizada"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    Falhou
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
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
