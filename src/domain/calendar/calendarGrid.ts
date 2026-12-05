/** Returns the leading empty cells for a Monday-first month grid. */
export function mondayFirstOffset(date: Date): number {
  return (date.getDay() + 6) % 7;
}
