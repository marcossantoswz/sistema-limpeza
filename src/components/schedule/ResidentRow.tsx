import { Trophy, Coffee, Target } from 'lucide-react';

interface ResidentRowProps {
  position: number;
  name: string;
  completedTasks: number;
  totalWeight: number;
  offDays: number;
}

export function ResidentRow({
  position,
  name,
  completedTasks,
  totalWeight,
  offDays,
}: ResidentRowProps) {
  const isTopThree = position <= 3;

  return (
    <div className="flex items-center justify-between p-4 bg-white border border-slate-200/80 rounded-2xl shadow-2xs hover:border-indigo-200 hover:shadow-sm transition-all">
      <div className="flex items-center gap-4">
        <div
          className={`w-9 h-9 flex items-center justify-center rounded-xl font-bold text-sm ${
            position === 1
              ? 'bg-amber-100 text-amber-700 ring-1 ring-amber-300/60'
              : position === 2
              ? 'bg-slate-200 text-slate-700'
              : position === 3
              ? 'bg-orange-100 text-orange-700 ring-1 ring-orange-300/60'
              : 'bg-indigo-50 text-indigo-600'
          }`}
        >
          {isTopThree ? <Trophy className="w-4 h-4" /> : position}
        </div>
        <h4 className="font-bold text-slate-900">{name}</h4>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex flex-col items-end sm:items-center sm:flex-row gap-1.5 sm:gap-5">
          <div
            className="flex items-center gap-1.5 text-sm text-slate-600"
            title="Tarefas Concluídas"
          >
            <Target className="w-4 h-4 text-emerald-500" />
            <span className="font-semibold">{completedTasks}</span>
          </div>
          <div
            className="flex items-center gap-1.5 text-sm text-slate-600"
            title="Peso Acumulado"
          >
            <span className="font-mono font-semibold bg-slate-100 px-2.5 py-0.5 rounded-lg text-slate-700 text-xs">
              Pt: {totalWeight}
            </span>
          </div>
          <div
            className="flex items-center gap-1.5 text-sm text-slate-600"
            title="Total de Folgas"
          >
            <Coffee className="w-4 h-4 text-amber-500" />
            <span className="font-semibold">{offDays}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
