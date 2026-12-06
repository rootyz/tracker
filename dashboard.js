import './weekly-schedule.js';
import {dateKey,averageWeight,displayWeight} from './core.js';
import {shiftDate,dayIndex} from './planner-logic/tracker.mjs';
import {readPlanner,combinedTotals} from './integration.js';
import {trainingOn} from './training-data.js';

const format=(day,options)=>new Date(day+'T12:00:00').toLocaleDateString(undefined,options);
const pretty=n=>Math.round(n).toLocaleString();
const calories=t=>!t?.count?'—':t.kcal===null?pretty(t.low)+'–'+pretty(t.high):pretty(t.kcal);
export function dayRecord(state,plans,planner,day){
  let training;
  try {training=trainingOn(localStorage,day);} catch {training={names:[],mobility:0,error:true};}
  const food=plans&&planner?combinedTotals(planner,state,plans,day):null;
  return {day,training,food,weight:state.weights[day]};
}
export function summaryForCalendar(record){
  const t=record.training,f=record.food;
  return '<hr><h3>Training & food</h3><p>'+ (t.error?'Training data unavailable':t.names.join(' · ')||'No workout logged')+
    (t.mobility?' · mobility logged':'')+'</p><p>'+(!f?'Meal plan unavailable':f.count?calories(f)+' kcal · '+pretty(f.protein)+' g known protein':'No meals logged')+'</p>';
}
export function dashboard({state,plans,keys,day,esc,icon,button,weightChart}) {
  let planner=null;
  try{planner=readPlanner(localStorage,keys.planner);}catch{}
  const today=dateKey(),isToday=day===today;
  const {training,food,weight}=dayRecord(state,plans,planner,day);
  const recent=Array.from({length:7},(_,i)=>dayRecord(state,plans,planner,shiftDate(day,i-6)));
  const selected=planner?.selectedPlan==='alternative'?'alternative':'original';
  const record=selected==='alternative'?planner?.alternativeDays?.[day]:planner?.days?.[day];
  const mealIds=plans?.[selected].days[dayIndex(day)].ids||[];
  const next=mealIds.findIndex((_,i)=>!(record?.checked||[]).includes(String(i)));
  const meal=plans?.[selected].meals[mealIds[next]];
  const avg=averageWeight(state.weights,day), entries=recent.filter(d=>d.weight), count=training.names.length;
  const labelWeight=v=>displayWeight(v,state.unit).toFixed(1)+' '+state.unit;
  const actions=(text,action,attrs='')=>button(text,action,'text-button',attrs);
  const metric=(title,name,value,detail,action)=>'<section class="hub-metric"><div class="hub-symbol">'+icon(name)+'</div><h2>'+title+'</h2><strong>'+value+'</strong><p>'+detail+'</p>'+action+'</section>';
  const trainingAction='<button class="text-button" data-page="workout">Open training →</button>';
  let mode='climb';
  try {mode=JSON.parse(localStorage.getItem('tracker-v3-loc'))||mode;} catch {}
  const key=ascentSessionFor(day,mode);
  const place=mode==='park'?'Park':'Climb';
  const workoutName={climbA:place+' A',climbB:place+' B',strengthA:'Strength A',strengthB:'Strength B',move:'30-minute easy walk',atHome:'Full-body floor workout'};
  const agenda=isToday?'<section class="card"><div class="card-heading"><h2>'+icon('workout')+
    ' Today’s training</h2></div><p>Morning mobility'+(key?' + '+workoutName[key]:' only · Recovery day')+
    '</p><button data-page="workout" class="primary">Open today’s checklist</button></section>':'';
  const dataDate='data-date="'+day+'"';
  const countText=(n,s)=>n+' '+s+(n===1?'':'s');
  const currentTitle=isToday?'Today’s overview':format(day,{weekday:'long',month:'short',day:'numeric'});
  return '<header class="hub-head"><div class="hub-art" aria-hidden="true"></div><div class="hub-head-text"><p class="eyebrow">'+format(day,{weekday:'long',month:'long',day:'numeric'})+'</p><h1>'+currentTitle+'</h1><p>Training, food and bodyweight</p></div><label class="hub-date">Review date<input type="date" id="review-date" value="'+day+'" max="'+today+'"></label></header>'+
   agenda + '<div class="hub-metrics">'+
   metric('Workout','workout',training.error?'Unavailable':count?countText(count,'session'):training.mobility?'Mobility':'—',training.names.join(' · ')||(training.mobility?countText(training.mobility,'mobility exercise')+' checked':'No session logged'),trainingAction)+
   metric('Food','food',calories(food)+(food?.count?' <small>kcal</small>':''),!food?'Meal-plan data unavailable':food.count?pretty(food.protein)+' g protein logged'+(food.missingProtein?' · partial':''):'No meals logged',actions('Log a meal →','manual-meal',dataDate))+
   metric('Weight','weight',weight?labelWeight(weight.kg):'—',avg!==null?'7-day mean · '+labelWeight(avg):'No weigh-ins this week',actions(weight?'Edit weigh-in →':'Add weigh-in →','weight',dataDate))+'</div>'+
   '<div class="hub-pair"><section class="card plan-next"><div class="card-heading"><h2>'+icon('food')+' Meal plan</h2><span class="pill neutral">'+(selected==='alternative'?'Alternative':'Original')+'</span></div>'+
   (meal&&planner?'<p class="hub-small">Next unchecked meal</p><h3>'+esc(meal.name)+'</h3><p>'+pretty(meal.k)+' kcal · '+pretty(meal.p)+' g protein</p><div class="button-group">'+button('Log this meal','plan-tick','primary',dataDate+' data-plan="'+selected+'" data-index="'+next+'"')+'<button class="text-button" data-page="planner">View plan →</button></div>':
   '<p>'+(planner&&plans?'Every planned meal is checked for this date.':'Meal-plan data is unavailable.')+'</p><button class="text-button" data-page="planner">Open meal plan →</button>')+
   (food?.missingProtein?'<small>'+countText(food.missingProtein,'journal meal')+' without protein recorded.</small>':'')+'</section>'+
   '<section class="card"><div class="card-heading"><h2>'+icon('weight')+' Weight trend</h2><span class="muted">Last 7 days</span></div>'+weightChart(entries.map(d=>[d.day,d.weight]))+'<small>'+countText(entries.length,'weigh-in')+(avg!==null?' · mean '+labelWeight(avg):'')+'</small></section></div>'+
   '<section class="card hub-review"><div class="card-heading"><h2>Your seven-day log</h2><small>Through '+format(day,{month:'short',day:'numeric'})+'</small></div><div class="log-scroll"><table><thead><tr><th>Day</th><th>Training</th><th>Food · kcal</th><th>Protein · g</th><th>Weight · '+state.unit+'</th></tr></thead><tbody>'+
   recent.reverse().map(d=>'<tr><th><button data-action="review-day" data-date="'+d.day+'">'+format(d.day,{weekday:'short',day:'numeric'})+'</button></th><td>'+(d.training.names.join(', ')||(d.training.mobility?'Mobility':d.training.error?'Unavailable':'—'))+'</td><td>'+calories(d.food)+'</td><td>'+(d.food?.count?pretty(d.food.protein)+(d.food.missingProtein?'*':''):'—')+'</td><td>'+(d.weight?displayWeight(d.weight.kg,state.unit).toFixed(1):'—')+'</td></tr>').join('')+
   '</tbody></table></div><small>— means no recorded value. * Protein is partial. Food uses the selected meal plan plus journal entries.</small></section>'+
   (isToday?'<section class="card hub-check"><h2>Daily wellbeing</h2><div class="mood-row">'+[['good','Feeling good'],['okay','Doing okay'],['unwell','Not so well']].map(([m,t])=>button(t,'checkin',state.checkins[day]?.mood===m?'primary':'secondary','data-mood="'+m+'"')).join('')+'</div></section>':'');
}
