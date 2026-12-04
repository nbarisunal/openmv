/* ================= WORKOUT ================= */
const WO={open:false};
const SYS={fullbody:['Full Body','Full Body'],ul:['Upper/Lower','Upper/Lower'],ppl:['Push/Pull/Legs','Push/Pull/Legs'],custom:[T('Özel','Custom'),'Custom']};
const STYPE={n:['','',''],w:['I','W',T('Isınma','Warm-up')],d:['D','D','Drop set'],f:['F','F','Failure']};
const rirTxt=r=>r[0]===r[1]?`${r[0]}`:`${r[0]}–${r[1]}`;
const exName=id=>{const e=exInfo(id);return e?e.name:id};
function pxSummary(px){const s=px.sets;if(!s.length)return T('set yok','no sets');const rr=[...new Set(s.map(x=>`${x.rmin}–${x.rmax}`))];const rirs=[...new Set(s.map(x=>rirTxt(x.rir)+(x.fail==='opt'?'/F?':x.fail==='yes'?'/F':'')))];
 return`${s.length} × ${rr.join(', ')} · RIR ${rirs.join(', ')}`}
function cycleHTML(P){if(!P)return'';const ord=(P.order&&P.order.length?P.order:P.days.map(d=>d.id)).filter(id=>P.days.some(d=>d.id===id));const nx=nextDayId(P);
 return`<div class="cyc">${ord.map(id=>{const d=P.days.find(x=>x.id===id);return`<span class="${id===nx?'next':''}">${esc(d.name)}</span><span class="r">→ ${T('dinlen','rest')} →</span>`}).join('')}<span class="r">↺</span></div>`}

VIEWS.wo=()=>{const tabs=[['plan',T('Bugün','Today')],['progs',T('Programlar','Programs')],['mus',T('Kaslar','Muscles')],['hist',T('Geçmiş','History')]];
 let h=`<div class="top"><h1>${T('Antrenman','Workout')}</h1>${statusDot()}</div><div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${UI.woTab===k?'on':''}" data-a="woTab" data-v="${k}">${l}</button>`).join('')}</div>`;
 if(UI.woTab==='progs')return h+progsView();if(UI.woTab==='mus')return h+musView();if(UI.woTab==='hist')return h+histView();
 const P=activeProgram();
 if(S.active.w)h+=`<div class="card" style="border-color:var(--acc)"><div class="row sp"><div><div class="lbl">${T('Devam eden antrenman','In progress')}</div><div class="mid">${esc(S.active.w.name)}</div><div class="sm mute"><span data-clock="${S.active.w.start}">${clock((Date.now()-S.active.w.start)/1000)}</span> · ${woDone(S.active.w)} ${T('set tamam','sets done')}</div></div><button class="btn pri" data-a="openWO">${I('play')}${T('Devam','Resume')}</button></div></div>`;
 if(!P)return h+`<div class="card">${empty('dumb',T('Program yok','No program'),T('Bir program oluştur veya boş bir antrenman başlat.','Create a program or start an empty workout.'),`<button class="btn pri" data-a="woTab" data-v="progs">${T('Programlar','Programs')}</button>`)}</div>`+emptyStart();
 const nid=nextDayId(P);const nd=P.days.find(d=>d.id===nid);const st=trainStatus();const lc=lastCompleted(P);
 h+=`<div class="card"><div class="ch"><h3>${esc(P.name)}</h3><button class="lnk" data-a="editProg" data-id="${P.id}">${T('Düzenle','Edit')} ›</button></div>${cycleHTML(P)}
  <div class="sm mute" style="margin-top:10px">${lc?T(`Son tamamlanan: ${esc(lc.name)} (${fShort(lc.date)}). Sıradaki antrenman takvime göre değil, son tamamlanana göre belirlenir.`,`Last completed: ${esc(lc.name)} (${fShort(lc.date)}). The next session follows the last completed one, not the calendar.`):T('Henüz tamamlanan antrenman yok; döngü ilk günden başlar.','No completed sessions yet; the cycle starts at day one.')}${S.core.cycle.next?' · '+T('Elle seçildi','Set manually'):''}</div></div>`;
 if(nd&&!S.active.w){h+=`<div class="card"><div class="row sp"><div><div class="lbl">${T('Sıradaki antrenman','Next session')}${st==='rest'?` · <span style="color:var(--warn)">${T('döngüye göre bugün dinlenme','rest day per your cycle')}</span>`:st==='done'?` · ${T('bugün antrenman yapıldı','already trained today')}`:''}</div><div class="big" style="font-size:26px">${esc(nd.name)}</div><div class="sm mute">${nd.ex.length} ${T('hareket','exercises')} · ${progTotals(nd)} ${T('çalışma seti','working sets')}</div></div></div>
  <div style="margin-top:10px">${nd.ex.map(px=>{const g=progression(px);return`<div class="ent"><span class="t"><b>${esc(exName(px.exId))}</b><span>${pxSummary(px)}${g.kind==='up'?` · <b style="color:var(--good)">↑ ${fmt(kgOut(g.kg),1)} ${wU()}</b>`:g.kind==='hold'?` · <b style="color:var(--warn)">${T('sabit','hold')}</b>`:''}</span></span></div>`}).join('')}</div>
  <div class="row" style="margin-top:12px"><button class="btn pri w" data-a="startNext">${I('play')}${T('Başla','Start')}</button><button class="btn" data-a="pickNext">${I('swap')}</button></div></div>`}
 h+=emptyStart();
 const L=workoutsSorted().slice(0,4);if(L.length)h+=`<div class="card"><div class="ch"><h3>${T('Son antrenmanlar','Recent sessions')}</h3><button class="lnk" data-a="woTab" data-v="hist">${T('Tümü','All')} ›</button></div>${L.map(wRow).join('')}</div>`;
 return h};
const emptyStart=()=>S.active.w?'':`<button class="btn ghost w" data-a="startEmpty" style="margin-bottom:12px">${I('plus')}${T('Boş antrenman başlat','Start empty workout')}</button>`;
const wRow=w=>`<button class="li" data-a="openW" data-id="${w.id}"><span class="t"><b>${esc(w.name)}</b><span>${fDate(w.date,{weekday:'short',day:'numeric',month:'short'})} · ${wSummary(w)}</span></span>${I('right')}</button>`;
const woDone=w=>w.ex.reduce((a,x)=>a+x.sets.filter(s=>s.done&&s.type!=='w').length,0);

Object.assign(A,{
 woTab:b=>{UI.woTab=b.dataset.v;saveUI();if(UI.tab!=='wo'){UI.tab='wo';renderTabs()}renderView()},
 startNext:()=>{if(S.active.w){openWO();return}const P=activeProgram();const nd=P&&P.days.find(d=>d.id===nextDayId(P));if(!nd){A.startEmpty();return}startWorkout(P,nd)},
 startEmpty:()=>{if(S.active.w){openWO();return}startWorkout(null,null)},
 openWO:()=>openWO(),
 pickNext:()=>{const P=activeProgram();openSheet(()=>`${sheetHead(T('Sıradaki antrenmanı seç','Choose next session'))}<p class="sm mute" style="margin-top:0">${T('Döngü normalde son tamamlanan antrenmana göre ilerler. Buradan bir kerelik değiştirebilirsin.','The cycle normally follows the last completed session. Override it once here.')}</p>
  ${P.days.map(d=>`<button class="li" data-a="setNext" data-v="${d.id}"><span class="t"><b>${esc(d.name)}</b><span>${d.ex.length} ${T('hareket','exercises')}</span></span>${nextDayId(P)===d.id?I('check'):''}</button>`).join('')}
  ${S.core.cycle.next?`<button class="btn w ghost" data-a="setNext" data-v="" style="margin-top:10px">${T('Otomatiğe dön','Back to automatic')}</button>`:''}`)},
 setNext:b=>{core('cycle',{...S.core.cycle,next:b.dataset.v||null});closeSheet()}});

/* ---------- start / active workout ---------- */
function mkWEx(exId,px){const info=exInfo(exId)||{name:exId,type:'i',p:[],s:[]};const tg=px?clone(px.sets):[{rmin:8,rmax:12,rir:[1,2],fail:'no'},{rmin:8,rmax:12,rir:[1,2],fail:'no'},{rmin:8,rmax:12,rir:[1,2],fail:'no'}];
 const g=px?progression(px):{kind:'new'};const H=exHistory(exId);const last=H[0]?H[0].sets:[];const sets=[];
 const wk=g.kg??(last[0]?+last[0].kg:null);
 for(let i=0;i<(px?px.warm||0:0);i++)sets.push({type:'w',kg:wk?r1(wk*.5):'',reps:'',rir:'',fail:false,done:false});
 tg.forEach((t,i)=>sets.push({type:'n',kg:g.kind==='up'||g.kind==='hold'||g.kind==='reps'||g.kind==='low'?g.kg:(last[i]?+last[i].kg:''),reps:'',rir:'',fail:false,done:false}));
 return{id:uid(),exId,pxId:px?px.id:null,name:info.name,mus:{p:info.p||[],s:info.s||[]},type:info.type,rest:restFor(px,info),inc:incFor(px,info),note:px?px.note||'':'',alt:px?px.alt||[]:[],tg,g,sets}}
function startWorkout(P,d){const t=Date.now();const w={id:'w'+uid(),progId:P?P.id:null,dayId:d?d.id:null,name:d?d.name:T('Serbest antrenman','Free workout'),date:today(),start:t,ex:d?d.ex.map(px=>mkWEx(px.exId,px)):[],note:''};
 setActive(w);openWO();if(!d)toast(T('Hareket eklemek için aşağıdaki butonu kullan','Use the button below to add exercises'))}
function openWO(){if(!S.active.w)return;WO.open=true;if(sheetStack.length)closeSheet(true);renderWO();renderWBar();renderRest()}
function curW(){return S.active.w}
let actT=0;function saveActive(){clearTimeout(actT);actT=setTimeout(()=>setActive(S.active.w),250)}
function tgtOf(x,j){return x.tg[j]||x.tg[x.tg.length-1]||{rmin:8,rmax:12,rir:[1,2],fail:'no'}}
function renderWO(){const el=$('#wo');const w=curW();if(!WO.open||!w){el.hidden=true;el.innerHTML='';document.body.style.overflow=sheetStack.length?'hidden':'';document.body.classList.toggle('ovl',!!sheetStack.length);return}
 const y=el.hidden?0:el.scrollTop;el.hidden=false;document.body.style.overflow='hidden';document.body.classList.add('ovl');
 let h=`<div class="in"><div class="woh"><button class="ibtn" data-a="woMin" aria-label="${T('Küçült','Minimise')}">${I('down')}</button><div class="t"><b>${esc(w.name)}${w.editOf?` <span class="badge">${T('düzenleniyor','editing')}</span>`:''}</b><span data-clock="${w.start}">${w.editOf?fShort(w.date):clock((Date.now()-w.start)/1000)}</span></div><button class="btn sm pri" data-a="woFinish">${w.editOf?T('Kaydet','Save'):T('Bitir','Finish')}</button></div>`;
 if(!w.ex.length)h+=`<div style="padding:30px 0">${empty('dumb',T('Henüz hareket yok','No exercises yet'),T('Kütüphaneden hareket ekle.','Add exercises from the library.'))}</div>`;
 w.ex.forEach((x,xi)=>{const H=exHistory(x.exId,w.editOf?w.start:Infinity);const prev=H[0]?H[0].sets:[];let wj=0;const tg0=x.tg[0];
  const sugg=x.g&&x.g.kind!=='new'?progText(x.g):x.g?progText(x.g):'';
  h+=`<div class="exb"><div class="exh"><div class="t"><b>${esc(x.name)}</b><div class="tgt">${x.tg.length} × ${[...new Set(x.tg.map(t=>t.rmin+'–'+t.rmax))].join(', ')} ${T('tekrar','reps')} · RIR ${[...new Set(x.tg.map(t=>rirTxt(t.rir)))].join(' / ')}${x.tg.some(t=>t.fail==='opt')?' · '+T('son set ops. failure','last set opt. failure'):''} · ${T('dinlenme','rest')} ${clock(x.rest)}</div>
   <div class="xs faint" style="margin-top:2px">${x.mus.p.map(mn).join(', ')}${x.mus.s.length?' · '+x.mus.s.map(mn).join(', '):''}</div></div><button class="ibtn" data-a="exMenu" data-x="${xi}" aria-label="${T('Seçenekler','Options')}">${I('more')}</button></div>
   ${sugg?`<div class="sug ${x.g.kind==='hold'||x.g.kind==='low'?'warn':''}">${esc(sugg)}</div>`:''}${x.note?`<div class="xs mute" style="margin-top:6px">${I('note')} ${esc(x.note)}</div>`:''}
   <table class="st"><thead><tr><th>${T('Set','Set')}</th><th>${T('Önceki','Previous')}</th><th>${wU()}</th><th>${T('Tekrar','Reps')}</th><th>RIR</th><th></th></tr></thead><tbody>`;
  x.sets.forEach((s,si)=>{const warm=s.type==='w';const j=warm?-1:wj++;const t=warm?null:tgtOf(x,j);const p=warm?null:prev[j];
   const ph={kg:p?fmt(kgOut(+p.kg),1):'',reps:t?`${t.rmin}-${t.rmax}`:'',rir:t?rirTxt(t.rir):''};
   h+=`<tr class="${s.done?'done':''}"><td class="n"><button class="stype ${s.type}" data-a="setMenu" data-x="${xi}" data-s="${si}">${warm?STYPE.w[LANG==='en'?1:0]:s.type==='d'?'D':j+1}</button>${s.fail?'<div class="fl">F</div>':''}${s.pr?`<div class="fl" style="color:var(--good)">PR</div>`:''}</td>
    <td class="pr">${p?`${fmt(kgOut(+p.kg),1)}×${p.reps}${p.rir!==''&&p.rir!=null?' @'+p.rir:''}`:'–'}</td>
    <td><input inputmode="decimal" data-i="ws" data-x="${xi}" data-s="${si}" data-f="kg" value="${s.kg===''||s.kg==null?'':fmt(kgOut(+s.kg),2).replace(/\s/g,'')}" placeholder="${ph.kg}" aria-label="${wU()}"></td>
    <td><input inputmode="numeric" data-i="ws" data-x="${xi}" data-s="${si}" data-f="reps" value="${s.reps??''}" placeholder="${ph.reps}" aria-label="${T('Tekrar','Reps')}"></td>
    <td><input inputmode="numeric" data-i="ws" data-x="${xi}" data-s="${si}" data-f="rir" value="${s.rir??''}" placeholder="${ph.rir}" aria-label="RIR"></td>
    <td class="ck"><button class="ckb" data-a="setDone" data-x="${xi}" data-s="${si}" aria-label="${T('Tamamlandı','Done')}">${I('check')}</button></td></tr>`});
  h+=`</tbody></table><div class="row" style="margin-top:6px"><button class="btn sm ghost w" data-a="setAdd" data-x="${xi}">${I('plus')}${T('Set ekle','Add set')}</button><button class="btn sm ghost w" data-a="setAdd" data-x="${xi}" data-w="1">${I('plus')}${T('Isınma','Warm-up')}</button></div></div>`});
 h+=`<button class="btn w" data-a="woAddEx" style="margin-top:16px">${I('plus')}${T('Hareket ekle','Add exercise')}</button>
  ${fld(T('Antrenman notu','Workout note'),`<textarea class="inp" data-i="woNote" rows="2" placeholder="${T('İsteğe bağlı','Optional')}">${esc(w.note||'')}</textarea>`)}
  <button class="btn w dan" data-a="woDiscard" style="margin-top:4px">${w.editOf?T('Değişiklikleri at','Discard changes'):T('Antrenmanı iptal et','Discard workout')}</button></div>`;
 el.innerHTML=h;el.scrollTop=y}
function renderWBar(){const el=$('#wbar');const w=S.active.w;const on=!!w&&!WO.open;document.body.classList.toggle('wo-mini',on);if(!on){el.innerHTML='';el.hidden=true;return}el.hidden=false;
 el.innerHTML=`<button data-a="openWO">${I('play')}<span style="flex:1;text-align:left">${esc(w.name)}</span><span class="mono" data-clock="${w.start}">${w.editOf?'':clock((Date.now()-w.start)/1000)}</span><span class="xs">${woDone(w)}/${w.ex.reduce((a,x)=>a+x.sets.filter(s=>s.type!=='w').length,0)}</span></button>`}
INP.ws=el=>{const w=curW();if(!w)return;const s=w.ex[+el.dataset.x].sets[+el.dataset.s];const f=el.dataset.f;const v=el.value.trim();
 if(v===''){s[f]='';el.classList.remove('err')}else{const n=num(v);const bad=isNaN(n)||n<0||(f==='kg'&&n>1500)||(f==='reps'&&(n>500||!Number.isInteger(n)))||(f==='rir'&&n>10);el.classList.toggle('err',bad);if(bad)return;s[f]=f==='kg'?r1(kgIn(n)*100)/100:n}
 saveActive()};
INP.woNote=el=>{const w=curW();if(w){w.note=el.value;saveActive()}};
Object.assign(A,{
 woMin:()=>{WO.open=false;renderWO();renderWBar();renderView()},
 setDone:b=>{const w=curW();const x=w.ex[+b.dataset.x];const si=+b.dataset.s;const s=x.sets[si];
  if(!s.done){const warm=s.type==='w';let j=-1;if(!warm){j=x.sets.slice(0,si).filter(z=>z.type!=='w').length}const H=exHistory(x.exId,w.editOf?w.start:Infinity);const p=!warm&&H[0]?H[0].sets[j]:null;const t=warm?null:tgtOf(x,j);
   if(s.kg===''||s.kg==null){const prevSet=x.sets.slice(0,si).reverse().find(z=>z.kg!==''&&z.kg!=null&&z.type===s.type);s.kg=prevSet?prevSet.kg:p?+p.kg:0}
   if(s.reps===''||s.reps==null){if(p)s.reps=+p.reps;else if(t)s.reps=t.rmin;else{toast(T('Önce tekrar sayısını gir','Enter reps first'));return}}
   s.done=true;s.t=Date.now();if(S.core.settings.autoRest&&!w.editOf&&!warm)startRest(x.rest,x.name);else if(S.core.settings.autoRest&&warm&&!w.editOf)startRest(Math.min(60,x.rest),x.name)}
  else s.done=false;setActive(w);renderWO();renderWBar()},
 setAdd:b=>{const w=curW();const x=w.ex[+b.dataset.x];const warm=b.dataset.w==='1';const last=[...x.sets].reverse().find(s=>(s.type==='w')===warm);
  const ns={type:warm?'w':'n',kg:last?last.kg:'',reps:'',rir:'',fail:false,done:false};if(warm){const i=x.sets.findIndex(s=>s.type!=='w');x.sets.splice(i<0?x.sets.length:i,0,ns)}else x.sets.push(ns);setActive(w);renderWO()},
 setMenu:b=>{const xi=+b.dataset.x,si=+b.dataset.s;openSheet(()=>{const w=curW();if(!w||!w.ex[xi]||!w.ex[xi].sets[si])return sheetHead('');const s=w.ex[xi].sets[si];return`${sheetHead(T('Set','Set')+' · '+esc(w.ex[xi].name))}
  <div class="lbl">${T('Set tipi','Set type')}</div><div class="seg" style="margin-bottom:12px">${[['n',T('Normal','Normal')],['w',T('Isınma','Warm-up')],['d','Drop']].map(([k,l])=>`<button class="${s.type===k?'on':''}" data-a="setType" data-x="${xi}" data-s="${si}" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="li"><span class="t"><b>${T('Failure’a gidildi','Taken to failure')}</b><span>${T('Gerçek RIR’den ayrı kaydedilir','Stored separately from actual RIR')}</span></span>${sw(s.fail,'setFail',`data-x="${xi}" data-s="${si}"`)}</div>
  <button class="li" data-a="setCopy" data-x="${xi}" data-s="${si}">${I('copy')}<span class="t"><b>${T('Seti kopyala','Duplicate set')}</b></span></button>
  <button class="li" data-a="setDel" data-x="${xi}" data-s="${si}">${I('trash')}<span class="t"><b style="color:var(--bad)">${T('Seti sil','Delete set')}</b></span></button>`})},
 setType:b=>{const w=curW();w.ex[+b.dataset.x].sets[+b.dataset.s].type=b.dataset.v;setActive(w);renderSheet();renderWO()},
 setFail:b=>{const w=curW();const s=w.ex[+b.dataset.x].sets[+b.dataset.s];s.fail=!s.fail;if(s.fail&&(s.rir===''||s.rir==null))s.rir=0;setActive(w);renderSheet();renderWO()},
 setCopy:b=>{const w=curW();const x=w.ex[+b.dataset.x];const s=x.sets[+b.dataset.s];x.sets.splice(+b.dataset.s+1,0,{...clone(s),done:false,pr:null,t:null});setActive(w);closeSheet();renderWO()},
 setDel:b=>{const w=curW();const x=w.ex[+b.dataset.x];const si=+b.dataset.s;const s=x.sets.splice(si,1)[0];setActive(w);closeSheet();renderWO();toast(T('Set silindi','Set deleted'),()=>{x.sets.splice(si,0,s);setActive(w);renderWO()})},
 exMenu:b=>{const xi=+b.dataset.x;openSheet(()=>{const w=curW();const x=w&&w.ex[xi];if(!x)return sheetHead('');return`${sheetHead(esc(x.name))}
  ${fld(T('Dinlenme süresi','Rest time'),ninp('exRest',x.rest,T('sn','s')))}${fld(T('Not','Note'),tinp('exNote',x.note))}<button class="btn sm w" data-a="exSave" data-x="${xi}" style="margin-bottom:12px">${T('Kaydet','Save')}</button>
  ${x.alt&&x.alt.length?`<div class="lbl">${T('Alternatifler','Alternatives')}</div>${x.alt.map(id=>`<button class="li" data-a="exSwapTo" data-x="${xi}" data-v="${id}">${I('swap')}<span class="t"><b>${esc(exName(id))}</b></span></button>`).join('')}`:''}
  <button class="li" data-a="exSwap" data-x="${xi}">${I('swap')}<span class="t"><b>${T('Hareketi değiştir','Swap exercise')}</b><span>${T('Kütüphaneden seç','Choose from library')}</span></span></button>
  <button class="li" data-a="exMove" data-x="${xi}" data-v="-1">${I('up')}<span class="t"><b>${T('Yukarı taşı','Move up')}</b></span></button><button class="li" data-a="exMove" data-x="${xi}" data-v="1">${I('down')}<span class="t"><b>${T('Aşağı taşı','Move down')}</b></span></button>
  <button class="li" data-a="exHist" data-id="${x.exId}">${I('chart')}<span class="t"><b>${T('Geçmiş ve gelişim','History & progress')}</b></span></button>
  <button class="li" data-a="exDel" data-x="${xi}">${I('trash')}<span class="t"><b style="color:var(--bad)">${T('Hareketi kaldır','Remove exercise')}</b></span></button>`})},
 exSave:b=>formOK(()=>{const w=curW();const x=w.ex[+b.dataset.x];x.rest=readNum('exRest',{min:0,max:1800,int:true});x.note=val('exNote');setActive(w);closeSheet();renderWO()}),
 exSwapTo:b=>{swapEx(+b.dataset.x,b.dataset.v);closeSheet()},
 exSwap:b=>{const xi=+b.dataset.x;openExPicker(id=>{swapEx(xi,id);closeSheet()})},
 exMove:b=>{const w=curW();const i=+b.dataset.x,j=i+(+b.dataset.v);if(j<0||j>=w.ex.length)return;[w.ex[i],w.ex[j]]=[w.ex[j],w.ex[i]];setActive(w);closeSheet();renderWO()},
 exDel:b=>{const w=curW();const i=+b.dataset.x;const x=w.ex.splice(i,1)[0];setActive(w);closeSheet();renderWO();toast(T('Hareket kaldırıldı','Exercise removed'),()=>{w.ex.splice(i,0,x);setActive(w);renderWO()})},
 woAddEx:()=>openExPicker(id=>{const w=curW();w.ex.push(mkWEx(id,null));setActive(w);renderWO();setTimeout(()=>{const el=$('#wo');el.scrollTop=el.scrollHeight},50)}),
 woFinish:()=>{const w=curW();const done=woDone(w);const und=w.ex.reduce((a,x)=>a+x.sets.filter(s=>!s.done&&s.type!=='w').length,0);
  openSheet(()=>`${sheetHead(w.editOf?T('Değişiklikleri kaydet','Save changes'):T('Antrenmanı bitir','Finish workout'))}<div class="g3" style="margin-bottom:14px"><div><div class="lbl">${T('Süre','Duration')}</div><div class="mid tn">${w.editOf?'–':clock((Date.now()-w.start)/1000)}</div></div><div><div class="lbl">${T('Set','Sets')}</div><div class="mid tn">${done}</div></div><div><div class="lbl">${T('Yük','Load')}</div><div class="mid tn">${fmt(kgOut(w.ex.reduce((a,x)=>a+x.sets.filter(s=>s.done&&s.type!=='w').reduce((b,s)=>b+(+s.kg||0)*(+s.reps||0),0),0)))}</div></div></div>
  ${fld(T('Tarih','Date'),`<input type="date" class="inp" id="wfD" value="${w.date}" max="${today()}">`)}
  ${und?`<p class="sm" style="color:var(--warn)">${T(`${und} set tamamlanmadı. Tamamlanmayan setler kaydedilmez.`,`${und} sets not completed. Unfinished sets are not saved.`)}</p>`:''}
  ${!done?`<p class="sm" style="color:var(--warn)">${T('Hiç set tamamlanmadı.','No sets completed.')}</p>`:''}
  <div class="sfoot"><button class="btn" data-a="closeSheet">${T('Devam et','Keep going')}</button><button class="btn pri w" data-a="woSave" ${done?'':'disabled'}>${T('Kaydet','Save')}</button></div>`)},
 woSave:()=>{const w=clone(curW());const d=val('wfD');if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=today())w.date=d;
  for(const x of w.ex){x.sets=x.sets.filter(s=>s.done);delete x.g}w.ex=w.ex.filter(x=>x.sets.length);if(!w.editOf){w.end=Date.now();w.dur=w.end-w.start}
  const id=w.editOf||w.id;w.id=id;delete w.editOf;markPRs(w);putWorkout(w);snapTargets(w.date);
  if(!S.active.w.editOf&&S.core.cycle.next)core('cycle',{...S.core.cycle,next:null});
  stopRest();setActive(null);WO.open=false;closeSheet(true);renderWO();renderWBar();UI.tab='wo';UI.woTab='plan';renderAll();
  const prs=w.ex.reduce((a,x)=>a+x.sets.filter(s=>s.pr).length,0);openWDetail(id);toast(prs?T(`Antrenman kaydedildi · ${prs} yeni rekor!`,`Workout saved · ${prs} new PRs!`):T('Antrenman kaydedildi','Workout saved'))},
 woDiscard:()=>{const w=curW();confirmSheet(w.editOf?T('Değişiklikleri at','Discard changes'):T('Antrenmanı iptal et','Discard workout'),w.editOf?T('Kayıtlı antrenman değişmeden kalır.','The saved workout stays unchanged.'):T('Bu antrenmandaki tüm setler silinecek.','All sets in this workout will be deleted.'),T('At','Discard'),()=>{stopRest();setActive(null);WO.open=false;renderWO();renderWBar()})}});
function swapEx(xi,id){const w=curW();const x=w.ex[xi];const info=exInfo(id);if(!info)return;const n=mkWEx(id,null);n.tg=x.tg;n.rest=x.rest;n.sets=x.sets.map(s=>s.done?s:{...s,kg:''});n.alt=x.alt;n.pxId=x.pxId;n.swappedFrom=x.exId;
 const fake={exId:id,sets:x.tg,inc:null};n.g=progression(fake);w.ex[xi]=n;setActive(w);renderWO()}

/* ---------- rest timer ---------- */
let REST=null,restT=0;
function startRest(sec,name){if(!sec)return;REST={end:Date.now()+sec*1000,total:sec,name};const w=curW();if(w){w.restEnd=REST.end;w.restTotal=sec;w.restName=name}renderRest();clearInterval(restT);restT=setInterval(tickRest,250)}
function stopRest(){REST=null;clearInterval(restT);const w=S.active.w;if(w){delete w.restEnd}renderRest()}
function tickRest(){if(!REST){clearInterval(restT);return}const left=(REST.end-Date.now())/1000;if(left<=0){beep();stopRest();if(S.active.w)setActive(S.active.w);return}
 const t=$('#restTm');if(t)t.textContent=clock(left);const b=$('#restBar');if(b)b.style.width=(100*left/REST.total)+'%'}
function renderRest(){const el=$('#rest');if(!REST||!S.active.w){el.hidden=true;el.innerHTML='';return}el.hidden=false;const left=Math.max(0,(REST.end-Date.now())/1000);
 el.innerHTML=`<div class="in"><div class="row"><div style="flex:1"><div class="xs" style="opacity:.7">${T('Dinlenme','Rest')} · ${esc(REST.name||'')}</div><div class="tm" id="restTm">${clock(left)}</div></div><button class="btn sm" data-a="restAdj" data-v="-15">−15</button><button class="btn sm" data-a="restAdj" data-v="15">+15</button><button class="btn sm" data-a="restSkip">${T('Geç','Skip')}</button></div><div class="bar"><i id="restBar" style="width:${100*left/REST.total}%;background:var(--acc)"></i></div></div>`}
A.restAdj=b=>{if(!REST)return;REST.end+=(+b.dataset.v)*1000;REST.total=Math.max(REST.total,(REST.end-Date.now())/1000);if(S.active.w)S.active.w.restEnd=REST.end;tickRest()};
A.restSkip=()=>stopRest();
let AC=null;function beep(){if(navigator.vibrate)try{navigator.vibrate([180,80,180])}catch(e){}if(!S.core.settings.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();[0,.22].forEach(d=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,AC.currentTime+d);g.gain.exponentialRampToValueAtTime(.25,AC.currentTime+d+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d+.18);o.connect(g).connect(AC.destination);o.start(AC.currentTime+d);o.stop(AC.currentTime+d+.2)})}catch(e){}}
function resumeRest(){const w=S.active.w;if(w&&w.restEnd&&w.restEnd>Date.now()){REST={end:w.restEnd,total:w.restTotal||90,name:w.restName};clearInterval(restT);restT=setInterval(tickRest,250)}}

/* ---------- exercise picker & custom exercise ---------- */
let EXP=null;
function openExPicker(cb){EXP={cb};UI.exQ='';openSheet(()=>`${sheetHead(T('Hareket seç','Choose exercise'))}<div class="unit" style="margin-bottom:10px"><input class="inp" id="exQ" data-i="exQ" placeholder="${T('Ara…','Search…')}" value="${esc(UI.exQ)}"><span>${I('search')}</span></div>
 <div class="chips" style="margin-bottom:6px"><button class="chip ${!UI.exFilter?'on':''}" data-a="exFil" data-v="">${T('Tümü','All')}</button>${MUS.map(m=>`<button class="chip ${UI.exFilter===m?'on':''}" data-a="exFil" data-v="${m}">${mn(m)}</button>`).join('')}</div>
 <div id="exList">${exList()}</div><div class="sfoot"><button class="btn w" data-a="newEx">${I('plus')}${T('Yeni hareket oluştur','Create exercise')}</button></div>`)}
function exList(){const q=fold(UI.exQ||'');const L=allEx().filter(e=>e&&(!UI.exFilter||(e.p||[]).includes(UI.exFilter)||(e.s||[]).includes(UI.exFilter))&&(!q||fold(e.name).includes(q))).sort((a,b)=>{const f=UI.exFilter;return f?((b.p||[]).includes(f)-(a.p||[]).includes(f))||a.name.localeCompare(b.name):a.name.localeCompare(b.name)});
 if(!L.length)return`<div class="sm mute" style="padding:12px 0">${T('Sonuç yok','No results')}</div>`;
 return L.map(e=>`<button class="ent" data-a="exPick" data-id="${esc(e.id)}"><span class="t"><b>${esc(e.name)}</b><span>${(e.p||[]).map(mn).join(', ')}${(e.s||[]).length?' · '+(e.s||[]).map(mn).join(', '):''} · ${T(EQN[e.eq]?.[0]||'',EQN[e.eq]?.[1]||'')} · ${e.type==='c'?T('bileşik','compound'):T('izolasyon','isolation')}</span></span>${I('plus')}</button>`).join('')}
INP.exQ=el=>{UI.exQ=el.value;const L=$('#exList');if(L)L.innerHTML=exList()};
A.exFil=b=>{UI.exFilter=b.dataset.v;UI.exQ=val('exQ');renderSheet()};
A.exPick=b=>{const cb=EXP&&EXP.cb;closeSheet();if(cb)cb(b.dataset.id);if(sheetStack.length)renderSheet()};
let CE=null;
A.newEx=()=>{CE={name:UI.exQ||'',type:'i',eq:'mc',p:UI.exFilter?[UI.exFilter]:[],s:[]};openSheet(ceSheet)};
function ceSheet(){return`${sheetHead(T('Yeni hareket','New exercise'))}${fld(T('Ad','Name'),tinp('ceN',CE.name))}
 ${fld(T('Tür','Type'),`<div class="seg"><button class="${CE.type==='c'?'on':''}" data-a="ceSet" data-k="type" data-v="c">${T('Bileşik','Compound')}</button><button class="${CE.type==='i'?'on':''}" data-a="ceSet" data-k="type" data-v="i">${T('İzolasyon','Isolation')}</button></div>`)}
 ${fld(T('Ekipman','Equipment'),`<div class="chips">${Object.keys(EQN).map(k=>`<button class="chip ${CE.eq===k?'on':''}" data-a="ceSet" data-k="eq" data-v="${k}">${T(EQN[k][0],EQN[k][1])}</button>`).join('')}</div>`)}
 ${fld(T('Ana kaslar (doğrudan set)','Primary muscles (direct sets)'),`<div class="chips">${MUS.map(m=>`<button class="chip ${CE.p.includes(m)?'on':''}" data-a="ceMus" data-k="p" data-v="${m}">${mn(m)}</button>`).join('')}</div>`)}
 ${fld(T('Yardımcı kaslar (dolaylı set)','Secondary muscles (indirect sets)'),`<div class="chips">${MUS.map(m=>`<button class="chip ${CE.s.includes(m)?'on':''}" data-a="ceMus" data-k="s" data-v="${m}">${mn(m)}</button>`).join('')}</div>`)}
 <div class="sfoot"><button class="btn pri w" data-a="ceSave">${T('Kaydet','Save')}</button></div>`}
Object.assign(A,{ceSet:b=>{CE.name=val('ceN');CE[b.dataset.k]=b.dataset.v;renderSheet()},ceMus:b=>{CE.name=val('ceN');const L=CE[b.dataset.k];const m=b.dataset.v;const i=L.indexOf(m);if(i>=0)L.splice(i,1);else{L.push(m);const o=CE[b.dataset.k==='p'?'s':'p'];const j=o.indexOf(m);if(j>=0)o.splice(j,1)}renderSheet()},
 ceSave:()=>{const name=val('ceN');if(!name){$('#ceN').classList.add('err');return}if(!CE.p.length){toast(T('En az bir ana kas seç','Pick at least one primary muscle'));return}
  const e={id:'x_'+uid(),name,type:CE.type,eq:CE.eq,p:[...CE.p],s:[...CE.s],custom:true};setF('lib','ex',[...(S.lib.ex||[]),e]);closeSheet();UI.exQ='';const cb=EXP&&EXP.cb;if(cb){closeSheet();cb(e.id);if(sheetStack.length)renderSheet()}toast(T('Hareket oluşturuldu','Exercise created'))}});

/* ---------- programs ---------- */
function progsView(){const L=S.programs.list;const act=activeProgram();let h=`<button class="btn pri w" data-a="newProg" style="margin-bottom:12px">${I('plus')}${T('Yeni program','New program')}</button>`;
 if(!L.length)return h+`<div class="card">${empty('dumb',T('Program yok','No programs'),T('Full Body, Upper/Lower, PPL veya tamamen özel bir program oluştur.','Create Full Body, Upper/Lower, PPL or a custom program.'))}</div>`;
 return h+L.map(p=>`<div class="card"><div class="ch"><h3>${esc(p.name)} ${act&&act.id===p.id?`<span class="badge acc">${T('aktif','active')}</span>`:''}</h3><button class="lnk" data-a="editProg" data-id="${p.id}">${T('Düzenle','Edit')} ›</button></div>
  <div class="sm mute">${T(SYS[p.system]?.[0]||'',SYS[p.system]?.[1]||'')} · ${p.days.length} ${T('gün','days')} · ${p.days.map(d=>esc(d.name)+' ('+progTotals(d)+' set)').join(', ')}</div>${cycleHTML(p)}
  ${act&&act.id===p.id?'':`<button class="btn sm" data-a="setProg" data-id="${p.id}" style="margin-top:10px">${T('Aktif program yap','Make active')}</button>`}</div>`).join('')}
let PD=null;
Object.assign(A,{
 setProg:b=>{core('cycle',{...S.core.cycle,prog:b.dataset.id,next:null});renderView();toast(T('Aktif program değişti','Active program changed'))},
 newProg:()=>openSheet(()=>`${sheetHead(T('Yeni program','New program'))}${[['fullbody',T('Full Body (A/B)','Full Body (A/B)'),['Full Body A','Full Body B']],['ul','Upper/Lower',['Upper A','Lower A','Upper B','Lower B']],['ppl','Push/Pull/Legs',['Push','Pull','Legs']],['custom',T('Özel','Custom'),[T('Gün 1','Day 1')]]].map(([k,l,ds])=>`<button class="li" data-a="mkProg" data-v="${k}" data-d="${esc(JSON.stringify(ds))}"><span class="t"><b>${l}</b><span>${ds.join(' · ')}</span></span>${I('right')}</button>`).join('')}
  <button class="li" data-a="mkProg" data-v="start">${I('star')}<span class="t"><b>${T('Başlangıç programının kopyası','Copy of the starter program')}</b><span>Full Body A (29 set) / B (26 set)</span></span></button>`),
 mkProg:b=>{let p;if(b.dataset.v==='start'){p=startProgram();p.id='p_'+uid();p.name+=' '+T('(kopya)','(copy)')}else{const ds=JSON.parse(b.dataset.d);p={id:'p_'+uid(),name:T(SYS[b.dataset.v][0],SYS[b.dataset.v][1]),system:b.dataset.v,days:ds.map((n,i)=>({id:'d'+uid()+i,name:n,ex:[]})),order:[],note:''};p.order=p.days.map(d=>d.id)}
  PD=p;PD._new=true;closeSheet();openSheet(progSheet)},
 editProg:b=>{PD=clone(S.programs.list.find(p=>p.id===b.dataset.id));if(PD)openSheet(progSheet)}});
function progSheet(){return`${sheetHead(PD._new?T('Yeni program','New program'):T('Programı düzenle','Edit program'))}${fld(T('Program adı','Program name'),tinp('pdN',PD.name))}
 ${fld(T('Sistem','System'),`<div class="chips">${Object.keys(SYS).map(k=>`<button class="chip ${PD.system===k?'on':''}" data-a="pdSys" data-v="${k}">${T(SYS[k][0],SYS[k][1])}</button>`).join('')}</div>`)}
 <div class="lbl">${T('Günler (döngü sırası)','Days (cycle order)')}</div>${PD.days.map((d,i)=>`<div class="ent"><button class="t" data-a="pdDay" data-v="${i}" style="text-align:left"><b>${esc(d.name)}</b><span>${d.ex.length} ${T('hareket','exercises')} · ${progTotals(d)} ${T('set','sets')}</span></button><button class="ibtn" data-a="pdDayMv" data-v="${i}" data-d="-1">${I('up')}</button><button class="ibtn" data-a="pdDayMv" data-v="${i}" data-d="1">${I('down')}</button></div>`).join('')}
 <button class="btn sm ghost" data-a="pdDayAdd" style="margin:8px 0 12px">${I('plus')}${T('Gün ekle','Add day')}</button>
 <p class="xs mute">${T('Döngü: her gün arasında bir dinlenme günü varsayılır (A → dinlen → B → dinlen). Sıradaki gün son tamamlanan antrenmana göre belirlenir.','Cycle: a rest day is assumed between sessions (A → rest → B → rest). The next day follows the last completed session.')}</p>
 <div class="sfoot">${PD._new?'':`<button class="btn dan" data-a="pdDel">${I('trash')}</button><button class="btn" data-a="pdDup">${I('copy')}</button>`}<button class="btn pri w" data-a="pdSave">${T('Programı kaydet','Save program')}</button></div>`}
function pdKeep(){const n=val('pdN');if(n)PD.name=n}
let DI=0;
Object.assign(A,{
 pdSys:b=>{pdKeep();PD.system=b.dataset.v;renderSheet()},
 pdDay:b=>{pdKeep();DI=+b.dataset.v;openSheet(daySheet)},
 pdDayMv:b=>{pdKeep();const i=+b.dataset.v,j=i+(+b.dataset.d);if(j<0||j>=PD.days.length)return;[PD.days[i],PD.days[j]]=[PD.days[j],PD.days[i]];PD.order=PD.days.map(d=>d.id);renderSheet()},
 pdDayAdd:()=>{pdKeep();PD.days.push({id:'d'+uid(),name:T('Gün ','Day ')+(PD.days.length+1),ex:[]});PD.order=PD.days.map(d=>d.id);renderSheet()},
 pdSave:()=>{pdKeep();if(!PD.name){toast(T('Programa bir ad ver','Name the program'));return}if(!PD.days.length){toast(T('En az bir gün ekle','Add at least one day'));return}
  const isNew=PD._new;const p=clone(PD);delete p._new;p.order=p.days.map(d=>d.id);const L=S.programs.list.filter(x=>x.id!==p.id);const i=S.programs.list.findIndex(x=>x.id===p.id);if(i>=0)L.splice(i,0,p);else L.push(p);
  confirmSheet(T('Programı kaydet','Save program'),T('Değişiklikler gelecekteki antrenmanlara uygulanır; geçmiş antrenman kayıtların değişmez.','Changes apply to future sessions; your past workout records stay unchanged.'),T('Kaydet','Save'),()=>{setF('programs','list',L);if(isNew&&L.length===1)core('cycle',{...S.core.cycle,prog:p.id});closeSheet(true);toast(T('Program kaydedildi','Program saved'))},false)},
 pdDup:()=>{pdKeep();const p=clone(PD);p.id='p_'+uid();p.name+=' '+T('(kopya)','(copy)');p.days.forEach(d=>{const o=d.id;d.id='d'+uid();d.ex.forEach(x=>x.id=uid())});p.order=p.days.map(d=>d.id);setF('programs','list',[...S.programs.list,p]);closeSheet();toast(T('Program kopyalandı','Program duplicated'))},
 pdDel:()=>{const id=PD.id;confirmSheet(T('Programı sil','Delete program'),T('Geçmiş antrenmanlar silinmez.','Past workouts are not deleted.'),T('Sil','Delete'),()=>{setF('programs','list',S.programs.list.filter(p=>p.id!==id));if(S.core.cycle.prog===id)core('cycle',{...S.core.cycle,prog:(S.programs.list[0]||{}).id||null,next:null});closeSheet(true)})}});
function daySheet(){const d=PD.days[DI];if(!d)return sheetHead('');return`${sheetHead(esc(d.name))}${fld(T('Gün adı','Day name'),tinp('dyN',d.name,'','data-i="dyN"'))}
 <div class="lbl">${T('Hareketler','Exercises')} · ${progTotals(d)} ${T('çalışma seti','working sets')}</div>
 ${d.ex.map((px,i)=>`<div class="ent"><button class="t" data-a="pxEdit" data-v="${i}" style="text-align:left"><b>${esc(exName(px.exId))}</b><span>${pxSummary(px)}${px.warm?' · '+px.warm+' '+T('ısınma','warm-up'):''}</span></button><button class="ibtn" data-a="pxMv" data-v="${i}" data-d="-1">${I('up')}</button><button class="ibtn" data-a="pxMv" data-v="${i}" data-d="1">${I('down')}</button></div>`).join('')||`<div class="sm mute" style="padding:8px 0">${T('Henüz hareket yok','No exercises yet')}</div>`}
 <button class="btn sm ghost" data-a="pxAdd" style="margin:8px 0">${I('plus')}${T('Hareket ekle','Add exercise')}</button>
 <div class="sfoot">${PD.days.length>1?`<button class="btn dan" data-a="dyDel">${I('trash')}</button>`:''}<button class="btn pri w" data-a="closeSheet">${T('Tamam','Done')}</button></div>`}
INP.dyN=el=>{const d=PD.days[DI];if(d&&el.value.trim())d.name=el.value.trim()};
let XI=0;
Object.assign(A,{
 pxMv:b=>{const L=PD.days[DI].ex;const i=+b.dataset.v,j=i+(+b.dataset.d);if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];renderSheet()},
 pxAdd:()=>openExPicker(id=>{const info=exInfo(id);PD.days[DI].ex.push({id:uid(),exId:id,sets:mkSets(3,info.type==='c'?8:10,info.type==='c'?12:15,info.type),rest:null,warm:info.type==='c'?1:0,alt:[],note:'',inc:null})}),
 pxEdit:b=>{XI=+b.dataset.v;openSheet(pxSheet)},
 dyDel:()=>{const d=PD.days[DI];confirmSheet(T('Günü sil','Delete day'),esc(d.name),T('Sil','Delete'),()=>{PD.days.splice(DI,1);PD.order=PD.days.map(x=>x.id);closeSheet()})}});
function pxSheet(){const px=PD.days[DI].ex[XI];if(!px)return sheetHead('');const info=exInfo(px.exId)||{type:'i'};return`${sheetHead(esc(exName(px.exId)))}
 <div class="xs mute" style="margin:0 0 12px">${info.type==='c'?T('Bileşik hareket','Compound'):T('İzolasyon','Isolation')} · ${T('varsayılan dinlenme','default rest')} ${clock(restFor(null,info))} · ${T('artış','increment')} ${fmt(kgOut(incFor(null,info)),1)} ${wU()}</div>
 <div class="lbl">${T('Setler: tekrar aralığı · hedef RIR · failure','Sets: rep range · target RIR · failure')}</div>
 <table class="st"><thead><tr><th>#</th><th>${T('Min','Min')}</th><th>${T('Max','Max')}</th><th>RIR</th><th>RIR</th><th>F</th><th></th></tr></thead><tbody>
 ${px.sets.map((s,i)=>`<tr><td class="n">${i+1}</td><td><input inputmode="numeric" data-i="pxS" data-s="${i}" data-f="rmin" value="${s.rmin}"></td><td><input inputmode="numeric" data-i="pxS" data-s="${i}" data-f="rmax" value="${s.rmax}"></td><td><input inputmode="numeric" data-i="pxS" data-s="${i}" data-f="r0" value="${s.rir[0]}"></td><td><input inputmode="numeric" data-i="pxS" data-s="${i}" data-f="r1" value="${s.rir[1]}"></td>
  <td><button class="stype ${s.fail==='yes'?'f':s.fail==='opt'?'w':''}" data-a="pxFail" data-s="${i}" title="${T('Failure: hayır / opsiyonel / evet','Failure: no / optional / yes')}">${s.fail==='yes'?'F':s.fail==='opt'?'F?':'–'}</button></td><td><button class="ibtn" data-a="pxSDel" data-s="${i}">${I('x')}</button></td></tr>`).join('')}</tbody></table>
 <div class="row" style="margin:6px 0 14px"><button class="btn sm ghost w" data-a="pxSAdd">${I('plus')}${T('Set ekle','Add set')}</button></div>
 <div class="g2">${fld(T('Isınma setleri','Warm-up sets'),ninp('pxW',px.warm||0,''))}${fld(T('Dinlenme (boş=varsayılan)','Rest (blank=default)'),ninp('pxR',px.rest,T('sn','s')))}${fld(T('Ağırlık artışı (boş=varsayılan)','Load increment (blank=default)'),ninp('pxI',px.inc==null?null:kgOut(px.inc),wU()))}</div>
 ${fld(T('Not / teknik ipucu','Note / cue'),tinp('pxNt',px.note))}
 <div class="lbl">${T('Alternatif hareketler','Alternatives')}</div><div class="chips" style="margin-bottom:12px">${(px.alt||[]).map((id,i)=>`<button class="chip on" data-a="pxAltDel" data-v="${i}">${esc(exName(id))} ✕</button>`).join('')}<button class="chip" data-a="pxAltAdd">${I('plus')}${T('Ekle','Add')}</button></div>
 <button class="li" data-a="pxSwap">${I('swap')}<span class="t"><b>${T('Hareketi değiştir','Replace exercise')}</b></span></button>
 <div class="sfoot"><button class="btn dan" data-a="pxDel">${I('trash')}</button><button class="btn pri w" data-a="pxSave">${T('Tamam','Done')}</button></div>`}
INP.pxS=el=>{const px=PD.days[DI].ex[XI];const s=px.sets[+el.dataset.s];const n=num(el.value);const f=el.dataset.f;const bad=isNaN(n)||n<0||!Number.isInteger(n)||n>(f[0]==='r'&&f.length===2?10:100);el.classList.toggle('err',bad);if(bad)return;if(f==='r0')s.rir=[n,s.rir[1]];else if(f==='r1')s.rir=[s.rir[0],n];else s[f]=n};
function pxKeep(){const px=PD.days[DI].ex[XI];const w=num(val('pxW'));if(!isNaN(w)&&w>=0&&w<=6)px.warm=Math.round(w);const r=num(val('pxR'));px.rest=!isNaN(r)&&r>0?Math.round(r):null;const i=num(val('pxI'));px.inc=!isNaN(i)&&i>0?kgIn(i):null;px.note=val('pxNt')}
Object.assign(A,{
 pxFail:b=>{pxKeep();const s=PD.days[DI].ex[XI].sets[+b.dataset.s];s.fail=s.fail==='no'?'opt':s.fail==='opt'?'yes':'no';renderSheet()},
 pxSAdd:()=>{pxKeep();const L=PD.days[DI].ex[XI].sets;L.push(clone(L[L.length-1]||{rmin:8,rmax:12,rir:[1,2],fail:'no'}));renderSheet()},
 pxSDel:b=>{pxKeep();const L=PD.days[DI].ex[XI].sets;if(L.length<=1){toast(T('En az bir set olmalı','At least one set'));return}L.splice(+b.dataset.s,1);renderSheet()},
 pxAltAdd:()=>{pxKeep();openExPicker(id=>{const px=PD.days[DI].ex[XI];if(id!==px.exId&&!px.alt.includes(id))px.alt.push(id)})},
 pxAltDel:b=>{pxKeep();PD.days[DI].ex[XI].alt.splice(+b.dataset.v,1);renderSheet()},
 pxSwap:()=>{pxKeep();openExPicker(id=>{const px=PD.days[DI].ex[XI];if(!px.alt.includes(px.exId))px.alt.push(px.exId);px.exId=id;px.alt=px.alt.filter(a=>a!==id)})},
 pxSave:()=>{const px=PD.days[DI].ex[XI];if(px.sets.some(s=>s.rmin>s.rmax||s.rir[0]>s.rir[1])){toast(T('Min değer max değerden büyük olamaz','Min cannot exceed max'));return}pxKeep();closeSheet()},
 pxDel:()=>{PD.days[DI].ex.splice(XI,1);closeSheet()}});

/* ---------- muscles ---------- */
function musView(){const ms=muscleStats();const any=ms.some(x=>x.s7||x.avg14);const vals={};for(const x of ms)vals[x.m]=x.target?x.s7/x.target:(x.s7?1:0);
 let h=`<div class="card"><div class="ch"><h3>${T('Son 7 gün · doğrudan setler','Last 7 days · direct sets')}</h3></div>${bodyMap(vals,UI.musSel)}
  <div class="legend" style="justify-content:center;margin-top:6px"><span><i style="background:var(--s3)"></i>0</span><span><i style="background:color-mix(in srgb,var(--acc) 50%,var(--s3))"></i>${T('hedefin yarısı','half target')}</span><span><i style="background:var(--acc)"></i>${T('hedef','target')}+</span></div>
  ${any?'':`<p class="sm mute" style="text-align:center">${T('Antrenman kaydettikçe harita dolacak.','The map fills in as you log workouts.')}</p>`}</div>
 <div class="card"><div class="ch"><h3>${T('Kas grubu hacmi','Volume by muscle')}</h3><span class="xs mute">${T('set · 7g / hedef','sets · 7d / target')}</span></div>
 ${ms.map(x=>`<button class="mus" data-a="musDetail" data-m="${x.m}"><b class="sm">${mn(x.m)}</b><div class="bar"><i style="width:${x.target?Math.min(100,x.s7/x.target*100):x.s7?100:0}%;background:${x.target&&x.s7>=x.target?'var(--good)':'var(--acc)'}"></i></div><span class="sm tn"><b>${x.s7}</b><span class="mute"> / ${x.target||'–'}</span></span>
  <span class="xs mute" style="grid-column:1/-1">${T('14g ort.','14d avg')} ${fmt(x.avg14,1)}/${T('hf','wk')} · ${T('bu hafta','this week')} ${x.week} · ${T('dolaylı','indirect')} ${fmt(x.i7,1)} · ${T('sıklık','freq')} ${x.freq}× ${x.rir!=null?'· RIR '+fmt(x.rir,1):''}${x.failPct!=null?' · F %'+x.failPct:''}</span></button>`).join('')}
 <p class="xs faint" style="margin-bottom:0">${T(`Isınma setleri sayılmaz. Doğrudan set: hareketin ana kası. Dolaylı set: yardımcı kaslar × ${fmt(S.core.settings.indirect,2)} (Profil’den değiştirilebilir). Set sayısı ile hacim yükü (kg × tekrar) ayrı tutulur.`,`Warm-up sets are excluded. Direct set: the exercise's primary muscle. Indirect: secondary muscles × ${fmt(S.core.settings.indirect,2)} (change in Profile). Set count and volume load (kg × reps) are kept separate.`)}</p></div>`;
 return h}
A.musDetail=b=>{const m=b.dataset.m||b.closest('[data-m]').dataset.m;UI.musSel=m;const x=muscleStats().find(z=>z.m===m);if(!x)return;
 openSheet(()=>{const ws=[];for(let i=4;i>=0;i--)ws.push({l:i?`-${i}${T('h','w')}`:T('bu','now'),v:x.trend[4-i],c:'var(--acc)',op:i?0.55:1});
  return`${sheetHead(mn(m))}<div class="g3"><div><div class="lbl">${T('7 gün','7 days')}</div><div class="big tn">${x.s7}</div><div class="xs mute">${T('doğrudan set','direct sets')}</div></div><div><div class="lbl">${T('14g ort./hafta','14d avg/wk')}</div><div class="big tn">${fmt(x.avg14,1)}</div></div><div><div class="lbl">${T('Bu takvim haftası','This calendar week')}</div><div class="big tn">${x.week}</div></div></div>
  <div class="g3" style="margin-top:12px"><div><div class="lbl">${T('Dolaylı','Indirect')}</div><div class="mid tn">${fmt(x.i7,1)}</div></div><div><div class="lbl">${T('Sıklık (7g)','Frequency (7d)')}</div><div class="mid tn">${x.freq}×</div></div><div><div class="lbl">${T('Ort. RIR · F%','Avg RIR · F%')}</div><div class="mid tn">${x.rir!=null?fmt(x.rir,1):'–'} · ${x.failPct!=null?x.failPct+'%':'–'}</div></div></div>
  <div class="lbl" style="margin-top:14px">${T('Son 5 hafta (7 günlük dilimler, doğrudan set)','Last 5 weeks (7-day windows, direct sets)')}</div>${chart({kind:'bar',data:ws,target:x.target},150)}
  <div class="xs mute">${T('Hacim yükü (7g, ayrı metrik)','Volume load (7d, separate metric)')}: ${fmt(kgOut(x.load7))} ${wU()}</div>
  ${fld(T('Haftalık hedef set','Weekly target sets'),`<div class="row">${ninp('musT',x.target,T('set','sets'))}<button class="btn" data-a="musTSave" data-m="${m}">${T('Kaydet','Save')}</button></div>`)}`})};
A.musTSave=b=>formOK(()=>{const v=readNum('musT',{max:60,int:true});core('musT',{...S.core.musT,[b.dataset.m]:v});closeSheet();toast(T('Hedef kaydedildi','Target saved'))});

/* ---------- history ---------- */
function histView(){const L=workoutsSorted();if(!L.length)return`<div class="card">${empty('dumb',T('Henüz antrenman yok','No workouts yet'),T('Tamamladığın antrenmanlar burada görünür.','Completed workouts show up here.'))}</div>`;
 const exs=[...new Set(L.flatMap(w=>w.ex.map(x=>x.exId)))];
 let h=`<div class="card"><div class="ch"><h3>${T('Hareket gelişimi','Exercise progress')}</h3></div><div class="chips">${exs.slice(0,30).map(id=>`<button class="chip" data-a="exHist" data-id="${esc(id)}">${esc(exName(id))}</button>`).join('')}</div></div>`;
 let m='';for(const w of L){const mo=w.date.slice(0,7);if(mo!==m){if(m)h+='</div>';m=mo;h+=`<div class="lbl" style="margin:14px 0 6px">${pd(w.date).toLocaleDateString(loc(),{month:'long',year:'numeric'})}</div><div class="card">`}h+=wRow(w)}
 return h+'</div>'}
A.openW=b=>openWDetail(b.dataset.id);
function openWDetail(id){openSheet(()=>{const w=S.workouts[id];if(!w||w.deleted)return sheetHead(T('Silindi','Deleted'));
 return`${sheetHead(esc(w.name))}<div class="sm mute" style="margin:0 0 12px">${fDate(w.date)} · ${wSummary(w)}</div>${w.note?`<p class="sm">${esc(w.note)}</p>`:''}
 ${w.ex.map(x=>`<div style="padding:10px 0;border-bottom:1px solid var(--line)"><button class="row sp" data-a="exHist" data-id="${esc(x.exId)}" style="width:100%;text-align:left"><b>${esc(x.name)}</b><span class="xs mute">e1RM ${fmt(kgOut(bestE1(x.sets.filter(isWork))),1)}</span></button>
  ${x.sets.map((s,i)=>`<div class="row sm" style="gap:8px;margin-top:4px"><span class="stype ${s.type}" style="margin:0">${s.type==='w'?'I':s.type==='d'?'D':i+1-x.sets.slice(0,i).filter(z=>z.type==='w').length}</span><span class="tn">${fmt(kgOut(+s.kg),1)} ${wU()} × ${s.reps}${s.rir!==''&&s.rir!=null?` @ RIR ${s.rir}`:''}${s.fail?' · <b style="color:var(--bad)">F</b>':''}</span>${s.pr?`<span class="badge acc">PR ${s.pr==='kg'?T('ağırlık','load'):'e1RM'}</span>`:''}</div>`).join('')}</div>`).join('')}
 <div class="sfoot"><button class="btn dan" data-a="wDel" data-id="${id}">${I('trash')}</button><button class="btn w" data-a="wEdit" data-id="${id}">${I('edit')}${T('Düzenle','Edit')}</button></div>`})}
Object.assign(A,{
 wDel:b=>{const id=b.dataset.id;const w=clone(S.workouts[id]);confirmSheet(T('Antrenmanı sil','Delete workout'),T('Bu antrenman ve setleri silinir. Kas hacmi ve gelişim grafikleri buna göre güncellenir.','This workout and its sets are deleted. Volume and progress charts update accordingly.'),T('Sil','Delete'),()=>{delWorkout(id);closeSheet(true);toast(T('Antrenman silindi','Workout deleted'),()=>{putWorkout(w);renderAll(true)})})},
 wEdit:b=>{if(S.active.w){toast(T('Önce devam eden antrenmanı bitir','Finish the workout in progress first'));return}const w=clone(S.workouts[b.dataset.id]);w.editOf=w.id;w.ex.forEach(x=>{x.sets.forEach(s=>s.done=true);x.g=null;x.tg=x.tg||x.sets.filter(s=>s.type!=='w').map(()=>({rmin:8,rmax:12,rir:[1,2],fail:'no'}))});setActive(w);openWO()},
 exHist:b=>{const id=b.dataset.id;openSheet(()=>exHistSheet(id))}});
function exHistSheet(id){const H=exHistory(id);const nm=exName(id);if(!H.length)return`${sheetHead(esc(nm))}${empty('chart',T('Kayıt yok','No records'),T('Bu hareketle henüz set tamamlanmadı.','No completed sets for this exercise yet.'))}`;
 const pr=prsOf(id);const pts=H.slice().reverse().map(h=>({k:h.w.date,v:kgOut(bestE1(h.sets))}));const top=H.slice().reverse().map(h=>({k:h.w.date,v:kgOut(Math.max(...h.sets.map(s=>+s.kg||0)))}));const from=pts[0].k,to=today();
 return`${sheetHead(esc(nm))}<div class="g3"><div><div class="lbl">${T('En ağır','Heaviest')}</div><div class="mid tn">${fmt(kgOut(pr.maxKg),1)}</div><div class="xs mute">${wU()}</div></div><div><div class="lbl">${T('En iyi e1RM','Best e1RM')}</div><div class="mid tn">${fmt(kgOut(pr.e1),1)}</div><div class="xs mute">Epley</div></div><div><div class="lbl">${T('Seans','Sessions')}</div><div class="mid tn">${H.length}</div></div></div>
 <div class="legend" style="margin-top:12px"><span><i style="background:var(--acc)"></i>e1RM</span><span><i style="background:var(--mute)"></i>${T('En ağır set','Top set')}</span></div>
 ${chart({from,to,dec:1,series:[{pts:top,color:'var(--mute)',dots:true,line:false},{pts,color:'var(--acc)',dots:true,end:true}]},170)}
 <div class="lbl" style="margin-top:12px">${T('Son seanslar','Recent sessions')}</div>${H.slice(0,8).map(h=>`<div class="ent"><span class="t"><b>${fShort(h.w.date)}</b><span>${h.sets.map(s=>`${fmt(kgOut(+s.kg),1)}×${s.reps}${s.rir!==''&&s.rir!=null?'@'+s.rir:''}${s.fail?'F':''}`).join(' · ')}</span></span><span class="xs tn mute">${fmt(kgOut(bestE1(h.sets)),1)}</span></div>`).join('')}
 ${pr.ev.length?`<div class="lbl" style="margin-top:12px">${T('Rekor geçmişi','PR history')}</div><div class="sm mute">${pr.ev.filter(e=>e.t==='kg').slice(-6).reverse().map(e=>`${fShort(e.date)}: ${fmt(kgOut(e.v),1)} ${wU()} × ${e.reps}`).join('<br>')}</div>`:''}`}
