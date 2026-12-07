import {useMemo,useRef,useState} from "react";
import {ScrollView,StyleSheet,Text,View,Pressable,useColorScheme} from "react-native";
import {addMonths,format,subMonths} from "date-fns";
import {dateLocale,translate} from "../../src/i18n";
import {useShiftData} from "../../src/hooks/ShiftDataContext";
import {calculatePeriod} from "../../src/domain/pay/legacyCalculator";

type Period="month"|"quarter"|"year";
function translateLineName(name:string,t:(key:Parameters<typeof translate>[1])=>string){const labels:Partial<Record<string,Parameters<typeof translate>[1]>>={"Надгодини (основа)":"payOvertimeBase","Overtime (base)":"payOvertimeBase","Понаднормові":"payOvertime","Overtime":"payOvertime","Субота":"paySaturday","Saturday":"paySaturday","Неділя":"paySunday","Sunday":"paySunday","Свято":"payHoliday","Public holiday":"payHoliday","Нічні години":"payNight","Night hours":"payNight","Відпустка":"payVacation","Vacation":"payVacation","Лікарняне":"paySick","Sick leave":"paySick"};const key=labels[name];return key?t(key):name;}
export default function StatsScreen(){
 const{profile,data,viewMonth:month,setViewMonth:setMonth}=useShiftData();
 const scheme=useColorScheme();
 const light=data.settings.theme==="light"||(data.settings.theme==="system"&&scheme==="light");
 const t=(key:Parameters<typeof translate>[1])=>translate(data.settings.language,key);
 const locale=dateLocale(data.settings.language);
 const[period,setPeriod]=useState<Period>("month");
 const year=month.getFullYear();
 const firstMonth=period==="year"?0:period==="quarter"?Math.floor(month.getMonth()/3)*3:month.getMonth();
 const monthCount=period==="month"?1:period==="quarter"?3:12;
 const result=useMemo(()=>calculatePeriod(profile,year,firstMonth,monthCount),[profile,year,firstMonth,monthCount]);
 const money=(n:number,language:"uk"|"en"|"pl")=>n.toLocaleString(language==="en"?"en-GB":language==="pl"?"pl-PL":"uk-UA",{style:"currency",currency:"PLN"});
 const rangeLabel=period==="month"?format(month,"LLLL yyyy",{locale}):period==="quarter"?`Q${Math.floor(month.getMonth()/3)+1} · ${year}`:String(year);
 const move=(direction:number)=>setMonth(current=>period==="year"?new Date(current.getFullYear()+direction,current.getMonth(),1):addMonths(current,direction*(period==="quarter"?3:1)));
 const swipeStart=useRef<{x:number;y:number}|null>(null);
 const handleTouchStart=(event:any)=>{swipeStart.current={x:event.nativeEvent.pageX,y:event.nativeEvent.pageY};};
 const handleTouchEnd=(event:any)=>{const start=swipeStart.current;swipeStart.current=null;if(!start)return;const dx=event.nativeEvent.pageX-start.x,dy=event.nativeEvent.pageY-start.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.25)move(dx<0?1:-1);};
 return <ScrollView style={[s.page,light&&{backgroundColor:"#F3F6FA"}]} contentContainerStyle={s.content} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
  <Text style={s.eyebrow}>{t("payrollEyebrow")}</Text>
  <Text style={[s.title,light&&{color:"#182334"}]}>{t("payrollTitle")}</Text>
  <View style={[s.periodSwitch,light&&{backgroundColor:"#E5EBF3"}]}>
   {(["month","quarter","year"] as Period[]).map(value=><Pressable key={value} onPress={()=>setPeriod(value)} style={[s.periodButton,period===value&&s.periodActive,light&&period===value&&{backgroundColor:"#FFFFFF"}]}><Text style={[s.periodText,period===value&&s.periodTextActive,light&&{color:period===value?"#182334":"#526174"}]}>{t(value==="month"?"periodMonth":value==="quarter"?"periodQuarter":"periodYear")}</Text></Pressable>)}
  </View>
  <View style={s.month}>
   <Pressable onPress={()=>move(-1)}><Text style={s.arrow}>‹</Text></Pressable>
   <Text style={[s.monthText,light&&{color:"#182334"}]}>{rangeLabel}</Text>
   <Pressable onPress={()=>move(1)}><Text style={s.arrow}>›</Text></Pressable>
  </View>
  <View style={[s.hero,light&&{backgroundColor:"#DCEBFA"}]}>
   <Text style={s.label}>{t("netEstimate")}</Text>
   <Text style={[s.net,light&&{color:"#182334"}]}>{money(result.net,data.settings.language)}</Text>
   <Text style={s.sub}>{t("gross")} {money(result.gross,data.settings.language)} · {t("deductions")} {money(result.deductions,data.settings.language)}</Text>
   <Text style={s.sub}>{t("monthly")} {money(result.monthlyPay,data.settings.language)} · {t("quarterly")} {money(result.quarterlyPay,data.settings.language)}</Text>
  </View>
  <View style={s.row}>
   <View style={[s.card,light&&{backgroundColor:"#FFFFFF"}]}><Text style={s.label}>{t("workdays")}</Text><Text style={[s.value,light&&{color:"#182334"}]}>{result.daysWorked}</Text></View>
   <View style={[s.card,light&&{backgroundColor:"#FFFFFF"}]}><Text style={s.label}>{t("hours")}</Text><Text style={[s.value,light&&{color:"#182334"}]}>{result.workHours}</Text></View>
  </View>
  <View style={s.row}>
   <View style={[s.card,light&&{backgroundColor:"#FFFFFF"}]}><Text style={s.label}>{t("night")}</Text><Text style={[s.value,light&&{color:"#182334"}]}>{result.nightHours}</Text></View>
   <View style={[s.card,light&&{backgroundColor:"#FFFFFF"}]}><Text style={s.label}>{t("overtimeStat")}</Text><Text style={[s.value,light&&{color:"#182334"}]}>{result.overtimeHours}</Text></View>
  </View>
  <View style={s.row}>
   <View style={[s.card,light&&{backgroundColor:"#FFFFFF"}]}><Text style={s.label}>{t("vacation")}</Text><Text style={[s.value,light&&{color:"#182334"}]}>{result.vacationHours}</Text></View>
   <View style={[s.card,light&&{backgroundColor:"#FFFFFF"}]}><Text style={s.label}>{t("sick")}</Text><Text style={[s.value,light&&{color:"#182334"}]}>{result.sickHours}</Text></View>
  </View>
  <Text style={[s.section,light&&{color:"#182334"}]}>{t("components")}</Text>
  {result.lines.map((line,i)=><View key={i} style={[s.line,light&&{borderColor:"#D8DEE8"}]}>
   <View style={{flex:1}}><Text style={[s.lineName,light&&{color:"#334155"}]}>{translateLineName(line.name,t)}</Text><Text style={s.lineMeta}>{line.hours} {t("hours").toLowerCase()} · {line.days} {t("workdays").toLowerCase()} · {line.period==="q"?t("quarterly"):t("monthly")}</Text></View>
   <Text style={[s.amount,light&&{color:"#182334"}]}>{money(line.amount,data.settings.language)}</Text>
  </View>)}
  <View style={[s.note,light&&{backgroundColor:"#FFFFFF"}]}><Text style={s.noteText}>{t("calcNote")}</Text></View>
 </ScrollView>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#101827"},content:{padding:20,paddingTop:28,gap:12},
 eyebrow:{color:"#8FA6C4",fontSize:11,fontWeight:"800",letterSpacing:1.5},title:{color:"#F3F6FB",fontSize:26,fontWeight:"800"},
 periodSwitch:{flexDirection:"row",backgroundColor:"#1A2940",padding:4,borderRadius:13,gap:4},
 periodButton:{flex:1,paddingVertical:10,alignItems:"center",borderRadius:10},periodActive:{backgroundColor:"#36577D"},
 periodText:{color:"#AAB8CB",fontWeight:"700",fontSize:12},periodTextActive:{color:"#FFFFFF"},
 month:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",paddingVertical:4},
 monthText:{color:"#F3F6FB",fontSize:18,fontWeight:"700",textTransform:"capitalize"},arrow:{color:"#8FA6C4",fontSize:30,paddingHorizontal:12},
 hero:{backgroundColor:"#203653",borderRadius:18,padding:20},label:{color:"#AAB8CB",fontSize:12},
 net:{color:"#FFF",fontSize:30,fontWeight:"900",marginTop:6},sub:{color:"#B7C7DA",fontSize:11,marginTop:6},
 row:{flexDirection:"row",gap:10},card:{flex:1,backgroundColor:"#1A2940",borderRadius:16,padding:16},
 value:{color:"#FFF",fontSize:24,fontWeight:"800",marginTop:7},section:{color:"#F3F6FB",fontSize:17,fontWeight:"800",marginTop:8},
 line:{flexDirection:"row",alignItems:"center",paddingVertical:12,borderBottomWidth:1,borderColor:"#26364B"},
 lineName:{color:"#E8EEF7",fontWeight:"700"},lineMeta:{color:"#91A0B5",fontSize:11,marginTop:4},amount:{color:"#F3F6FB",fontWeight:"800"},
 note:{padding:14,backgroundColor:"#172337",borderRadius:14},noteText:{color:"#AAB8CB",lineHeight:19,fontSize:12}
});
