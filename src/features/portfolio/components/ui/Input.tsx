import type { ChangeEvent } from 'react';

type InputProps = {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  step?: string;
};

export default function Input({ label, value, onChange, placeholder, type = 'text', step }: InputProps) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {label}
      <input
        type={type}
        value={value}
        onChange={onChange}
        step={step}
        placeholder={placeholder}
        className="h-12 rounded-2xl border border-border/70 bg-background px-4 text-sm"
      />
    </label>
  );
}