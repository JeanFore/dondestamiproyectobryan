import type { MouseEvent, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

type IconButtonProps = {
  children: ReactNode;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  loading?: boolean;
  label: string;
};

export default function IconButton({ children, onClick, loading, label }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-border/50 p-2 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      aria-label={label}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
    </button>
  );
}
