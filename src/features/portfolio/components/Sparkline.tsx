export default function Sparkline({ data }: { data: number[] }) {
  const width = 160;
  const height = 60;
  const safeData = data.length > 0 ? data : [0];
  const min = Math.min(...safeData);
  const max = Math.max(...safeData);
  const range = max - min || 1;
  const points = safeData
    .map((value, index) => {
      const x =
        safeData.length === 1
          ? width / 2
          : (index / (safeData.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="overflow-visible"
    >
      <polyline
        fill="none"
        stroke="url(#spark-gradient)"
        strokeWidth={3}
        strokeLinecap="round"
        points={points}
      />
      <defs>
        <linearGradient id="spark-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
    </svg>
  );
}