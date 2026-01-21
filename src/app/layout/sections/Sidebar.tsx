import { useUI } from '@/core/store/ui.slice';
import { ChevronLeft, ChevronRight, BarChart3, Banknote, BookOpenText, Users, Package, Activity } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

type Item = { to?: string; icon: React.ElementType; label: string; children?: Item[]; muted?: boolean };

const overview: Item[] = [
  { to: '/dashboard', icon: BarChart3, label: 'Dashboard' },
  // { to: '/connectors', icon: Server, label: 'Conectores' },
  // { to: '/ecommerce', icon: ShoppingCart, label: 'Ecommerce', muted: true },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', muted: true },
  { to: '/exposure', icon: Activity, label: 'Exposure' },
  { to: '/portfolio', icon: Banknote, label: 'Portfolio' },
  { to: '/strategies', icon: BookOpenText, label: 'Strategies' },
  // { to: '/booking', icon: BookOpenText, label: 'Booking', muted: true },
  // { to: '/files', icon: FileText, label: 'File', muted: true },
  // { to: '/course', icon: BookOpenText, label: 'Course', muted: true },
];

const management: Item[] = [
  { to: '/user', icon: Users, label: 'User Profile' },
  { to: '/accounts', icon: Package, label: 'Accounts' },
  // { to: '/orders', icon: Receipt, label: 'Order', muted: false },
  // { to: '/invoices', icon: FileText, label: 'Invoice', muted: true },
  // { to: '/blog', icon: BookOpenText, label: 'Blog', muted: true },
  // { to: '/jobs', icon: Briefcase, label: 'Job', muted: true },
  // { to: '/tours', icon: Plane, label: 'Tour', muted: true },
  // { to: '/file-manager', icon: FolderOpen, label: 'File manager', muted: true },
];

function Section({ title, items, collapsed }: { title: string; items: Item[]; collapsed: boolean }) {
  return (
    <div className="mt-4">
      {!collapsed && (
        <div className="mb-2 px-3 text-[10px] uppercase tracking-[0.35em] text-slate-400/80">
          {title}
        </div>
      )}
      <nav className="space-y-1.5">
        {items.map((it) => {
          const Icon = it.icon;
          const base = 'group flex items-center gap-3 rounded-2xl px-3 py-2 text-sm transition-all duration-200';
          return (
            <NavLink
              key={it.label}
              to={it.to || '#'}
              className={({ isActive }) =>
                clsx(
                  base,
                  isActive
                    ? 'bg-white/10 text-white shadow-[0_18px_45px_rgba(2,6,23,0.65)] ring-1 ring-white/15'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white',
                  it.muted && !collapsed ? 'opacity-60' : '',
                  collapsed ? 'justify-center px-0' : ''
                )
              }
              title={collapsed ? it.label : undefined}
            >
              <Icon className="h-5 w-5 shrink-0 text-slate-200" />
              {!collapsed && <span className="truncate">{it.label}</span>}
              {/* caret para submenu en el futuro */}
              {!collapsed && it.children && <ChevronRight className="ml-auto h-4 w-4 text-slate-500" />}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

export default function Sidebar() {
  const collapsed = useUI(s => s.sidebarCollapsed);
  const toggle = useUI(s => s.toggleSidebar);

  return (
    <div
      className={clsx(
        'flex h-full min-h-0 flex-col text-sm text-slate-100 backdrop-blur-xl',
        collapsed ? 'px-2 py-4' : 'px-4 py-6'
      )}
    >
      {/* Header del logo y boton toggle */}
      <div
        className={clsx(
          'flex h-16 items-center rounded-2xl border border-white/10 bg-white/5 px-3 text-xs font-semibold uppercase tracking-[0.25em] text-slate-300 shadow-inner shadow-black/40',
          collapsed ? 'justify-center gap-0' : 'justify-between gap-3'
        )}
      >
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-sky-500/40 via-indigo-500/50 to-fuchsia-600/60 text-base font-bold text-white">
            IQ
          </div>
          {!collapsed && <div className="text-base font-semibold tracking-normal">IBKR Quant</div>}
        </div>
        <button
          onClick={toggle}
          className={clsx(
            'rounded-full border border-white/10 bg-white/5 p-1 text-white/80 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
            collapsed ? 'rotate-180' : ''
          )}
          title={collapsed ? 'Expandir' : 'Contraer'}
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Contenido del sidebar */}
      <div className="mt-4 flex-1 overflow-hidden">
        <div className={clsx('h-full space-y-5 overflow-y-auto pr-1', collapsed ? 'pl-1' : 'pl-2')}>
          <Section title="Overview" items={overview} collapsed={collapsed} />
          <Section title="Management" items={management} collapsed={collapsed} />
        </div>
      </div>

      {/* Footer del sidebar */}
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-center text-[10px] uppercase tracking-[0.4em] text-slate-400/90">
        {!collapsed ? 'IBKR | v0.1.0' : 'v0.1'}
      </div>
    </div>
  );
}
