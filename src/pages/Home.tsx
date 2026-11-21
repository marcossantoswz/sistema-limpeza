import { useState, useEffect, useMemo } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import {
  ClipboardList,
  Skull,
  CalendarDays,
  Megaphone,
  ArrowRight,
  ShoppingCart,
  Pin,
  Send,
  Lock,
  Trophy,
  MessageSquare,
  Sparkles,
  Clock,
  Wallet,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCaixa } from '../hooks/useCaixa';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { supabase } from '../services/supabase';

interface MuralMessage {
  id: string;
  autor: string;
  mensagem: string;
  created_at: string;
}

const RECADOS = [
  'Esqueceram o lixo acumulado de novo. Vamos manter a cozinha em ordem.',
  'Dia de faxina nos banheiros: confira sua atribuição na escala da semana.',
  'Não deixe louça acumulada na pia após preparar as refeições.',
  'Faltou algum produto de limpeza ou item da casa? Registre na lista de compras.',
];

function formatMessageDate(dateStr?: string) {
  if (!dateStr) return 'agora';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'agora';
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCurrencyBRL(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function getInitials(author?: string) {
  if (!author) return 'AP';
  const clean = author.split('@')[0];
  return clean.slice(0, 2).toUpperCase();
}

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { saldo, updatedAt, isSaving, atualizarSaldo } = useCaixa();

  const [mensagem, setMensagem] = useState('');
  const [messages, setMessages] = useState<MuralMessage[]>([]);

  // Estados para edição do Caixa do Apartamento
  const [isEditingCaixa, setIsEditingCaixa] = useState(false);
  const [novoSaldoInput, setNovoSaldoInput] = useState('');

  const frase = useMemo(
    () => RECADOS[Math.floor(Math.random() * RECADOS.length)],
    []
  );

  useEffect(() => {
    carregarMensagens();
  }, []);

  async function carregarMensagens() {
    const { data } = await supabase
      .from('mural')
      .select('*')
      .order('created_at', { ascending: false });

    setMessages(data || []);
  }

  async function publicarMensagem() {
    if (!mensagem.trim()) return;

    const { error } = await supabase.from('mural').insert({
      autor: user?.email,
      mensagem: mensagem,
    });

    if (error) {
      alert(error.message);
      return;
    }

    setMensagem('');
    carregarMensagens();
  }

  function handleOpenEditCaixa() {
    setNovoSaldoInput(String(saldo).replace('.', ','));
    setIsEditingCaixa(true);
  }

  async function handleSaveCaixa() {
    const normalizado = novoSaldoInput.replace(/\./g, '').replace(',', '.');
    const valorNumerico = Number(normalizado);

    if (Number.isNaN(valorNumerico)) {
      alert('Digite um valor numérico válido.');
      return;
    }

    try {
      await atualizarSaldo(valorNumerico);
      setIsEditingCaixa(false);
    } catch {
      alert(
        'Não foi possível salvar o valor. Verifique se a tabela "caixa_apartamento" já foi criada no Supabase.'
      );
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 sm:p-10 text-white shadow-lg border border-slate-800/80">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-20 w-64 h-64 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />

        <div className="relative grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/25 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Sparkles className="w-3.5 h-3.5" />
              Painel Oficial da República
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Apto <span className="text-indigo-400">404</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Acompanhe a escala semanal de limpeza, registre itens na lista de
              compras, consulte o histórico e mantenha a convivência organizada
              com transparência.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button
                onClick={() => navigate('/tarefas')}
                className="bg-indigo-500 hover:bg-indigo-400 text-white"
              >
                <ClipboardList className="w-4 h-4" />
                Ver escala da semana
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/ranking')}
                className="bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Trophy className="w-4 h-4" />
                Classificação geral
              </Button>
            </div>
          </div>

          {/* COLUNA LATERAL DO HERO: CAIXA DO APARTAMENTO + LEMBRETE DO DIA */}
          <div className="lg:col-span-5 space-y-4">
            {/* CARD: CAIXA DO APARTAMENTO (DINHEIRO GUARDADO) */}
            <div className="relative rounded-2xl bg-emerald-500/15 backdrop-blur-md border border-emerald-400/30 p-5 shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                      Caixa do Apartamento
                    </span>
                    {!isEditingCaixa && (
                      <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight mt-0.5">
                        {formatCurrencyBRL(saldo)}
                      </p>
                    )}
                  </div>
                </div>

                {user && !isEditingCaixa && (
                  <button
                    type="button"
                    onClick={handleOpenEditCaixa}
                    title="Editar valor guardado"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>
                )}
              </div>

              {isEditingCaixa ? (
                <div className="mt-3 pt-3 border-t border-white/15 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      R$
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={novoSaldoInput}
                      onChange={(e) => setNovoSaldoInput(e.target.value)}
                      placeholder="0,00"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-emerald-400/40 text-sm font-mono font-bold text-white outline-none focus:border-emerald-300"
                      autoFocus
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsEditingCaixa(false)}
                      disabled={isSaving}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors cursor-pointer"
                      title="Cancelar"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveCaixa}
                      disabled={isSaving}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>Salvar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-emerald-100/75 mt-2">
                  Dinheiro guardado em caixa
                  {updatedAt ? ` • Atualizado em ${formatMessageDate(updatedAt)}` : ''}
                </p>
              )}
            </div>

            {/* CARD: RECADO DO DIA */}
            <div className="relative rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 shadow-md">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block">
                    Lembrete do Dia
                  </span>
                  <p className="text-sm text-slate-200 mt-1 leading-relaxed">
                    {frase}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACCESS NAVIGATION GRID */}
      <section aria-label="Acesso rápido">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Acesso Rápido</h2>
          <span className="text-xs font-medium text-slate-500">
            Principais módulos do sistema
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickCard
            title="Escala da Semana"
            text="Consulte as atribuições atuais, pesos e quem está de folga."
            icon={<ClipboardList className="w-5 h-5" />}
            accent="indigo"
            onClick={() => navigate('/tarefas')}
          />

          <QuickCard
            title="Lista de Compras"
            text="Confira e adicione insumos de limpeza e itens para a casa."
            icon={<ShoppingCart className="w-5 h-5" />}
            accent="emerald"
            onClick={() => navigate('/compras')}
          />

          <QuickCard
            title="Ranking dos Porcos"
            text="Veja quem acumulou mais tarefas perdidas e pontos de alerta."
            icon={<Skull className="w-5 h-5" />}
            accent="rose"
            onClick={() => navigate('/ranking-da-vergonha')}
          />

          <QuickCard
            title="Histórico"
            text="Audite todas as semanas anteriores e taxas de conclusão."
            icon={<CalendarDays className="w-5 h-5" />}
            accent="amber"
            onClick={() => navigate('/historico')}
          />
        </div>
      </section>

      {/* MURAL DO APARTAMENTO */}
      <section className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
              <Pin className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900">
                  Mural do Apartamento
                </h2>
                <Badge variant="primary">{messages.length} recados</Badge>
              </div>
              <p className="text-sm text-slate-500 mt-0.5">
                Comunicados, avisos importantes e alinhamentos entre moradores.
              </p>
            </div>
          </div>
        </div>

        {/* COMPOSER OR LOGIN CALLOUT */}
        <div className="mt-6">
          {user ? (
            <div className="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-4 sm:p-5">
              <label
                htmlFor="mural-mensagem"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Novo comunicado como {user.email}
              </label>
              <textarea
                id="mural-mensagem"
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Escreva um recado ou aviso para o apartamento..."
                rows={3}
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 resize-none outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-slate-400">
                  Visível para todos os moradores no painel inicial
                </span>
                <Button
                  onClick={publicarMensagem}
                  disabled={!mensagem.trim()}
                >
                  <span>Publicar recado</span>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <NavLink
              to="/admin"
              className="group flex items-center justify-between gap-4 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-5 hover:bg-indigo-50/50 hover:border-indigo-200 transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 text-slate-500 group-hover:text-indigo-600 group-hover:border-indigo-200 flex items-center justify-center shrink-0 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-950">
                    Faça login para publicar no mural
                  </p>
                  <p className="text-xs text-slate-500">
                    Apenas usuários autenticados podem fixar novos comunicados.
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-indigo-600 inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
                Entrar <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </NavLink>
          )}
        </div>

        {/* MESSAGES LIST */}
        <div className="mt-6">
          {messages.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="w-6 h-6" />}
              title="Nenhum recado publicado ainda"
              description="Quando houver avisos ou comunicados para o apartamento, eles aparecerão fixados aqui."
            />
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {messages.map((msg) => (
                <article
                  key={msg.id}
                  className="group relative bg-slate-50/60 hover:bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:border-slate-300/80 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(msg.autor)}
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 truncate">
                          {msg.autor || 'Administração'}
                        </h3>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-400 shrink-0">
                        <Clock className="w-3 h-3" />
                        {formatMessageDate(msg.created_at)}
                      </span>
                    </div>

                    <p className="mt-3.5 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {msg.mensagem}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

interface QuickCardProps {
  title: string;
  text: string;
  icon: React.ReactNode;
  accent: 'indigo' | 'emerald' | 'rose' | 'amber';
  onClick: () => void;
}

function QuickCard({ title, text, icon, accent, onClick }: QuickCardProps) {
  const styles = {
    indigo: {
      bar: 'bg-indigo-600',
      iconWrap: 'bg-indigo-50 text-indigo-600 border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white',
      link: 'text-indigo-600',
    },
    emerald: {
      bar: 'bg-emerald-600',
      iconWrap: 'bg-emerald-50 text-emerald-600 border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white',
      link: 'text-emerald-600',
    },
    rose: {
      bar: 'bg-rose-600',
      iconWrap: 'bg-rose-50 text-rose-600 border-rose-100 group-hover:bg-rose-600 group-hover:text-white',
      link: 'text-rose-600',
    },
    amber: {
      bar: 'bg-amber-500',
      iconWrap: 'bg-amber-50 text-amber-600 border-amber-100 group-hover:bg-amber-500 group-hover:text-white',
      link: 'text-amber-600',
    },
  }[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-2xs hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer"
    >
      <div>
        <div className={`h-1 w-full ${styles.bar}`} />
        <div className="p-5">
          <div
            className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border mb-4 transition-colors duration-200 ${styles.iconWrap}`}
          >
            {icon}
          </div>

          <h3 className="font-bold text-base text-slate-900">{title}</h3>
          <p className="text-slate-500 mt-1 text-xs leading-relaxed">{text}</p>
        </div>
      </div>

      <div className="px-5 pb-4 pt-1 flex items-center gap-1.5 text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
        <span>Acessar módulo</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
      </div>
    </button>
  );
}
