import type { ElementType } from 'react';

type MetricCardProps = {
  title: string;
  value: string;
  hint?: string;
  accent: 'primary' | 'emerald' | 'amber' | 'rose';
  icon: ElementType;
  onClick?: () => void;
  active?: boolean;
};

// Mapa para centralizar los estilos de color
const palettes = {
  primary: {
    // Para el resplandor radial
    glow: 'from-sky-500',
    // Para el fondo del icono
    iconBg: 'bg-sky-500/10',
    // Para el borde del icono
    iconBorder: 'border-sky-500/30',
    // Para el color del icono
    iconText: 'text-sky-400',
  },
  emerald: {
    glow: 'from-emerald-500',
    iconBg: 'bg-emerald-500/10',
    iconBorder: 'border-emerald-500/30',
    iconText: 'text-emerald-400',
  },
  amber: {
    glow: 'from-amber-500',
    iconBg: 'bg-amber-500/10',
    iconBorder: 'border-amber-500/30',
    iconText: 'text-amber-400',
  },
  rose: {
    glow: 'from-rose-500',
    iconBg: 'bg-rose-500/10',
    iconBorder: 'border-rose-500/30',
    iconText: 'text-rose-400',
  },
};

export default function MetricCard({
  title,
  value,
  hint,
  accent,
  icon: Icon,
  onClick,
  active = false,
}: MetricCardProps) {
  const color = palettes[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-pressed={active}
      className={`relative w-full overflow-hidden rounded-3xl border border-white/10 bg-gray-900/70 p-6 text-left shadow-2xl backdrop-blur-xl
                  ${
                    onClick
                      ? 'cursor-pointer transition-transform duration-200 hover:scale-[1.03] focus:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-white/50'
                      : 'cursor-default'
                  }
                  ${active ? 'ring-2 ring-primary/60 border-primary/40' : ''}
                 `}
    >
      {/* El resto del contenido (resplandor, icono, texto) es idéntico */}
      <div
        aria-hidden="true"
        className={`absolute -inset-24 opacity-20 bg-gradient-radial ${color.glow} to-transparent to-70%`}
      />
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              {title}
            </div>
            <div className="mt-1 text-3xl font-bold text-white">
              {value}
            </div>
          </div>
          <div
            className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border ${color.iconBg} ${color.iconBorder}`}
          >
            <Icon className={`h-6 w-6 ${color.iconText}`} />
          </div>
        </div>
        {hint ? (
          <div className="mt-4 text-xs text-gray-500">{hint}</div>
        ) : null}
      </div>
    </button>
  );
}
