import React, { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { useLanguage } from "./i18n";
import { supabase } from "./supabase";

const h = React.createElement;
const C = { bg: "#0a0b09", card: "#14160f", ink: "#f4f6ee", mute: "#a2a894", line: "#2a2e22", lime: "#c8f52c", red: "#fca5a5" };
const PASS_TYPES = [
  ["self_defence_boxing", "Selbstverteidigung / Kinderboxen", "Self-defence / children's boxing"],
  ["mma", "MMA Kinder / Jugendliche", "MMA children / teens"],
  ["personal_training", "Personal Training", "Personal training"],
];
const COLS = "id,user_id,kind,assigned_on,initial_used,attendance_dates,used_sessions,revision,created_at";
const tx = (en, de, english) => en ? english : de;
const typeName = (kind, en) => { const p = PASS_TYPES.find(x => x[0] === kind); return p ? p[en ? 2 : 1] : kind; };
export function todayZurich(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
    const get = k => parts.find(x => x.type === k).value;
    return [get("year"), get("month"), get("day")].join("-");
  } catch (_) {
    const p = n => String(n).padStart(2, "0");
    return [now.getFullYear(), p(now.getMonth() + 1), p(now.getDate())].join("-");
  }
}
export function validDate(value, today = todayZurich()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value > today) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
const displayDate = (v, en) => en ? v : (v || "").split("-").reverse().join(".");
const dateInput = (value, onChange, id) => h(TextInput, {
  value, onChangeText: onChange, testID: id, style: s.input, placeholder: "YYYY-MM-DD",
  placeholderTextColor: C.mute, autoCapitalize: "none", autoCorrect: false, maxLength: 10,
  accessibilityLabel: "Datum / Date (YYYY-MM-DD)",
});
const line = (text, style = s.small, extra = {}) => h(Text, { style, ...extra }, text);
const panel = (children, key) => h(View, { style: s.panel, key }, children);
const button = (label, onPress, { secondary = false, disabled = false, id } = {}) => h(Pressable, {
  testID: id, accessibilityRole: "button", accessibilityLabel: label, accessibilityState: { disabled },
  disabled, onPress, style: ({ pressed }) => [s.button, secondary && s.secondary, (disabled || pressed) && s.dim],
}, line(label, [s.buttonText, secondary && s.secondaryText]));
const meter = used => h(View, { accessibilityLabel: used + " / 10", style: s.meter },
  Array.from({ length: 10 }, (_, i) => h(View, { key: i, style: [s.segment, i < used && s.filled] })));

export function TrainingPassSummary({ cards }) {
  const en = useLanguage() === "en";
  if (!cards || !cards.length) return null;
  const active = cards.filter(c => Number(c.used_sessions) < 10);
  return h(View, { style: { marginTop: 5 } },
    active.length ? active.map(c => h(Text, { key: c.id, style: s.summary },
      typeName(c.kind, en) + ": " + c.used_sessions + "/10 · " + (10 - Number(c.used_sessions)) + tx(en, " frei", " left")))
      : line(tx(en, "10er-Karten aufgebraucht", "10-session cards used up"), s.small));
}

export default function TrainingPasses({ uid, trainer = false }) {
  const en = useLanguage() === "en";
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [formOpen, setFormOpen] = useState(false);
  const [kind, setKind] = useState(PASS_TYPES[0][0]);
  const [assignedOn, setAssignedOn] = useState(todayZurich);
  const [initial, setInitial] = useState("0");
  const [dates, setDates] = useState({});
  const [undo, setUndo] = useState(null);
  const [history, setHistory] = useState({});
  const [duplicate, setDuplicate] = useState(null);
  const mounted = useRef(true);
  const loadSequence = useRef(0);

  async function load() {
    const request = ++loadSequence.current;
    setError("");
    try {
      const result = await supabase.from("training_passes").select(COLS).eq("user_id", uid)
        .order("created_at", { ascending: false });
      if (!mounted.current || request !== loadSequence.current) return;
      if (result.error) throw result.error;
      setRows(result.data || []);
    } catch (_) {
      if (mounted.current && request === loadSequence.current) setError(tx(en, "Die Trainingskarten konnten nicht geladen werden. Bitte erneut versuchen.", "The training cards could not be loaded. Please try again."));
    }
  }
  useEffect(() => {
    mounted.current = true;
    setRows(null);
    load();
    return () => { mounted.current = false; loadSequence.current++; };
  }, [uid]);

  async function run(action, success) {
    if (!trainer || busyRef.current) return;
    busyRef.current = true;
    loadSequence.current++;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      if (mounted.current) setNotice(success);
    } catch (e) {
      if (!mounted.current) return;
      if (e && e.code === "PASS_CONFLICT") {
        await load();
        setError(tx(en, "Die Karte wurde inzwischen geändert. Bitte kontrolliere das aktualisierte Guthaben.", "The card changed in the meantime. Please check the refreshed balance."));
      } else {
        setError(tx(en, "Die Änderung konnte nicht gespeichert werden. Bitte Guthaben neu laden und nochmals prüfen.", "The change could not be saved. Refresh the balance and check again."));
      }
    } finally {
      busyRef.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  function replaceCard(card) {
    if (!mounted.current) return;
    setRows(previous => (previous || []).map(x => x.id === card.id ? card : x));
  }
  async function assign() {
    if (rows === null) return;
    const start = initial.trim();
    if (!/^(?:[0-9]|10)$/.test(start)) {
      setError(tx(en, "Bitte eine Zahl von 0 bis 10 eingeben.", "Enter a number from 0 to 10.")); return;
    }
    if (!validDate(assignedOn)) {
      setError(tx(en, "Bitte ein gültiges Datum bis heute eingeben (JJJJ-MM-TT).", "Enter a valid date no later than today (YYYY-MM-DD).")); return;
    }
    await run(async () => {
      const r = await supabase.from("training_passes").insert({
        user_id: uid, kind, assigned_on: assignedOn, initial_used: Number(start),
      }).select(COLS).single();
      if (r.error || !r.data) throw r.error || new Error("no record");
      if (mounted.current) {
        setRows(old => [r.data, ...(old || [])]);
        setFormOpen(false); setInitial("0"); setAssignedOn(todayZurich());
      }
    }, tx(en, "10er-Karte zugeordnet.", "10-session card assigned."));
  }
  async function updateCard(card, changes) {
    const r = await supabase.from("training_passes")
      .update({ ...changes, revision: card.revision + 1 }).eq("id", card.id)
      .eq("user_id", uid).eq("revision", card.revision).select(COLS).maybeSingle();
    if (r.error) throw r.error;
    if (!r.data) throw { code: "PASS_CONFLICT" };
    replaceCard(r.data);
  }
  async function debit(card, confirmed = false) {
    if (Number(card.used_sessions) >= 10) return;
    const day = dates[card.id] ?? todayZurich();
    if (!validDate(day)) { setError(tx(en, "Bitte ein gültiges Trainingsdatum bis heute eingeben (JJJJ-MM-TT).", "Enter a valid session date no later than today (YYYY-MM-DD).")); return; }
    const oldDates = card.attendance_dates || [];
    // Multiple sessions in a day are valid, but require a deliberate second confirmation.
    if (oldDates.includes(day) && !confirmed) { setDuplicate({ id: card.id, day }); return; }
    setDuplicate(null); setUndo(null);
    await run(() => updateCard(card, { attendance_dates: [...oldDates, day] }),
      tx(en, "Ein Training abgebucht.", "One session logged."));
  }
  async function reverse(card, index) {
    setUndo(null); setDuplicate(null);
    const oldDates = card.attendance_dates || [];
    const changes = index === -1
      ? { initial_used: Number(card.initial_used) - 1 }
      : { attendance_dates: oldDates.filter((_, i) => i !== index) };
    await run(() => updateCard(card, changes), tx(en, "Ein Training wieder gutgeschrieben.", "One session restored."));
  }

  function renderCard(card) {
    const used = Number(card.used_sessions), left = 10 - used;
    const visits = card.attendance_dates || [];
    const isOpen = !!history[card.id];
    const day = dates[card.id] ?? todayZurich();
    const currentUndo = undo && undo.id === card.id ? undo : null;
    const currentDuplicate = duplicate && duplicate.id === card.id && duplicate.day === day;
    return panel([
      h(View, { key: "title", style: s.top },
        h(View, { style: { flex: 1 } }, line(typeName(card.kind, en), s.title),
          line(tx(en, "Zugeordnet am ", "Assigned ") + displayDate(card.assigned_on, en))),
        line(left === 0 ? tx(en, "AUFGEBRAUCHT", "USED UP") : left <= 2 ? tx(en, "BALD LEER", "LOW BALANCE") : tx(en, "AKTIV", "ACTIVE"), [s.tag, left <= 2 && { color: left === 0 ? C.mute : C.lime }])),
      h(View, { key: "count", style: s.countRow },
        h(View, { style: { flex: 1 } }, line(used + " / 10", s.count), line(tx(en, "Absolviert", "Used"))),
        h(View, { style: { alignItems: "flex-end" } }, line(String(left), [s.count, { color: C.lime }]), line(tx(en, "Verbleibend", "Remaining")))),
      h(View, { key: "meter" }, meter(used)),
      trainer && left > 0 ? h(View, { key: "debit", style: { gap: 8, marginTop: 14 } },
        line(tx(en, "Trainingsdatum (JJJJ-MM-TT)", "Session date (YYYY-MM-DD)")),
        dateInput(day, v => { setDates(old => ({ ...old, [card.id]: v })); setDuplicate(null); }, "pass-attendance-date-" + card.id),
        button(tx(en, "1 Training abbuchen", "Log one session"), () => debit(card), { disabled: busy, id: "pass-debit-" + card.id }),
        currentDuplicate ? h(View, { style: s.confirm },
          line(tx(en, "An diesem Datum ist bereits ein Training erfasst. Noch eine Einheit abbuchen?", "A session is already logged on this date. Log another?"), s.body),
          button(tx(en, "Ja, weitere Einheit", "Yes, another session"), () => debit(card, true), { disabled: busy }),
          button(tx(en, "Abbrechen", "Cancel"), () => setDuplicate(null), { secondary: true, disabled: busy })) : null) : null,
      h(View, { key: "history", style: { marginTop: 12 } },
        button(isOpen ? tx(en, "Verlauf ausblenden", "Hide history") : tx(en, "Trainingsverlauf anzeigen", "Show session history"),
          () => setHistory(old => ({ ...old, [card.id]: !isOpen })), { secondary: true, id: "pass-history-" + card.id }),
        isOpen ? h(View, { style: { marginTop: 8 } },
          Number(card.initial_used) > 0 ? h(View, { style: s.historyRow },
            line(card.initial_used + tx(en, " bereits absolviert (nachgetragen)", " previously completed (opening balance)"), [s.body, { flex: 1 }]),
            trainer ? button(tx(en, "−1 korrigieren", "Correct −1"), () => setUndo({ id: card.id, index: -1 }), { secondary: true, disabled: busy }) : null) : null,
          ...visits.map((v, i) => ({ v, i })).reverse().map(({ v, i }) => h(View, { style: s.historyRow, key: i },
            line(displayDate(v, en), [s.body, { flex: 1 }]),
            trainer ? button(tx(en, "Rückgängig", "Undo"), () => setUndo({ id: card.id, index: i }), { secondary: true, disabled: busy, id: "pass-undo-" + card.id + "-" + i }) : null)),
          used === 0 ? line(tx(en, "Noch keine Trainings erfasst.", "No sessions recorded yet.")) : null,
          trainer && currentUndo ? h(View, { style: s.confirm },
            line(tx(en, "Diese Einheit wirklich wieder gutschreiben?", "Restore this session to the balance?"), s.body),
            button(tx(en, "Ja, gutschreiben", "Yes, restore"), () => reverse(card, currentUndo.index), { disabled: busy, id: "pass-undo-confirm-" + card.id }),
            button(tx(en, "Abbrechen", "Cancel"), () => setUndo(null), { secondary: true, disabled: busy })) : null) : null),
    ], card.id);
  }
  const active = (rows || []).filter(c => Number(c.used_sessions) < 10);
  const completed = (rows || []).filter(c => Number(c.used_sessions) >= 10);
  return h(View, { testID: "training-passes", style: s.section },
    h(View, { style: s.top }, line(trainer ? tx(en, "10ER-ABOS", "10-SESSION CARDS") : tx(en, "MEINE 10ER-ABOS", "MY 10-SESSION CARDS"), s.heading),
      button(tx(en, "Neu laden", "Refresh"), load, { secondary: true, disabled: busy, id: "pass-refresh" })),
    line(trainer ? tx(en, "Ordne eine 10er-Karte zu und buche nur tatsächlich besuchte Trainings ab.", "Assign a 10-session card and log only attended sessions.") :
      tx(en, "Hier siehst du deine Trainingsguthaben. Andy verwaltet die Abbuchungen.", "Here is your session balance. Andy manages attendance.")),
    error ? line(error, s.error, { accessibilityLiveRegion: "polite" }) : null,
    notice ? line(notice, s.notice, { accessibilityLiveRegion: "polite" }) : null,
    rows === null ? (error ? null : line(tx(en, "Wird geladen …", "Loading …"))) : !rows.length ? line(tx(en, "Noch keine 10er-Karte zugeordnet.", "No 10-session card assigned yet."), s.body) : null,
    trainer && rows !== null ? h(View, { style: { marginVertical: 8 } },
      button(formOpen ? tx(en, "Zuweisung schliessen", "Close assignment") : tx(en, "+ 10er-Karte zuordnen", "+ Assign 10-session card"),
        () => { setFormOpen(!formOpen); setError(""); }, { secondary: formOpen, disabled: busy, id: "pass-assign-open" }),
      formOpen ? h(View, { style: [s.panel, { marginTop: 8, gap: 8 }] },
        line(tx(en, "Art der 10er-Karte", "Type of 10-session card"), s.title),
        ...PASS_TYPES.map(p => button(p[en ? 2 : 1], () => setKind(p[0]), { secondary: kind !== p[0], disabled: busy, id: "pass-kind-" + p[0] })),
        line(tx(en, "Zuweisungsdatum (JJJJ-MM-TT)", "Assignment date (YYYY-MM-DD)")),
        dateInput(assignedOn, setAssignedOn, "pass-assigned-on"),
        line(tx(en, "Bereits absolvierte Trainings (0–10)", "Sessions already completed (0–10)")),
        h(TextInput, { testID: "pass-initial", value: initial, onChangeText: setInitial, style: s.input,
          keyboardType: "number-pad", maxLength: 2, accessibilityLabel: tx(en, "Bereits absolvierte Trainings", "Previously completed sessions") }),
        line(tx(en, "Es wird keine Zahlung oder Buchung ausgelöst.", "No payment or booking is triggered.")),
        button(tx(en, "Karte speichern", "Save card"), assign, { disabled: busy, id: "pass-assign-save" })) : null) : null,
    ...active.map(renderCard),
    completed.length ? line(tx(en, "Aufgebrauchte Karten", "Completed cards"), s.title) : null,
    ...completed.map(renderCard));
}

const s = StyleSheet.create({
  section: { gap: 8, marginBottom: 14 },
  heading: { flex: 1, color: C.ink, fontSize: 20, fontWeight: "900", fontStyle: "italic" },
  panel: { backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 16, padding: 14, gap: 8, marginBottom: 4 },
  top: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { color: C.ink, fontSize: 17, fontWeight: "700" },
  body: { color: C.ink, fontSize: 15, lineHeight: 21 },
  small: { color: C.mute, fontSize: 13, lineHeight: 19 },
  summary: { color: C.lime, fontSize: 13, lineHeight: 19, fontWeight: "700" },
  tag: { color: C.lime, fontWeight: "800", fontSize: 11, maxWidth: "38%", textAlign: "right" },
  countRow: { flexDirection: "row", alignItems: "center", marginTop: 9 },
  count: { color: C.ink, fontSize: 32, fontWeight: "900" },
  meter: { flexDirection: "row", height: 11, gap: 3, marginVertical: 4 },
  segment: { flex: 1, borderRadius: 3, backgroundColor: C.line },
  filled: { backgroundColor: C.lime },
  button: { backgroundColor: C.lime, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 10, alignItems: "center", justifyContent: "center", minHeight: 42 },
  buttonText: { color: C.bg, fontWeight: "800", fontSize: 14, textAlign: "center" },
  secondary: { backgroundColor: "transparent", borderWidth: 1, borderColor: C.line },
  secondaryText: { color: C.ink },
  dim: { opacity: 0.45 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, backgroundColor: C.bg, color: C.ink, fontSize: 16, padding: 10 },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 8, borderTopWidth: 1, borderColor: C.line, paddingVertical: 8 },
  confirm: { borderWidth: 1, borderColor: C.lime, borderRadius: 12, padding: 10, gap: 8 },
  error: { color: C.red, fontSize: 14 },
  notice: { color: C.lime, fontSize: 14 },
});
