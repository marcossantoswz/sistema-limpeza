import React from 'react';

interface PageHeaderProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  tone?: 'indigo' | 'emerald' | 'crimson' | 'slate';
}

export function PageHeader({
  title,
  description,
  icon,
  badge,
  actions,
  children,
  tone = 'indigo',
}: PageHeaderProps) {
  const toneStyles = {
    indigo: {
      bg: 'from-slate-900 via-slate-900 to-indigo-950',
      glow1: 'bg-indigo-500/20',
      glow2: 'bg-sky-500/15',
      iconBox: 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30',
      badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/25',
    },
    emerald: {
      bg: 'from-slate-900 via-slate-900 to-emerald-950',
      glow1: 'bg-emerald-500/20',
      glow2: 'bg-teal-500/15',
      iconBox: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30',
      badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
    },
    crimson: {
      bg: 'from-slate-950 via-slate-900 to-rose-950',
      glow1: 'bg-rose-500/25',
      glow2: 'bg-orange-500/15',
      iconBox: 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30',
      badge: 'bg-rose-500/15 text-rose-300 border-rose-400/25',
    },
    slate: {
      bg: 'from-slate-900 via-slate-900 to-slate-800',
      glow1: 'bg-indigo-500/15',
      glow2: 'bg-slate-500/15',
      iconBox: 'bg-white/10 text-slate-200 ring-1 ring-white/15',
      badge: 'bg-white/10 text-slate-300 border-white/15',
    },
  }[tone];

  return (
    <section
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${toneStyles.bg} p-6 sm:p-8 text-white shadow-lg border border-slate-800/80`}
    >
      {/* Subtle architectural dot pattern */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        className={`absolute -right-20 -top-20 w-72 h-72 rounded-full ${toneStyles.glow1} blur-3xl pointer-events-none`}
      />
      <div
        className={`absolute -left-20 -bottom-24 w-64 h-64 rounded-full ${toneStyles.glow2} blur-3xl pointer-events-none`}
      />

      <div className="relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 ${toneStyles.iconBox}`}
            >
              {icon}
            </div>
            <div>
              {badge && (
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border mb-2 ${toneStyles.badge}`}
                >
                  {badge}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {title}
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-1 max-w-2xl leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {actions}
            </div>
          )}
        </div>

        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
