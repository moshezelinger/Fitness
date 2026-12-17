let preferred=new Set()
function renderPreferences(){
 const p=db().profile||{};preferred=new Set(p.styles||[])
 $('styles').replaceChildren(...moves.map((m,i)=>{const b=document.createElement('button');b.textContent=m[0]+' · '+m[1];b.setAttribute('aria-pressed',preferred.has(i));b.onclick=()=>{preferred.has(i)?preferred.delete(i):preferred.add(i);b.setAttribute('aria-pressed',preferred.has(i))};return b}))
 $('duration').value=p.duration||2;$('tone').value=p.tone||'brief'
 $('preferenceNote').textContent=eligible().length+' תרגילים זמינים · ללא בחירת תחומים, כולם נכללים. תרגיל שהושהה או שסומן לוויתור מוחרג עד שינוי המשוב.'
}
$('preferences').onclick=()=>{const duration=+$('duration').value;if(!Number.isInteger(duration)||duration<1||duration>60)return alert('בחר בין דקה ל־60 דקות.');db().profile={styles:[...preferred],duration,tone:$('tone').value};save()}
$('copyPreferences').onclick=async()=>{
 const p=db().profile||{};const text='העדפות אימון שלי: תחומים '+(p.styles?.length?p.styles.map(i=>moves[i][0]).join(', '):'כל התחומים')+', משך '+(p.duration||2)+' דקות, סגנון '+({brief:'קצר וישיר',gentle:'עדין ומעודד',challenge:'אתגרי'}[p.tone]||'קצר וישיר')+'. משוב על תרגילים: '+Object.entries(db().feedback||{}).sort(([a],[b])=>a.localeCompare(b)).map(([d,f])=>d+' '+moves[f.exercise][1]+' '+feedbackText(d)).join('; ')
 await copyVisible(text)
}
render()

async function copyVisible(text){
 $('copiedText').hidden=false;$('copiedText').textContent=text;
 try{await navigator.clipboard.writeText(text);$('copyStatus').textContent='הטקסט הבא הועתק. אפשר לקרוא אותו ולהדביק בשיחה.'}
 catch{$('copyStatus').textContent='ההעתקה האוטומטית לא הצליחה. אפשר לסמן ולהעתיק את הטקסט שמופיע כאן.'}
 $('copiedText').scrollIntoView({behavior:'smooth',block:'center'})
}
