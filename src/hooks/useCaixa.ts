import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

export function useCaixa() {
  const [saldo, setSaldo] = useState<number>(0);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  async function carregarSaldo() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('caixa_apartamento')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (!error && data) {
        setSaldo(Number(data.saldo) || 0);
        setUpdatedAt(data.updated_at || null);
      }
    } catch (err) {
      console.error('Erro ao carregar caixa do apartamento:', err);
    } finally {
      setIsLoading(false);
    }
  }

  async function atualizarSaldo(novoSaldo: number) {
    setIsSaving(true);
    try {
      const now = new Date().toISOString();

      // Tenta atualizar a linha id = 1 existente
      const { data: updatedRows, error: updateError } = await supabase
        .from('caixa_apartamento')
        .update({ saldo: novoSaldo, updated_at: now })
        .eq('id', 1)
        .select();

      if (updateError) throw updateError;

      // Caso a tabela ainda esteja vazia, insere a linha id = 1
      if (!updatedRows || updatedRows.length === 0) {
        const { error: insertError } = await supabase
          .from('caixa_apartamento')
          .insert([{ id: 1, saldo: novoSaldo, updated_at: now }]);

        if (insertError) throw insertError;
      }

      setSaldo(novoSaldo);
      setUpdatedAt(now);
      return true;
    } catch (err) {
      console.error('Erro ao atualizar saldo:', err);
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    carregarSaldo();
  }, []);

  return {
    saldo,
    updatedAt,
    isLoading,
    isSaving,
    atualizarSaldo,
    refetch: carregarSaldo,
  };
}
