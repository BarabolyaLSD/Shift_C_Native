import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useShiftData } from "../../src/hooks/ShiftDataContext";

export default function StatsScreen() {
  const { data } = useShiftData();
  const values = Object.values(data.days);
  const hours = values.reduce((sum, day) => sum + (day.hours || 0), 0);
  const count = values.filter((day) => day.kind === "day" || day.kind === "night").length;
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.eyebrow}>АНАЛІТИКА</Text>
      <Text style={s.title}>Статистика</Text>
      <View style={s.card}><Text style={s.label}>Записані робочі зміни</Text><Text style={s.value}>{count}</Text></View>
      <View style={s.card}><Text style={s.label}>Записані години</Text><Text style={s.value}>{hours}</Text></View>
      <View style={s.note}><Text style={s.noteText}>Це базові підсумки нової native-версії. Детальний розподіл за категоріями, квартальні виплати, надбавки, премії та відрахування буде під'єднано після перенесення розрахункового ядра Shift_C.</Text></View>
    </ScrollView>
  );
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101827"},content:{padding:20,paddingTop:28,gap:14},eyebrow:{color:"#8FA6C4",fontSize:11,fontWeight:"800",letterSpacing:1.5},title:{color:"#F3F6FB",fontSize:28,fontWeight:"800",marginBottom:8},card:{backgroundColor:"#1A2940",borderRadius:18,padding:20,borderWidth:1,borderColor:"#2A3D57"},label:{color:"#AAB8CB"},value:{color:"#FFF",fontSize:32,fontWeight:"800",marginTop:8},note:{padding:16,backgroundColor:"#172337",borderRadius:14},noteText:{color:"#AAB8CB",lineHeight:20,fontSize:13}});
