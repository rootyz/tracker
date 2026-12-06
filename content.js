export const sources = {
 nih: ['NIH · To fast or not to fast', 'https://newsinhealth.nih.gov/2019/12/fast-or-not-fast'],
 trial: ['12-month randomized trial · NEJM, 2022','https://www.nejm.org/doi/full/10.1056/NEJMoa2114833'],
 physiology: ['Fasting physiology · 2024 review','https://pmc.ncbi.nlm.nih.gov/articles/PMC12455479/'],
 prolonged: ['Human prolonged-fasting trials · review','https://pmc.ncbi.nlm.nih.gov/articles/PMC11494232/'],
 autophagy: ['Autophagy: evidence and uncertainty · 2026','https://pmc.ncbi.nlm.nih.gov/articles/PMC13673093/'],
 nice: ['NICE · Nutrition support and refeeding','https://www.nice.org.uk/guidance/cg32/chapter/Recommendations'],
 potassium: ['NIH ODS · Potassium','https://ods.od.nih.gov/factsheets/Potassium-Consumer/'],
 magnesium: ['NIH ODS · Magnesium','https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/'],
 basics: ['NIH ODS · Dietary supplements: what to know','https://ods.od.nih.gov/factsheets/WYNTK-Consumer/'],
 supplements: ['NIH ODS · Weight-loss supplements','https://ods.od.nih.gov/factsheets/WeightLoss-HealthProfessional/'],
 diabetes: ['NIDDK · Fasting safely with diabetes','https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/fasting-safely-with-diabetes']
};
export const stages=[
 {time:'0–4 hours',title:'Still digesting your last meal before the fast',body:'You have stopped eating, but digestion does not stop immediately. Your body may still be absorbing nutrients from the meal you ate before starting your fast. How long this lasts depends on that meal and your own physiology.',source:'physiology'},
 {time:'4–12 hours',title:'Drawing on stored energy',body:'As absorption slows, the liver helps maintain blood glucose using stored glycogen. Fat use also increases; these processes overlap.',source:'physiology'},
 {time:'12–24 hours',title:'A gradual shift in fuel use',body:'Liver glycogen declines and fat use and ketone production may increase. This is a variable transition, not a switch at an exact hour.',source:'physiology'},
 {time:'Day 2',title:'More ketones, more uncertainty',body:'With continued food restriction, ketones often rise. This is not proof of greater health benefits. Longer fasting warrants medical guidance.',source:'prolonged'},
 {time:'Day 3',title:'Adaptation is not a health score',body:'Fuel use continues to adapt. The scale includes water and lean-tissue changes, not just fat. Human studies are small and often medically supervised.',source:'prolonged'},
 {time:'Day 4',title:'No proven “repair” milestone',body:'Autophagy is ongoing cellular recycling. Human evidence cannot reliably say when fasting increases it, in which tissues, or that a timer predicts benefits.',source:'autophagy'},
 {time:'Day 5',title:'Nutrition and monitoring matter',body:'Prolonged restriction can involve electrolyte disturbances and lean-tissue loss. Supplements do not make a prolonged fast safe.',source:'prolonged'},
 {time:'Day 6',title:'Restarting food needs care',body:'After more than five days with little or no food, refeeding problems become a clinical concern. Arrange medical advice before restarting food; do not use a DIY refeeding schedule.',source:'nice'},
 {time:'Day 7',title:'Focus on recovery, not a record',body:'A week without food is not a routine weight-loss plan. Longer duration does not establish greater lasting benefit. Clinical oversight and a nutrition plan matter.',source:'prolonged'}
];
export const dailyGuide=[
 ['Start with a workable routine','Choose regular, nourishing meals and an overnight break that fits your life. A fast is optional.'],
 ['Check in with your energy','Notice sleep, concentration, and mood. Feeling unwell is a reason to stop and reassess, not a challenge to overcome.'],
 ['Look beyond a single weigh-in','Use similar conditions when weighing. Water, digestion, and salt can move the scale independently of body fat.'],
 ['Make your eating window count','Include protein, vegetables or fruit, fibre-rich foods, and enough food. A shorter eating window does not replace nutrition.'],
 ['Keep movement comfortable','Choose activity that feels manageable. Avoid using exercise to compensate for a meal.'],
 ['Leave room for real life','Changing your schedule or ending a fast early is useful self-care. Your progress is not a streak.'],
 ['Reflect and adjust','Review your notes and weight trend. Keep what feels sustainable and change what does not.']
];
export const supplementGuide=[
 {name:'Electrolytes',label:'Discuss first',body:'Potassium supplements can be dangerous with kidney disease or certain medicines. Avoid self-prescribed electrolyte doses for prolonged fasting.',source:'potassium'},
 {name:'Magnesium',label:'Need-dependent',body:'Useful when intake or levels are low, but not a fasting requirement. Supplements can cause diarrhoea and interact with medicines; kidney disease increases risk.',source:'magnesium'},
 {name:'Vitamins & minerals',label:'Individual needs',body:'Ask a clinician or pharmacist about your diet, health, and any documented deficiency. A supplement is not a substitute for enough food.',source:'basics'},
 {name:'“Fat burners” & detox products',label:'Not recommended',body:'Evidence for meaningful weight loss is unconvincing. Some ingredients have adverse effects or medicine interactions.',source:'supplements'}
];
