import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { View, Text, ScrollView, Pressable, Linking, TextInput, StyleSheet } from "react-native";
import { ARTICLES, PLANS, OFFERS } from "./data";

const C = { bg: "#0a0b09", card: "#14160f", ink: "#f4f6ee", mute: "#a2a894", line: "#2a2e22", lime: "#c8f52c", on: "#0a0b09" };
const WA = "https://wa.me/41763388153?text=" + encodeURIComponent("Hallo Andy, ich interessiere mich für dein Online-Training.");
const SHOP = "https://www.prime-athlete.ch";
const TABS = [["start", "Start"], ["artikel", "Artikel"], ["plaene", "Pläne"], ["konto", "Konto"]];
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

function nextWednesdays(n) {
  const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 40 && out.length < n; i++, d.setDate(d.getDate() + 1)) if (d.getDay() === 3) out.push(new Date(d));
  return out;
}
const fmt = d => `${DAYS[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}.`;
const fmtIso = s => { const [y, m, d] = s.split("-"); return `${+d}.${+m}.${y}`; };

function Btn({ label, onPress, ghost, testID }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [s.btn, ghost && s.btnGhost, pressed && { opacity: 0.7 }]}>
      <Text style={[s.btnText, ghost && { color: C.ink }]}>{label}</Text>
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

function Start({ go }) {
  const weds = nextWednesdays(2);
  return (
    <>
      <Card style={{ borderColor: C.lime }}>
        <Text style={s.kicker}>KEINE AUSREDEN. NUR ERGEBNISSE.</Text>
        <Text style={s.hero}>DEIN TRAINING.{"\n"}<Text style={{ color: C.lime }}>DEIN ZIEL.</Text></Text>
        <Text style={s.p}>Online Personal Training, Ernährungsberatung und Live-Trainings mit Andy Brandenberger.</Text>
        <View style={{ height: 14 }} />
        <Btn testID="cta-whatsapp" label="Per WhatsApp anmelden" onPress={() => Linking.openURL(WA)} />
        <View style={{ height: 10 }} />
        <Btn testID="cta-plaene" ghost label="Gratis-Pläne ansehen" onPress={() => go("plaene")} />
      </Card>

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
        <Btn testID="cta-shop" ghost label="Zum Shop" onPress={() => Linking.openURL(SHOP)} />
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
        <Text style={s.brand}>PRIME <Text style={{ color: C.lime }}>ATHLETE</Text></Text>
        <Text style={s.brandSub}>PERFORMANCE</Text>
        <View style={s.headerBar} />
      </View>
      <ScrollView key={tab} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {tab === "start" && <Start go={setTab} />}
        {tab === "artikel" && <Artikel />}
        {tab === "plaene" && <Plaene />}
        {tab === "konto" && <Konto />}
      </ScrollView>
      <View style={s.nav}>
        {TABS.map(([id, label]) => (
          <Pressable key={id} testID={"tab-" + id} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={s.navItem}>
            <View style={[s.navMark, tab === id && { backgroundColor: C.lime }]} />
            <Text style={[s.navText, tab === id && { color: C.lime, fontWeight: "700" }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingTop: 62, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: C.bg },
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
  btn: { backgroundColor: C.lime, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 20, alignItems: "center" },
  btnGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: C.lime },
  btnText: { color: C.on, fontSize: 16, fontWeight: "800", fontStyle: "italic", textTransform: "uppercase", letterSpacing: 0.5 },
  nav: { flexDirection: "row", borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg, paddingBottom: 26 },
  navItem: { flex: 1, alignItems: "center", paddingTop: 0, paddingBottom: 10 },
  navMark: { height: 4, width: 34, backgroundColor: "transparent", marginBottom: 10, transform: [{ skewX: "-28deg" }] },
  navText: { color: C.mute, fontSize: 14 },
});
