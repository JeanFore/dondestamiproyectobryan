import { Outlet } from 'react-router-dom';

import { useUI } from '@/core/store/ui.slice';
import Sidebar from './sections/Sidebar';
import Topbar from './sections/Topbar';

export default function MainLayout() {
  const collapsed = useUI(s => s.sidebarCollapsed);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-foreground">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-violet-500/20 blur-[120px]" />
        <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-sky-500/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-indigo-500/20 blur-[120px]" />
      </div>
      <div
        className={[
          'relative grid h-full',
          collapsed ? 'grid-cols-[4.75rem_1fr] grid-rows-[3.5rem_1fr]' : 'grid-cols-[18rem_1fr] grid-rows-[3.5rem_1fr]',
        ].join(' ')}
      >
        <aside className="row-span-2 border-r border-white/10 bg-slate-950/75 backdrop-blur-xl">
          <Sidebar />
        </aside>

        <header className="col-span-1 border-b border-white/5 bg-slate-900/70 backdrop-blur-md supports-[backdrop-filter]:bg-slate-900/70">
          <Topbar />
        </header>

        <main className="col-span-1 min-h-0 overflow-hidden bg-transparent">
          <div className="h-full overflow-auto bg-gradient-to-b from-slate-950/40 to-slate-950/80 px-4 pb-10 pt-6 md:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
