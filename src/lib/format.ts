// Numbers as the site writes them: es-AR, always grouped ("1.545"), decimal comma ("801,6").
const formatters = new Map<number, Intl.NumberFormat>();

export function numero(value: number, decimals = 0): string {
  let formatter = formatters.get(decimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat('es-AR', {
      useGrouping: 'always',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    formatters.set(decimals, formatter);
  }
  return formatter.format(value);
}

/** "2026-11-10" as "10/11/2026", without going through a Date (no time zone involved). */
export function fechaCorta(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${Number(day)}/${Number(month)}/${year}`;
}
