export function parseExpiration(expiresAt: string | null | undefined): number | null {
  if (!expiresAt) return null;
  const normalized = expiresAt.replace(/(\.\d{3})\d+/, '$1');
  const ts = Date.parse(normalized);
  if (Number.isNaN(ts)) return null;
  return ts;
}

export function isExpirationValid(expiresAt: string | null | undefined): boolean {
  const ts = parseExpiration(expiresAt);
  if (ts === null) return false;
  return ts > Date.now();
}
