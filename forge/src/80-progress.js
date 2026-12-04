/* ================= PROGRESS ================= */
function firstKey(){const ks=[...Object.keys(S.days),...liveWorkouts().map(w=>w.date)].sort();return ks[0]||today()}
function rangeKeys(){const t=today();if(UI.range==='custom'&&UI.rFrom&&UI.rTo)return{from:UI.rFrom<=UI.rTo?UI.rFrom:UI.rTo,to:UI.rTo>=UI.rFrom?UI.rTo:UI.rFrom};if(UI.range==='all'){const f=firstKey();return{from:f<t?f:addD(t,-6),to:t}}return{from:addD(t,-(+UI.range||30)+1),to:t}}
const rangeBar=()=>`<div class="chips" style="margin-bottom:${UI.range==='custom'?6:12}px">${[['7','7G'],['14','14G'],['30','30G'],['90','90G'],['all',T('Tümü','All')],['custom',T('Özel','Custom')]].map(([k,l])=>`<button class="chip ${UI.range===k?'on':''}" data-a="range" data-v="${k}">${LANG==='en'?l.replace('G','D'):l}</button>`).join('')}</div>
 ${UI.range==='custom'?`<div class="g2" style="margin-bottom:12px"><input type="date" class="inp" data-i="rFrom" value="${UI.rFrom||addD(today(),-29)}" max="${today()}"><input type="date" class="inp" data-i="rTo" value="${UI.rTo||today()}" max="${today()}"></div>`:''}`;
INP.rFrom=el=>{UI.rFrom=el.value;if(!UI.rTo)UI.rTo=today();renderView()};INP.rTo=el=>{UI.rTo=el.value;if(!UI.rFrom)UI.rFrom=addD(today(),-29);renderView()};
A.range=b=>{UI.range=b.dataset.v;if(UI.range==='custom'&&!UI.rFrom){UI.rFrom=addD(today(),-29);UI.rTo=today()}saveUI();renderView()};
A.prTab=b=>{UI.prTab=b.dataset.v;saveUI();renderView()};

VIEWS.pr=()=>{const tabs=[['overview',T('Vücut','Body')],['nut',T('Besin','Food')],['perf',T('Güç','Training')],['cal',T('Takvim','Calendar')]];if(M('photos'))tabs.push(['photo',T('Foto','Photos')]);if(!tabs.some(t=>t[0]===UI.prTab))UI.prTab='overview';
 let h=`<div class="top"><h1>${T('Gelişim','Progress')}</h1>${statusDot()}</div><div class="seg sm" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${UI.prTab===k?'on':''}" data-a="prTab" data-v="${k}">${l}</button>`).join('')}</div>`;
 if(UI.prTab==='cal')return h+calView();if(UI.prTab==='photo')return h+photoView();h+=rangeBar();
 if(UI.prTab==='nut')return h+nutProg();if(UI.prTab==='perf')return h+perfProg();return h+bodyProg()};

/* ---------- body ---------- */
function recompNote(){const t=today();const w1=avgBetween('weight',addD(t,-6),t),w0=avgBetween('weight',addD(t,-34),addD(t,-28));const z=series('waist',addD(t,-60),t);
 if(!w1||!w0||w1.n<3||w0.n<3)return T('Recomposition değerlendirmesi için en az 4–5 hafta, haftada 3+ tartı ve birkaç bel ölçümü gerekir. Tek bir ölçümden sonuç çıkarılmaz.','A recomposition read needs 4–5 weeks of data, 3+ weigh-ins per week and a few waist measurements. Single readings are never used for conclusions.');
 const dw=w1.v-w0.v;let s=T(`Son 7 gün ortalaman 4 hafta öncesine göre ${dw>0?'+':''}${fmt(kgOut(dw),1)} ${wU()}.`,`Your 7-day average is ${dw>0?'+':''}${fmt(kgOut(dw),1)} ${wU()} vs 4 weeks ago.`);
 if(z.length>=2){const dz=z[z.length-1].v-z[0].v;s+=' '+T(`Bel çevresi ${fShort(z[0].k)} tarihinden bu yana ${dz>0?'+':''}${fmt(cmOut(dz),1)} ${lU()}.`,`Waist ${dz>0?'+':''}${fmt(cmOut(dz),1)} ${lU()} since ${fShort(z[0].k)}.`);
  if(Math.abs(dw)<0.6&&dz<-0.5)s+=' '+T('Kilo sabitken belin incelmesi, performans da artıyorsa recomposition ile uyumlu bir işarettir.','Stable weight with a smaller waist, together with rising strength, is consistent with recomposition.');
  else if(dw>0.8&&dz>0.5)s+=' '+T('Hem kilo hem bel artıyor; bu eğilim sürerse kaloriyi biraz azaltmayı düşünebilirsin.','Weight and waist are both rising; if this continues consider trimming calories slightly.')}
 else s+=' '+T('Bel ölçümü ekledikçe yorum netleşir.','Adding waist measurements sharpens this read.');
 return s+' '+T('Günlük dalgalanmalar (su, tuz, glikojen) normaldir; 7 günlük ortalamaya bak.','Daily swings (water, salt, glycogen) are normal; watch the 7-day average.')}
const MEASC={waist:'var(--acc)',chest:'var(--p)',arm:'var(--c)',shoulder:'var(--f)',thigh:'var(--fib)',hip:'var(--wat)',bf:'var(--warn)'};
function bodyProg(){const{from,to}=rangeKeys();const pts=series('weight',from,to);let h=`<div class="card"><div class="ch"><h3>${T('Kilo','Weight')}</h3><button class="btn sm" data-a="q_weight">${I('plus')}${T('Ölçüm','Log')}</button></div>`;
 if(!pts.length)h+=`<div class="sm mute">${T('Bu aralıkta tartı kaydı yok.','No weigh-ins in this range.')}</div>`;else{const all=series('weight',addD(from,-30),to);const a7=rollAvg(all,7,from,to),a30=rollAvg(all,30,from,to);const f=p=>p.map(x=>({k:x.k,v:kgOut(x.v)}));
  const first=a7[0],last=a7[a7.length-1];
  h+=`<div class="g3"><div><div class="lbl">${T('Son tartı','Latest')}</div><div class="mid tn">${fmt(kgOut(pts[pts.length-1].v),1)}</div><div class="xs mute">${fShort(pts[pts.length-1].k)}</div></div><div><div class="lbl">${T('7g ort.','7d avg')}</div><div class="mid tn">${fmt(kgOut(last.v),1)}</div></div><div><div class="lbl">${T('Aralıkta değişim','Change')}</div><div class="mid tn">${a7.length>1?(last.v-first.v>0?'+':'')+fmt(kgOut(last.v-first.v),1):'–'}</div><div class="xs mute">${T('7g ortalamaya göre','by 7d average')}</div></div></div>
  <div class="legend" style="margin-top:10px"><span><i style="background:var(--mute)"></i>${T('Günlük','Daily')}</span><span><i style="background:var(--acc)"></i>${T('7 gün ort.','7-day avg')}</span><span><i style="background:var(--fib)"></i>${T('30 gün ort.','30-day avg')}</span></div>
  ${chart({from,to,dec:1,series:[{pts:f(pts),color:'var(--mute)',dots:true,line:false},{pts:f(a30),color:'var(--fib)',w:1.6,dash:true},{pts:f(a7),color:'var(--acc)',end:true}]},200)}`}
 h+=`</div><div class="card"><div class="ch"><h3>${T('Recomposition yorumu','Recomposition read')}</h3></div><p class="sm" style="margin:0">${esc(recompNote())}</p></div>`;
 const keys=MEAS.map(m=>m[0]).filter(k=>series(k,'0000-00-00',to).length);const sel=keys.includes(UI.measSel)?UI.measSel:keys[0];
 h+=`<div class="card"><div class="ch"><h3>${T('Vücut ölçüleri','Measurements')}</h3><button class="btn sm" data-a="q_weight">${I('plus')}</button></div>`;
 if(!keys.length)h+=`<div class="sm mute">${T('Bel, göğüs, kol, omuz, bacak, kalça ve tahmini yağ oranı isteğe bağlıdır. Haftada bir, aynı koşullarda ölçmek en tutarlısıdır.','Waist, chest, arm, shoulder, thigh, hip and estimated body fat are optional. Weekly, under the same conditions, is most consistent.')}</div>`;
 else{h+=`<div class="chips" style="margin-bottom:8px">${keys.map(k=>`<button class="chip ${k===sel?'on':''}" data-a="measSel" data-v="${k}">${T(MEAS.find(m=>m[0]===k)[1][0],MEAS.find(m=>m[0]===k)[1][1])}</button>`).join('')}</div>`;
  const sp=series(sel,from,to);const cv=v=>sel==='bf'?v:cmOut(v);h+=sp.length?chart({from,to,dec:1,series:[{pts:sp.map(p=>({k:p.k,v:cv(p.v)})),color:MEASC[sel],dots:true,end:true}]},160):`<div class="sm mute">${T('Bu aralıkta ölçüm yok.','No measurements in this range.')}</div>`;
  h+=`<table class="tbl" style="margin-top:8px"><tr><th>${T('Ölçü','Measure')}</th><th class="r">${T('Son','Latest')}</th><th class="r">${T('Aralıkta','In range')}</th></tr>${keys.map(k=>{const all=series(k,'0000-00-00',to);const l=all[all.length-1];const r=series(k,from,to);const d=r.length>1?r[r.length-1].v-r[0].v:null;const u=k==='bf'?'%':lU();const c=v=>k==='bf'?v:cmOut(v);
   return`<tr><td>${T(MEAS.find(m=>m[0]===k)[1][0],MEAS.find(m=>m[0]===k)[1][1])}</td><td class="r tn">${fmt(c(l.v),1)} ${u}<div class="xs mute">${fShort(l.k)}</div></td><td class="r tn">${d==null?'–':(d>0?'+':'')+fmt(c(d),1)}</td></tr>`}).join('')}</table>`}
 return h+'</div>'}
A.measSel=b=>{UI.measSel=b.dataset.v;renderView()};

/* ---------- nutrition trends ---------- */
function nutProg(){const{from,to}=rangeKeys();const ks=loggedDays(from,to).sort();const av=nutAvg(from,to);
 if(!av)return`<div class="card">${empty('food',T('Bu aralıkta beslenme kaydı yok','No nutrition logs in this range'),T('Ortalamalar yalnızca kayıt girilen günlerden hesaplanır.','Averages use logged days only.'))}</div>`;
 const days=diffD(from,to)+1;let inK=0,inP=0;const kc=[],pr=[];for(const k of ks){const t=dayTot(k),g=targetsFor(k);if(Math.abs(t.kcal-g.kcal)<=g.kcal*.1)inK++;if(t.p>=g.p*.9)inP++;kc.push({k,v:t.kcal});pr.push({k,v:t.p})}
 const tg=curTargets('rest');const tgB=S.core.targets.mode==='same'?S.core.targets.base:null;
 let h=`<div class="card"><div class="ch"><h3>${T('Ortalamalar','Averages')}</h3><span class="xs mute">${ks.length}/${days} ${T('gün kayıtlı','days logged')}</span></div>
  <div class="pv">${pvHTML(av)}</div>${ks.length<days?`<p class="xs mute" style="margin-bottom:0">${T('Kaydı olmayan günler ortalamaya katılmaz.','Days without logs are excluded from averages.')}</p>`:''}
  <div class="g2" style="margin-top:12px"><div><div class="lbl">${T('Kalori hedefine ±%10','Calories within ±10%')}</div><div class="mid tn">${inK}/${ks.length}</div></div><div><div class="lbl">${T('Protein ≥ %90 hedef','Protein ≥ 90% target')}</div><div class="mid tn">${inP}/${ks.length}</div></div></div></div>
 <div class="card"><div class="ch"><h3>${T('Günlük kalori','Daily calories')}</h3></div>${chart({from,to,zero:true,target:tgB?tgB.kcal:null,series:[{pts:kc,color:'var(--acc)',bars:true},{pts:rollAvg(kc,7,from,to),color:'var(--ink)',w:1.6}]},180)}${tgB?'':`<div class="xs mute">${T('Gün türüne göre farklı hedefler kullanılıyor.','Targets vary by day type.')}</div>`}</div>
 <div class="card"><div class="ch"><h3>${T('Günlük protein','Daily protein')}</h3></div>${chart({from,to,zero:true,target:tgB?tgB.p:tg.p,series:[{pts:pr,color:'var(--p)',bars:true},{pts:rollAvg(pr,7,from,to),color:'var(--ink)',w:1.6}]},180)}</div>`;
 const fb=ks.map(k=>({k,v:dayTot(k).fib}));h+=`<div class="card"><div class="ch"><h3>${T('Lif','Fibre')}</h3></div>${chart({from,to,zero:true,target:tg.fibMin,series:[{pts:fb,color:'var(--fib)',bars:true}]},140)}</div>`;
 return h}

/* ---------- training trends ---------- */
function perfProg(){const{from,to}=rangeKeys();const W=liveWorkouts().filter(w=>w.date>=from&&w.date<=to);
 if(!W.length)return`<div class="card">${empty('dumb',T('Bu aralıkta antrenman yok','No workouts in this range'),'')}</div>`;
 const sets=W.reduce((a,w)=>a+w.ex.reduce((b,x)=>b+x.sets.filter(isWork).length,0),0);const weeks=[];let ws=weekStartKey(from);while(ws<=to){weeks.push(ws);ws=addD(ws,7)}
 const wk=weeks.map(s=>({l:fShort(s).replace(/\s.*/,'')+'/'+(pd(s).getMonth()+1),v:liveWorkouts().filter(w=>w.date>=s&&w.date<=addD(s,6)).length,c:'var(--acc)'}));
 const wkSets=weeks.map(s=>{const v=volRange(s,addD(s,6));return{l:(pd(s).getDate())+'/'+(pd(s).getMonth()+1),v:MUS.reduce((a,m)=>a+v[m].d,0),c:'var(--p)'}});
 let h=`<div class="card"><div class="g3"><div><div class="lbl">${T('Antrenman','Sessions')}</div><div class="big tn">${W.length}</div></div><div><div class="lbl">${T('Çalışma seti','Working sets')}</div><div class="big tn">${sets}</div></div><div><div class="lbl">${T('Haftalık ort.','Weekly avg')}</div><div class="big tn">${fmt(W.length/Math.max(1,(diffD(from,to)+1)/7),1)}</div></div></div></div>
 <div class="card"><div class="ch"><h3>${T('Haftalık antrenman sayısı','Sessions per week')}</h3></div>${chart({kind:'bar',data:wk.slice(-16),target:S.core.profile.freq},150)}</div>
 <div class="card"><div class="ch"><h3>${T('Haftalık doğrudan set (tüm kaslar)','Weekly direct sets (all muscles)')}</h3></div>${chart({kind:'bar',data:wkSets.slice(-16)},150)}</div>`;
 const v=volRange(from,to);const nW=Math.max(1,(diffD(from,to)+1)/7);
 h+=`<div class="card"><div class="ch"><h3>${T('Kas başına haftalık set','Weekly sets per muscle')}</h3><span class="xs mute">${T('aralık ort.','range avg')}</span></div>${chart({kind:'bar',data:MUS.map(m=>({l:mn(m).slice(0,4),v:r1(v[m].d/nW),c:v[m].d/nW>=(S.core.musT[m]||1e9)?'var(--good)':'var(--acc)'})),dec:1},170)}<div class="xs faint">${T('Isınma setleri hariç; hacim yükü bu grafikte kullanılmaz.','Warm-ups excluded; volume load is not used here.')}</div></div>`;
 const prs=[];for(const w of W)for(const x of w.ex)for(const s of x.sets)if(s.pr)prs.push({w,x,s});
 h+=`<div class="card"><div class="ch"><h3>${T('Rekorlar','Personal records')}</h3><span class="badge">${prs.length}</span></div>${prs.length?prs.sort((a,b)=>b.w.start-a.w.start).slice(0,12).map(p=>`<button class="ent" data-a="exHist" data-id="${esc(p.x.exId)}"><span class="t"><b>${esc(p.x.name)}</b><span>${fShort(p.w.date)} · ${fmt(kgOut(+p.s.kg),1)} ${wU()} × ${p.s.reps} · ${p.s.pr==='kg'?T('ağırlık rekoru','load PR'):T('e1RM rekoru','e1RM PR')}</span></span>${I('right')}</button>`).join(''):`<div class="sm mute">${T('Bu aralıkta rekor yok.','No PRs in this range.')}</div>`}</div>`;
 const ids=[...new Set(W.flatMap(w=>w.ex.map(x=>x.exId)))];const rows=ids.map(id=>{const H=exHistory(id).filter(h=>h.w.date>=from&&h.w.date<=to);if(H.length<2)return null;const a=bestE1(H[H.length-1].sets),b=bestE1(H[0].sets);return{id,a,b,n:H.length}}).filter(Boolean).sort((x,y)=>(y.b/y.a)-(x.b/x.a));
 if(rows.length)h+=`<div class="card"><div class="ch"><h3>${T('Performans değişimi (e1RM)','Performance change (e1RM)')}</h3></div><table class="tbl">${rows.map(r=>`<tr data-a="exHist" data-id="${esc(r.id)}" style="cursor:pointer"><td>${esc(exName(r.id))}<div class="xs mute">${r.n} ${T('seans','sessions')}</div></td><td class="r tn">${fmt(kgOut(r.a),1)} → ${fmt(kgOut(r.b),1)}</td><td class="r tn" style="color:${r.b>=r.a?'var(--good)':'var(--warn)'}">${r.b>=r.a?'+':''}${fmt((r.b/r.a-1)*100,1)}%</td></tr>`).join('')}</table></div>`;
 h+=`<div class="card"><div class="ch"><h3>${T('Tutarlılık','Consistency')}</h3><span class="xs mute">${T('son 16 hafta','last 16 weeks')}</span></div>${heatmap()}<div class="legend" style="margin-top:8px"><span><i style="background:var(--acc)"></i>${T('Antrenman','Workout')}</span><span><i style="background:var(--wat)"></i>${T('Tenis','Tennis')}</span><span><i style="background:color-mix(in srgb,var(--good) 55%,var(--s2))"></i>${T('Beslenme kaydı','Food logged')}</span></div></div>`;
 return h}
function heatmap(){const t=today();const start=weekStartKey(addD(t,-7*15));let h='<div class="heat">';for(let k=start;k<=t;k=addD(k,1)){const w=workoutsOn(k).length,tn=sumMin((S.days[k]||{}).tennis)>0,f=liveEntries(k).length>0;
 const c=w?'var(--acc)':tn?'var(--wat)':f?'color-mix(in srgb,var(--good) 55%,var(--s2))':'';h+=`<i title="${k}" ${c?`style="background:${c}"`:''}></i>`}return h+'</div>'}

/* ---------- calendar ---------- */
function calGrid(sel,act){const m=UI.calMonth||today().slice(0,7);const[y,mo]=m.split('-').map(Number);const first=new Date(y,mo-1,1);const ws=S.core.settings.weekStart??1;const off=(first.getDay()-ws+7)%7;const start=addD(dk(first),-off);const t=today();
 const wd=[];for(let i=0;i<7;i++)wd.push(pd(addD(start,i)).toLocaleDateString(loc(),{weekday:'narrow'}));
 let h=`<div class="row sp" style="margin-bottom:8px"><button class="ibtn" data-a="calMo" data-v="-1">${I('left')}</button><b>${first.toLocaleDateString(loc(),{month:'long',year:'numeric'})}</b><button class="ibtn" data-a="calMo" data-v="1">${I('right')}</button></div><div class="cal">${wd.map(x=>`<div class="h">${x}</div>`).join('')}`;
 for(let i=0;i<42;i++){const k=addD(start,i);if(i>=35&&k.slice(0,7)!==m)break;const D=S.days[k]||{};const dots=[];if(liveEntries(k).length)dots.push('var(--good)');if(workoutsOn(k).length)dots.push('var(--acc)');if(sumMin(D.tennis))dots.push('var(--wat)');if(D.weight!=null)dots.push('var(--p)');
  h+=`<button class="${k.slice(0,7)!==m?'o':''} ${k===t?'today':''} ${k===sel?'sel':''}" data-a="${act}" data-v="${k}" ${k>t?'disabled style="opacity:.25"':''}>${pd(k).getDate()}<span class="ds">${dots.map(c=>`<i style="background:${c}"></i>`).join('')}</span></button>`}
 return h+`</div><div class="legend" style="margin-top:8px"><span><i style="background:var(--good)"></i>${T('Beslenme','Food')}</span><span><i style="background:var(--acc)"></i>${T('Antrenman','Workout')}</span><span><i style="background:var(--wat)"></i>${T('Tenis','Tennis')}</span><span><i style="background:var(--p)"></i>${T('Kilo','Weight')}</span></div>`}
function calSheet(){return`${sheetHead(T('Gün seç','Pick a day'))}${calGrid(UI.date,'calPick')}`}
A.calMo=b=>{const m=UI.calMonth||today().slice(0,7);const[y,mo]=m.split('-').map(Number);const d=new Date(y,mo-1+(+b.dataset.v),1);UI.calMonth=dk(d).slice(0,7);if(sheetStack.length)renderSheet();else renderView()};
A.calPick=b=>{UI.date=b.dataset.v;closeSheet(true);renderView()};
A.calSel=b=>{UI.calSel=b.dataset.v;renderView()};
function calView(){if(!UI.calMonth)UI.calMonth=today().slice(0,7);const k=UI.calSel||today();return`<div class="card">${calGrid(k,'calSel')}</div>${dayDetail(k)}`}
function dayDetail(k){const D=S.days[k]||{};const tot=dayTot(k),tg=targetsFor(k);const ws=workoutsOn(k);const rows=[];
 rows.push(`<div class="li"><span class="t"><b>${T('Beslenme','Nutrition')}</b><span>${liveEntries(k).length?`${fmt(tot.kcal)} / ${fmt(tg.kcal)} kcal · P ${fmt(tot.p)} · K ${fmt(tot.c)} · Y ${fmt(tot.f)} · L ${fmt(tot.fib)}`:T('Kayıt yok','No entries')}</span></span></div>`);
 for(const w of ws)rows.push(`<button class="li" data-a="openW" data-id="${w.id}"><span class="t"><b>${esc(w.name)}</b><span>${wSummary(w)}</span></span>${I('right')}</button>`);
 if(D.weight!=null||D.meas&&Object.keys(D.meas).length)rows.push(`<div class="li"><span class="t"><b>${T('Ölçüm','Body')}</b><span>${D.weight!=null?fmt(kgOut(D.weight),1)+' '+wU():''}${Object.entries(D.meas||{}).map(([m,v])=>' · '+T(MEAS.find(x=>x[0]===m)[1][0],MEAS.find(x=>x[0]===m)[1][1])+' '+fmt(m==='bf'?v:cmOut(v),1)).join('')}</span></span></div>`);
 if(D.water)rows.push(`<div class="li"><span class="t"><b>${T('Su','Water')}</b><span>${fmt(D.water)} ml</span></span></div>`);
 if(D.creatine)rows.push(`<div class="li"><span class="t"><b>${T('Kreatin','Creatine')}</b><span>${D.creatine} g</span></span></div>`);
 if(sumMin(D.tennis))rows.push(`<div class="li"><span class="t"><b>${T('Tenis','Tennis')}</b><span>${sumMin(D.tennis)} ${T('dk','min')}</span></span></div>`);
 if(sumMin(D.cardio))rows.push(`<div class="li"><span class="t"><b>${T('Kardiyo','Cardio')}</b><span>${(D.cardio||[]).map(x=>esc(x.type)+' '+x.min+' '+T('dk','min')).join(' · ')}</span></span></div>`);
 if(D.steps!=null)rows.push(`<div class="li"><span class="t"><b>${T('Adım','Steps')}</b><span>${fmt(D.steps)}</span></span></div>`);
 if(D.sleep!=null)rows.push(`<div class="li"><span class="t"><b>${T('Uyku','Sleep')}</b><span>${fmt(D.sleep,1)} ${T('sa','h')}</span></span></div>`);
 if(D.rec&&recAvg(D.rec)!=null)rows.push(`<div class="li"><span class="t"><b>Check-in</b><span>${fmt(recAvg(D.rec),1)} / 5</span></span></div>`);
 if(D.note)rows.push(`<div class="li"><span class="t"><b>${T('Not','Note')}</b><span>${esc(D.note)}</span></span></div>`);
 return`<div class="card"><div class="ch"><h3>${fDate(k)}</h3><span class="badge">${T(DTN[dayType(k)][0],DTN[dayType(k)][1])}</span></div>${rows.join('')}<div class="row" style="margin-top:10px"><button class="btn w" data-a="goDay" data-v="${k}">${I('edit')}${T('Bu günü düzenle','Edit this day')}</button><button class="btn w" data-a="goDayNut" data-v="${k}">${I('food')}${T('Öğünler','Meals')}</button></div></div>`}
A.goDay=b=>{UI.date=b.dataset.v;UI.tab='home';renderTabs();renderView();window.scrollTo(0,0)};
A.goDayNut=b=>{UI.date=b.dataset.v;UI.tab='nut';UI.nutTab='log';renderTabs();renderView();window.scrollTo(0,0)};

/* ---------- progress photos (assets; never sent to Claude) ---------- */
let ASSETS;async function assetsNS(){if(ASSETS!==undefined)return ASSETS;try{ASSETS=window.claude&&claude.use?await claude.use('assets'):null}catch(e){ASSETS=null}return ASSETS}
function allPhotos(){const o=[];for(const k of Object.keys(S.days).sort().reverse())for(const p of(S.days[k].photos||[]))o.push({...p,date:k});return o}
function photoView(){const L=allPhotos();const note=`<p class="xs mute">${T('Fotoğraflar küçültülüp bu artifact’in kendi dosya alanına yüklenir; Claude’a veya başka bir servise gönderilmez. Kayıt bağlantıları yalnızca senin özel verinde tutulur. Artifact’i düzenleme yetkisiyle paylaşırsan, düzenleyiciler dosya alanını görebilir.','Photos are downscaled and uploaded to this artifact’s own file store; they are never sent to Claude or other services. Links are kept only in your private data. If you share the artifact with edit rights, editors can see its file store.')}</p>`;
 let h=`<div class="card"><div class="ch"><h3>${T('Gelişim fotoğrafları','Progress photos')}</h3></div>${note}
 ${ASSETS===null?`<p class="sm" style="color:var(--warn)">${T('Bu görünümde fotoğraf saklama kullanılamıyor (yalnızca artifact sahibi ve düzenleyiciler yükleyebilir).','Photo storage is not available in this view (only the artifact owner and editors can upload).')}</p>`:`<div class="chips" style="margin-bottom:10px">${[['front',T('Ön','Front')],['side',T('Yan','Side')],['back',T('Arka','Back')]].map(([k,l])=>`<button class="chip ${(UI.pose||'front')===k?'on':''}" data-a="pose" data-v="${k}">${l}</button>`).join('')}</div>
 <label class="btn pri w">${I('cam')}${T('Fotoğraf ekle','Add photo')} (${fShort(UI.date)})<input type="file" accept="image/*" data-i="photoUp" hidden></label>`}</div>`;
 if(!L.length)return h+`<div class="card">${empty('cam',T('Henüz fotoğraf yok','No photos yet'),T('Aynı ışık ve pozda, haftada bir çekilen fotoğraflar en karşılaştırılabilir olanlardır.','Weekly photos in the same light and pose compare best.'))}</div>`;
 const by={};for(const p of L)(by[p.date]=by[p.date]||[]).push(p);
 return h+Object.entries(by).map(([d,ps])=>`<div class="card"><div class="ch"><h3>${fDate(d,{day:'numeric',month:'long',year:'numeric'})}</h3></div><div class="ph">${ps.map(p=>`<button data-a="photoOpen" data-d="${d}" data-id="${esc(p.id)}"><img src="${/^\/_blob\//.test(p.url)||/^https:\/\//.test(p.url)?esc(p.url):'/_blob/'+esc(p.id)}" alt="${esc(p.pose||'')}" loading="lazy"></button>`).join('')}</div></div>`).join('')}
A.pose=b=>{UI.pose=b.dataset.v;renderView()};
INP.photoUp=async el=>{const f=el.files&&el.files[0];if(!f)return;const as=await assetsNS();if(!as){toast(T('Fotoğraf saklama kullanılamıyor','Photo storage unavailable'));renderView();return}
 toast(T('Yükleniyor…','Uploading…'));try{const b=await shrinkImage(f,1400,.8);const r=await as.upload(b);const d=UI.date;const L=[...((S.days[d]||{}).photos||[]),{id:r.id,url:r.url,pose:UI.pose||'front',t:Date.now()}];setDay(d,'photos',L);renderView();toast(T('Fotoğraf kaydedildi','Photo saved'))}
 catch(e){toast(T('Yükleme başarısız','Upload failed')+(e&&e.code?' ('+e.code+')':''))}};
A.photoOpen=b=>{const d=b.dataset.d,id=b.dataset.id;const p=((S.days[d]||{}).photos||[]).find(x=>x.id===id);if(!p)return;
 openSheet(()=>`${sheetHead(fDate(d,{day:'numeric',month:'long',year:'numeric'}))}<img src="${/^\/_blob\//.test(p.url)||/^https:\/\//.test(p.url)?esc(p.url):'/_blob/'+esc(p.id)}" alt="" style="width:100%;border-radius:14px"><div class="sfoot"><button class="btn dan w" data-a="photoDel" data-d="${d}" data-id="${esc(id)}">${I('trash')}${T('Fotoğrafı sil','Delete photo')}</button></div>`)};
A.photoDel=b=>{const d=b.dataset.d,id=b.dataset.id;confirmSheet(T('Fotoğrafı sil','Delete photo'),T('Fotoğraf kalıcı olarak silinir.','The photo is permanently deleted.'),T('Sil','Delete'),async()=>{setDay(d,'photos',((S.days[d]||{}).photos||[]).filter(x=>x.id!==id));closeSheet(true);try{const as=await assetsNS();if(as)await as.delete(id)}catch(e){}renderView()})};
