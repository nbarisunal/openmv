/* ================= data ================= */
const SCHEMA=1;
let LANG='tr';
const T=(tr,en)=>LANG==='en'?(en??tr):tr;

const MUS=['chest','lats','upback','fdelt','sdelt','rdelt','biceps','triceps','forearms','quads','hams','glutes','calves','abs'];
const MUSN={chest:['Göğüs','Chest'],lats:['Lats','Lats'],upback:['Üst sırt','Upper back'],fdelt:['Ön omuz','Front delts'],sdelt:['Yan omuz','Side delts'],rdelt:['Arka omuz','Rear delts'],biceps:['Biceps','Biceps'],triceps:['Triceps','Triceps'],forearms:['Ön kol','Forearms'],quads:['Quadriceps','Quadriceps'],hams:['Hamstring','Hamstrings'],glutes:['Kalça (glute)','Glutes'],calves:['Kalf','Calves'],abs:['Karın','Abs']};
const mn=k=>MUSN[k]?T(MUSN[k][0],MUSN[k][1]):k;
const MUS_TARGET0={chest:12,lats:10,upback:10,fdelt:6,sdelt:14,rdelt:8,biceps:12,triceps:12,forearms:4,quads:10,hams:8,glutes:6,calves:6,abs:8};

/* exercise library: id, name, type c=compound i=isolation, equipment, primary, secondary */
const EXL=[
['bench','Bench Press','c','bb',['chest'],['fdelt','triceps']],
['incline_bb','Incline Barbell Press','c','bb',['chest'],['fdelt','triceps']],
['incline_db','Incline Dumbbell Press','c','db',['chest'],['fdelt','triceps']],
['db_bench','Dumbbell Bench Press','c','db',['chest'],['fdelt','triceps']],
['smith_incline','Smith Incline Press','c','mc',['chest'],['fdelt','triceps']],
['chest_press','Machine Chest Press','c','mc',['chest'],['fdelt','triceps']],
['dips','Dips','c','bw',['chest','triceps'],['fdelt']],
['pushup','Push-up','c','bw',['chest'],['fdelt','triceps']],
['pec_deck','Pec Deck Fly','i','mc',['chest'],['fdelt']],
['cable_fly','Cable Fly','i','cb',['chest'],['fdelt']],
['db_fly','Dumbbell Fly','i','db',['chest'],['fdelt']],
['lat_pd','Lat Pulldown','c','cb',['lats'],['biceps','upback']],
['lat_pd_cg','Close-Grip Lat Pulldown','c','cb',['lats'],['biceps','upback']],
['pullup','Pull-up','c','bw',['lats'],['biceps','upback']],
['chinup','Chin-up','c','bw',['lats','biceps'],['upback']],
['straight_pd','Straight-Arm Pulldown','i','cb',['lats'],['triceps']],
['seated_row','Seated Cable Row','c','cb',['upback'],['lats','biceps','rdelt']],
['cs_row','Chest Supported Row','c','mc',['upback'],['lats','rdelt','biceps']],
['bb_row','Barbell Row','c','bb',['upback'],['lats','biceps','rdelt','hams']],
['db_row','One-Arm Dumbbell Row','c','db',['lats'],['upback','biceps','rdelt']],
['tbar','T-Bar Row','c','mc',['upback'],['lats','biceps','rdelt']],
['face_pull','Face Pull','i','cb',['rdelt'],['upback']],
['rev_pec','Reverse Pec Deck','i','mc',['rdelt'],['upback']],
['rear_fly','Rear Delt Dumbbell Fly','i','db',['rdelt'],['upback']],
['shrug','Shrug','i','db',['upback'],['forearms']],
['ohp','Overhead Press','c','bb',['fdelt'],['sdelt','triceps']],
['shoulder_press','Shoulder Press','c','mc',['fdelt'],['sdelt','triceps']],
['db_shoulder','Seated Dumbbell Shoulder Press','c','db',['fdelt'],['sdelt','triceps']],
['lat_raise','Lateral Raise','i','db',['sdelt'],[]],
['cable_lat','Cable Lateral Raise','i','cb',['sdelt'],[]],
['mc_lat','Machine Lateral Raise','i','mc',['sdelt'],[]],
['front_raise','Front Raise','i','db',['fdelt'],[]],
['upright_row','Upright Row','c','cb',['sdelt'],['upback','biceps']],
['bb_curl','Barbell Curl','i','bb',['biceps'],['forearms']],
['db_curl','Dumbbell Curl','i','db',['biceps'],['forearms']],
['incline_curl','Incline Dumbbell Curl','i','db',['biceps'],['forearms']],
['hammer','Hammer Curl','i','db',['biceps'],['forearms']],
['preacher','Preacher Curl','i','mc',['biceps'],[]],
['cable_curl','Cable Curl','i','cb',['biceps'],['forearms']],
['bayesian','Bayesian Cable Curl','i','cb',['biceps'],[]],
['conc_curl','Concentration Curl','i','db',['biceps'],[]],
['pushdown','Triceps Pushdown','i','cb',['triceps'],[]],
['rope_pd','Rope Pushdown','i','cb',['triceps'],[]],
['oh_ext','Overhead Triceps Extension','i','cb',['triceps'],[]],
['skull','Skull Crusher','i','bb',['triceps'],[]],
['cgbp','Close-Grip Bench Press','c','bb',['triceps','chest'],['fdelt']],
['kickback','Triceps Kickback','i','db',['triceps'],[]],
['wrist_curl','Wrist Curl','i','db',['forearms'],[]],
['rev_curl','Reverse Curl','i','bb',['forearms'],['biceps']],
['squat','Back Squat','c','bb',['quads','glutes'],['hams','abs']],
['front_squat','Front Squat','c','bb',['quads'],['glutes','abs']],
['hack','Hack Squat','c','mc',['quads'],['glutes']],
['leg_press','Leg Press','c','mc',['quads'],['glutes','hams']],
['bulgarian','Bulgarian Split Squat','c','db',['quads','glutes'],['hams']],
['lunge','Walking Lunge','c','db',['quads','glutes'],['hams']],
['leg_ext','Leg Extension','i','mc',['quads'],[]],
['rdl','Romanian Deadlift','c','bb',['hams','glutes'],['upback','forearms']],
['deadlift','Deadlift','c','bb',['hams','glutes'],['upback','quads','forearms']],
['leg_curl','Leg Curl','i','mc',['hams'],[]],
['seated_lc','Seated Leg Curl','i','mc',['hams'],[]],
['hip_thrust','Hip Thrust','c','bb',['glutes'],['hams']],
['hip_abd','Hip Abduction','i','mc',['glutes'],[]],
['calf_st','Standing Calf Raise','i','mc',['calves'],[]],
['calf_se','Seated Calf Raise','i','mc',['calves'],[]],
['cable_crunch','Cable Crunch','i','cb',['abs'],[]],
['hlr','Hanging Leg Raise','i','bw',['abs'],['forearms']],
['crunch','Crunch','i','bw',['abs'],[]],
['ab_wheel','Ab Wheel','i','bw',['abs'],[]],
['plank','Plank','i','bw',['abs'],[]]];
const EQN={bb:['Barbell','Barbell'],db:['Dambıl','Dumbbell'],mc:['Makine','Machine'],cb:['Kablo','Cable'],bw:['Vücut ağırlığı','Bodyweight'],ot:['Diğer','Other']};

/* food library — approximate values per 100 g (or 100 ml), carbohydrate = available carbs (EU label style, fibre separate).
   u: serving units [name_tr, name_en, amount in basis units]. y: cooked/raw weight ratio for raw items. */
const FOODS0=[
['egg_boiled','Yumurta (haşlanmış)','Egg (boiled)','g',155,12.6,1.1,10.6,0,'',[['adet','pc',50]]],
['egg_raw','Yumurta (çiğ)','Egg (raw)','g',143,12.6,0.7,9.5,0,'raw',[['adet','pc',50]]],
['chk_breast_raw','Tavuk göğsü (çiğ, derisiz)','Chicken breast (raw, skinless)','g',120,22.5,0,2.6,0,'raw',[],0.75],
['chk_breast_ck','Tavuk göğsü (pişmiş, ızgara)','Chicken breast (cooked, grilled)','g',165,31,0,3.6,0,'cooked',[]],
['chk_drum_raw','Tavuk baget (çiğ, derili)','Chicken drumstick (raw, skin-on)','g',161,18.1,0,9.2,0,'raw',[['adet (kemiksiz et)','pc (meat only)',75]],0.72],
['chk_drum_ck','Tavuk baget (pişmiş, derili)','Chicken drumstick (cooked, skin-on)','g',216,27,0,11.2,0,'cooked',[['adet (kemiksiz et)','pc (meat only)',55]]],
['beef_mince_raw','Dana kıyma %15 yağ (çiğ)','Ground beef 15% fat (raw)','g',215,18.6,0,15,0,'raw',[],0.75],
['beef_mince_ck','Dana kıyma %15 yağ (pişmiş)','Ground beef 15% fat (cooked)','g',250,25.9,0,15.4,0,'cooked',[]],
['kofte','Köfte (pişmiş, ev yapımı)','Meatballs (cooked, homemade)','g',230,20,6,14,0.5,'cooked',[['adet','pc',30]]],
['yogurt','Yoğurt (tam yağlı)','Yogurt (whole milk)','g',61,3.5,4.7,3.3,0,'',[['kase','bowl',200],['yemek kaşığı','tbsp',20]]],
['yogurt_strained','Süzme yoğurt (tam yağlı)','Strained yogurt (full fat)','g',97,9,4,5,0,'',[['kase','bowl',150]]],
['milk','Süt (%3 yağlı)','Milk (3% fat)','ml',61,3.2,4.8,3.3,0,'',[['su bardağı','cup',200]]],
['milk_lf','Laktozsuz süt (%1,5 yağlı)','Lactose-free milk (1.5% fat)','ml',46,3.3,4.8,1.5,0,'',[['su bardağı','cup',200]]],
['whey','Whey protein (ortalama)','Whey protein (average)','g',390,78,8,5,0,'',[['ölçek','scoop',30]]],
['tulum','İzmir tulum peyniri','Izmir tulum cheese','g',300,20,2,24,0,'',[['dilim','slice',30]]],
['kasar','Kaşar peyniri','Kashar cheese','g',360,25,1.5,28,0,'',[['dilim','slice',20]]],
['beyaz','Beyaz peynir (tam yağlı)','White cheese (full fat)','g',265,17,1.5,21,0,'',[['dilim','slice',30]]],
['lor','Lor peyniri','Lor (whey) cheese','g',100,12,3,4.5,0,'',[['yemek kaşığı','tbsp',20]]],
['oats','Yulaf ezmesi','Rolled oats','g',379,13.2,57.6,6.5,10.1,'',[['yemek kaşığı','tbsp',10],['su bardağı','cup',80]]],
['rice_raw','Pirinç (çiğ)','White rice (raw)','g',360,6.7,79,0.6,1.3,'raw',[],2.7],
['rice_ck','Pirinç pilavı (pişmiş, sade)','White rice (cooked, plain)','g',130,2.7,28,0.3,0.4,'cooked',[['porsiyon','serving',150]]],
['bulgur_raw','Bulgur (çiğ)','Bulgur (raw)','g',342,12.3,63.4,1.3,12.5,'raw',[],2.6],
['bulgur_ck','Bulgur pilavı (pişmiş, sade)','Bulgur (cooked, plain)','g',83,3.1,14.1,0.2,4.5,'cooked',[['porsiyon','serving',150]]],
['pasta_raw','Makarna (çiğ)','Pasta (dry)','g',371,13,71.8,1.5,3.2,'raw',[],2.3],
['pasta_ck','Makarna (haşlanmış)','Pasta (cooked)','g',158,5.8,29.1,0.9,1.8,'cooked',[['porsiyon','serving',200]]],
['eriste_raw','Erişte (çiğ)','Egg noodles (dry)','g',384,14,67.7,4.4,3.3,'raw',[],2.6],
['eriste_ck','Erişte (haşlanmış)','Egg noodles (cooked)','g',138,4.5,23.8,2.1,1.2,'cooked',[['porsiyon','serving',200]]],
['bread','Ekmek (beyaz)','Bread (white)','g',265,9,46.3,3.2,2.7,'',[['dilim','slice',30]]],
['bread_ww','Tam buğday ekmeği','Whole wheat bread','g',250,12,36,3.5,7,'',[['dilim','slice',30]]],
['lavas','Lavaş','Lavash','g',275,9,51.8,1.2,2.2,'',[['adet','pc',60]]],
['potato_raw','Patates (çiğ)','Potato (raw)','g',77,2,15.4,0.1,2.1,'raw',[['adet (orta)','pc (medium)',170]],1],
['potato_ck','Patates (haşlanmış)','Potato (boiled)','g',87,1.9,18.2,0.1,1.8,'cooked',[['adet (orta)','pc (medium)',150]]],
['banana','Muz','Banana','g',89,1.1,20.2,0.3,2.6,'',[['adet (orta, kabuksuz)','pc (medium, peeled)',118]]],
['apple','Elma','Apple','g',52,0.3,11.4,0.2,2.4,'',[['adet (orta)','pc (medium)',180]]],
['mandarin','Mandalina','Mandarin','g',53,0.8,11.6,0.3,1.8,'',[['adet (kabuksuz)','pc (peeled)',75]]],
['peanut','Yer fıstığı (kavrulmuş)','Peanuts (roasted)','g',585,24,13,50,8,'',[['avuç','handful',30]]],
['tahini','Tahin','Tahini','g',595,17,11.7,54,9.3,'',[['yemek kaşığı','tbsp',15]]],
['olive_oil','Zeytinyağı','Olive oil','g',884,0,0,100,0,'',[['yemek kaşığı','tbsp',13.5],['tatlı kaşığı','tsp',4.5]]],
['tuna','Ton balığı (suda, süzülmüş)','Tuna (in water, drained)','g',116,26,0,1,0,'',[['kutu','can',120]]],
['honey','Bal','Honey','g',304,0.3,82,0,0.2,'',[['tatlı kaşığı','tsp',7]]]];
const FOODIDX={};

const MEALS0=[['breakfast','Kahvaltı','Breakfast'],['lunch','Öğle','Lunch'],['dinner','Akşam','Dinner'],['snack','Ara öğün','Snack'],['pre','Pre-workout','Pre-workout'],['post','Post-workout','Post-workout'],['custom','Özel öğün','Custom meal']];

const TGT0={kcal:2200,p:150,c:255,f:65,fibMin:25,fibMax:35,watMin:2500,watMax:3000};
const DASH0=['quick','calories','macros','fiberWater','training','weight','assist','coach','checklist','recovery'];
const DASHN={quick:['Hızlı işlemler','Quick actions'],calories:['Kalori','Calories'],macros:['Makrolar','Macros'],fiberWater:['Lif ve su','Fibre & water'],training:['Antrenman','Training'],weight:['Kilo','Weight'],assist:['Beslenme değerlendirmesi','Nutrition review'],coach:['Koç','Coach'],checklist:['Günlük takip','Daily tracking'],recovery:['Toparlanma','Recovery']};
const MODN={water:['Su','Water'],creatine:['Kreatin','Creatine'],supps:['Supplement','Supplements'],steps:['Adım','Steps'],sleep:['Uyku','Sleep'],tennis:['Tenis','Tennis'],cardio:['Kardiyo','Cardio'],habits:['Alışkanlıklar','Habits'],notes:['Günlük notlar','Daily notes'],recovery:['Recovery check-in','Recovery check-in'],photos:['Gelişim fotoğrafları','Progress photos']};
const ACCENTS=['#ff5a1f','#ff2d55','#7c5cff','#2f80ff','#14b8a6','#22c55e','#eab308'];

const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
/* starting program from the user's brief; every value is editable */
function mkSets(n,rmin,rmax,kind){const a=[];for(let i=0;i<n;i++){const last=i===n-1;
 if(kind==='rdl')a.push({rmin,rmax,rir:[2,3],fail:'no'});
 else if(kind==='c')a.push({rmin,rmax,rir:[1,2],fail:'no'});
 else a.push(last&&n>1?{rmin,rmax,rir:[0,1],fail:'opt'}:{rmin,rmax,rir:[1,2],fail:'no'})}return a}
function mkPx(exId,n,rmin,rmax){const e=EXL.find(x=>x[0]===exId);const kind=exId==='rdl'?'rdl':e[2];
 return{id:uid(),exId,sets:mkSets(n,rmin,rmax,kind),rest:null,warm:kind==='i'?0:1,alt:[],note:'',inc:null}}
function startProgram(){const A=[['incline_db',3,8,12],['pec_deck',2,10,15],['lat_pd',3,8,12],['seated_row',2,8,12],['lat_raise',3,12,20],['incline_curl',2,10,12],['hammer',2,10,12],['pushdown',2,10,15],['oh_ext',2,10,15],['leg_press',3,8,12],['leg_curl',2,10,15],['cable_crunch',3,12,15]];
 const B=[['bench',3,8,12],['lat_pd',2,8,12],['cs_row',3,8,12],['shoulder_press',3,8,12],['rev_pec',2,12,15],['preacher',2,10,12],['hammer',2,10,12],['pushdown',2,10,15],['oh_ext',2,10,15],['leg_ext',3,10,15],['rdl',2,8,12]];
 const dA={id:'A',name:'Full Body A',ex:A.map(a=>mkPx(...a))},dB={id:'B',name:'Full Body B',ex:B.map(a=>mkPx(...a))};
 return{id:'p_fullbody',name:'Full Body A/B',system:'fullbody',days:[dA,dB],order:['A','B'],note:''}}
