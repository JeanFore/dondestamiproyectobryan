import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';

import ModalPortal from '@/features/portfolio/components/ui/ModalPortal';

export type ChoiceOption<TValue extends string> = {
  value: TValue;
  label: string;
  description?: string;
  hint?: string;
};

type ChoiceModalProps<TValue extends string> = {
  title: string;
  description?: string;
  open: boolean;
  onClose: () => void;
  onSelect: (value: TValue) => void;
  options: ChoiceOption<TValue>[];
  value: TValue;
  emptyState?: ReactNode;
};

export default function ChoiceModal<TValue extends string>({
  title,
  description,
  open,
  onClose,
  onSelect,
  options,
  value,
  emptyState,
}: ChoiceModalProps<TValue>) {
  if (!open) return null;

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4">
        <div className="w-full max-w-md rounded-3xl border border-border/70 bg-background p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-foreground">{title}</h3>
              {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 space-y-2">
            {options.length === 0 && (
              emptyState ?? (
                <div className="rounded-2xl border border-border/50 bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground">
                  No hay opciones disponibles.
                </div>
              )
            )}
            {options.map(option => {
              const isActive = option.value === value;
              return (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => onSelect(option.value)}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                    isActive
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border/60 hover:border-primary/40'
                  }`}
                >
                  <span className="flex-1">
                    <p className="font-semibold">{option.label}</p>
                    {option.description && (
                      <span className="text-xs text-muted-foreground">{option.description}</span>
                    )}
                    {option.hint && (
                      <span className="ml-2 text-[0.65rem] uppercase tracking-wide text-muted-foreground">
                        {option.hint}
                      </span>
                    )}
                  </span>
                  {isActive && <Check className="h-4 w-4 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
