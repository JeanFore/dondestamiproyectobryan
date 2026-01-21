export default function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-3xl border border-border/60 bg-muted/40 px-5 py-10 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}