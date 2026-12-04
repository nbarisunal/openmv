/* ================= actions registry ================= */
const A={};
const M=k=>S.core.modules[k]!==false;

/* ================= HOME ================= */
VIEWS.home=()=>{const d=UI.date,t=today();const isT=d===t;const ty=dayType(d);
 let h=`<div class="top datebar"><button class="ibtn" data-a="dayPrev" aria-label="${T('Önceki gün','Previous day')}">${I('left')}</button>
 <button class="d" data-a="openCal"><span class="lbl">${isT?T('Bugün','Today'):d===addD(t,-1)?T('Dün','Yesterday'):pd(d).toLocaleDateString(loc(),{weekday:'long'})}</span><b>${fDate(d,{day:'numeric',month:'long'})}</b></button>
 ${!isT?`<button class="chip" data-a="dayToday">${T('Bugün','Today')}</button>`:''}<button class="ibtn" data-a="dayNext" ${isT?'disabled style="opacity:.35"':''} aria-label="${T('Sonraki gün','Next day')}">${I('right')}</button>${statusDot()}</div>
 <div class="chips" style="margin:-2px 0 14px"><button class="chip" data-a="dtype">${I(ty==='train'?'dumb':ty==='tennis'?'ball':'moon')}${T(DTN[ty][0],DTN[ty][1])}${S.days[d]&&S.days[d].dtype&&S.days[d].dtype!=='auto'?' ·'+T(' elle',' manual'):''}</button>${d>t?'':''}</div>`;
 for(const m of S.core.dash){if(!m.on&&!UI.editDash)continue;const f=HOME[m.k];if(!f)continue;h+=UI.editDash?`<div class="card" style="display:flex;align-items:center;gap:10px"><b style="flex:1;${m.on?'':'opacity:.45'}">${T(DASHN[m.k][0],DASHN[m.k][1])}</b><button class="ibtn" data-a="dashMv" data-k="${m.k}" data-v="-1">${I('up')}</button><button class="ibtn" data-a="dashMv" data-k="${m.k}" data-v="1">${I('down')}</button>${sw(m.on,'dashTog',`data-k="${m.k}"`)}</div>`:f(d)}
 h+=`<div style="text-align:center;margin:18px 0 6px"><button class="btn sm ghost" data-a="editDash">${UI.editDash?I('check')+T('Bitti','Done'):I('edit')+T('Ana sayfayı düzenle','Edit home')}</button></div>`;
 return h};
const HOME={
 quick:d=>{const q=[['addMeal','food',T('Öğün ekle','Add meal')],['startNext','play',T('Antrenmana başla','Start workout')],['weight','scale',T('Kilo gir','Log weight')]];
  if(M('water'))q.push(['water','drop',T('Su ekle','Add water')]);if(M('tennis'))q.push(['tennis','ball',T('Tenis kaydet','Log tennis')]);if(M('creatine'))q.push(['creatine','pill',S.days[d]&&S.days[d].creatine?T('Kreatin ✓','Creatine ✓'):T('Kreatin kaydet','Log creatine')]);
  return`<div class="qa" style="margin-bottom:12px">${q.map(([a,ic,l])=>`<button data-a="q_${a}">${I(ic)}<span>${l}</span></button>`).join('')}</div>`},
 calories:d=>{const tg=targetsFor(d),tot=dayTot(d);const rem=tg.kcal-tot.kcal;
  return`<div class="card"><div class="ringw">${ring(tot.kcal,tg.kcal,`<b class="tn">${fmt(Math.abs(rem))}</b><span class="xs mute">${rem>=0?T('kcal kaldı','kcal left'):T('kcal fazla','kcal over')}</span>`)}
  <div class="col" style="gap:12px"><div><div class="lbl">${T('Alınan','Eaten')}</div><div class="mid tn">${fmt(tot.kcal)} <span class="sm mute">kcal</span></div></div><div><div class="lbl">${T('Hedef','Target')}</div><div class="mid tn">${fmt(tg.kcal)} <span class="sm mute">kcal</span></div></div>
  <button class="btn sm pri" data-a="q_addMeal" style="align-self:flex-start">${I('plus')}${T('Öğün ekle','Add meal')}</button></div></div></div>`},
 macros:d=>{const tg=targetsFor(d),tot=dayTot(d);return`<div class="card"><div class="ch"><h3>${T('Makrolar','Macros')}</h3><button class="lnk" data-a="tab" data-v="nut">${T('Günlük','Log')} ›</button></div>
  ${mbar('Protein',tot.p,tg.p,'var(--p)')}${mbar(T('Karbonhidrat','Carbs'),tot.c,tg.c,'var(--c)')}${mbar(T('Yağ','Fat'),tot.f,tg.f,'var(--f)')}</div>`},
 fiberWater:d=>{const tg=targetsFor(d),tot=dayTot(d);const w=(S.days[d]||{}).water||0;
  return`<div class="card"><div class="g2"><div><div class="lbl">${T('Lif','Fibre')}</div><div class="mid tn">${fmt(tot.fib)}<span class="sm mute"> / ${tg.fibMin}–${tg.fibMax} g</span></div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,tot.fib/tg.fibMin*100)}%;background:var(--fib)"></i></div></div>
  ${M('water')?`<div><div class="lbl">${T('Su','Water')}</div><div class="mid tn">${fmt(w/1000,2)}<span class="sm mute"> / ${fmt(tg.watMin/1000,1)}–${fmt(tg.watMax/1000,1)} L</span></div><div class="row" style="margin-top:6px;gap:6px"><div class="bar" style="flex:1"><i style="width:${Math.min(100,w/tg.watMin*100)}%;background:var(--wat)"></i></div><button class="btn sm" data-a="q_water">+250</button></div></div>`:''}</div></div>`},
 training:d=>{const P=activeProgram();const ws=workoutsOn(d);const nd=P&&P.days.find(x=>x.id===nextDayId(P));const last=workoutsSorted()[0];const n7=liveWorkouts().filter(w=>w.date<=today()&&diffD(w.date,today())<7).length;const st=trainStatus();
  let h=`<div class="card"><div class="ch"><h3>${T('Antrenman','Training')}</h3><span class="badge">${T(`Son 7 gün: ${n7}`,`Last 7 days: ${n7}`)}</span></div>`;
  if(ws.length)h+=ws.map(w=>`<button class="li" data-a="openW" data-id="${w.id}"><span class="dot" style="background:var(--good)"></span><span class="t"><b>${esc(w.name)} ✓</b><span>${wSummary(w)}</span></span>${I('right')}</button>`).join('');
  if(S.active.w)h+=`<button class="btn pri w" data-a="openWO" style="margin-top:6px">${I('play')}${T('Devam eden antrenmana dön','Resume workout')}</button>`;
  else if(nd&&d===today())h+=`<div class="row sp" style="margin-top:${ws.length?10:0}px"><div><div class="lbl">${T('Sıradaki','Next up')}${st==='rest'?' · '+T('bugün dinlenme önerilir','rest suggested today'):''}</div><div class="mid">${esc(nd.name)}</div><div class="sm mute">${nd.ex.length} ${T('hareket','exercises')} · ${progTotals(nd)} ${T('set','sets')}</div></div><button class="btn pri" data-a="startNext">${I('play')}${T('Başla','Start')}</button></div>`;
  if(last&&!ws.some(w=>w.id===last.id))h+=`<button class="li" data-a="openW" data-id="${last.id}" style="margin-top:6px"><span class="t"><span>${T('Son antrenman','Last session')} · ${fShort(last.date)}</span><b>${esc(last.name)}</b><span>${wSummary(last)}</span></span>${I('right')}</button>`;
  if(!P)h+=empty('dumb',T('Program yok','No program'),T('Antrenman sekmesinden bir program oluştur.','Create a program in the Workout tab.'));
  return h+'</div>'},
 weight:d=>{const t=today();const lw=lastWeight();const a7=avgBetween('weight',addD(t,-6),t),a7p=avgBetween('weight',addD(t,-13),addD(t,-7));const dw=(S.days[d]||{}).weight;
  let h=`<div class="card"><div class="ch"><h3>${T('Kilo','Weight')}</h3><button class="btn sm" data-a="q_weight">${I('plus')}${T('Gir','Log')}</button></div>`;
  if(!lw)return h+`<div class="sm mute">${T('Henüz tartı kaydı yok. Trendi görmek için sabahları düzenli tartılmak en iyisi.','No weigh-ins yet. Weighing regularly in the morning gives the clearest trend.')}</div></div>`;
  const tr=a7&&a7p?a7.v-a7p.v:null;
  h+=`<div class="g3"><div><div class="lbl">${d===t?T('Güncel','Latest'):T('Bu gün','This day')}</div><div class="mid tn">${fmt(kgOut(dw??lw.v),1)}<span class="sm mute"> ${wU()}</span></div><div class="xs mute">${dw!=null?'':fShort(lw.k)}</div></div>
  <div><div class="lbl">${T('7 gün ort.','7-day avg')}</div><div class="mid tn">${a7?fmt(kgOut(a7.v),1):'–'}</div><div class="xs mute">${a7?a7.n+' '+T('ölçüm','readings'):''}</div></div>
  <div><div class="lbl">${T('Trend','Trend')}</div><div class="mid tn" style="color:${tr==null?'':'var(--ink)'}">${tr==null?'–':(tr>0?'+':'')+fmt(kgOut(tr),1)}</div><div class="xs mute">${T('önceki 7 güne göre','vs prior 7 days')}</div></div></div>`;
  const pts=series('weight',addD(t,-29),t);if(pts.length>=2)h+=chart({from:addD(t,-29),to:t,dec:1,series:[{pts:pts.map(p=>({k:p.k,v:kgOut(p.v)})),color:'var(--mute)',dots:true,line:false},{pts:rollAvg(pts,7,addD(t,-29),t).map(p=>({k:p.k,v:kgOut(p.v)})),color:'var(--acc)',end:true}]},130);
  return h+'</div>'},
 assist:d=>{const R=nutritionReview(d);const ideas=d===today()?mealIdeas(d):[];
  return`<div class="card"><div class="ch"><h3>${T('Beslenme değerlendirmesi','Nutrition review')}</h3></div>${R.map(x=>`<div class="insight"><span class="dot" style="background:var(--${x.tone==='good'?'good':x.tone==='warn'?'warn':'faint'})"></span><span class="sm">${esc(x.text)}</span></div>`).join('')}
  ${ideas.length?`<div class="lbl" style="margin-top:10px">${T('Kalan hedefine uyan seçenekler','Options that fit what is left')}</div>${ideas.map(x=>`<button class="li" data-a="ideaAdd" data-k="${x.kind}" data-id="${x.id}" data-ui="${x.ui??-1}"><span class="t"><b>${esc(x.name)}</b><span>${x.lbl} · ${r0(x.kcal)} kcal · ${r0(x.p)} g protein</span></span>${I('plus')}</button>`).join('')}`:''}</div>`},
 coach:d=>{const ins=coachInsights().slice(0,4);return`<div class="card"><div class="ch"><h3>${T('Koç','Coach')}</h3><button class="lnk" data-a="coachAll">${T('Tümü','All')} ›</button></div>${ins.length?ins.map(insightRow).join(''):`<div class="sm mute">${T('Öneriler, kayıt ekledikçe gerçek verilerinden oluşacak.','Insights appear from your real data as you log.')}</div>`}</div>`},
 checklist:d=>{const D=S.days[d]||{};const rows=[];
  if(M('creatine'))rows.push(`<div class="li"><span class="t"><b>${T('Kreatin','Creatine')}</b><span>${S.core.creatineDose} g</span></span>${sw(!!D.creatine,'q_creatine')}</div>`);
  if(M('supps'))for(const s of S.core.supps)rows.push(`<div class="li"><span class="t"><b>${esc(s.n)}</b></span>${sw(!!(D.supps||{})[s.id],'suppTog',`data-id="${s.id}"`)}</div>`);
  if(M('habits'))for(const s of S.core.habits)rows.push(`<div class="li"><span class="t"><b>${esc(s.n)}</b></span>${sw(!!(D.habits||{})[s.id],'habitTog',`data-id="${s.id}"`)}</div>`);
  if(M('steps'))rows.push(`<button class="li" data-a="numSheet" data-f="steps"><span class="t"><b>${T('Adım','Steps')}</b><span>${T('Hedef','Target')} ${fmt(S.core.profile.stepsMin)}–${fmt(S.core.profile.stepsMax)}</span></span><b class="tn">${D.steps!=null?fmt(D.steps):'–'}</b>${I('right')}</button>`);
  if(M('sleep'))rows.push(`<button class="li" data-a="numSheet" data-f="sleep"><span class="t"><b>${T('Uyku','Sleep')}</b><span>${T('Hedef','Target')} ${S.core.profile.sleepMin}–${S.core.profile.sleepMax} ${T('saat','h')}</span></span><b class="tn">${D.sleep!=null?fmt(D.sleep,1)+' '+T('sa','h'):'–'}</b>${I('right')}</button>`);
  if(M('tennis'))rows.push(`<button class="li" data-a="q_tennis"><span class="t"><b>${T('Tenis','Tennis')}</b><span>${(D.tennis||[]).length?(D.tennis||[]).map(x=>x.min+' '+T('dk','min')).join(' + '):T('Kayıt yok','None')}</span></span>${I('plus')}</button>`);
  if(M('cardio'))rows.push(`<button class="li" data-a="cardio"><span class="t"><b>${T('Kardiyo','Cardio')}</b><span>${(D.cardio||[]).length?(D.cardio||[]).map(x=>esc(x.type)+' '+x.min+' '+T('dk','min')).join(' · '):T('Kayıt yok','None')}</span></span>${I('plus')}</button>`);
  if(M('notes'))rows.push(`<button class="li" data-a="note"><span class="t"><b>${T('Not','Note')}</b><span>${D.note?esc(D.note):T('Not ekle','Add a note')}</span></span>${I('edit')}</button>`);
  if(!rows.length)return'';return`<div class="card"><div class="ch"><h3>${T('Günlük takip','Daily tracking')}</h3></div>${rows.join('')}</div>`},
 recovery:d=>{if(!M('recovery'))return'';const r=(S.days[d]||{}).rec;const av=r?recAvg(r):null;
  return`<div class="card"><div class="ch"><h3>${T('Toparlanma','Recovery')}</h3><button class="btn sm" data-a="checkin">${r?T('Düzenle','Edit'):T('Check-in','Check in')}</button></div>${r?`<div class="row" style="gap:16px"><div><div class="big tn">${fmt(av,1)}</div><div class="xs mute">/ 5 ${T('ortalama','average')}</div></div><div class="sm mute" style="flex:1">${REC.filter(([k])=>r[k]!=null).map(([k,n])=>`${T(n[0],n[1])}: <b style="color:var(--ink)">${r[k]}</b>`).join(' · ')}${r.sleepH!=null?` · ${T('Uyku','Sleep')}: <b style="color:var(--ink)">${fmt(r.sleepH,1)} ${T('sa','h')}</b>`:''}</div></div>`:`<div class="sm mute">${T('İsteğe bağlı günlük check-in: uyku, enerji, stres, kas ağrısı. Performans verilerinle birlikte değerlendirilir.','Optional daily check-in: sleep, energy, stress, soreness. Read together with your training data.')}</div>`}</div>`}};
const insightRow=x=>`<div class="insight"><span class="dot" style="background:var(--${x.tone==='good'?'good':x.tone==='warn'?'warn':x.tone==='acc'?'acc':'faint'})"></span><div class="sm" style="flex:1">${esc(x.text)}${x.act?`<div style="margin-top:6px"><button class="btn sm" data-a="coachAct" data-v="${x.act.to}">${T(`Hedefi ${x.act.to} kcal yap…`,`Set target to ${x.act.to} kcal…`)}</button></div>`:''}</div></div>`;
function wSummary(w){const sets=w.ex.reduce((a,x)=>a+x.sets.filter(isWork).length,0);const load=w.ex.reduce((a,x)=>a+x.sets.filter(isWork).reduce((b,s)=>b+(+s.kg||0)*(+s.reps||0),0),0);const prs=w.ex.reduce((a,x)=>a+x.sets.filter(s=>s.pr).length,0);
 return`${w.dur?clock(w.dur/1000).replace(/:\d\d$/,'')+' '+T('dk','min')+' · ':''}${sets} ${T('set','sets')} · ${fmt(kgOut(load))} ${wU()} ${T('yük','load')}${prs?` · ${prs} PR`:''}`}

Object.assign(A,{
 tab:b=>{UI.tab=b.dataset.v;saveUI();if(sheetStack.length)closeSheet(true);renderTabs();renderView();window.scrollTo(0,0)},
 dayPrev:()=>{UI.date=addD(UI.date,-1);renderView()},dayNext:()=>{if(UI.date<today()){UI.date=addD(UI.date,1);renderView()}},dayToday:()=>{UI.date=today();renderView()},
 openCal:()=>{UI.calMonth=UI.date.slice(0,7);UI.calSel=UI.date;openSheet(calSheet)},
 editDash:()=>{UI.editDash=!UI.editDash;renderView()},
 dashMv:b=>{const L=clone(S.core.dash);const i=L.findIndex(x=>x.k===b.dataset.k);const j=i+(+b.dataset.v);if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];core('dash',L);renderView()},
 dashTog:b=>{const L=clone(S.core.dash);const x=L.find(x=>x.k===b.dataset.k);x.on=!x.on;core('dash',L);renderView()},
 dtype:()=>{const d=UI.date;const cur=(S.days[d]||{}).dtype||'auto';openSheet(()=>`${sheetHead(T('Gün türü','Day type'))}<p class="sm mute" style="margin-top:0">${T('Spor, dinlenme ve tenis günleri için farklı hedefler kullanabilirsin (Profil › Hedefler). Otomatik: antrenman veya tenis kaydına göre belirlenir.','Training, rest and tennis days can have different targets (Profile › Targets). Auto: decided from logged workouts or tennis.')}</p>
  ${[['auto',T('Otomatik','Auto')],['train',T(DTN.train[0],DTN.train[1])],['rest',T(DTN.rest[0],DTN.rest[1])],['tennis',T(DTN.tennis[0],DTN.tennis[1])]].map(([k,l])=>`<button class="li" data-a="setDtype" data-v="${k}"><span class="t"><b>${l}</b></span>${cur===k?I('check'):''}</button>`).join('')}`)},
 setDtype:b=>{setDay(UI.date,'dtype',b.dataset.v);closeSheet()},
 q_addMeal:()=>openFoodPicker(UI.date,defaultMeal()),
 q_startNext:()=>A.startNext(),
 q_weight:()=>openSheet(weightSheet),
 q_water:()=>{const d=UI.date;const prev=(S.days[d]||{}).water||0;setDay(d,'water',prev+250);renderAll(true);toast(T(`+250 ml su · toplam ${fmt((prev+250)/1000,2)} L`,`+250 ml water · ${fmt((prev+250)/1000,2)} L total`),()=>{setDay(d,'water',prev);renderAll(true)})},
 q_creatine:()=>{const d=UI.date;const on=!(S.days[d]||{}).creatine;setDay(d,'creatine',on?S.core.creatineDose:0);renderAll(true);toast(on?T('Kreatin kaydedildi','Creatine logged'):T('Kreatin kaldırıldı','Creatine removed'))},
 q_tennis:()=>openSheet(tennisSheet),
 suppTog:b=>{const d=UI.date;const o={...((S.days[d]||{}).supps||{})};o[b.dataset.id]=!o[b.dataset.id];setDay(d,'supps',o);renderAll(true)},
 habitTog:b=>{const d=UI.date;const o={...((S.days[d]||{}).habits||{})};o[b.dataset.id]=!o[b.dataset.id];setDay(d,'habits',o);renderAll(true)},
 numSheet:b=>{const f=b.dataset.f;openSheet(()=>{const v=(S.days[UI.date]||{})[f];return`${sheetHead(f==='steps'?T('Adım','Steps'):T('Uyku süresi','Sleep'))}${fld(f==='steps'?T('Adım sayısı','Step count'):T('Saat','Hours'),ninp('nsV',v,f==='steps'?'':T('sa','h')))}<div class="sfoot">${v!=null?`<button class="btn dan" data-a="numClear" data-f="${f}">${I('trash')}</button>`:''}<button class="btn pri w" data-a="numSave" data-f="${f}">${T('Kaydet','Save')}</button></div>`})},
 numSave:b=>formOK(()=>{const f=b.dataset.f;const v=readNum('nsV',f==='steps'?{max:100000,int:true}:{max:24});setDay(UI.date,f,v);closeSheet();toast(T('Kaydedildi','Saved'))}),
 numClear:b=>{setDay(UI.date,b.dataset.f,null);closeSheet()},
 note:()=>openSheet(()=>`${sheetHead(T('Günlük not','Daily note'))}<textarea class="inp" id="noteT" style="min-height:160px" placeholder="${T('Bugün nasıl geçti?','How did today go?')}">${esc((S.days[UI.date]||{}).note||'')}</textarea><div class="sfoot"><button class="btn pri w" data-a="noteSave">${T('Kaydet','Save')}</button></div>`),
 noteSave:()=>{setDay(UI.date,'note',val('noteT'));closeSheet();toast(T('Not kaydedildi','Note saved'))},
 cardio:()=>openSheet(cardioSheet),
 checkin:()=>openSheet(checkinSheet),
 coachAll:()=>openSheet(coachSheet),
 coachAct:b=>{const to=+b.dataset.v;const cur=S.core.targets;confirmSheet(T('Kalori hedefini değiştir','Change calorie target'),T(`Temel kalori hedefin ${cur.base.kcal} → ${to} kcal olacak. Karbonhidrat hedefi farkı karşılayacak şekilde ayarlanır; protein ve yağ değişmez. Geçmiş günler etkilenmez.`,`Base calorie target ${cur.base.kcal} → ${to} kcal. Carbs absorb the difference; protein and fat stay. Past days are unaffected.`),T('Onayla','Confirm'),()=>{const t=clone(cur);const dif=to-t.base.kcal;for(const k of['base','train','rest','tennis']){t[k].kcal+=dif;t[k].c=Math.max(0,r0(t[k].c+dif/4))}core('targets',t);toast(T('Hedef güncellendi','Target updated'))},false)},
 ideaAdd:b=>{const id=b.dataset.id;if(b.dataset.k==='r'){addRecipeToDay(id,UI.date,defaultMeal(),1);return}const f=foodById(id);if(f)openEntrySheet({food:f,date:UI.date,meal:defaultMeal(),qty:1,ui:+b.dataset.ui})},
 storage:()=>openSheet(storageSheet),
 undo:()=>{const f=undoFn;undoFn=null;$('#toast').hidden=true;if(f)f()},
 closeSheet:()=>closeSheet(),
 confirmOk:()=>{const fn=sheetStack[sheetStack.length-1];const ok=fn&&fn.ok;closeSheet();if(ok)ok();renderAll(true)},
 copyDl:async()=>{try{await navigator.clipboard.writeText($('#dlTxt').value);toast(T('Kopyalandı','Copied'))}catch(e){$('#dlTxt').select();toast(T('Metni seçip kopyala','Select and copy the text'))}}});
function defaultMeal(){const h=new Date().getHours();if(UI.date!==today())return'snack';return h<11?'breakfast':h<15?'lunch':h<17?'snack':'dinner'}

/* ---------- small sheets ---------- */
function weightSheet(){const d=UI.date;const D=S.days[d]||{};return`${sheetHead(T('Kilo ve ölçüler','Weight & measurements'))}<div class="lbl" style="margin:0 0 12px">${fDate(d)}</div>
 ${fld(T('Kilo','Weight'),ninp('wV',kgOut(D.weight),wU()))}
 <details ${D.meas&&Object.keys(D.meas).length?'open':''}><summary class="sm" style="font-weight:600;margin-bottom:10px;cursor:pointer">${T('Vücut ölçüleri (opsiyonel)','Body measurements (optional)')}</summary>
 <div class="g2">${MEAS.map(([k,n])=>fld(T(n[0],n[1]),ninp('m_'+k,k==='bf'?(D.meas||{})[k]:cmOut((D.meas||{})[k]),k==='bf'?'%':lU()))).join('')}</div></details>
 <div class="sfoot"><button class="btn pri w" data-a="weightSave">${T('Kaydet','Save')}</button></div>`}
const MEAS=[['waist',['Bel','Waist']],['chest',['Göğüs','Chest']],['arm',['Kol','Arm']],['shoulder',['Omuz','Shoulders']],['thigh',['Bacak (uyluk)','Thigh']],['hip',['Kalça','Hips']],['bf',['Tahmini yağ oranı','Est. body fat']]];
A.weightSave=()=>formOK(()=>{const d=UI.date;const w=readNum('wV',{opt:true,min:20,max:400});const m={};for(const[k]of MEAS){const v=readNum('m_'+k,{opt:true,min:k==='bf'?2:5,max:k==='bf'?70:300});if(v!=null)m[k]=k==='bf'?v:r1(cmIn(v))}
 setDay(d,'weight',w==null?null:r1(kgIn(w)*10)/10);setDay(d,'meas',m);closeSheet();toast(T('Kaydedildi','Saved'))});
function tennisSheet(){const L=(S.days[UI.date]||{}).tennis||[];return`${sheetHead(T('Tenis','Tennis'))}${L.map((x,i)=>`<div class="li"><span class="t"><b>${x.min} ${T('dk','min')}</b><span>${T(['','Hafif','Orta','Yoğun'][x.int||2],['','Light','Moderate','Hard'][x.int||2])}${x.note?' · '+esc(x.note):''}</span></span><button class="ibtn" data-a="listDel" data-f="tennis" data-i="${i}">${I('trash')}</button></div>`).join('')}
 ${fld(T('Süre','Duration'),ninp('tnMin','',T('dk','min')))}${fld(T('Yoğunluk','Intensity'),`<div class="rate">${[1,2,3].map(v=>`<button data-a="rateSel" data-g="tnI" data-v="${v}" class="${v===2?'on':''}">${T(['','Hafif','Orta','Yoğun'][v],['','Light','Moderate','Hard'][v])}</button>`).join('')}</div>`)}${fld(T('Not','Note'),tinp('tnNote',''))}
 <div class="sfoot"><button class="btn pri w" data-a="tennisSave">${T('Ekle','Add')}</button></div>`}
A.rateSel=b=>{b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
const rateVal=g=>{const b=document.querySelector(`[data-g="${g}"].on`);return b?+b.dataset.v:null};
A.tennisSave=()=>formOK(()=>{const m=readNum('tnMin',{min:1,max:600});const L=[...((S.days[UI.date]||{}).tennis||[]),{min:m,int:rateVal('tnI')||2,note:val('tnNote')}];setDay(UI.date,'tennis',L);closeSheet();toast(T('Tenis kaydedildi','Tennis logged'))});
A.listDel=b=>{const f=b.dataset.f,i=+b.dataset.i;const prev=clone((S.days[UI.date]||{})[f]||[]);const L=prev.filter((_,j)=>j!==i);setDay(UI.date,f,L);renderSheet();toast(T('Silindi','Deleted'),()=>{setDay(UI.date,f,prev);renderAll(true)})};
function cardioSheet(){const L=(S.days[UI.date]||{}).cardio||[];return`${sheetHead(T('Kardiyo','Cardio'))}${L.map((x,i)=>`<div class="li"><span class="t"><b>${esc(x.type)} · ${x.min} ${T('dk','min')}</b><span>${x.kcal?x.kcal+' kcal':''}</span></span><button class="ibtn" data-a="listDel" data-f="cardio" data-i="${i}">${I('trash')}</button></div>`).join('')}
 ${fld(T('Tür','Type'),tinp('caT','',T('Yürüyüş, bisiklet, koşu…','Walk, bike, run…')))}<div class="g2">${fld(T('Süre','Duration'),ninp('caMin','',T('dk','min')))}${fld(T('Kalori (ops.)','Calories (opt.)'),ninp('caK','','kcal'))}</div>
 <div class="sfoot"><button class="btn pri w" data-a="cardioSave">${T('Ekle','Add')}</button></div>`}
A.cardioSave=()=>formOK(()=>{const m=readNum('caMin',{min:1,max:900});const k=readNum('caK',{opt:true,max:5000});const L=[...((S.days[UI.date]||{}).cardio||[]),{type:val('caT')||T('Kardiyo','Cardio'),min:m,kcal:k}];setDay(UI.date,'cardio',L);closeSheet();toast(T('Kaydedildi','Saved'))});
function checkinSheet(){const r=(S.days[UI.date]||{}).rec||{};return`${sheetHead(T('Recovery check-in','Recovery check-in'))}<p class="sm mute" style="margin-top:0">${T('1 = çok kötü / çok düşük, 5 = çok iyi / çok yüksek. Stres ve kas ağrısında yüksek değer daha fazla stres/ağrı demektir.','1 = very poor/low, 5 = very good/high. For stress and soreness, higher means more.')}</p>
 ${fld(T('Uyku süresi','Sleep duration'),ninp('rcH',r.sleepH??(S.days[UI.date]||{}).sleep,T('sa','h')))}
 ${REC.map(([k,n])=>fld(T(n[0],n[1]),`<div class="rate">${[1,2,3,4,5].map(v=>`<button data-a="rateSel" data-g="rc_${k}" data-v="${v}" class="${r[k]===v?'on':''}">${v}</button>`).join('')}</div>`)).join('')}
 <div class="sfoot">${Object.keys(r).length?`<button class="btn dan" data-a="checkinDel">${I('trash')}</button>`:''}<button class="btn pri w" data-a="checkinSave">${T('Kaydet','Save')}</button></div>`}
A.checkinSave=()=>formOK(()=>{const r={};const h=readNum('rcH',{opt:true,max:24});if(h!=null){r.sleepH=h;if(M('sleep'))setDay(UI.date,'sleep',h)}for(const[k]of REC){const v=rateVal('rc_'+k);if(v)r[k]=v}setDay(UI.date,'rec',r);closeSheet();toast(T('Check-in kaydedildi','Check-in saved'))});
A.checkinDel=()=>{setDay(UI.date,'rec',null);closeSheet()};
function coachSheet(){const ins=coachInsights();return`${sheetHead(T('Kişisel koç','Personal coach'))}<p class="sm mute" style="margin-top:0">${T('Bu öneriler yalnızca kayıtlı verilerinden hesaplanır. Hiçbir hedef veya program onayın olmadan değişmez.','These insights are computed only from your logged data. No target or program changes without your confirmation.')}</p>
 ${ins.length?ins.map(insightRow).join(''):`<div class="sm mute">${T('Henüz yeterli veri yok.','Not enough data yet.')}</div>`}
 <div id="aiBox" style="margin-top:14px">${AI.review?`<div class="card flat"><div class="sm" id="aiOut" style="white-space:pre-wrap">${esc(AI.review)}</div></div>`:""}</div><div class="sfoot"><button class="btn w" data-a="aiCoach" id="aiBtn">${I('spark')}${T('Claude ile haftalık değerlendirme','Weekly review with Claude')}</button></div>`}
