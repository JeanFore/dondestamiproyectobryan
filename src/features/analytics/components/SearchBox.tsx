import { forwardRef } from 'react';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const SearchBox = forwardRef<HTMLInputElement, Props>(({ value, onChange }, ref) => {
  return (
    <div className="group relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path
            d="M21 21l-4.35-4.35M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
          />
        </svg>
      </div>
      <input
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Busca por simbolo, nombre o exchange.  (Ctrl/Cmd + K)"
        className="w-full h-11 pl-10 pr-3 rounded-xl border bg-background/70 outline-none ring-0 focus:ring-2 focus:ring-ring transition"
      />
    </div>
  );
});

SearchBox.displayName = 'SearchBox';

export default SearchBox;
