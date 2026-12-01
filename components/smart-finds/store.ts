/** "Amazon MX" → "Amazon", "AIRALO" → "Airalo": the store name for the product link ("Ver en Amazon ↗"). */
export function storeName(where: string): string {
  const first = where.trim().split(/\s+/)[0] ?? ''
  return first ? first.charAt(0).toLocaleUpperCase('es') + first.slice(1).toLocaleLowerCase('es') : ''
}
