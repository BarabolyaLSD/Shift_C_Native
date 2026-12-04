import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ShiftDataProvider } from "../src/hooks/ShiftDataContext";

export default function RootLayout() {
  return (
    <ShiftDataProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </ShiftDataProvider>
  );
}
