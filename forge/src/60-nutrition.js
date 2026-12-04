/* ================= NUTRITION ================= */
const INP={};               /* delegated input handlers: data-i */
const closeN=n=>{for(let i=0;i<n;i++)closeSheet()};
const mealsOn=()=>S.core.meals.filter(m=>m.on!==false);
const macLine=n=>`<span class="mac"><i class="P">P ${fmt(n.p)}</i><i class="C">K ${fmt(n.c)}</i><i class="F">Y ${fmt(n.f)}</i>${n.fib>=0.5?`<i class="B">L ${fmt(n.fib)}</i>`:''}</span>`;
/* recipes behave like foods: values per 100 g of the finished recipe */
function recipeAsFood(r){const n=recipeTot(r);const W=recipeWeight(r)||1;const k=100/W;
 return{id:'r:'+r.id,name:r.name,brand:'',basis:'g',kcal:n.kcal*k,p:n.p*k,c:n.c*k,f:n.f*k,fib:n.fib*k,st:'',u:[{n:T('porsiyon','serving'),a:W/(r.servings||1)}],y:null,recipe:true}}
function getFood(id){if(!id)return null;if(id.startsWith('r:')){const r=S.lib.recipes.find(x=>x.id===id.slice(2)&&!x.del);return r?recipeAsFood(r):null}return foodById(id)}
const isFav=id=>(S.lib.fav||[]).includes(id);

VIEWS.nut=()=>{const d=UI.date,t=today();const tabs=[['log',T('Günlük','Log')],['lib',T('Besinler','Foods')],['rec',T('Tarifler','Recipes')],['tgt',T('Hedefler','Targets')]];
 let h=`<div class="top"><h1>${T('Beslenme','Nutrition')}</h1>${statusDot()}</div><div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${UI.nutTab===k?'on':''}" data-a="nutTab" data-v="${k}">${l}</button>`).join('')}</div>`;
 if(UI.nutTab==='lib')return h+libView();if(UI.nutTab==='rec')return h+recipesView();if(UI.nutTab==='tgt')return h+targetsView();
 h+=`<div class="datebar" style="margin-bottom:12px"><button class="ibtn" data-a="dayPrev">${I('left')}</button><button class="d" data-a="openCal"><b>${d===t?T('Bugün','Today'):fDate(d,{weekday:'short',day:'numeric',month:'short'})}</b></button><button class="ibtn" data-a="dayNext" ${d===t?'disabled style="opacity:.35"':''}>${I('right')}</button></div>`;
 const tg=targetsFor(d),tot=dayTot(d);const rem=tg.kcal-tot.kcal;
 h+=`<div class="card"><div class="row sp"><div><div class="lbl">${rem>=0?T('Kalan','Remaining'):T('Hedefin üstünde','Over target')}</div><div class="big tn">${fmt(Math.abs(rem))}<span class="sm mute"> kcal</span></div></div><div style="text-align:right"><div class="lbl">${T('Alınan / hedef','Eaten / target')}</div><div class="mid tn">${fmt(tot.kcal)} / ${fmt(tg.kcal)}</div></div></div>
  <div class="bar" style="margin:10px 0 12px"><i style="width:${Math.min(100,tot.kcal/tg.kcal*100)}%;background:${rem<0?'var(--warn)':'var(--acc)'}"></i></div>
  ${mbar('Protein',tot.p,tg.p,'var(--p)')}${mbar(T('Karbonhidrat','Carbs'),tot.c,tg.c,'var(--c)')}${mbar(T('Yağ','Fat'),tot.f,tg.f,'var(--f)')}${mbar(T('Lif','Fibre'),tot.fib,tg.fibMin,'var(--fib)')}
  ${d<t&&S.days[d]&&S.days[d].tg?`<div class="xs faint" style="margin-top:8px">${T('Bu günün hedefleri kayıt anındaki değerlerle saklanır.','Targets for this day are kept as they were when logged.')}</div>`:''}</div>`;
 if(M('water')){const w=(S.days[d]||{}).water||0;h+=`<div class="card"><div class="row sp"><div><div class="lbl">${T('Su','Water')}</div><div class="mid tn">${fmt(w)} <span class="sm mute">/ ${fmt(tg.watMin)}–${fmt(tg.watMax)} ml</span></div></div><div class="row" style="gap:6px"><button class="btn sm" data-a="water" data-v="-250" ${w?'':'disabled'}>−</button><button class="btn sm" data-a="water" data-v="250">+250</button><button class="btn sm" data-a="water" data-v="500">+500</button></div></div><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,w/tg.watMin*100)}%;background:var(--wat)"></i></div></div>`}
 h+=`<div class="card"><div class="ch"><h3>${I('spark')} ${T('Hızlı metin girişi','Quick text entry')}</h3></div><textarea class="inp" id="smartT" rows="2" placeholder="${T('Örn: kahvaltıda 3 yumurta, 2 dilim tam buğday ekmek ve 40 g yulaf','e.g. breakfast 3 eggs, 2 slices wholewheat bread and 40 g oats')}"></textarea>
  <div class="row" style="margin-top:8px"><button class="btn pri sm" data-a="smartGo" style="flex:1">${T('Analiz et ve kontrol et','Analyse & review')}</button><button class="btn sm" data-a="photoSheet" aria-label="${T('Fotoğraf','Photo')}">${I('cam')}</button></div>
  <div class="xs faint" style="margin-top:6px" id="aiNote">${aiNote()}</div></div>`;
 for(const m of mealsOn()){const es=liveEntries(d).filter(e=>e.meal===m.id);const n=sumN(es.map(entN));if(!es.length&&(m.id==='pre'||m.id==='post'||m.id==='custom'))continue;
  h+=`<div class="card meal"><div class="mealh"><b>${esc(mealName(m.id))}</b><span class="sm tn mute">${es.length?fmt(n.kcal)+' kcal':''}</span>${es.length?`<button class="ibtn" data-a="mealMenu" data-m="${m.id}" aria-label="${T('Öğün seçenekleri','Meal options')}">${I('more')}</button>`:''}<button class="ibtn" data-a="addTo" data-m="${m.id}" aria-label="${T('Ekle','Add')}">${I('plus')}</button></div>
  ${es.length?macLine(n):''}${es.map(e=>{const x=entN(e);return`<button class="ent" data-a="editEnt" data-id="${e.id}"><span class="t"><b>${esc(e.name)}${e.brand?` <span class="xs mute">· ${esc(e.brand)}</span>`:''}</b><span>${fmt(e.qty,1)} ${esc(e.unit)}${e.unit!=='g'&&e.unit!=='ml'?` (${fmt(e.amt)} ${e.basis})`:''}${e.cooked?' · '+T('pişmiş tartıldı','weighed cooked'):''} · ${e.time||''} · P ${fmt(x.p)}</span></span><span class="k tn">${fmt(x.kcal)}</span></button>`}).join('')}</div>`}
 const hidden=mealsOn().filter(m=>(m.id==='pre'||m.id==='post'||m.id==='custom')&&!liveEntries(d).some(e=>e.meal===m.id));
 if(hidden.length)h+=`<div class="chips" style="margin-bottom:12px">${hidden.map(m=>`<button class="chip" data-a="addTo" data-m="${m.id}">${I('plus')}${esc(mealName(m.id))}</button>`).join('')}</div>`;
 h+=`<div class="row" style="margin-top:4px"><button class="btn w ghost" data-a="quickAdd">${I('flame')}${T('Hızlı kalori ekle','Quick add calories')}</button>${liveEntries(d).length?`<button class="btn w ghost" data-a="copyDay">${I('copy')}${T('Günü kopyala','Copy day')}</button>`:''}</div>`;
 return h};

Object.assign(A,{
 nutTab:b=>{UI.nutTab=b.dataset.v;TG=null;saveUI();renderView()},
 water:b=>{const d=UI.date;const prev=(S.days[d]||{}).water||0;setDay(d,'water',Math.max(0,prev+(+b.dataset.v)));renderAll(true)},
 addTo:b=>openFoodPicker(UI.date,b.dataset.m),
 editEnt:b=>{const e=(S.days[UI.date]||{e:{}}).e[b.dataset.id];if(e&&!e.del)openEntrySheet({entry:e,date:UI.date})},
 mealMenu:b=>{const m=b.dataset.m;openSheet(()=>`${sheetHead(esc(mealName(m)))}<button class="li" data-a="copyMeal" data-m="${m}">${I('copy')}<span class="t"><b>${T('Öğünü başka bir güne kopyala','Copy meal to another day')}</b></span></button><button class="li" data-a="mealToRecipe" data-m="${m}">${I('book')}<span class="t"><b>${T('Öğün şablonu olarak kaydet','Save as meal template')}</b><span>${T('Tarifler sekmesinde tek dokunuşla eklenir','One-tap add from Recipes')}</span></span></button><button class="li" data-a="delMeal" data-m="${m}">${I('trash')}<span class="t"><b style="color:var(--bad)">${T('Öğündeki tüm kayıtları sil','Delete all entries in this meal')}</b></span></button>`)},
 copyMeal:b=>{closeSheet();copySheet(UI.date,liveEntries(UI.date).filter(e=>e.meal===b.dataset.m),b.dataset.m)},
 copyDay:()=>copySheet(UI.date,liveEntries(UI.date),null),
 delMeal:b=>{const d=UI.date;const es=liveEntries(d).filter(e=>e.meal===b.dataset.m).map(clone);closeSheet();es.forEach(e=>delEntry(d,e.id));renderAll(true);toast(T(`${es.length} kayıt silindi`,`${es.length} entries deleted`),()=>{es.forEach(e=>putEntry(d,e));renderAll(true)})},
 mealToRecipe:b=>{const es=liveEntries(UI.date).filter(e=>e.meal===b.dataset.m);closeSheet();RD={id:null,name:mealName(b.dataset.m)+' · '+fShort(UI.date),servings:1,weight:null,items:es.map(e=>({...clone(e),id:uid()})),note:''};openSheet(recipeSheet)},
 quickAdd:()=>openSheet(quickSheet)});

/* ---------- copy entries to another day ---------- */
function copySheet(from,list,meal){const def=from===today()?addD(from,1):today();
 openSheet(()=>`${sheetHead(T('Başka bir güne kopyala','Copy to another day'))}<p class="sm mute" style="margin-top:0">${list.length} ${T('kayıt','entries')} · ${fmt(sumN(list.map(entN)).kcal)} kcal</p>
 ${fld(T('Hedef gün','Target day'),`<input type="date" class="inp" id="cpD" value="${def}" max="${addD(today(),30)}">`)}
 ${fld(T('Öğün','Meal'),`<select class="inp" id="cpM"><option value="">${T('Aynı öğünler','Same meals')}</option>${mealsOn().map(m=>`<option value="${m.id}" ${meal===m.id?'':''}>${esc(mealName(m.id))}</option>`).join('')}</select>`)}
 <div class="sfoot"><button class="btn pri w" data-a="copyGo">${T('Kopyala','Copy')}</button></div>`);
 A.copyGo=()=>{const d=val('cpD');if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){toast(T('Geçerli bir tarih seç','Pick a valid date'));return}const m=val('cpM');const ids=[];
  for(const e of list){const n={...clone(e),id:uid(),meal:m||e.meal};delete n.u;putEntry(d,n);ids.push(n.id)}
  closeSheet(true);toast(T(`${list.length} kayıt ${fShort(d)} tarihine kopyalandı`,`${list.length} entries copied to ${fShort(d)}`),()=>{ids.forEach(id=>delEntry(d,id));renderAll(true)})}}

/* ---------- quick add (manual calories) ---------- */
function quickSheet(){return`${sheetHead(T('Hızlı kalori ekle','Quick add'))}<p class="sm mute" style="margin-top:0">${T('Kütüphanede olmayan bir öğün için değerleri doğrudan gir.','Enter values directly for something not in your library.')}</p>
 ${fld(T('Ad','Name'),tinp('qaN','',T('Örn: restoran yemeği','e.g. restaurant meal')))}
 <div class="g2">${fld('kcal',ninp('qaK','','kcal'))}${fld('Protein',ninp('qaP','','g'))}${fld(T('Karbonhidrat','Carbs'),ninp('qaC','','g'))}${fld(T('Yağ','Fat'),ninp('qaF','','g'))}${fld(T('Lif','Fibre'),ninp('qaB','','g'))}${fld(T('Saat','Time'),`<input type="time" class="inp" id="qaT" value="${hm()}">`)}</div>
 ${fld(T('Öğün','Meal'),`<div class="chips" id="qaM">${mealsOn().map(m=>`<button class="chip ${m.id===defaultMeal()?'on':''}" data-a="rateSel" data-g="qaMeal" data-v="${m.id}">${esc(mealName(m.id))}</button>`).join('')}</div>`)}
 <div id="qaWarn"></div><div class="sfoot"><button class="btn pri w" data-a="quickSave">${T('Ekle','Add')}</button></div>`}
A.quickSave=()=>formOK(()=>{const k=readNum('qaK',{max:10000});const p=readNum('qaP',{opt:true,max:1000})||0,c=readNum('qaC',{opt:true,max:2000})||0,f=readNum('qaF',{opt:true,max:1000})||0,b=readNum('qaB',{opt:true,max:300})||0;
 const mb=document.querySelector('[data-g="qaMeal"].on');const e={id:uid(),foodId:null,name:val('qaN')||T('Hızlı ekleme','Quick add'),brand:'',st:'',qty:1,unit:T('porsiyon','serving'),ua:100,basis:'g',y:null,cooked:false,amt:100,per:{kcal:k,p,c,f,fib:b},meal:mb?mb.dataset.v:defaultMeal(),time:val('qaT')||hm(),quick:true};
 putEntry(UI.date,e);closeSheet(true);toast(T('Eklendi','Added'),()=>{delEntry(UI.date,e.id);renderAll(true)})});

/* ---------- food picker ---------- */
let PK={date:null,meal:null,mode:'day',cb:null};
function openFoodPicker(date,meal,mode='day',cb=null){PK={date,meal,mode,cb};UI.libQ='';const f=()=>`${sheetHead(mode==='replace'?T('Besin seç','Choose food'):mode==='recipe'?T('Tarife malzeme ekle','Add ingredient'):esc(mealName(meal)))}
 <div class="unit" style="margin-bottom:10px"><input class="inp" id="fpQ" data-i="fpQ" placeholder="${T('Besin ara…','Search foods…')}" autocomplete="off" value="${esc(UI.libQ)}"><span>${I('search')}</span></div>
 <div class="chips" style="margin-bottom:6px">${[['recent',T('Son','Recent')],['freq',T('Sık','Frequent')],['fav',T('Favori','Favourites')],['all',T('Tümü','All')],...(mode!=='recipe'?[['rec',T('Tarifler','Recipes')]]:[])].map(([k,l])=>`<button class="chip ${UI.libTab===k?'on':''}" data-a="fpTab" data-v="${k}">${l}</button>`).join('')}</div>
 <div id="fpList">${pickList()}</div>
 <div class="sfoot"><button class="btn w" data-a="newFood">${I('plus')}${T('Yeni besin','New food')}</button>${mode==='day'?`<button class="btn w" data-a="quickAdd">${I('flame')}${T('Hızlı','Quick')}</button>`:''}</div>`;openSheet(f)}
function foodList(){const q=fold(UI.libQ||'').trim();let L;const use=S.lib.use||{};
 if(q){L=allFoods().filter(f=>fold(fName(f)+' '+(f.brand||'')+(f.builtin?' '+f.en:'')).includes(q));L.push(...S.lib.recipes.filter(r=>!r.del&&fold(r.name).includes(q)).map(recipeAsFood));
  L.sort((a,b)=>((use[b.id]||{}).n||0)-((use[a.id]||{}).n||0));return L}
 const tab=UI.libTab;if(tab==='rec')return S.lib.recipes.filter(r=>!r.del).map(recipeAsFood);
 if(tab==='fav')return(S.lib.fav||[]).map(getFood).filter(Boolean);
 if(tab==='recent'||tab==='freq'){const ids=Object.keys(use).sort((a,b)=>tab==='recent'?use[b].t-use[a].t:use[b].n-use[a].n);const o=ids.map(getFood).filter(Boolean).slice(0,40);return o.length?o:allFoods()}
 return allFoods().sort((a,b)=>fName(a).localeCompare(fName(b),loc()))}
function foodRow(f,act='pickFood'){const u=(f.u||[])[0];return`<button class="ent" data-a="${act}" data-id="${esc(f.id)}"><span class="t"><b>${esc(fName(f))}${f.st?` <span class="xs mute">· ${stName(f.st)}</span>`:''}${isFav(f.id)?` <span style="color:var(--acc)">★</span>`:''}</b><span>${f.brand?esc(f.brand)+' · ':''}${f.recipe?T('Tarif','Recipe')+' · 1 '+T('porsiyon','serving')+' '+fmt(f.kcal*u.a/100)+' kcal':`${fmt(f.kcal)} kcal · P ${fmt(f.p,1)} / 100 ${basisLbl(f.basis)}`}${!f.builtin&&!f.recipe?' · '+T('kişisel','custom'):''}</span></span>${I('plus')}</button>`}
function pickList(){const L=foodList();if(!L.length)return`<div class="sm mute" style="padding:14px 0">${UI.libQ?T('Sonuç yok. Yeni besin olarak ekleyebilirsin.','No results. Add it as a new food.'):T('Liste boş.','Nothing here yet.')}</div>`;
 return L.slice(0,80).map(f=>foodRow(f)).join('')+(L.length>80?`<div class="xs faint" style="padding:8px 0">${T('Daha fazlası için ara','Search to see more')}</div>`:'')}
INP.fpQ=el=>{UI.libQ=el.value;const L=$('#fpList');if(L)L.innerHTML=pickList()};
A.fpTab=b=>{UI.libTab=b.dataset.v;UI.libQ='';saveUI();renderSheet()};
A.pickFood=b=>{const f=getFood(b.dataset.id);if(!f)return;if(PK.mode==='replace'){closeSheet();PK.cb&&PK.cb(f);return}
 openEntrySheet({food:f,date:PK.date,meal:PK.meal,onSave:PK.mode==='recipe'?(e=>{RD.items.push(e);closeN(2)}):null})};

/* ---------- entry sheet ---------- */
let ES=null;
function openEntrySheet(o){let food=o.food,ui=o.ui,qty=o.qty;const e=o.entry;
 if(e){const f=getFood(e.foodId);food={...(f||{}),id:e.foodId,name:e.name,brand:e.brand,basis:e.basis,kcal:e.per.kcal,p:e.per.p,c:e.per.c,f:e.per.f,fib:e.per.fib,y:e.y,st:e.st,builtin:false,u:clone((f&&f.u)||[])};
  if(e.quick)food.u=[{n:e.unit,a:e.ua}];ui=food.u.findIndex(u=>uName(u)===e.unit);if(ui<0&&e.ua!==1){food.u.push({n:e.unit,a:e.ua});ui=food.u.length-1}qty=e.qty}
 if(ui==null)ui=(food.u||[]).length?0:-1;if(qty==null)qty=ui>=0?1:100;
 ES={food,date:o.date,meal:e?e.meal:o.meal||defaultMeal(),qty,ui,cooked:e?!!e.cooked:false,time:e?e.time:(o.date===today()?hm():'12:00'),note:e?e.note||'':'',entry:e||null,onSave:o.onSave||null};openSheet(entrySheet)}
function esN(){const q=num(($('#esQ')||{}).value??ES.qty);const f=ES.food;const u=ES.ui>=0?f.u[ES.ui]:null;const amt=isNaN(q)||q<0?0:calcAmt(q,u?u.a:1,ES.cooked&&f.y&&!u,f.y);const k=amt/100;return{amt,kcal:f.kcal*k,p:f.p*k,c:f.c*k,f:f.f*k,fib:(f.fib||0)*k}}
const pvHTML=n=>`<div><b class="tn">${fmt(n.kcal)}</b><span>kcal</span></div><div><b class="tn" style="color:var(--p)">${fmt(n.p,1)}</b><span>protein</span></div><div><b class="tn" style="color:var(--c)">${fmt(n.c,1)}</b><span>${T('karb.','carbs')}</span></div><div><b class="tn" style="color:var(--f)">${fmt(n.f,1)}</b><span>${T('yağ','fat')}</span></div><div><b class="tn" style="color:var(--fib)">${fmt(n.fib,1)}</b><span>${T('lif','fibre')}</span></div>`;
function entrySheet(){const f=ES.food,n=esN();const canCook=f.y&&f.st==='raw'&&ES.ui<0;const fav=f.id&&!String(f.id).startsWith('ai:')?`<button class="ibtn" data-a="favTog" data-id="${esc(f.id)}" aria-label="${T('Favori','Favourite')}" style="color:${isFav(f.id)?'var(--acc)':''}">${I('star')}</button>`:'';
 return`${sheetHead(esc(ES.entry?ES.entry.name:fName(f)),fav)}<div class="xs mute" style="margin:0 0 12px">${f.brand?esc(f.brand)+' · ':''}${f.st?stName(f.st)+' · ':''}${fmt(f.kcal)} kcal · P ${fmt(f.p,1)} · K ${fmt(f.c,1)} · Y ${fmt(f.f,1)} / 100 ${basisLbl(f.basis)}${f.builtin?' · '+T('yaklaşık değer','approximate'):''}${f.est?' · '+T('tahmini değer','estimated'):''}${ES.entry?'<br>'+T('Kayıtlı değerler korunur; kütüphanedeki değişiklikler geçmişi etkilemez.','Logged values are kept; library edits do not change history.'):''}</div>
 <div class="pv" id="esPv">${pvHTML(n)}</div>
 <div class="g2" style="margin-top:14px">${fld(T('Miktar','Amount'),ninp('esQ',ES.qty,'','data-i="esQ"'))}${fld(T('Saat','Time'),`<input type="time" class="inp" id="esT" value="${esc(ES.time)}">`)}</div>
 <div class="chips" style="margin:-4px 0 12px"><button class="chip ${ES.ui<0?'on':''}" data-a="esUnit" data-v="-1">${basisLbl(f.basis)}</button>${(f.u||[]).map((u,i)=>`<button class="chip ${ES.ui===i?'on':''}" data-a="esUnit" data-v="${i}">${esc(uName(u))} <span class="xs mute">${fmt(u.a)} ${basisLbl(f.basis)}</span></button>`).join('')}</div>
 ${canCook?`<div class="li" style="margin-bottom:8px"><span class="t"><b>${T('Pişmiş halini tarttım','I weighed it cooked')}</b><span>${T(`Çiğ değerler kullanılır: pişmiş ağırlık ÷ ${fmt(f.y,2)} = çiğ miktar (yaklaşık).`,`Raw values are used: cooked weight ÷ ${fmt(f.y,2)} = raw amount (approx.).`)}</span></span>${sw(ES.cooked,'esCook')}</div>`:''}
 <div id="esAmt" class="xs mute" style="margin:-2px 0 10px">${ES.ui>=0||ES.cooked?`= ${fmt(n.amt)} ${basisLbl(f.basis)}${ES.cooked?' '+T('çiğ','raw'):''}`:''}</div>
 ${ES.onSave?'':fld(T('Öğün','Meal'),`<div class="chips">${mealsOn().map(m=>`<button class="chip ${ES.meal===m.id?'on':''}" data-a="esMeal" data-v="${m.id}">${esc(mealName(m.id))}</button>`).join('')}</div>`)}
 ${ES.onSave?'':fld(T('Not','Note'),tinp('esN',ES.note,T('İsteğe bağlı','Optional')))}
 <div class="sfoot">${ES.entry?`<button class="btn dan" data-a="esDel" aria-label="${T('Sil','Delete')}">${I('trash')}</button><button class="btn" data-a="esCopy" aria-label="${T('Kopyala','Copy')}">${I('copy')}</button>`:''}<button class="btn pri w" data-a="esSave">${ES.entry?T('Güncelle','Update'):ES.onSave?T('Tarife ekle','Add to recipe'):T('Ekle','Add')}</button></div>`}
INP.esQ=()=>{const n=esN();$('#esPv').innerHTML=pvHTML(n);const a=$('#esAmt');if(a&&(ES.ui>=0||ES.cooked))a.textContent=`= ${fmt(n.amt)} ${basisLbl(ES.food.basis)}${ES.cooked?' '+T('çiğ','raw'):''}`};
function esKeep(){const q=num(($('#esQ')||{}).value);if(!isNaN(q))ES.qty=q;if($('#esT'))ES.time=$('#esT').value;if($('#esN'))ES.note=$('#esN').value}
Object.assign(A,{
 esUnit:b=>{esKeep();const f=ES.food,v=+b.dataset.v;if(v===ES.ui)return;const oa=ES.ui>=0?f.u[ES.ui].a:1;const g=ES.qty*oa;
  if(v<0){ES.qty=r0(g);}else{ES.qty=ES.ui<0?1:r1(g/f.u[v].a)||1;ES.cooked=false}ES.ui=v;renderSheet()},
 esCook:()=>{esKeep();ES.cooked=!ES.cooked;renderSheet()},
 esMeal:b=>{esKeep();ES.meal=b.dataset.v;renderSheet()},
 favTog:b=>{const id=b.dataset.id;const L=[...(S.lib.fav||[])];const i=L.indexOf(id);if(i>=0)L.splice(i,1);else L.unshift(id);setF('lib','fav',L);if(ES)esKeep();renderSheet();toast(i>=0?T('Favorilerden çıkarıldı','Removed from favourites'):T('Favorilere eklendi','Added to favourites'))},
 esSave:()=>formOK(()=>{const q=readNum('esQ',{min:0.01,max:100000});esKeep();const f=ES.food;
  let e=mkEntry(f,q,ES.ui,ES.cooked,ES.meal,ES.time);if(f.recipe)e.recipe=true;if(f.est)e.est=true;
  if(ES.entry){const o=ES.entry;e={...e,id:o.id,name:o.name,brand:o.brand,per:clone(o.per),foodId:o.foodId,st:o.st,quick:o.quick,est:o.est,recipe:o.recipe}}
  if(ES.note)e.note=ES.note;else delete e.note;
  if(ES.onSave){ES.onSave(e);return}
  const prev=ES.entry?clone(ES.entry):null;putEntry(ES.date,e);if(f.id&&!String(f.id).startsWith('ai:')&&!ES.entry)useFood(f.id);
  closeSheet(true);toast(prev?T('Güncellendi','Updated'):T(`${fmt(entN(e).kcal)} kcal eklendi`,`${fmt(entN(e).kcal)} kcal added`),prev?()=>{putEntry(ES.date,prev);renderAll(true)}:()=>{delEntry(ES.date,e.id);renderAll(true)})}),
 esDel:()=>{const d=ES.date,e=clone(ES.entry);delEntry(d,e.id);closeSheet(true);toast(T('Kayıt silindi','Entry deleted'),()=>{putEntry(d,e);renderAll(true)})},
 esCopy:()=>{const e=ES.entry;closeSheet(true);copySheet(ES.date,[e],e.meal)}});

/* ---------- smart text entry: Claude when available, otherwise the offline parser; always reviewed ---------- */
const AI={ns:undefined,img:false,busy:false};
async function sampleNS(){if(AI.ns!==undefined)return AI.ns;try{AI.ns=window.claude&&claude.use?await claude.use('sample'):null;if(AI.ns&&AI.ns.limits){const l=await AI.ns.limits();AI.img=!!(l&&l.images)}}catch(e){AI.ns=null}const n=$('#aiNote');if(n)n.textContent=aiNote();return AI.ns}
function aiNote(){if(AI.ns===undefined)return T('Analiz motoru kontrol ediliyor…','Checking analysis engine…');return AI.ns?T('Claude ile analiz edilir (ilk kullanımda izin istenir). Hiçbir şey onayın olmadan eklenmez.','Analysed with Claude (asks permission on first use). Nothing is added without your confirmation.'):T('Bu ortamda yapay zekâ yok: metin cihazda ayrıştırılır ve kütüphanenle eşleştirilir. Eklemeden önce kontrol edersin.','No AI in this environment: text is parsed on-device and matched to your library. You review before anything is added.')}
function libDigest(){return allFoods().map(f=>`${f.id}|${fName(f)}${f.st?' ('+stName(f.st)+')':''}|${r0(f.kcal)}kcal/100${basisLbl(f.basis)}|${(f.u||[]).map(u=>uName(u)+'='+u.a).join(',')}`).join('\n')}
const AI_ITEMS_FMT=`Reply with ONLY JSON: {"meal": "breakfast"|"lunch"|"dinner"|"snack"|"pre"|"post"|null, "items": [{"text": "<the phrase>", "libId": "<id from the library or null>", "unit": "<one of that food's unit names, or g or ml>", "qty": <number>, "name": "<short food name in the user's language>", "grams": <estimated grams or ml>, "per100": {"kcal":n,"p":n,"c":n,"f":n,"fib":n}}]}. Use libId whenever a library food is a reasonable match (respect raw vs cooked). per100 must be realistic approximate values per 100 g (carbs = available carbs, fibre separate); always fill it. Never invent foods the user did not mention.`;
function aiToRows(res){const rows=[];for(const it of(res&&res.items)||[]){const f=it.libId&&foodById(it.libId);const q=+it.qty>0?+it.qty:null;const g=+it.grams>0?+it.grams:null;
  if(f){let ui=-1,qty=g||q||100;if(it.unit&&it.unit!=='g'&&it.unit!=='ml'){const i=(f.u||[]).findIndex(u=>fold(uName(u))===fold(String(it.unit)));if(i>=0&&q){ui=i;qty=q}}rows.push({src:it.text||it.name,food:f,qty,ui,ok:true,on:true})}
  else{const p=it.per100||{};const ok=[p.kcal,p.p,p.c,p.f].every(v=>isFinite(+v)&&+v>=0)&&+p.kcal<=950;
   rows.push({src:it.text||it.name,food:ok?{id:'ai:'+uid(),name:String(it.name||it.text||'?').slice(0,80),brand:'',basis:'g',kcal:+p.kcal,p:+p.p,c:+p.c,f:+p.f,fib:+p.fib||0,st:'',u:[],est:true}:null,qty:g||100,ui:-1,ok,on:ok})}}return rows}
let RV=null;  /* review state */
A.smartGo=async()=>{const txt=val('smartT');if(!txt){toast(T('Önce ne yediğini yaz','Type what you ate first'));return}
 const ns=await sampleNS();if(!ns){const p=parseMeal(txt);openReview(p.rows.map(r=>({...r,on:r.ok})),p.meal,'parser',txt);return}
 if(AI.busy)return;AI.busy=true;const btn=document.querySelector('[data-a="smartGo"]');if(btn){btn.disabled=true;btn.textContent=T('Claude düşünüyor…','Claude is thinking…')}
 try{const res=await ns.json(`You are a nutrition logging assistant. Split the user's meal description into food items and quantities.\nUser text: """${txt}"""\nUser's food library (id|name|kcal per 100|units=amount):\n${libDigest()}\n${AI_ITEMS_FMT}`,{modelTier:'default'});
  openReview(aiToRows(res),res&&res.meal,'ai',txt)}
 catch(e){const p=parseMeal(txt);openReview(p.rows.map(r=>({...r,on:r.ok})),p.meal,'parser',txt);toast(e&&e.code==='not_granted'?T('Claude izni verilmedi; çevrimdışı ayrıştırıcı kullanıldı','Claude not allowed; used the offline parser'):T('Claude yanıt veremedi; çevrimdışı ayrıştırıcı kullanıldı','Claude unavailable; used the offline parser'))}
 finally{AI.busy=false;if(btn){btn.disabled=false;btn.textContent=T('Analiz et ve kontrol et','Analyse & review')}}};
function openReview(rows,meal,engine,src){RV={rows,meal:meal&&S.core.meals.some(m=>m.id===meal)?meal:defaultMeal(),engine,src,date:UI.date};if(!rows.length){toast(T('Metinde besin bulunamadı','No foods found in the text'));return}openSheet(reviewSheet)}
function rvN(r){if(!r.food||!r.on)return{kcal:0,p:0,c:0,f:0,fib:0};const u=r.ui>=0?r.food.u[r.ui]:null;const k=r.qty*(u?u.a:1)/100;const f=r.food;return{kcal:f.kcal*k,p:f.p*k,c:f.c*k,f:f.f*k,fib:(f.fib||0)*k}}
function reviewSheet(){const tot=sumN(RV.rows.map(rvN));return`${sheetHead(T('Kontrol et ve onayla','Review & confirm'))}
 <p class="xs mute" style="margin-top:0">${RV.engine==='ai'?T('Claude tarafından ayrıştırıldı. Kütüphanende olmayanlar “tahmini” olarak işaretlenir. Miktarları kontrol et.','Parsed by Claude. Items not in your library are marked “estimated”. Check the amounts.'):RV.engine==='photo'?T('Fotoğraftan tahmin edildi; porsiyonlar yaklaşıktır. Miktarları mutlaka kontrol et.','Estimated from a photo; portions are approximate. Check every amount.'):T('Cihaz üzerinde ayrıştırıldı ve kütüphanenle eşleştirildi.','Parsed on-device and matched to your library.')}</p>
 ${RV.rows.map((r,i)=>{const n=rvN(r);const f=r.food;return`<div class="rv ${r.on?'':'off'}"><div class="row sp" style="align-items:flex-start"><div style="min-width:0;flex:1"><div class="xs faint">“${esc(r.src)}”</div>${f?`<b>${esc(fName(f))}</b>${f.est?` <span class="badge">${T('tahmini','estimated')}</span>`:''}${f.st?` <span class="xs mute">${stName(f.st)}</span>`:''}`:`<b style="color:var(--warn)">${T('Eşleşme bulunamadı','No match found')}</b>`}</div>${f?sw(r.on,'rvTog',`data-i="${i}"`):''}</div>
  ${f?`<div class="row" style="margin-top:8px;gap:6px"><div class="unit" style="flex:1"><input class="inp tn" id="rvQ${i}" data-i="rvQ" data-n="${i}" inputmode="decimal" value="${String(r1(r.qty)).replace('.',LANG==='en'?'.':',')}"></div><select class="inp" style="flex:1" data-i="rvU" data-n="${i}"><option value="-1">${basisLbl(f.basis)}</option>${(f.u||[]).map((u,j)=>`<option value="${j}" ${r.ui===j?'selected':''}>${esc(uName(u))} (${fmt(u.a)} ${basisLbl(f.basis)})</option>`).join('')}</select></div>
  <div class="row sp" style="margin-top:6px"><span class="sm tn" id="rvK${i}"><b>${fmt(n.kcal)} kcal</b> · P ${fmt(n.p)} · K ${fmt(n.c)} · Y ${fmt(n.f)}</span><button class="lnk sm" data-a="rvSwap" data-i="${i}">${T('Değiştir','Change')}</button></div>`:`<div class="row" style="margin-top:8px"><button class="btn sm w" data-a="rvSwap" data-i="${i}">${I('search')}${T('Besin seç','Choose food')}</button><button class="btn sm" data-a="rvDrop" data-i="${i}">${I('trash')}</button></div>`}</div>`}).join('')}
 ${fld(T('Öğün','Meal'),`<div class="chips">${mealsOn().map(m=>`<button class="chip ${RV.meal===m.id?'on':''}" data-a="rvMeal" data-v="${m.id}">${esc(mealName(m.id))}</button>`).join('')}</div>`)}
 <div class="pv" id="rvTot">${pvHTML(tot)}</div>
 <div class="sfoot"><button class="btn" data-a="closeSheet">${T('Vazgeç','Cancel')}</button><button class="btn pri w" data-a="rvSave">${T(`${RV.rows.filter(r=>r.on&&r.food).length} kaydı ekle`,`Add ${RV.rows.filter(r=>r.on&&r.food).length} entries`)}</button></div>`}
INP.rvQ=el=>{const r=RV.rows[+el.dataset.n];const q=num(el.value);r.qty=isNaN(q)||q<0?0:q;const n=rvN(r);const k=$('#rvK'+el.dataset.n);if(k)k.innerHTML=`<b>${fmt(n.kcal)} kcal</b> · P ${fmt(n.p)} · K ${fmt(n.c)} · Y ${fmt(n.f)}`;$('#rvTot').innerHTML=pvHTML(sumN(RV.rows.map(rvN)))};
INP.rvU=el=>{const r=RV.rows[+el.dataset.n];const v=+el.value;const oa=r.ui>=0?r.food.u[r.ui].a:1;const g=r.qty*oa;r.ui=v;r.qty=v<0?r0(g):(r1(g/r.food.u[v].a)||1);renderSheet()};
Object.assign(A,{rvTog:b=>{const r=RV.rows[+b.dataset.i];r.on=!r.on;renderSheet()},rvMeal:b=>{RV.meal=b.dataset.v;renderSheet()},rvDrop:b=>{RV.rows.splice(+b.dataset.i,1);if(!RV.rows.length)closeSheet();else renderSheet()},
 rvSwap:b=>{const i=+b.dataset.i;openFoodPicker(RV.date,RV.meal,'replace',f=>{const r=RV.rows[i];r.food=f;r.ui=(f.u||[]).length?0:-1;r.qty=r.ui>=0?1:100;r.on=true;r.ok=true})},
 rvSave:()=>{const ok=RV.rows.filter(r=>r.on&&r.food&&r.qty>0);if(!ok.length){toast(T('Eklenecek kayıt yok','Nothing to add'));return}const ids=[];const t=RV.date===today()?hm():'12:00';
  for(const r of ok){const e=mkEntry(r.food,r.qty,r.ui,false,RV.meal,t);if(r.food.est)e.est=true;if(r.food.recipe)e.recipe=true;putEntry(RV.date,e);ids.push(e.id);if(!r.food.est)useFood(r.food.id)}
  const d=RV.date;closeSheet(true);const tA=$('#smartT');if(tA)tA.value='';toast(T(`${ids.length} kayıt eklendi`,`${ids.length} entries added`),()=>{ids.forEach(id=>delEntry(d,id));renderAll(true)})}});

/* ---------- photo / label analysis (optional, explicit consent) ---------- */
function photoSheet(){const can=AI.ns&&AI.img;return`${sheetHead(T('Fotoğrafla analiz','Photo analysis'))}
 ${can?`<p class="sm mute" style="margin-top:0">${T('Seçtiğin fotoğraf yalnızca “Analiz et”e bastığında, küçültülerek Claude’a gönderilir ve FORGE’da saklanmaz. Sonuçlar tahminidir; eklemeden önce kontrol edersin.','The photo you pick is sent to Claude, downscaled, only when you tap “Analyse”, and is not stored by FORGE. Results are estimates; you review before adding.')}</p>
 <div class="seg" style="margin-bottom:12px"><button class="${(PH.mode||'meal')==='meal'?'on':''}" data-a="phMode" data-v="meal">${T('Yemek tabağı','Meal photo')}</button><button class="${PH.mode==='label'?'on':''}" data-a="phMode" data-v="label">${T('Besin etiketi','Nutrition label')}</button></div>
 <label class="btn w" style="margin-bottom:10px">${I('cam')}${PH.blob?T('Başka fotoğraf seç','Pick another photo'):T('Fotoğraf seç / çek','Pick / take photo')}<input type="file" accept="image/*" data-i="phFile" hidden></label>
 ${PH.url?`<img src="${PH.url}" alt="" style="width:100%;max-height:260px;object-fit:contain;border-radius:14px;background:var(--s1)">`:''}
 <div class="sfoot"><button class="btn pri w" data-a="phGo" ${PH.blob&&!AI.busy?'':'disabled'}>${AI.busy?T('Analiz ediliyor…','Analysing…'):T('Analiz et','Analyse')}</button></div>`
 :`<p class="sm mute" style="margin-top:0">${AI.ns===undefined?T('Kontrol ediliyor…','Checking…'):T('Bu ortamda görsel analiz kullanılamıyor. Etiketteki 100 g değerlerini “Yeni besin” formuna girerek kendi besinini oluşturabilirsin.','Image analysis is not available here. Enter the per-100 g label values in the “New food” form instead.')}</p><div class="sfoot"><button class="btn pri w" data-a="newFood">${I('plus')}${T('Yeni besin','New food')}</button></div>`}`}
let PH={mode:'meal',blob:null,url:null};
A.photoSheet=async()=>{PH={mode:'meal',blob:null,url:null};openSheet(photoSheet);await sampleNS();renderSheet()};
A.phMode=b=>{PH.mode=b.dataset.v;renderSheet()};
INP.phFile=async el=>{const f=el.files&&el.files[0];if(!f)return;try{PH.blob=await shrinkImage(f,1280,.82);if(PH.url)URL.revokeObjectURL(PH.url);PH.url=URL.createObjectURL(PH.blob);renderSheet()}catch(e){toast(T('Fotoğraf okunamadı','Could not read the photo'))}};
function shrinkImage(file,max,q){return new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/jpeg',q)};img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};img.src=u})}
A.phGo=async()=>{if(!PH.blob||AI.busy)return;const ns=await sampleNS();if(!ns)return;AI.busy=true;renderSheet();
 try{if(PH.mode==='label'){const r=await ns.json(`Read this nutrition facts label. Reply with ONLY JSON: {"name": "<product name if visible or empty>", "brand": "<brand or empty>", "basis": "g"|"ml", "per100": {"kcal":n,"p":n,"c":n,"f":n,"fib":n}, "serving": {"name":"<serving name or empty>","amount":<g or ml or null>}}. Values per 100 g/ml exactly as printed; carbs = total carbohydrate as printed (EU labels list fibre separately). If a value is not visible use null.`,{images:[PH.blob],modelTier:'default'});
   closeSheet();const p=r&&r.per100||{};openFoodForm({name:r&&r.name||'',brand:r&&r.brand||'',basis:r&&r.basis==='ml'?'ml':'g',kcal:p.kcal,p:p.p,c:p.c,f:p.f,fib:p.fib,st:'',u:r&&r.serving&&+r.serving.amount>0?[{n:r.serving.name||T('porsiyon','serving'),a:+r.serving.amount}]:[],fromLabel:true})}
  else{const r=await ns.json(`Identify the foods in this meal photo and estimate portion sizes.\nUser's food library (id|name|kcal per 100|units=amount):\n${libDigest()}\n${AI_ITEMS_FMT}`,{images:[PH.blob],modelTier:'default'});
   closeSheet();openReview(aiToRows(r),r&&r.meal,'photo','')}}
 catch(e){toast(e&&e.code==='not_granted'?T('Claude izni verilmedi','Claude permission not given'):T('Analiz başarısız oldu','Analysis failed'))}
 finally{AI.busy=false;if(sheetStack.length)renderSheet()}};

/* ---------- custom food form ---------- */
let FF=null;
function openFoodForm(f){FF=f?clone(f):{name:'',brand:'',basis:'g',st:'',u:[],y:null};if(!FF.u)FF.u=[];openSheet(foodFormSheet)}
function foodFormSheet(){const f=FF;const v=x=>x==null||x===''?'':x;return`${sheetHead(f.id?T('Besini düzenle','Edit food'):T('Yeni besin','New food'))}
 ${f.fromLabel?`<p class="sm" style="margin-top:0;color:var(--warn)">${T('Etiketten okunan değerler. Kaydetmeden önce kontrol et.','Values read from the label. Check before saving.')}</p>`:''}
 ${fld(T('Ad','Name'),tinp('ffN',f.name||fName(f),T('Örn: Proteinli yoğurt','e.g. Protein yoghurt')))}${fld(T('Marka (ops.)','Brand (opt.)'),tinp('ffB',f.brand))}
 <div class="g2">${fld(T('Değerler','Values per'),`<div class="seg"><button class="${f.basis!=='ml'?'on':''}" data-a="ffBasis" data-v="g">100 g</button><button class="${f.basis==='ml'?'on':''}" data-a="ffBasis" data-v="ml">100 ml</button></div>`)}
 ${fld(T('Durum','State'),`<div class="seg"><button class="${!f.st?'on':''}" data-a="ffSt" data-v="">–</button><button class="${f.st==='raw'?'on':''}" data-a="ffSt" data-v="raw">${T('Çiğ','Raw')}</button><button class="${f.st==='cooked'?'on':''}" data-a="ffSt" data-v="cooked">${T('Pişmiş','Cooked')}</button></div>`)}</div>
 <div class="g2">${fld('kcal',ninp('ffK',v(f.kcal),'kcal','data-i="ffChk"'))}${fld('Protein',ninp('ffP',v(f.p),'g','data-i="ffChk"'))}${fld(T('Karbonhidrat','Carbs'),ninp('ffC',v(f.c),'g','data-i="ffChk"'))}${fld(T('Yağ','Fat'),ninp('ffF',v(f.f),'g','data-i="ffChk"'))}${fld(T('Lif','Fibre'),ninp('ffL',v(f.fib),'g','data-i="ffChk"'))}
 ${f.st==='raw'?fld(T('Pişince ağırlık oranı','Cooked/raw weight ratio'),ninp('ffY',v(f.y),'×')):''}</div>
 <div id="ffWarn" class="xs" style="margin:-4px 0 12px;color:var(--warn)">${ffWarn()}</div>
 <div class="lbl" style="margin-bottom:6px">${T('Porsiyon birimleri','Serving units')}</div>
 ${f.u.map((u,i)=>`<div class="row" style="margin-bottom:8px"><input class="inp" id="ffUn${i}" value="${esc(uName(u))}" placeholder="${T('adet, dilim, ölçek…','piece, slice, scoop…')}" style="flex:1.3"><div class="unit" style="flex:1">${`<input class="inp tn" id="ffUa${i}" inputmode="decimal" value="${u.a}">`}<span>${basisLbl(f.basis)}</span></div><button class="ibtn" data-a="ffUDel" data-v="${i}">${I('x')}</button></div>`).join('')}
 <button class="btn sm ghost" data-a="ffUAdd" style="margin-bottom:12px">${I('plus')}${T('Birim ekle','Add unit')}</button>
 <div class="sfoot">${f.id&&!f.builtin?`<button class="btn dan" data-a="ffDel">${I('trash')}</button>`:''}<button class="btn pri w" data-a="ffSave">${T('Kaydet','Save')}</button></div>`}
function ffWarn(){const g=id=>num(($('#'+id)||{}).value);const k=$('#ffK')?g('ffK'):+FF.kcal,p=$('#ffK')?g('ffP'):+FF.p,c=$('#ffK')?g('ffC'):+FF.c,f=$('#ffK')?g('ffF'):+FF.f,fb=$('#ffK')?g('ffL'):+FF.fib;
 if([k,p,c,f].some(x=>isNaN(x)))return'';const m=p*4+c*4+f*9+(isNaN(fb)?0:fb*2);if(Math.abs(m-k)>Math.max(15,k*.12))return T(`Makrolardan hesaplanan ≈ ${r0(m)} kcal, girilen ${r0(k)} kcal. Etiketi kontrol et (alkol, şeker alkolleri veya yuvarlama farkı olabilir).`,`Macros give ≈ ${r0(m)} kcal vs ${r0(k)} kcal entered. Check the label (alcohol, polyols or rounding).`);return''}
INP.ffChk=()=>{const w=$('#ffWarn');if(w)w.textContent=ffWarn()};
function ffKeep(){const f=FF;f.name=val('ffN');f.brand=val('ffB');for(const[k,id]of[['kcal','ffK'],['p','ffP'],['c','ffC'],['f','ffF'],['fib','ffL'],['y','ffY']]){const el=$('#'+id);if(el){const x=num(el.value);f[k]=isNaN(x)?(el.value.trim()===''?null:f[k]):x}}
 f.u=f.u.map((u,i)=>({n:val('ffUn'+i),a:num(val('ffUa'+i))}))}
Object.assign(A,{newFood:()=>{const q=UI.libQ;openFoodForm({name:q||'',brand:'',basis:'g',st:'',u:[]})},ffBasis:b=>{ffKeep();FF.basis=b.dataset.v;renderSheet()},ffSt:b=>{ffKeep();FF.st=b.dataset.v;renderSheet()},
 ffUAdd:()=>{ffKeep();FF.u.push({n:'',a:''});renderSheet()},ffUDel:b=>{ffKeep();FF.u.splice(+b.dataset.v,1);renderSheet()},
 ffSave:()=>formOK(()=>{const name=val('ffN');if(!name){$('#ffN').classList.add('err');toast(T('Bir ad gir','Enter a name'));return}
  const k=readNum('ffK',{max:950}),p=readNum('ffP',{max:100}),c=readNum('ffC',{max:100}),f=readNum('ffF',{max:100}),fib=readNum('ffL',{opt:true,max:100})||0;if(p+c+f>101){toast(T('100 g için makro toplamı 100 g’ı aşamaz','Macros cannot exceed 100 g per 100 g'));return}
  const y=$('#ffY')?readNum('ffY',{opt:true,min:.2,max:6}):null;const u=[];FF.u.forEach((x,i)=>{const n=val('ffUn'+i);const a=readNum('ffUa'+i,{opt:true,min:.1,max:5000});if(n&&a)u.push({n,a})});
  const isNew=!FF.id||FF.builtin;const food={id:isNew?'f_'+uid():FF.id,name,brand:val('ffB'),basis:FF.basis==='ml'?'ml':'g',st:FF.st||'',kcal:k,p,c,f,fib,u,y:FF.st==='raw'?y:null,created:FF.created||Date.now()};
  const L=S.lib.foods.filter(x=>x.id!==food.id);L.unshift(food);setF('lib','foods',L);
  if(FF.builtin){setF('lib','hidden',[...new Set([...(S.lib.hidden||[]),FF.id])])}
  closeSheet();toast(isNew?T('Besin kütüphaneye eklendi','Food added to library'):T('Besin güncellendi; geçmiş kayıtlar değişmez','Food updated; past entries unchanged'));
  if(sheetStack.length&&sheetStack[sheetStack.length-1]!==foodFormSheet)renderSheet()}),
 ffDel:()=>{const id=FF.id;confirmSheet(T('Besini sil','Delete food'),T('Besin kütüphaneden kaldırılır. Geçmiş kayıtlar etkilenmez.','The food is removed from your library. Past entries are not affected.'),T('Sil','Delete'),()=>{const L=S.lib.foods.map(x=>x.id===id?{...x,del:true}:x);setF('lib','foods',L);closeSheet()})}});

/* ---------- library tab ---------- */
function libView(){const q=UI.libQ;return`<div class="unit" style="margin-bottom:10px"><input class="inp" id="lbQ" data-i="lbQ" placeholder="${T('Besin ara…','Search foods…')}" value="${esc(q)}"><span>${I('search')}</span></div>
 <div class="chips" style="margin-bottom:10px">${[['recent',T('Son','Recent')],['freq',T('Sık','Frequent')],['fav',T('Favori','Favourites')],['all',T('Tümü','All')],['mine',T('Kişisel','Custom')]].map(([k,l])=>`<button class="chip ${UI.libTab===k?'on':''}" data-a="lbTab" data-v="${k}">${l}</button>`).join('')}</div>
 <div class="row" style="margin-bottom:12px"><button class="btn w pri" data-a="newFood">${I('plus')}${T('Yeni besin','New food')}</button><button class="btn w" data-a="photoSheet">${I('cam')}${T('Etiket oku','Scan label')}</button></div>
 <div class="card" id="lbList">${libList()}</div><p class="xs faint">${T('Hazır besin değerleri yaklaşıktır (100 g/ml başına; karbonhidrat lif hariç). Çiğ ve pişmiş haller ayrı tutulur. Bir hazır besini düzenlersen kişisel kopyası oluşturulur.','Built-in values are approximate (per 100 g/ml; carbs exclude fibre). Raw and cooked are kept separate. Editing a built-in food creates your own copy.')}</p>`}
function libList(){let L;if(UI.libTab==='mine'&&!UI.libQ)L=S.lib.foods.filter(f=>!f.del);else L=foodList().filter(f=>!f.recipe);if(!L.length)return empty('food',T('Burada henüz besin yok','No foods here yet'),T('Kendi besinlerini etiketteki 100 g değerleriyle ekleyebilirsin.','Add your own foods using per-100 g label values.'));
 return L.slice(0,120).map(f=>foodRow(f,'libFood')).join('')}
INP.lbQ=el=>{UI.libQ=el.value;const L=$('#lbList');if(L)L.innerHTML=libList()};
A.lbTab=b=>{UI.libTab=b.dataset.v;saveUI();renderView()};
A.libFood=b=>{const f=getFood(b.dataset.id);if(!f)return;openSheet(()=>`${sheetHead(esc(fName(f)))}<div class="pv">${pvHTML({kcal:f.kcal,p:f.p,c:f.c,f:f.f,fib:f.fib||0})}</div><div class="xs mute" style="margin:8px 0 12px">100 ${basisLbl(f.basis)}${f.st?' · '+stName(f.st):''}${f.y?' · '+T('pişince ×','cooked ×')+fmt(f.y,2):''}${f.builtin?' · '+T('yaklaşık değer','approximate'):''}${(f.u||[]).length?' · '+(f.u.map(u=>uName(u)+' = '+fmt(u.a)+' '+basisLbl(f.basis)).join(', ')):''}</div>
 <button class="li" data-a="libLog" data-id="${esc(f.id)}">${I('plus')}<span class="t"><b>${T('Bugüne ekle','Log it')}</b></span></button><button class="li" data-a="favTog" data-id="${esc(f.id)}">${I('star')}<span class="t"><b>${isFav(f.id)?T('Favorilerden çıkar','Remove favourite'):T('Favorilere ekle','Add to favourites')}</b></span></button>
 <button class="li" data-a="libEdit" data-id="${esc(f.id)}">${I('edit')}<span class="t"><b>${f.builtin?T('Kopyala ve düzenle','Copy & edit'):T('Düzenle','Edit')}</b></span></button>${f.builtin?`<button class="li" data-a="libHide" data-id="${esc(f.id)}">${I('x')}<span class="t"><b>${T('Listede gizle','Hide from list')}</b></span></button>`:''}`)};
Object.assign(A,{libLog:b=>{const f=getFood(b.dataset.id);closeSheet();openEntrySheet({food:f,date:UI.date,meal:defaultMeal()})},libEdit:b=>{const f=getFood(b.dataset.id);closeSheet();openFoodForm({...clone(f),name:fName(f),u:(f.u||[]).map(u=>({n:uName(u),a:u.a}))})},
 libHide:b=>{const id=b.dataset.id;setF('lib','hidden',[...new Set([...(S.lib.hidden||[]),id])]);closeSheet();toast(T('Gizlendi','Hidden'),()=>{setF('lib','hidden',(S.lib.hidden||[]).filter(x=>x!==id));renderAll(true)})}});

/* ---------- recipes & meal templates ---------- */
let RD=null;
function recipesView(){const L=S.lib.recipes.filter(r=>!r.del);let h=`<button class="btn pri w" data-a="newRecipe" style="margin-bottom:12px">${I('plus')}${T('Yeni tarif / şablon','New recipe / template')}</button>`;
 if(!L.length)return h+`<div class="card">${empty('book',T('Henüz tarif yok','No recipes yet'),T('Sık yaptığın yemekleri veya öğünleri bir kez oluştur, sonra tek dokunuşla ekle. Toplam ve porsiyon başı değerler otomatik hesaplanır.','Build dishes or meals you repeat once, then add them in one tap. Totals and per-serving values are calculated for you.'))}</div>`;
 return h+`<div class="card">${L.map(r=>{const n=recipeTot(r);const k=1/(r.servings||1);return`<div class="ent"><button class="t" data-a="editRecipe" data-id="${r.id}" style="text-align:left"><b>${esc(r.name)}</b><span>${r.servings||1} ${T('porsiyon','servings')} · ${T('porsiyon','serving')}: ${fmt(n.kcal*k)} kcal · P ${fmt(n.p*k)} g</span></button><button class="btn sm" data-a="logRecipe" data-id="${r.id}">${I('plus')}</button></div>`}).join('')}</div>`}
function addRecipeToDay(id,date,meal,servings=1){const r=S.lib.recipes.find(x=>x.id===id);if(!r)return;openEntrySheet({food:recipeAsFood(r),date,meal,qty:servings,ui:0})}
Object.assign(A,{newRecipe:()=>{RD={id:null,name:'',servings:1,weight:null,items:[],note:''};openSheet(recipeSheet)},editRecipe:b=>{RD=clone(S.lib.recipes.find(r=>r.id===b.dataset.id));openSheet(recipeSheet)},logRecipe:b=>addRecipeToDay(b.dataset.id,UI.date,defaultMeal(),1)});
function recipeSheet(){const n=recipeTot(RD);const W=recipeWeight(RD);const sv=RD.servings||1;return`${sheetHead(RD.id?T('Tarifi düzenle','Edit recipe'):T('Yeni tarif','New recipe'))}
 ${fld(T('Ad','Name'),tinp('rdN',RD.name,T('Örn: Tavuklu bulgur','e.g. Chicken bulgur')))}<div class="g2">${fld(T('Porsiyon sayısı','Servings'),ninp('rdS',sv,''))}${fld(T('Pişmiş toplam ağırlık (ops.)','Cooked total weight (opt.)'),ninp('rdW',RD.weight,'g'))}</div>
 <div class="lbl">${T('Malzemeler','Ingredients')}</div>${RD.items.length?RD.items.map((e,i)=>`<div class="ent"><span class="t"><b>${esc(e.name)}</b><span>${fmt(e.qty,1)} ${esc(e.unit)}${e.unit!=='g'&&e.unit!=='ml'?` (${fmt(e.amt)} ${e.basis})`:''}${e.cooked?' · '+T('pişmiş tartıldı','weighed cooked'):''} · ${fmt(entN(e).kcal)} kcal</span></span><button class="ibtn" data-a="rdDel" data-v="${i}">${I('x')}</button></div>`).join(''):`<div class="sm mute" style="padding:8px 0">${T('Malzeme ekle','Add ingredients')}</div>`}
 <button class="btn sm ghost" data-a="rdAdd" style="margin:8px 0 14px">${I('plus')}${T('Malzeme ekle','Add ingredient')}</button>
 <div class="lbl">${T('Toplam','Total')} · ${fmt(W)} g${RD.weight?'':' '+T('(çiğ malzemelerin toplamı)','(sum of ingredients)')}</div><div class="pv" style="margin-bottom:8px">${pvHTML(n)}</div>
 <div class="lbl">${T('Porsiyon başı','Per serving')} · ${fmt(W/sv)} g</div><div class="pv">${pvHTML({kcal:n.kcal/sv,p:n.p/sv,c:n.c/sv,f:n.f/sv,fib:n.fib/sv})}</div>
 <div class="sfoot">${RD.id?`<button class="btn dan" data-a="rdDelete">${I('trash')}</button>`:''}<button class="btn pri w" data-a="rdSave">${T('Kaydet','Save')}</button></div>`}
function rdKeep(){RD.name=val('rdN');const s=num(val('rdS'));if(s>0)RD.servings=s;const w=num(val('rdW'));RD.weight=w>0?w:null}
Object.assign(A,{rdAdd:()=>{rdKeep();openFoodPicker(UI.date,null,'recipe')},rdDel:b=>{rdKeep();RD.items.splice(+b.dataset.v,1);renderSheet()},
 rdSave:()=>formOK(()=>{rdKeep();if(!RD.name){$('#rdN').classList.add('err');toast(T('Tarife bir ad ver','Name the recipe'));return}if(!RD.items.length){toast(T('En az bir malzeme ekle','Add at least one ingredient'));return}
  readNum('rdS',{min:.1,max:100});readNum('rdW',{opt:true,min:1,max:50000});const r={...RD,id:RD.id||uid(),u:Date.now()};const L=S.lib.recipes.filter(x=>x.id!==r.id);L.unshift(r);setF('lib','recipes',L);closeSheet();toast(T('Tarif kaydedildi','Recipe saved'))}),
 rdDelete:()=>{const id=RD.id;confirmSheet(T('Tarifi sil','Delete recipe'),T('Geçmiş kayıtlar etkilenmez.','Past entries are not affected.'),T('Sil','Delete'),()=>{setF('lib','recipes',S.lib.recipes.map(r=>r.id===id?{...r,del:true}:r));closeSheet(true)})}});

/* ---------- targets ---------- */
let TG=null;
function targetsView(){if(!TG)TG=clone(S.core.targets);const types=TG.mode==='same'?[['base',T('Tüm günler','All days')]]:[['train',T(DTN.train[0],DTN.train[1])],['rest',T(DTN.rest[0],DTN.rest[1])],['tennis',T(DTN.tennis[0],DTN.tennis[1])]];
 return`<div class="card"><div class="lbl" style="margin-bottom:8px">${T('Hedef modu','Target mode')}</div><div class="seg"><button class="${TG.mode==='same'?'on':''}" data-a="tgMode" data-v="same">${T('Her gün aynı','Same every day')}</button><button class="${TG.mode!=='same'?'on':''}" data-a="tgMode" data-v="split">${T('Gün türüne göre','By day type')}</button></div>
 <p class="xs mute" style="margin-bottom:0">${T('Değişiklikler bugünden itibaren geçerlidir. Geçmiş günler kayıt anındaki hedefleri korur.','Changes apply from today. Past days keep the targets they were logged with.')}</p></div>
 ${types.map(([k,l])=>{const t=TG[k];const mk=macroKcal(t);const dif=mk-t.kcal;return`<div class="card"><div class="ch"><h3>${l}</h3></div><div class="g2">${fld('kcal',ninp(`tg_${k}_kcal`,t.kcal,'kcal','data-i="tgChk"'))}${fld('Protein',ninp(`tg_${k}_p`,t.p,'g','data-i="tgChk"'))}${fld(T('Karbonhidrat','Carbs'),ninp(`tg_${k}_c`,t.c,'g','data-i="tgChk"'))}${fld(T('Yağ','Fat'),ninp(`tg_${k}_f`,t.f,'g','data-i="tgChk"'))}${fld(T('Lif min','Fibre min'),ninp(`tg_${k}_fibMin`,t.fibMin,'g'))}${fld(T('Lif max','Fibre max'),ninp(`tg_${k}_fibMax`,t.fibMax,'g'))}${fld(T('Su min','Water min'),ninp(`tg_${k}_watMin`,t.watMin,'ml'))}${fld(T('Su max','Water max'),ninp(`tg_${k}_watMax`,t.watMax,'ml'))}</div>
  <div class="sm" id="tgw_${k}" style="color:${Math.abs(dif)>40?'var(--warn)':'var(--mute)'}">${tgMsg(t)}</div><div class="row" style="margin-top:8px"><button class="btn sm ghost" data-a="tgFix" data-k="${k}">${T('Karbonhidratı kaloriye göre ayarla','Fit carbs to calories')}</button></div></div>`}).join('')}
 <button class="btn pri w" data-a="tgSave">${T('Hedefleri kaydet','Save targets')}</button>`}
function tgMsg(t){const mk=macroKcal(t);const dif=mk-t.kcal;return T(`Makrolardan: ${fmt(mk)} kcal (P ${fmt(t.p*4)} + K ${fmt(t.c*4)} + Y ${fmt(t.f*9)}). ${Math.abs(dif)>40?`Toplam kaloriden ${fmt(Math.abs(dif))} kcal ${dif>0?'fazla':'az'}.`:'Toplamla uyumlu.'}`,`From macros: ${fmt(mk)} kcal (P ${fmt(t.p*4)} + C ${fmt(t.c*4)} + F ${fmt(t.f*9)}). ${Math.abs(dif)>40?`${fmt(Math.abs(dif))} kcal ${dif>0?'above':'below'} the total.`:'Consistent with total.'}`)}
function tgRead(strict){const keys=TG.mode==='same'?['base']:['train','rest','tennis'];for(const k of keys)for(const f of['kcal','p','c','f','fibMin','fibMax','watMin','watMax']){const id=`tg_${k}_${f}`;if(!$('#'+id))continue;
  if(strict)TG[k][f]=readNum(id,{min:f==='kcal'?800:0,max:f.startsWith('wat')?10000:f==='kcal'?8000:1000});else{const v=num(val(id));if(!isNaN(v)&&v>=0)TG[k][f]=v}}}
INP.tgChk=el=>{tgRead(false);const k=el.id.split('_')[1];const w=$('#tgw_'+k);if(w){w.textContent=tgMsg(TG[k]);w.style.color=Math.abs(macroKcal(TG[k])-TG[k].kcal)>40?'var(--warn)':'var(--mute)'}};
Object.assign(A,{tgMode:b=>{tgRead(false);const m=b.dataset.v;if(m==='same')TG.mode='same';else{if(TG.mode==='same'){for(const k of['train','rest','tennis'])if(canon(TG[k])===canon(S.core.targets[k]))TG[k]={...TG[k]}}TG.mode='split'}renderView()},
 tgFix:b=>{tgRead(false);const t=TG[b.dataset.k];t.c=Math.max(0,r0((t.kcal-t.p*4-t.f*9)/4));renderView()},
 tgSave:()=>formOK(()=>{tgRead(true);const keys=TG.mode==='same'?['base']:['train','rest','tennis'];for(const k of keys){const t=TG[k];if(t.fibMin>t.fibMax||t.watMin>t.watMax){toast(T('Min değer max değerden büyük olamaz','Min cannot exceed max'));return}}
  const prev=clone(S.core.targets);core('targets',clone(TG));TG=null;renderView();toast(T('Hedefler kaydedildi','Targets saved'),()=>{core('targets',prev);TG=null;renderAll(true)})})});
