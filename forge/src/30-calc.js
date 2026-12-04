/* ================= foods ================= */
const BUILTIN=FOODS0.map(([id,tr,en,basis,kcal,p,c,f,fib,st,u,y])=>({id,tr,en,basis,kcal,p,c,f,fib,st,u:u.map(([a,b,amt])=>({tr:a,en:b,a:amt})),y:y||null,builtin:true}));
BUILTIN.forEach(f=>FOODIDX[f.id]=f);
const fName=f=>!f?'':f.builtin?T(f.tr,f.en):f.name;
const uName=u=>u.n??T(u.tr,u.en);
function allFoods(){const h=new Set(S.lib.hidden||[]);return[...S.lib.foods.filter(f=>!f.del),...BUILTIN.filter(f=>!h.has(f.id))]}
function foodById(id){return S.lib.foods.find(f=>f.id===id)||FOODIDX[id]||null}
const stName=s=>s==='raw'?T('çiğ','raw'):s==='cooked'?T('pişmiş','cooked'):'';
function basisLbl(b){return b==='ml'?'ml':'g'}
function entN(e){if(!e||e.del)return{kcal:0,p:0,c:0,f:0,fib:0};const k=(e.amt||0)/100,p=e.per||{};return{kcal:(p.kcal||0)*k,p:(p.p||0)*k,c:(p.c||0)*k,f:(p.f||0)*k,fib:(p.fib||0)*k}}
function calcAmt(qty,ua,cooked,y){let a=qty*ua;if(cooked&&y)a=a/y;return a}
function mkEntry(food,qty,ui,cooked,meal,time){const units=food.u||[];const u=ui>=0?units[ui]:null;const ua=u?u.a:1;const y=food.y||null;
 return{id:uid(),foodId:food.id,name:fName(food),brand:food.brand||'',st:food.st||'',qty,unit:u?uName(u):basisLbl(food.basis),ua,basis:food.basis,y,cooked:!!(cooked&&y),amt:calcAmt(qty,ua,cooked&&y,y),per:{kcal:food.kcal,p:food.p,c:food.c,f:food.f,fib:food.fib||0},meal,time:time||hm()}}
function sumN(list){const o={kcal:0,p:0,c:0,f:0,fib:0};for(const n of list){o.kcal+=n.kcal;o.p+=n.p;o.c+=n.c;o.f+=n.f;o.fib+=n.fib}return o}
function liveEntries(date){const d=S.days[date];if(!d)return[];return Object.values(d.e||{}).filter(e=>!e.del).sort((a,b)=>(a.time||'').localeCompare(b.time||'')||(a.u-b.u))}
function dayTot(date){return sumN(liveEntries(date).map(entN))}
function mealName(id){const m=S.core.meals.find(x=>x.id===id);return m?(LANG==='en'?m.en||m.tr:m.tr):id}
function useFood(id){const u=S.lib.use||{};const x=u[id]||{n:0,t:0};u[id]={n:x.n+1,t:Date.now()};setF('lib','use',u)}
function recipeTot(r){return sumN(r.items.map(entN))}
function recipeWeight(r){return r.weight||r.items.reduce((s,i)=>s+(i.amt||0),0)}

/* ================= day type / targets ================= */
const sumMin=l=>(l||[]).reduce((s,x)=>s+(+x.min||0),0);
function dayType(date){const d=S.days[date];if(d&&d.dtype&&d.dtype!=='auto')return d.dtype;if(workoutsOn(date).length)return'train';if(d&&sumMin(d.tennis)>0)return'tennis';return'rest'}
const DTN={train:['Spor günü','Training day'],rest:['Dinlenme günü','Rest day'],tennis:['Tenis günü','Tennis day']};
function curTargets(type){const t=S.core.targets;return{...(t.mode==='same'?t.base:t[type]||t.base)}}
function targetsFor(date){const d=S.days[date];if(d&&d.tg&&date<today())return d.tg;return curTargets(dayType(date))}
const macroKcal=t=>t.p*4+t.c*4+t.f*9;

/* ================= exercises / workouts ================= */
function exInfo(id){const c=(S.lib.ex||[]).find(x=>x.id===id);if(c)return c;const e=EXL.find(x=>x[0]===id);if(e)return{id:e[0],name:e[1],type:e[2],eq:e[3],p:e[4],s:e[5]};return null}
function allEx(){return[...EXL.map(e=>exInfo(e[0])),...(S.lib.ex||[]).filter(x=>!x.del)]}
function workoutsOn(date){return liveWorkouts().filter(w=>w.date===date)}
function workoutsSorted(){return liveWorkouts().sort((a,b)=>b.start-a.start)}
const isWork=s=>s.done&&s.type!=='w'&&+s.reps>0;
function exHistory(exId,beforeTs=Infinity){const out=[];for(const w of workoutsSorted()){if(w.start>=beforeTs)continue;for(const x of w.ex)if(x.exId===exId){const ws=x.sets.filter(isWork);if(ws.length)out.push({w,x,sets:ws})}}return out}
const e1rm=(kg,reps)=>kg>0&&reps>0?kg*(1+reps/30):0;
const bestE1=sets=>Math.max(0,...sets.map(s=>e1rm(+s.kg||0,+s.reps)));
const totReps=sets=>sets.reduce((a,s)=>a+(+s.reps||0),0);
function activeProgram(){const L=S.programs.list;return L.find(p=>p.id===S.core.cycle.prog)||L[0]||null}
function lastCompleted(prog){return workoutsSorted().find(w=>prog&&w.progId===prog.id&&w.dayId)}
function nextDayId(prog=activeProgram()){if(!prog||!prog.days.length)return null;const ord=(prog.order&&prog.order.length?prog.order:prog.days.map(d=>d.id)).filter(id=>prog.days.some(d=>d.id===id));if(!ord.length)return prog.days[0].id;
 const nx=S.core.cycle.next;if(nx&&prog.days.some(d=>d.id===nx))return nx;const lc=lastCompleted(prog);if(!lc)return ord[0];const i=ord.indexOf(lc.dayId);return ord[(i+1)%ord.length]}
function trainStatus(){const w=workoutsSorted()[0];const t=today();if(!w)return'train';if(w.date===t)return'done';if(w.date===addD(t,-1))return'rest';return'train'}
function workSetsOf(px){return px.sets.length}
function progTotals(d){return d.ex.reduce((a,x)=>a+x.sets.length,0)}
function restFor(px,info){return px&&px.rest?px.rest:(info&&info.type==='c'?S.core.settings.restC:S.core.settings.restI)}
function incFor(px,info){return px&&px.inc?px.inc:(info&&info.type==='c'?S.core.settings.incC:S.core.settings.incI)}

/* double progression */
function progression(px,beforeTs=Infinity){const info=exInfo(px.exId);const H=exHistory(px.exId,beforeTs);if(!H.length)return{kind:'new'};
 const last=H[0].sets,prev=H[1]&&H[1].sets,prev2=H[2]&&H[2].sets;const tg=px.sets;const kgs=last.map(s=>+s.kg||0);const kg=Math.max(...kgs);const inc=incFor(px,info);
 const e0=bestE1(last),e1=prev?bestE1(prev):0,e2=prev2?bestE1(prev2):0;
 const sameKg=prev&&Math.max(...prev.map(s=>+s.kg||0))===kg;
 const declining=(sameKg&&totReps(last)<totReps(prev)-1)||(e1&&e2&&e0<e1*0.97&&e1<e2*0.97);
 const n=Math.min(tg.length,last.length);let top=last.length>=tg.length&&kgs.every(k=>k===kg);
 for(let i=0;i<n&&top;i++){const t=tg[i],s=last[i];if(+s.reps<t.rmax)top=false;else if(s.rir!=null&&s.rir!==''&&+s.rir<t.rir[0]&&t.fail==='no')top=false}
 const below=last.every((s,i)=>+s.reps<(tg[i]||tg[tg.length-1]).rmin);
 if(declining)return{kind:'hold',kg,last};
 if(top)return{kind:'up',kg:r1(kg+inc),from:kg,last};
 if(below)return{kind:'low',kg,last};
 return{kind:'reps',kg,last,reps:tg.map((t,i)=>last[i]?Math.min(t.rmax,+last[i].reps+1):t.rmin)}}
function progText(g,info){const w=v=>fmt(kgOut(v),1)+' '+wU();
 if(g.kind==='new')return T('İlk kayıt: hedef aralığa uyan ve hedef RIR bırakan bir ağırlık seç.','First session: pick a load that fits the rep range at the target RIR.');
 if(g.kind==='up')return T(`Tüm setler üst sınıra ulaştı → ${w(g.kg)} dene.`,`All sets hit the top of the range → try ${w(g.kg)}.`);
 if(g.kind==='hold')return T(`Performans son antrenmanlarda düştü; ${w(g.kg)} ile kal, ağırlık artırma.`,`Performance dropped recently; stay at ${w(g.kg)}, no load increase.`);
 if(g.kind==='low')return T(`Tekrarlar alt sınırın altında kaldı; ${w(g.kg)} ile devam et ya da ağırlığı biraz azalt.`,`Reps fell below the range; stay at ${w(g.kg)} or reduce slightly.`);
 return T(`${w(g.kg)} ile tekrar ekle: hedef ${g.reps.join(', ')}.`,`Add reps at ${w(g.kg)}: aim ${g.reps.join(', ')}.`)}
/* personal records */
function prsOf(exId){const H=exHistory(exId).reverse();let mk=0,me=0,mv=0;const ev=[];for(const h of H)for(const s of h.sets){const kg=+s.kg||0,r=+s.reps;const e=e1rm(kg,r),v=kg*r;
 if(kg>mk){mk=kg;ev.push({t:'kg',v:kg,reps:r,date:h.w.date})}if(e>me+0.01){me=e;ev.push({t:'e1',v:e,date:h.w.date})}if(v>mv){mv=v}}return{maxKg:mk,e1:me,vol:mv,ev}}
function markPRs(w){for(const x of w.ex){const H=exHistory(x.exId,w.start);let mk=0,me=0;for(const h of H)for(const s of h.sets){mk=Math.max(mk,+s.kg||0);me=Math.max(me,e1rm(+s.kg||0,+s.reps))}
 let bk=mk,be=me;for(const s of x.sets){s.pr=null;if(!isWork(s)||!H.length)continue;const kg=+s.kg||0,e=e1rm(kg,+s.reps);if(kg>bk){s.pr='kg';bk=kg}else if(e>be+0.01){s.pr='e1';be=e}}}}

/* ================= muscle volume ================= */
function volRange(from,to){const coef=S.core.settings.indirect;const M={};for(const k of MUS)M[k]={d:0,i:0,days:new Set(),rir:0,rn:0,fail:0,load:0};
 for(const w of liveWorkouts()){if(w.date<from||w.date>to)continue;for(const x of w.ex){const mus=x.mus||exInfo(x.exId)||{p:[],s:[]};for(const s of x.sets){if(!isWork(s))continue;
  for(const m of mus.p||[]){const o=M[m];if(!o)continue;o.d++;o.days.add(w.date);if(s.rir!==''&&s.rir!=null){o.rir+=+s.rir;o.rn++}if(s.fail)o.fail++;o.load+=(+s.kg||0)*(+s.reps||0)}
  for(const m of mus.s||[]){const o=M[m];if(o)o.i+=coef}}}}
 return M}
function weekStartKey(k=today()){const d=pd(k);const ws=S.core.settings.weekStart??1;const dd=(d.getDay()-ws+7)%7;d.setDate(d.getDate()-dd);return dk(d)}
function muscleStats(){const t=today();const v7=volRange(addD(t,-6),t),v14=volRange(addD(t,-13),t),vw=volRange(weekStartKey(t),t);const tr=[];for(let i=4;i>=0;i--)tr.push(volRange(addD(t,-7*i-6),addD(t,-7*i)));
 return MUS.map(m=>({m,s7:v7[m].d,i7:r1(v7[m].i),avg14:r1(v14[m].d/2),week:vw[m].d,trend:tr.map(x=>x[m].d),freq:v7[m].days.size,rir:v14[m].rn?r1(v14[m].rir/v14[m].rn):null,failPct:v14[m].d?Math.round(100*v14[m].fail/v14[m].d):null,load7:v7[m].load,target:S.core.musT[m]||0}))}

/* ================= body / trends ================= */
function series(field,from,to){const o=[];for(const k of Object.keys(S.days).sort()){if(k<from||k>to)continue;const d=S.days[k];const v=field==='weight'?d.weight:(d.meas||{})[field];if(v!=null&&v!=='')o.push({k,v:+v})}return o}
function rollAvg(pts,n,from,to){const o=[];for(let k=from;k<=to;k=addD(k,1)){const lo=addD(k,-(n-1));const w=pts.filter(p=>p.k>=lo&&p.k<=k);if(w.length)o.push({k,v:w.reduce((a,p)=>a+p.v,0)/w.length})}return o}
function lastWeight(){const k=Object.keys(S.days).sort().reverse().find(k=>S.days[k].weight!=null);return k?{k,v:S.days[k].weight}:null}
function avgBetween(field,from,to){const s=series(field,from,to);return s.length?{v:s.reduce((a,p)=>a+p.v,0)/s.length,n:s.length}:null}
function loggedDays(from,to){return Object.keys(S.days).filter(k=>k>=from&&k<=to&&liveEntries(k).length)}
function nutAvg(from,to){const ks=loggedDays(from,to);if(!ks.length)return null;const t=sumN(ks.map(dayTot));const n=ks.length;return{kcal:t.kcal/n,p:t.p/n,c:t.c/n,f:t.f/n,fib:t.fib/n,n}}
const REC=[['sleepQ',['Uyku kalitesi','Sleep quality']],['energy',['Enerji','Energy']],['stress',['Stres','Stress']],['soreness',['Kas ağrısı','Soreness']],['motivation',['Motivasyon','Motivation']],['recovery',['Genel toparlanma','Overall recovery']]];
function recAvg(r){const v=[];for(const[k]of REC){if(r[k]==null)continue;v.push(k==='stress'||k==='soreness'?6-r[k]:r[k])}return v.length?v.reduce((a,b)=>a+b,0)/v.length:null}

/* ================= coach (rule-based, real data only) ================= */
function coachInsights(){const t=today(),out=[];const P=activeProgram();const add=(tone,text,act)=>out.push({tone,text,act});
 const tg=targetsFor(t),tot=dayTot(t);
 const a7=nutAvg(addD(t,-7),addD(t,-1));
 if(a7&&a7.n>=3)add(a7.p>=tg.p*0.95?'good':'info',T(`Son ${a7.n} kayıtlı günde ortalama ${r0(a7.p)} g protein aldın (hedef ${tg.p} g).`,`Average protein over the last ${a7.n} logged days: ${r0(a7.p)} g (target ${tg.p} g).`));
 if(liveEntries(t).length){const rem=tg.p-tot.p;if(rem>5)add('info',T(`Bugünkü protein hedefin için ${r0(rem)} g kaldı.`,`${r0(rem)} g protein left for today's target.`))}
 if(P){const nd=P.days.find(d=>d.id===nextDayId(P));const st=trainStatus();if(nd)add('acc',st==='done'?T(`Bugünkü antrenman tamam. Sıradaki: ${nd.name}.`,`Today's session is done. Next: ${nd.name}.`):st==='rest'?T(`Döngüne göre bugün dinlenme günü. Sıradaki antrenman: ${nd.name}.`,`Per your cycle today is a rest day. Next session: ${nd.name}.`):T(`Bir sonraki antrenmanın ${nd.name}.`,`Your next session is ${nd.name}.`))}
 const ms=muscleStats();const by=Object.fromEntries(ms.map(x=>[x.m,x]));const anyVol=ms.some(x=>x.s7>0);
 if(anyVol){if(by.biceps.s7>by.chest.s7&&by.chest.s7>0)add('info',T(`Son 7 günde biceps hacmin (${by.biceps.s7} set) göğüs hacminden (${by.chest.s7} set) yüksek.`,`Biceps volume (${by.biceps.s7} sets) is above chest (${by.chest.s7} sets) in the last 7 days.`));
  const pri=(S.core.profile.priority||[]).filter(m=>by[m]&&by[m].target);const low=pri.filter(m=>by[m].avg14<by[m].target*0.8);
  if(low.length)add('warn',T(`Öncelikli kaslarından ${low.map(mn).join(', ')} son 14 günde haftalık hedefin altında.`,`Priority muscles below weekly target (14-day avg): ${low.map(mn).join(', ')}.`));
  const hi=ms.filter(x=>x.target&&x.avg14>x.target*1.5);if(hi.length)add('info',T(`${hi.map(x=>mn(x.m)).join(', ')} haftalık hedefinin belirgin üzerinde; toparlanmanı izle.`,`${hi.map(x=>mn(x.m)).join(', ')} well above weekly target; watch recovery.`))}
 /* exercise trends */
 const seen=new Set(),gains=[];for(const w of workoutsSorted().slice(0,8))for(const x of w.ex){if(seen.has(x.exId))continue;seen.add(x.exId);const H=exHistory(x.exId).filter(h=>diffD(h.w.date,t)<=30);if(H.length<2)continue;
  const a=bestE1(H[H.length-1].sets),b=bestE1(H[0].sets);const nm=exInfo(x.exId)?.name||x.name;
  if(H.length>=3&&b>a*1.025)gains.push({nm,pct:(b/a-1)*100});
  const l0=H[0].sets,l1=H[1].sets;const k0=Math.max(...l0.map(s=>+s.kg||0)),k1=Math.max(...l1.map(s=>+s.kg||0));
  if(k0===k1&&totReps(l0)<totReps(l1)-1&&H[2]&&Math.max(...H[2].sets.map(s=>+s.kg||0))===k0&&totReps(l1)<totReps(H[2].sets))add('warn',T(`${nm}: son iki antrenmanında tekrar sayın düştü.`,`${nm}: reps dropped in your last two sessions.`))}
 gains.sort((x,y)=>y.pct-x.pct);if(gains.length)add('good',T(`Son 30 günde tahmini 1RM artışı: ${gains.slice(0,3).map(g=>`${g.nm} +%${r0(g.pct)}`).join(', ')}${gains.length>3?` ve ${gains.length-3} hareket daha`:''}.`,`Estimated 1RM up over 30 days: ${gains.slice(0,3).map(g=>`${g.nm} +${r0(g.pct)}%`).join(', ')}${gains.length>3?` and ${gains.length-3} more`:''}.`));
 /* body composition */
 const w1=avgBetween('weight',addD(t,-6),t),w0=avgBetween('weight',addD(t,-27),addD(t,-21));const ws1=series('waist',addD(t,-10),t),ws0=series('waist',addD(t,-40),addD(t,-21));
 if(w1&&w0&&w1.n>=3&&w0.n>=3){const dw=w1.v-w0.v;const pct=dw/w0.v*100;
  if(ws1.length&&ws0.length){const dz=ws1[ws1.length-1].v-ws0[ws0.length-1].v;
   if(Math.abs(pct)<0.8&&dz<=-0.8)add('good',T(`Kilon yaklaşık sabit (${fmt(kgOut(dw),1)} ${wU()}) fakat bel çevren ${fmt(cmOut(-dz),1)} ${lU()} azalmış. Antrenman performansı da artıyorsa bu recomposition açısından olumlu bir işaret; tek ölçümden kesin sonuç çıkarma.`,`Weight roughly stable (${fmt(kgOut(dw),1)} ${wU()}) while waist is down ${fmt(cmOut(-dz),1)} ${lU()}. With rising performance that points to recomposition; don't conclude from a single reading.`))}
  if(S.core.profile.goal==='recomp'){const n14=loggedDays(addD(t,-20),t).length;
   if(pct>1.5&&n14>=12){const cur=S.core.targets.base.kcal;add('warn',T(`3 haftada 7 günlük kilo ortalaman %${fmt(pct,1)} arttı. Recomposition için kaloriyi biraz azaltmayı düşünebilirsin.`,`7-day average weight up ${fmt(pct,1)}% over 3 weeks. For recomposition you could trim calories a little.`),{type:'kcal',from:cur,to:cur-150})}
   if(pct<-2&&n14>=12){const cur=S.core.targets.base.kcal;add('warn',T(`3 haftada kilon %${fmt(-pct,1)} düştü; recomposition için bu hızlı olabilir. Kaloriyi biraz artırmayı düşünebilirsin.`,`Weight down ${fmt(-pct,1)}% in 3 weeks; fast for recomposition. Consider a small calorie increase.`),{type:'kcal',from:cur,to:cur+150})}}}
 /* recovery */
 const rc=[];for(let i=0;i<5;i++){const d=S.days[addD(t,-i)];if(d&&d.rec){const v=recAvg(d.rec);if(v!=null)rc.push(v)}}
 if(rc.length>=3){const av=rc.reduce((a,b)=>a+b,0)/rc.length;const dec=out.some(o=>o.tone==='warn'&&/tekrar sayın düştü|reps dropped/.test(o.text));
  if(av<=2.5)add('warn',dec?T('Son günlerde toparlanma puanların düşük ve bazı hareketlerde performans geriliyor. Bir sonraki antrenmanda set sayısını azaltmak veya ekstra dinlenme günü eklemek faydalı olabilir. Bu tıbbi bir değerlendirme değildir.','Recovery scores are low and some lifts are slipping. Fewer sets next session or an extra rest day may help. This is not medical advice.'):T('Son günlerde toparlanma puanların düşük. Uyku ve dinlenmeye öncelik vermek iyi olabilir.','Recovery scores have been low lately. Prioritising sleep and rest may help.'))}
 if(a7&&a7.n>=4&&a7.fib<tg.fibMin*0.7)add('info',T(`Son günlerde lif ortalaman ${r0(a7.fib)} g; hedef ${tg.fibMin}–${tg.fibMax} g.`,`Recent fibre average ${r0(a7.fib)} g; target ${tg.fibMin}–${tg.fibMax} g.`));
 const n7=liveWorkouts().filter(w=>diffD(w.date,t)<7&&w.date<=t).length;if(liveWorkouts().length)add(n7>=3?'good':'info',T(`Son 7 günde ${n7} antrenman.`,`${n7} sessions in the last 7 days.`));
 return out}
function nutritionReview(date){const tg=targetsFor(date),tot=dayTot(date),n=liveEntries(date).length,out=[];const isT=date===today();
 if(!n){out.push({tone:'info',text:T('Bu gün için henüz öğün kaydı yok.','No meals logged for this day yet.')});return out}
 const rp=tg.p-tot.p,rk=tg.kcal-tot.kcal;
 if(rp>3)out.push({tone:'info',text:T(`Protein hedefine ulaşmak için ${r0(rp)} g protein kaldı.`,`${r0(rp)} g protein left to reach your target.`)});else out.push({tone:'good',text:T('Protein hedefine ulaştın.','Protein target reached.')});
 if(rk<-150)out.push({tone:'info',text:T(`Kalori hedefinin ${r0(-rk)} kcal üzerindesin. Sorun değil; yarın normal hedefine dön, telafi için aşırı kısıtlama gerekmez.`,`You're ${r0(-rk)} kcal over target. That's fine — go back to your usual target tomorrow; no need to restrict to compensate.`)});
 else if(rk>0)out.push({tone:'info',text:T(`${r0(rk)} kcal kaldı.`,`${r0(rk)} kcal remaining.`)});
 const h=new Date().getHours();if(tot.fib<tg.fibMin*(isT?Math.min(1,Math.max(.35,(h-8)/12)):1)*0.8)out.push({tone:'warn',text:T(`Lif alımın düşük (${r0(tot.fib)} g / ${tg.fibMin} g). Sebze, meyve, bulgur veya yulaf yardımcı olur.`,`Fibre is low (${r0(tot.fib)} g / ${tg.fibMin} g). Veg, fruit, bulgur or oats help.`)});
 const a7=nutAvg(addD(date,-7),addD(date,-1));if(a7&&a7.n>=3)out.push({tone:'info',text:T(`Son 7 günlük ortalama protein: ${r0(a7.p)} g (${a7.n} kayıtlı gün).`,`7-day average protein: ${r0(a7.p)} g (${a7.n} logged days).`)});
 return out}
function mealIdeas(date){const tg=targetsFor(date),tot=dayTot(date);const rk=tg.kcal-tot.kcal,rp=tg.p-tot.p;if(rk<120)return[];const c=[];
 for(const r of S.lib.recipes.filter(r=>!r.del)){const n=recipeTot(r);const k=1/(r.servings||1);c.push({kind:'r',id:r.id,name:r.name,kcal:n.kcal*k,p:n.p*k,lbl:T('1 porsiyon','1 serving')})}
 for(const f of allFoods()){const u=(f.u||[])[0];const amt=u?u.a:100;const kcal=f.kcal*amt/100,p=f.p*amt/100;if(kcal<60)continue;c.push({kind:'f',id:f.id,ui:u?0:-1,name:fName(f),kcal,p,lbl:u?`1 ${uName(u)}`:`100 ${basisLbl(f.basis)}`})}
 const fit=c.filter(x=>x.kcal<=rk+40);fit.forEach(x=>x.sc=rp>10?x.p/x.kcal*100-Math.abs(rp-x.p)/40:-Math.abs(rk-x.kcal)/100);fit.sort((a,b)=>b.sc-a.sc);return fit.slice(0,3)}

/* ================= natural-language meal parser (offline) ================= */
const trl=s=>s.replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase();
const fold=s=>trl(s).replace(/[çğıöşü]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'}[c]));
const NUMW={bir:1,iki:2,'üç':3,uc:3,'dört':4,dort:4,'beş':5,bes:5,'altı':6,alti:6,yedi:7,sekiz:8,dokuz:9,on:10,'yarım':.5,yarim:.5,one:1,two:2,three:3,four:4,five:5,half:.5,a:1,an:1};
const MEALKW=[[/sabah|kahvalt|breakfast/,'breakfast'],[/öğle|ogle|lunch/,'lunch'],[/akşam|aksam|dinner/,'dinner'],[/ara öğün|ara ogun|atıştır|snack/,'snack'],[/antrenman öncesi|antrenmandan önce|pre.?workout/,'pre'],[/antrenman sonrası|antrenmandan sonra|post.?workout/,'post']];
const UNITKW=[[/^(g|gr|gram|grams)$/,'g'],[/^(kg)$/,'kg'],[/^(ml|mililitre)$/,'ml'],[/^(l|lt|litre|liter)$/,'l'],[/^(adet|tane|pcs?|piece)$/,'adet'],[/^(ölçek|olcek|scoops?)$/,'ölçek'],[/^(dilim|slices?)$/,'dilim'],[/^(kaşık|kasik|tbsp)$/,'yemek kaşığı'],[/^(bardak|cups?)$/,'su bardağı'],[/^(kase|bowl)$/,'kase'],[/^(porsiyon|servings?)$/,'porsiyon'],[/^(avuç|avuc|handful)$/,'avuç'],[/^(kutu|can)$/,'kutu']];
const STOPW=new Set(['ve','ile','tükettim','yedim','içtim','aldım','sabah','öğlen','öğle','akşam','kahvaltıda','kahvaltı','bir','de','da','biraz','i','ate','had','drank','and','with','for','of','the']);
function matchFood(words,hint){const fw=words.map(fold).filter(w=>w.length>1&&!STOPW.has(w));if(!fw.length)return null;let best=null,bs=0;
 for(const f of allFoods()){const nm=fold(fName(f)+' '+(f.brand||'')+(f.builtin?' '+fold(f.en):''));const toks=nm.split(/[^a-z0-9]+/).filter(Boolean);let sc=0,ex=0;
  for(const w of fw){if(toks.includes(w)){sc+=2;ex++}else if(toks.some(t=>t.length>3&&(t.startsWith(w.slice(0,Math.max(4,w.length-2)))||w.startsWith(t.slice(0,Math.max(4,t.length-2))))))sc+=1.2}
  if(!sc)continue;if(hint&&f.st===hint)sc+=1.5;else if(!hint&&f.st==='cooked')sc+=.3;if(!hint&&f.st==='raw')sc-=.4;sc-=toks.length*.03;if(!f.builtin)sc+=.2;if(ex)sc+=.3;
  if(sc>bs){bs=sc;best=f}}return bs>=1.9?best:null}
function parseMeal(text){const raw=trl(text);let meal=null;for(const[re,m]of MEALKW)if(re.test(raw)){meal=m;break}
 const parts=raw.replace(/(\d),(\d)/g,'$1.$2').split(/,|;|\+|\n|\bve\b|\bile\b|\band\b|\bwith\b/).map(s=>s.trim()).filter(Boolean);const rows=[];
 for(const p of parts){const words=p.replace(/[^\p{L}\p{N}.\s%]/gu,' ').split(/\s+/).filter(Boolean);let qty=null,unit=null;const rest=[];
  for(let i=0;i<words.length;i++){const w=words[i];if(qty==null&&/^\d+(\.\d+)?$/.test(w)){qty=parseFloat(w);continue}
   const g=w.match(/^(\d+(?:\.\d+)?)(g|gr|ml|kg|l)$/);if(g&&qty==null){qty=parseFloat(g[1]);unit=g[2]==='gr'?'g':g[2];continue}
   if(qty==null&&NUMW[w]!=null&&!(w==='on'&&rest.length)){qty=NUMW[w];if(words[i+1]==='buçuk'||words[i+1]==='bucuk'){qty+=.5;i++}continue}
   if(!unit){const u=UNITKW.find(([re])=>re.test(w));if(u){unit=u[1];if(w.match(/^(kaşık|kasik)$/)&&(words[i-1]==='tatlı'||words[i-1]==='tatli'))unit='tatlı kaşığı';continue}}
   rest.push(w)}
  const hint=/haşlan|haslan|pişmiş|pismis|ızgara|izgara|kızar|kizar|boiled|cooked|grilled/.test(p)?'cooked':/çiğ|cig|raw/.test(p)?'raw':null;
  if(!rest.length)continue;const f=matchFood(rest,hint);rows.push(resolveRow(f,qty,unit,p))}
 return{meal,rows}}
function resolveRow(f,qty,unit,src){if(!f)return{src,food:null,qty:qty??1,ui:-1,ok:false};let q=qty??1,ui=-1;
 if(unit==='kg'){q=q*1000;unit='g'}if(unit==='l'){q=q*1000;unit='ml'}
 if(unit==='g'||unit==='ml'||!unit&&qty!=null&&qty>=20){ui=-1}
 else{const us=f.u||[];let i=unit?us.findIndex(u=>fold(uName(u)).startsWith(fold(unit).split(' ')[0])||fold(u.tr||u.n||'').startsWith(fold(unit).split(' ')[0])):-1;
  if(i<0&&unit==='su bardağı'&&f.basis==='ml'){q=q*200;ui=-1}else if(i<0&&us.length&&(!unit||unit==='adet'||unit==='porsiyon'))i=0;if(i>=0)ui=i;else if(unit&&unit!=='g'){ui=-1;q=q*(unit==='yemek kaşığı'?15:unit==='tatlı kaşığı'?5:100)}}
 return{src,food:f,qty:q,ui,ok:true,cooked:false}}
