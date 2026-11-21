import { CheckCircle2 } from 'lucide-react';
import { Badge } from '../ui/Badge';

interface TaskCardProps {
  taskName: string;
  residentName: string;
  weight: number;
  isCompleted: boolean;
  onToggleComplete?: () => void;
}

export function TaskCard({
  taskName,
  residentName,
  weight,
  isCompleted,
  onToggleComplete,
}: TaskCardProps) {
  return (
    <div
      className={`p-5 rounded-2xl border transition-all ${
        isCompleted
          ? 'bg-emerald-50/60 border-emerald-200/80'
          : 'bg-white border-slate-200/80 shadow-2xs hover:shadow-md'
      }`}
    >
      <div className="flex justify-between items-start gap-3 mb-3">
        <div>
          <h3 className="font-bold text-slate-900">{taskName}</h3>
          <Badge variant="neutral" className="mt-1">
            Peso {weight}
          </Badge>
        </div>
        {isCompleted && (
          <Badge variant="success">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Feito
          </Badge>
        )}
      </div>
      <p className="text-sm text-slate-600 mb-4">
        Responsável: <span className="font-semibold text-slate-900">{residentName}</span>
      </p>

      {!isCompleted && onToggleComplete && (
        <button
          type="button"
          onClick={onToggleComplete}
          className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          Marcar Concluída
        </button>
      )}
    </div>
  );
}
