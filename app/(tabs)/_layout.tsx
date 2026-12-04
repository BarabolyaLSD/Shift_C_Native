import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#69A7FF",
        tabBarInactiveTintColor: "#8995A8",
        tabBarStyle: { backgroundColor: "#111B2B", borderTopColor: "#26354A" },
        sceneStyle: { backgroundColor: "#101827" }
      }}
    >
      <Tabs.Screen name="index" options={{
        title: "Календар",
        tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} />
      }} />
      <Tabs.Screen name="stats" options={{
        title: "Статистика",
        tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" size={size} color={color} />
      }} />
      <Tabs.Screen name="settings" options={{
        title: "Налаштування",
        tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />
      }} />
      <Tabs.Screen name="more" options={{
        title: "Дані",
        tabBarIcon: ({ color, size }) => <Ionicons name="folder-open-outline" size={size} color={color} />
      }} />
    </Tabs>
  );
}
