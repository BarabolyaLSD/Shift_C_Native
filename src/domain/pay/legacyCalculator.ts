/**
 * Migration boundary for the Shift_C pay engine.
 *
 * The current production calculation rules remain in ../legacy-web/js/app.js.
 * Port each tested calculation into this pure TypeScript module before
 * switching the native UI to it. Do not silently replace pay rules with
 * approximate formulas.
 */
export type PayCategory = {
  id: string;
  hours: number;
  amount: number;
};

export type MonthlyPayInput = {
  categories: PayCategory[];
  bonus: number;
  allowances: number[];
  deductions: number;
};

export function sumMonthlyPay(input: MonthlyPayInput): number {
  const categoryTotal = input.categories.reduce((sum, item) => sum + item.amount, 0);
  const allowanceTotal = input.allowances.reduce((sum, amount) => sum + amount, 0);
  return categoryTotal + input.bonus + allowanceTotal - input.deductions;
}
