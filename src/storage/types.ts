export type ShiftKind = "day" | "night" | "off" | "vacation" | "sick";

export type ShiftDay = {
  kind: ShiftKind;
  hours: number;
  note?: string;
};

export type ShiftCalendarData = {
  days: Record<string, ShiftDay>;
  updatedAt: string;
};

export const EMPTY_DATA: ShiftCalendarData = {
  days: {},
  updatedAt: new Date(0).toISOString()
};
