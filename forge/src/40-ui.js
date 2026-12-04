/* ================= icons ================= */
const ICP={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',food:'<path d="M7 3v8a3 3 0 0 0 3 3v7M7 3v5M10 3v5M13 3v5M17 21V3c2.5 1.5 4 4 4 7v3h-4"/>',
dumb:'<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
plus:'<path d="M12 5v14M5 12h14"/>',left:'<path d="M15 18l-6-6 6-6"/>',right:'<path d="M9 18l6-6-6-6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',
scale:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 10a4 4 0 0 1 8 0z"/>',drop:'<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M5 5.5c3 3 3 10 0 13M19 5.5c-3 3-3 10 0 13"/>',
pill:'<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9 8.5l6 7"/>',play:'<path d="M7 4v16l13-8z"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',moon:'<path d="M20 15A8 8 0 1 1 9 4a7 7 0 0 0 11 11z"/>',swap:'<path d="M7 4L3 8l4 4M3 8h13M17 20l4-4-4-4M21 16H8"/>',
timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',cloud:'<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',flame:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.5 3 2.5 3-1-3 0-6 0-8z"/>',
book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',note:'<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>',walk:'<circle cx="13" cy="4" r="2"/><path d="M9 21l2.5-7.5L14 16v5M8 10l3-3 3 2 3 1M11 13l-1-4"/>'};
const I=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24">${ICP[n]||''}</svg>`;

/* ================= shell ================= */
let UI={tab:'home',date:today(),nutTab:'log',woTab:'plan',prTab:'overview',range:'30',rFrom:null,rTo:null,calMonth:null,calSel:null,editDash:false,libTab:'recent',libQ:'',exFilter:'',exQ:'',proTab:''};
try{const u=JSON.parse(localStorage.getItem(LS+':ui')||'{}');for(const k of['tab','nutTab','woTab','prTab','range','libTab'])if(u[k])UI[k]=u[k]}catch(e){}
function saveUI(){try{localStorage.setItem(LS+':ui',JSON.stringify({tab:UI.tab,nutTab:UI.nutTab,woTab:UI.woTab,prTab:UI.prTab,range:UI.range,libTab:UI.libTab}))}catch(e){}}
const TABS=[['home','home',['Ana sayfa','Home']],['nut','food',['Beslenme','Nutrition']],['wo','dumb',['Antrenman','Workout']],['pr','chart',['Gelişim','Progress']],['me','user',['Profil','Profile']]];
function renderTabs(){$('#tabs').innerHTML=`<div class="in">${TABS.map(([k,ic,n])=>`<button class="${UI.tab===k?'on':''}" data-a="tab" data-v="${k}" aria-label="${T(n[0],n[1])}">${I(ic)}<span>${T(n[0],n[1])}</span></button>`).join('')}</div>`}
const VIEWS={};
function renderView(){const f=VIEWS[UI.tab]||VIEWS.home;$('#view').innerHTML=f();drawCharts();renderStatusDot()}
function renderAll(keepScroll){const y=window.scrollY;renderTabs();renderView();renderWBar();if(sheetStack.length)renderSheet();if(WO.open)renderWO();renderRest();if(keepScroll)window.scrollTo(0,y)}
function applyPrefs(){const s=S.core.settings;LANG=s.lang==='en'?'en':'tr';document.documentElement.lang=LANG;
 if(s.theme==='light'||s.theme==='dark')document.documentElement.setAttribute('data-ft',s.theme);else document.documentElement.removeAttribute('data-ft');
 const a=/^#[0-9a-f]{6}$/i.test(s.accent)?s.accent:ACCENTS[0];document.documentElement.style.setProperty('--accent',a);
 const [r,g,b]=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);const L=.2126*r+.7152*g+.0722*b;
 document.documentElement.style.setProperty('--accInk',L>.45?'#111':'#fff')}
function renderStatusDot(){const el=$('#sdot');if(!el)return;const s=storageSummary();el.style.background=s.tone==='good'?'var(--good)':s.tone==='bad'?'var(--bad)':s.tone==='warn'?'var(--warn)':'var(--acc)';el.title=s.txt;el.classList.toggle('pulse',s.tone==='acc');
 const st=$('#stTxt');if(st)st.textContent=s.txt}
const statusDot=()=>`<button class="ibtn" data-a="storage" aria-label="${T('Veri saklama durumu','Storage status')}"><span id="sdot" class="dot" style="width:10px;height:10px"></span></button>`;

/* ================= sheets ================= */
const sheetStack=[];
function openSheet(fn){sheetStack.push(fn);const sh=$('#sheet'),sc=$('#scrim');sc.hidden=false;sh.hidden=false;renderSheet(true);requestAnimationFrame(()=>{sc.classList.add('show');sh.classList.add('show')});document.body.style.overflow='hidden';document.body.classList.add('ovl')}
function renderSheet(fresh){const fn=sheetStack[sheetStack.length-1];if(!fn)return;const sh=$('#sheet');const y=sh.scrollTop;const ae=document.activeElement;const aid=ae&&sh.contains(ae)?ae.id:null;
 sh.innerHTML='<div class="grab"></div>'+fn();if(!fresh)sh.scrollTop=y;else sh.scrollTop=0;drawCharts(sh);if(fn.after)fn.after(sh);if(aid){const el=document.getElementById(aid);if(el&&el.focus){el.focus();if(el.setSelectionRange&&el.type==='text'){const l=el.value.length;try{el.setSelectionRange(l,l)}catch(e){}}}}}
function closeSheet(all){if(all)sheetStack.length=0;else sheetStack.pop();if(sheetStack.length){renderSheet(true);return}
 const sh=$('#sheet'),sc=$('#scrim');sh.classList.remove('show');sc.classList.remove('show');document.body.style.overflow='';if(!WO.open)document.body.classList.remove('ovl');setTimeout(()=>{if(!sheetStack.length){sh.hidden=true;sc.hidden=true;sh.innerHTML=''}},260);renderView()}
const sheetHead=(title,extra='')=>`<div class="sh"><h2>${title}</h2>${extra}<button class="ibtn" data-a="closeSheet" aria-label="${T('Kapat','Close')}">${I('x')}</button></div>`;
function confirmSheet(title,body,okLbl,onOk,danger=true){const f=()=>`${sheetHead(esc(title))}<p class="mute" style="margin:0 0 16px">${body}</p><div class="row"><button class="btn w" data-a="closeSheet">${T('Vazgeç','Cancel')}</button><button class="btn w ${danger?'dan':'pri'}" data-a="confirmOk">${okLbl}</button></div>`;f.ok=onOk;openSheet(f)}
/* keyboard: keep sheets above the on-screen keyboard */
if(window.visualViewport){const vv=window.visualViewport;const kb=()=>{const h=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);document.documentElement.style.setProperty('--kb',(h>80?h:0)+'px')};vv.addEventListener('resize',kb);vv.addEventListener('scroll',kb)}
document.addEventListener('focusin',e=>{const t=e.target;if(t.matches&&t.matches('input,textarea,select')&&t.closest('#sheet,.wo'))setTimeout(()=>{try{t.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},260)});

/* ================= toast / undo ================= */
let toastT=0,undoFn=null;
function toast(msg,undo){const el=$('#toast');undoFn=undo||null;el.innerHTML=`<span>${esc(msg)}</span>${undo?`<button data-a="undo">${T('Geri al','Undo')}</button>`:''}`;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true;undoFn=null},undo?6000:2400)}

/* ================= charts ================= */
const CH={};let chN=0;
function chart(spec,h=190){const id='c'+(++chN);CH[id]=spec;return`<div class="fig" style="height:${h}px" data-chart="${id}"></div>`}
const ROs=new Map();
function drawCharts(root=document){root.querySelectorAll('[data-chart]').forEach(el=>{if(ROs.has(el))return;const draw=()=>{const sp=CH[el.dataset.chart];if(!sp)return;const W=el.clientWidth,H=el.clientHeight;if(!W)return;el.innerHTML=sp.kind==='bar'?barSVG(sp,W,H):lineSVG(sp,W,H)};const ro=new ResizeObserver(draw);ro.observe(el);ROs.set(el,ro);draw()});
 for(const[el,ro]of ROs)if(!el.isConnected){ro.disconnect();ROs.delete(el)}}
function niceTicks(lo,hi,n=4){if(hi===lo){hi=lo+1;lo=lo-1}const span=hi-lo;const st=Math.pow(10,Math.floor(Math.log10(span/n)));const m=[1,2,2.5,5,10].find(x=>span/(x*st)<=n)||10;const s=m*st;const a=Math.floor(lo/s)*s,b=Math.ceil(hi/s)*s;const o=[];for(let v=a;v<=b+1e-9;v+=s)o.push(+v.toFixed(6));return o}
function lineSVG(sp,W,H){const L=38,R=12,Tp=12,B=22;const xs=[],ys=[];const ser=sp.series.filter(s=>s.pts.length);if(!ser.length)return`<svg><text x="${W/2}" y="${H/2}" text-anchor="middle">${T('Bu aralıkta veri yok','No data in this range')}</text></svg>`;
 const x0=pd(sp.from).getTime(),x1=Math.max(pd(sp.to).getTime(),x0+864e5);for(const s of ser)for(const p of s.pts)ys.push(p.v);if(sp.target!=null)ys.push(sp.target);
 let lo=Math.min(...ys),hi=Math.max(...ys);if(sp.zero)lo=Math.min(0,lo);const pdg=(hi-lo)*.12||1;if(!sp.zero)lo-=pdg;hi+=pdg;const tk=niceTicks(lo,hi);lo=tk[0];hi=tk[tk.length-1];
 const X=k=>L+(pd(k).getTime()-x0)/(x1-x0)*(W-L-R),Y=v=>Tp+(1-(v-lo)/(hi-lo))*(H-Tp-B);let o=`<svg viewBox="0 0 ${W} ${H}">`;
 for(const t of tk)o+=`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${fmt(t,sp.dec??0)}</text>`;
 const days=(x1-x0)/864e5;const nx=W<420?3:5;for(let i=0;i<=nx;i++){const k=dk(new Date(x0+(x1-x0)*i/nx));o+=`<text x="${X(k)}" y="${H-5}" text-anchor="${i===0?'start':i===nx?'end':'middle'}">${days>200?pd(k).toLocaleDateString(loc(),{month:'short',year:'2-digit'}):fShort(k)}</text>`}
 if(sp.target!=null)o+=`<line x1="${L}" x2="${W-R}" y1="${Y(sp.target)}" y2="${Y(sp.target)}" stroke="var(--faint)" stroke-dasharray="4 4"/>`;
 for(const s of ser){const pts=s.pts.map(p=>[X(p.k),Y(p.v)]);if(s.bars){const bw=Math.max(2,Math.min(14,(W-L-R)/Math.max(days,1)*.6));o+=pts.map(([x,y])=>`<rect x="${x-bw/2}" y="${y}" width="${bw}" height="${Math.max(0,Y(Math.max(lo,0))-y)}" rx="2" fill="${s.color}" opacity="${s.op??.85}"/>`).join('');continue}
  if(s.dots)o+=pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${s.r||2.6}" fill="${s.color}" opacity="${s.op??.55}"/>`).join('');
  if(s.line!==false&&pts.length>1)o+=`<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join('L')}" fill="none" stroke="${s.color}" stroke-width="${s.w||2.2}" stroke-linejoin="round" stroke-linecap="round" ${s.dash?'stroke-dasharray="5 4"':''}/>`;
  if(s.end&&pts.length){const[x,y]=pts[pts.length-1];o+=`<circle cx="${x}" cy="${y}" r="3.5" fill="${s.color}"/>`}}
 return o+'</svg>'}
function barSVG(sp,W,H){const L=30,R=8,Tp=14,B=22;const n=sp.data.length;if(!n)return'<svg></svg>';const mx=Math.max(1,sp.target||0,...sp.data.map(d=>d.v));const tk=niceTicks(0,mx,3);const hi=tk[tk.length-1];
 const bw=(W-L-R)/n;const Y=v=>Tp+(1-v/hi)*(H-Tp-B);let o=`<svg viewBox="0 0 ${W} ${H}">`;for(const t of tk)o+=`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${L-5}" y="${Y(t)+4}" text-anchor="end">${fmt(t)}</text>`;
 sp.data.forEach((d,i)=>{const x=L+i*bw+bw*.18,w=bw*.64;o+=`<rect x="${x}" y="${Y(d.v)}" width="${w}" height="${Math.max(0,Y(0)-Y(d.v))}" rx="3" fill="${d.c||'var(--acc)'}" opacity="${d.op??1}"/>`;
  if(n<=14||i%2===0)o+=`<text x="${x+w/2}" y="${H-6}" text-anchor="middle">${esc(d.l)}</text>`;if(d.v&&sp.labels!==false&&bw>18)o+=`<text x="${x+w/2}" y="${Y(d.v)-4}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${fmt(d.v,sp.dec||0)}</text>`});
 if(sp.target)o+=`<line x1="${L}" x2="${W-R}" y1="${Y(sp.target)}" y2="${Y(sp.target)}" stroke="var(--ink)" stroke-dasharray="4 4" opacity=".5"/>`;return o+'</svg>'}
function ring(val,tgt,label){const R=63,C=2*Math.PI*R;const p=tgt>0?val/tgt:0;const over=p>1;const off=C*(1-Math.min(1,p));
 return`<div class="ring"><svg viewBox="0 0 150 150"><circle class="tr" cx="75" cy="75" r="${R}"/><circle class="pg ${over?'ov':''}" cx="75" cy="75" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg><div class="ctr">${label}</div></div>`}
const mbar=(lbl,v,t,col,unit='g')=>{const p=t>0?Math.min(100,v/t*100):0;return`<div class="mrow"><span class="sm" style="font-weight:600">${lbl}</span><span></span><span class="sm tn"><b>${fmt(v)}</b><span class="mute"> / ${fmt(t)} ${unit}</span></span><div class="bar"><i style="width:${p}%;background:${col}"></i></div></div>`};

/* ================= body map ================= */
const BM={front:[['base','<ellipse cx="80" cy="26" rx="13" ry="16"/><rect x="74" y="39" width="12" height="12" rx="3"/><ellipse cx="38" cy="150" rx="5" ry="7"/><path d="M64,138 L96,138 L92,158 L80,164 L68,158 Z"/><ellipse cx="71" cy="220" rx="7" ry="6"/><ellipse cx="70" cy="290" rx="8" ry="5"/>',1],
 ['upback','<path d="M72,50 Q62,52 55,58 L70,57 Z"/>'],['sdelt','<ellipse cx="50" cy="65" rx="8.5" ry="11"/>'],['fdelt','<ellipse cx="58" cy="64" rx="8" ry="10"/>'],
 ['chest','<path d="M79,57 L79,88 Q69,95 60,86 Q55,74 61,62 Q69,56 79,57 Z"/>'],['biceps','<ellipse cx="47" cy="92" rx="7" ry="15"/>'],['forearms','<ellipse cx="42" cy="126" rx="6.5" ry="17" transform="rotate(10 42 126)"/>'],
 ['abs','<rect x="70.5" y="91" width="9" height="46" rx="4"/><path d="M63,92 Q60,113 66,136 L69,136 L69,92 Z"/>'],['quads','<path d="M64,152 Q57,182 63,213 L78,213 Q81,183 78,162 Z"/>'],['calves','<ellipse cx="70" cy="252" rx="7" ry="23"/>']],
 back:[['base','<ellipse cx="80" cy="26" rx="13" ry="16"/><rect x="74" y="39" width="12" height="12" rx="3"/><ellipse cx="38" cy="150" rx="5" ry="7"/><path d="M68,124 L80,124 L80,142 L67,142 Z"/><ellipse cx="71" cy="220" rx="7" ry="6"/><ellipse cx="70" cy="290" rx="8" ry="5"/>',1],
 ['upback','<path d="M79,46 L64,56 L66,84 L79,96 Z"/>'],['sdelt','<ellipse cx="50" cy="66" rx="8" ry="11"/>'],['rdelt','<ellipse cx="57" cy="64" rx="8" ry="10"/>'],
 ['lats','<path d="M66,84 Q60,100 67,124 L79,128 L79,98 Z"/>'],['triceps','<ellipse cx="47" cy="92" rx="7" ry="15"/>'],['forearms','<ellipse cx="42" cy="126" rx="6.5" ry="17" transform="rotate(10 42 126)"/>'],
 ['glutes','<ellipse cx="71" cy="152" rx="11" ry="12"/>'],['hams','<path d="M62,164 Q59,190 64,213 L78,213 Q80,190 79,166 Z"/>'],['calves','<ellipse cx="70" cy="248" rx="8" ry="21"/>']]};
function bodyMap(vals,sel){const fill=m=>{const v=vals[m];if(!v)return'var(--s3)';const p=Math.round(28+Math.min(1,v)*72);return`color-mix(in srgb,var(--acc) ${p}%,var(--s3))`};
 const side=k=>{let g='';for(const[m,sh,base]of BM[k]){const st=base?'class="base"':`class="rg" data-a="musDetail" data-m="${m}" fill="${fill(m)}" ${sel===m?'stroke="var(--ink)" stroke-width="1.6"':''}`;g+=`<g ${st}>${sh}</g>`}
  return`<svg viewBox="0 0 160 300" role="img" aria-label="${k==='front'?T('Ön','Front'):T('Arka','Back')}">${g}<g transform="translate(160,0) scale(-1,1)">${g}</g></svg>`};
 return`<div class="bmap"><div>${side('front')}<div class="xs mute" style="text-align:center">${T('Ön','Front')}</div></div><div>${side('back')}<div class="xs mute" style="text-align:center">${T('Arka','Back')}</div></div></div>`}

/* ================= form helpers ================= */
const fld=(lbl,inner)=>`<div class="fld"><label>${lbl}</label>${inner}</div>`;
const ninp=(id,val,unit,opt='')=>`<div class="unit"><input class="inp tn" id="${id}" inputmode="decimal" autocomplete="off" value="${val==null||val===''||isNaN(val)?'':esc(String(r1(val)).replace('.',LANG==='en'?'.':','))}" ${opt}>${unit?`<span>${unit}</span>`:''}</div>`;
const tinp=(id,val,ph='',opt='')=>`<input class="inp" id="${id}" value="${esc(val||'')}" placeholder="${esc(ph)}" autocomplete="off" ${opt}>`;
const sw=(on,act,attrs='')=>`<button class="sw ${on?'on':''}" data-a="${act}" ${attrs} role="switch" aria-checked="${!!on}"></button>`;
function readNum(id,{min=0,max=1e7,opt=false,int=false}={}){const el=document.getElementById(id);if(!el)return null;const v=num(el.value);if(el.value.trim()===''&&opt){el.classList.remove('err');return null}
 if(isNaN(v)||v<min||v>max||(int&&!Number.isInteger(v))){el.classList.add('err');throw new Error('bad:'+id)}el.classList.remove('err');return v}
const val=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
function formOK(fn){try{return fn()}catch(e){if(String(e.message).startsWith('bad:')){toast(T('Geçersiz değer: lütfen pozitif bir sayı gir','Invalid value: enter a positive number'));return false}throw e}}
const empty=(icon,title,txt,btn='')=>`<div class="empty">${I(icon)}<b>${title}</b><div class="sm">${txt}</div>${btn?`<div style="margin-top:14px">${btn}</div>`:''}</div>`;
async function saveFile(name,data,mime){try{const dl=window.claude&&await claude.use('downloads');if(dl){await dl.save({filename:name,data});toast(T('Dosya hazır','File ready'));return}}catch(e){if(e&&e.code==='declined')return}
 openSheet(()=>`${sheetHead(esc(name))}<p class="sm mute">${T('Bu görünüm dosya indirmeyi desteklemiyor. Metni kopyalayıp bir dosyaya yapıştırabilirsin.','This view cannot download files. Copy the text and paste it into a file.')}</p><textarea class="inp mono" id="dlTxt" style="min-height:240px;font-size:12px" readonly>${esc(data)}</textarea><div class="sfoot"><button class="btn pri w" data-a="copyDl">${I('copy')}${T('Kopyala','Copy')}</button></div>`)}
