import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { View, Text, ScrollView, Pressable, Linking, TextInput, StyleSheet, Image, ImageBackground } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ARTICLES, PLANS, OFFERS, GROUPS } from "./data";

const C = { bg: "#0a0b09", card: "#14160f", ink: "#f4f6ee", mute: "#a2a894", line: "#2a2e22", lime: "#c8f52c", on: "#0a0b09" };
const WA = "https://wa.me/41763388153?text=" + encodeURIComponent("Hallo Andy, ich interessiere mich für dein Online-Training.");
const SHOP = "https://www.prime-athlete.ch";
const TABS = [["start", "Start", "home"], ["artikel", "Artikel", "newspaper"], ["plaene", "Pläne", "barbell"], ["essen", "Essen", "restaurant"], ["konto", "Konto", "person"]];
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

function nextWednesdays(n) {
  const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 40 && out.length < n; i++, d.setDate(d.getDate() + 1)) if (d.getDay() === 3) out.push(new Date(d));
  return out;
}
const fmt = d => `${DAYS[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}.`;
const fmtIso = s => { const [y, m, d] = s.split("-"); return `${+d}.${+m}.${y}`; };

function Btn({ label, onPress, ghost, testID, icon, small }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [s.btn, ghost && s.btnGhost, small && s.btnSmall, pressed && { opacity: 0.7 }]}>
      {icon ? <Ionicons name={icon} size={small ? 16 : 20} color={ghost ? C.lime : C.on} style={{ marginRight: 8 }} /> : null}
      <Text style={[s.btnText, small && { fontSize: 14 }, ghost && { color: C.ink }]}>{label}</Text>
    </Pressable>
  );
}
const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;
const H2 = ({ a, b }) => (
  <View style={{ marginTop: 26, marginBottom: 12 }}>
    <Text style={s.h2}>{a} <Text style={{ color: C.lime }}>{b}</Text></Text>
    <View style={s.h2bar} />
  </View>
);

function Gruppe({ g, back }) {
  const wa = "https://wa.me/41763388153?text=" + encodeURIComponent("Hallo Andy, ich interessiere mich für das Training für: " + g.title + ".");
  return (
    <>
      <Btn testID="gruppe-zurueck" ghost icon="arrow-back" label="Zurück" onPress={back} />
      <Text style={[s.kicker, { marginTop: 18 }]}>TRAINING FÜR</Text>
      <Text style={s.h1}>{g.title}</Text>
      <Text style={[s.p, { marginTop: 12 }]}>{g.lead}</Text>
      <Card style={{ marginTop: 16 }}>
        {g.points.map(t => (
          <View key={t} style={s.point}>
            <Ionicons name="checkmark-circle" size={20} color={C.lime} style={{ marginRight: 10, marginTop: 2 }} />
            <Text style={[s.p, { flex: 1 }]}>{t}</Text>
          </View>
        ))}
      </Card>
      {g.note ? <Text style={[s.small, { marginBottom: 14 }]}>{g.note}</Text> : null}
      <Btn testID="gruppe-whatsapp" icon="logo-whatsapp" label="Andy dazu schreiben" onPress={() => Linking.openURL(wa)} />
    </>
  );
}

function Start({ go }) {
  const weds = nextWednesdays(2);
  const [gid, setGid] = useState(null);
  const g = GROUPS.find(x => x.id === gid);
  if (g) return <Gruppe g={g} back={() => setGid(null)} />;
  return (
    <>
      <ImageBackground source={require("./assets/athlete.jpg")} style={s.heroBox} imageStyle={s.heroImg} resizeMode="cover" accessibilityLabel="Andy beim Training mit Kurzhantel">
        <View style={s.heroShade}>
          <Text style={s.kicker}>KEINE AUSREDEN. NUR ERGEBNISSE.</Text>
          <Text style={s.hero}>DEIN TRAINING.{"\n"}<Text style={{ color: C.lime }}>DEIN ZIEL.</Text></Text>
          <Text style={s.p}>Online Personal Training, Ernährungsberatung und Live-Trainings mit Andy Brandenberger.</Text>
          <View style={{ height: 14 }} />
          <Btn testID="cta-whatsapp" icon="logo-whatsapp" label="Per WhatsApp anmelden" onPress={() => Linking.openURL(WA)} />
          <View style={{ height: 10 }} />
          <Btn testID="cta-plaene" ghost icon="barbell" label="Gratis-Pläne ansehen" onPress={() => go("plaene")} />
        </View>
      </ImageBackground>

      <H2 a="FÜR" b="WEN?" />
      <View style={s.grid}>
        {GROUPS.map(x => (
          <Pressable key={x.id} testID={"gruppe-" + x.id} accessibilityRole="button" accessibilityLabel={x.title} onPress={() => setGid(x.id)}
            style={({ pressed }) => [s.tile, pressed && { opacity: 0.7 }]}>
            <Ionicons name={x.icon} size={26} color={C.lime} />
            <Text style={s.tileText}>{x.title}</Text>
          </Pressable>
        ))}
      </View>

      <H2 a="ONLINE" b="ANGEBOT" />
      {OFFERS.map(o => (
        <Card key={o.title} style={s.row}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={s.title}>{o.title}</Text>
            <Text style={s.small}>{o.detail}</Text>
          </View>
          <Text style={s.price}>{o.price}</Text>
        </Card>
      ))}
      <Text style={[s.small, { marginTop: 6 }]}>Diese Preise gelten für das Online-Angebot. Bezahlt wird direkt bei Andy, nicht in der App.</Text>

      <H2 a="LIVE" b="TRAININGS" />
      {weds.map(d => (
        <Card key={d.toISOString()}>
          <Text style={s.title}>{fmt(d)}</Text>
          <Text style={s.small}>13:30–14:30 Selbstverteidigung · 14:30–15:30 Boxen</Text>
        </Card>
      ))}

      <H2 a="SPORT" b="NAHRUNG" />
      <Card>
        <Text style={s.p}>Protein, Kreatin und Zubehör findest du im Shop von PRIME ATHLETE.</Text>
        <View style={{ height: 12 }} />
        <Btn testID="cta-shop" ghost icon="cart" label="Zum Shop" onPress={() => Linking.openURL(SHOP)} />
      </Card>

      <H2 a="DEIN" b="TRAINER" />
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <Image source={require("./assets/flyer.jpg")} style={s.flyer} resizeMode="cover" accessibilityLabel="Flyer von Prime Athlete Performance" />
      </Card>
    </>
  );
}

function Artikel() {
  const [open, setOpen] = useState(null);
  const a = ARTICLES.find(x => x.id === open);
  if (a) return (
    <>
      <Btn testID="artikel-zurueck" ghost label="Zurück" onPress={() => setOpen(null)} />
      <Text style={[s.kicker, { marginTop: 18 }]}>{a.topic.toUpperCase()} · {fmtIso(a.date)}</Text>
      <Text style={s.h1}>{a.title}</Text>
      {a.body.split("\n\n").map((p, i) => <Text key={i} style={[s.p, { marginTop: 12 }]}>{p}</Text>)}
    </>
  );
  return (
    <>
      <H2 a="GRATIS" b="ARTIKEL" />
      {ARTICLES.map(x => (
        <Pressable key={x.id} testID={"artikel-" + x.id} accessibilityRole="button" accessibilityLabel={x.title} onPress={() => setOpen(x.id)}>
          <Card>
            <Text style={s.kicker}>{x.topic.toUpperCase()} · {fmtIso(x.date)}</Text>
            <Text style={s.title}>{x.title}</Text>
            <Text style={s.small} numberOfLines={2}>{x.body.split("\n\n")[0]}</Text>
          </Card>
        </Pressable>
      ))}
    </>
  );
}

function Plaene() {
  return (
    <>
      <H2 a="GRATIS" b="PLÄNE" />
      {PLANS.map(p => (
        <Card key={p.title}>
          <Text style={s.title}>{p.title}</Text>
          <Text style={[s.small, { marginBottom: 10 }]}>{p.sub}</Text>
          {p.rows.map(([n, v]) => (
            <View key={n} style={s.planRow}>
              <Text style={[s.p, { flex: 1, paddingRight: 10 }]}>{n}</Text>
              <Text style={[s.p, { color: C.lime, fontWeight: "700" }]}>{v}</Text>
            </View>
          ))}
          <Text style={[s.small, { marginTop: 10 }]}>{p.note}</Text>
        </Card>
      ))}
      <Text style={s.small}>Die Pläne sind allgemeine Vorschläge für gesunde Erwachsene. Bei Beschwerden oder Unsicherheit kläre das Training vorher ärztlich ab.</Text>
    </>
  );
}

const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n >= 0 ? n : 0; };
const EMPTY = { name: "", kcal: "", p: "", c: "", f: "" };

function Essen() {
  const [day, setDay] = useState(() => new Date());
  const [items, setItems] = useState([]);
  const [goal, setGoal] = useState("");
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState("");
  const key = "food:" + dayKey(day);
  useEffect(() => {
    let on = true; setItems([]);
    AsyncStorage.getItem(key).then(v => { if (!on) return; try { setItems(v ? JSON.parse(v) : []); } catch (e) { setItems([]); } }).catch(() => {});
    return () => { on = false; };
  }, [key]);
  useEffect(() => { AsyncStorage.getItem("foodGoal").then(v => { if (v) setGoal(v); }).catch(() => {}); }, []);
  const save = list => { setItems(list); AsyncStorage.setItem(key, JSON.stringify(list)).catch(() => setErr("Speichern hat nicht geklappt.")); };
  const saveGoal = v => { const t = v.replace(/[^0-9]/g, ""); setGoal(t); AsyncStorage.setItem("foodGoal", t).catch(() => {}); };
  const add = () => {
    if (!f.name.trim()) return setErr("Bitte gib ein, was du gegessen hast.");
    if (!(num(f.kcal) > 0)) return setErr("Bitte gib die Kalorien als Zahl ein.");
    setErr("");
    save([...items, { id: Date.now().toString(36), name: f.name.trim(), kcal: num(f.kcal), p: num(f.p), c: num(f.c), f: num(f.f) }]);
    setF(EMPTY);
  };
  const sum = k => Math.round(items.reduce((t, x) => t + (x[k] || 0), 0));
  const g = num(goal), total = sum("kcal"), pct = g > 0 ? Math.min(1, total / g) : 0;
  const shift = n => { const d = new Date(day); d.setDate(d.getDate() + n); setDay(d); };
  const isToday = dayKey(day) === dayKey(new Date());
  const field = (k, label, ph, kb) => (
    <View style={{ flex: 1 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput testID={"essen-" + k} style={s.input} value={f[k]} onChangeText={v => setF({ ...f, [k]: v })} placeholder={ph} placeholderTextColor={C.mute} keyboardType={kb || "default"} />
    </View>
  );
  return (
    <>
      <H2 a="DEIN" b="ESSEN" />
      <View style={s.dayRow}>
        <Pressable testID="essen-zurueck" accessibilityRole="button" accessibilityLabel="Vorheriger Tag" onPress={() => shift(-1)} style={s.dayBtn}><Ionicons name="chevron-back" size={22} color={C.lime} /></Pressable>
        <Text testID="essen-tag" style={s.dayText}>{isToday ? "Heute" : fmt(day)}</Text>
        <Pressable testID="essen-vor" accessibilityRole="button" accessibilityLabel="Nächster Tag" disabled={isToday} onPress={() => shift(1)} style={[s.dayBtn, isToday && { opacity: 0.3 }]}><Ionicons name="chevron-forward" size={22} color={C.lime} /></Pressable>
      </View>
      <Card>
        <View style={[s.row, { alignItems: "flex-end" }]}>
          <Text testID="essen-summe" style={s.kcalBig}>{total}</Text>
          <Text style={[s.small, { marginLeft: 8, marginBottom: 8 }]}>{g > 0 ? "von " + g + " kcal" : "kcal"}</Text>
        </View>
        {g > 0 ? <View style={s.bar}><View style={[s.barFill, { width: (pct * 100) + "%" }, total > g && { backgroundColor: "#ffc533" }]} /></View> : null}
        <View style={[s.row, { marginTop: 12 }]}>
          {[["p", "Eiweiss"], ["c", "Kohlenhydrate"], ["f", "Fett"]].map(([k, l]) => (
            <View key={k} style={{ flex: 1 }}>
              <Text style={s.macro}>{sum(k)} g</Text>
              <Text style={s.small}>{l}</Text>
            </View>
          ))}
        </View>
        <Text style={s.label}>Tagesziel in kcal</Text>
        <TextInput testID="essen-ziel" style={s.input} value={goal} onChangeText={saveGoal} keyboardType="number-pad" placeholder="Mit Andy besprechen" placeholderTextColor={C.mute} />
      </Card>
      <Card>
        <Text style={s.title}>Eintrag hinzufügen</Text>
        {field("name", "Was hast du gegessen?", "z. B. Haferflocken mit Beeren")}
        <View style={[s.row, { alignItems: "flex-start" }]}>
          {field("kcal", "kcal", "350", "decimal-pad")}
          <View style={{ width: 8 }} />
          {field("p", "Eiweiss g", "0", "decimal-pad")}
        </View>
        <View style={[s.row, { alignItems: "flex-start" }]}>
          {field("c", "Kohlenhydr. g", "0", "decimal-pad")}
          <View style={{ width: 8 }} />
          {field("f", "Fett g", "0", "decimal-pad")}
        </View>
        {err ? <Text testID="essen-fehler" style={[s.small, { color: "#ff5a4d", marginTop: 10 }]}>{err}</Text> : null}
        <View style={{ height: 14 }} />
        <Btn testID="essen-speichern" icon="add-circle" label="Hinzufügen" onPress={add} />
      </Card>
      {items.length === 0 ? <Text style={[s.small, { marginBottom: 12 }]}>Für diesen Tag ist noch nichts eingetragen.</Text> : items.map(x => (
        <Card key={x.id} style={s.row}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={s.title}>{x.name}</Text>
            <Text style={s.small}>{Math.round(x.kcal)} kcal · E {Math.round(x.p)} g · K {Math.round(x.c)} g · F {Math.round(x.f)} g</Text>
          </View>
          <Pressable testID={"essen-loeschen-" + x.id} accessibilityRole="button" accessibilityLabel={"Eintrag " + x.name + " löschen"} onPress={() => save(items.filter(y => y.id !== x.id))} style={s.dayBtn}>
            <Ionicons name="trash" size={20} color={C.mute} />
          </Pressable>
        </Card>
      ))}
      <Text style={s.small}>Die Einträge sind auf diesem Gerät gespeichert. Die Werte trägst du selbst ein, sie ersetzen keine Ernährungsberatung.</Text>
    </>
  );
}

function Konto() {
  const [mail, setMail] = useState(""), [pw, setPw] = useState(""), [msg, setMsg] = useState("");
  return (
    <>
      <H2 a="DEIN" b="KONTO" />
      <Card>
        <Text style={s.p}>Als Kundin oder Kunde siehst du hier deinen Wunschzettel, deinen Trainingsplan, deinen Fortschritt und deine Termine.</Text>
        <Text style={s.label}>E-Mail</Text>
        <TextInput testID="login-mail" style={s.input} value={mail} onChangeText={setMail} autoCapitalize="none" keyboardType="email-address" placeholder="name@beispiel.ch" placeholderTextColor={C.mute} />
        <Text style={s.label}>Passwort</Text>
        <TextInput testID="login-pw" style={s.input} value={pw} onChangeText={setPw} secureTextEntry placeholder="Passwort" placeholderTextColor={C.mute} />
        <View style={{ height: 14 }} />
        <Btn testID="login-btn" label="Anmelden" onPress={() => setMsg("Die Anmeldung wird gerade eingerichtet und funktioniert in dieser Testversion noch nicht.")} />
        {msg ? <Text testID="login-msg" style={[s.small, { marginTop: 10, color: C.lime }]}>{msg}</Text> : null}
      </Card>
      <Card>
        <Text style={s.title}>Noch kein Konto?</Text>
        <Text style={s.small}>Schreib Andy per WhatsApp. Er legt dein Konto an.</Text>
        <View style={{ height: 12 }} />
        <Btn testID="konto-whatsapp" ghost label="Per WhatsApp schreiben" onPress={() => Linking.openURL(WA)} />
      </Card>
    </>
  );
}

export default function App() {
  const [tab, setTab] = useState("start");
  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <View style={s.header}>
        <Image source={require("./assets/logo.jpg")} style={s.logo} resizeMode="contain" accessibilityLabel="Prime Athlete Performance" />
        <View style={s.headerBar} />
      </View>
      <ScrollView key={tab} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {tab === "start" && <Start go={setTab} />}
        {tab === "artikel" && <Artikel />}
        {tab === "plaene" && <Plaene />}
        {tab === "essen" && <Essen />}
        {tab === "konto" && <Konto />}
      </ScrollView>
      <View style={s.more}>
        <Text style={s.moreText}>Mehr nutzen?</Text>
        <Btn testID="more-whatsapp" small icon="logo-whatsapp" label="WhatsApp" onPress={() => Linking.openURL(WA)} />
        <View style={{ width: 8 }} />
        <Btn testID="more-shop" small ghost icon="cart" label="Shop" onPress={() => Linking.openURL(SHOP)} />
      </View>
      <View style={s.nav}>
        {TABS.map(([id, label, icon]) => (
          <Pressable key={id} testID={"tab-" + id} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={s.navItem}>
            <View style={[s.navMark, tab === id && { backgroundColor: C.lime }]} />
            <Ionicons name={tab === id ? icon : icon + "-outline"} size={24} color={tab === id ? C.lime : C.mute} />
            <Text style={[s.navText, tab === id && { color: C.lime, fontWeight: "700" }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingTop: 58, paddingHorizontal: 16, paddingBottom: 10, backgroundColor: "#000" },
  logo: { width: 190, height: 74 },
  heroBox: { minHeight: 470, justifyContent: "flex-end", marginBottom: 12, borderRadius: 16, borderWidth: 1, borderColor: C.lime, overflow: "hidden" },
  heroImg: { borderRadius: 16 },
  heroShade: { padding: 16, paddingTop: 22, backgroundColor: "rgba(10,11,9,0.72)" },
  flyer: { width: "100%", aspectRatio: 900 / 1122 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  tile: { width: "48.5%", backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 14, marginBottom: 10, minHeight: 96, justifyContent: "space-between" },
  tileText: { color: C.ink, fontSize: 16, fontWeight: "700", marginTop: 10 },
  point: { flexDirection: "row", paddingVertical: 6 },
  dayRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  dayBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, borderWidth: 1, borderColor: C.line },
  dayText: { color: C.ink, fontSize: 18, fontWeight: "700" },
  kcalBig: { color: C.lime, fontSize: 52, lineHeight: 56, fontWeight: "900", fontStyle: "italic" },
  bar: { height: 10, borderRadius: 5, backgroundColor: C.line, overflow: "hidden", marginTop: 8 },
  barFill: { height: 10, backgroundColor: C.lime },
  macro: { color: C.ink, fontSize: 18, fontWeight: "700" },
  more: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.card },
  moreText: { flex: 1, color: C.ink, fontSize: 15, fontWeight: "700" },
  btnSmall: { paddingVertical: 9, paddingHorizontal: 14 },
  brand: { color: C.ink, fontSize: 26, fontWeight: "900", fontStyle: "italic", letterSpacing: 0.5 },
  brandSub: { color: C.mute, fontSize: 12, letterSpacing: 6, marginTop: 2 },
  headerBar: { height: 3, width: 140, backgroundColor: C.lime, marginTop: 10, transform: [{ skewX: "-28deg" }] },
  card: { backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center" },
  kicker: { color: C.lime, fontSize: 12, fontWeight: "700", letterSpacing: 1.5, marginBottom: 6 },
  hero: { color: C.ink, fontSize: 38, lineHeight: 40, fontWeight: "900", fontStyle: "italic", marginBottom: 10 },
  h1: { color: C.ink, fontSize: 28, lineHeight: 32, fontWeight: "800" },
  h2: { color: C.ink, fontSize: 24, fontWeight: "900", fontStyle: "italic" },
  h2bar: { height: 5, width: 110, backgroundColor: C.lime, marginTop: 6, transform: [{ skewX: "-28deg" }] },
  title: { color: C.ink, fontSize: 18, fontWeight: "700", marginBottom: 4 },
  p: { color: C.ink, fontSize: 16, lineHeight: 23 },
  small: { color: C.mute, fontSize: 14, lineHeight: 20 },
  price: { color: C.lime, fontSize: 20, fontWeight: "900", fontStyle: "italic" },
  planRow: { flexDirection: "row", paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.line },
  label: { color: C.mute, fontSize: 14, marginTop: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, backgroundColor: C.bg, color: C.ink, fontSize: 16, paddingHorizontal: 12, paddingVertical: 12 },
  btn: { backgroundColor: C.lime, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 20, alignItems: "center", justifyContent: "center", flexDirection: "row" },
  btnGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: C.lime },
  btnText: { color: C.on, fontSize: 16, fontWeight: "800", fontStyle: "italic", textTransform: "uppercase", letterSpacing: 0.5 },
  nav: { flexDirection: "row", borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg, paddingBottom: 26 },
  navItem: { flex: 1, alignItems: "center", paddingTop: 0, paddingBottom: 8 },
  navMark: { height: 4, width: 34, backgroundColor: "transparent", marginBottom: 8, transform: [{ skewX: "-28deg" }] },
  navText: { color: C.mute, fontSize: 12, marginTop: 3 },
});
