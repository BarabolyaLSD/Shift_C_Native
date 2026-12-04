import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ShiftCalendarData, ShiftDay, EMPTY_DATA } from "../storage/types";

const STORAGE_KEY = "shift-c:native:v1";
type ShiftContextValue = {
  data: ShiftCalendarData;
  ready: boolean;
  setDay: (dateKey: string, value: ShiftDay | null) => void;
};

const ShiftContext = createContext<ShiftContextValue | null>(null);

export function ShiftDataProvider({ children }: React.PropsWithChildren) {
  const [data, setData] = useState<ShiftCalendarData>(EMPTY_DATA);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setData(JSON.parse(raw) as ShiftCalendarData);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => undefined);
  }, [data, ready]);

  const value = useMemo<ShiftContextValue>(() => ({
    data,
    ready,
    setDay: (dateKey, value) => setData((current) => {
      const days = { ...current.days };
      if (value) days[dateKey] = value;
      else delete days[dateKey];
      return { days, updatedAt: new Date().toISOString() };
    })
  }), [data, ready]);

  return <ShiftContext.Provider value={value}>{children}</ShiftContext.Provider>;
}

export function useShiftData() {
  const value = useContext(ShiftContext);
  if (!value) throw new Error("useShiftData must be used inside ShiftDataProvider");
  return value;
}
