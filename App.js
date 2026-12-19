import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { View, Text, ScrollView, Pressable, Linking, TextInput, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ARTICLES, PLANS, OFFERS, GROUPS } from "./data";
import { supabase } from "./supabase";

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
      <View style={s.heroBox}>
        <Image source={require("./assets/athlete.jpg")} style={s.heroImg} resizeMode="cover" accessibilityLabel="Andy beim Training mit Kurzhantel" />
        <View style={s.heroFade}>
          {[0.06, 0.14, 0.24, 0.34, 0.44, 0.54, 0.62, 0.68].map((o, i) => <View key={i} style={{ height: 9, backgroundColor: "rgba(10,11,9," + o + ")" }} />)}
        </View>
        <View style={s.heroShade}>
          <Text style={s.kicker}>KEINE AUSREDEN. NUR ERGEBNISSE.</Text>
          <Text style={s.hero}>DEIN TRAINING.{"\n"}<Text style={{ color: C.lime }}>DEIN ZIEL.</Text></Text>
          <Text style={s.p}>Online Personal Training, Ernährungsberatung und Live-Trainings mit Andy Brandenberger.</Text>
          <View style={{ height: 14 }} />
          <Btn testID="cta-whatsapp" icon="logo-whatsapp" label="Per WhatsApp anmelden" onPress={() => Linking.openURL(WA)} />
          <View style={{ height: 10 }} />
          <Btn testID="cta-plaene" ghost icon="barbell" label="Gratis-Pläne ansehen" onPress={() => go("plaene")} />
        </View>
      </View>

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

function Essen({ session, profile, reloadProfile }) {
  const uid = session ? session.user.id : null;
  const [day, setDay] = useState(() => new Date());
  const [items, setItems] = useState([]);
  const [goal, setGoal] = useState("");
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const dk = dayKey(day);
  const key = "food:" + dk;
  const fromRow = r => ({ id: r.id, name: r.name, kcal: Number(r.kcal), p: Number(r.protein), c: Number(r.carbs), f: Number(r.fat) });
  useEffect(() => {
    let on = true; setItems([]); setErr("");
    if (uid) {
      supabase.from("food_entries").select("id,name,kcal,protein,carbs,fat").eq("user_id", uid).eq("day", dk).order("created_at")
        .then(({ data, error }) => { if (!on) return; if (error) setErr("Die Einträge konnten nicht geladen werden."); else setItems((data || []).map(fromRow)); });
    } else {
      AsyncStorage.getItem(key).then(v => { if (!on) return; try { setItems(v ? JSON.parse(v) : []); } catch (e) { setItems([]); } }).catch(() => {});
    }
    return () => { on = false; };
  }, [key, uid]);
  useEffect(() => {
    if (uid) { setGoal(profile && profile.kcal_goal ? String(profile.kcal_goal) : ""); return; }
    AsyncStorage.getItem("foodGoal").then(v => setGoal(v || "")).catch(() => {});
  }, [uid, profile && profile.kcal_goal]);
  const saveLocal = list => { setItems(list); AsyncStorage.setItem(key, JSON.stringify(list)).catch(() => setErr("Speichern hat nicht geklappt.")); };
  const changeGoal = v => { const t = v.replace(/[^0-9]/g, "").slice(0, 5); setGoal(t); if (!uid) AsyncStorage.setItem("foodGoal", t).catch(() => {}); };
  const storeGoal = () => {
    if (!uid) return;
    supabase.from("profiles").update({ kcal_goal: goal ? Math.min(10000, parseInt(goal, 10)) : null }).eq("id", uid)
      .then(({ error }) => { if (error) setErr("Das Tagesziel konnte nicht gespeichert werden."); else reloadProfile(); });
  };
  const add = async () => {
    if (!f.name.trim()) return setErr("Bitte gib ein, was du gegessen hast.");
    if (!(num(f.kcal) > 0)) return setErr("Bitte gib die Kalorien als Zahl ein.");
    setErr("");
    const e = { name: f.name.trim().slice(0, 120), kcal: num(f.kcal), p: num(f.p), c: num(f.c), f: num(f.f) };
    if (uid) {
      setBusy(true);
      const { data, error } = await supabase.from("food_entries").insert({ day: dk, name: e.name, kcal: e.kcal, protein: e.p, carbs: e.c, fat: e.f }).select("id,name,kcal,protein,carbs,fat").single();
      setBusy(false);
      if (error) return setErr("Der Eintrag konnte nicht gespeichert werden. Prüf die Zahlen und versuch es nochmals.");
      setItems([...items, fromRow(data)]);
    } else {
      saveLocal([...items, { id: Date.now().toString(36), ...e }]);
    }
    setF(EMPTY);
  };
  const remove = async x => {
    if (uid) {
      const { error } = await supabase.from("food_entries").delete().eq("id", x.id);
      if (error) return setErr("Der Eintrag konnte nicht gelöscht werden.");
      setItems(items.filter(y => y.id !== x.id));
    } else saveLocal(items.filter(y => y.id !== x.id));
  };
  const sum = k => Math.round(items.reduce((t, x) => t + (x[k] || 0), 0));
  const g = num(goal), total = sum("kcal"), pct = g > 0 ? Math.min(1, total / g) : 0;
  const shift = n => { const d = new Date(day); d.setDate(d.getDate() + n); setDay(d); };
  const isToday = dk === dayKey(new Date());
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
        <TextInput testID="essen-ziel" style={s.input} value={goal} onChangeText={changeGoal} onBlur={storeGoal} onEndEditing={storeGoal} keyboardType="number-pad" placeholder="Mit Andy besprechen" placeholderTextColor={C.mute} />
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
        <Btn testID="essen-speichern" icon="add-circle" label={busy ? "Speichert …" : "Hinzufügen"} onPress={busy ? () => {} : add} />
      </Card>
      {items.length === 0 ? <Text style={[s.small, { marginBottom: 12 }]}>Für diesen Tag ist noch nichts eingetragen.</Text> : items.map(x => (
        <Card key={x.id} style={s.row}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={s.title}>{x.name}</Text>
            <Text style={s.small}>{Math.round(x.kcal)} kcal · E {Math.round(x.p)} g · K {Math.round(x.c)} g · F {Math.round(x.f)} g</Text>
          </View>
          <Pressable testID={"essen-loeschen-" + x.id} accessibilityRole="button" accessibilityLabel={"Eintrag " + x.name + " löschen"} onPress={() => remove(x)} style={s.dayBtn}>
            <Ionicons name="trash" size={20} color={C.mute} />
          </Pressable>
        </Card>
      ))}
      <Text testID="essen-hinweis" style={s.small}>{uid
        ? "Die Einträge sind in deinem Konto gespeichert. Andy kann sie als dein Trainer sehen. Die Werte trägst du selbst ein, sie ersetzen keine Ernährungsberatung."
        : "Du bist nicht angemeldet. Die Einträge sind nur auf diesem Gerät gespeichert. Die Werte trägst du selbst ein, sie ersetzen keine Ernährungsberatung."}</Text>
    </>
  );
}

const AUTH_ERR = [["Invalid login credentials", "E-Mail oder Passwort stimmt nicht."], ["Email not confirmed", "Bitte bestätige zuerst deine E-Mail-Adresse über den Link in der E-Mail."],
  ["already registered", "Für diese E-Mail gibt es schon ein Konto. Melde dich an."], ["at least", "Das Passwort ist zu kurz. Nimm mindestens 8 Zeichen."],
  ["rate limit", "Zu viele Versuche. Warte ein paar Minuten und versuch es nochmals."], ["invalid", "Die E-Mail-Adresse ist nicht gültig."]];
const authMsg = e => { const m = (e && e.message) || ""; const hit = AUTH_ERR.find(([k]) => m.toLowerCase().includes(k.toLowerCase())); return hit ? hit[1] : "Das hat nicht geklappt. Versuch es nochmals."; };

function Kunden() {
  const [list, setList] = useState(null), [food, setFood] = useState([]), [open, setOpen] = useState(null), [err, setErr] = useState("");
  const today = dayKey(new Date());
  const load = async () => {
    const a = await supabase.from("profiles").select("id,name,active,kcal_goal").eq("role", "client").order("name");
    const b = await supabase.from("food_entries").select("id,user_id,name,kcal,protein,carbs,fat").eq("day", today).order("created_at");
    if (a.error || b.error) return setErr("Die Kundenliste konnte nicht geladen werden.");
    setErr(""); setList(a.data || []); setFood(b.data || []);
  };
  useEffect(() => { load(); }, []);
  const toggle = async c => {
    const { error } = await supabase.from("profiles").update({ active: !c.active }).eq("id", c.id);
    if (error) setErr("Die Änderung konnte nicht gespeichert werden."); else load();
  };
  return (
    <>
      <H2 a="MEINE" b="KUNDEN" />
      {err ? <Text style={[s.small, { color: "#ff5a4d", marginBottom: 10 }]}>{err}</Text> : null}
      {list === null ? <Text style={s.small}>Wird geladen …</Text> : list.length === 0 ? <Text style={s.small}>Noch hat sich niemand registriert.</Text> : list.map(c => {
        const rows = food.filter(x => x.user_id === c.id), total = Math.round(rows.reduce((t, x) => t + Number(x.kcal), 0));
        return (
          <Card key={c.id}>
            <Pressable testID={"kunde-" + c.id} accessibilityRole="button" accessibilityLabel={"Einträge von " + (c.name || "ohne Namen")} onPress={() => setOpen(open === c.id ? null : c.id)} style={s.row}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={s.title}>{c.name || "Ohne Namen"}</Text>
                <Text style={s.small}>Heute {total} kcal{c.kcal_goal ? " von " + c.kcal_goal : ""} · {c.active ? "freigeschaltet" : "wartet auf Freischaltung"}</Text>
              </View>
              <Ionicons name={open === c.id ? "chevron-up" : "chevron-down"} size={22} color={C.lime} />
            </Pressable>
            {open === c.id ? (
              <View style={{ marginTop: 10 }}>
                {rows.length === 0 ? <Text style={s.small}>Heute noch keine Einträge.</Text> : rows.map(x => (
                  <View key={x.id} style={s.planRow}>
                    <Text style={[s.p, { flex: 1, paddingRight: 10 }]}>{x.name}</Text>
                    <Text style={[s.p, { color: C.lime, fontWeight: "700" }]}>{Math.round(Number(x.kcal))} kcal</Text>
                  </View>
                ))}
                <View style={{ height: 12 }} />
                <Btn testID={"kunde-aktiv-" + c.id} small ghost icon={c.active ? "lock-closed" : "lock-open"} label={c.active ? "Sperren" : "Freischalten"} onPress={() => toggle(c)} />
              </View>
            ) : null}
          </Card>
        );
      })}
      <Btn testID="kunden-neu-laden" small ghost icon="refresh" label="Neu laden" onPress={load} />
      <View style={{ height: 16 }} />
    </>
  );
}

function Datenschutz() {
  return (
    <Card>
      <Text style={s.title}>Datenschutz</Text>
      <Text style={s.small}>Wenn du ein Konto anlegst, speichern wir deinen Namen, deine E-Mail-Adresse, dein Tagesziel und deine Essens-Einträge. Die Daten liegen bei unserem Dienstleister Supabase auf Servern in Zürich.</Text>
      <Text style={[s.small, { marginTop: 8 }]}>Sehen können sie nur du und Andy Brandenberger als dein Trainer. Wir geben sie nicht weiter und nutzen sie nicht für Werbung. Deine Einträge kannst du jederzeit selbst löschen.</Text>
      <Text style={[s.small, { marginTop: 8 }]}>Für die Löschung deines Kontos oder eine Auskunft schreib an info@prime-athlete.ch. Verantwortlich: Andreas Brandenberger, Prime Athlete Performance.</Text>
      <View style={{ height: 12 }} />
      <Btn testID="datenschutz-link" small ghost icon="document-text" label="Datenschutzerklärung" onPress={() => Linking.openURL("https://paperformance.ch/policies/privacy-policy")} />
    </Card>
  );
}

function Konto({ session, profile }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState(""), [mail, setMail] = useState(""), [pw, setPw] = useState("");
  const [msg, setMsg] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const submit = async () => {
    setMsg(""); setErr("");
    const m = mail.trim().toLowerCase();
    if (mode === "register" && !name.trim()) return setErr("Bitte gib deinen Namen ein.");
    if (!/^\S+@\S+\.\S+$/.test(m)) return setErr("Bitte gib eine gültige E-Mail-Adresse ein.");
    if (pw.length < 8) return setErr("Das Passwort braucht mindestens 8 Zeichen.");
    setBusy(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email: m, password: pw });
      if (error) setErr(authMsg(error)); else setPw("");
    } else {
      const { data, error } = await supabase.auth.signUp({ email: m, password: pw, options: { data: { name: name.trim().slice(0, 80) } } });
      if (error) setErr(authMsg(error));
      else { setPw(""); if (!data.session) { setMode("login"); setMsg("Fast geschafft: Wir haben dir eine E-Mail geschickt. Bestätige den Link darin und melde dich dann hier an."); } }
    }
    setBusy(false);
  };
  if (session) return (
    <>
      <H2 a="DEIN" b="KONTO" />
      <Card>
        <Text testID="konto-name" style={s.title}>{(profile && profile.name) || "Angemeldet"}</Text>
        <Text style={s.small}>{session.user.email}</Text>
        <Text testID="konto-status" style={[s.small, { marginTop: 8, color: C.lime }]}>
          {!profile ? "Profil wird geladen …" : profile.role === "trainer" ? "Du bist als Trainer angemeldet." : profile.active ? "Dein Konto ist freigeschaltet." : "Dein Konto wartet auf die Freischaltung durch Andy. Dein Essen kannst du schon jetzt eintragen."}
        </Text>
        <View style={{ height: 14 }} />
        <Btn testID="logout-btn" ghost icon="log-out" label="Abmelden" onPress={() => supabase.auth.signOut()} />
      </Card>
      {profile && profile.role === "trainer" ? <Kunden /> : null}
      <Datenschutz />
    </>
  );
  return (
    <>
      <H2 a="DEIN" b="KONTO" />
      <Card>
        <Text style={s.p}>{mode === "login" ? "Melde dich an, damit dein Essen in deinem Konto gespeichert wird und Andy dich begleiten kann." : "Leg dein Konto an. Andy schaltet deinen persönlichen Bereich danach frei."}</Text>
        {mode === "register" ? (<>
          <Text style={s.label}>Vorname und Name</Text>
          <TextInput testID="login-name" style={s.input} value={name} onChangeText={setName} placeholder="Vorname Name" placeholderTextColor={C.mute} autoComplete="name" />
        </>) : null}
        <Text style={s.label}>E-Mail</Text>
        <TextInput testID="login-mail" style={s.input} value={mail} onChangeText={setMail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" placeholder="name@beispiel.ch" placeholderTextColor={C.mute} />
        <Text style={s.label}>Passwort</Text>
        <TextInput testID="login-pw" style={s.input} value={pw} onChangeText={setPw} secureTextEntry autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="Mindestens 8 Zeichen" placeholderTextColor={C.mute} />
        {err ? <Text testID="login-fehler" style={[s.small, { marginTop: 10, color: "#ff5a4d" }]}>{err}</Text> : null}
        {msg ? <Text testID="login-msg" style={[s.small, { marginTop: 10, color: C.lime }]}>{msg}</Text> : null}
        <View style={{ height: 14 }} />
        <Btn testID="login-btn" icon={mode === "login" ? "log-in" : "person-add"} label={busy ? "Einen Moment …" : mode === "login" ? "Anmelden" : "Konto anlegen"} onPress={busy ? () => {} : submit} />
        <View style={{ height: 10 }} />
        <Btn testID="login-wechsel" ghost label={mode === "login" ? "Neues Konto anlegen" : "Ich habe schon ein Konto"} onPress={() => { setMode(mode === "login" ? "register" : "login"); setErr(""); setMsg(""); }} />
      </Card>
      <Card>
        <Text style={s.title}>Fragen zum Konto?</Text>
        <Text style={s.small}>Schreib Andy per WhatsApp.</Text>
        <View style={{ height: 12 }} />
        <Btn testID="konto-whatsapp" ghost icon="logo-whatsapp" label="Per WhatsApp schreiben" onPress={() => Linking.openURL(WA)} />
      </Card>
      <Datenschutz />
    </>
  );
}

export default function App() {
  const [tab, setTab] = useState("start");
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const uid = session ? session.user.id : null;
  const loadProfile = () => {
    if (!uid) return setProfile(null);
    supabase.from("profiles").select("id,name,role,active,kcal_goal").eq("id", uid).maybeSingle().then(({ data }) => setProfile(data || null));
  };
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session || null)).catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_e, sess) => setSession(sess || null));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => { loadProfile(); }, [uid]);
  return (
    <View style={s.page}>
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
        {tab === "essen" && <Essen session={session} profile={profile} reloadProfile={loadProfile} />}
        {tab === "konto" && <Konto session={session} profile={profile} />}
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
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#000", alignItems: "center" },
  root: { flex: 1, width: "100%", maxWidth: 560, backgroundColor: C.bg },
  header: { paddingTop: 58, paddingHorizontal: 16, paddingBottom: 10, backgroundColor: "#000" },
  logo: { width: 190, height: 74 },
  heroBox: { minHeight: 520, justifyContent: "flex-end", marginBottom: 12, borderRadius: 16, borderWidth: 1, borderColor: C.lime, overflow: "hidden", backgroundColor: "#000" },
  heroImg: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" },
  heroFade: {},
  heroShade: { padding: 16, paddingTop: 8, backgroundColor: "rgba(10,11,9,0.72)" },
  flyer: { width: "100%", height: "auto", aspectRatio: 900 / 1122 },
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
