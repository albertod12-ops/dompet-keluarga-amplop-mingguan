// Formatting helpers: rupiah, percentages, escaping. Shared by all pages.

export function rp(n) {
  const v = Math.round(Number(n) || 0);
  return 'Rp ' + v.toLocaleString('id-ID');
}

export function rpShort(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1000000) return 'Rp ' + (v / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (Math.abs(v) >= 1000) return 'Rp ' + Math.round(v / 1000) + ' rb';
  return rp(v);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
