import { Tabs } from "expo-router";
import {useColorScheme} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {useShiftData} from "../../src/hooks/ShiftDataContext";
import {translate} from "../../src/i18n";
export default function TabLayout() {
 const{data}=useShiftData(),t=(key:Parameters<typeof translate>[1])=>translate(data.settings.language,key);
 const scheme=useColorScheme();const light=data.settings.theme==="light"||(data.settings.theme==="system"&&scheme==="light");
 return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:data.settings.accent||"#69A7FF",tabBarInactiveTintColor:light?"#667085":"#8995A8",tabBarStyle:{backgroundColor:light?"#FFFFFF":"#111B2B",borderTopColor:light?"#D8DEE8":"#26354A"},sceneStyle:{backgroundColor:light?"#F3F6FA":"#101827"}}}>
 <Tabs.Screen name="index" options={{title:t("calendar"),tabBarIcon:({color,size})=><Ionicons name="calendar-outline" size={size} color={color}/>}}/>
 <Tabs.Screen name="stats" options={{title:t("stats"),tabBarIcon:({color,size})=><Ionicons name="stats-chart-outline" size={size} color={color}/>}}/>
 <Tabs.Screen name="settings" options={{title:t("settings"),tabBarIcon:({color,size})=><Ionicons name="settings-outline" size={size} color={color}/>}}/>
 <Tabs.Screen name="more" options={{title:t("data"),tabBarIcon:({color,size})=><Ionicons name="folder-open-outline" size={size} color={color}/>}}/>
 </Tabs>;
}