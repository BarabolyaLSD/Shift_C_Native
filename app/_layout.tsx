import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ShiftDataProvider } from "../src/hooks/ShiftDataContext";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ShiftDataProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
      </ShiftDataProvider>
    </SafeAreaProvider>
  );
}
