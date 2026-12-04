import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function SettingsScreen() {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.eyebrow}>ПЕРСОНАЛІЗАЦІЯ</Text>
      <Text style={s.title}>Налаштування</Text>
      {[
        ["Профілі", "Перенесення кількох незалежних профілів Shift_C заплановано."],
        ["Мова", "Українська · English · Polski — інтеграція локалізації в процесі."],
        ["Розрахунок зарплати", "Ставки, категорії, нічні години, премії та надбавки."],
        ["Резервні копії", "Імпорт та експорт JSON, збереження й відновлення."],
        ["Оформлення", "Теми, акцентні кольори та стилі інтерфейсу."]
      ].map(([title, detail]) => <View key={title} style={s.card}><Text style={s.cardTitle}>{title}</Text><Text style={s.detail}>{detail}</Text></View>)}
    </ScrollView>
  );
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101827"},content:{padding:20,paddingTop:28,gap:12},eyebrow:{color:"#8FA6C4",fontSize:11,fontWeight:"800",letterSpacing:1.5},title:{color:"#F3F6FB",fontSize:28,fontWeight:"800",marginBottom:8},card:{backgroundColor:"#1A2940",borderRadius:16,padding:16,borderWidth:1,borderColor:"#2A3D57"},cardTitle:{color:"#F3F6FB",fontWeight:"800",fontSize:16},detail:{color:"#AAB8CB",fontSize:12,lineHeight:18,marginTop:6}});
