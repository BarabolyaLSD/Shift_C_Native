import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { addMonths, eachDayOfInterval, endOfMonth, format, isSameMonth, startOfMonth, subMonths } from "date-fns";
import { uk } from "date-fns/locale";
import { useShiftData } from "../../src/hooks/ShiftDataContext";
import { toDateKey } from "../../src/domain/calendar/dateKey";
import { ShiftKind } from "../../src/storage/types";

const COLORS: Record<ShiftKind, string> = {
  day: "#E5A93D", night: "#6579D8", off: "#334155", vacation: "#279B75", sick: "#B45B68"
};

export default function CalendarScreen() {
  const [month, setMonth] = useState(new Date());
  const { data, setDay, ready } = useShiftData();
  const days = useMemo(() => eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) }), [month]);
  const firstOffset = (startOfMonth(month).getDay() + 6) % 7;

  const chooseShift = (date: Date) => {
    const key = toDateKey(date);
    const current = data.days[key]?.kind;
    const kinds: ShiftKind[] = ["day", "night", "off", "vacation", "sick"];
    const next = kinds[(Math.max(0, kinds.indexOf(current ?? "sick")) + 1) % kinds.length];
    const hours = next === "day" || next === "night" ? 8 : 0;
    setDay(key, { kind: next, hours });
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.eyebrow}>SHIFT_C · КАЛЕНДАР ЗМІН</Text>
      <View style={s.monthRow}>
        <Pressable onPress={() => setMonth(subMonths(month, 1))} style={s.arrow}><Text style={s.arrowText}>‹</Text></Pressable>
        <Text style={s.month}>{format(month, "LLLL yyyy", { locale: uk })}</Text>
        <Pressable onPress={() => setMonth(addMonths(month, 1))} style={s.arrow}><Text style={s.arrowText}>›</Text></Pressable>
      </View>
      <Text style={s.hint}>{ready ? "Торкнися дня, щоб циклічно змінити тип зміни" : "Завантаження даних…"}</Text>
      <View style={s.week}>
        {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map((d) => <Text key={d} style={s.weekDay}>{d}</Text>)}
      </View>
      <View style={s.grid}>
        {Array.from({ length: firstOffset }).map((_, i) => <View key={`blank-${i}`} style={s.cellEmpty} />)}
        {days.map((date) => {
          const key = toDateKey(date);
          const shift = data.days[key];
          return (
            <Pressable key={key} onPress={() => chooseShift(date)} style={[s.cell, shift ? { borderColor: COLORS[shift.kind], backgroundColor: `${COLORS[shift.kind]}22` } : null]}>
              <Text style={s.dayNumber}>{format(date, "d")}</Text>
              {shift ? <View style={[s.dot, { backgroundColor: COLORS[shift.kind] }]} /> : null}
              {shift ? <Text style={s.shiftLabel}>{({day:"День",night:"Ніч",off:"Вихідний",vacation:"Відпустка",sick:"Лікарняний"} as const)[shift.kind]}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={s.legend}>
        {Object.entries(COLORS).map(([kind, color]) => <View key={kind} style={s.legendItem}><View style={[s.legendDot, { backgroundColor: color }]} /><Text style={s.legendText}>{kind}</Text></View>)}
      </View>
      <View style={s.notice}>
        <Text style={s.noticeTitle}>Початкова native-версія</Text>
        <Text style={s.noticeText}>Календар і локальне збереження вже закладені. Інші можливості Shift_C переносяться поетапно; стара повна вебверсія збережена в legacy-web/.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#101827"},content:{padding:18,paddingTop:24,paddingBottom:36},
  eyebrow:{color:"#8FA6C4",fontSize:11,fontWeight:"800",letterSpacing:1.5},
  monthRow:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginTop:18,marginBottom:8},
  month:{color:"#F3F6FB",fontSize:22,fontWeight:"800",textTransform:"capitalize"},
  arrow:{width:42,height:42,borderRadius:14,backgroundColor:"#1C2A3E",alignItems:"center",justifyContent:"center"},
  arrowText:{color:"#FFF",fontSize:28,marginTop:-4},
  hint:{color:"#91A0B5",fontSize:12,marginBottom:18},
  week:{flexDirection:"row",marginBottom:8},weekDay:{width:"14.2857%",textAlign:"center",color:"#8293AA",fontWeight:"700"},
  grid:{flexDirection:"row",flexWrap:"wrap",gap:5},
  cell:{width:"13.4%",minHeight:70,borderRadius:12,borderWidth:1,borderColor:"#26364B",backgroundColor:"#172337",padding:6,alignItems:"center"},
  cellEmpty:{width:"13.4%",minHeight:70},
  dayNumber:{color:"#F2F5FA",fontWeight:"700"},
  dot:{width:7,height:7,borderRadius:4,marginTop:5},
  shiftLabel:{fontSize:9,color:"#DCE5F2",marginTop:4},
  legend:{flexDirection:"row",flexWrap:"wrap",gap:12,marginTop:20},
  legendItem:{flexDirection:"row",alignItems:"center",gap:5},legendDot:{width:8,height:8,borderRadius:5},legendText:{color:"#A7B4C7",fontSize:11},
  notice:{backgroundColor:"#172337",borderRadius:16,padding:15,marginTop:24,borderWidth:1,borderColor:"#293B54"},
  noticeTitle:{color:"#EAF1FA",fontWeight:"800",marginBottom:6},noticeText:{color:"#AAB8CB",lineHeight:19,fontSize:12}
});
