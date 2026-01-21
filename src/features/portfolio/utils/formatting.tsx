export function formatCurrency(value: number, currency = 'USD'): string {
  if (!Number.isFinite(value)) return '-';
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  if (!Number.isFinite(value)) return '-';
  return new Intl.NumberFormat('es-AR', { maximumFractionDigits }).format(value);
}

export function formatPercent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '-';
  return `${value > 0 ? '+' : ''}${formatNumber(value * 100, 2)}%`;
}

export function formatDate(value: string | null): string {
  if (!value) return '-';
  
  // Opción A: Asegurar que se interprete como UTC y mostrarla como UTC
  // Esto evitará el desfase por zona horaria local
  const date = new Date(value);
  return new Intl.DateTimeFormat('es-AR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC', // <--- CLAVE: Forzar zona horaria UTC
  }).format(date);
}