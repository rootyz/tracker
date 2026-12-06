export function mealTotals(meals) {
  return {low:meals.reduce((sum,m)=>sum+m.low,0),high:meals.reduce((sum,m)=>sum+m.high,0),best:meals.length&&meals.every(m=>Number.isFinite(m.best))?meals.reduce((sum,m)=>sum+m.best,0):null};
}
export function refinementContext(details,questions,answers) {
  const supplied=questions.flatMap((q,i)=>answers[i]?.trim()?[`${q}\nAnswer: ${answers[i].trim()}`]:[]);
  if(!supplied.length)throw new Error('Answer at least one question to refine the estimate. It is fine to leave unknown details blank.');
  const context=[details.trim(),'Additional meal details:',...supplied].filter(Boolean).join('\n\n');
  if(context.length>4000)throw new Error('Please shorten the meal details or answers to fit 4,000 characters.');
  return context;
}
