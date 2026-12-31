import {useState,useEffect,useRef,useMemo} from 'react';
import {View,Text,TextInput,Pressable,Image,Platform,StyleSheet,Linking} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {DIETS,FOOD_COUNT,searchFoods,parseLabel,validSteps,validWeight} from './nutrition-tools';
import {MORE_DIET_DAYS} from './nutrition-diet-ideas';
import {choosePhoto,barcodeFromFile,labelFromFile} from './nutrition-capture';
const colors={ink:'#f4f6ee',muted:'#a2a894',lime:'#c8f52c',line:'#2a2e22',bg:'#0a0b09',card:'#14160f',warn:'#ffc533'};
const s=StyleSheet.create({card:{backgroundColor:colors.card,borderColor:colors.line,borderWidth:1,borderRadius:14,padding:14,marginBottom:12},title:{color:colors.ink,fontSize:20,fontWeight:'700',marginBottom:5},sub:{color:colors.ink,fontSize:16,fontWeight:'600',marginTop:11,marginBottom:4},small:{color:colors.muted,fontSize:13,lineHeight:19,marginBottom:7},text:{color:colors.ink,fontSize:15,lineHeight:21},input:{color:colors.ink,backgroundColor:colors.bg,borderColor:colors.line,borderWidth:1,padding:11,borderRadius:8,marginVertical:6,minHeight:44},button:{borderColor:colors.line,borderWidth:1,borderRadius:9,padding:11,marginBottom:6},buttonText:{color:colors.lime,fontSize:14,fontWeight:'600'},row:{flexDirection:'row',flexWrap:'wrap',gap:8},bar:{height:9,backgroundColor:colors.line,borderRadius:4,overflow:'hidden',marginVertical:3},thumbnail:{width:'100%',height:190,borderRadius:8,marginVertical:8},alert:{color:colors.warn,fontSize:13,lineHeight:19,marginBottom:8}});
const Action=({label,onPress,id,disabled=false})=><Pressable disabled={disabled} testID={id} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[s.button,disabled&&{opacity:.45}]}><Text style={s.buttonText}>{label}</Text></Pressable>;
const getJson=async (key,fallback)=>{const raw=await AsyncStorage.getItem(key);return raw?JSON.parse(raw):fallback;};
const cap=(v,n)=>String(v||'').trim().slice(0,n);
// Captures never auto-save or upload. Selecting a match only prefills the existing diary form.
export function FoodCapture({lang,scope,onFill,onBarcode,preview,ready}){
 const en=lang==='en',tr=(de,english)=>en?english:de;
 const [query,setQuery]=useState(''),[open,setOpen]=useState(false),[photo,setPhoto]=useState(''),[label,setLabel]=useState(''),[message,setMessage]=useState(''),[scanning,setScanning]=useState(false),[voiceBusy,setVoiceBusy]=useState(false),[templates,setTemplates]=useState([]),[templatesReady,setTemplatesReady]=useState(false);
 const key='pa-custom-meals-v1:'+scope, live=useRef(true),photoRef=useRef(''),speech=useRef(null),capture=useRef(0);
 useEffect(()=>{live.current=true;return()=>{live.current=false;capture.current++;if(photoRef.current)URL.revokeObjectURL(photoRef.current);speech.current?.abort?.();}},[]);
 useEffect(()=>{let on=true;setTemplatesReady(false);setTemplates([]);getJson(key,[]).then(rows=>{if(on){setTemplates(Array.isArray(rows)?rows.filter(r=>r&&typeof r.name==='string'&&['kcal','p','c','f'].every(k=>Number.isFinite(r[k])&&r[k]>=0)).slice(0,40):[]);setTemplatesReady(true);}}).catch(()=>{if(on)setMessage(tr('Eigene Mahlzeiten konnten nicht geladen werden.','Custom meals could not be loaded.'));});return()=>{on=false};},[key]);
 const results=useMemo(()=>searchFoods(query,lang),[query,lang]);
 const clearPhoto=()=>{if(photoRef.current)URL.revokeObjectURL(photoRef.current);photoRef.current='';setPhoto('');};
 const capturePhoto=async(mode,camera=false)=>{
   setMessage('');const id=++capture.current;
   try{
     const selected=await choosePhoto(camera);if(!selected||!live.current||id!==capture.current)return;
     if(!selected.type.startsWith('image/')||selected.size>20*1024*1024){setMessage(tr('Bitte ein Bild bis 20 MB wählen.','Choose an image up to 20 MB.'));return;}
     clearPhoto();const url=URL.createObjectURL(selected);photoRef.current=url;setPhoto(url);
     if(mode==='barcode'){
       setScanning(true);const code=await barcodeFromFile(selected);if(!live.current||id!==capture.current)return;
       if(!code)throw new Error('unreadable');onBarcode(code);setMessage(tr('Barcode erkannt. Prüfe die Nummer und tippe auf Suchen.','Barcode detected. Check the number and tap Search.'));
     }else if(mode==='label'){
       setScanning(true);setMessage(tr('Nährwertetikett wird auf deinem Gerät gelesen…','Reading the nutrition label on your device…'));
       const raw=await labelFromFile(selected);
       if(live.current&&id===capture.current){setLabel(cap(raw,3000));setMessage(raw.trim()?tr('Erkannten Text prüfen und gegebenenfalls korrigieren.','Review and correct the recognised text if needed.'):tr('Kein lesbarer Text erkannt. Bitte ein scharfes Foto verwenden oder Werte manuell eintragen.','No readable text found. Use a sharp photo or enter values manually.'));}
     }else setMessage(tr('Foto dient als lokale Gedächtnisstütze. Wähle die Zutaten und Mengen selbst; es wird keine KI-Analyse vorgetäuscht.','The photo is a local visual reference. Select the ingredients and amounts yourself; it is not an AI analysis.'));
   }catch{if(live.current&&id===capture.current)setMessage(mode==='barcode'?tr('Barcode nicht erkannt. Fotografiere ihn gerade und scharf oder gib die Ziffern ein.','Barcode not detected. Photograph it clearly and straight or enter the digits.'):tr('Bild oder Texterkennung nicht verfügbar; du kannst Werte manuell eingeben.','Image or text recognition unavailable; you can enter values manually.'));}
   finally{if(live.current&&id===capture.current)setScanning(false);}
 };
 const dictate=async()=>{
  setMessage('');const Speech=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  if(Platform.OS!=='web'||!Speech||typeof Speech.available!=='function'||!('processLocally' in Speech.prototype)){setMessage(tr('Nutze das Mikrofon deiner Bildschirmtastatur im Suchfeld. Die App startet keine Cloud-Spracherkennung.','Use the microphone on your on-screen keyboard in the search field. The app does not start cloud speech recognition.'));return;}
  try{const language=en?'en-US':'de-DE';if(await Speech.available({langs:[language],processLocally:true})!=='available'){setMessage(tr('Lokales Sprachpaket nicht verfügbar. Nutze alternativ die Tastatur-Diktierfunktion.','Local speech language pack unavailable. You can use keyboard dictation instead.'));return;}if(!live.current)return;
    const r=new Speech();r.lang=language;r.processLocally=true;r.interimResults=false;r.onresult=e=>{if(live.current)setQuery(cap(e.results[0][0].transcript,100));};r.onerror=()=>{if(live.current)setMessage(tr('Lokale Spracheingabe nicht möglich.','Local speech input unavailable.'));};r.onend=()=>{if(live.current)setVoiceBusy(false);speech.current=null;};speech.current=r;setVoiceBusy(true);r.start();
  }catch{if(live.current){setVoiceBusy(false);setMessage(tr('Spracheingabe nicht möglich.','Speech input unavailable.'));}}
 };
 const changeTemplates=async rows=>{try{await AsyncStorage.setItem(key,JSON.stringify(rows));if(live.current)setTemplates(rows);}catch{if(live.current)setMessage(tr('Eigene Mahlzeit konnte nicht gespeichert werden.','Custom meal could not be saved.'));}};
 return <View style={{marginVertical:8}}>
  <Action id="pa-capture-open" label={open?tr('Such- und Erfassungshilfen schliessen','Close search and capture tools'):tr('Lebensmitteldatenbank, Foto, Scanner & eigene Mahlzeiten','Food database, photo, scanner & custom meals')} onPress={()=>{setOpen(!open);if(open){capture.current++;setScanning(false);clearPhoto();setLabel('');speech.current?.abort?.();}}}/>
  {open&&<>
   <Text style={s.sub}>{tr('Lebensmittel suchen','Search food')} · {FOOD_COUNT}</Text>
   <Text style={s.small}>{tr('Suche Lebensmittel oder Menge, z. B. „150 g Banane“. Prüfe Roh- und Kochzustand und passe die Portion vor dem Speichern an.','Search for food or amount, e.g. “150 g banana”. Check raw/cooked state and adjust the amount before saving.')}</Text>
   <TextInput testID="pa-food-search" accessibilityLabel={tr('Lebensmittel suchen','Search food')} value={query} onChangeText={setQuery} maxLength={100} placeholder={tr('z. B. 150 g Banane','e.g. 150 g banana')} placeholderTextColor={colors.muted} style={s.input}/>
   <Action id="pa-voice-entry" label={voiceBusy?tr('Hört zu…','Listening…'):tr('Spracheingabe (lokal, wenn verfügbar)','Voice input (on-device when available)')} onPress={dictate} disabled={voiceBusy}/>
   {results.map(r=><Action key={r.id} id={'pa-food-'+r.id} label={`${r.name} · ${r.grams} g · ${Math.round(r.kcal*r.grams/100)} kcal`} disabled={!ready} onPress={()=>{onFill({name:r.name,mode:'100',portion:String(r.grams),kcal:String(r.kcal),p:String(r.p),c:String(r.c),f:String(r.f)});setMessage(tr('Werte übernommen; kontrolliere die Portion vor dem Hinzufügen.','Values filled in; check the amount before adding.'));}}/>)}
   {query.trim().length>=2&&!results.length&&<Text style={s.small}>{tr('Keine passenden Lebensmittel. Suche kürzer oder gib eigene Werte ein.','No matching food. Try a shorter search or enter your own values.')}</Text>}
   <Pressable accessibilityRole="link" onPress={()=>Linking.openURL('https://www.naehrwertdaten.ch/de/').catch(()=>{})}><Text style={s.buttonText}>BLV / FSVO · Swiss Food Composition Database V7.1 (01.07.2026)</Text></Pressable>
   {Platform.OS==='web'&&<><Text style={s.sub}>{tr('Foto und Verpackung','Photo and packaging')}</Text>
    <View style={s.row}><Action id="pa-meal-photo" label={tr('Mahlzeitfoto wählen','Choose meal photo')} disabled={scanning} onPress={()=>capturePhoto('meal')}/><Action id="pa-meal-camera" label={tr('Mahlzeit fotografieren','Photograph meal')} disabled={scanning} onPress={()=>capturePhoto('meal',true)}/><Action id="pa-scan-barcode" label={tr('Barcode fotografieren / wählen','Photograph / choose barcode')} disabled={scanning} onPress={()=>capturePhoto('barcode')}/><Action id="pa-label-photo" label={tr('Nährwertetikett wählen','Choose nutrition label')} disabled={scanning} onPress={()=>capturePhoto('label')}/></View>
    {photo!==''&&<><Image source={{uri:photo}} style={s.thumbnail} resizeMode="contain" accessibilityLabel={tr('Lokales Foto','Local photo')}/><Action label={tr('Foto entfernen','Remove photo')} onPress={()=>{capture.current++;setScanning(false);clearPhoto();}}/></>}
    <Text style={s.small}>{tr('Bilder bleiben nur im Gerätespeicher bis zum Schliessen dieses Bereichs. Keine Gesichtserkennung, keine Foto-Uploads, keine automatische Portionsschätzung.','Images stay temporarily in device memory until this section closes. No face recognition, photo uploads or automatic portion estimates.')}</Text>
   </>}
   <Text style={s.sub}>{tr('Nährwerttext übernehmen','Copy nutrition text')}</Text>
   <Text style={s.small}>{tr('Je 100 g/ml einfügen, jeweils eigene Zeile: kcal, Fett, Kohlenhydrate, Eiweiss. Bei mehreren Spalten bitte manuell eingeben.','Paste values per 100 g/ml, one labelled line each: kcal, fat, carbohydrates, protein. Enter manually when multiple columns are present.')}</Text>
   <TextInput testID="pa-label-text" accessibilityLabel={tr('Nährwerttext','Nutrition label text')} multiline value={label} onChangeText={setLabel} maxLength={3000} placeholder={tr('pro 100 g\nEnergie 200 kcal\nFett 5 g\nKohlenhydrate 20 g\nEiweiss 10 g','per 100 g\nEnergy 200 kcal\nFat 5 g\nCarbohydrates 20 g\nProtein 10 g')} placeholderTextColor={colors.muted} style={[s.input,{height:115,textAlignVertical:'top'}]}/>
   <Action id="pa-label-fill" label={tr('Nährwerte ins Formular übernehmen','Fill in label values')} disabled={!ready} onPress={()=>{const vals=parseLabel(label);if(!vals){setMessage(tr('Text nicht eindeutig. Bitte Werte manuell überprüfen und eintragen.','Text is ambiguous. Please check and enter the values manually.'));return;}onFill({mode:'100',portion:'100',...Object.fromEntries(Object.entries(vals).map(([k,v])=>[k,String(v)]))});setMessage(tr('Werte übernommen. Produktnamen ergänzen und Verpackung prüfen.','Values filled in. Add the product name and check the package.'));}}/>
   <Text style={s.sub}>{tr('Eigene Mahlzeiten','Custom meals')}</Text>
   <Text style={s.small}>{tr('Speichert die aktuell berechnete Portion als Vorlage nur auf diesem Gerät.','Save the currently calculated serving as a template on this device only.')}</Text>
   <Action id="pa-template-save" disabled={!ready||!preview||!templatesReady} label={tr('Aktuelle Portion als Vorlage merken','Save current serving as a template')} onPress={()=>{if(templates.length>=40){setMessage(tr('Maximal 40 Vorlagen. Lösche zuerst eine alte.','Maximum 40 templates. Remove an old one first.'));return;}changeTemplates([{...preview,id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)},...templates]);}}/>
   {templates.map(r=><View key={r.id} style={s.row}><View style={{flex:1}}><Action id={'pa-template-'+r.id} disabled={!ready} label={`${r.name} · ${r.kcal} kcal`} onPress={()=>onFill({name:r.name,mode:'portion',portion:'100',kcal:String(r.kcal),p:String(r.p),c:String(r.c),f:String(r.f)})}/></View><Action label={tr('Löschen','Delete')} onPress={()=>changeTemplates(templates.filter(t=>t.id!==r.id))}/></View>)}
  </>}
  {message!==''&&<Text accessibilityRole="alert" style={s.alert}>{message}</Text>}
 </View>;
}

// All optional records in this section are local, separated by account scope; no cloud sync.
export function NutritionInsights({lang,scope,date,entries,water,minutes,total,macros}){
 const en=lang==='en',tr=(de,english)=>en?english:de;
 const key='pa-nutrition-insights-v1:'+scope;
 const [ready,setReady]=useState(false),[record,setRecord]=useState({steps:{},weights:{},diet:''}),[steps,setSteps]=useState(''),[weight,setWeight]=useState(''),[adult,setAdult]=useState(false),[message,setMessage]=useState(''),[saving,setSaving]=useState(false),[clear,setClear]=useState(false),[planDay,setPlanDay]=useState(0);
 const live=useRef(true);useEffect(()=>{live.current=true;return()=>{live.current=false;}},[]);
 useEffect(()=>{let on=true;setReady(false);setRecord({steps:{},weights:{},diet:''});getJson(key,{}).then(r=>{if(!on)return;const clean=(rows,valid)=>Object.fromEntries(Object.entries(rows||{}).filter(([d,n])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&typeof n==='number'&&valid(n)!==null));setRecord({steps:clean(r.steps,validSteps),weights:clean(r.weights,validWeight),diet:DIETS.some(x=>x[0]===r.diet)?r.diet:''});setReady(true);}).catch(()=>{if(on)setMessage(tr('Lokale Daten konnten nicht geladen werden.','Local records could not be loaded.'));});return()=>{on=false;};},[key]);
 useEffect(()=>{setSteps(record.steps[date]===undefined?'':String(record.steps[date]));setWeight(record.weights[date]===undefined?'':String(record.weights[date]));},[record,date]);
 const store=async next=>{if(!ready||saving)return;setSaving(true);setMessage('');try{await AsyncStorage.setItem(key,JSON.stringify(next));if(live.current)setRecord(next);}catch{if(live.current)setMessage(tr('Lokale Daten konnten nicht gespeichert werden.','Local records could not be saved.'));}finally{if(live.current)setSaving(false);}};
 const rows=Object.entries(record.weights).filter(([d])=>d<=date).sort(([a],[b])=>a.localeCompare(b)).slice(-14);
 const min=rows.length?Math.min(...rows.map(([,v])=>v)):0,max=rows.length?Math.max(...rows.map(([,v])=>v)):0;
 const diet=DIETS.find(d=>d[0]===record.diet);
 return <>
  <View style={s.card}>
   <Text style={s.title}>{tr('Mein Tageskompass','My daily compass')}</Text>
   <Text style={s.small}>{tr('Kompakte Auswertung deiner Einträge. Keine KI, keine Diagnose: Die Hinweise werden anhand der lokal angezeigten Tagebuchwerte erstellt.','A compact summary of your entries. No AI or diagnosis: these insights are based on the diary values displayed locally.')}</Text>
   <View style={s.row}><View style={{flex:1}}><Text style={s.sub}>{Math.round(total)} kcal</Text><Text style={s.small}>{entries} {tr('Einträge','entries')}</Text></View><View style={{flex:1}}><Text style={s.sub}>{water} ml</Text><Text style={s.small}>{minutes} min · {record.steps[date]??'—'} {tr('Schritte','steps')}</Text></View></View>
   <Text style={s.text}>{entries?tr(`Protokolliert: ${macros.p} g Eiweiss, ${macros.c} g Kohlenhydrate und ${macros.f} g Fett. Einzelne Tage sagen wenig über die langfristige Ernährung aus.`,`Logged: ${macros.p} g protein, ${macros.c} g carbs and ${macros.f} g fat. A single day says little about long-term nutrition.`):tr('Für diesen Tag sind noch keine Mahlzeiten erfasst. Ein leerer Eintrag bedeutet nicht null gegessene Kalorien.','No meals are logged for this day yet. An empty diary does not mean zero calories eaten.')}</Text>
   <Text style={[s.small,{marginTop:8}]}>{tr('Denk auch an Geschmack, Genuss und abwechslungsreiche Lebensmittel. Keine Lebensmittel oder Bewegung dienen als Belohnung oder Strafe.','Remember taste, enjoyment and varied food. Food and exercise are not rewards or punishments.')}</Text>
   <Text style={s.sub}>{tr('Schritte manuell erfassen','Log steps manually')}</Text>
   <Text style={s.small}>{tr('Du kannst den Tageswert aus Apple Health oder einer anderen App hier selbst übertragen. Keine automatische HealthKit-Verbindung im Web.','You can manually copy the daily total from Apple Health or another app here. There is no automatic HealthKit connection on the web.')}</Text>
   <TextInput testID="pa-steps" accessibilityLabel={tr('Schritte','Steps')} style={s.input} value={steps} onChangeText={setSteps} keyboardType="number-pad" placeholder="0" placeholderTextColor={colors.muted} maxLength={6}/>
   <View style={s.row}><Action id="pa-steps-save" disabled={!ready||saving} label={tr('Schritte speichern','Save steps')} onPress={()=>{const n=validSteps(steps);if(n===null){setMessage(tr('Bitte eine ganze Zahl von 0 bis 200000 eingeben.','Enter a whole number from 0 to 200000.'));return;}store({...record,steps:{...record.steps,[date]:n}});}}/>{record.steps[date]!==undefined&&<Action label={tr('Schritte löschen','Clear steps')} disabled={!ready||saving} onPress={()=>{const next={...record.steps};delete next[date];store({...record,steps:next});}}/>}</View>
  </View>
  <View style={s.card}>
   <Text style={s.title}>{tr('Gewichtsverlauf (freiwillig)','Weight history (optional)')}</Text>
   <Text style={s.small}>{tr('Nur für Erwachsene, keine Sollwerte, Abnehmziele oder Bewertungen. Nicht nutzen, wenn Gewichtsaufzeichnungen dich belasten oder eine Essstörung besteht/bestand. Gewicht schwankt normal, z. B. durch Flüssigkeit.','For adults only, without targets, weight-loss advice or ratings. Do not use if weight records cause distress or with a current/past eating disorder. Normal fluctuations can reflect fluid changes.')}</Text>
   <Action id="pa-weight-adult" label={adult?tr('Gewichtsverlauf ausblenden','Hide weight history'):tr('Ich bin mindestens 18 und möchte meinen Verlauf sehen','I am at least 18 and want to view my history')} onPress={()=>setAdult(!adult)}/>
   {adult&&<><Text style={s.sub}>{tr('Gewicht am gewählten Tag (kg)','Weight on selected day (kg)')}</Text><TextInput testID="pa-weight" accessibilityLabel={tr('Gewicht in Kilogramm','Weight in kilograms')} style={s.input} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="–" placeholderTextColor={colors.muted} maxLength={6}/>
   <View style={s.row}><Action id="pa-weight-save" disabled={!ready||saving} label={tr('Gewicht speichern','Save weight')} onPress={()=>{const n=validWeight(weight);if(n===null){setMessage(tr('Bitte einen gültigen Wert in kg eingeben.','Enter a valid value in kg.'));return;}store({...record,weights:{...record.weights,[date]:n}});}}/>{record.weights[date]!==undefined&&<Action label={tr('Eintrag löschen','Delete entry')} disabled={!ready||saving} onPress={()=>{const next={...record.weights};delete next[date];store({...record,weights:next});}}/>}</View>
   <Text style={s.small}>{tr('Letzte 14 erfasste Tage bis zum gewählten Datum. Die Markierungen zeigen die Messwerte, nicht Fortschritt zu einem Ziel.','Last 14 recorded days up to the selected date. The markers show measurements, not progress towards a target.')}</Text>
   <View testID="pa-weight-history">{rows.map(([d,v])=><View key={d} style={{marginBottom:8}}><Text style={s.text}>{d.split('-').reverse().join('.')} · {v} kg</Text><View style={s.bar}><View style={{height:9,backgroundColor:colors.lime,width:'8%',borderRadius:5,marginLeft:((max===min?0.5:(v-min)/(max-min))*92)+'%'}}/></View></View>)}</View>
   </>}
  </View>
  <View style={s.card}>
   <Text style={s.title}>{tr('Dein Ernährungsstil','Your eating style')}</Text><Text style={s.small}>{tr('Wähle eine Vorliebe für unverbindliche Essensideen. Ohne Kalorienvorgaben, ohne Diätzwang. Bei Allergien oder medizinischen Anforderungen bitte Zutaten individuell prüfen.','Choose a preference for flexible meal ideas. No calorie prescriptions or rigid diets. Check ingredients individually for allergies or medical requirements.')}</Text>
   <View style={s.row}>{DIETS.map(d=><Action key={d[0]} id={'pa-diet-'+d[0]} label={(record.diet===d[0]?'✓ ':'')+d[en?2:1]} disabled={!ready||saving} onPress={()=>{setPlanDay(0);store({...record,diet:record.diet===d[0]?'':d[0]});}}/>)}</View>
   {diet&&<><Text style={s.sub}>{tr('7 Tage Essensideen','7 days of meal inspiration')}</Text><View style={s.row}>{Array.from({length:7},(_,i)=><Action key={i} id={'pa-plan-day-'+i} label={(i===planDay?'✓ ':'')+tr('Tag ','Day ')+(i+1)} onPress={()=>setPlanDay(i)}/>)}</View>{(planDay===0?diet[3]:MORE_DIET_DAYS[diet[0]][planDay-1]).map((r,i)=><View key={i} style={{marginBottom:6}}><Text style={s.small}>{[tr('Frühstück','Breakfast'),tr('Mittagessen','Lunch'),tr('Abendessen','Dinner')][i]}</Text><Text style={s.text}>{r[en?1:0]}</Text></View>)}{record.diet==='vegan'&&<Text style={s.small}>{tr('Bei veganer Ernährung auf eine verlässliche Vitamin-B12-Versorgung achten und bei Bedarf Fachberatung nutzen.','With vegan eating, ensure a reliable source of vitamin B12 and seek professional advice if needed.')}</Text>}</>}
   <Text style={s.small}>{tr('Weitere Rezepte findest du in den bestehenden 7-Tage-Plänen unten.','Find more recipes in the existing 7-day plans below.')}</Text>
  </View>
  <View style={s.card}><Text style={s.title}>{tr('Privat & schnell erreichbar','Private & easy to access')}</Text><Text style={s.small}>{tr('Schritte, Gewicht und Ernährungsstil bleiben auf diesem Gerät. Auf iPhone: in Safari „Teilen“ → „Zum Home-Bildschirm“. Die App unterstützt eine Verknüpfung zum Ernährungstagebuch (je nach Browser), aber kein Live-Widget. Apple-Health-Sync und native Widgets benötigen eine separate iOS-App.','Steps, weight and food preferences stay on this device. On iPhone: Safari Share → Add to Home Screen. The app supports a nutrition diary shortcut on compatible browsers, but not a live widget. Apple Health sync and native widgets require a separate iOS app.')}</Text>
   <Action id="pa-private-clear" disabled={!ready||saving} label={clear?tr('Löschen abbrechen','Cancel deletion'):tr('Lokale Schritte, Gewicht und Vorlieben löschen','Clear local steps, weight and preferences')} onPress={()=>setClear(!clear)}/>{clear&&<Action id="pa-private-confirm" label={tr('Jetzt lokale Angaben löschen','Delete local records now')} onPress={()=>{setClear(false);store({steps:{},weights:{},diet:''});}} disabled={!ready||saving}/>}
   {message!==''&&<Text accessibilityRole="alert" style={s.alert}>{message}</Text>}
  </View>
 </>;
}
