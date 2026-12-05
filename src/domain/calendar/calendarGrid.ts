/** Builds a Monday-first month grid. Null cells are visual blanks; each day appears once. */
export function buildMondayFirstMonthGrid(year: number, month: number): Array<number | null> {
  const firstDay = new Date(year, month, 1).getDay();
  const leading = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
