import { type ReactNode } from 'react';
import { motion } from 'framer-motion'; // Opcional: para una animación suave del fondo

type Option = {
  value: string;
  label: string;
  icon?: ReactNode;
};

type AssetTypeSwitchProps = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

export default function AssetTypeSwitch({ options, value, onChange }: AssetTypeSwitchProps) {
  return (
    <div className="flex p-1 bg-gray-900/50 rounded-xl border border-white/10">
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`relative flex-1 flex items-center justify-center gap-2 py-2 px-4 text-sm font-medium transition-colors rounded-lg ${
              isActive ? 'text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="activeTabBackground"
                className="absolute inset-0 bg-white/10 rounded-lg"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {option.icon}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}