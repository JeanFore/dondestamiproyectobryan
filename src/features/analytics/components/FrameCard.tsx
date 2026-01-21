import type { ReactNode } from 'react';

type FrameCardProps = {
  children: ReactNode;
  className?: string;
};

export default function FrameCard({ children, className = '' }: FrameCardProps) {
  return (
    <div
      className={[
        'rounded-3xl border border-white/10 bg-gray-900/70 text-card-foreground shadow-2xl backdrop-blur-xl p-4',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}
