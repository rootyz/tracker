import {CURRENCIES} from './pricing.mjs';
export const STORAGE='daily-plate.v1';
export const storageKey=(path='/')=>path==='/'?STORAGE:STORAGE+':'+path;
export const blankState=()=>({version:1,days:{},shops:{}});
export function dateKey(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function shiftDate(key,n){const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d);}
export const dayIndex=key=>(new Date(key+'T12:00:00').getDay()+6)%7;
export const weekKey=key=>shiftDate(key,-dayIndex(key));
export const validDate=key=>typeof key==='string'&&/^20\d\d-\d\d-\d\d$/.test(key)&&dateKey(new Date(key+'T12:00:00'))===key;
export function dailyTotals(plan,date,record){const meals=(record?.checked||[]).map(i=>plan.meals[plan.days[dayIndex(date)].ids[Number(i)]]);return [...meals,...(record?.extras||[])].reduce((a,m)=>({k:a.k+(m.k??m.kcal),p:a.p+(m.p??m.protein)}),{k:0,p:0});}
export function validateState(s){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),str=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n,num=(v,n)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=n;
 const strings=(a,n,test)=>Array.isArray(a)&&a.length<=n&&a.every(test)&&new Set(a).size===a.length;
 if(!obj(s)||s.version!==1||!obj(s.days)||!obj(s.shops)||Object.keys(s.days).length>10000||Object.keys(s.shops).length>2000)throw Error('This is not a Daily Plate backup.');
 const out=blankState();
 for(const [date,r]of Object.entries(s.days)){
  if(!validDate(date)||!obj(r)||!strings(r.checked,4,v=>['0','1','2','3'].includes(v))||!Array.isArray(r.extras)||r.extras.length>100)throw Error('Invalid meal log.');
  if(!strings(r.extras.map(x=>x?.id),100,v=>str(v,100)))throw Error('Invalid food entries.');
  const extras=r.extras.map(x=>{if(!str(x.name,120)||!num(x.kcal,10000)||!num(x.protein,1000))throw Error('Invalid food entry.');return {id:x.id,name:x.name,kcal:x.kcal,protein:x.protein};});
  out.days[date]={checked:[...r.checked],extras};
 }
 for(const [week,r]of Object.entries(s.shops)){
  if(!validDate(week)||weekKey(week)!==week||!obj(r)||!strings(r.checked,300,v=>str(v,100))||!Array.isArray(r.extras)||r.extras.length>100)throw Error('Invalid shopping list.');
  if(!strings(r.extras.map(x=>x?.id),100,v=>str(v,100)&&v.startsWith('extra-')))throw Error('Invalid shopping entries.');
  const extras=r.extras.map(x=>{if(!str(x.name,120)||typeof x.amount!=='string'||x.amount.length>60)throw Error('Invalid shopping item.');return {id:x.id,name:x.name,amount:x.amount};});
  out.shops[week]={checked:[...r.checked],extras};
  if(r.quantities!==undefined){
   if(!obj(r.quantities)||Object.keys(r.quantities).length>300)throw Error('Invalid buying quantities.');
   const quantities={};for(const [id,q]of Object.entries(r.quantities)){
    if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||['__proto__','prototype','constructor'].includes(id)||!num(q,10000000)||q<=0)throw Error('Invalid buying quantity.');
    quantities[id]=q;
   }out.shops[week].quantities=quantities;
  }
  if(r.currency!==undefined){if(!CURRENCIES.includes(r.currency))throw Error('Invalid currency.');out.shops[week].currency=r.currency;}
  if(r.prices!==undefined){
   if(!obj(r.prices)||Object.keys(r.prices).length>300)throw Error('Invalid prices.');
   const prices={};for(const [id,p]of Object.entries(r.prices)){
    if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||['__proto__','prototype','constructor'].includes(id)||!obj(p)||!num(p.price,100000)||!num(p.quantity,10000000)||p.quantity<=0)throw Error('Invalid ingredient price.');
    prices[id]={price:p.price,quantity:p.quantity};
   }out.shops[week].prices=prices;
  }
 }
 if(s.alternativeDays!==undefined)out.alternativeDays=validateState({version:1,days:s.alternativeDays,shops:{}}).days;
 if(s.selectedPlan!==undefined){if(!['original','alternative'].includes(s.selectedPlan))throw Error('Invalid selected plan.');out.selectedPlan=s.selectedPlan;}
 if(s.schedules!==undefined){
  if(!obj(s.schedules)||Object.keys(s.schedules).length>2000)throw Error('Invalid schedules.');
  out.schedules={};
  for(const [week,r] of Object.entries(s.schedules)){
   if(!validDate(week)||weekKey(week)!==week||!obj(r)||!['evening','morning'].includes(r.mode)||![r.weekdayStart,r.weekendStart].every(v=>Number.isInteger(v)&&v>=0&&v<=960))throw Error('Invalid eating window.');
   out.schedules[week]={mode:r.mode,weekdayStart:r.weekdayStart,weekendStart:r.weekendStart};
  }
 }
 return out;
}
