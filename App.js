import { useState, useEffect, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { View, Text as OriginalText, ScrollView, Linking, StyleSheet, Platform } from "react-native";
import { LanguageContext, useLanguage, translate, Text, TextInput, Pressable, Image } from "./i18n";
import { englishArticleBody } from "./article-translations";
import { Ionicons } from "@expo/vector-icons";
import { ARTICLES, PLANS, OFFERS, GROUPS } from "./data";
import { LUNCHES, DINNERS } from "./meal-plans";
import { GYM_GROUPS } from "./gym-exercises";
import { supabase } from "./supabase";
import {FoodCapture,NutritionInsights} from "./NutritionExtras";
import TrainingStudio from "./TrainingStudio";
import {RecipePlanner,MobilityTools} from "./WellnessStudio";

const C = { bg: "#0a0b09", card: "#14160f", ink: "#f4f6ee", mute: "#a2a894", line: "#2a2e22", lime: "#c8f52c", on: "#0a0b09" };
const whatsapp = lang => "https://wa.me/41763388153?text=" + encodeURIComponent(translate("Hallo Andy, ich interessiere mich für dein Online-Training.", lang));
const SHOP = "https://www.prime-athlete.ch";
// Use the existing store booking product, so both entry points use the same slot inventory.
const bookingURL = (lang, trial = false) => "https://paperformance.ch" + (lang === "en" ? "/en" : "") + (trial ? "/pages/termin-buchen#probetraining" : "/products/termin-buchen-60-minuten");
const TABS = [["start", "Start", "home"], ["artikel", "Artikel", "newspaper"], ["plaene", "Pläne", "barbell"], ["essen", "Essen", "restaurant"], ["buchen", "Buchen", "calendar"], ["konto", "Konto", "person"]];
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

const LIVE_FIRST_DAY = "2027-01-06";
const coursePageURL = (lang, handle) => "https://paperformance.ch" + (lang === "en" ? "/en" : "") + "/pages/" + handle;
const liveTrainingURL = lang => coursePageURL(lang, "live-training");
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
  const lang = useLanguage();
  const wa = "https://wa.me/41763388153?text=" + encodeURIComponent(translate("Hallo Andy, ich interessiere mich für das Training für: ", lang) + translate(g.title,lang) + ".");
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

function BookingCard({ compact = false }) {
  const lang = useLanguage();
  const en = lang === "en";
  const [error, setError] = useState(false);
  const open = async (trial = false) => {
    setError(false);
    try { await Linking.openURL(bookingURL(lang, trial)); }
    catch { setError(true); }
  };
  return (
    <Card style={{ borderColor: C.lime }}>
      <Text style={s.kicker}>{en ? "BOOK ONLINE" : "ONLINE BUCHEN"}</Text>
      <Text style={s.title}>{en ? "In-person 1:1 training & coaching" : "1:1 Training & Beratung vor Ort"}</Text>
      <OriginalText style={[s.price, { marginVertical: 6 }]}>CHF 80 / 60 {en ? "min" : "Min."}</OriginalText>
      <Text style={s.p}>{en ? "Choose an available date, time, type of training and your preferred location. Book on paperformance.ch with no membership." : "Wähle einen freien Tag, eine Uhrzeit, deine Trainingsart und deinen Wunschort. Buchung auf paperformance.ch, ohne Abo."}</Text>
      <View style={{ height: 12 }} />
      <Btn testID={compact ? "konto-booking-website" : "booking-website"} icon="calendar" label={en ? "View times & book" : "Freie Termine buchen"} onPress={() => open(false)} />
      {!compact && <>
        <View style={{ height: 10 }} />
        <Btn testID="booking-trial" ghost icon="chatbubble-ellipses" label={en ? "Request a trial session" : "Probetraining anfragen"} onPress={() => open(true)} />
      </>}
      <Text style={[s.small, { marginTop: 10 }]}>{en ? "The website opens in your browser. Availability and checkout are handled by the same booking system as on the website." : "Die Website öffnet sich im Browser. Freie Zeiten und Bezahlung laufen über dasselbe Buchungssystem wie auf der Website."}</Text>
      {error && <Text style={[s.small, { color: RED, marginTop: 8 }]}>{en ? "The booking page could not be opened. Please try again." : "Die Buchungsseite konnte nicht geöffnet werden. Bitte versuche es nochmals."}</Text>}
    </Card>
  );
}
function KidsBoxingBooking() {
  const lang = useLanguage();
  const en = lang === "en";
  const [error, setError] = useState(false);
  const days = [
    { id: "wed", label: en ? "Wednesday" : "Mittwoch", location: "Rümlang" },
    { id: "sat", label: en ? "Saturday" : "Samstag", location: "Rümlang" },
  ];
  const ask = async day => {
    setError(false);
    const message = en
      ? "Hi Andy, I'd like to ask about a place in kids boxing on " + day.label + " from 14:30 to 15:30 (CHF 15 per session)."
      : "Hallo Andy, ich möchte einen Platz im Kinderboxen am " + day.label + " von 14:30 bis 15:30 Uhr (CHF 15 pro Training) anfragen.";
    try { await Linking.openURL("https://wa.me/41763388153?text=" + encodeURIComponent(message)); }
    catch { setError(true); }
  };
  return (
    <Card>
      <Text style={s.kicker}>{en ? "GROUP TRAINING · IN PERSON" : "GRUPPENTRAINING · VOR ORT"}</Text>
      <Text style={s.title}>{en ? "Kids boxing · ages 5+" : "Kinderboxen · ab 5 Jahren"}</Text>
      <OriginalText style={[s.price, { marginVertical: 6 }]}>{en ? "CHF 15 per session" : "CHF 15 pro Training"}</OriginalText>
      {days.map(day => <View key={day.id} style={[s.listRow, { flexDirection: "column", alignItems: "stretch" }]}>
        <Text style={s.title}>{day.label} · 14:30–15:30 {en ? "" : "Uhr"}</Text>
        <Text style={s.small}>{day.location}</Text>
        <View style={{height: 10}} />
        <Btn testID={"kids-boxing-" + day.id} icon="logo-whatsapp" ghost label={en ? "Request a place" : "Platz anfragen"} onPress={() => ask(day)} />
      </View>)}
      <View style={{ height: 8 }} />
      <Btn testID="kids-boxing-details" icon="information-circle" ghost label={en ? "Course details on the website" : "Kursdetails auf der Website"} onPress={async () => { setError(false); try { await Linking.openURL(coursePageURL(lang, "kinderboxen-ruemlang")); } catch { setError(true); } }} />
      <Text style={[s.small, {marginTop: 8}]}>{en ? "Andy confirms availability and participation. No payment or reservation is made by the app." : "Andy bestätigt die Verfügbarkeit und Teilnahme. Die Anfrage reserviert noch keinen Platz."}</Text>
      {error && <Text style={[s.small, {color: RED, marginTop: 8}]}>{en ? "The link could not be opened. Please try again." : "Der Link konnte nicht geöffnet werden. Bitte versuche es nochmals."}</Text>}
    </Card>
  );
}

function SelfDefenceBooking() {
  const lang = useLanguage();
  const en = lang === "en";
  const [error, setError] = useState(false);
  const courses = [
    {
      id: "kids", title: en ? "Kids self-defence · ages 5–10" : "Kinder-Selbstverteidigung · 5–10 Jahre",
      time: en ? "Wednesday · 13:30–14:30 · from 6 Jan 2027" : "Mittwoch · 13:30–14:30 · ab 6. Januar 2027",
      handle: "selbstverteidigung-kinder-ruemlang",
      message: en ? "Hi Andy, I'd like to ask about a place in kids self-defence on Wednesday 13:30–14:30 in Rümlang (CHF 15 per session)." : "Hallo Andy, ich möchte einen Platz in der Kinder-Selbstverteidigung am Mittwoch von 13:30 bis 14:30 Uhr in Rümlang (CHF 15 pro Training) anfragen."
    },
    {
      id: "women", title: en ? "Women's self-defence · ages 16+" : "Frauen-Selbstverteidigung · ab 16 Jahren",
      time: en ? "Saturday · 11:00–12:00" : "Samstag · 11:00–12:00 Uhr",
      handle: "selbstverteidigung-frauen-ruemlang",
      message: en ? "Hi Andy, I'd like to ask about a place in women's self-defence on Saturday 11:00–12:00 in Rümlang (CHF 15 per session)." : "Hallo Andy, ich möchte einen Platz in der Frauen-Selbstverteidigung am Samstag von 11:00 bis 12:00 Uhr in Rümlang (CHF 15 pro Training) anfragen."
    }
  ];
  const open = async url => {
    setError(false);
    try { await Linking.openURL(url); } catch { setError(true); }
  };
  return (
    <Card>
      <Text style={s.kicker}>{en ? "GROUP TRAINING · IN PERSON" : "GRUPPENTRAINING · VOR ORT"}</Text>
      <Text style={s.title}>{en ? "Self-defence in Rümlang" : "Selbstverteidigung in Rümlang"}</Text>
      <OriginalText style={[s.price, { marginVertical: 6 }]}>{en ? "CHF 15 per session" : "CHF 15 pro Training"}</OriginalText>
      <Text style={s.small}>Moving Dance · Glattalstrasse 232 · 8153 Rümlang</Text>
      {courses.map(course => <View key={course.id} style={[s.listRow, { flexDirection: "column", alignItems: "stretch" }]}>
        <Text style={s.title}>{course.title}</Text>
        <Text style={s.small}>{course.time}</Text>
        <View style={{ height: 10 }} />
        <Btn testID={"self-defence-ask-" + course.id} icon="logo-whatsapp" label={en ? "Request a place" : "Platz anfragen"} onPress={() => open("https://wa.me/41763388153?text=" + encodeURIComponent(course.message))} />
        <View style={{ height: 8 }} />
        <Btn testID={"self-defence-details-" + course.id} icon="information-circle" ghost label={en ? "Course details on the website" : "Kursdetails auf der Website"} onPress={() => open(coursePageURL(lang, course.handle))} />
      </View>)}
      <Text style={[s.small, { marginTop: 8 }]}>{en ? "Andy confirms availability and participation. No payment or reservation is made by the app." : "Andy bestätigt die Verfügbarkeit und Teilnahme. Die Anfrage reserviert noch keinen Platz."}</Text>
      {error && <Text style={[s.small, { color: RED, marginTop: 8 }]}>{en ? "The link could not be opened. Please try again." : "Der Link konnte nicht geöffnet werden. Bitte versuche es nochmals."}</Text>}
    </Card>
  );
}

// One-off boxing trial: hide once the session has ended (Zurich local time).
function BoxingTrialButton() {
  const lang = useLanguage();
  const en = lang === "en";
  if (Date.now() >= Date.parse("2026-12-30T15:30:00+01:00")) return null;
  const message = en
    ? "Hi Andy, I'd like to request a place at the boxing trial session in Rümlang on Wednesday, 30 December 2026, 14:30–15:30 (CHF 15)."
    : "Hallo Andy, ich möchte einen Platz beim Box-Schnuppertraining in Rümlang am Mittwoch, 30. Dezember 2026, 14:30–15:30 Uhr (CHF 15) anfragen.";
  return <Card style={{ borderColor: C.lime, marginTop: 10 }}>
    <Text style={s.kicker}>{en ? "BOXING TRIAL SESSION · IN PERSON" : "SCHNUPPERTRAINING BOXEN · VOR ORT"}</Text>
    <Text style={s.title}>{en ? "Wednesday, 30 December 2026" : "Mittwoch, 30. Dezember 2026"}</Text>
    <Text style={[s.p, {marginVertical: 6}]}>{en ? "14:30–15:30 · Rümlang · CHF 15 · Beginners welcome" : "14:30–15:30 Uhr · Rümlang · CHF 15 · Keine Vorkenntnisse nötig"}</Text>
    <Btn testID="boxing-trial-dec30" icon="logo-whatsapp" label={en ? "30 Dec: Request a place" : "30.12. – Platz anfragen"} onPress={() => Linking.openURL("https://wa.me/41763388153?text=" + encodeURIComponent(message))} />
    <Text style={[s.small, {marginTop: 8}]}>{en ? "Andy confirms your place." : "Andy bestätigt deinen Platz."}</Text>
  </Card>;
}

function Booking() {
  const lang = useLanguage();
  return <>
    <Text style={[s.h1, { marginVertical: 12 }]}>{lang === "en" ? "Book a session" : "Termin buchen"}</Text>
    <BoxingTrialButton />
    <BookingCard />
    <KidsBoxingBooking />
    <SelfDefenceBooking />
    <Card>
      <Text style={s.title}>{lang === "en" ? "Online training" : "Online-Training"}</Text>
      <Text style={s.p}>{lang === "en" ? "Online personal training CHF 40 / 60 min. Live group training starts 6 January 2027, CHF 5 per session." : "Online Personal Training CHF 40 / 60 Min. Live-Gruppentraining ab 6. Januar 2027 für CHF 5 pro Termin."}</Text>
      <View style={{height: 12}} />
      <Btn testID="booking-live-schedule" icon="calendar" label={lang === "en" ? "Live training dates & registration" : "Live-Termine & Anmeldung"} onPress={() => Linking.openURL(liveTrainingURL(lang))} />
      <View style={{height: 10}} />
      <Btn testID="booking-whatsapp" ghost icon="logo-whatsapp" label={lang === "en" ? "Message Andy" : "Andy per WhatsApp schreiben"} onPress={() => Linking.openURL(whatsapp(lang))} />
    </Card>
  </>;
}

function Start({ go }) {
  const lang = useLanguage();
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
          <Btn testID="cta-booking" icon="calendar" label={lang === "en" ? "Book a session" : "Termin buchen"} onPress={() => go("buchen")} />
          <View style={{ height: 10 }} />
          <Btn testID="cta-whatsapp" ghost icon="logo-whatsapp" label="Per WhatsApp anmelden" onPress={() => Linking.openURL(whatsapp(lang))} />
          <View style={{ height: 10 }} />
          <Btn testID="cta-plaene" ghost icon="barbell" label="Gratis-Pläne ansehen" onPress={() => go("plaene")} />
        </View>
      </View>

      <BoxingTrialButton />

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
            <Text style={s.small}>{o.title.startsWith("Live-Training") ? (lang === "en" ? "From 6 Jan 2027 · " + translate(o.detail, lang) : "Ab 6. Januar 2027 · " + o.detail) : o.detail}</Text>
          </View>
          <Text style={s.price}>{o.price}</Text>
        </Card>
      ))}
      <Text style={[s.small, { marginTop: 6 }]}>Diese Preise gelten für das Online-Angebot. Bezahlt wird direkt bei Andy, nicht in der App.</Text>

      <H2 a="LIVE" b="TRAININGS" />
      <Card style={{borderColor: C.lime}}>
        <Text style={s.title}>{lang === "en" ? "Online live training · CHF 5" : "Online live trainieren · CHF 5"}</Text>
        <Text style={[s.p, {marginVertical: 8}]}>{lang === "en" ? "Starts 6 January 2027. See current dates and register on the website." : "Start ab 6. Januar 2027. Aktuelle Termine und Anmeldung auf der Website."}</Text>
        <Btn testID="live-schedule" icon="calendar" label={lang === "en" ? "Dates & registration" : "Termine & anmelden"} onPress={() => Linking.openURL(liveTrainingURL(lang))} />
      </Card>

      <H2 a="SPORT" b="NAHRUNG" />
      <Card>
        <Text style={s.p}>Protein, Kreatin und Zubehör findest du im Shop von PRIME ATHLETE.</Text>
        <View style={{ height: 12 }} />
        <Btn testID="cta-shop" ghost icon="cart" label="Zum Shop" onPress={() => Linking.openURL(SHOP)} />
      </Card>

      <H2 a="DEIN" b="TRAINER" />
      <Card style={{ padding: 0, overflow: "hidden" }}>
        {lang === "en" ? <View style={{padding:16}}>
          <OriginalText style={s.title}>Andy Brandenberger</OriginalText>
          <OriginalText style={s.p}>Personal training · Athletic training · Boxing · Self-defence</OriginalText>
          <View style={{height:12}}/>
          <Btn testID="cta-trainer-en" label="Message Andy" icon="logo-whatsapp" onPress={()=>Linking.openURL(whatsapp(lang))} />
        </View> : <Image source={require("./assets/flyer.jpg")} style={s.flyer} resizeMode="cover" accessibilityLabel="Flyer von Prime Athlete Performance" />}
      </Card>
    </>
  );
}

const byDate = list => list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));

function Artikel({ trainer }) {
  const lang = useLanguage();
  const [open, setOpen] = useState(null);
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const load = async () => {
    let result = await supabase.from("articles").select("id,title,topic,body,date,status,title_en,body_en").order("date", { ascending: false });
    if (result.error) {
      // Compatibility with databases that have not yet added optional translations.
      result = await supabase.from("articles").select("id,title,topic,body,date,status").order("date", { ascending: false });
    }
    if (result.error) { setErr("Die neusten Artikel konnten nicht geladen werden."); setRows(null); }
    else { setErr(""); setRows(result.data || []); }
  };
  useEffect(() => { load(); }, [trainer]);
  const all = rows && rows.length ? rows : ARTICLES.map(x => ({ ...x, status: "veroeffentlicht" }));
  const pub = byDate(all.filter(x => x.status === "veroeffentlicht"));
  const drafts = trainer ? byDate(all.filter(x => x.status === "entwurf")) : [];
  const setStatus = async (x, status) => {
    const { error } = await supabase.from("articles").update({ status, date: status === "veroeffentlicht" ? dayKey(new Date()) : x.date }).eq("id", x.id);
    if (error) setErr("Das hat nicht geklappt. Bitte nochmal versuchen."); else { setOpen(null); load(); }
  };
  const remove = async x => {
    const { error } = await supabase.from("articles").delete().eq("id", x.id);
    if (error) setErr("Löschen hat nicht geklappt."); else { setOpen(null); load(); }
  };
  const a = all.find(x => x.id === open);
  const hasEnglish = x => typeof x.title_en === "string" && !!x.title_en.trim() && typeof x.body_en === "string" && !!x.body_en.trim();
  const articleTitle = x => lang === "en" && hasEnglish(x) ? x.title_en : translate(x.title,lang);
  const articleBody = x => lang === "en" ? (hasEnglish(x) ? x.body_en : englishArticleBody(x)) : null;
  const localBody = a ? articleBody(a) : null;
  if (a) return (
    <>
      <Btn testID="artikel-zurueck" ghost label="Zurück" onPress={() => setOpen(null)} />
      <Text style={[s.kicker, { marginTop: 18 }]}>{a.status === "entwurf" ? "ENTWURF · " : ""}{a.topic.toUpperCase()} · {fmtIso(a.date)}</Text>
      <OriginalText style={s.h1}>{articleTitle(a)}</OriginalText>
      {lang === "en" && !localBody ? <Text style={[s.small, { marginTop: 10 }]}>Dieser Artikel ist derzeit nur auf Deutsch verfügbar.</Text> : null}
      {(localBody || a.body).split("\n\n").map((p, i) => <OriginalText key={i} style={[s.p, { marginTop: 12 }]}>{p}</OriginalText>)}
      {trainer && rows ? (
        <View style={{ marginTop: 20 }}>
          {err ? <Text style={[s.small, { color: "#ff5a4d", marginBottom: 8 }]}>{err}</Text> : null}
          {a.status === "entwurf"
            ? <Btn testID="artikel-freigeben" icon="checkmark-circle" label="Freigeben" onPress={() => setStatus(a, "veroeffentlicht")} />
            : <Btn testID="artikel-zurueckziehen" ghost icon="eye-off" label="Zurückziehen" onPress={() => setStatus(a, "entwurf")} />}
          <View style={{ height: 10 }} />
          <Btn testID="artikel-loeschen" ghost icon="trash" label="Löschen" onPress={() => remove(a)} />
        </View>
      ) : null}
    </>
  );
  const item = x => (
    <Pressable key={x.id} testID={"artikel-" + x.id} accessibilityRole="button" accessibilityLabel={articleTitle(x)} onPress={() => setOpen(x.id)}>
      <Card style={x.status === "entwurf" ? { borderColor: "#ffc533" } : null}>
        <Text style={[s.kicker, x.status === "entwurf" && { color: "#ffc533" }]}>{x.status === "entwurf" ? "ENTWURF · " : ""}{x.topic.toUpperCase()} · {fmtIso(x.date)}</Text>
        <OriginalText style={s.title}>{articleTitle(x)}</OriginalText>
        <OriginalText style={s.small} numberOfLines={2}>{(articleBody(x) || x.body).split("\n\n")[0]}</OriginalText>
      </Card>
    </Pressable>
  );
  return (
    <>
      {drafts.length ? (<>
        <H2 a="WARTEN AUF" b="FREIGABE" />
        <Text style={[s.small, { marginBottom: 10 }]}>Nur du siehst Entwürfe. Öffne einen Entwurf und tippe auf «Freigeben».</Text>
        {drafts.map(item)}
      </>) : null}
      <H2 a="GRATIS" b="ARTIKEL" />
      {err && !open ? <Text style={[s.small, { marginBottom: 10 }]}>{err}</Text> : null}
      {pub.map(item)}
    </>
  );
}

const PLAN_VISUALS = {
  "Ganzkörper im Studio": {
    title: "Ganzkörper im Studio", icon: "barbell", type: "Krafttraining · Geräte",
    focus: ["Brust", "Rücken", "Schultern", "Beine", "Rumpf"],
    rows: ["Beine · Gesäss", "Brust · Trizeps", "Rücken · Bizeps", "Rücken · Bizeps", "Schultern · Trizeps", "Rumpf"],
    zones: ["chest", "back", "shoulders", "arms", "core", "legs"],
    rhythm: "2–3 Trainingstage pro Woche · je mindestens 1 Ruhetag dazwischen",
  },
  "Ganzkörper für Einsteiger, ohne Geräte": {
    title: "Zuhause ohne Geräte", icon: "home", type: "Ganzkörper · Einsteiger",
    focus: ["Beine", "Brust", "Rücken", "Rumpf"],
    rows: ["Beine · Gesäss", "Brust · Trizeps", "Beine · Gleichgewicht", "Rücken · Gesäss", "Rumpf"],
    zones: ["chest", "back", "arms", "core", "legs"],
    rhythm: "2–3 Trainingstage pro Woche · je mindestens 1 Ruhetag dazwischen",
  },
  "Box-Fitness für zuhause": {
    title: "Boxtraining zuhause", icon: "fitness", type: "Technik · Ausdauer · Koordination",
    focus: ["Schultern", "Arme", "Rumpf", "Beine"],
    rows: ["Aufwärmen · Kreislauf", "Schultern · Arme", "Beine · Rumpf", "Fussarbeit · Koordination", "Rumpf · Kondition", "Locker auslaufen"],
    zones: ["shoulders", "arms", "core", "legs"],
    rhythm: "6 Runden × 2 Min. · 1 Min. Pause zwischen den Runden",
  },
};

// Abstrahierte Körpergrafik: hervorgehobene Bereiche zeigen den Trainingsfokus,
// keine anatomische Detaildarstellung. Keine externen Bilder oder Abhängigkeiten.
function MuscleFigure({ zones, back }) {
  const base = "#43483c";
  const color = zone => zones.includes(zone) ? C.lime : base;
  const part = (key, x, y, w, h, tint, radius, deg = 0) => (
    <View key={key} style={{ position: "absolute", left: x, top: y, width: w, height: h, backgroundColor: tint,
      borderRadius: radius, transform: [{ rotate: deg + "deg" }] }} />
  );
  return (
    <View accessible={false} style={{ alignItems: "center", marginHorizontal: 3 }}>
      <View style={{ width: 76, height: 130, position: "relative" }}>
        {part("head", 29, 1, 18, 20, base, 9)}
        {part("neck", 33, 18, 10, 10, base, 3)}
        {part("arm1a", 7, 39, 12, 26, color("arms"), 6, 12)}
        {part("arm2a", 57, 39, 12, 26, color("arms"), 6, -12)}
        {part("arm1b", 4, 63, 10, 22, color("arms"), 5, 7)}
        {part("arm2b", 62, 63, 10, 22, color("arms"), 5, -7)}
        {part("shoulder1", 13, 26, 15, 16, color("shoulders"), 8, -12)}
        {part("shoulder2", 48, 26, 15, 16, color("shoulders"), 8, 12)}
        {part("torso", 24, 26, 28, 46, base, 9)}
        {part("upper1", 24, 27, 13, 19, color(back ? "back" : "chest"), 5, -8)}
        {part("upper2", 39, 27, 13, 19, color(back ? "back" : "chest"), 5, 8)}
        {part("core1", 28, 48, 9, 19, color(back ? "back" : "core"), 4)}
        {part("core2", 39, 48, 9, 19, color(back ? "back" : "core"), 4)}
        {part("hip", 24, 66, 28, 14, color("legs"), 6)}
        {part("thigh1", 23, 77, 14, 27, color("legs"), 6, 1)}
        {part("thigh2", 39, 77, 14, 27, color("legs"), 6, -1)}
        {part("calf1", 23, 102, 12, 23, color("legs"), 5)}
        {part("calf2", 41, 102, 12, 23, color("legs"), 5)}
        {part("foot1", 18, 124, 17, 5, base, 3)}
        {part("foot2", 41, 124, 17, 5, base, 3)}
      </View>
      <Text style={{ color: C.mute, fontSize: 10, fontWeight: "700" }}>{back ? "HINTEN" : "VORNE"}</Text>
    </View>
  );
}

const WEEKLY_PLANS = [
  {
    id: "kids-play", title: "Bewegung & Spiel für Kinder", label: "Ab 5 Jahren · Ohne Geräte · Spielerisch",
    description: "Drei kurze Bewegungseinheiten für Kinder im Primarschulalter, gemeinsam mit einer erwachsenen Person. Spass, Koordination und Selbstvertrauen stehen im Vordergrund. Die Aufgaben dürfen jederzeit vereinfacht werden.",
    childPlan: true,
    days: [
      { title: "Tierbewegungen & Balance", time: "10–15 Min.", icon: "paw", zones: [],
        exercises: [["Tierparade", "2 Min.", "Wie ein Bär auf allen vieren oder wie ein Pinguin watscheln."], ["Flamingo-Balance", "2 × 10 Sek. je Bein", "Ein Bein heben, bei Bedarf an einer Wand festhalten."], ["Frosch-Kniebeugen", "5–8 ×", "Wie ein Frosch in die Hocke gehen und wieder aufstehen. Kein Sprung nötig."], ["Spiegelspiel", "2 Min.", "Eine Person macht langsame Bewegungen vor, die andere macht sie nach."], ["Ruhig auslaufen", "2 Min.", "Locker gehen und etwas trinken."]] },
      { title: "Koordination & Reaktion", time: "10–15 Min.", icon: "walk", zones: [],
        exercises: [["Ampelspiel", "3 Min.", "Grün: gehen, Gelb: langsam, Rot: stehen bleiben."], ["Linienlauf", "2 Min.", "Auf einer gedachten Linie vorwärts gehen, mit Platz rundherum."], ["Rechts-links-Spiel", "2 Min.", "Abwechselnd die rechte und linke Hand oder den Fuss bewegen."], ["Schattenboxen ohne Kontakt", "3 × 20 Sek.", "Locker in die Luft bewegen, Abstand halten. Keine Partner- oder Kopftreffer."], ["Schultern ausschütteln", "1–2 Min.", "Locker werden und ruhig atmen."]] },
      { title: "Mut, Bewegung & Ruhe", time: "10–15 Min.", icon: "happy", zones: [],
        exercises: [["Wunschbewegung", "2 Min.", "Das Kind entscheidet, wie es sich bewegen möchte."], ["Wandstütz", "5–8 ×", "Hände an die Wand, langsam beugen und wieder strecken."], ["Schritt-Parcours", "3 Min.", "Über gedachte Linien steigen und um freie Stellen herumgehen."], ["Stopp-Spiel", "2 Min.", "Deutlich Stopp sagen, Abstand halten und Hilfe holen üben."], ["Entspannen", "2 Min.", "Bequem hinsetzen und gemeinsam ruhig atmen."]] },
    ],
    recovery: "Zwischen den Einheiten gern frei spielen, spazieren oder sich ausruhen. Kein Leistungsdruck, keine Zusatzgewichte und kein Körperkontakt beim Boxspiel. Wasserpausen jederzeit.",
  },
  {
    id: "home-5", title: "5-Tage-Plan für zuhause", label: "Ohne Geräte · Kraft & Kondition",
    description: "Fünf abwechslungsreiche Einheiten von etwa 15–30 Minuten. Samstag und Sonntag sind frei für Erholung oder lockere Bewegung.",
    days: [
      { title: "Ganzkörperkraft", time: "20–25 Min.", icon: "barbell", zones: ["legs", "chest", "core", "back"],
        exercises: [["Kniebeugen", "2–3 × 12", "Ruhig tiefgehen, Knie folgen den Zehen."], ["Liegestütze an der Wand oder am Boden", "2–3 × 8", "Körper in einer Linie halten."], ["Ausfallschritte rückwärts", "2 × 8 je Seite", "Kontrolliert absenken."], ["Rückenheben in Bauchlage", "2 × 10", "Brust nur leicht anheben."], ["Unterarmstütz", "2 × 20–30 Sek.", "Rumpf aktiv halten, gleichmässig atmen."]] },
      { title: "Ausdauer ohne Sprünge", time: "15–20 Min.", icon: "heart", zones: ["legs", "core", "shoulders"],
        exercises: [["Marschieren an Ort", "3 × 45 Sek.", "Arme locker mitschwingen."], ["Seitwärtsschritte", "3 × 45 Sek.", "Tempo angenehm wählen."], ["Knieheben im Stand", "3 × 30 Sek.", "Aufrecht bleiben."], ["Schattenboxen locker", "3 × 45 Sek.", "Nicht ruckartig durchstrecken."], ["Gehen zum Auslaufen", "3 Min.", "Atmung beruhigen."]] },
      { title: "Rumpf & Beweglichkeit", time: "15–20 Min.", icon: "body", zones: ["core", "back"],
        exercises: [["Käferübung (Dead Bug)", "2 × 8 je Seite", "Rücken ruhig auf der Unterlage halten."], ["Diagonalstrecken im Vierfüssler", "2 × 8 je Seite", "Hüfte stabil halten."], ["Seitstütz auf den Knien", "2 × 20 Sek. je Seite", "Schulter und Hüfte ausrichten."], ["Katzenbuckel und Pferderücken", "2 × 8", "Langsam im schmerzfreien Bereich."], ["Brustwirbelsäulen-Rotation", "2 × 6 je Seite", "Ohne Schwung bewegen."]] },
      { title: "Beine & Gesäss", time: "20–25 Min.", icon: "walk", zones: ["legs", "core"],
        exercises: [["Kniebeugen", "3 × 10", "Füsse flach am Boden."], ["Geteilte Kniebeugen", "2 × 8 je Seite", "Bei Bedarf an einer Wand abstützen."], ["Gesässbrücke", "3 × 12", "Becken kontrolliert heben."], ["Wadenheben", "2 × 15", "Langsam heben und senken."], ["Wandsitz", "2 × 20–30 Sek.", "Bequeme Tiefe wählen."]] },
      { title: "Oberkörper & Haltung", time: "20–25 Min.", icon: "fitness", zones: ["chest", "back", "shoulders", "arms", "core"],
        exercises: [["Liegestütze an der Wand oder am Boden", "3 × 8", "Ausatmen beim Hochdrücken."], ["Wandengel", "2 × 10", "Arme langsam auf und ab bewegen."], ["W-Heben in Bauchlage", "2 × 10", "Schulterblätter sanft zusammenführen."], ["Schultertippen im erhöhten Stütz", "2 × 8 je Seite", "Becken möglichst ruhig halten."], ["Diagonalstrecken im Vierfüssler", "2 × 8 je Seite", "Langsam und kontrolliert."]] },
    ],
    recovery: "Tag 6 und 7: Erholung, bei Lust Spaziergang oder sanfte Mobilität.",
  },
  {
    id: "women-week", title: "Wochenplan für Frauen", label: "Zuhause · Kraft, Stabilität & Wohlbefinden",
    description: "Sieben Tage mit Unterkörper, Oberkörper, Rumpf, Ausdauer, Ganzkörper, Beweglichkeit und aktiver Erholung. Ohne Geräte; für gesunde erwachsene Frauen, unabhängig vom Trainingsziel.",
    days: [
      { title: "Unterkörper & Gesäss", time: "20–25 Min.", icon: "walk", zones: ["legs", "core"],
        exercises: [["Kniebeugen", "2–3 × 12", "Rumpf stabil, Bewegungsumfang nach Können."], ["Ausfallschritte rückwärts", "2 × 8 je Seite", "Bei Bedarf leicht abstützen."], ["Gesässbrücke", "3 × 12", "Becken gleichmässig heben."], ["Seitliches Beinheben", "2 × 12 je Seite", "Hüfte ruhig halten."], ["Wadenheben", "2 × 15", "Langsam und kontrolliert."]] },
      { title: "Oberkörper & Haltung", time: "20–25 Min.", icon: "barbell", zones: ["chest", "back", "shoulders", "arms"],
        exercises: [["Wandliegestütze", "3 × 10", "Ellbogen leicht angewinkelt führen."], ["W-Heben in Bauchlage", "2 × 12", "Schulterblätter sanft aktivieren."], ["Wandengel", "2 × 10", "Arme ohne Druck hochführen."], ["Armkreisen im Stand", "2 × 30 Sek.", "Schultern locker halten."], ["Schultertippen im erhöhten Stütz", "2 × 8 je Seite", "Körper ruhig halten."]] },
      { title: "Rumpfstabilität", time: "15–20 Min.", icon: "body", zones: ["core", "back"],
        exercises: [["Käferübung (Dead Bug)", "2 × 8 je Seite", "Atmung ruhig, Bewegung kontrolliert."], ["Diagonalstrecken im Vierfüssler", "2 × 8 je Seite", "Hüfte stabil halten."], ["Unterarmstütz mit Knien am Boden", "2 × 20–30 Sek.", "Aktiv stützen und atmen."], ["Seitstütz auf den Knien", "2 × 15–20 Sek. je Seite", "Becken anheben, ohne zu verdrehen."], ["Katzenbuckel und Pferderücken", "2 × 8", "Langsam bewegen."]] },
      { title: "Gelenkschonende Ausdauer", time: "15–25 Min.", icon: "heart", zones: ["legs", "core"],
        exercises: [["Marschieren an Ort", "3 × 45 Sek.", "Locker beginnen."], ["Seitwärtsschritte mit Armbewegung", "3 × 45 Sek.", "Nicht springen."], ["Knieheben abwechselnd", "3 × 30 Sek.", "Aufrechter Oberkörper."], ["Seitliches Gehen", "3 × 45 Sek.", "In eigenem Tempo trainieren."], ["Lockeres Auslaufen", "3 Min.", "Ruhig atmen."]] },
      { title: "Ganzkörperkraft", time: "20–25 Min.", icon: "fitness", zones: ["legs", "core", "chest", "back", "arms"],
        exercises: [["Kniebeugen", "2–3 × 12", "Füsse geerdet, Bewegung sauber."], ["Liegestütze an der Wand oder am Boden", "2 × 8–10", "Körper gerade halten."], ["Gesässbrücke", "2 × 12", "Kontrolliert heben."], ["W-Heben in Bauchlage", "2 × 10", "Schultern nicht hochziehen."], ["Unterarmstütz", "2 × 20 Sek.", "Regelmässig atmen."]] },
      { title: "Beweglichkeit & Entspannung", time: "10–15 Min.", icon: "leaf", zones: ["back", "legs", "shoulders"],
        exercises: [["Katzenbuckel und Pferderücken", "2 × 8", "Sanft bewegen."], ["Hüftbeuger-Dehnung", "2 × 20 Sek. je Seite", "Ohne ins Hohlkreuz zu gehen."], ["Brustöffnung im Stand", "2 × 20 Sek.", "Schultern locker lassen."], ["Seitneigung im Stand", "2 × 20 Sek. je Seite", "Nur angenehm weit neigen."], ["Ruhige Bauchatmung", "2 Min.", "Entspannt ein- und ausatmen."]] },
      { title: "Aktive Erholung", time: "10–30 Min. optional", icon: "sunny", zones: [],
        exercises: [["Entspannter Spaziergang", "10–30 Min.", "Gerne auch draussen."], ["Sanftes Schulterkreisen", "1–2 Min.", "Locker und ohne Druck."], ["Lockere Fuss- und Hüftbewegungen", "2 Min.", "Bewegung geniessen."], ["Ruhige Atmung", "2 Min.", "Erholung hat Vorrang."]] },
    ],
    recovery: "Bei Schwangerschaft, nach der Geburt oder gesundheitlichen Beschwerden ist dieser allgemeine Wochenplan nicht automatisch geeignet. Lass dir einen individuell passenden Plan erstellen.",
  },
];

// Originale, abstrahierte Bewegungspiktogramme. Jede Figur zeigt nur eine
// beispielhafte Position, nicht den vollständigen Bewegungsablauf.
const KIDS_EXERCISES = [
  { name: "Marschieren", dose: "30 Sek.", cue: "Arme locker mitschwingen.", pose: "march", group: "In Bewegung kommen" },
  { name: "Sternschritte", dose: "6–10 ×", cue: "Seitlich treten, Arme heben, zurück.", pose: "star" },
  { name: "Armkreisen", dose: "5 je Richtung", cue: "Kleine, lockere Kreise.", pose: "arms" },
  { name: "Seitwärtsschritte", dose: "30 Sek.", cue: "Hin und zurück gehen.", pose: "side" },
  { name: "Knieheben", dose: "5 je Seite", cue: "Abwechselnd, nicht hüpfen.", pose: "march" },
  { name: "Frosch-Kniebeugen", dose: "5–8 ×", cue: "Füsse bleiben am Boden.", pose: "squat", group: "Kraft spielerisch" },
  { name: "Wandliegestütz", dose: "5–8 ×", cue: "An die Wand lehnen und wegdrücken.", pose: "wall" },
  { name: "Wadenheben", dose: "6–10 ×", cue: "An der Wand festhalten, Fersen heben.", pose: "tiptoe" },
  { name: "Gesässbrücke", dose: "5–8 ×", cue: "Auf dem Rücken, Hüfte langsam anheben.", pose: "bridge" },
  { name: "Bärenlauf", dose: "10–15 Sek.", cue: "Auf Händen und Füssen, langsam.", pose: "bear" },
  { name: "Flamingo", dose: "10 Sek. je Seite", cue: "Ein Bein heben, bei Bedarf festhalten.", pose: "balance", group: "Gleichgewicht & Koordination" },
  { name: "Linienlauf", dose: "30 Sek.", cue: "Auf einer gedachten Linie gehen.", pose: "line" },
  { name: "Diagonalstrecken", dose: "4 je Seite", cue: "Im Vierfüssler ein Arm und Gegenbein.", pose: "bird" },
  { name: "Kreuz-Tippen", dose: "5 je Seite", cue: "Hand zum gegenüberliegenden Knie.", pose: "cross" },
  { name: "Schattenboxen", dose: "20 Sek.", cue: "Nur in die freie Luft, ohne Kontakt.", pose: "box" },
  { name: "Stopp-Spiel", dose: "3 ×", cue: "Hand zeigen, Stopp sagen, Abstand.", pose: "stop", group: "Mut & Ruhe" },
  { name: "Katzenbuckel", dose: "5 ×", cue: "Auf allen vieren Rücken sanft runden.", pose: "cat" },
  { name: "Stern-Streckung", dose: "10 Sek.", cue: "Arme und Beine locker strecken.", pose: "star" },
  { name: "Schulterkreisen", dose: "5 je Richtung", cue: "Schultern langsam kreisen.", pose: "arms" },
  { name: "Ruhige Atmung", dose: "5 Atemzüge", cue: "Bequem sitzen, ruhig atmen.", pose: "sit" },
];

const KIDS_POSES = {
  // Kopf, Schultern, Hüfte, Ellbogen, Hände, Knie und Füsse.
  march: [[49,12],[48,27],[48,53],[30,39],[65,35],[22,30],[73,48],[32,70],[65,58],[30,90],[77,75]],
  star: [[49,12],[49,27],[49,53],[29,16],[69,16],[13,6],[85,6],[33,71],[65,71],[20,90],[78,90]],
  arms: [[49,12],[49,27],[49,53],[29,28],[69,28],[10,28],[88,28],[43,72],[55,72],[39,90],[59,90]],
  side: [[49,12],[49,27],[49,53],[32,38],[66,38],[22,46],[76,46],[32,71],[62,73],[16,89],[67,90]],
  squat: [[57,17],[53,31],[38,55],[70,34],[67,40],[86,32],[84,42],[62,62],[60,67],[59,89],[70,89]],
  wall: [[70,16],[61,30],[44,55],[79,38],[80,34],[92,42],[92,32],[29,73],[34,73],[18,90],[22,90]], 
  tiptoe: [[49,12],[49,27],[49,53],[65,31],[33,38],[88,32],[29,52],[43,72],[55,72],[43,86],[55,86]],
  bridge: [[14,78],[28,74],[53,53],[22,83],[26,85],[40,85],[41,86],[76,53],[78,59],[91,86],[89,86]],
  bear: [[77,47],[63,54],[30,48],[70,68],[59,72],[73,89],[64,89],[16,61],[22,63],[12,88],[26,88]],
  balance: [[49,12],[49,27],[49,53],[31,37],[66,37],[18,42],[80,42],[46,73],[70,63],[44,90],[54,80]],
  line: [[49,12],[49,27],[49,53],[34,34],[64,34],[19,39],[79,39],[46,72],[54,70],[48,91],[54,84]],
  bird: [[73,45],[63,51],[35,56],[71,70],[79,49],[73,89],[96,48],[31,73],[19,52],[45,88],[5,48]],
  cross: [[49,12],[49,27],[49,53],[39,43],[65,38],[67,59],[74,45],[41,73],[66,58],[39,90],[72,73]],
  box: [[46,12],[48,27],[45,53],[64,35],[34,38],[85,32],[45,21],[31,72],[64,72],[20,90],[75,90]],
  stop: [[49,12],[49,27],[49,53],[66,37],[34,35],[72,19],[28,49],[40,73],[58,73],[32,90],[67,90]],
  cat: [[76,61],[65,54],[32,52],[67,70],[60,72],[71,89],[62,89],[24,72],[36,72],[16,88],[40,88]],
  sit: [[49,17],[49,32],[49,62],[35,45],[63,45],[25,70],[73,70],[26,76],[73,76],[47,88],[51,88]]
};

function KidsFigure({ pose }) {
  const points = KIDS_POSES[pose] || KIDS_POSES.star;
  const bone = (a,b,key) => {
    const [x1,y1]=points[a], [x2,y2]=points[b];
    const dx=x2-x1, dy=y2-y1, len=Math.hypot(dx,dy);
    return <View key={key} style={{position:"absolute",left:(x1+x2-len)/2,top:(y1+y2-5)/2,width:len,height:5,borderRadius:4,backgroundColor:C.lime,transform:[{rotate:Math.atan2(dy,dx)*180/Math.PI+"deg"}]}}/>;
  };
  return <View accessible={false} style={{alignSelf:"center",width:100,height:98,position:"relative",overflow:"hidden"}}>
    <View style={{position:"absolute",left:8,right:8,top:91,height:2,backgroundColor:C.line}}/>
    {pose==="wall"&&<View style={{position:"absolute",left:94,top:13,height:78,width:3,backgroundColor:C.mute}}/>}
    {[[1,2],[1,3],[3,5],[1,4],[4,6],[2,7],[7,9],[2,8],[8,10],[0,1]].map(([a,b],i)=>bone(a,b,i))}
    <View style={{position:"absolute",left:points[0][0]-8,top:points[0][1]-8,width:16,height:16,borderRadius:8,backgroundColor:"#efc69f",borderWidth:1,borderColor:C.bg}}/>
  </View>;
}

function KidsExerciseCards() {
  const [done,setDone]=useState([]);
  return <Card>
    <Text style={s.kicker}>BEWEGUNGSSPIELE · AB 5 JAHREN</Text>
    <Text style={s.title}>20 Übungen zum Ausprobieren</Text>
    <Text style={s.small}>Für alle Kinder. Wählt gemeinsam 4–6 Übungen aus. Die Figuren zeigen eine beispielhafte Haltung. Spass und Bewegung zählen, nicht die Anzahl. Abhaken ist freiwillig.</Text>
    <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginTop:12,marginBottom:6}}>
      <Text style={{color:C.lime,fontWeight:"800"}}>{done.length} von 20 ausprobiert</Text>
      {done.length>0&&<Pressable accessibilityRole="button" onPress={()=>setDone([])}><Text style={{color:C.mute,fontSize:12}}>Zurücksetzen</Text></Pressable>}
    </View>
    <View style={{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"}}>
      {KIDS_EXERCISES.map((ex,i)=><View key={ex.name} style={{width:ex.group?"100%":"48.5%"}}>
        {ex.group&&<Text style={[s.kicker,{marginTop:14,marginBottom:7}]}>{ex.group.toUpperCase()}</Text>}
        <View style={{borderWidth:1,borderColor:done.includes(i)?C.lime:C.line,borderRadius:12,backgroundColor:C.bg,padding:9,marginBottom:8}}>
          <Text style={{color:C.mute,fontSize:11,fontWeight:"700"}}>ÜBUNG {i+1}</Text>
          <KidsFigure pose={ex.pose}/>
          <Text style={{color:C.ink,fontWeight:"800",fontSize:15}}>{ex.name}</Text>
          <Text style={{color:C.lime,fontWeight:"700",fontSize:13,marginVertical:4}}>{ex.dose}</Text>
          <Text style={{color:C.mute,fontSize:12,lineHeight:17}}>{ex.cue}</Text>
          <Pressable accessibilityRole="checkbox" accessibilityLabel={ex.name+" ausprobiert"} accessibilityState={{checked:done.includes(i)}} onPress={()=>setDone(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])} style={{flexDirection:"row",alignItems:"center",marginTop:8,paddingVertical:6}}>
            <Ionicons name={done.includes(i)?"checkmark-circle":"ellipse-outline"} color={C.lime} size={21}/>
            <Text style={{color:C.ink,fontSize:12,marginLeft:5}}>Ausprobiert</Text>
          </Pressable>
        </View>
      </View>)}
    </View>
    <Text style={s.small}>Mit Aufsicht, in sicherer Umgebung, ohne Zusatzgewichte, ohne Körperkontakt und ohne Zeitdruck. Pausen, Trinken und freies Spielen gehören dazu.</Text>
  </Card>;
}

function WeeklyPlan({ plan }) {
  const [open, setOpen] = useState(0);
  return (
    <Card>
      <View style={{ padding: 12, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 12, marginBottom: 12 }}>
        <Text style={s.kicker}>{plan.label.toUpperCase()}</Text>
        <Text style={{ fontWeight: "900", color: C.ink, fontSize: 22, marginVertical: 6 }}>{plan.title}</Text>
        <Text style={s.small}>{plan.description}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
          {plan.days.map((d, i) => (
            <Pressable key={d.title} accessibilityRole="button" accessibilityLabel={(plan.childPlan ? "Einheit " : "Tag ") + (i + 1) + ": " + d.title}
              accessibilityState={{ selected: open === i }} onPress={() => setOpen(open === i ? -1 : i)}
              style={{ backgroundColor: open === i ? C.lime : C.card, borderColor: C.line, borderWidth: 1, paddingVertical: 8, paddingHorizontal: 10, marginRight: 5, marginBottom: 5, borderRadius: 8 }}>
              <Text style={{ fontSize: 13, color: open === i ? C.on : C.ink, fontWeight: "800" }}>{plan.childPlan ? "EINHEIT" : "TAG"} {i + 1}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {plan.days.map((day, index) => (
        <View key={day.title} style={{ marginBottom: 8, borderWidth: 1, borderColor: C.line, borderRadius: 11, overflow: "hidden" }}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === index }}
            accessibilityLabel={(plan.childPlan ? "Einheit " : "Tag ") + (index + 1) + " " + day.title} onPress={() => setOpen(open === index ? -1 : index)}
            style={{ flexDirection: "row", padding: 11, alignItems: "center", backgroundColor: C.bg }}>
            <View style={{ height: 35, width: 35, borderRadius: 8, backgroundColor: C.lime, alignItems: "center", justifyContent: "center", marginRight: 9 }}>
              <Text style={{ fontWeight: "900", color: C.on, fontSize: 18 }}>{index + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.title, { marginBottom: 1 }]}>{day.title}</Text>
              <Text style={s.small}>{day.time}</Text>
            </View>
            <Ionicons name={open === index ? "chevron-up" : "chevron-down"} size={20} color={C.lime} />
          </Pressable>
          {open === index ? (
            <View style={{ padding: 12 }}>
              {day.zones.length > 0 ? (
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                  <MuscleFigure zones={day.zones} />
                  <MuscleFigure zones={day.zones} back />
                </View>
              ) : <View style={{ alignItems: "center", marginBottom: 10 }}><Ionicons name={day.icon} size={44} color={C.lime} /></View>}
              {day.exercises.map(([name, dosage, cue], i) => (
                <View key={name} style={[s.planRow, { alignItems: "flex-start" }]}>
                  <Text style={{ color: C.lime, width: 18, fontWeight: "800", marginTop: 2 }}>{i + 1}</Text>
                  <View style={{ flex: 1, paddingRight: 5 }}>
                    <Text style={[s.p, { fontWeight: "700" }]}>{name}</Text>
                    <Text style={{ fontSize: 12, lineHeight: 17, color: C.mute }}>{cue}</Text>
                  </View>
                  <Text style={[s.p, { maxWidth: 92, textAlign: "right", color: C.lime, fontWeight: "700" }]}>{dosage}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ))}
      <Text style={[s.small, { marginTop: 7 }]}>{plan.recovery}</Text>
      <Text style={[s.small, { marginTop: 8 }]}>{plan.childPlan ? "Eine erwachsene Person bleibt dabei. Beginnt locker, schafft genügend freien Platz und macht jederzeit Pausen. Bei Schmerzen, Schwindel oder Unwohlsein sofort aufhören." : "Beginne mit 3–5 Minuten lockerem Aufwärmen. Pausiere zwischen Kraftsätzen 60–90 Sekunden und zwischen Ausdauerintervallen nach Bedarf. Starte mit weniger Sätzen, wenn du neu einsteigst. Höre bei Schmerzen, Schwindel oder Unwohlsein auf."}</Text>
      <Pressable accessibilityRole="link" onPress={() => Linking.openURL("https://www.who.int/europe/news-room/fact-sheets/item/physical-activity")}>
        <Text style={{ color: C.lime, fontSize: 12, marginTop: 8 }}>Allgemeine Bewegungsempfehlungen der WHO</Text>
      </Pressable>
    </Card>
  );
}

const PLAN_CATEGORIES = [
  { id: "kids", title: "Für Kinder", detail: "Spiel, Koordination & Selbstvertrauen · ab 5 Jahren", icon: "happy", existing: [], weeks: ["kids-play"] },
  { id: "home", title: "Zuhause", detail: "Ohne Geräte", icon: "home", existing: ["Ganzkörper für Einsteiger, ohne Geräte"], weeks: ["home-5"] },
  { id: "women", title: "Für Frauen", detail: "Kraft & Wohlbefinden", icon: "heart", existing: [], weeks: ["women-week"] },
  { id: "gym", title: "Ganzkörper im Gym", detail: "Gerätetraining", icon: "barbell", existing: ["Ganzkörper im Studio"], weeks: [] },
  { id: "combat", title: "Kampfsport", detail: "Box-Fitness & Kondition", icon: "fitness", existing: ["Box-Fitness für zuhause"], weeks: [] },
];

function GymExerciseLibrary() {
  const lang = useLanguage();
  const en = lang === "en";
  const [open, setOpen] = useState(null);
  const pick = pair => pair[en ? 1 : 0];
  return (
    <View testID="gym-exercise-library">
      <H2 a={en ? "GYM" : "GYM"} b={en ? "EXERCISES" : "ÜBUNGEN"} />
      <Text style={[s.small, { marginBottom: 12 }]}>{en
        ? "48 exercise options by muscle group. Choose a suitable selection, not all exercises in one session. Start with light weights and 1–2 sets, and progress to 2–3 sets as tolerated. Repetitions for unilateral movements are per side."
        : "48 Übungsvarianten nach Muskelgruppe. Wähle passende Übungen, nicht alle in einer Einheit. Beginne mit leichtem Gewicht und 1–2 Sätzen, steigere bei Bedarf auf 2–3 Sätze. Einseitige Übungen gelten pro Seite."}</Text>
      {GYM_GROUPS.map(group => (
        <Card key={group.id}>
          <Pressable testID={"gym-group-" + group.id} accessibilityRole="button"
            accessibilityLabel={pick(group.name)} accessibilityState={{ expanded: open === group.id }}
            onPress={() => setOpen(current => current === group.id ? null : group.id)}
            style={{ flexDirection: "row", alignItems: "center", paddingVertical: 4 }}>
            <View style={{ flex: 1 }}>
              <OriginalText style={s.title}>{pick(group.name)}</OriginalText>
              <OriginalText style={s.small}>{group.exercises.length} {en ? "exercises" : "Übungen"}</OriginalText>
            </View>
            <Ionicons name={open === group.id ? "chevron-up" : "chevron-down"} size={22} color={C.lime} />
          </Pressable>
          {open === group.id && (
            <View style={{ marginTop: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "center", marginBottom: 10 }}>
                <MuscleFigure zones={group.zones} /><MuscleFigure zones={group.zones} back />
              </View>
              {group.exercises.map(([deName, enName, deCue, enCue, reps], i) => (
                <View key={deName} style={[s.planRow, { alignItems: "flex-start" }]}>
                  <OriginalText style={{ color: C.lime, width: 22, fontWeight: "800" }}>{i + 1}</OriginalText>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <OriginalText style={[s.p, { fontWeight: "700" }]}>{en ? enName : deName}</OriginalText>
                    <OriginalText style={s.small}>{en ? enCue : deCue}</OriginalText>
                  </View>
                  <OriginalText style={[s.p, { color: C.lime, fontWeight: "700", textAlign: "right", maxWidth: 84 }]}>{reps.endsWith(" s") ? reps.replace(" s", en ? " sec" : " Sek.") : reps + (en ? " reps" : " Wdh.")}</OriginalText>
                </View>
              ))}
            </View>
          )}
        </Card>
      ))}
      <OriginalText style={[s.small, { marginTop: 6 }]}>{en
        ? "Warm up before training. Rest 60–120 seconds between sets (longer if needed). Ask a trainer to show you unfamiliar exercises. Stop if you feel pain, dizziness or discomfort."
        : "Wärme dich vor dem Training auf. Pausiere 60–120 Sekunden zwischen den Sätzen, bei Bedarf länger. Lass dir unbekannte Übungen von einem Trainer zeigen. Bei Schmerzen, Schwindel oder Unwohlsein sofort aufhören."}</OriginalText>
    </View>
  );
}

function Plaene({scope}) {
  const lang=useLanguage();
  const [category, setCategory] = useState(null);
  const chosen = PLAN_CATEGORIES.find(item => item.id === category);
  const visiblePlans = chosen ? PLANS.filter(p => chosen.existing.includes(p.title)) : [];
  const visibleWeeks = chosen ? WEEKLY_PLANS.filter(plan => chosen.weeks.includes(plan.id)) : [];
  return (
    <>
      <H2 a="GRATIS" b="PLÄNE" />
      <TrainingStudio key={scope} lang={lang} scope={scope}/>
      <MobilityTools key={"mobility-"+scope} lang={lang} scope={scope}/>
      <Text style={[s.small, { marginBottom: 14 }]}>Wähle deinen Trainingsbereich und starte in deinem eigenen Tempo.</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 8 }}>
        {PLAN_CATEGORIES.map(item => (
          <Pressable key={item.id} testID={"plan-kategorie-" + item.id} accessibilityRole="button"
            accessibilityLabel={item.title} accessibilityState={{ selected: category === item.id }}
            onPress={() => setCategory(item.id)}
            style={({ pressed }) => ({ width: item.id === "kids" ? "100%" : "48.5%", borderRadius: 14, backgroundColor: category === item.id ? C.lime : C.card,
              borderColor: category === item.id ? C.lime : C.line, borderWidth: 1, padding: 13, marginBottom: 10, minHeight: 112, opacity: pressed ? 0.8 : 1 })}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 9 }}>
              <Ionicons name={item.icon} size={27} color={category === item.id ? C.on : C.lime} />
              <Ionicons name="chevron-forward" size={18} color={category === item.id ? C.on : C.mute} />
            </View>
            <Text style={{ color: category === item.id ? C.on : C.ink, fontWeight: "900", fontSize: 17 }}>{item.title}</Text>
            <Text style={{ color: category === item.id ? C.on : C.mute, fontSize: 12, marginTop: 3 }}>{item.detail}</Text>
          </Pressable>
        ))}
      </View>
      {chosen ? <Text style={[s.title, { marginBottom: 12 }]}>{chosen.title} · Trainingspläne</Text> : null}
      {visiblePlans.map(p => {
        const visual = PLAN_VISUALS[p.title];
        return (
          <Card key={p.title}>
            {visual ? (
              <View style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, marginBottom: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 9 }}>
                  <Ionicons name={visual.icon} size={22} color={C.lime} style={{ marginRight: 8 }} />
                  <Text style={[s.kicker, { flex: 1 }]}>{visual.type.toUpperCase()}</Text>
                </View>
                <Text style={{ color: C.ink, fontSize: 22, fontWeight: "900", marginBottom: 8 }}>{visual.title}</Text>
                <Text style={s.small}>{p.sub}</Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 10 }}>
                  <View style={{ flexDirection: "row", marginRight: 9, marginBottom: 8 }}>
                    <MuscleFigure zones={visual.zones} />
                    <MuscleFigure zones={visual.zones} back />
                  </View>
                  <View style={{ flex: 1, minWidth: 103, marginBottom: 8 }}>
                    <Text style={[s.kicker, { marginBottom: 5 }]}>TRAININGSFOKUS</Text>
                    {visual.focus.map(group => (
                      <View key={group} style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                        <View style={{ width: 7, height: 7, backgroundColor: C.lime, borderRadius: 4, marginRight: 6 }} />
                        <Text style={{ color: C.ink, fontSize: 13, flex: 1 }}>{group}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <Text style={{ color: C.mute, fontSize: 11, marginBottom: 10 }}>Schematische Muskelgruppen · Limette = Trainingsfokus</Text>
                <View style={{ borderTopColor: C.line, borderTopWidth: 1, paddingTop: 9, flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="calendar" size={17} color={C.lime} style={{ marginRight: 7 }} />
                  <Text style={[s.small, { flex: 1 }]}>{visual.rhythm}</Text>
                </View>
              </View>
            ) : (
              <>
                <Text style={s.title}>{p.title}</Text>
                <Text style={[s.small, { marginBottom: 10 }]}>{p.sub}</Text>
              </>
            )}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }}>
              <Text style={s.kicker}>ÜBUNG</Text>
              <Text style={s.kicker}>{p.title === "Box-Fitness für zuhause" ? "DAUER" : "SÄTZE × WDH."}</Text>
            </View>
            {p.rows.map(([n, v], i) => (
              <View key={n} style={[s.planRow, { alignItems: "center" }]}>
                <View style={{ width: 24, height: 24, borderWidth: 1, borderColor: C.line, borderRadius: 8, alignItems: "center", justifyContent: "center", marginRight: 8 }}>
                  <Text style={{ color: C.lime, fontSize: 12, fontWeight: "800" }}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1, paddingRight: 7 }}>
                  <Text style={s.p}>{n}</Text>
                  {visual?.rows[i] ? <Text style={{ color: C.mute, fontSize: 12, lineHeight: 17 }}>{visual.rows[i]}</Text> : null}
                </View>
                <Text style={[s.p, { color: C.lime, fontWeight: "700", maxWidth: 94, textAlign: "right" }]}>{v}</Text>
              </View>
            ))}
            <View style={{ marginTop: 8, flexDirection: "row", alignItems: "flex-start" }}>
              <Ionicons name="information-circle" size={18} color={C.lime} style={{ marginRight: 7, marginTop: 2 }} />
              <Text style={[s.small, { flex: 1 }]}>{p.note}</Text>
            </View>
          </Card>
        );
      })}
      {category === "gym" ? <GymExerciseLibrary /> : null}
      {category === "kids" ? <KidsExerciseCards /> : null}
      {visibleWeeks.length > 0 ? <H2 a="DEIN" b={category === "kids" ? "SPIELPLAN" : "WOCHENPLAN"} /> : null}
      {visibleWeeks.map(plan => <WeeklyPlan key={plan.id} plan={plan} />)}
      <Text style={s.small}>{category === "kids" ? "Die Kinderübungen sind allgemeine Spielideen ab 5 Jahren mit erwachsener Aufsicht. Bei Beschwerden oder Unsicherheit klärt die Eignung vorher ärztlich ab." : category ? "Die Pläne sind allgemeine Vorschläge für gesunde Erwachsene. Bei Beschwerden oder Unsicherheit kläre das Training vorher ärztlich ab." : "Wähle einen altersgerechten Trainingsbereich. Die Übungen für Kinder finden mit erwachsener Aufsicht statt."}</Text>
    </>
  );
}

const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n >= 0 ? n : 0; };
const EMPTY = { name: "", kcal: "", p: "", c: "", f: "" };

const BREAKFASTS = [
  { day: "Montag", title: "Rührei mit Avocado", icon: "🍳", ingredients: ["2 Eier", "¼ Avocado", "Cherrytomaten", "1 Scheibe Vollkornbrot"], kcal: 340, protein: 18, prep: "Eier verquirlen und in einer beschichteten Pfanne stocken lassen. Mit Avocado, Tomaten und Brot servieren." },
  { day: "Dienstag", title: "Beeren-Protein-Bowl", icon: "🍓", ingredients: ["200 g laktosefreier Skyr", "100 g Beeren", "30 g Haferflocken"], kcal: 290, protein: 25, prep: "Skyr in eine Schüssel geben, Beeren und Haferflocken darauf verteilen." },
  { day: "Mittwoch", title: "Gemüseomelette", icon: "🍄", ingredients: ["2 Eier", "100 g Eiklar", "Pilze", "Spinat", "1 TL Olivenöl"], kcal: 270, protein: 27, prep: "Pilze und Spinat im Öl kurz anbraten. Eier und Eiklar verquirlen, dazugeben und vollständig stocken lassen." },
  { day: "Donnerstag", title: "Protein-Porridge", icon: "🥣", ingredients: ["40 g Haferflocken", "20 g Proteinpulver", "½ Banane", "Wasser", "Zimt"], kcal: 285, protein: 21, prep: "Haferflocken mit Wasser köcheln lassen. Proteinpulver nach dem Kochen einrühren und mit Banane und Zimt garnieren." },
  { day: "Freitag", title: "Lachs-Frühstück", icon: "🥪", ingredients: ["1 Scheibe Vollkornbrot", "60 g Räucherlachs", "1 gekochtes Ei", "Gurke"], kcal: 280, protein: 22, prep: "Brot mit Gurke und Lachs belegen. Das gekochte Ei dazu servieren." },
  { day: "Samstag", title: "Protein-Pancakes", icon: "🥞", ingredients: ["1 Ei", "½ Banane", "30 g Haferflocken", "20 g Proteinpulver"], kcal: 310, protein: 26, prep: "Banane zerdrücken, mit Ei, Haferflocken und Proteinpulver vermengen. Bei Bedarf etwas Wasser dazugeben. Kleine Pancakes in einer beschichteten Pfanne auf beiden Seiten durchbacken." },
  { day: "Sonntag", title: "Italienisches Frühstück", icon: "🍅", ingredients: ["60 g Mozzarella", "Tomaten", "Basilikum", "1 Ei", "1 Scheibe Vollkornbrot"], kcal: 350, protein: 23, prep: "Mozzarella und Tomaten aufschneiden, mit Basilikum anrichten. Mit gekochtem Ei und Vollkornbrot geniessen." },
];

const BREAKFAST_IMAGES = [
  require("./assets/breakfast-day-1.jpg"),
  require("./assets/breakfast-day-2.jpg"),
  require("./assets/breakfast-day-3.jpg"),
  require("./assets/breakfast-day-4.jpg"),
  require("./assets/breakfast-day-5.jpg"),
  require("./assets/breakfast-day-6.jpg"),
  require("./assets/breakfast-day-7.jpg"),
];

const LUNCH_IMAGES = [
  require("./assets/lunch-day-1.jpg"),
  require("./assets/lunch-day-2.jpg"),
  require("./assets/lunch-day-3.jpg"),
  require("./assets/lunch-day-4.jpg"),
  require("./assets/lunch-day-5.jpg"),
  require("./assets/lunch-day-6.jpg"),
  require("./assets/lunch-day-7.jpg"),
];
const DINNER_IMAGES = [
  require("./assets/dinner-day-1.jpg"),
  require("./assets/dinner-day-2.jpg"),
  require("./assets/dinner-day-3.jpg"),
  require("./assets/dinner-day-4.jpg"),
  require("./assets/dinner-day-5.jpg"),
  require("./assets/dinner-day-6.jpg"),
  require("./assets/dinner-day-7.jpg"),
];

function MealPlan({ recipes, images, title, description, id, openLabel, closeLabel, sources = false }) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);
  const toggle = () => { setExpanded(v => !v); setSelected(null); };
  return (
    <Card>
      <Text style={s.kicker}>REZEPTIDEEN · 7 TAGE</Text>
      <Text style={[s.title, { fontSize: 20, marginTop: 4 }]}>{title}</Text>
      <Text style={[s.small, { marginTop: 6, marginBottom: 12 }]}>{description}</Text>
      <Btn testID={id + "-wochenplan"} icon={expanded ? "chevron-up" : "restaurant"} ghost={expanded} label={expanded ? closeLabel : openLabel} onPress={toggle} />
      {expanded ? <>
        <Text style={[s.small, { marginTop: 12, marginBottom: 8 }]}>Wähle einen Tag für Zutaten und Zubereitung. Die Angaben sind ungefähre Richtwerte pro Portion.</Text>
        {recipes.map((recipe, index) => {
          const open = selected === index;
          return <View key={recipe.day} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 10 }}>
            <Pressable testID={id + "-tag-" + index} accessibilityRole="button" accessibilityLabel={recipe.day + ": " + recipe.title} accessibilityState={{ expanded: open }} onPress={() => setSelected(open ? null : index)} style={[s.row, { alignItems: "center" }]}>
              <Image source={images[index]} style={{ width: 76, height: 58, borderRadius: 9, marginRight: 10 }} resizeMode="cover" accessibilityLabel={recipe.title + " (Beispielbild)"} />
              <View style={{ flex: 1 }}>
                <Text style={s.kicker}>{recipe.day}</Text>
                <Text style={s.title}>{recipe.title}</Text>
                <Text style={[s.small, { color: C.lime }]}>Ca. {recipe.kcal} kcal · {recipe.protein} g Eiweiss</Text>
              </View>
              <Ionicons name={open ? "chevron-up" : "chevron-down"} size={20} color={C.lime} />
            </Pressable>
            {open ? <View style={{ paddingTop: 10, paddingLeft: 4 }}>
              <Image source={images[index]} style={{ width: "100%", aspectRatio: 1.45, borderRadius: 12, marginBottom: 12 }} resizeMode="cover" accessibilityLabel={recipe.title + " (Beispielbild)"} />
              <Text style={s.kicker}>ZUTATEN · 1 PORTION</Text>
              {recipe.ingredients.map(ingredient => <Text key={ingredient} style={[s.p, { marginTop: 3 }]}>• {ingredient}</Text>)}
              <Text style={[s.kicker, { marginTop: 12 }]}>ZUBEREITUNG</Text>
              <Text style={[s.p, { marginTop: 4 }]}>{recipe.prep}</Text>
            </View> : null}
          </View>;
        })}
        <Text style={[s.small, { marginTop: 8 }]}>Die Fotos zeigen Serviervorschläge. Die Nährwerte sind Schätzungen und hängen von Produkt und Portionsgrösse ab. Passe die Mengen deinem Hunger, Training und persönlichen Bedarf an. Die Ideen sind kein individuelles Ernährungsprogramm und keine Tagesvorgabe. Ergänze Mahlzeiten oder Zwischenmahlzeiten nach deinem Bedarf.</Text>
        {sources ? <Text style={[s.small, { marginTop: 8 }]}>Nährwertbasis: <Text style={{ color: C.lime }} accessibilityRole="link" onPress={() => Linking.openURL("https://www.blv.admin.ch/de/schweizer-naehrwertdatenbank")}>Schweizer Nährwertdatenbank (BLV), V7.1</Text>. Wraps und Soba gemäss beispielhaften Produktangaben.</Text> : null}
      </> : null}
    </Card>
  );
}

// Illustrate the published bilingual Christmas article without duplicating its recipes.
const CHRISTMAS_PHOTOS = [
  { heading: /^(?:VORSPEISE|STARTER|APPETI[ZS]ER)\b/i, source: require("./assets/christmas-starter.jpg"), de: "Randensalat mit Hüttenkäse und Baumnüssen", en: "Beetroot salad with cottage cheese and walnuts" },
  { heading: /^(?:HAUPTGANG|MAIN COURSE|MAIN DISH|MAIN)\b/i, source: require("./assets/christmas-main.jpg"), de: "Rosmarin-Poulet mit Ofenkartoffeln und Wintergemüse", en: "Rosemary chicken with roast potatoes and winter vegetables" },
  { heading: /^(?:DESSERT|NACHSPEISE)\b/i, source: require("./assets/christmas-dessert.jpg"), de: "Bratapfel mit Zimtquark und Baumnüssen", en: "Baked apple with cinnamon quark and walnuts" },
];

function ChristmasMenuBody({ body, en }) {
  const sections = body.split(/\n+(?=\s*(?:VORSPEISE|HAUPTGANG|DESSERT|NACHSPEISE|STARTER|APPETI[ZS]ER|MAIN COURSE|MAIN DISH|MAIN)\b)/i);
  return <>
    {sections.map((section, i) => {
      const photo = CHRISTMAS_PHOTOS.find(item => item.heading.test(section.trim()));
      const paragraphs = section.split(/\n\n+/);
      return <View key={i} style={{ marginTop: 12 }}>
        {photo && <Image source={photo.source} testID={"christmas-photo-" + CHRISTMAS_PHOTOS.indexOf(photo)} style={{ width: "100%", aspectRatio: 4 / 5, borderRadius: 12, marginBottom: 10 }} resizeMode="cover"
          accessibilityLabel={(en ? photo.en : photo.de) + (en ? " (serving suggestion)" : " (Serviervorschlag)")} />}
        {paragraphs.map((paragraph, j) => <OriginalText key={j} style={[s.p, { marginTop: j ? 12 : 0 }]}>{paragraph}</OriginalText>)}
      </View>;
    })}
    <OriginalText style={[s.small, { marginTop: 12 }]}>{en ? "Illustrations are serving suggestions." : "Bilder sind Serviervorschläge."}</OriginalText>
  </>;
}

function ChristmasMenu() {
  const lang = useLanguage();
  const en = lang === "en";
  const [expanded, setExpanded] = useState(false);
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const load = async () => {
    setLoading(true); setError(false);
    try {
      const { data, error } = await supabase.from("articles")
        .select("title,body,title_en,body_en")
        .eq("id", "weihnachtsmenu-fitness-2026")
        .eq("status", "veroeffentlicht").maybeSingle();
      if (error || !data) setError(true);
      else setArticle(data);
    } catch (_) { setError(true); }
    finally { setLoading(false); }
  };
  const toggle = () => {
    if (!expanded) { setArticle(null); load(); }
    setExpanded(!expanded);
  };
  return <Card style={{ borderColor: C.lime }}>
    <OriginalText style={s.kicker}>{en ? "CHRISTMAS SPECIAL · 3 COURSES" : "WEIHNACHTS-SPECIAL · 3 GÄNGE"}</OriginalText>
    <OriginalText style={[s.title, { fontSize: 20, marginTop: 4 }]}>{en ? "Christmas menu for fitness enthusiasts" : "Weihnachtsmenü für Fitnessbegeisterte"}</OriginalText>
    <OriginalText style={[s.small, { marginTop: 6, marginBottom: 12 }]}>{en ? "A festive starter, main course and dessert with ingredients, instructions and nutrition facts." : "Festliche Vorspeise, Hauptgang und Dessert mit Zutaten, Zubereitung und Nährwerten."}</OriginalText>
    <Btn testID="weihnachtsmenu-oeffnen" icon={expanded ? "chevron-up" : "gift"} ghost={expanded}
      label={en ? (expanded ? "Close Christmas menu" : "Open Christmas menu") : (expanded ? "Weihnachtsmenü schliessen" : "Weihnachtsmenü öffnen")} onPress={toggle} />
    {expanded && <View testID="weihnachtsmenu-inhalt" style={{ marginTop: 6 }}>
      {loading && <OriginalText style={[s.small, { marginTop: 12 }]}>{en ? "Loading menu…" : "Menü wird geladen…"}</OriginalText>}
      {error && <>
        <OriginalText style={[s.small, { marginVertical: 12 }]}>{en ? "The menu could not be loaded. Please try again." : "Das Menü konnte nicht geladen werden. Bitte versuche es nochmals."}</OriginalText>
        <Btn small ghost label={en ? "Try again" : "Erneut laden"} onPress={load} />
      </>}
      {article && (en && !article.body_en ? <OriginalText style={s.small}>The English version is not available yet.</OriginalText> : <ChristmasMenuBody body={en ? article.body_en : article.body} en={en} />)}
    </View>}
  </Card>;
}

// Uses conservative adult estimates; no profile lookup, persistence, or network access.
const MACRO_ACTIVITY = Object.freeze({ sedentary: 1.2, light: 1.375, moderate: 1.55, high: 1.725, veryHigh: 1.9 });
const MACRO_EMPTY = { sex: "", age: "", height: "", weight: "", activity: "", training: "", goal: "", eligibility: "" };
function macroNumber(value) {
  const raw = String(value ?? "").trim();
  return /^\d+(?:[.,]\d{1,2})?$/.test(raw) ? Number(raw.replace(",", ".")) : NaN;
}
function calculateMacro(form) {
  const age = macroNumber(form.age), height = macroNumber(form.height), weight = macroNumber(form.weight);
  if (!Number.isFinite(age) || age < 1 || !Number.isInteger(age)) return { error: "age" };
  if (age < 18) return { error: "minor" };
  if (age > 80) return { error: "age" };
  if (!["female", "male"].includes(form.sex)) return { error: "sex" };
  if (!Number.isFinite(height) || height < 120 || height > 230 || !Number.isFinite(weight) || weight < 35 || weight > 250) return { error: "body" };
  if (!Object.prototype.hasOwnProperty.call(MACRO_ACTIVITY, form.activity)) return { error: "activity" };
  if (!["none", "endurance", "strength"].includes(form.training)) return { error: "training" };
  if (!["maintain", "loss", "gain"].includes(form.goal)) return { error: "goal" };
  if (form.eligibility !== "healthy") return { error: "eligibility" };
  const bmi = weight / (height / 100) ** 2;
  if (bmi < 16 || bmi > 40 || (form.goal === "loss" && bmi < 18.5)) return { error: "individual" };
  const rmr = 10 * weight + 6.25 * height - 5 * age + (form.sex === "male" ? 5 : -161);
  const expenditure = rmr * MACRO_ACTIVITY[form.activity];
  const adjustment = form.goal === "loss" ? -Math.min(500, 0.15 * expenditure) : form.goal === "gain" ? Math.min(500, 0.10 * expenditure) : 0;
  // Never round a loss target below estimated resting expenditure.
  const calories = Math.max(Math.ceil(rmr), Math.round(expenditure + adjustment));
  if (calories < 1200 || calories > 6000) return { error: "individual" };
  const proteinRate = form.training === "strength" || form.goal === "gain" || form.goal === "loss" ? 1.8 : form.training === "endurance" ? 1.4 : 1.0;
  const protein = Math.round(weight * proteinRate), fat = Math.round(calories * 0.25 / 9);
  const remaining = calories - 4 * protein - 9 * fat;
  if (remaining < 0 || remaining / calories < 0.20) return { error: "individual" };
  const carbs = Math.round(remaining / 4);
  const total = 4 * protein + 9 * fat + 4 * carbs;
  return { calories, protein, fat, carbs, total, rmr: Math.round(rmr), expenditure: Math.round(expenditure), adjustment: calories - Math.round(expenditure), factor: MACRO_ACTIVITY[form.activity], proteinRate, lowCarbs: carbs < 100, noStrength: form.goal === "gain" && form.training !== "strength" };
}

function MacroCalculator({ onApply }) {
  const lang = useLanguage();
  const en = lang === "en";
  const tr = (de, eng) => en ? eng : de;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(MACRO_EMPTY);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [sourceError, setSourceError] = useState(false);
  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setResult(null);
    setError("");
  };
  const reset = () => { setForm(MACRO_EMPTY); setResult(null); setError(""); setSourceError(false); };
  const toggle = () => { if (open) reset(); setOpen(!open); };
  const calculate = () => {
    const data = calculateMacro(form);
    setResult(data.error ? null : data);
    setError(data.error || "");
  };
  const errors = {
    age: tr("Bitte gib ein ganzzahliges Alter von 18 bis 80 Jahren an.", "Enter a whole-number age from 18 to 80 years."),
    minor: tr("Dieser Rechner ist nur für Erwachsene ab 18. Für Kinder und Jugendliche ist eine individuelle Beratung empfohlen.", "This calculator is only for adults aged 18+. Children and teenagers need age-appropriate professional advice."),
    sex: tr("Bitte wähle die passende Rechenvariante für die Formel.", "Select a calculation variant for the equation."),
    body: tr("Bitte prüfe Grösse (120–230 cm) und Gewicht (35–250 kg).", "Check your height (120–230 cm) and weight (35–250 kg)."),
    activity: tr("Bitte wähle dein Aktivitätsniveau.", "Select your activity level."),
    training: tr("Bitte wähle deine Trainingsart.", "Select your training type."),
    goal: tr("Bitte wähle dein Ziel.", "Select your goal."),
    eligibility: tr("Der Rechner ist für gesunde Erwachsene bestimmt. Wenn das nicht auf dich zutrifft, lass dich individuell beraten.", "This tool is for healthy adults. If this does not apply to you, seek individual professional advice."),
    individual: tr("Diese Kombination liegt ausserhalb des vorsichtigen Schätzbereichs. Bitte lass deinen Energie- und Nährstoffbedarf individuell beurteilen.", "This combination is outside the conservative estimate range. Seek an individual assessment of your energy and nutrient needs.")
  };
  const field = (key, label, example, kb) => <View style={{ marginBottom: 2 }}>
    <Text style={s.label}>{label}</Text>
    <TextInput testID={"macro-" + key} accessibilityLabel={label} style={s.input} placeholder={example}
      placeholderTextColor={C.mute} keyboardType={kb} value={form[key]} maxLength={7}
      onChangeText={value => update(key, value)} />
  </View>;
  const choices = (key, label, options) => <View>
    <Text style={s.label}>{label}</Text>
    <Chips testID={"macro-" + key} options={options} value={form[key]} onChange={value => update(key, value)} />
  </View>;
  const link = async url => { setSourceError(false); try { await Linking.openURL(url); } catch { setSourceError(true); } };
  return <Card style={{ borderColor: C.lime }}>
    <Text style={s.kicker}>{tr("ERNÄHRUNG · RECHNER", "NUTRITION · CALCULATOR")}</Text>
    <Text style={s.title}>{tr("Makronährstoff-Rechner", "Macronutrient calculator")}</Text>
    <Text style={[s.p, { marginBottom: 12 }]}>{tr("Schätze deinen Energiebedarf und die Verteilung von Eiweiss, Fett und Kohlenhydraten.", "Estimate your energy needs and how much protein, fat and carbohydrate this could include.")}</Text>
    <Pressable testID="macro-toggle" accessibilityRole="button" accessibilityLabel={open ? tr("Rechner schliessen", "Close calculator") : tr("Rechner öffnen", "Open calculator")} accessibilityState={{ expanded: open }}
      onPress={toggle} style={[s.btn, open && s.btnGhost]}>
      <Ionicons name={open ? "chevron-up" : "calculator"} size={20} color={open ? C.lime : C.on} style={{ marginRight: 8 }} />
      <Text style={[s.btnText, open && { color: C.ink }]}>{open ? tr("Rechner schliessen", "Close calculator") : tr("Rechner öffnen", "Open calculator")}</Text>
    </Pressable>
    {open && <View style={{ marginTop: 14 }}>
      <Text style={s.small}>{tr("Nur für gesunde Erwachsene ab 18. Keine Diätvorgabe. Bei Schwangerschaft, Stillzeit, diagnostizierten Erkrankungen oder aktueller/früherer Essstörung ist eine individuelle medizinische oder ernährungsfachliche Beratung nötig.", "For healthy adults aged 18+ only. Not a diet prescription. Seek individual medical or dietetic advice if pregnant, breastfeeding, living with a diagnosed condition, or with a current or previous eating disorder.")}</Text>
      {choices("eligibility", tr("Eignung", "Suitability"), [["healthy", tr("Gesund, erwachsen, keine Ausschlussgründe", "Healthy adult, no exclusions")], ["unsure", tr("Nein / nicht sicher", "No / not sure")]])}
      {choices("sex", tr("Geschlecht (Formel-Variante)", "Sex (equation variant)"), [["female", tr("Weiblich", "Female")], ["male", tr("Männlich", "Male")]])}
      {field("age", tr("Alter (Jahre)", "Age (years)"), "35", "number-pad")}
      {field("height", tr("Grösse (cm)", "Height (cm)"), "175", "decimal-pad")}
      {field("weight", tr("Gewicht (kg)", "Weight (kg)"), "75", "decimal-pad")}
      {choices("activity", tr("Aktivität inklusive Training", "Activity including training"), [
        ["sedentary", tr("Überwiegend sitzend · 1,2", "Mostly seated · 1.2")],
        ["light", tr("Leicht aktiv · 1,375", "Lightly active · 1.375")],
        ["moderate", tr("Mässig aktiv · 1,55", "Moderately active · 1.55")],
        ["high", tr("Sehr aktiv · 1,725", "Very active · 1.725")],
        ["veryHigh", tr("Extrem aktiv · 1,9", "Exceptionally active · 1.9")]
      ])}
      <Text style={s.small}>{tr("Berücksichtige Alltag, Beruf und Training zusammen. Training nicht doppelt einrechnen.", "Include daily movement, work and training together. Do not count exercise twice.")}</Text>
      {choices("training", tr("Trainingsart", "Training type"), [
        ["none", tr("Kein regelmässiges Training", "No regular training")],
        ["endurance", tr("Ausdauertraining", "Endurance training")],
        ["strength", tr("Krafttraining / gemischt", "Strength / mixed training")]
      ])}
      {choices("goal", tr("Ziel", "Goal"), [
        ["maintain", tr("Gewicht halten", "Maintain weight")],
        ["loss", tr("Gewicht reduzieren", "Reduce weight")],
        ["gain", tr("Muskelaufbau", "Build muscle")]
      ])}
      <View style={{ height: 12 }} />
      <Btn testID="macro-calculate" icon="calculator" label={tr("Bedarf berechnen", "Calculate needs")} onPress={calculate} />
      <View style={{ height: 8 }} />
      <Btn testID="macro-reset" ghost small icon="refresh" label={tr("Eingaben zurücksetzen", "Reset inputs")} onPress={reset} />
      {!!error && <Text testID="macro-error" accessibilityRole="alert" style={[s.small, { color: RED, marginTop: 10 }]}>{errors[error]}</Text>}
      {result && <View testID="macro-result" style={{ marginTop: 18, padding: 12, borderWidth: 1, borderColor: C.line, borderRadius: 12 }}>
        <Text style={s.kicker}>{tr("DEIN GESCHÄTZTER TAGESBEDARF", "YOUR ESTIMATED DAILY TARGET")}</Text>
        <OriginalText testID="macro-kcal" style={[s.kcalBig, { fontSize: 38, lineHeight: 45 }]}>{result.calories} kcal</OriginalText>
        <Text style={s.small}>{tr("Ruheumsatz", "Resting energy")} {result.rmr} kcal · {tr("Gesamtumsatz", "Total expenditure")} {result.expenditure} kcal</Text>
        <Text style={[s.small, { marginBottom: 10 }]}>{tr("Zielanpassung", "Goal adjustment")}: {result.adjustment > 0 ? "+" : ""}{result.adjustment} kcal</Text>
        {[
          ["protein", tr("Eiweiss", "Protein"), result.protein, 4, C.lime],
          ["fat", tr("Fett", "Fat"), result.fat, 9, "#ffc533"],
          ["carbs", tr("Kohlenhydrate", "Carbohydrates"), result.carbs, 4, "#9fd4ff"]
        ].map(([key, label, grams, rate, colour]) => <View key={key} style={{ marginBottom: 12 }}>
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <Text style={s.p}>{label}</Text>
            <OriginalText testID={"macro-result-" + key} style={s.macro}>{grams} g</OriginalText>
          </View>
          <View style={s.bar}><View style={[s.barFill, { backgroundColor: colour, width: Math.min(100, grams * rate / result.total * 100) + "%" }]} /></View>
          <Text style={s.small}>{grams * rate} kcal · {Math.round(grams * rate / result.total * 100)}%</Text>
        </View>)}
        <Text style={s.small}>{tr("Makrosumme", "Macro energy total")}: {result.total} kcal. {tr("Rundungsdifferenzen möglich.", "Small rounding differences are possible.")}</Text>
        {result.lowCarbs && <Text style={[s.small, { color: "#ffc533", marginTop: 8 }]}>{tr("Der Kohlenhydratanteil ist vergleichsweise niedrig. Bitte prüfe die Verteilung mit einer Fachperson.", "The carbohydrate amount is relatively low. Review your distribution with a nutrition professional.")}</Text>}
        {result.noStrength && <Text style={[s.small, { color: "#ffc533", marginTop: 8 }]}>{tr("Mehr Energie allein baut nicht automatisch Muskeln auf. Krafttraining und Erholung sind wichtig.", "Extra energy alone does not automatically build muscle. Resistance training and recovery matter.")}</Text>}
        <Text style={[s.small, { marginTop: 8 }]}>{tr("Das sind Schätzwerte. Sie werden nicht automatisch ins Ernährungstagebuch übernommen.", "These are estimates. They are not automatically copied to your food diary.")}</Text>
        {onApply && <View style={{marginTop:12}}><Btn testID="macro-diary-apply" small ghost label={tr("Als freiwillige Ziele übernehmen","Use as optional diary targets")} onPress={()=>onApply(result)}/></View>}
      </View>}
      <Text style={[s.title, { marginTop: 18 }]}>{tr("So wird gerechnet", "How it is calculated")}</Text>
      <Text style={s.small}>{tr("Ruheumsatz nach Mifflin-St Jeor: 10 × kg + 6,25 × cm − 5 × Alter; bei männlicher Variante +5, bei weiblicher −161 kcal. Gesamtumsatz = Ruheumsatz × geschätzter Aktivitätsfaktor.", "Mifflin-St Jeor resting energy: 10 × kg + 6.25 × cm − 5 × age; add 5 for the male variant or subtract 161 for the female variant. Total expenditure = resting energy × estimated activity factor.")}</Text>
      <Text style={[s.small, { marginTop: 7 }]}>{tr("Das Ziel bleibt bei Gewichtserhalt gleich. Bei Gewichtsreduktion 15% weniger, maximal 500 kcal und nicht unter Ruheumsatz; bei Muskelaufbau 10% mehr, maximal 500 kcal.", "Maintenance uses total expenditure. Weight reduction uses 15% less, capped at 500 kcal and not below resting energy; muscle gain uses 10% more, capped at 500 kcal.")}</Text>
      <Text style={[s.small, { marginTop: 7 }]}>{tr("Eiweiss: 1,0 g/kg ohne Training, 1,4 g/kg bei Ausdauer, 1,8 g/kg für Krafttraining oder Gewichts-/Muskelziel. Fett: ca. 25% der Zielenergie (9 kcal/g). Kohlenhydrate: verbleibende kcal ÷ 4. Eiweiss liefert ebenfalls 4 kcal/g.", "Protein: 1.0 g/kg without regular training, 1.4 g/kg for endurance, 1.8 g/kg for strength training or a weight-reduction/muscle-gain goal. Fat: about 25% of target energy (9 kcal/g). Carbohydrate: remaining calories ÷ 4. Protein also provides 4 kcal/g.")}</Text>
      <Text style={[s.small, { marginTop: 7 }]}>{tr("Zur Einordnung: EFSA nennt 0,83 g Eiweiss/kg als Referenzzufuhr für gesunde Erwachsene und 20–35% Energie aus Fett. ISSN nennt 1,4–2,0 g Eiweiss/kg für die meisten regelmässig Trainierenden. Dieser Rechner verwendet bewusst einfache Startwerte in diesen Bereichen.", "For context: EFSA gives a protein reference intake of 0.83 g/kg for healthy adults and a fat range of 20–35% of energy. ISSN gives 1.4–2.0 g protein/kg for most people who exercise regularly. This calculator uses simple starting estimates within these ranges.")}</Text>
      <Text style={[s.small, { marginTop: 7 }]}>{tr("Die Ergebnisse ersetzen keine persönliche Ernährungsberatung. Alle Eingaben bleiben nur in diesem Rechner und werden nicht gespeichert oder übertragen. Beim Schliessen werden sie gelöscht.", "Estimates are not a substitute for individual nutrition advice. Your inputs stay in this calculator only and are not stored or transmitted. Closing the calculator clears them.")}</Text>
      <Text style={[s.title, { marginTop: 14 }]}>{tr("Quellen", "Sources")}</Text>
      {[
        ["Mifflin-St Jeor (1990)", "https://pubmed.ncbi.nlm.nih.gov/2305711/"],
        [tr("EFSA · Eiweiss", "EFSA · Protein"), "https://www.efsa.europa.eu/en/press/news/120209"],
        [tr("EFSA · Fett und Kohlenhydrate", "EFSA · Fat and carbohydrates"), "https://www.efsa.europa.eu/en/press/news/nda100326"],
        [tr("ISSN · Eiweiss und Sport", "ISSN · Protein and exercise"), "https://pubmed.ncbi.nlm.nih.gov/28642676/"]
      ].map(([label, url]) => <Pressable key={url} accessibilityRole="link" accessibilityLabel={label} onPress={() => link(url)} style={{ paddingVertical: 9 }}>
        <Text style={[s.p, { color: C.lime, textDecorationLine: "underline" }]}>{label}</Text>
      </Pressable>)}
      {sourceError && <Text style={[s.small, { color: RED }]}>{tr("Der Link konnte nicht geöffnet werden.", "The link could not be opened.")}</Text>}
    </View>}
  </Card>;
}

// Added diary functionality is free and keeps the existing food_entries table intact.
// Extra meal classifications, water, activity and personal macro targets reside on this device.
const DIARY_MEALS = ["breakfast", "lunch", "dinner", "snack", "other"];
const DIARY_EMPTY_DAY = { meals: {}, water: 0, activities: [] };
const diaryBlank = () => ({ ...EMPTY, portion: "100", mode: "portion", meal: "breakfast" });
const diaryNumber = value => {
  const raw = String(value ?? "").trim();
  return /^\d+(?:[.,]\d{1,2})?$/.test(raw) ? Number(raw.replace(",", ".")) : NaN;
};
const diaryRound = n => Math.round(n * 10) / 10;
const diarySum = (items, k) => diaryRound(items.reduce((sum, item) => sum + (Number.isFinite(Number(item[k])) ? Math.max(0, Number(item[k])) : 0), 0));
function diaryNutrition(form) {
  const values = ["kcal","p","c","f"].map(k => String(form[k] ?? "").trim() === "" ? 0 : diaryNumber(form[k]));
  if (!String(form.name || "").trim() || !String(form.kcal ?? "").trim() ||
      values.some((v,i) => !Number.isFinite(v) || v < 0 || v > (i===0 ? 10000 : 1000))) return null;
  const scale = form.mode === "100" ? diaryNumber(form.portion)/100 : 1;
  if (!Number.isFinite(scale) || scale <= 0 || scale > 20) return null;
  const scaled = values.map(v => diaryRound(v*scale));
  if (scaled.some((v,i) => v > (i===0 ? 10000 : 1000))) return null;
  return { name: form.name.trim().slice(0,120), kcal: scaled[0], p: scaled[1], c: scaled[2], f: scaled[3] };
}
function diaryDay(raw) {
  try {
    const d = JSON.parse(raw || "{}");
    return { meals: d.meals && typeof d.meals === "object" && !Array.isArray(d.meals) ? d.meals : {},
      water: Number.isFinite(d.water) ? Math.max(0, Math.min(20000, d.water)) : 0,
      activities: Array.isArray(d.activities) ? d.activities.filter(a=>a && typeof a.name==="string" && Number.isFinite(a.minutes) && a.minutes > 0 && a.minutes <= 1440) : [] };
  } catch { return { ...DIARY_EMPTY_DAY }; }
}
// Voluntary adult-only elapsed-time record, not a fasting plan or recommendation.
function MealBreakTimer({scope}) {
  const en=useLanguage()==="en",tr=(de,eng)=>en?eng:de;
  const [eligible,setEligible]=useState(false),[start,setStart]=useState(null),[last,setLast]=useState(null),[now,setNow]=useState(Date.now()),[loaded,setLoaded]=useState(false),[error,setError]=useState(false),[saving,setSaving]=useState(false);
  const key="pa-meal-break-v1:"+scope;
  const active=useRef(true);
  useEffect(()=>{
    let on=true;active.current=true;setLoaded(false);setEligible(false);setStart(null);setLast(null);setError(false);
    AsyncStorage.getItem(key).then(raw=>{
      if(!on)return;
      try{
        const x=JSON.parse(raw||"{}");
        if(Number.isFinite(x.start)&&x.start>0&&x.start<=Date.now()&&Date.now()-x.start<86400000)setStart(x.start);
        if(Number.isFinite(x.last)&&x.last>=0&&x.last<=86400000)setLast(x.last);
      }catch{}
      setLoaded(true);
    }).catch(()=>{if(on)setError(true);});
    return ()=>{on=false;active.current=false;};
  },[key]);
  useEffect(()=>{
    if(!start)return;
    const tick=()=>setNow(Date.now());
    tick();const id=setInterval(tick,1000);return ()=>clearInterval(id);
  },[start]);
  const save=async(nextStart,nextLast)=>{
    if(saving||!loaded)return;
    setSaving(true);setError(false);
    try{
      await AsyncStorage.setItem(key,JSON.stringify({start:nextStart,last:nextLast}));
      if(active.current){setStart(nextStart);setLast(nextLast);setNow(Date.now());}
    }catch{if(active.current)setError(true);}
    finally{if(active.current)setSaving(false);}
  };
  const elapsed=start?Math.max(0,Math.min(86400000,now-start)):0;
  const timeFormat=ms=>Math.floor(ms/3600000)+" h "+String(Math.floor(ms/60000)%60).padStart(2,"0")+" min";
  return <Card>
    <Text style={s.title}>{tr("Essenspausen-Timer (18+)","Meal-break timer (18+)")}</Text>
    <Text style={s.small}>{tr("Optionaler Zeitmesser, keine Fastenvorgabe. Nur für gesunde Erwachsene. Nicht nutzen bei Schwangerschaft/Stillzeit, Erkrankungen oder aktueller/früherer Essstörung. Du kannst jederzeit stoppen und normal essen.","Optional elapsed-time log, not a fasting prescription. For healthy adults only. Do not use during pregnancy/breastfeeding, with medical conditions, or a current/past eating disorder. Stop whenever you want and eat normally.")}</Text>
    {loaded&&!start&&<View style={{marginTop:10}}>
      <Pressable testID="essen-timer-adult" accessibilityRole="checkbox" accessibilityState={{checked:eligible}} onPress={()=>setEligible(x=>!x)} style={[s.row,{gap:8,paddingVertical:12}]}>
        <Ionicons name={eligible?"checkbox":"square-outline"} size={24} color={C.lime}/><Text style={[s.small,{flex:1}]}>{tr("Ich bin mindestens 18 und die Hinweise treffen zu.","I am at least 18 and the suitability conditions apply.")}</Text>
      </Pressable>
      {eligible&&<Btn testID="essen-timer-start" ghost small icon="timer" label={tr("Zeitmessung starten","Start timer")} onPress={()=>save(Date.now(),last)}/>}
    </View>}
    {loaded&&start&&<View style={{marginTop:12}}>
      <OriginalText testID="essen-timer-elapsed" style={s.macro}>{timeFormat(elapsed)}</OriginalText>
      <Text style={s.small}>{tr("Erfasste Dauer · keine Zieldauer; die Anzeige endet bei 24 Stunden.","Recorded duration · no target; display stops at 24 hours.")}</Text>
      <View style={{height:8}}/><Btn testID="essen-timer-stop" small ghost label={tr("Zeitmessung beenden","Stop timer")} onPress={()=>save(null,Math.min(86400000,Math.max(0,Date.now()-start)))}/>
    </View>}
    {last!==null&&!start&&<OriginalText testID="essen-timer-last" style={[s.small,{marginTop:8}]}>{tr("Letzte erfasste Dauer: ","Last recorded duration: ")+timeFormat(last)}</OriginalText>}
    {last!==null&&!start&&<View style={{marginTop:8}}><Btn testID="essen-timer-clear" ghost small label={tr("Letzte Dauer entfernen","Clear last duration")} onPress={()=>save(null,null)}/></View>}
    {error&&<Text accessibilityRole="alert" style={[s.small,{color:RED}]}>{tr("Zeitmesser konnte nicht geladen oder gespeichert werden.","Timer could not be loaded or saved.")}</Text>}
    <Text style={[s.small,{marginTop:8}]}>{tr("Zeitmessung bleibt auf diesem Gerät.","Timer data stays on this device.")}</Text>
  </Card>;
}

function Essen({ session, profile, reloadProfile }) {
  const lang = useLanguage(), en = lang === "en", tr = (de,eng) => en ? eng : de;
  const uid = session ? session.user.id : null;
  const scope = uid || "guest";
  const [day, setDay] = useState(() => new Date());
  const [items, setItems] = useState([]);
  const [extra, setExtra] = useState(DIARY_EMPTY_DAY);
  const [goal, setGoal] = useState("");
  const [macroGoals, setMacroGoals] = useState({p:"",c:"",f:""});
  const [f, setF] = useState(diaryBlank);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState("");
  const [retry, setRetry] = useState(0);
  const [waterInput, setWaterInput] = useState("");
  const [activityName, setActivityName] = useState("");
  const [activityMinutes, setActivityMinutes] = useState("");
  const [week, setWeek] = useState(null);
  const [weekLoading, setWeekLoading] = useState(false);
  const [barcode, setBarcode] = useState("");
  const [barcodeBusy, setBarcodeBusy] = useState(false);
  const [barcodeSource, setBarcodeSource] = useState("");
  const [recent, setRecent] = useState([]);
  const [editing,setEditing]=useState(null);
  const dk = dayKey(day), localKey = "food:"+dk, extraKey = "pa-diary-v1:"+scope+":"+dk;
  const token = scope+":"+dk;
  const current = useRef(token);
  current.current = token;
  const live = useRef(true);
  useEffect(()=>{live.current=true; return ()=>{live.current=false;}},[]);
  const still = t => live.current && current.current === t;
  const fail = (de,eng) => setErr(tr(de,eng));
  const fromRow = r => ({ id:r.id, name:r.name, kcal:Number(r.kcal), p:Number(r.protein), c:Number(r.carbs), f:Number(r.fat) });
  const fetchDay = async key => {
    if (uid) {
      const {data,error} = await supabase.from("food_entries").select("id,name,kcal,protein,carbs,fat").eq("user_id",uid).eq("day",key).order("created_at");
      if(error) throw error;
      return (data||[]).map(fromRow);
    }
    const stored = JSON.parse(await AsyncStorage.getItem("food:"+key) || "[]");
    if(!Array.isArray(stored)) throw new Error("invalid diary");
    return stored;
  };
  useEffect(()=>{
    let on=true;
    setLoaded(""); setItems([]); setExtra(DIARY_EMPTY_DAY); setErr(""); setBusy(false);
    setWeek(null); setWeekLoading(false); setF(diaryBlank()); setEditing(null); setBarcodeSource(""); setBarcode(""); setBarcodeBusy(false);
    setWaterInput(""); setActivityName(""); setActivityMinutes("");
    Promise.all([fetchDay(dk), AsyncStorage.getItem(extraKey)]).then(([entries,data])=>{
      if(on) {setItems(entries);setExtra(diaryDay(data));setLoaded(token);}
    }).catch(()=>{if(on) fail("Das Tagebuch konnte nicht geladen werden.","The diary could not be loaded.");});
    return ()=>{on=false;};
  },[token,retry]);
  useEffect(()=>{
    let on=true;
    setMacroGoals({p:"",c:"",f:""}); setRecent([]);
    AsyncStorage.getItem("pa-diary-goals:"+scope).then(value=>{
      if(on && value) {const g=JSON.parse(value);setMacroGoals(Object.fromEntries(["p","c","f"].map(k=>[k,String(g[k]??"")])));}
    }).catch(()=>{});
    AsyncStorage.getItem("pa-diary-recent:"+scope).then(value=>{
      if(on && value) {const r=JSON.parse(value);if(Array.isArray(r))setRecent(r.filter(x=>x && typeof x.name==="string" && ["kcal","p","c","f"].every(k=>Number.isFinite(Number(x[k]))&&Number(x[k])>=0)).slice(0,8));}
    }).catch(()=>{});
    return ()=>{on=false;};
  },[scope]);
  useEffect(()=>{
    let on=true;
    if(uid) setGoal(profile && profile.kcal_goal ? String(profile.kcal_goal) : "");
    else AsyncStorage.getItem("foodGoal").then(v=>{if(on)setGoal(v||"");}).catch(()=>{});
    return ()=>{on=false;};
  },[uid,profile && profile.kcal_goal]);
  const ready = loaded === token && !busy && !barcodeBusy && !weekLoading;
  const displayItems = loaded === token ? items : [];
  const saveExtra = async next => {
    await AsyncStorage.setItem(extraKey,JSON.stringify(next));
    if(still(token)) {setExtra(next);setWeek(null);}
  };
  const changeGoal = value => setGoal(value.replace(/[^0-9]/g,"").slice(0,5));
  const storeGoal = async () => {
    const n = goal === "" ? null : diaryNumber(goal);
    if(n !== null && (!Number.isInteger(n) || n <= 0 || n > 10000)) return fail("Bitte prüfe dein Tagesziel.","Check your daily target.");
    try {
      if(uid) {
        const {error}=await supabase.from("profiles").update({kcal_goal:n}).eq("id",uid);
        if(error)throw error;
        if(still(token))reloadProfile();
      } else await AsyncStorage.setItem("foodGoal",goal);
    } catch {if(still(token))fail("Tagesziel nicht gespeichert.","Daily target could not be saved.");}
  };
  const storeMacroGoals = async () => {
    if(Object.values(macroGoals).some(v=>v!=="" && (!Number.isFinite(diaryNumber(v)) || diaryNumber(v)>1000))) return fail("Bitte prüfe deine Makroziele.","Check your macro targets.");
    try {await AsyncStorage.setItem("pa-diary-goals:"+scope,JSON.stringify(macroGoals));if(still(token))setErr("");}
    catch {if(still(token))fail("Makroziele nicht gespeichert.","Macro targets could not be saved.");}
  };
  const applyMacroResult=async result=>{
    if(!ready||!result||result.error)return;
    setBusy(true);setErr("");
    let energySaved=false,macroSaved=false;
    const goals={p:String(result.protein),c:String(result.carbs),f:String(result.fat)};
    try{
      if(uid){
        const {error}=await supabase.from("profiles").update({kcal_goal:result.calories}).eq("id",uid);
        if(error)throw error;
      }else await AsyncStorage.setItem("foodGoal",String(result.calories));
      energySaved=true;
      if(still(token)){setGoal(String(result.calories));if(uid)reloadProfile();}
      await AsyncStorage.setItem("pa-diary-goals:"+scope,JSON.stringify(goals));
      macroSaved=true;
      if(still(token)){setMacroGoals(goals);setErr("");}
    }catch{
      if(still(token))fail(energySaved&&!macroSaved?"Energieziel gespeichert, Makroziele konnten nicht gespeichert werden.":"Ziele konnten nicht gespeichert werden.",energySaved&&!macroSaved?"Energy target saved; macro targets could not be saved.":"Targets could not be saved.");
    }finally{if(still(token))setBusy(false);}
  };
  const add = async () => {
    if(!ready)return;
    const data=diaryNutrition(f);
    if(!data) return fail("Bitte prüfe Name, Portion und Nährwerte. kcal ist erforderlich, 0 ist erlaubt.","Check name, portion and nutrition values. Calories are required; zero is allowed.");
    setBusy(true);setErr("");
    let entry;
    try {
      if(editing){
        if(uid){const {data:row,error}=await supabase.from("food_entries").update({name:data.name,kcal:data.kcal,protein:data.p,carbs:data.c,fat:data.f}).eq("id",editing).eq("user_id",uid).select("id,name,kcal,protein,carbs,fat").single();if(error)throw error;entry=fromRow(row);}
        else {entry={id:editing,...data};await AsyncStorage.setItem(localKey,JSON.stringify(items.map(x=>x.id===editing?entry:x)));}
      }else if(uid){
        const {data:row,error}=await supabase.from("food_entries").insert({day:dk,name:data.name,kcal:data.kcal,protein:data.p,carbs:data.c,fat:data.f}).select("id,name,kcal,protein,carbs,fat").single();
        if(error)throw error; entry=fromRow(row);
      } else {
        entry={id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9),...data};
        await AsyncStorage.setItem(localKey,JSON.stringify([...items,entry]));
      }
      if(still(token)){setItems(editing?items.map(x=>x.id===editing?entry:x):[...items,entry]);setF({...diaryBlank(),meal:f.meal});setEditing(null);setBarcodeSource("");setWeek(null);}
      // Extra classification is local only. A failed extras write never duplicates the saved food.
      try {await saveExtra({...extra,meals:{...extra.meals,[entry.id]:f.meal}});}
      catch {if(still(token))fail("Mahlzeit gespeichert; die Kategorie konnte nicht gespeichert werden.","Food saved; its meal category could not be saved.");}
      // Store only manually entered personal favourites, not the external product database.
      if(!barcodeSource){
        const next=[data,...recent.filter(r=>r.name!==data.name || r.kcal!==data.kcal)].slice(0,8);
        try {await AsyncStorage.setItem("pa-diary-recent:"+scope,JSON.stringify(next));if(still(token))setRecent(next);}catch {}
      }
    }catch {if(still(token))fail("Eintrag nicht gespeichert. Bitte nochmals versuchen.","Entry not saved. Please try again.");}
    finally{if(still(token))setBusy(false);}
  };
  const remove = async x => {
    if(!ready)return;
    setBusy(true);setErr("");
    try{
      if(uid){const {error}=await supabase.from("food_entries").delete().eq("id",x.id).eq("user_id",uid);if(error)throw error;}
      else await AsyncStorage.setItem(localKey,JSON.stringify(items.filter(y=>y.id!==x.id)));
      if(still(token)){setItems(items.filter(y=>y.id!==x.id));if(editing===x.id){setEditing(null);setF(diaryBlank());}setWeek(null);}
      const meals={...extra.meals};delete meals[x.id];
      try{await saveExtra({...extra,meals});}catch{}
    }catch{if(still(token))fail("Eintrag nicht gelöscht.","Entry could not be removed.");}
    finally{if(still(token))setBusy(false);}
  };
  const adjustWater=async amount=>{
    if(!ready)return;
    const water=extra.water+amount;
    if(!Number.isFinite(water)||water<0||water>20000)return fail("Bitte prüfe die Trinkmenge.","Check the amount of water.");
    setBusy(true);setErr("");
    try{await saveExtra({...extra,water});if(still(token))setWaterInput("");}
    catch{if(still(token))fail("Trinkmenge nicht gespeichert.","Water intake could not be saved.");}
    finally{if(still(token))setBusy(false);}
  };
  const addActivity=async()=>{
    const minutes=diaryNumber(activityMinutes);
    if(!ready)return;
    if(!activityName.trim()||!Number.isInteger(minutes)||minutes<=0||minutes>1440) return fail("Bitte gib Aktivität und Minuten (1–1440) ein.","Enter an activity and minutes (1–1440).");
    setBusy(true);setErr("");
    try{
      await saveExtra({...extra,activities:[...extra.activities,{id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9),name:activityName.trim().slice(0,100),minutes}]});
      if(still(token)){setActivityName("");setActivityMinutes("");}
    }catch{if(still(token))fail("Aktivität nicht gespeichert.","Activity could not be saved.");}
    finally{if(still(token))setBusy(false);}
  };
  const removeActivity=async id=>{
    if(!ready)return;
    setBusy(true);setErr("");
    try{await saveExtra({...extra,activities:extra.activities.filter(a=>a.id!==id)});}
    catch{if(still(token))fail("Aktivität nicht gelöscht.","Activity could not be removed.");}
    finally{if(still(token))setBusy(false);}
  };
  const loadWeek=async()=>{
    if(weekLoading||!ready)return;
    setWeekLoading(true);setErr("");
    try{
      const dates=Array.from({length:7},(_,i)=>{const d=new Date(day);d.setDate(d.getDate()-6+i);return dayKey(d);});
      const result=await Promise.all(dates.map(async date=>{
        const [foods,raw]=await Promise.all([fetchDay(date),AsyncStorage.getItem("pa-diary-v1:"+scope+":"+date)]);
        const x=diaryDay(raw);
        return {date,entries:foods.length,kcal:diarySum(foods,"kcal"),p:diarySum(foods,"p"),c:diarySum(foods,"c"),f:diarySum(foods,"f"),water:x.water,minutes:diarySum(x.activities,"minutes")};
      }));
      if(still(token))setWeek(result);
    }catch{if(still(token))fail("Wochenübersicht nicht geladen.","The weekly overview could not be loaded.");}
    finally{if(still(token))setWeekLoading(false);}
  };
  // Public, optional barcode lookup. Only the barcode is sent, never diary/account data.
  const lookupBarcode=async()=>{
    if(!ready)return;
    const code=barcode.trim();
    if(!/^\d{8,14}$/.test(code))return fail("Bitte gib 8–14 Ziffern vom Barcode ein.","Enter the 8–14 digits from the barcode.");
    setBarcodeBusy(true);setErr("");setBarcodeSource("");
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch("https://world.openfoodfacts.org/api/v2/product/"+code+".json?fields=code,product_name,product_name_de,product_name_en,nutriments,nutrition_data_per",{
        signal:controller.signal,headers:{"Accept":"application/json",...(Platform.OS!=="web"?{"User-Agent":"PA Performance/1.0 (https://paperformance.ch)"}:{})}
      });
      if(!response.ok)throw new Error("lookup");
      const doc=await response.json(), product=doc.status===1 ? doc.product : null, n=product?.nutriments;
      const name=(en?product?.product_name_en:product?.product_name_de)||product?.product_name;
      const fields=["energy-kcal_100g","proteins_100g","carbohydrates_100g","fat_100g"];
      if(!name||!n||fields.some(k=>n[k]===undefined||n[k]===null||n[k]===""||!Number.isFinite(Number(n[k]))||Number(n[k])<0)){
        if(still(token))fail("Produkt oder vollständige Nährwerte nicht gefunden. Bitte trage die Verpackungsangaben manuell ein.","Product or complete nutrition data not found. Enter the label values manually.");
        return;
      }
      if(still(token)){
        const [kcal,p,c,fat]=fields.map(k=>String(diaryRound(Number(n[k]))));
        setF(prev=>({...prev,name:String(name).slice(0,120),mode:"100",portion:"100",kcal,p,c,f:fat}));setBarcodeSource(code);
      }
    }catch{if(still(token))fail("Barcode-Suche nicht verfügbar. Du kannst die Werte manuell eingeben.","Barcode lookup is unavailable. You can enter values manually.");}
    finally{clearTimeout(timeout);if(still(token))setBarcodeBusy(false);}
  };
  const shift=n=>{if(busy||barcodeBusy)return;const d=new Date(day);d.setDate(d.getDate()+n);if(dayKey(d)<=dayKey(new Date()))setDay(d);};
  const isToday=dk===dayKey(new Date()), total=diarySum(displayItems,"kcal"), g=diaryNumber(goal);
  const mealLabels={breakfast:tr("Frühstück","Breakfast"),lunch:tr("Mittagessen","Lunch"),dinner:tr("Abendessen","Dinner"),snack:tr("Snack","Snack"),other:tr("Ohne Kategorie","Uncategorised")};
  const preview=diaryNutrition(f);
  const setField=(k,v)=>setF(prev=>({...prev,[k]:v}));
  const field=(k,label,ph,kb)=><View style={{flex:1}}>
    <Text style={s.label}>{label}</Text><TextInput testID={"essen-"+k} accessibilityLabel={label} style={s.input} value={f[k]} onChangeText={v=>setField(k,v)} placeholder={ph} placeholderTextColor={C.mute} keyboardType={kb||"default"} maxLength={k==="name"?120:9} editable={!busy&&!barcodeBusy}/>
  </View>;
  const manualError=err?<Text testID="essen-fehler" accessibilityRole="alert" style={[s.small,{color:RED,marginTop:10}]}>{err}</Text>:null;
  return <>
    <H2 a={tr("DEINE","YOUR")} b={tr("ERNÄHRUNG","NUTRITION")}/>
    <Card style={{borderColor:C.lime}}>
      <Text style={s.kicker}>{tr("KOSTENLOS · OHNE ABO","FREE · NO SUBSCRIPTION")}</Text>
      <Text style={s.title}>{tr("Ernährungstagebuch","Food diary")}</Text>
      <Text style={s.small}>{tr("Mahlzeiten, Makros, Wasser und Bewegung an einem Ort. Einfach eintragen, ohne Pflichtziele.","Meals, macros, water and activity in one place. Log at your own pace, without mandatory targets.")}</Text>
    </Card>
    <RecipePlanner key={"recipe-"+scope} lang={lang} scope={scope}/>
    <View style={s.dayRow}>
      <Pressable testID="essen-zurueck" accessibilityRole="button" accessibilityLabel={tr("Vorheriger Tag","Previous day")} onPress={()=>shift(-1)} style={s.dayBtn}><Ionicons name="chevron-back" size={22} color={C.lime}/></Pressable>
      <OriginalText testID="essen-tag" style={s.dayText}>{isToday?tr("Heute","Today"):dk.split("-").reverse().join(".")}</OriginalText>
      <Pressable testID="essen-vor" accessibilityRole="button" accessibilityLabel={tr("Nächster Tag","Next day")} disabled={isToday} onPress={()=>shift(1)} style={[s.dayBtn,isToday&&{opacity:0.3}]}><Ionicons name="chevron-forward" size={22} color={C.lime}/></Pressable>
    </View>
    {loaded!==token&&<Card><Text style={s.small}>{err||tr("Tagebuch wird geladen…","Loading diary…")}</Text>{!!err&&<Btn ghost small label={tr("Erneut laden","Reload")} onPress={()=>setRetry(x=>x+1)}/>}</Card>}
    {loaded===token&&<>
      <Card>
        <Text style={s.kicker}>{tr("TAGESÜBERSICHT","DAILY OVERVIEW")}</Text>
        <View style={[s.row,{alignItems:"flex-end"}]}><OriginalText testID="essen-summe" style={s.kcalBig}>{Math.round(total)}</OriginalText><Text style={[s.small,{marginLeft:8,marginBottom:8}]}>{g>0?tr("von ","of ")+g+" kcal":"kcal"}</Text></View>
        {g>0&&<View style={s.bar}><View style={[s.barFill,{width:Math.min(100,total/g*100)+"%"}]}/></View>}
        <View style={{flexDirection:"row",gap:8,marginTop:12}}>
          {[["p",tr("Eiweiss","Protein"),C.lime],["c",tr("Kohlenhydrate","Carbohydrates"),"#9fd4ff"],["f",tr("Fett","Fat"),"#ffc533"]].map(([k,label,color])=>{
            const v=diarySum(displayItems,k),target=diaryNumber(macroGoals[k]);
            return <View key={k} style={{flex:1}}><OriginalText style={s.macro}>{v} g</OriginalText><Text style={s.small}>{label}</Text>{target>0&&<><Text style={s.small}>{tr("Ziel","Target")} {target} g</Text><View style={s.bar}><View style={[s.barFill,{backgroundColor:color,width:Math.min(100,v/target*100)+"%"}]}/></View></>}</View>;
          })}
        </View>
        <Text style={s.label}>{tr("Optionales Energieziel (kcal)","Optional energy target (kcal)")}</Text>
        <TextInput testID="essen-ziel" accessibilityLabel={tr("Energieziel","Energy target")} style={s.input} value={goal} onChangeText={changeGoal} onBlur={storeGoal} keyboardType="number-pad" placeholder={tr("Mit Andy besprechen","Discuss with Andy")} placeholderTextColor={C.mute}/>
        <Text style={s.label}>{tr("Optionale Makroziele (g)","Optional macro targets (g)")}</Text>
        <View style={[s.row,{gap:8}]}>{[["p",tr("Eiweiss","Protein")],["c",tr("KH","Carbs")],["f",tr("Fett","Fat")]].map(([k,label])=><View key={k} style={{flex:1}}><Text style={s.small}>{label}</Text><TextInput testID={"essen-ziel-"+k} accessibilityLabel={label} style={s.input} keyboardType="decimal-pad" value={macroGoals[k]} placeholder="–" placeholderTextColor={C.mute} maxLength={7} onChangeText={v=>setMacroGoals(p=>({...p,[k]:v}))}/></View>)}</View>
        <View style={{height:10}}/><Btn small ghost testID="essen-makroziele" label={tr("Makroziele speichern","Save macro targets")} onPress={storeMacroGoals}/>
        <Text style={[s.small,{marginTop:8}]}>{tr("Keine Pflichtziele. Die Ziele sind nur Orientierung für Erwachsene; bei Kindern und Jugendlichen bitte fachlich beraten lassen.","No mandatory targets. Targets are guidance for adults only; children and teenagers need professional advice.")}</Text>
      </Card>
      <Card>
        <Text style={s.title}>{tr("Mahlzeit erfassen","Log a meal")}</Text>
        <Chips testID="essen-mahlzeit" options={DIARY_MEALS.map(k=>[k,mealLabels[k]])} value={f.meal} onChange={v=>setField("meal",v)}/>
        <Text style={s.label}>{tr("Barcode-Suche (optional)","Barcode lookup (optional)")}</Text>
        <View style={[s.row,{gap:8}]}><TextInput testID="essen-barcode" accessibilityLabel={tr("Barcode-Ziffern","Barcode digits")} style={[s.input,{flex:1}]} value={barcode} onChangeText={setBarcode} keyboardType="number-pad" maxLength={14} placeholder="761…" placeholderTextColor={C.mute} editable={!barcodeBusy&&!busy}/><Btn small ghost testID="essen-barcode-suchen" icon="search" label={barcodeBusy?tr("Sucht…","Searching…"):tr("Suchen","Search")} onPress={lookupBarcode}/></View>
        <Text style={s.small}>{tr("Nur der Barcode wird an Open Food Facts gesendet. Angaben mit der Verpackung prüfen.","Only the barcode is sent to Open Food Facts. Check the values against the package.")}</Text>
        <Pressable accessibilityRole="link" onPress={()=>Linking.openURL("https://world.openfoodfacts.org/terms-of-use").catch(()=>{})}><Text style={[s.small,{color:C.lime,textDecorationLine:"underline"}]}>Open Food Facts · ODbL</Text></Pressable>
        {barcodeSource&&<Text style={[s.small,{marginTop:6}]}>{tr("Gefunden: Werte pro 100 g/ml; passe deine Menge an.","Found: values per 100 g/ml; adjust your amount.")}</Text>}
        {recent.length>0&&<><Text style={s.label}>{tr("Zuletzt manuell eingetragen","Recently entered manually")}</Text><View style={s.chips}>{recent.map((r,i)=><Pressable accessibilityRole="button" key={i} testID={"essen-recent-"+i} style={s.chip} onPress={()=>{if(ready){setF(prev=>({...prev,...Object.fromEntries(["name","kcal","p","c","f"].map(k=>[k,String(r[k])])),mode:"portion",portion:"100"}));setBarcodeSource("");}}}><OriginalText style={s.chipText}>{r.name}</OriginalText></Pressable>)}</View><Btn small ghost testID="essen-recent-clear" label={tr("Liste leeren","Clear recent list")} onPress={async()=>{if(!ready)return;try{await AsyncStorage.setItem("pa-diary-recent:"+scope,"[]");if(still(token))setRecent([]);}catch{if(still(token))fail("Liste konnte nicht geleert werden.","List could not be cleared.");}}}/></>}
        <FoodCapture key={token} lang={lang} scope={scope} ready={ready} preview={preview} onBarcode={code=>{if(ready)setBarcode(code);}} onFill={values=>{if(ready){setF(prev=>({...prev,...values}));setBarcodeSource("");}}}/>
        {editing&&<View style={{marginVertical:8}}><Text style={s.small}>{tr("Eintrag bearbeiten","Editing entry")}</Text><Btn small ghost testID="essen-edit-cancel" label={tr("Bearbeiten abbrechen","Cancel editing")} onPress={()=>{setEditing(null);setF(diaryBlank());setBarcodeSource("");}}/></View>}
        {field("name",tr("Lebensmittel oder Gericht","Food or dish"),tr("z. B. Haferflocken","e.g. oats"))}
        <Chips testID="essen-basis" options={[["portion",tr("Werte für ganze Portion","Values for whole serving")],["100",tr("Werte pro 100 g/ml","Values per 100 g/ml")]]} value={f.mode} onChange={v=>setField("mode",v)}/>
        {f.mode==="100"&&field("portion",tr("Gegessene Menge (g/ml)","Amount eaten (g/ml)"),"100","decimal-pad")}
        <View style={[s.row,{gap:8,alignItems:"flex-start"}]}>{field("kcal","kcal","350","decimal-pad")}{field("p",tr("Eiweiss g","Protein g"),"0","decimal-pad")}</View>
        <View style={[s.row,{gap:8,alignItems:"flex-start"}]}>{field("c",tr("Kohlenhydr. g","Carbs g"),"0","decimal-pad")}{field("f",tr("Fett g","Fat g"),"0","decimal-pad")}</View>
        {preview&&<OriginalText testID="essen-portion-preview" style={[s.small,{marginTop:8}]}>{Math.round(preview.kcal)} kcal · {tr("E","P")} {preview.p} g · {tr("KH","C")} {preview.c} g · {tr("F","F")} {preview.f} g</OriginalText>}
        {manualError}<View style={{height:12}}/><Btn testID="essen-speichern" icon="add-circle" label={busy?tr("Speichert…","Saving…"):editing?tr("Änderungen speichern","Save changes"):tr("Hinzufügen","Add")} onPress={add}/>
      </Card>
      {DIARY_MEALS.map(meal=>{
        const rows=displayItems.filter(x=>(DIARY_MEALS.includes(extra.meals[x.id])?extra.meals[x.id]:"other")===meal);
        return rows.length>0?<Card key={meal}><View style={[s.row,{justifyContent:"space-between"}]}><Text style={s.title}>{mealLabels[meal]}</Text><OriginalText style={s.macro}>{Math.round(diarySum(rows,"kcal"))} kcal</OriginalText></View>
          {rows.map(x=><View key={x.id} style={s.listRow}><View style={{flex:1,paddingRight:8}}><OriginalText style={s.title}>{x.name}</OriginalText><OriginalText style={s.small}>{Math.round(x.kcal)} kcal · {tr("E","P")} {x.p} g · {tr("KH","C")} {x.c} g · F {x.f} g</OriginalText></View><Pressable testID={"essen-edit-"+x.id} accessibilityRole="button" accessibilityLabel={tr("Eintrag bearbeiten: ","Edit entry: ")+x.name} onPress={()=>{if(ready){setEditing(x.id);setF({...diaryBlank(),name:x.name,kcal:String(x.kcal),p:String(x.p),c:String(x.c),f:String(x.f),meal});setBarcodeSource("");if(Platform.OS==="web"&&typeof document!=="undefined")setTimeout(()=>document.querySelector('[data-testid="essen-name"]')?.focus(),0);}}} style={s.dayBtn}><Ionicons name="create-outline" size={20} color={C.lime}/></Pressable><Pressable testID={"essen-loeschen-"+x.id} accessibilityRole="button" accessibilityLabel={tr("Eintrag löschen: ","Delete entry: ")+x.name} onPress={()=>remove(x)} style={s.dayBtn}><Ionicons name="trash" size={20} color={C.mute}/></Pressable></View>)}
        </Card>:null;
      })}
      {displayItems.length===0&&<Text style={[s.small,{marginBottom:12}]}>{tr("Noch keine Mahlzeiten für diesen Tag.","No meals logged for this day.")}</Text>}
      <Card>
        <Text style={s.kicker}>{tr("TRINKEN","HYDRATION")}</Text><Text style={s.title}>{tr("Wasser erfassen","Log water")}</Text>
        <OriginalText testID="essen-wasser-summe" style={s.kcalBig}>{extra.water} ml</OriginalText>
        <View style={{flexDirection:"row",flexWrap:"wrap",gap:8,marginVertical:8}}>{[200,250,500].map(n=><Btn key={n} small ghost testID={"essen-wasser-"+n} label={"+"+n+" ml"} onPress={()=>adjustWater(n)}/>)}</View>
        <View style={[s.row,{gap:8}]}><TextInput testID="essen-wasser-eingabe" accessibilityLabel={tr("Wasser in ml","Water in ml")} style={[s.input,{flex:1}]} value={waterInput} onChangeText={setWaterInput} keyboardType="number-pad" placeholder="ml" placeholderTextColor={C.mute} maxLength={5}/><Btn small ghost label={tr("Hinzufügen","Add")} onPress={()=>{const n=diaryNumber(waterInput);if(!Number.isInteger(n)||n<=0)return fail("Bitte gib Milliliter ein.","Enter millilitres.");adjustWater(n);}}/></View>
        {extra.water>0&&<View style={{marginTop:8}}><Btn testID="essen-wasser-korrektur" small ghost label={tr("− 250 ml korrigieren","Correct − 250 ml")} onPress={()=>adjustWater(-Math.min(250,extra.water))}/></View>}
        <Text style={[s.small,{marginTop:6}]}>{tr("Keine pauschale Trinkvorgabe: Bedarf ist individuell.","No fixed drinking target: needs are individual.")}</Text>
      </Card>
      <Card>
        <Text style={s.kicker}>{tr("BEWEGUNG","ACTIVITY")}</Text><Text style={s.title}>{tr("Aktivität protokollieren","Log activity")}</Text><OriginalText testID="essen-minuten-summe" style={s.macro}>{diarySum(extra.activities,"minutes")} min</OriginalText>
        <TextInput testID="essen-aktivitaet" accessibilityLabel={tr("Aktivität","Activity")} style={[s.input,{marginTop:10}]} value={activityName} onChangeText={setActivityName} placeholder={tr("Spaziergang, Training…","Walk, training…")} placeholderTextColor={C.mute} maxLength={100}/>
        <View style={[s.row,{gap:8,marginTop:8}]}><TextInput testID="essen-aktivitaet-minuten" accessibilityLabel={tr("Dauer in Minuten","Duration in minutes")} style={[s.input,{flex:1}]} value={activityMinutes} onChangeText={setActivityMinutes} keyboardType="number-pad" placeholder="min" placeholderTextColor={C.mute} maxLength={4}/><Btn testID="essen-aktivitaet-add" small ghost label={tr("Hinzufügen","Add")} onPress={addActivity}/></View>
        {extra.activities.map(a=><View key={a.id} style={s.listRow}><View style={{flex:1}}><OriginalText style={s.title}>{a.name}</OriginalText><OriginalText style={s.small}>{a.minutes} min</OriginalText></View><Pressable accessibilityRole="button" accessibilityLabel={tr("Aktivität entfernen: ","Remove activity: ")+a.name} onPress={()=>removeActivity(a.id)} style={s.dayBtn}><Ionicons name="trash" size={20} color={C.mute}/></Pressable></View>)}
        <Text style={[s.small,{marginTop:8}]}>{tr("Bewegungsminuten werden bewusst nicht von den gegessenen Kalorien abgezogen.","Activity minutes are deliberately not subtracted from food calories.")}</Text>
      </Card>
      <NutritionInsights key={"insights-"+scope} lang={lang} scope={scope} date={dk} entries={displayItems.length} water={extra.water} minutes={diarySum(extra.activities,"minutes")} total={total} macros={{p:diarySum(displayItems,"p"),c:diarySum(displayItems,"c"),f:diarySum(displayItems,"f")}}/>
      <MealBreakTimer key={"timer-"+scope} scope={scope}/>
      <Card>
        <Text style={s.title}>{tr("7-Tage-Verlauf","7-day history")}</Text>
        <Text style={s.small}>{tr("Die letzten sieben Tage bis zum ausgewählten Datum.","The last seven days up to the selected date.")}</Text><View style={{height:8}}/>
        <Btn testID="essen-woche" ghost small icon="stats-chart" label={weekLoading?tr("Lädt…","Loading…"):week?tr("Aktualisieren","Refresh"):tr("Verlauf anzeigen","Show history")} onPress={loadWeek}/>
        {week&&<View testID="essen-wochenuebersicht" style={{marginTop:10}}>
          {week.map(d=><View key={d.date} style={[s.listRow,{flexDirection:"column",alignItems:"stretch"}]}>
            <View style={[s.row,{justifyContent:"space-between"}]}><OriginalText style={s.title}>{d.date.split("-").reverse().join(".")}</OriginalText><OriginalText style={s.macro}>{d.entries?Math.round(d.kcal)+" kcal":"–"}</OriginalText></View>
            <OriginalText style={s.small}>{d.entries?tr("E ","P ")+d.p+" g · "+tr("KH ","C ")+d.c+" g · F "+d.f+" g":tr("Keine Mahlzeiten eingetragen","No meals logged")}</OriginalText><OriginalText style={s.small}>{d.water} ml · {d.minutes} min</OriginalText>
          </View>)}
        </View>}
      </Card>
      {err&&<Text accessibilityRole="alert" style={[s.small,{color:RED,marginBottom:8}]}>{err}</Text>}
      <Text testID="essen-hinweis" style={[s.small,{marginBottom:12}]}>{uid?tr("Deine bisherigen Mahlzeiten werden wie bisher im Konto gespeichert; Andy kann sie als dein Trainer sehen. Kategorien, Wasser, Bewegung, Makroziele und zuletzt manuell erfasste Lebensmittel bleiben nur auf diesem Gerät.","Meals are saved to your account as before; Andy can see them as your coach. Meal categories, water, activity, macro targets and manually entered recent foods stay on this device."):tr("Ohne Anmeldung bleiben alle Tagebuchdaten auf diesem Gerät.","Without signing in all diary data stays on this device.")} {tr("Nährwerte sind Richtwerte, keine Diagnose oder Ernährungsberatung.","Nutrition values are estimates, not a diagnosis or dietary advice.")}</Text>
    </>}
    <MacroCalculator onApply={applyMacroResult}/>
    <ChristmasMenu/>
    <MealPlan recipes={BREAKFASTS} images={BREAKFAST_IMAGES} id="fruehstueck" title="Dein Frühstücksplan für 7 Tage" description="Abwechslungsreiche Frühstücksideen mit Eiweiss, Gemüse, Früchten und Vollkornprodukten." openLabel="Frühstücksplan öffnen" closeLabel="Frühstücksplan schliessen"/>
    <MealPlan recipes={LUNCHES} images={LUNCH_IMAGES} id="mittag" title="Dein Mittagessen für 7 Tage" description="Bunte, alltagstaugliche Mahlzeiten mit Gemüse, Vollkorn und abwechslungsreichen Eiweissquellen." openLabel="Mittagsplan öffnen" closeLabel="Mittagsplan schliessen" sources/>
    <MealPlan recipes={DINNERS} images={DINNER_IMAGES} id="abend" title="Dein Abendessen für 7 Tage" description="Wärmende, unkomplizierte Gerichte mit Gemüse, sättigenden Beilagen und verschiedenen Eiweissquellen." openLabel="Abendplan öffnen" closeLabel="Abendplan schliessen" sources/>
  </>;
}

const AUTH_ERR = [["Invalid login credentials", "E-Mail oder Passwort stimmt nicht."], ["Email not confirmed", "Bitte bestätige zuerst deine E-Mail-Adresse über den Link in der E-Mail."],
  ["already registered", "Für diese E-Mail gibt es schon ein Konto. Melde dich an."], ["at least", "Das Passwort ist zu kurz. Nimm mindestens 8 Zeichen."],
  ["rate limit", "Zu viele Versuche. Warte ein paar Minuten und versuch es nochmals."], ["invalid", "Die E-Mail-Adresse ist nicht gültig."]];
const authMsg = e => { const m = (e && e.message) || ""; const hit = AUTH_ERR.find(([k]) => m.toLowerCase().includes(k.toLowerCase())); return hit ? hit[1] : "Das hat nicht geklappt. Versuch es nochmals."; };

const pad = n => String(n).padStart(2, "0");
const fmtTime = d => pad(d.getHours()) + ":" + pad(d.getMinutes());
const fmtDT = iso => { const d = new Date(iso); return fmt(d) + " " + fmtTime(d); };
const KINDS = { pt: ["Personal Training", [60]], eb: ["Ernährungsberatung", [30, 60]], sv: ["Live Selbstverteidigung", [60]], box: ["Live Boxen", [60]] };
const price = (k, m) => k === "pt" ? 40 : k === "eb" ? (m <= 30 ? 30 : 50) : 5;
const STATUS = { angefragt: "angefragt", bestaetigt: "bestätigt", abgesagt: "abgesagt" };
const WISH = { wunsch: ["Wunsch", "star"], mag: ["Mag ich", "thumbs-up"], nicht: ["Mag ich nicht", "thumbs-down"] };
const RED = "#ff5a4d";

function Chips({ options, value, onChange, testID }) {
  return (
    <View style={s.chips}>
      {options.map(([v, l]) => (
        <Pressable key={v} testID={testID + "-" + v} accessibilityRole="button" accessibilityLabel={l} accessibilityState={{ selected: value === v }}
          onPress={() => onChange(v)} style={[s.chip, value === v && s.chipOn]}>
          <Text style={[s.chipText, value === v && { color: C.on }]}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}
const IconBtn = ({ icon, label, onPress, testID }) => (
  <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.iconBtn}>
    <Ionicons name={icon} size={18} color={C.mute} />
  </Pressable>
);
const Err = ({ t }) => t ? <Text style={[s.small, { color: RED, marginTop: 8 }]}>{t}</Text> : null;
const Field = ({ label, ...p }) => (
  <View style={{ flex: 1 }}>
    {label ? <Text style={s.label}>{label}</Text> : null}
    <TextInput style={s.input} placeholderTextColor={C.mute} {...p} />
  </View>
);

function useRows(table, uid, cols, orderCol, asc) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const load = async () => {
    const { data, error } = await supabase.from(table).select(cols).eq("user_id", uid).order(orderCol, { ascending: asc });
    if (error) { setErr("Laden hat nicht geklappt."); setRows([]); } else { setErr(""); setRows(data || []); }
  };
  useEffect(() => { if (uid) load(); }, [uid]);
  return [rows, load, err, setErr];
}

function Wuensche({ uid, trainer }) {
  const [rows, load, err, setErr] = useRows("wishes", uid, "id,kind,text,progress", "created_at", true);
  const [kind, setKind] = useState("wunsch"), [text, setText] = useState("");
  const add = async () => {
    const t = text.trim();
    if (!t) return setErr("Bitte schreib zuerst etwas auf.");
    const { error } = await supabase.from("wishes").insert({ user_id: uid, kind, text: t.slice(0, 200) });
    if (error) return setErr("Speichern hat nicht geklappt.");
    setText(""); load();
  };
  const step = async (w, d) => {
    const { error } = await supabase.from("wishes").update({ progress: Math.max(0, Math.min(100, w.progress + d)) }).eq("id", w.id);
    if (error) setErr("Speichern hat nicht geklappt."); else load();
  };
  const del = async w => {
    const { error } = await supabase.from("wishes").delete().eq("id", w.id);
    if (error) setErr("Löschen hat nicht geklappt."); else load();
  };
  return (
    <Card>
      <Text style={s.title}>Wunschzettel</Text>
      <Text style={s.small}>{trainer ? "Ziele, Vorlieben und Abneigungen. Mit Plus und Minus setzt du den Fortschritt." : "Schreib auf, was du erreichen willst, was du gern machst und was nicht. Andy richtet dein Training danach aus."}</Text>
      {rows === null ? <Text style={[s.small, { marginTop: 8 }]}>Wird geladen …</Text> : rows.length === 0 ? <Text style={[s.small, { marginTop: 8 }]}>Noch keine Einträge.</Text> : rows.map(w => (
        <View key={w.id} style={s.listRow}>
          <Ionicons name={WISH[w.kind][1]} size={18} color={C.lime} style={{ marginRight: 10, marginTop: 3 }} />
          <View style={{ flex: 1, paddingRight: 6 }}>
            <OriginalText style={s.p}>{w.text}</OriginalText>
            <Text style={s.small}>{WISH[w.kind][0]}{w.kind === "wunsch" ? " · " + w.progress + " % erreicht" : ""}</Text>
            {w.kind === "wunsch" ? <View style={s.bar}><View style={[s.barFill, { width: w.progress + "%" }]} /></View> : null}
          </View>
          {trainer && w.kind === "wunsch" ? <><IconBtn testID={"wunsch-minus-" + w.id} icon="remove" label="Fortschritt verringern" onPress={() => step(w, -25)} /><IconBtn testID={"wunsch-plus-" + w.id} icon="add" label="Fortschritt erhöhen" onPress={() => step(w, 25)} /></> : null}
          <IconBtn testID={"wunsch-loeschen-" + w.id} icon="trash" label={"Eintrag " + w.text + " löschen"} onPress={() => del(w)} />
        </View>
      ))}
      <View style={{ height: 12 }} />
      <Chips testID="wunsch-art" value={kind} onChange={setKind} options={Object.entries(WISH).map(([k, v]) => [k, v[0]])} />
      <Field testID="wunsch-text" value={text} onChangeText={setText} placeholder={kind === "wunsch" ? "z. B. 5 kg leichter bis Sommer" : kind === "mag" ? "z. B. Boxen, Übungen mit Musik" : "z. B. Joggen, Burpees"} />
      <Err t={err} />
      <View style={{ height: 10 }} />
      <Btn testID="wunsch-speichern" small icon="add-circle" label="Hinzufügen" onPress={add} />
    </Card>
  );
}

const NOEX = { name: "", sets: "", reps: "", kg: "" };
function KundenPlaene({ uid, trainer }) {
  const [rows, load, err, setErr] = useRows("plans", uid, "id,title,day,exercises", "created_at", true);
  const [title, setTitle] = useState(""), [day, setDay] = useState(""), [ex, setEx] = useState([]), [e, setE] = useState(NOEX);
  const addEx = () => {
    if (!e.name.trim()) return setErr("Bitte gib den Namen der Übung ein.");
    setErr(""); setEx([...ex, { name: e.name.trim().slice(0, 60), sets: e.sets.trim().slice(0, 10), reps: e.reps.trim().slice(0, 15), kg: e.kg.trim().slice(0, 10) }]); setE(NOEX);
  };
  const save = async () => {
    if (!title.trim()) return setErr("Bitte gib dem Plan einen Titel.");
    if (!ex.length) return setErr("Füg mindestens eine Übung hinzu.");
    const { error } = await supabase.from("plans").insert({ user_id: uid, title: title.trim().slice(0, 80), day: day.trim().slice(0, 40), exercises: ex });
    if (error) return setErr("Speichern hat nicht geklappt.");
    setErr(""); setTitle(""); setDay(""); setEx([]); load();
  };
  const del = async pl => {
    const { error } = await supabase.from("plans").delete().eq("id", pl.id);
    if (error) setErr("Löschen hat nicht geklappt."); else load();
  };
  const line = x => [x.sets && x.reps ? x.sets + " × " + x.reps : x.sets || x.reps, x.kg ? x.kg + " kg" : ""].filter(Boolean).join(" · ");
  return (
    <Card>
      <Text style={s.title}>{trainer ? "Trainingspläne" : "Mein Trainingsplan"}</Text>
      {rows === null ? <Text style={s.small}>Wird geladen …</Text> : rows.length === 0 ? <Text style={s.small}>{trainer ? "Noch kein Plan." : "Andy erstellt deinen Plan, sobald ihr eure Ziele besprochen habt."}</Text> : rows.map(pl => (
        <View key={pl.id} style={{ marginTop: 12 }}>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <OriginalText style={[s.p, { fontWeight: "700" }]}>{pl.title}</OriginalText>
              {pl.day ? <OriginalText style={s.small}>{pl.day}</OriginalText> : null}
            </View>
            {trainer ? <IconBtn testID={"plan-loeschen-" + pl.id} icon="trash" label={"Plan " + pl.title + " löschen"} onPress={() => del(pl)} /> : null}
          </View>
          {(Array.isArray(pl.exercises) ? pl.exercises : []).map((x, i) => (
            <View key={i} style={s.planRow}>
              <OriginalText style={[s.p, { flex: 1, paddingRight: 10 }]}>{String(x.name || "")}</OriginalText>
              <Text style={[s.p, { color: C.lime, fontWeight: "700" }]}>{line(x)}</Text>
            </View>
          ))}
        </View>
      ))}
      {trainer ? (
        <View style={{ marginTop: 16 }}>
          <Text style={[s.p, { fontWeight: "700" }]}>Neuer Plan</Text>
          <Field testID="plan-titel" label="Titel" value={title} onChangeText={setTitle} placeholder="z. B. Ganzkörper A" />
          <Field testID="plan-tag" label="Wann (optional)" value={day} onChangeText={setDay} placeholder="z. B. Montag und Donnerstag" />
          {ex.map((x, i) => (
            <View key={i} style={s.planRow}>
              <OriginalText style={[s.p, { flex: 1 }]}>{x.name}</OriginalText>
              <Text style={[s.small, { marginRight: 6 }]}>{line(x)}</Text>
              <IconBtn icon="close" label={"Übung " + x.name + " entfernen"} onPress={() => setEx(ex.filter((_, k) => k !== i))} />
            </View>
          ))}
          <Field testID="plan-uebung" label="Übung" value={e.name} onChangeText={v => setE({ ...e, name: v })} placeholder="z. B. Kniebeuge" />
          <View style={s.row}>
            <Field testID="plan-saetze" label="Sätze" value={e.sets} onChangeText={v => setE({ ...e, sets: v })} placeholder="3" keyboardType="number-pad" />
            <View style={{ width: 8 }} />
            <Field testID="plan-wdh" label="Wdh." value={e.reps} onChangeText={v => setE({ ...e, reps: v })} placeholder="12" />
            <View style={{ width: 8 }} />
            <Field testID="plan-kg" label="kg" value={e.kg} onChangeText={v => setE({ ...e, kg: v })} placeholder="" keyboardType="decimal-pad" />
          </View>
          <View style={{ height: 10 }} />
          <Btn testID="plan-uebung-dazu" small ghost icon="add" label="Übung hinzufügen" onPress={addEx} />
          <View style={{ height: 8 }} />
          <Btn testID="plan-speichern" small icon="save" label="Plan speichern" onPress={save} />
        </View>
      ) : null}
      <Err t={err} />
    </Card>
  );
}

function Fortschritt({ uid, trainer }) {
  const [rows, load, err, setErr] = useRows("measurements", uid, "id,day,weight,waist,note", "day", false);
  const [w, setW] = useState(""), [u, setU] = useState(""), [n, setN] = useState("");
  const add = async () => {
    const wv = w.trim() ? num(w) : null, uv = u.trim() ? num(u) : null;
    if (wv !== null && (wv < 20 || wv > 400)) return setErr("Bitte ein Gewicht zwischen 20 und 400 kg eingeben.");
    if (uv !== null && (uv < 30 || uv > 250)) return setErr("Bitte einen Bauchumfang zwischen 30 und 250 cm eingeben.");
    if (wv === null && uv === null && !n.trim()) return setErr("Bitte mindestens einen Wert eingeben.");
    const { error } = await supabase.from("measurements").insert({ user_id: uid, day: dayKey(new Date()), weight: wv, waist: uv, note: n.trim().slice(0, 200) });
    if (error) return setErr("Speichern hat nicht geklappt.");
    setErr(""); setW(""); setU(""); setN(""); load();
  };
  const del = async m => {
    const { error } = await supabase.from("measurements").delete().eq("id", m.id);
    if (error) setErr("Löschen hat nicht geklappt."); else load();
  };
  const ws = (rows || []).filter(m => m.weight !== null);
  const diff = ws.length > 1 ? Math.round((Number(ws[0].weight) - Number(ws[ws.length - 1].weight)) * 10) / 10 : null;
  return (
    <Card>
      <Text style={s.title}>Fortschritt</Text>
      {diff !== null ? <Text style={[s.p, { color: C.lime, fontWeight: "700" }]}>{(diff > 0 ? "+" : "") + diff + " kg seit der ersten Messung"}</Text> : null}
      {rows === null ? <Text style={s.small}>Wird geladen …</Text> : rows.length === 0 ? <Text style={s.small}>Noch keine Messungen.</Text> : rows.slice(0, 12).map(m => (
        <View key={m.id} style={s.listRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.p}>{fmtIso(m.day)}</Text>
            <Text style={s.small}>{[m.weight !== null ? Number(m.weight) + " kg" : "", m.waist !== null ? "Bauch " + Number(m.waist) + " cm" : "", m.note].filter(Boolean).join(" · ")}</Text>
          </View>
          <IconBtn testID={"messung-loeschen-" + m.id} icon="trash" label="Messung löschen" onPress={() => del(m)} />
        </View>
      ))}
      <View style={[s.row, { alignItems: "flex-start" }]}>
        <Field testID="messung-gewicht" label="Gewicht kg" value={w} onChangeText={setW} keyboardType="decimal-pad" placeholder="75,5" />
        <View style={{ width: 8 }} />
        <Field testID="messung-bauch" label="Bauch cm" value={u} onChangeText={setU} keyboardType="decimal-pad" placeholder="88" />
      </View>
      <Field testID="messung-notiz" label="Notiz (optional)" value={n} onChangeText={setN} placeholder={trainer ? "z. B. Kniebeuge 60 kg sauber" : "z. B. fühle mich fitter"} />
      <Err t={err} />
      <View style={{ height: 10 }} />
      <Btn testID="messung-speichern" small icon="add-circle" label="Messung speichern" onPress={add} />
    </Card>
  );
}

function nextDays(n, onlyWed) {
  const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 60 && out.length < n; i++, d.setDate(d.getDate() + 1)) if (!onlyWed || (d.getDay() === 3 && dayKey(d) >= LIVE_FIRST_DAY)) out.push(new Date(d));
  return out;
}
const HOURS = Array.from({ length: 15 }, (_, i) => pad(7 + i) + ":00");

function Termine({ uid, trainer, active }) {
  const lang = useLanguage();
  const [rows, load, err, setErr] = useRows("sessions", uid, "id,starts_at,minutes,kind,status,video_link", "starts_at", true);
  const [kind, setKind] = useState("pt"), [mins, setMins] = useState(60), [day, setDay] = useState(""), [time, setTime] = useState(""), [busy, setBusy] = useState(false);
  const [links, setLinks] = useState({});
  const live = kind === "sv" || kind === "box";
  const days = nextDays(live ? 4 : 14, live);
  const upcoming = (rows || []).filter(x => new Date(x.starts_at).getTime() > Date.now() - 2 * 3600e3);
  const pick = k => { setKind(k); setMins(KINDS[k][1][KINDS[k][1].length - 1]); setDay(""); setTime(""); };
  const request = async () => {
    if (!day) return setErr("Bitte wähl einen Tag.");
    if (live && day < LIVE_FIRST_DAY) return setErr(lang === "en" ? "Live training starts on 6 January 2027." : "Live-Training startet am 6. Januar 2027.");
    const tm = live ? (kind === "sv" ? "13:30" : "14:30") : time;
    if (!tm) return setErr("Bitte wähl eine Uhrzeit.");
    const [y, mo, d] = day.split("-").map(Number), [h, mi] = tm.split(":").map(Number);
    const start = new Date(y, mo - 1, d, h, mi), end = new Date(start.getTime() + mins * 60000);
    if (start.getTime() < Date.now() + 3600e3) return setErr("Bitte wähl einen Termin, der mindestens eine Stunde entfernt ist.");
    if (!live && (h < 7 || end.getHours() + end.getMinutes() / 60 > 22 || end.getDate() !== start.getDate())) return setErr("Termine sind von 7 bis 22 Uhr möglich.");
    if (!live && start.getDay() === 3) {
      const a = h + mi / 60, b = a + mins / 60;
      if (a < 15.5 && b > 13.5) return setErr("Mittwoch von 13:30 bis 15:30 sind die Live-Trainings. Bitte wähl eine andere Zeit.");
    }
    const clash = (rows || []).some(x => x.status !== "abgesagt" && new Date(x.starts_at) < end && new Date(new Date(x.starts_at).getTime() + x.minutes * 60000) > start);
    if (clash) return setErr("Zu dieser Zeit gibt es schon einen Termin.");
    setBusy(true);
    const row = { user_id: uid, starts_at: start.toISOString(), minutes: mins, kind };
    if (trainer) row.status = "bestaetigt";
    const { error } = await supabase.from("sessions").insert(row);
    setBusy(false);
    if (error) return setErr(error.code === "42501" ? "Termine kannst du anfragen, sobald Andy dein Konto freigeschaltet hat." : "Der Termin konnte nicht gespeichert werden.");
    setErr(""); setDay(""); setTime(""); load();
  };
  const setStatus = async (x, st) => {
    const { error } = await supabase.from("sessions").update({ status: st }).eq("id", x.id);
    if (error) setErr("Die Änderung konnte nicht gespeichert werden."); else load();
  };
  const saveLink = async x => {
    const v = (links[x.id] !== undefined ? links[x.id] : x.video_link).trim();
    if (v && !/^https:\/\/\S+$/.test(v)) return setErr("Der Video-Link muss mit https:// beginnen.");
    const { error } = await supabase.from("sessions").update({ video_link: v.slice(0, 300) }).eq("id", x.id);
    if (error) setErr("Der Link konnte nicht gespeichert werden."); else { setErr(""); load(); }
  };
  return (
    <Card>
      <Text style={s.title}>{trainer ? "Termine" : lang === "en" ? "Online appointment requests" : "Online-Terminanfragen"}</Text>
      {!trainer && <Text style={[s.small, { marginBottom: 8 }]}>{lang === "en" ? "These are your existing app-based online requests, not confirmed website bookings." : "Hier siehst du deine Online-Anfragen aus der App, nicht die gebuchten Website-Termine."}</Text>}
      {rows === null ? <Text style={s.small}>Wird geladen …</Text> : upcoming.length === 0 ? <Text style={s.small}>Keine kommenden Termine.</Text> : upcoming.map(x => (
        <View key={x.id} style={[s.listRow, { flexDirection: "column", alignItems: "stretch" }]}>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.p}>{fmtDT(x.starts_at)} · {x.minutes} Min.</Text>
              <Text style={s.small}>{KINDS[x.kind][0]} · CHF {price(x.kind, x.minutes)}</Text>
            </View>
            <Text testID={"termin-status-" + x.id} style={[s.small, { fontWeight: "700", color: x.status === "bestaetigt" ? C.lime : x.status === "abgesagt" ? RED : C.ink }]}>{STATUS[x.status]}</Text>
          </View>
          {x.status === "bestaetigt" && /^https:\/\//.test(x.video_link) ? <View style={{ marginTop: 8 }}><Btn testID={"termin-video-" + x.id} small icon="videocam" label="Jetzt teilnehmen" onPress={() => Linking.openURL(x.video_link)} /></View> : null}
          {trainer && x.status !== "abgesagt" ? (
            <View style={{ marginTop: 8 }}>
              <View style={s.row}>
                <Field testID={"termin-link-" + x.id} value={links[x.id] !== undefined ? links[x.id] : x.video_link} onChangeText={v => setLinks({ ...links, [x.id]: v })} placeholder="Video-Link https://…" autoCapitalize="none" autoCorrect={false} />
                <IconBtn testID={"termin-link-speichern-" + x.id} icon="save" label="Video-Link speichern" onPress={() => saveLink(x)} />
              </View>
              <View style={[s.row, { marginTop: 8 }]}>
                {x.status === "angefragt" ? <><Btn testID={"termin-bestaetigen-" + x.id} small icon="checkmark" label="Bestätigen" onPress={() => setStatus(x, "bestaetigt")} /><View style={{ width: 8 }} /></> : null}
                <Btn testID={"termin-absagen-" + x.id} small ghost icon="close" label="Absagen" onPress={() => setStatus(x, "abgesagt")} />
              </View>
            </View>
          ) : null}
          {!trainer && x.status !== "abgesagt" ? <View style={{ marginTop: 8, alignSelf: "flex-start" }}><Btn testID={"termin-absagen-" + x.id} small ghost icon="close" label="Absagen" onPress={() => setStatus(x, "abgesagt")} /></View> : null}
        </View>
      ))}
      {!trainer && !active ? <Text style={[s.small, { marginTop: 12 }]}>Termine kannst du anfragen, sobald Andy dein Konto freigeschaltet hat.</Text> : (
        <View style={{ marginTop: 14 }}>
          <Text style={[s.p, { fontWeight: "700" }]}>{trainer ? "Termin eintragen" : "Termin anfragen"}</Text>
          <Chips testID="termin-art" value={kind} onChange={pick} options={Object.entries(KINDS).map(([k, v]) => [k, v[0]])} />
          {KINDS[kind][1].length > 1 ? <Chips testID="termin-dauer" value={mins} onChange={setMins} options={KINDS[kind][1].map(m => [m, m + " Min."])} /> : null}
          <Text style={s.label}>Tag</Text>
          <Chips testID="termin-tag" value={day} onChange={setDay} options={days.map(d => [dayKey(d), fmt(d)])} />
          {live ? <Text style={s.small}>{kind === "sv" ? "Mittwoch 13:30–14:30 per Video" : "Mittwoch 14:30–15:30 per Video"}</Text> : (<>
            <Text style={s.label}>Uhrzeit</Text>
            <Chips testID="termin-zeit" value={time} onChange={setTime} options={HOURS.map(h => [h, h])} />
          </>)}
          <Text style={[s.small, { marginTop: 6 }]}>CHF {price(kind, mins)} · bezahlt wird direkt bei Andy</Text>
          <View style={{ height: 10 }} />
          <Btn testID="termin-senden" small icon="calendar" label={busy ? "Einen Moment …" : trainer ? "Termin eintragen" : "Anfrage senden"} onPress={busy ? () => {} : request} />
        </View>
      )}
      <Err t={err} />
    </Card>
  );
}

function MeinBereich({ uid, active }) {
  return (
    <>
      <H2 a="MEIN" b="TRAINING" />
      <BookingCard compact />
      <Termine uid={uid} active={active} />
      <KundenPlaene uid={uid} />
      <Wuensche uid={uid} />
      <Fortschritt uid={uid} />
    </>
  );
}

function KundeDetail({ c, back, reload }) {
  const [active, setActive] = useState(c.active), [food, setFood] = useState(null), [err, setErr] = useState("");
  useEffect(() => {
    supabase.from("food_entries").select("id,name,kcal").eq("user_id", c.id).eq("day", dayKey(new Date())).order("created_at")
      .then(({ data, error }) => { if (error) setErr("Das Essen konnte nicht geladen werden."); setFood(data || []); });
  }, [c.id]);
  const toggle = async () => {
    const { error } = await supabase.from("profiles").update({ active: !active }).eq("id", c.id);
    if (error) setErr("Die Änderung konnte nicht gespeichert werden."); else { setActive(!active); reload(); }
  };
  const total = Math.round((food || []).reduce((t, x) => t + Number(x.kcal), 0));
  return (
    <>
      <Btn testID="kunde-zurueck" ghost icon="arrow-back" label="Alle Kunden" onPress={back} />
      <Text style={[s.h1, { marginTop: 16 }]}>{c.name || "Ohne Namen"}</Text>
      <Text style={[s.small, { marginBottom: 10 }]}>{active ? "Freigeschaltet" : "Wartet auf Freischaltung"}</Text>
      <Btn testID="kunde-aktiv" small ghost icon={active ? "lock-closed" : "lock-open"} label={active ? "Sperren" : "Freischalten"} onPress={toggle} />
      <Err t={err} />
      <View style={{ height: 12 }} />
      <Card>
        <Text style={s.title}>Essen heute</Text>
        <Text style={s.small}>{total} kcal{c.kcal_goal ? " von " + c.kcal_goal : ""}</Text>
        {(food || []).map(x => (
          <View key={x.id} style={s.planRow}>
            <OriginalText style={[s.p, { flex: 1, paddingRight: 10 }]}>{x.name}</OriginalText>
            <Text style={[s.p, { color: C.lime, fontWeight: "700" }]}>{Math.round(Number(x.kcal))} kcal</Text>
          </View>
        ))}
      </Card>
      <Termine uid={c.id} trainer />
      <KundenPlaene uid={c.id} trainer />
      <Wuensche uid={c.id} trainer />
      <Fortschritt uid={c.id} trainer />
    </>
  );
}

function Kunden() {
  const [list, setList] = useState(null), [req, setReq] = useState({}), [food, setFood] = useState({}), [open, setOpen] = useState(null), [err, setErr] = useState("");
  const load = async () => {
    const a = await supabase.from("profiles").select("id,name,active,kcal_goal").eq("role", "client").order("name");
    const b = await supabase.from("sessions").select("user_id").eq("status", "angefragt").gte("starts_at", new Date().toISOString());
    const f = await supabase.from("food_entries").select("user_id,kcal").eq("day", dayKey(new Date()));
    if (a.error || b.error || f.error) return setErr("Die Kundenliste konnte nicht geladen werden.");
    const r = {}; (b.data || []).forEach(x => { r[x.user_id] = (r[x.user_id] || 0) + 1; });
    const k = {}; (f.data || []).forEach(x => { k[x.user_id] = (k[x.user_id] || 0) + Number(x.kcal); });
    setErr(""); setReq(r); setFood(k); setList(a.data || []);
  };
  useEffect(() => { load(); }, []);
  const c = (list || []).find(x => x.id === open);
  if (c) return <KundeDetail c={c} back={() => { setOpen(null); load(); }} reload={load} />;
  return (
    <>
      <H2 a="MEINE" b="KUNDEN" />
      <Err t={err} />
      {list === null ? <Text style={s.small}>Wird geladen …</Text> : list.length === 0 ? <Text style={s.small}>Noch hat sich niemand registriert.</Text> : list.map(x => (
        <Pressable key={x.id} testID={"kunde-" + x.id} accessibilityRole="button" accessibilityLabel={"Kundin " + (x.name || "ohne Namen") + " öffnen"} onPress={() => setOpen(x.id)}>
          <Card style={s.row}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={s.title}>{x.name || "Ohne Namen"}</Text>
              <Text style={s.small}>Heute {Math.round(food[x.id] || 0)} kcal · {x.active ? "freigeschaltet" : "wartet auf Freischaltung"}</Text>
              {req[x.id] ? <Text style={[s.small, { color: C.lime, fontWeight: "700" }]}>{req[x.id] === 1 ? "1 Terminanfrage" : req[x.id] + " Terminanfragen"}</Text> : null}
            </View>
            <Ionicons name="chevron-forward" size={22} color={C.lime} />
          </Card>
        </Pressable>
      ))}
      <Btn testID="kunden-neu-laden" small ghost icon="refresh" label="Neu laden" onPress={load} />
      <View style={{ height: 16 }} />
    </>
  );
}

function Datenschutz() {
  const en = useLanguage() === "en";
  return (
    <Card>
      <Text style={s.title}>Datenschutz</Text>
      <Text style={s.small}>Wenn du ein Konto anlegst, speichern wir deinen Namen, deine E-Mail-Adresse, dein Tagesziel und deine Essens-Einträge. Die Daten liegen bei unserem Dienstleister Supabase auf Servern in Zürich.</Text>
      <Text style={[s.small, { marginTop: 8 }]}>Sehen können sie nur du und Andy Brandenberger als dein Trainer. Wir geben sie nicht weiter und nutzen sie nicht für Werbung. Deine Einträge kannst du jederzeit selbst löschen.</Text>
      <Text style={[s.small, { marginTop: 8 }]}>{en?"The optional barcode lookup sends only the product barcode to Open Food Facts; it does not send your account or diary. Meal categories, water, activity, personal macro targets, recent manually entered foods and the meal-break timer stay on this device. Food database searches, local image previews, custom meal templates, steps, weight records and dietary preferences also stay on this device. The app does not upload capture images or voice recordings. You can clear these data through your device's app/browser storage settings.":"Die freiwillige Barcode-Suche übermittelt nur die Produktnummer an Open Food Facts, keine Konto- oder Tagebuchdaten. Mahlzeitkategorien, Wasser, Aktivität, Makroziele, zuletzt manuell erfasste Lebensmittel und Essenspausen-Timer bleiben auf diesem Gerät. Lebensmittelsuche, lokale Bildvorschau, eigene Mahlzeitvorlagen, Schritte, Gewicht und Ernährungsvorlieben bleiben ebenfalls auf diesem Gerät. Die App lädt keine Fotos oder Sprachaufzeichnungen hoch. Du kannst diese Daten in den App-/Browser-Speichereinstellungen deines Geräts löschen."}</Text>
      <Text style={[s.small, { marginTop: 8 }]}>Für die Löschung deines Kontos oder eine Auskunft schreib an info@prime-athlete.ch. Verantwortlich: Andreas Brandenberger, Prime Athlete Performance.</Text>
      <View style={{ height: 12 }} />
      <Btn testID="datenschutz-link" small ghost icon="document-text" label="Datenschutzerklärung" onPress={() => Linking.openURL("https://paperformance.ch/policies/privacy-policy")} />
    </Card>
  );
}

function Konto({ session, profile }) {
  const lang = useLanguage();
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
        <OriginalText style={s.small}>{session.user.email}</OriginalText>
        <Text testID="konto-status" style={[s.small, { marginTop: 8, color: C.lime }]}>
          {!profile ? "Profil wird geladen …" : profile.role === "trainer" ? "Du bist als Trainer angemeldet." : profile.active ? "Dein Konto ist freigeschaltet." : "Dein Konto wartet auf die Freischaltung durch Andy. Dein Essen kannst du schon jetzt eintragen."}
        </Text>
        <View style={{ height: 14 }} />
        <Btn testID="logout-btn" ghost icon="log-out" label="Abmelden" onPress={() => supabase.auth.signOut()} />
      </Card>
      {profile && profile.role === "trainer" ? <Kunden /> : null}
      {profile && profile.role === "client" ? <MeinBereich uid={session.user.id} active={profile.active} /> : null}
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
        <Btn testID="konto-whatsapp" ghost icon="logo-whatsapp" label="Per WhatsApp schreiben" onPress={() => Linking.openURL(whatsapp(lang))} />
      </Card>
      <Datenschutz />
    </>
  );
}

export default function App() {
  const [lang, setLang] = useState("de");
  useEffect(() => { AsyncStorage.getItem("pa-language").then(v => { if(v === "en" || v === "de") setLang(v); }).catch(() => {}); }, []);
  useEffect(() => { if(typeof document !== "undefined") document.documentElement.lang = lang; },[lang]);
  const changeLanguage = v => { setLang(v); AsyncStorage.setItem("pa-language", v).catch(() => {}); };
  const [tab, setTab] = useState(()=>Platform.OS==="web"&&typeof window!=="undefined"&&new URLSearchParams(window.location.search).get("tab")==="essen"?"essen":"start");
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
    <LanguageContext.Provider value={lang}>
    <View style={s.page}>
    <View style={s.root}>
      <StatusBar style="light" />
      <View style={s.header}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Image source={require("./assets/logo.jpg")} style={s.logo} resizeMode="contain" accessibilityLabel="Prime Athlete Performance" />
          <View accessibilityLabel={lang === "en" ? "Language" : "Sprache"} style={{ flexDirection: "row", gap: 4 }}>
            {[["de","DE","Deutsch"],["en","EN","English"]].map(([code,label,spoken]) => <Pressable key={code} testID={"language-"+code} accessibilityRole="button" accessibilityLabel={spoken} accessibilityState={{ selected: lang===code }} onPress={()=>changeLanguage(code)} style={{paddingHorizontal:12,paddingVertical:10,borderRadius:8,borderWidth:1,borderColor:lang===code?C.lime:C.line,backgroundColor:lang===code?C.lime:C.card}}>
              <OriginalText style={{fontWeight:"800",color:lang===code?C.on:C.ink,fontSize:13}}>{label}</OriginalText>
            </Pressable>)}
          </View>
        </View>
        <View style={s.headerBar} />
      </View>
      <ScrollView key={tab} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {tab === "start" && <Start go={setTab} />}
        {tab === "artikel" && <Artikel trainer={!!(profile && profile.role === "trainer")} />}
        {tab === "plaene" && <Plaene scope={uid||"guest"} />}
        {tab === "essen" && <Essen session={session} profile={profile} reloadProfile={loadProfile} />}
        {tab === "buchen" && <Booking />}
        {tab === "konto" && <Konto session={session} profile={profile} />}
      </ScrollView>
      {tab !== "start" ? <View style={s.more}>
        <Text style={s.moreText}>Mehr nutzen?</Text>
        <Btn testID="more-whatsapp" small icon="logo-whatsapp" label="WhatsApp" onPress={() => Linking.openURL(whatsapp(lang))} />
        <View style={{ width: 8 }} />
        <Btn testID="more-shop" small ghost icon="cart" label="Shop" onPress={() => Linking.openURL(SHOP)} />
      </View> : null}
      <View style={s.nav}>
        {TABS.map(([id, label, icon]) => (
          <Pressable key={id} testID={"tab-" + id} accessibilityRole="tab" accessibilityLabel={id === "buchen" && lang === "en" ? "Book" : label} accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={s.navItem}>
            <View style={[s.navMark, tab === id && { backgroundColor: C.lime }]} />
            <Ionicons name={tab === id ? icon : icon + "-outline"} size={24} color={tab === id ? C.lime : C.mute} />
            <Text style={[s.navText, tab === id && { color: C.lime, fontWeight: "700" }]}>{id === "buchen" && lang === "en" ? "Book" : label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
    </View>
    </LanguageContext.Provider>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#000", alignItems: "center" },
  root: { flex: 1, width: "100%", maxWidth: 560, backgroundColor: C.bg },
  header: { paddingTop: Platform.OS === "web" ? 14 : 58, paddingHorizontal: 16, paddingBottom: 10, backgroundColor: "#000" },
  logo: { width: 160, height: 62 },
  heroBox: { minHeight: 400, justifyContent: "flex-end", marginBottom: 12, borderRadius: 16, borderWidth: 1, borderColor: C.lime, overflow: "hidden", backgroundColor: "#000" },
  heroImg: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" },
  heroFade: {},
  heroShade: { padding: 16, paddingTop: 8, backgroundColor: "rgba(10,11,9,0.72)" },
  flyer: { width: "62%", alignSelf: "center", aspectRatio: 900 / 1122, borderRadius: 12, marginVertical: 14 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  tile: { width: "48.5%", backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 14, marginBottom: 10, minHeight: 96, justifyContent: "space-between" },
  tileText: { color: C.ink, fontSize: 16, fontWeight: "700", marginTop: 10 },
  point: { flexDirection: "row", paddingVertical: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12, marginRight: 6, marginBottom: 6, minHeight: 36, justifyContent: "center" },
  chipOn: { backgroundColor: C.lime, borderColor: C.lime },
  chipText: { color: C.ink, fontSize: 14, fontWeight: "600" },
  listRow: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line, marginTop: 4 },
  iconBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 20 },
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
