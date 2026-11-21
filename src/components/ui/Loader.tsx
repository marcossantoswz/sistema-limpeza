import { Loader2 } from 'lucide-react';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

export function Loader({ size = 'md', className = '', label }: LoaderProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-7 h-7',
    lg: 'w-10 h-10',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 py-12 ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-indigo-500/10 blur-md" />
        <Loader2 className={`${sizes[size]} animate-spin text-indigo-600 relative`} />
      </div>
      {label ? (
        <span className="text-sm font-medium text-slate-500">{label}</span>
      ) : (
        <span className="sr-only">Carregando...</span>
      )}
    </div>
  );
}
