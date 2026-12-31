// Commercial reuse is expressly permitted with source attribution.
// Source: Swiss Food Composition Database BLV/FSVO V7.1, 01.07.2026,
// https://www.naehrwertdaten.ch/en/downloads/ — generic foods, edible portion, kcal / g per 100 g.
import catalog from './food-catalog.json';
export const FOOD_COUNT = catalog.length;
export const normalizeFood = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').trim();
export const numberValue = value => /^\d+(?:[.,]\d{1,2})?$/.test(String(value??'').trim()) ? Number(String(value).trim().replace(',','.')) : NaN;
export function searchFoods(input, lang) {
  const q = normalizeFood(input), m = q.match(/^(\d+(?:[.,]\d{1,2})?)\s*(?:g|gramm|grams)\s+(.+)$/);
  const name = (m ? m[2] : q).replace(/\boats\b/g,"oat flakes"), grams=m?numberValue(m[1]):100;
  if (name.length < 2 || grams<=0 || grams>2000) return [];
  const words = name.split(/\s+/);
  return catalog.map(r=>{
    const primary=normalizeFood(r[lang==='en'?2:1]);
    const all=normalizeFood(r.slice(1,5).join(' '));
    return {row:r,rank:primary===name?0:primary.startsWith(name)?1:primary.includes(name)?2:all.includes(name)?3:words.every(w=>all.includes(w))?4:99};
  }).filter(r=>r.rank<99).sort((a,b)=>a.rank-b.rank || a.row[lang==='en'?2:1].length-b.row[lang==='en'?2:1].length).slice(0,12).map(({row:r})=>({id:r[0],name:r[lang==='en'?2:1],kcal:r[5],p:r[6],c:r[7],f:r[8],grams}));
}
// Pasted/OCR text: accept unambiguous explicitly labelled grams and kcal; reject serving labels and multi-column ambiguity.
export function parseLabel(text) {
  const raw=String(text||'').replace(/\r/g,'');
  if (!/(?:100\s*(?:g|ml)|per\s*100)/i.test(raw)) return null;
  if (/(?:per serving|pro portion|je portion|portion size|per portion)/i.test(raw)) return null;
  const ds='(\\d+(?:[.,]\\d{1,2})?)';
  const lines=raw.split('\n').map(line=>line.trim());
  const exactMacro=labels=>{
    const prefix=new RegExp('^(?:'+labels+')(?=\\s|:)','i');
    const found=lines.filter(line=>prefix.test(line));
    if(found.length!==1)return NaN;
    const parsed=found[0].match(new RegExp('^(?:'+labels+')\\s*:?\\s*'+ds+'\\s*g$','i'));
    return parsed?numberValue(parsed[1]):NaN;
  };
  const energyLines=lines.filter(line=>/(?:energie|energy|brennwert|kcal)/i.test(line));
  const energy=energyLines.length===1?energyLines[0].match(new RegExp('^(?:(?:energie|energy|brennwert)\\s*:?\\s*)?(?:\\d+(?:[.,]\\d{1,2})?\\s*kJ\\s*[/,;]?\\s*)?'+ds+'\\s*kcal$','i')):null;
  const vals={kcal:energy?numberValue(energy[1]):NaN,p:exactMacro('eiweiss|eiweiß|protein'),c:exactMacro('kohlenhydrate|carbohydrates?|carbs'),f:exactMacro('fett|fat')};
  if(Object.values(vals).some(v=>!Number.isFinite(v)||v<0)||vals.kcal>1000||[vals.p,vals.c,vals.f].some(v=>v>100)||vals.p+vals.c+vals.f>102)return null;
  return vals;
}
export function validWeight(value) {const n=numberValue(value);return Number.isFinite(n)&&n>=20&&n<=500?n:null;}
export function validSteps(value) {const n=numberValue(value);return Number.isInteger(n)&&n>=0&&n<=200000?n:null;}
export const DIETS = [
  ['balanced','Ausgewogen','Balanced',[['Haferflocken, Joghurt und Beeren','Oats, yoghurt and berries'],['Linsen, Reis und Salat','Lentils, rice and salad'],['Kartoffeln, Gemüse und Fisch','Potatoes, vegetables and fish']]],
  ['vegan','Vegan','Vegan',[['Hafer mit angereichertem Sojadrink, Beeren und Nüssen','Oats with fortified soy drink, berries and nuts'],['Kichererbsen-Gemüse-Bowl mit Vollkornreis','Chickpea and vegetable bowl with brown rice'],['Tofu, Broccoli und Quinoa','Tofu, broccoli and quinoa']]],
  ['med','Mediterran','Mediterranean',[['Vollkornbrot, Tomaten und Hummus','Wholegrain bread, tomatoes and hummus'],['Linsen-Gemüse-Salat mit Olivenöl','Lentil and vegetable salad with olive oil'],['Fisch oder Bohnen, Ofengemüse und Kartoffeln','Fish or beans, roasted vegetables and potatoes']]],
  ['protein','Eiweissbetont','Protein-focused',[['Skyr oder Sojajoghurt, Hafer und Obst','Skyr or soy yoghurt, oats and fruit'],['Poulet oder Tofu, Reis und Gemüse','Chicken or tofu, rice and vegetables'],['Bohnen, Quinoa und Gemüse','Beans, quinoa and vegetables']]],
  ['vegetarian','Vegetarisch','Vegetarian',[['Vollkornbrot, Ei und Gemüse','Wholegrain bread, egg and vegetables'],['Linsensalat mit Feta und Brot','Lentil salad with feta and bread'],['Gemüseomelette mit Kartoffeln','Vegetable omelette with potatoes']]],
];
