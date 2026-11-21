import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useResidents } from '../hooks/useResidents';
import { useTasks } from '../hooks/useTasks';
import { Loader } from '../components/ui/Loader';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { supabase } from '../services/supabase';
import type { Resident, Task } from '../types';
import {
  Users,
  ClipboardList,
  UserPlus,
  Plus,
  Edit3,
  Trash2,
  LogOut,
  Settings,
  Weight,
  Compass,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export function Admin() {
  const { signOut } = useAuth();

  const {
    residents,
    isLoading: loadingResidents,
    refetch: refetchResidents,
  } = useResidents();
  const { tasks, isLoading: loadingTasks, refetch: refetchTasks } = useTasks();

  // ==========================================
  // ESTADOS: MORADORES
  // ==========================================
  const [isResidentModalOpen, setIsResidentModalOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);
  const [residentSide, setResidentSide] = useState<'esquerdo' | 'direito'>(
    'esquerdo'
  );
  const [residentName, setResidentName] = useState('');
  const [residentPaymentPending, setResidentPaymentPending] = useState(false);
  const [isSubmittingResident, setIsSubmittingResident] = useState(false);
  const [togglingPaymentId, setTogglingPaymentId] = useState<string | null>(
    null
  );
  const [isResettingMonth, setIsResettingMonth] = useState(false);

  // ==========================================
  // ESTADOS: TAREFAS
  // ==========================================
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskName, setTaskName] = useState('');
  const [taskWeight, setTaskWeight] = useState(1);
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);

  // ==========================================
  // FUNÇÕES: MORADORES (CRIAR, EDITAR, REMOVER, PAGAMENTO)
  // ==========================================
  const openResidentModal = (resident?: Resident) => {
    if (resident) {
      setEditingResident(resident);
      setResidentName(resident.nome);
      setResidentSide(resident.lado ?? 'esquerdo');
      setResidentPaymentPending(Boolean(resident.pagamento_pendente));
    } else {
      setEditingResident(null);
      setResidentName('');
      setResidentSide('esquerdo');
      setResidentPaymentPending(false);
    }
    setIsResidentModalOpen(true);
  };

  async function calculateAverageStartingWeight(): Promise<number> {
    const { data, error } = await supabase
      .from('atribuicoes')
      .select('morador_id, peso_historico, tarefa_id');

    if (error) {
      console.error('Erro ao calcular peso médio:', error);
      return 0;
    }

    if (!data || data.length === 0 || residents.length === 0) return 0;

    const weightByResident: Record<string, number> = {};
    data.forEach((record) => {
      if (record.tarefa_id !== null) {
        weightByResident[record.morador_id] =
          (weightByResident[record.morador_id] || 0) + record.peso_historico;
      }
    });

    const weights = residents.map((r) => weightByResident[r.id] || 0);
    const total = weights.reduce((sum, w) => sum + w, 0);

    return Math.round(total / weights.length);
  }

  const handleSaveResident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!residentName.trim()) return;

    setIsSubmittingResident(true);
    try {
      if (editingResident) {
        const { error } = await supabase
          .from('moradores')
          .update({
            nome: residentName.trim(),
            lado: residentSide,
            pagamento_pendente: residentPaymentPending,
          })
          .eq('id', editingResident.id);
        if (error) throw error;
      } else {
        const pesoInicial = await calculateAverageStartingWeight();

        const { error } = await supabase.from('moradores').insert([
          {
            nome: residentName.trim(),
            ativo: true,
            lado: residentSide,
            peso_inicial: pesoInicial,
            pagamento_pendente: residentPaymentPending,
          },
        ]);
        if (error) throw error;

        console.log(
          `Novo morador criado com peso inicial de ${pesoInicial} (média do grupo).`
        );
      }

      setIsResidentModalOpen(false);
      refetchResidents();
    } catch (error) {
      console.error('Erro ao salvar morador:', error);
      alert(
        'Erro ao salvar o morador. Verifique se a coluna pagamento_pendente já foi criada no Supabase.'
      );
    } finally {
      setIsSubmittingResident(false);
    }
  };

  const handleTogglePaymentStatus = async (resident: Resident) => {
    const nextPending = !resident.pagamento_pendente;
    setTogglingPaymentId(resident.id);

    try {
      const { error } = await supabase
        .from('moradores')
        .update({ pagamento_pendente: nextPending })
        .eq('id', resident.id);

      if (error) throw error;
      await refetchResidents();
    } catch (error) {
      console.error('Erro ao atualizar status de pagamento:', error);
      alert(
        'Não foi possível atualizar o status de pagamento. Certifique-se de ter executado o comando SQL no Supabase para criar a coluna "pagamento_pendente".'
      );
    } finally {
      setTogglingPaymentId(null);
    }
  };

  const handleChargeAllNewMonth = async () => {
    if (
      !window.confirm(
        'Iniciar cobrança de novo mês? Todos os moradores ativos serão marcados como "Pagamento Pendente (Sem folga)" até pagarem.'
      )
    )
      return;

    setIsResettingMonth(true);
    try {
      const { error } = await supabase
        .from('moradores')
        .update({ pagamento_pendente: true })
        .eq('ativo', true);

      if (error) throw error;
      await refetchResidents();
    } catch (error) {
      console.error('Erro ao cobrar novo mês:', error);
      alert(
        'Não foi possível atualizar os moradores. Verifique se a coluna "pagamento_pendente" já existe no Supabase.'
      );
    } finally {
      setIsResettingMonth(false);
    }
  };

  const handleRemoveResident = async (id: string, nome: string) => {
    if (
      !window.confirm(
        `Tem certeza que deseja remover "${nome}"? O histórico será mantido.`
      )
    )
      return;

    try {
      const { error } = await supabase
        .from('moradores')
        .update({ ativo: false })
        .eq('id', id);
      if (error) throw error;
      refetchResidents();
    } catch (error) {
      console.error('Erro ao remover morador:', error);
      alert('Erro ao remover o morador.');
    }
  };

  // ==========================================
  // FUNÇÕES: TAREFAS (CRIAR, EDITAR, REMOVER)
  // ==========================================
  const openTaskModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setTaskName(task.nome);
      setTaskWeight(task.peso);
    } else {
      setEditingTask(null);
      setTaskName('');
      setTaskWeight(1);
    }
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;

    setIsSubmittingTask(true);
    try {
      if (editingTask) {
        const { error } = await supabase
          .from('tarefas')
          .update({ nome: taskName.trim(), peso: taskWeight })
          .eq('id', editingTask.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('tarefas')
          .insert([{ nome: taskName.trim(), peso: taskWeight, ativo: true }]);
        if (error) throw error;
      }

      setIsTaskModalOpen(false);
      refetchTasks();
    } catch (error) {
      console.error('Erro ao salvar tarefa:', error);
      alert('Erro ao salvar a tarefa.');
    } finally {
      setIsSubmittingTask(false);
    }
  };

  const handleRemoveTask = async (id: string, nome: string) => {
    if (!window.confirm(`Tem certeza que deseja remover a tarefa "${nome}"?`))
      return;

    try {
      const { error } = await supabase
        .from('tarefas')
        .update({ ativo: false })
        .eq('id', id);
      if (error) throw error;
      refetchTasks();
    } catch (error) {
      console.error('Erro ao remover tarefa:', error);
      alert('Erro ao remover a tarefa.');
    }
  };

  if (loadingResidents || loadingTasks) {
    return (
      <Loader
        size="lg"
        className="mt-20"
        label="Carregando painel administrativo..."
      />
    );
  }

  const leftSideCount = residents.filter((r) => r.lado === 'esquerdo').length;
  const rightSideCount = residents.filter((r) => r.lado === 'direito').length;
  const pendingPaymentCount = residents.filter(
    (r) => r.pagamento_pendente
  ).length;
  const totalWeight = tasks.reduce((acc, t) => acc + t.peso, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Painel Administrativo"
        description="Gerencie moradores ativos, controle quem pagou a caixinha mensal e ajuste os pesos da escala."
        badge="Configurações"
        icon={<Settings className="w-6 h-6" />}
        actions={
          <Button
            onClick={signOut}
            variant="ghost"
            className="bg-white/10 text-white hover:bg-white/20 hover:text-white border border-white/15"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </Button>
        }
      />

      {/* RESUMO / KPIs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Moradores Ativos
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 font-mono">
              {residents.length}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {leftSideCount} Esq • {rightSideCount} Dir
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
              pendingPaymentCount > 0
                ? 'bg-rose-50 text-rose-600 border-rose-200/80'
                : 'bg-emerald-50 text-emerald-600 border-emerald-100'
            }`}
          >
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Mensalidade
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 font-mono">
              {pendingPaymentCount > 0
                ? `${pendingPaymentCount} pend.`
                : '100%'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {pendingPaymentCount > 0
                ? 'Travados sem folga'
                : 'Todos os moradores em dia'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tarefas Cadastradas
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 font-mono">
              {tasks.length}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ativas no sorteio semanal
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            <Weight className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Carga Semanal
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 font-mono">
              {totalWeight} pts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Soma dos pesos das tarefas
            </p>
          </div>
        </div>
      </div>

      {/* LISTAS DE GESTÃO */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* MORADORES */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-5 mb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Moradores</h2>
                <Badge variant="neutral">{residents.length}</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Clique no status financeiro para travar/liberar folgas
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {residents.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleChargeAllNewMonth}
                  isLoading={isResettingMonth}
                  title="Marcar todos como pendentes para um novo mês"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
                  <span>Cobrar novo mês</span>
                </Button>
              )}
              <Button onClick={() => openResidentModal()} size="sm">
                <UserPlus className="w-4 h-4" />
                <span>Adicionar</span>
              </Button>
            </div>
          </div>

          {residents.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6" />}
              title="Nenhum morador ativo"
              description="Cadastre os moradores para que possam participar da escala."
            />
          ) : (
            <div className="space-y-2.5">
              {residents.map((resident) => {
                const isPending = Boolean(resident.pagamento_pendente);
                const isToggling = togglingPaymentId === resident.id;

                return (
                  <div
                    key={resident.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-all ${
                      isPending
                        ? 'bg-rose-50/40 border-rose-200/80 hover:border-rose-300'
                        : 'bg-slate-50/70 border-slate-200/60 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                          isPending
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {resident.nome.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-slate-900 truncate">
                            {resident.nome}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Compass className="w-3 h-3 text-slate-400" />
                          <span className="text-xs text-slate-500">
                            Lado{' '}
                            <strong className="font-semibold text-slate-700">
                              {resident.lado === 'esquerdo'
                                ? 'Esquerdo'
                                : 'Direito'}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/50">
                      {/* Botão rápido de Pagamento Mensal */}
                      <button
                        type="button"
                        onClick={() => handleTogglePaymentStatus(resident)}
                        disabled={isToggling}
                        title={
                          isPending
                            ? 'Clique para marcar pagamento como EM DIA (libera folga)'
                            : 'Clique para marcar como PAGAMENTO PENDENTE (trava sem folga)'
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer disabled:opacity-50 ${
                          isPending
                            ? 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200/70'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100'
                        }`}
                      >
                        {isPending ? (
                          <>
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>Pendente (Sem folga)</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Pago / Em dia</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openResidentModal(resident)}
                          aria-label={`Editar ${resident.nome}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveResident(resident.id, resident.nome)
                          }
                          aria-label={`Remover ${resident.nome}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* TAREFAS */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 flex flex-col">
          <div className="flex justify-between items-center gap-4 pb-5 mb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Tarefas Base
                </h2>
                <Badge variant="neutral">{tasks.length}</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Atividades semanais e seus respectivos pesos de esforço
              </p>
            </div>

            <Button onClick={() => openTaskModal()} size="sm">
              <Plus className="w-4 h-4" />
              <span>Adicionar</span>
            </Button>
          </div>

          {tasks.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="w-6 h-6" />}
              title="Nenhuma tarefa cadastrada"
              description="Adicione as tarefas de limpeza e defina seus pesos."
            />
          ) : (
            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-white hover:border-slate-300 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      P{task.peso}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">
                        {task.nome}
                      </p>
                      <div className="mt-1">
                        <Badge variant="primary" className="font-mono">
                          Peso {task.peso}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openTaskModal(task)}
                      aria-label={`Editar ${task.nome}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveTask(task.id, task.nome)}
                      aria-label={`Remover ${task.nome}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* MODAL MORADOR */}
      <Modal
        isOpen={isResidentModalOpen}
        onClose={() => setIsResidentModalOpen(false)}
        title={editingResident ? 'Editar Morador' : 'Adicionar Morador'}
        description="Configure o nome, lado do apartamento e situação do pagamento mensal."
      >
        <form onSubmit={handleSaveResident} className="space-y-4">
          <div>
            <label
              htmlFor="resident-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nome do morador
            </label>
            <input
              id="resident-name"
              type="text"
              value={residentName}
              onChange={(e) => setResidentName(e.target.value)}
              placeholder="Ex: Marcos"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
              required
            />
          </div>

          <div>
            <label
              htmlFor="resident-side"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Lado do apartamento
            </label>
            <select
              id="resident-side"
              value={residentSide}
              onChange={(e) =>
                setResidentSide(e.target.value as 'esquerdo' | 'direito')
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
            >
              <option value="esquerdo">Esquerdo</option>
              <option value="direito">Direito</option>
            </select>
          </div>

          <div className="pt-1">
            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={residentPaymentPending}
                onChange={(e) => setResidentPaymentPending(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
              <div>
                <span className="text-sm font-bold text-slate-900 block">
                  Pagamento mensal pendente
                </span>
                <span className="text-xs text-slate-500 block mt-0.5">
                  Enquanto marcado, este morador fica travado sem direito a
                  folga na geração da escala.
                </span>
              </div>
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsResidentModalOpen(false)}
            >
              Cancelar
            </Button>

            <Button type="submit" isLoading={isSubmittingResident}>
              Salvar
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL TAREFA */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title={editingTask ? 'Editar Tarefa' : 'Adicionar Tarefa'}
        description="Defina o nome da atividade e o peso de esforço (1 a 10)."
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label
              htmlFor="task-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nome da tarefa
            </label>
            <input
              id="task-name"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="Ex: Limpar geladeira"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
              required
            />
          </div>

          <div>
            <label
              htmlFor="task-weight"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Peso (1 a 10)
            </label>
            <input
              id="task-weight"
              type="number"
              min="1"
              max="10"
              value={taskWeight}
              onChange={(e) => setTaskWeight(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 font-mono focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
              required
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsTaskModalOpen(false)}
            >
              Cancelar
            </Button>

            <Button type="submit" isLoading={isSubmittingTask}>
              Salvar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
