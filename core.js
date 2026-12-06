import {combined} from './config.js';
export const STORAGE_KEY = combined ? 'still.v1:' + new URL('./',import.meta.url).pathname : 'still.v1';
export const freshState = () => ({version:1, weights:{}, checkins:{}, fasts:[], activeFast:null, supplements:[], meals:[], reminders:{enabled:false,time:'09:00',lastDate:''}, unit:'kg'});
export function dateKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function validDate(s) { if(typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d=new Date(s+'T12:00:00');return !isNaN(d)&&dateKey(d)===s; }
export function elapsedHours(fast,now=Date.now()) { return fast ? Math.max(0,(now-fast.start)/3600000) : 0; }
export function fastingStage(hours) { return Math.min(8,hours<4?0:hours<12?1:hours<24?2:Math.floor(hours/24)+2); }
export function clockText(hours) { const s=Math.floor(hours*3600);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':'); }
export function averageWeight(weights,end=dateKey()) { const cutoff=new Date(end+'T12:00:00');cutoff.setDate(cutoff.getDate()-6);const from=dateKey(cutoff);const values=Object.entries(weights).filter(([d])=>d>=from&&d<=end).map(([,v])=>v.kg);return values.length?values.reduce((a,b)=>a+b,0)/values.length:null; }
export const displayWeight=(kg,unit='kg')=>kg*(unit==='lb'?2.2046226218:1);
export const toKg=(value,unit='kg')=>value/(unit==='lb'?2.2046226218:1);
export function calendarDays(year,month) { const first=new Date(year,month,1); const offset=(first.getDay()+6)%7;const count=new Date(year,month+1,0).getDate(); return Array.from({length:Math.ceil((offset+count)/7)*7},(_,i)=>i>=offset&&i<offset+count?dateKey(new Date(year,month,i-offset+1)):null); }
export function validateState(s) {
  const fail=()=>{throw new Error('This backup is invalid or uses an unsupported format.');};
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const string=(x,max=2000)=>typeof x==='string'&&x.length<=max;
  const finite=x=>typeof x==='number'&&Number.isFinite(x);
  const fast=f=>obj(f)&&string(f.id,80)&&finite(f.start)&&f.start>0&&f.start<=Date.now()+60000&&[12,14,16,72,96,120,144,168].includes(f.target);
  if(!obj(s)||s.version!==1||!obj(s.weights)||!obj(s.checkins)||!Array.isArray(s.fasts)||!Array.isArray(s.supplements)||!Array.isArray(s.meals)||!obj(s.reminders)||!['kg','lb'].includes(s.unit))fail();
  if(s.activeFast!==null&&!fast(s.activeFast))fail();
  for(const [d,v]of Object.entries(s.weights))if(!validDate(d)||d>dateKey()||!obj(v)||!finite(v.kg)||v.kg<20||v.kg>500||!string(v.note))fail();
  for(const [d,v]of Object.entries(s.checkins))if(!validDate(d)||!obj(v)||!['good','okay','unwell'].includes(v.mood)||!string(v.note))fail();
  for(const f of s.fasts)if(!fast(f)||!finite(f.end)||f.end<f.start||f.end>Date.now()+60000)fail();
  for(const p of s.supplements)if(!obj(p)||!string(p.id,80)||!string(p.name,120)||!string(p.note)||!Array.isArray(p.taken)||!p.taken.every(validDate))fail();
  for(const m of s.meals)if(!obj(m)||!string(m.id,80)||!validDate(m.date)||!string(m.name,120)||!finite(m.low)||!finite(m.high)||m.low<0||m.high<m.low||m.high>10000||(m.best!==undefined&&(!finite(m.best)||m.best<m.low||m.best>m.high))||(m.protein!==undefined&&(!finite(m.protein)||m.protein<0||m.protein>1000))||!string(m.note)||!['manual','ai'].includes(m.source))fail();
  if(typeof s.reminders.enabled!=='boolean'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s.reminders.time)||!(s.reminders.lastDate===''||validDate(s.reminders.lastDate)))fail();
  return s;
}
