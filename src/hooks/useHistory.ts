import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import type { Task } from '../types';

export interface HistoryAssignment {
  id: string;
  status: 'pendente' | 'concluida';
  peso_historico: number;
  tarefa_id: string | null;
  morador_id: string;
  moradores: {
    id?: string;
    nome: string;
  };
  tarefas: {
    id?: string;
    nome: string;
    peso?: number;
  } | null;
}

export interface HistoryWeek {
  id: string;
  data_inicio: string;
  data_fim: string;
  status: string;
  atribuicoes: HistoryAssignment[];
}

export interface AssignmentUpdateInput {
  id: string;
  tarefa_id: string | null;
  status: 'pendente' | 'concluida';
  peso_historico: number;
}

export function useHistory() {
  const [weeks, setWeeks] = useState<HistoryWeek[]>([]);
  const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function fetchHistory() {
    setIsLoading(true);

    const [weeksResult, tasksResult] = await Promise.all([
      supabase
        .from('semanas')
        .select(
          `
          id,
          data_inicio,
          data_fim,
          status,
          atribuicoes(
            id,
            status,
            peso_historico,
            tarefa_id,
            morador_id,
            moradores(
              id,
              nome
            ),
            tarefas(
              id,
              nome,
              peso
            )
          )
        `
        )
        .eq('status', 'arquivada')
        .order('data_inicio', { ascending: false }),
      supabase
        .from('tarefas')
        .select('*')
        .order('peso', { ascending: false }),
    ]);

    if (weeksResult.error) {
      console.error('Erro buscando histórico:', weeksResult.error);
    } else {
      const normalizedWeeks = ((weeksResult.data as unknown as HistoryWeek[]) || []).map(
        (week) => ({
          ...week,
          atribuicoes: [...(week.atribuicoes || [])].sort((a, b) =>
            (a.moradores?.nome || '').localeCompare(b.moradores?.nome || '', 'pt-BR')
          ),
        })
      );
      setWeeks(normalizedWeeks);
    }

    if (!tasksResult.error && tasksResult.data) {
      setAvailableTasks(tasksResult.data as Task[]);
    }

    setIsLoading(false);
  }

  async function toggleAssignmentStatus(
    weekId: string,
    assignment: HistoryAssignment
  ) {
    if (!assignment.tarefas && !assignment.tarefa_id) return;

    const newStatus: 'pendente' | 'concluida' =
      assignment.status === 'concluida' ? 'pendente' : 'concluida';

    // Atualização otimista
    setWeeks((prev) =>
      prev.map((w) =>
        w.id !== weekId
          ? w
          : {
              ...w,
              atribuicoes: w.atribuicoes.map((a) =>
                a.id === assignment.id ? { ...a, status: newStatus } : a
              ),
            }
      )
    );

    const { error } = await supabase
      .from('atribuicoes')
      .update({ status: newStatus })
      .eq('id', assignment.id);

    if (error) {
      console.error('Erro ao atualizar status no histórico:', error);
      // Reverte em caso de falha
      setWeeks((prev) =>
        prev.map((w) =>
          w.id !== weekId
            ? w
            : {
                ...w,
                atribuicoes: w.atribuicoes.map((a) =>
                  a.id === assignment.id
                    ? { ...a, status: assignment.status }
                    : a
                ),
              }
        )
      );
      throw error;
    }
  }

  async function updateWeekAssignments(
    weekId: string,
    updates: AssignmentUpdateInput[]
  ) {
    const taskMap = new Map(availableTasks.map((t) => [t.id, t]));

    const results = await Promise.all(
      updates.map((u) =>
        supabase
          .from('atribuicoes')
          .update({
            tarefa_id: u.tarefa_id,
            status: u.status,
            peso_historico: u.peso_historico,
          })
          .eq('id', u.id)
      )
    );

    const firstError = results.find((r) => r.error)?.error;
    if (firstError) {
      console.error('Erro ao salvar alterações da semana:', firstError);
      throw firstError;
    }

    const updateById = new Map(updates.map((u) => [u.id, u]));

    setWeeks((prev) =>
      prev.map((w) => {
        if (w.id !== weekId) return w;
        return {
          ...w,
          atribuicoes: w.atribuicoes.map((a) => {
            const changed = updateById.get(a.id);
            if (!changed) return a;

            const matchedTask = changed.tarefa_id
              ? taskMap.get(changed.tarefa_id)
              : null;

            return {
              ...a,
              tarefa_id: changed.tarefa_id,
              status: changed.status,
              peso_historico: changed.peso_historico,
              tarefas: changed.tarefa_id
                ? {
                    id: changed.tarefa_id,
                    nome: matchedTask?.nome || a.tarefas?.nome || 'Tarefa',
                    peso: changed.peso_historico,
                  }
                : null,
            };
          }),
        };
      })
    );
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  return {
    weeks,
    availableTasks,
    isLoading,
    refetch: fetchHistory,
    toggleAssignmentStatus,
    updateWeekAssignments,
  };
}
