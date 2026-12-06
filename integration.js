import {exportTraining, validateTraining, trainingKeys, trainingPrefix} from './training-data.js';
import {validateState as validatePlanner, blankState, storageKey, dailyTotals} from './planner-logic/tracker.mjs';
import {validateState as validateJournal, freshState} from './core.js';
import {mealTotals} from './food-logic.js';

export function keysFor(base) {
  return {journal: 'still.v1:' + base, planner: storageKey(base + 'planner/'), previousPlanner: storageKey(base)};
}
export function validateBackup(input) {
  const unified=input?.format==='ascent-daily' && input.version===1;
  if(!unified && (input?.format !== 'daily-plate-complete' || input.version !== 1)) throw Error('This is not a complete Daily Plate backup.');
  return {format: input.format, version: 1, journal: validateJournal(input.journal), planner: validatePlanner(input.planner), ...(unified ? {training:validateTraining(input.training)} : {})};
}
export function readPlanner(storage, key) {
  const raw = storage.getItem(key);
  return raw ? validatePlanner(JSON.parse(raw)) : blankState();
}
export function backupAll(storage, keys) {
  const raw = storage.getItem(keys.journal);
  return validateBackup({format:'ascent-daily',version:1,training:exportTraining(storage),journal:raw?JSON.parse(raw):freshState(),planner:readPlanner(storage,keys.planner)});
}
export function restoreAll(storage, keys, input) {
  const safe = validateBackup(input);
  const changes = new Map([[keys.journal,JSON.stringify(safe.journal)],[keys.planner,JSON.stringify(safe.planner)]]);
  if(safe.training){
    for(const key of trainingKeys(storage))changes.set(key,null);
    for(const [key,value] of Object.entries(safe.training))changes.set(trainingPrefix+key,JSON.stringify(value));
  }
  const before=new Map([...changes.keys()].map(k=>[k,storage.getItem(k)]));
  const applied=[];
  try {
    for(const [key,value] of changes){value===null?storage.removeItem(key):storage.setItem(key,value);applied.push(key);}
  } catch(error) {
    for(const key of applied.reverse()){
      const old=before.get(key);old===null?storage.removeItem(key):storage.setItem(key,old);
    }
    throw error;
  }
  return safe;
}
export function combinedTotals(planner, journal, plans, date) {
  const selected = planner.selectedPlan === 'alternative' ? 'alternative' : 'original';
  const records = selected === 'alternative' ? planner.alternativeDays : planner.days;
  const p = dailyTotals(plans[selected],date,records?.[date]);
  const entries = journal.meals.filter(m=>m.date===date);
  const extras = entries.length ? mealTotals(entries) : {best:0,low:0,high:0};
  const record=records?.[date];
  const count=(record?.checked?.length||0)+(record?.extras?.length||0)+entries.length;
  const missingProtein=entries.filter(m=>m.protein===undefined).length;
  const protein=p.p+entries.reduce((n,m)=>n+(m.protein??0),0);
  return {count,missingProtein,kcal:extras.best===null?null:p.k+extras.best,low:p.k+extras.low,high:p.k+extras.high,protein,plannerKcal:p.k,extraKcal:extras.best,selected};
}
