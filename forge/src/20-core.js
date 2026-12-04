/* ================= utils ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r1=x=>Math.round(x*10)/10,r0=x=>Math.round(x);
const pad=n=>String(n).padStart(2,'0');
const dk=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return dk(d)};
const diffD=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const today=()=>dk();
const hm=(d=new Date())=>`${pad(d.getHours())}:${pad(d.getMinutes())}`;
let _lt=0;const now=()=>{_lt=Math.max(Date.now(),_lt+1);return _lt};
function num(v){if(v==null)return NaN;if(typeof v==='number')return v;const s=String(v).trim().replace(/\s/g,'').replace(',','.');if(s==='')return NaN;return /^-?\d*\.?\d+$/.test(s)?parseFloat(s):NaN}
const fmt=(x,d=0)=>x==null||isNaN(x)?'–':Number(x).toLocaleString(LANG==='en'?'en-US':'tr-TR',{maximumFractionDigits:d,minimumFractionDigits:0});
const loc=()=>LANG==='en'?'en-US':'tr-TR';
const fDate=(k,o={weekday:'long',day:'numeric',month:'long'})=>pd(k).toLocaleDateString(loc(),o);
const fShort=k=>pd(k).toLocaleDateString(loc(),{day:'numeric',month:'short'});
const clock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${pad(m)}:${pad(x)}`:`${m}:${pad(x)}`};
function canon(o){if(o===null||typeof o!=='object')return JSON.stringify(o);if(Array.isArray(o))return'['+o.map(canon).join(',')+']';return'{'+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}'}

/* ================= units ================= */
const U={w:()=>S.core.settings.units.w,l:()=>S.core.settings.units.l};
const kgOut=kg=>kg==null?null:U.w()==='lb'?kg*2.20462:kg;
const kgIn=v=>U.w()==='lb'?v/2.20462:v;
const cmOut=c=>c==null?null:U.l()==='in'?c/2.54:c;
const cmIn=v=>U.l()==='in'?v*2.54:v;
const wU=()=>U.w(),lU=()=>U.l();

/* ================= state ================= */
const LS='forge:v1';
function blankFD(){return{_fu:{}}}
function defaultCore(){return{v:SCHEMA,_fu:{},
 profile:{name:'',height:176,weight0:75.5,goal:'recomp',goalText:'Düşük yağ oranı, düz karın, atletik ve belirgin kaslı fizik',priority:['biceps','triceps','fdelt','sdelt','chest'],freq:3.5,pattern:T('Bir gün spor, bir gün dinlenme','Train every other day'),sport:T('Tenis','Tennis'),activity:'desk',stepsMin:8000,stepsMax:10000,sleepMin:7,sleepMax:9},
 settings:{lang:'tr',theme:'system',accent:ACCENTS[0],units:{w:'kg',l:'cm'},restC:150,restI:90,indirect:.5,incC:2.5,incI:1,autoRest:true,sound:true,weekStart:1},
 targets:{mode:'same',base:{...TGT0},train:{...TGT0,kcal:2350,c:290},rest:{...TGT0,kcal:2100,c:230},tennis:{...TGT0,kcal:2400,c:300}},
 meals:MEALS0.map(([id,tr,en])=>({id,tr,en,on:true})),
 modules:{water:true,creatine:true,supps:true,steps:true,sleep:true,tennis:true,cardio:true,habits:true,notes:true,recovery:true,photos:true},
 dash:DASH0.map(k=>({k,on:true})),
 musT:{...MUS_TARGET0},
 supps:[{id:'s_d3',n:'D3 vitamini'},{id:'s_omega',n:'Omega-3'}],
 habits:[{id:'h_stretch',n:T('Esneme','Stretching')}],
 cycle:{prog:'p_fullbody',next:null},
 creatineDose:5,resetAt:0}}
function defaultLib(){return{v:SCHEMA,_fu:{},foods:[],recipes:[],fav:[],use:{},ex:[],hidden:[]}}
function defaultPrograms(){return{v:SCHEMA,_fu:{},list:[startProgram()]}}
let S={core:defaultCore(),lib:defaultLib(),programs:defaultPrograms(),active:{u:0,w:null},days:{},workouts:{}};
const dirty=new Set();
const LOC={ok:true,err:null,bytes:0,savedAt:0};

/* ================= migrations ================= */
function migrateCore(c){c=c||{};const d=defaultCore();const o={...d,...c,_fu:c._fu||{}};
 o.profile={...d.profile,...(c.profile||{})};o.settings={...d.settings,...(c.settings||{}),units:{...d.settings.units,...((c.settings||{}).units||{})}};
 o.targets={...d.targets,...(c.targets||{})};for(const k of['base','train','rest','tennis'])o.targets[k]={...TGT0,...(o.targets[k]||{})};
 o.modules={...d.modules,...(c.modules||{})};o.musT={...d.musT,...(c.musT||{})};
 const dk_=new Set((o.dash||[]).map(x=>x.k));o.dash=(o.dash||[]).filter(x=>DASHN[x.k]);for(const k of DASH0)if(!dk_.has(k))o.dash.push({k,on:true});
 if(!Array.isArray(o.meals)||!o.meals.length)o.meals=d.meals;o.cycle={...d.cycle,...(c.cycle||{})};o.v=SCHEMA;return o}
function migrateLib(l){const d=defaultLib();l=l||{};return{...d,...l,_fu:l._fu||{},v:SCHEMA}}
function migratePrograms(p){p=p||{};const o={...defaultPrograms(),...p,_fu:p._fu||{},v:SCHEMA};if(!Array.isArray(o.list))o.list=[];return o}
function migrateDay(d){d=d||{};d._fu=d._fu||{};d.e=d.e||{};return d}
function migrateAll(){S.core=migrateCore(S.core);S.lib=migrateLib(S.lib);S.programs=migratePrograms(S.programs);for(const k in S.days)S.days[k]=migrateDay(S.days[k]);S.active=S.active||{u:0,w:null}}

/* ================= local persistence ================= */
function loadLocal(){try{const raw=localStorage.getItem(LS);if(!raw)return false;const o=JSON.parse(raw);if(!o||!o.S)return false;
  S={...S,...o.S};(o.dirty||[]).forEach(k=>dirty.add(k));LOC.bytes=raw.length;LOC.savedAt=o.at||0;return true}catch(e){LOC.ok=false;LOC.err=String(e&&e.name||e);return false}}
let lsT=0;
function saveLocal(now_=false){clearTimeout(lsT);const go=()=>{try{const raw=JSON.stringify({S,dirty:[...dirty],at:Date.now(),schema:SCHEMA});localStorage.setItem(LS,raw);LOC.ok=true;LOC.err=null;LOC.bytes=raw.length;LOC.savedAt=Date.now()}catch(e){LOC.ok=false;LOC.err=e&&e.name==='QuotaExceededError'?'quota':String(e&&e.name||e)}renderStatusDot()};if(now_)go();else lsT=setTimeout(go,150)}
window.addEventListener('pagehide',()=>saveLocal(true));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){saveLocal(true);flush()}});

/* ================= document access ================= */
const isFD=k=>k==='core'||k==='lib'||k==='programs'||k.startsWith('d:');
function getDoc(k){if(k==='core'||k==='lib'||k==='programs'||k==='active')return S[k];if(k.startsWith('d:'))return S.days[k.slice(2)];if(k.startsWith('w:'))return S.workouts[k.slice(2)]}
function putDoc(k,v){if(k==='core'||k==='lib'||k==='programs'||k==='active')S[k]=v;else if(k.startsWith('d:')){if(v==null)delete S.days[k.slice(2)];else S.days[k.slice(2)]=v}else if(k.startsWith('w:')){if(v==null)delete S.workouts[k.slice(2)];else S.workouts[k.slice(2)]=v}}
function docU(d){if(!d)return 0;let m=d.u||0;if(d._fu)for(const k in d._fu)m=Math.max(m,d._fu[k]);if(d.e)for(const k in d.e)m=Math.max(m,d.e[k].u||0);return m}
function touch(k){dirty.add(k);saveLocal();scheduleFlush();}
/* field-level writes */
function setF(k,f,v){let d=getDoc(k);if(!d){d=k.startsWith('d:')?migrateDay({}):blankFD();putDoc(k,d)}d[f]=v;d._fu=d._fu||{};d._fu[f]=now();if(k.startsWith('d:'))snapTargets(k.slice(2));touch(k)}
const core=(f,v)=>setF('core',f,v);
const setDay=(date,f,v)=>setF('d:'+date,f,v);
function day(date){return S.days[date]||null}
function dayOrNew(date){if(!S.days[date])S.days[date]=migrateDay({});return S.days[date]}
function putEntry(date,en){const d=dayOrNew(date);en.u=now();d.e[en.id]=en;snapTargets(date);touch('d:'+date)}
function delEntry(date,id){const d=day(date);if(!d||!d.e[id])return;d.e[id]={id,u:now(),del:true};touch('d:'+date)}
function putWorkout(w){w.u=now();S.workouts[w.id]=w;touch('w:'+w.id)}
function delWorkout(id){const w=S.workouts[id];if(!w)return;S.workouts[id]={id,u:now(),deleted:true,date:w.date};touch('w:'+id)}
function setActive(w){S.active={u:now(),w};touch('active')}
/* targets snapshot: past days keep the targets they were logged against */
function snapTargets(date){const d=S.days[date];if(!d)return;const t=today();const ty=dayType(date);
 if(date>=t||!d.tg||d.tg.type!==ty){const tg={...curTargets(ty),type:ty};if(canon(tg)!==canon(d.tg)){d.tg=tg;d._fu.tg=now()}}}

/* ================= merge ================= */
function mergeFD(a,b){if(!a)return clone(b);if(!b)return clone(a);const o={_fu:{}};const fa=a._fu||{},fb=b._fu||{};
 const keys=new Set([...Object.keys(a),...Object.keys(b)]);keys.delete('_fu');keys.delete('e');
 for(const k of keys){const ta=fa[k]||0,tb=fb[k]||0;if(ta>tb||(ta===tb&&(!(k in b)||(k in a&&canon(a[k])>=canon(b[k]))))){if(k in a){o[k]=clone(a[k]);if(ta)o._fu[k]=ta}}else{if(k in b){o[k]=clone(b[k]);o._fu[k]=tb}}}
 if(a.e||b.e){o.e={};const ea=a.e||{},eb=b.e||{};for(const id of new Set([...Object.keys(ea),...Object.keys(eb)])){const x=ea[id],y=eb[id];o.e[id]=clone(!x?y:!y?x:pickU(x,y))}}
 return o}
function mergeDoc(k,a,b){if(isFD(k))return mergeFD(a,b);if(!a)return clone(b);if(!b)return clone(a);return clone(pickU(a,b))}
function pickU(a,b){const x=a.u||0,y=b.u||0;return x>y?a:y>x?b:canon(a)>=canon(b)?a:b}

/* ================= cloud (claude db) ================= */
const DB={state:'init',db:null,uid:null,base:null,seen:{},err:null,lastOk:0,errAt:0,refs:{},unsub:[]};
const GROUPS=['core','lib','programs','active','days','workouts'];
const groupOf=k=>k.startsWith('d:')?'days':k.startsWith('w:')?'workouts':k;
function refOf(k){const r=DB.refs;if(k.startsWith('d:'))return r.days.doc(k.slice(2));if(k.startsWith('w:'))return r.wk.doc(k.slice(2));return r[k]}
let flT=0,flushing=false,retryMs=4000;
function scheduleFlush(ms=900){clearTimeout(flT);flT=setTimeout(flush,ms)}
async function flush(){if(flushing||!DB.db||DB.state==='off')return;flushing=true;let fail=false;
 try{for(const k of [...dirty]){if(!DB.seen[groupOf(k)])continue;const d=getDoc(k);const u0=docU(d);
   try{if(d==null)await refOf(k).delete();else await refOf(k).set(clone(d));if(docU(getDoc(k))===u0)dirty.delete(k);DB.lastOk=Date.now();DB.err=null;retryMs=4000}
   catch(e){fail=true;DB.err=(e&&e.code)||'error';DB.errAt=Date.now();if(DB.err==='revoked'||DB.err==='not_granted'||DB.err==='capability_disabled'){DB.state='off'}break}}}
 finally{flushing=false;saveLocal();renderStatusDot();if(fail&&DB.state!=='off'){scheduleFlush(retryMs);retryMs=Math.min(retryMs*2,120000)}else if([...dirty].some(k=>DB.seen[groupOf(k)]))scheduleFlush(300)}}
function applyRemote(k,data){const loc=getDoc(k);
 if(data&&S.core.resetAt&&docU(data)<S.core.resetAt&&k!=='core'){if(loc==null||docU(loc)<S.core.resetAt){if(loc!=null)RCH.add(groupOf(k));putDoc(k,null);DB.refs&&refOf(k).delete().catch(()=>{})}return}
 if(!data){if(loc!=null){if(S.core.resetAt&&docU(loc)<S.core.resetAt){putDoc(k,null);RCH.add(groupOf(k))}else dirty.add(k)}return}
 let m=mergeDoc(k,loc,data);if(k==='core')m=migrateCore(m);else if(k==='lib')m=migrateLib(m);else if(k==='programs')m=migratePrograms(m);else if(k.startsWith('d:'))m=migrateDay(m);
 const ra=S.core.resetAt||0;if(canon(loc)!==canon(m))RCH.add(groupOf(k));putDoc(k,m);if(k==='core'&&(m.resetAt||0)>ra)purgeBefore(m.resetAt);if(canon(m)!==canon(data))dirty.add(k);else if(dirty.has(k)&&docU(m)===docU(data))dirty.delete(k)}
const RCH=new Set();let rrT=0;
function remoteRender(){clearTimeout(rrT);rrT=setTimeout(()=>{if(!RCH.size)return;if(typeof isTyping==='function'&&isTyping()){clearTimeout(rrT);rrT=setTimeout(remoteRender,1500);return}
 const g=new Set(RCH);RCH.clear();if(g.has('core'))applyPrefs();const y=window.scrollY;renderTabs();renderView();renderWBar();
 if(g.has('active')){if(S.active.w){if(WO.open)renderWO()}else if(WO.open){WO.open=false;renderWO()}renderRest()}window.scrollTo(0,y)},120)}
async function initCloud(){if(!window.claude||!window.claude.use){DB.state='off';renderStatusDot();return}
 const to=setTimeout(()=>{if(DB.state==='init'||DB.state==='connecting'){DB.state='slow';renderStatusDot()}},10000);
 try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user){DB.state='off';clearTimeout(to);renderStatusDot();return}
  const id=await user.id();if(!id){DB.state='off';clearTimeout(to);renderStatusDot();return}
  DB.db=db;DB.uid=id;DB.base='data/users/'+id;DB.state='connecting';renderStatusDot();
  const c=db.doc(DB.base+'/core');DB.refs={core:c,lib:db.doc(DB.base+'/lib'),programs:db.doc(DB.base+'/programs'),active:db.doc(DB.base+'/active'),days:c.collection('days'),wk:c.collection('workouts')};
  const done=g=>{if(!DB.seen[g]){DB.seen[g]=true;if(GROUPS.every(x=>DB.seen[x])){DB.state='live';clearTimeout(to)}renderStatusDot()}scheduleFlush(200)};
  const err=g=>e=>{DB.err=(e&&e.code)||'error';DB.errAt=Date.now();if(DB.err==='revoked'||DB.err==='not_granted')DB.state='off';else DB.state='error';renderStatusDot()};
  for(const k of['core','lib','programs','active']){DB.unsub.push(DB.refs[k].onSnapshot(s=>{if(s.metadata.hasPendingWrites)return;applyRemote(k,s.exists?s.data():null);if(!s.metadata.fromCache)done(k);remoteRender()},err(k)))}
  for(const[g,ref,pre]of[['days',DB.refs.days,'d:'],['workouts',DB.refs.wk,'w:']]){DB.unsub.push(ref.onSnapshot(s=>{
    const first=!DB.seen[g]&&!s.metadata.fromCache;for(const ch of s.docChanges()){if(ch.doc.metadata&&ch.doc.metadata.hasPendingWrites)continue;applyRemote(pre+ch.doc.id,ch.type==='removed'?undefined:ch.doc.data())}
    if(first){const ids=new Set(s.docs.map(d=>d.id));const loc=g==='days'?S.days:S.workouts;for(const id in loc)if(!ids.has(id))dirty.add(pre+id);done(g)}
    remoteRender()},err(g)))}
 }catch(e){DB.state='off';DB.err=(e&&e.code)||String(e);clearTimeout(to);renderStatusDot()}}
function storageSummary(){const pend=dirty.size;const st=DB.state;let tone='good',txt;
 if(st==='live'&&!pend&&!DB.err){txt=T('Bulutla eşitlendi','Synced to cloud')}
 else if(st==='live'&&pend){tone=DB.err?'warn':'acc';txt=DB.err?T(`${pend} değişiklik bekliyor, yeniden denenecek`,`${pend} changes waiting, will retry`):T('Kaydediliyor…','Saving…')}
 else if(st==='connecting'||st==='init'){tone='acc';txt=T('Bulut bağlanıyor…','Connecting to cloud…')}
 else if(st==='slow'){tone='warn';txt=T('Bulut henüz yanıt vermedi; veriler bu cihazda tutuluyor','Cloud not reachable yet; data kept on this device')}
 else if(st==='error'){tone='warn';txt=T('Bulut hatası; veriler bu cihazda tutuluyor','Cloud error; data kept on this device')}
 else{tone=LOC.ok?'warn':'bad';txt=LOC.ok?T('Yalnızca bu cihazda saklanıyor','Stored on this device only'):T('Kalıcı saklama yok — yedek alın','No persistent storage — export a backup')}
 return{tone,txt,pend}}

/* ================= export / import ================= */
function liveDays(){const o={};for(const k in S.days){const d=S.days[k];if(Object.keys(d._fu||{}).length||Object.values(d.e||{}).some(e=>!e.del))o[k]=d}return o}
function liveWorkouts(){return Object.values(S.workouts).filter(w=>!w.deleted&&w.ex)}
function exportJSON(){return JSON.stringify({app:'forge',schema:SCHEMA,exportedAt:new Date().toISOString(),data:{core:S.core,lib:S.lib,programs:S.programs,days:liveDays(),workouts:Object.fromEntries(liveWorkouts().map(w=>[w.id,w]))}})}
function csvq(v){v=v==null?'':String(v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function toCSV(rows){return'﻿'+rows.map(r=>r.map(csvq).join(',')).join('\n')}
function csvNutrition(){const rows=[['date','time','meal','food','brand','quantity','unit','amount','basis','kcal','protein_g','carbs_g','fat_g','fibre_g','cooked_weight','note']];
 for(const k of Object.keys(S.days).sort())for(const e of liveEntries(k)){const n=entN(e);rows.push([k,e.time||'',mealName(e.meal),e.name,e.brand||'',e.qty,e.unit,r1(e.amt),e.basis,r1(n.kcal),r1(n.p),r1(n.c),r1(n.f),r1(n.fib),e.cooked?'yes':'',e.note||''])}return toCSV(rows)}
function csvWorkouts(){const rows=[['date','workout','exercise','set','type','kg','reps','rir','failure','done']];
 for(const w of liveWorkouts().sort((a,b)=>a.start-b.start))for(const x of w.ex)x.sets.forEach((s,i)=>rows.push([w.date,w.name,x.name,i+1,s.type||'normal',s.kg??'',s.reps??'',s.rir??'',s.fail?'yes':'',s.done?'yes':'']));return toCSV(rows)}
function csvBody(){const rows=[['date','weight_kg','waist_cm','chest_cm','arm_cm','shoulder_cm','thigh_cm','hip_cm','bodyfat_pct']];
 for(const k of Object.keys(S.days).sort()){const d=S.days[k];const m=d.meas||{};if(d.weight==null&&!Object.keys(m).length)continue;rows.push([k,d.weight??'',m.waist??'',m.chest??'',m.arm??'',m.shoulder??'',m.thigh??'',m.hip??'',m.bf??''])}return toCSV(rows)}
function csvDaily(){const rows=[['date','day_type','kcal','protein_g','carbs_g','fat_g','fibre_g','water_ml','creatine_g','steps','sleep_h','tennis_min','cardio_min','workout','recovery_avg','note']];
 for(const k of Object.keys(S.days).sort()){const d=S.days[k];const t=dayTot(k);const ws=workoutsOn(k).map(w=>w.name).join(' + ');const rc=d.rec?recAvg(d.rec):'';
  rows.push([k,dayType(k),r0(t.kcal),r1(t.p),r1(t.c),r1(t.f),r1(t.fib),d.water||'',d.creatine||'',d.steps??'',d.sleep??'',sumMin(d.tennis),sumMin(d.cardio),ws,rc===''?'':r1(rc),d.note||''])}return toCSV(rows)}
function parseImport(txt){const o=JSON.parse(txt);if(!o||o.app!=='forge'||!o.data)throw new Error(T('Bu bir FORGE yedeği değil','Not a FORGE backup'));
 if((o.schema||1)>SCHEMA)throw new Error(T('Bu yedek daha yeni bir sürümden; önce uygulamayı güncelleyin','This backup is from a newer version'));
 const d=o.data;return{schema:o.schema||1,core:d.core?migrateCore(d.core):null,lib:d.lib?migrateLib(d.lib):null,programs:d.programs?migratePrograms(d.programs):null,days:d.days||{},workouts:d.workouts||{},at:o.exportedAt}}
function bumpFD(doc,t){if(!doc)return doc;doc._fu=doc._fu||{};for(const k of Object.keys(doc))if(k!=='_fu'&&k!=='e')doc._fu[k]=t;if(doc.e)for(const id in doc.e)doc.e[id].u=t;return doc}
function applyImport(im,prefer){const t=prefer?now():0;
 for(const k of['core','lib','programs'])if(im[k]){const x=prefer?bumpFD(clone(im[k]),t):im[k];const m=mergeDoc(k,S[k],x);S[k]=k==='core'?migrateCore(m):k==='lib'?migrateLib(m):migratePrograms(m);dirty.add(k)}
 for(const dkey in im.days){const x=migrateDay(prefer?bumpFD(clone(im.days[dkey]),t):im.days[dkey]);S.days[dkey]=migrateDay(mergeFD(S.days[dkey],x));dirty.add('d:'+dkey)}
 for(const id in im.workouts){const w=clone(im.workouts[id]);if(prefer)w.u=t;const m=mergeDoc('w:'+id,S.workouts[id],w);S.workouts[id]=m;dirty.add('w:'+id)}
 saveLocal(true);scheduleFlush(100)}
function purgeBefore(t){for(const k of Object.keys(S.days))if(docU(S.days[k])<t){delete S.days[k];dirty.delete('d:'+k)}for(const k of Object.keys(S.workouts))if(docU(S.workouts[k])<t){delete S.workouts[k];dirty.delete('w:'+k)}}
function resetAll(){const t=now();const c=defaultCore();c.resetAt=t;bumpFD(c,t);S.core=c;S.lib=bumpFD(defaultLib(),t);S.programs=bumpFD(defaultPrograms(),t);S.active={u:t,w:null};
 for(const k of Object.keys(S.days)){dirty.add('d:'+k);delete S.days[k]}for(const k of Object.keys(S.workouts)){dirty.add('w:'+k);delete S.workouts[k]}
 ['core','lib','programs','active'].forEach(k=>dirty.add(k));saveLocal(true);scheduleFlush(50)}
