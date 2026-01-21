import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

type SidebarCardProps = {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
};

export default function SidebarCard({
  title,
  subtitle,
  description,
  icon,
  action,
  children,
  onClick,
  disabled,
}: SidebarCardProps) {
  const isInteractive = Boolean(onClick) && !disabled;

  return (
    <div
      onClick={isInteractive ? onClick : undefined}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      className={`w-full rounded-3xl border border-border/60 bg-card/80 p-4 text-left shadow-sm transition-all ${
        isInteractive
          ? 'cursor-pointer hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50'
          : ''
      } ${disabled ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3">
        {icon && <div className="rounded-2xl bg-muted/60 p-2 text-muted-foreground">{icon}</div>}
        <div className="flex-1 space-y-1">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {title}
          </p>
          {subtitle && <p className="text-sm font-semibold text-foreground">{subtitle}</p>}
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
        {isInteractive && !action && <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </div>
      {children && <div className="mt-3 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
