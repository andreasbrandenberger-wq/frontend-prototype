// Training planner, performance journal and interval clock are local-only.
export const SPORTS=['strength','fitness','boxing','kickboxing'];
export const UNITS=['reps','seconds','minutes'];
export const MAX_PLANS=50,MAX_EXERCISES=30,MAX_LOGS=2000;
const clean=(value,max)=>String(value??'').trim().slice(0,max);
export const keyName=value=>clean(value,100).normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
export const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
export function integer(value,min,max){const s=String(value??'').trim();if(!/^\d+$/.test(s))return null;const n=Number(s);return Number.isInteger(n)&&n>=min&&n<=max?n:null;}
export function decimal(value,min,max){const s=String(value??'').trim();if(!/^\d+(?:[.,]\d{1,2})?$/.test(s))return null;const n=Number(s.replace(',','.'));return Number.isFinite(n)&&n>=min&&n<=max?n:null;}
export function validDate(value,today=localDate()){if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value>today)return false;const d=new Date(value+'T12:00:00');return Number.isFinite(d.getTime())&&localDate(d)===value&&value>='1900-01-01';}
export function validExercise(value){const name=clean(value?.name,100),unit=value?.unit,sets=integer(value?.sets,1,30),amount=integer(value?.amount,1,unit==='minutes'?120:unit==='seconds'?7200:500);return name&&UNITS.includes(unit)&&sets!==null&&amount!==null?{id:clean(value.id,80)||uid(),name,unit,sets,amount}:null;}
export function validPlan(value){const name=clean(value?.name,80),sport=value?.sport,exercises=Array.isArray(value?.exercises)?value.exercises.map(validExercise):[];if(!name||!SPORTS.includes(sport)||exercises.length<1||exercises.length>MAX_EXERCISES||exercises.some(x=>!x)||new Set(exercises.map(x=>x.id)).size!==exercises.length)return null;return{id:clean(value.id,80)||uid(),name,sport,exercises};}
export function validLog(value,today=localDate()){const name=clean(value?.name,100),date=clean(value?.date,10),reps=integer(value?.reps,1,500),raw=String(value?.weight??'').trim(),weight=raw===''?null:decimal(raw,0,1000);if(!name||!validDate(date,today)||reps===null||(raw!==''&&weight===null))return null;return{id:clean(value.id,80)||uid(),name,date,reps,weight};}
export function cleanData(value,today=localDate()){const unique=items=>Array.from(new Map(items.map(x=>[x.id,x])).values());return{plans:unique((Array.isArray(value?.plans)?value.plans:[]).slice(0,MAX_PLANS).map(validPlan).filter(Boolean)),logs:unique((Array.isArray(value?.logs)?value.logs:[]).slice(0,MAX_LOGS).map(x=>validLog(x,today)).filter(Boolean))};}
export function progressStats(logs,name){const selected=logs.filter(x=>keyName(x.name)===keyName(name)).sort((a,b)=>a.date.localeCompare(b.date));const weighted=selected.filter(x=>x.weight!==null);return{count:selected.length,maxWeight:weighted.length?Math.max(...weighted.map(x=>x.weight)):null,maxReps:selected.length?Math.max(...selected.map(x=>x.reps)):null,latest:selected.slice(-14),history:selected};}
export function timerConfig(v){const rounds=integer(v.rounds,1,30),work=integer(v.work,5,1200),rest=integer(v.rest,0,600);return rounds===null||work===null||rest===null?null:{rounds,work,rest};}
export function startTimer(config,now=Date.now()){return{config,phase:'work',round:1,status:'running',deadline:now+config.work*1000,remainingMs:config.work*1000,transition:0};}
export function advanceTimer(s,now=Date.now()){
 if(!s||s.status!=='running')return s;let next={...s};
 // Each deadline derives from the previous deadline, so background delays never accumulate drift.
 while(now>=next.deadline){next.transition++;if(next.phase==='work'&&next.round>=next.config.rounds){return{...next,status:'finished',phase:'done',remainingMs:0};}
  if(next.phase==='work'&&next.config.rest>0){next.phase='rest';next.deadline+=next.config.rest*1000;}else{next.phase='work';next.round++;next.deadline+=next.config.work*1000;}}
 next.remainingMs=Math.max(0,Math.min((next.phase==='work'?next.config.work:next.config.rest)*1000,next.deadline-now));return next;
}
export function pauseTimer(s,now=Date.now()){const current=advanceTimer(s,now);return current?.status==='running'?{...current,status:'paused'}:current;}
export function resumeTimer(s,now=Date.now()){return s?.status==='paused'?{...s,status:'running',deadline:now+s.remainingMs}:s;}
export const formatTime=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
