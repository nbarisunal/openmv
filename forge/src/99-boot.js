/* ================= events & boot ================= */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;if(el.tagName==='LABEL')return;const f=A[el.dataset.a];if(!f)return;e.preventDefault();
 try{const r=f(el,e);if(r&&r.catch)r.catch(err=>{console.error(err);toast(T('Bir hata oluştu','Something went wrong'))})}catch(err){console.error(err);toast(T('Bir hata oluştu','Something went wrong'))}});
const isChg=el=>el.tagName==='SELECT'||el.type==='file'||el.type==='date'||el.type==='time'||el.type==='color';
function onInp(e){const el=e.target.closest&&e.target.closest('[data-i]');if(!el)return;if((e.type==='input')===isChg(el)&&!(el.type==='color'&&e.type==='input'))return;const f=INP[el.dataset.i];if(f)try{f(el,e)}catch(err){console.error(err)}}
document.addEventListener('input',onInp);document.addEventListener('change',onInp);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheetStack.length){closeSheet();return}
 if(e.key==='Enter'&&e.target.matches&&e.target.matches('#sheet input:not([type=file])')){const b=$('#sheet .sfoot .btn.pri');if(b&&!b.disabled){e.preventDefault();b.click()}}});
$('#scrim').addEventListener('click',()=>closeSheet());
A.closeSheetAll=()=>closeSheet(true);

/* live clocks */
setInterval(()=>{const w=S.active.w;if(w&&!w.editOf)$$('[data-clock]').forEach(el=>{el.textContent=clock((Date.now()-(+el.dataset.clock))/1000)});
 const t=today();if(t!==BOOT.day){const was=UI.date===BOOT.day;BOOT.day=t;if(was)UI.date=t;if(!isTyping())renderAll(true)}},1000);
const BOOT={day:today()};
function isTyping(){const a=document.activeElement;return!!(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'))}

(function boot(){const had=loadLocal();migrateAll();applyPrefs();if(UI.date>today())UI.date=today();
 renderAll();resumeRest();
 if(S.active.w){WO.open=true;renderWO();renderWBar();renderRest();toast(T('Yarım kalan antrenman geri yüklendi','Unfinished workout restored'))}
 initCloud();sampleNS();
 if(!LOC.ok)toast(T('Bu tarayıcı yerel saklamaya izin vermiyor; bulut bağlantısı ve yedekler önemli','This browser blocks local storage; rely on cloud sync and backups'));
})();
