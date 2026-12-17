let etag=null,ready=false,writing=false,dirty=false
function lock(on){document.querySelectorAll('#save, #apply, #restore, #rest, #remove').forEach(b=>b.disabled=on)}
async function loadCloud(){
 lock(true)
 try{
 const r=await fetch('/api/journal',{cache:'no-store'});if(!r.ok)throw Error()
 const data=await r.json()
 if(!data.data){try{const old=JSON.parse(localStorage.getItem(key));if(old&&valid(old)&&confirm('נמצא יומן קודם בדפדפן. להעביר אותו לחשבון שלך?')){real=old;real.plans??={};real.loads??={};etag=null;ready=true;queueSave();render();return}}catch{}}
 if(data.data){if(!valid(data.data))throw Error();real=data.data}
 real.plans??={};real.loads??={}
 etag=data.etag;ready=true;$('cloud').textContent='מחובר · נשמר בחשבון שלך';render()
 }catch{$('cloud').textContent='החיבור לחשבון נכשל';$('info').textContent='רענן כדי לנסות שוב. שמירה לענן אינה זמינה כרגע.'}
 lock(!ready)
}
async function queueSave(){
 if(!ready){$('info').textContent='אין חיבור לשמירה. השינוי נשאר זמני, הורד גיבוי.';return}
 dirty=true;if(writing)return;writing=true
 while(dirty){
 dirty=false;const snapshot=JSON.stringify(real)
 $('cloud').textContent='שומר…'
 try{
 const r=await fetch('/api/journal',{method:'PUT',headers:{'Content-Type':'application/json',...(etag?{'If-Match':etag}:{})},body:snapshot})
 if(!r.ok)throw Error(r.status===409?'conflict':'network')
 etag=(await r.json()).etag;$('cloud').textContent='נשמר בחשבון ✓'
 }catch(e){ready=false;dirty=false;$('cloud').textContent='השמירה לא הושלמה';$('info').textContent=e.message==='conflict'?'היומן עודכן במכשיר אחר. הורד גיבוי לשינוי שלך ורענן לפני המשך.':'אין חיבור לענן. הורד גיבוי ורענן לפני המשך.'}
 }
 writing=false
}
window.addEventListener('beforeunload',e=>{if(writing||!ready&&real.records&&Object.keys(real.records).length){e.preventDefault();e.returnValue=''}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready&&!writing&&!$('editor').open)loadCloud()})
loadCloud()
