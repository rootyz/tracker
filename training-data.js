import {validDate} from './core.js';

const prefix = 'tracker-v3-';
const sessions = {climbA:'Climb / park A', climbB:'Climb / park B', strengthA:'Strength A', strengthB:'Strength B', move:'Walk & mobility'};
const choices = {loc:['climb','park','home'],wt:['bw','kg'],block:['1','2','3'],theme:['light','dark'],scenery:['auto','still'],'card-view':['guide','compact']};
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const isoWeek = s => /^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(s);
const allowedKey = k => Object.hasOwn(choices,k) || ['criteria','tests','checkins'].includes(k) ||
  (k.startsWith('day-') && validDate(k.slice(4))) || (k.startsWith('week-') && isoWeek(k.slice(5)));
export function weekOf(date) {
  const d=new Date(date+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));
  return d.getUTCFullYear()+'-W'+String(Math.ceil(((d-Date.UTC(d.getUTCFullYear(),0,1))/86400000+1)/7)).padStart(2,'0');
}
function read(storage,key){const raw=storage.getItem(prefix+key);return raw===null?null:JSON.parse(raw);}
export function trainingOn(storage,date) {
  const day=read(storage,'day-'+date)||{}, week=read(storage,'week-'+weekOf(date))||{};
  const names=Object.entries(sessions).filter(([id])=>week.sessions?.[id]===date).map(([id,name])=>{
    const loc=week.sessionLocations?.[id];
    return id.startsWith('climb') && ['climb','park'].includes(loc) ? (loc==='climb'?'Climb ':'Park ')+id.slice(-1) : name;
  });
  if(day.homeWorkoutDone)names.push('At-home workout');
  const mobility=Object.keys(day.steps||{}).filter(k=>day.steps[k] && k.startsWith('day/') && !k.startsWith('day/home-') && !k.startsWith('day/travel-bar/')).length;
  return {names,mobility,home:!!day.homeWorkoutDone};
}
export function trainingKeys(storage) {
  return Object.keys(storage).filter(k=>k.startsWith(prefix)&&allowedKey(k.slice(prefix.length)));
}
const fail=()=>{throw Error('Workout backup contains invalid records.');};
const safeId=s=>/^[\w/.-]{1,160}$/.test(s) && !['__proto__','prototype','constructor'].includes(s);
const mapOf=(v,ok)=>plain(v)&&Object.entries(v).every(([k,x])=>safeId(k)&&ok(x,k));
const bool=v=>typeof v==='boolean';
const index=v=>Number.isInteger(v)&&v>=0&&v<100;
const count=v=>Number.isFinite(v)&&v>=0;
const text=v=>typeof v==='string'&&v.length<=20000;
export function validateTraining(data) {
  if(!plain(data))fail();
  for(const [k,v] of Object.entries(data)) {
    if(!allowedKey(k))fail();
    if(Object.hasOwn(choices,k)){if(!choices[k].includes(v))fail();continue;}
    if(k==='criteria'){if(!mapOf(v,bool))fail();continue;}
    if(k==='tests'){if(!Array.isArray(v)||!v.every(t=>plain(t)&&validDate(t.date)&&count(t.pullups)&&count(t.dips)))fail();continue;}
    if(k==='checkins'){
      if(!mapOf(v,(c,w)=>isoWeek(w)&&plain(c)&&['','better','same','worse'].includes(c.sciatic)&&text(c.best)&&text(c.adjust)&&validDate(c.savedAt)))fail();
      continue;
    }
    if(!plain(v))fail();
    if(k.startsWith('day-')){
      for(const [field,x] of Object.entries(v)){
        if(field==='mode'){if(!['full','rushed','travel','pelvic'].includes(x))fail();}
        else if(field==='steps'){if(!mapOf(x,bool))fail();}
        else if(field==='variants'){if(!mapOf(x,index))fail();}
        else if(!safeId(field)||!bool(x))fail();
      }
    }else{
      if(!mapOf(v.sessions,(x,id)=>Object.hasOwn(sessions,id)&&(x===null||validDate(x)))||!mapOf(v.checks,bool))fail();
      if(v.variants&&!mapOf(v.variants,index))fail();
      if(v.focus&&!mapOf(v.focus,(x)=>index(x)&&x<3))fail();
      if(v.sessionLocations&&!mapOf(v.sessionLocations,x=>choices.loc.includes(x)))fail();
    }
  }
  return data;
}
export function exportTraining(storage) {
  return validateTraining(Object.fromEntries(trainingKeys(storage).map(k=>[k.slice(prefix.length),JSON.parse(storage.getItem(k))])));
}
export const trainingPrefix=prefix;
