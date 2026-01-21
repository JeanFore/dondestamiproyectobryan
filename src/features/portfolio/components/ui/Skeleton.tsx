export default function Skeleton({ height }: { height: string }) {
  return (
    <div className={`w-full animate-pulse rounded-3xl border border-border/40 bg-muted/40 ${height}`} />
  );
}