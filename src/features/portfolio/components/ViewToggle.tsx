import { LayoutGrid, List } from 'lucide-react';

type ViewType = 'grid' | 'list';

type ViewToggleProps = {
  view: ViewType;
  onChange: (view: ViewType) => void;
};

export default function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-gray-900/50 p-1">
      <button
        onClick={() => onChange('grid')}
        className={`rounded-md p-1.5 transition-colors ${
          view === 'grid'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
        }`}
        aria-label="Vista de tarjetas"
      >
        <LayoutGrid className="h-4 w-4" />
      </button>
      <button
        onClick={() => onChange('list')}
        className={`rounded-md p-1.5 transition-colors ${
          view === 'list'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
        }`}
        aria-label="Vista de tabla"
      >
        <List className="h-4 w-4" />
      </button>
    </div>
  );
}