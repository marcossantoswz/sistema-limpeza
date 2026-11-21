import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useCompras } from '../hooks/useCompras';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabase';
import { Loader } from '../components/ui/Loader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import {
  ShoppingCart,
  Trash2,
  AlertTriangle,
  Plus,
  Package,
  User,
  Lock,
  ArrowRight,
} from 'lucide-react';

export default function Compras() {
  const { compras, isLoading, refetch } = useCompras();
  const { user } = useAuth();

  const [item, setItem] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [urgente, setUrgente] = useState(false);

  const urgentesCount = compras.filter((c) => c.urgente).length;

  async function adicionar() {
    if (!item.trim()) return;

    const { error } = await supabase.from('lista_compras').insert({
      item,
      quantidade,
      urgente,
      autor: user?.email,
    });

    if (error) {
      alert(error.message);
      return;
    }

    setItem('');
    setQuantidade('');
    setUrgente(false);

    refetch();
  }

  async function remover(id: string) {
    if (!window.confirm('Remover este item?')) return;

    await supabase.from('lista_compras').delete().eq('id', id);

    refetch();
  }

  if (isLoading) {
    return (
      <Loader
        size="lg"
        className="mt-20"
        label="Carregando lista de compras..."
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Lista de Compras"
        description="Controle compartilhado de produtos de limpeza e reposições necessárias para o apartamento."
        badge="Abastecimento"
        tone="emerald"
        icon={<ShoppingCart className="w-6 h-6" />}
        actions={
          <div className="flex items-center gap-2">
            <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold">
              Total: <span className="font-mono font-bold">{compras.length}</span>
            </div>
            {urgentesCount > 0 && (
              <div className="px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xs font-semibold">
                Urgentes: <span className="font-mono font-bold">{urgentesCount}</span>
              </div>
            )}
          </div>
        }
      />

      {/* FORMULÁRIO OU AVISO DE LOGIN */}
      {user ? (
        <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-base text-slate-900">
                Adicionar Novo Item
              </h2>
              <p className="text-xs text-slate-500">
                Informe o produto e marque caso a reposição seja urgente.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-12 gap-4">
            <div className="sm:col-span-7">
              <label
                htmlFor="compra-item"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Produto ou item
              </label>
              <input
                id="compra-item"
                value={item}
                onChange={(e) => setItem(e.target.value)}
                placeholder="Ex: Detergente neutro, Saco de lixo 50L..."
                className="w-full border border-slate-200 bg-slate-50/60 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="compra-qtd"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Quantidade / Observação
              </label>
              <input
                id="compra-qtd"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                placeholder="Ex: 3 unidades, 2 pacotes..."
                className="w-full border border-slate-200 bg-slate-50/60 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-5 pt-4 border-t border-slate-100">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={urgente}
                onChange={(e) => setUrgente(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
              <span className="text-sm font-medium text-slate-700">
                Marcar reposição como <strong className="text-rose-600">urgente</strong>
              </span>
            </label>

            <Button onClick={adicionar} disabled={!item.trim()}>
              <Plus className="w-4 h-4" />
              <span>Adicionar item</span>
            </Button>
          </div>
        </section>
      ) : (
        <NavLink
          to="/admin"
          className="group flex items-center justify-between gap-4 rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-indigo-200 transition-all"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 flex items-center justify-center shrink-0 transition-colors">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Deseja adicionar ou remover itens da lista?
              </p>
              <p className="text-xs text-slate-500">
                Entre com sua conta administrativa para atualizar a lista de compras.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-indigo-600 inline-flex items-center gap-1 shrink-0">
            Fazer login <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </NavLink>
      )}

      {/* LISTA DE ITENS */}
      <div className="space-y-3">
        {compras.map((c) => (
          <div
            key={c.id}
            className={`rounded-2xl border p-4 sm:p-5 flex justify-between items-center gap-4 transition-all ${
              c.urgente
                ? 'border-rose-200 bg-rose-50/50 shadow-2xs'
                : 'bg-white border-slate-200/80 shadow-2xs hover:border-slate-300'
            }`}
          >
            <div className="flex items-start gap-4 min-w-0">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  c.urgente
                    ? 'bg-rose-100 text-rose-600 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                }`}
              >
                {c.urgente ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <Package className="w-5 h-5" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold text-base text-slate-900 truncate">
                    {c.item}
                  </h2>

                  {c.urgente && (
                    <Badge variant="danger">
                      <AlertTriangle className="w-3 h-3" />
                      URGENTE
                    </Badge>
                  )}

                  {c.quantidade && (
                    <Badge variant="outline">{c.quantidade}</Badge>
                  )}
                </div>

                {c.autor && (
                  <p className="text-xs text-slate-400 mt-1.5 inline-flex items-center gap-1.5">
                    <User className="w-3 h-3" />
                    Adicionado por {c.autor}
                  </p>
                )}
              </div>
            </div>

            {user && (
              <button
                type="button"
                onClick={() => remover(c.id)}
                aria-label={`Remover ${c.item}`}
                className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-2.5 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        ))}

        {compras.length === 0 && (
          <EmptyState
            icon={<ShoppingCart className="w-6 h-6" />}
            title="A lista de compras está vazia"
            description="Todos os itens do apartamento estão em dia. Quando faltar algo, cadastre aqui."
          />
        )}
      </div>
    </div>
  );
}
