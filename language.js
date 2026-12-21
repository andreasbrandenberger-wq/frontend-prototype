import { EN } from "./translations.js";
const upper = Object.fromEntries(Object.entries(EN).map(([k,v]) => [k.toUpperCase(),v.toUpperCase()]));

// Translate at presentation boundaries; backend keys, customer-entered text,
// training dates, monetary values and data identities are never modified.
export function translate(value, lang) {
  if (lang !== "en" || typeof value !== "string" || !value) return value;
  if (Object.hasOwn(EN,value)) return EN[value];
  if (Object.hasOwn(upper,value) && value === value.toUpperCase()) return upper[value];
  const trimmed = value.trim();
  if (trimmed !== value && Object.hasOwn(EN,trimmed)) {
    return value.replace(trimmed, EN[trimmed]);
  }
  if (trimmed !== value && Object.hasOwn(upper,trimmed) && trimmed === trimmed.toUpperCase()) {
    return value.replace(trimmed, upper[trimmed]);
  }
  let m;
  if ((m = value.match(/^(So|Mo|Di|Mi|Do|Fr|Sa), (.*)$/))) return EN[m[1]] + ", " + m[2];
  if ((m = value.match(/^(Einheit|Tag) (\d+)(:? )(.+)$/))) return translate(m[1] + " ",lang)+m[2]+m[3]+translate(m[4],lang);
  if ((m = value.match(/^(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag): (.+)$/))) return EN[m[1]] + ": " + translate(m[2],lang);
  if ((m = value.match(/^(.*) \(Beispielbild\)$/))) return translate(m[1],lang)+" (serving suggestion)";
  if ((m = value.match(/^(.*) ausprobiert$/))) return translate(m[1],lang)+" tried";
  if ((m = value.match(/^(Eintrag|Plan) (.*) löschen$/))) return (m[1]==="Plan"?"Delete plan ":"Delete entry ")+m[2];
  if ((m = value.match(/^Übung (.*) entfernen$/))) return "Remove exercise "+m[1];
  if ((m = value.match(/^Kundin (.*) öffnen$/))) return "Open client "+translate(m[1],lang);
  if ((m = value.match(/^von (\d+) kcal$/))) return "of "+m[1]+" kcal";
  if ((m = value.match(/^ · (\d+) % erreicht$/))) return " · "+m[1]+"% achieved";
  if ((m = value.match(/^(\d+) Terminanfragen$/))) return m[1]+" appointment requests";
  if ((m = value.match(/^([+-]?[\d.]+) kg seit der ersten Messung$/))) return m[1]+" kg since the first measurement";
  if ((m = value.match(/^Bauch (.*)$/))) return "Waist "+m[1];
  if (/^[\d+–×\s.]+(?:(?:Min\.|Sek\.|je (?:Seite|Bein|Richtung)|pro Seite).*)$/.test(value)) {
    return value.replace(/Min\./g,"min").replace(/Sek\./g,"sec").replace(/je Seite|pro Seite/g,"per side").replace(/je Bein/g,"per leg").replace(/je Richtung/g,"each direction");
  }
  return value;
}
