// Keep this rotation stable. Add future editions with a new effective date.
const moves=[["ברייקדאנס", "טופ רוק", "שים שיר שאתה אוהב. נסה את הצעד הבסיסי לשני הצדדים, ואז חבר ארבעה צעדים לקצב.", "zR9Hr8Aj46Y"], ["התעמלות", "החזקת הולו", "בשכיבה על הגב התחל בברכיים כפופות. שמור על מגע של הגב התחתון עם המזרן לכמה שניות ושחרר.", "HAfUt2Cco74"], ["קואורדינציה", "הצלבות בעמידה", "גע ביד בברך הנגדית לסירוגין. נסה להחליף קצב בלי לאבד את סדר התנועה.", "rrUp4QXJs-Q"], ["קפוארה", "ג׳ינגה", "התחל בהעברת משקל מצד לצד. הוסף צעד לאחור בכל צד וחבר לרצף איטי.", "0IfqzI9qQWo"], ["קליסטניקס", "שכיבות סמיכה לשכמות", "הישען על קיר בידיים ישרות. קרב והרחק את השכמות בלי לכופף מרפקים.", "uTOKRtzvRtE"], ["ג׳אגלינג", "חילוף בשני כדורים", "התחל בכדור אחד בגובה העיניים. הוסף כדור שני וזרוק אותו כשהראשון בשיא הגובה.", "rWQoSCxGSzI"], ["אגרוף", "עבודת רגליים", "צעד קדימה וחזור לעמידת מוצא. נסה גם לצדדים, תוך שמירה על המרווח בין הרגליים.", "w-9e8gnQvx4"], ["תנועה על הקרקע", "עמידת Beast", "בעמידת שש, נסה להרים מעט את הברכיים לשנייה ולהניח אותן בשקט. התחל רק בחלק הראשון של הסרטון.", "sLzNZMbw9Kg"], ["קראטה WKF", "קריאת מרחק ותזמון בקומיטה", "בחר חילוף אחד מתוך חומר הקרבות הרשמי של WKF. עצור לפני ההתקפה ושער מי יוזם ומה פתח את המרחק. נסה בצל 3 כניסות מבוקרות לכל צד, ללא מגע. זו שאלת ניתוח שלנו ולא הנחיה של הפרשנים.", "_ESdwASB4NI"], ["קליסטניקס", "L-sit · התקדמות קבועה", "בחר גרסה שבה אתה שולט, גם עם כפות רגליים על הקרקע. נסה 3 החזקות קצרות של עד 5 שניות, עם מנוחה נוחה. אם קשה, הישאר בתמיכה על הידיים בלי להרים רגליים. אל תשתמש במשקולות שעלולות להתגלגל כבסיס.", "r25QIbwZZ1w"]]
const anchor='2026-12-17'
const rotation=[9,8,1,0,9,8,4,1,8,9,3,1,8,7];
const basePick=d=>d<'2026-12-18'?((Date.parse(d)-Date.parse(anchor))/86400000%8+8)%8:rotation[((Date.parse(d)-Date.parse('2026-12-18'))/86400000%14+14)%14]
function latestFeedback(index){return Object.entries(db().feedback||{}).filter(([d,f])=>d<=today()&&f.exercise===index).sort(([a],[b])=>b.localeCompare(a))[0]?.[1]}
function eligible(){const styles=db().profile?.styles||[];return moves.map((_,i)=>i).filter(i=>{const f=latestFeedback(i);return (!styles.length||styles.includes(i))&&!['pause','discard'].includes(f?.use)})}
function pick(d){if(db().feedback?.[d])return db().feedback[d].exercise;const ids=eligible();return ids.includes(basePick(d))?basePick(d):ids.length?ids[basePick(d)%ids.length]:basePick(d)}
function feedbackText(d){const f=db().feedback?.[d];if(!f)return '';return [f.fatigue&&'עייפות לפני אימון '+['','נמוכה','בינונית','גבוהה'][f.fatigue],f.borg&&'בורג באירובי '+f.borg+' מתוך 20',f.notes&&'הערות: '+f.notes,f.difficulty&&'קושי '+['','קל','מתאים','קשה'][f.difficulty],f.satisfaction&&'שביעות רצון '+['','נמוכה','בינונית','גבוהה'][f.satisfaction],{warmup:'לשלב בחימום',workout:'לשלב באימון',pause:'מושהה',discard:'לוותר'}[f.use]].filter(Boolean).join(' · ')}

const shortIds={0:'qAXsTzq_kgk',4:'QYwCqzhvxWQ',9:'r25QIbwZZ1w'};
const video=i=>shortIds[i]?'https://www.youtube.com/shorts/'+shortIds[i]:'https://www.youtube.com/watch?v='+moves[i][3];
const preview=i=>'https://www.youtube-nocookie.com/embed/'+(shortIds[i]||moves[i][3])+'?end=60&rel=0';
let selected=today()
function choose(d){
 if(!d||d>shift(today(),7)||d<'1900-01-01')return
 selected=d;start=sunday(d);render();
}
function showMoves(){renderPreferences();showEncouragement();
 const index=pick(selected),[kind,title,hint]=moves[index],r=db().records[selected]
 $('when').max=shift(today(),7);$('when').value=selected
 $('kind').textContent=(selected===today()?'היום':fmt(selected))+'  /  '+kind
 $('move').textContent=title;$('hint').textContent=eligible().length?hint:'כל התרגילים בתחומים שבחרת מושהים או סומנו לוויתור. שנה את ההעדפות כדי לקבל הצעה.';$('video').hidden=!eligible().length;const f=latestFeedback(index);$('placement').textContent=eligible().length?({warmup:'מומלץ לשלב בחימום',workout:'מומלץ לשלב באימון'}[f?.use]||'הצעה לתרגול')+(f?.difficulty===3?' · בחר ניסיון קצר וקל יותר':''):'';$('video').href=video(index);$('clipNote').textContent=shortIds[index]?'סרטון שמסומן כ־Shorts אצל היוצר':'המקור ארוך · הנגן כאן מציג עד דקה מתחילת הסרטון. אפשר לפתוח את המקור ולבחור חילוף או תרגיל.';$('watchClip').onclick=()=>{$('clipFrame').src=preview(index);$('clipDialog').showModal()};
 $('record').textContent=r?'עריכת הדיווח':'דיווח ליום הזה'
 $('record').onclick=()=>edit(selected)
 $('agenda').innerHTML=dates(start).map((d,i)=>{
 const j=pick(d),done=db().records[d]?.skill===true
 return '<div class="entry '+(selected===d?'chosen':'')+'"><button '+(d>shift(today(),7)?'disabled':'')+' onclick="choose(\''+d+'\')"><small>'+names[i]+' · '+fmt(d)+'</small><br>'+moves[j][1]+(db().plans?.[d]?' · מתוכנן':'')+(db().loads?.[d]?' · עומס '+['','נמוך','בינוני','גבוה'][db().loads[d]]:'')+(done?' ✓':'')+'</button><a href="'+video(j)+'" target="_blank" rel="noopener" aria-label="סרטון '+moves[j][1]+'">▶</a></div>'
 }).join('')
 $('loadSummary').innerHTML=[1,2,3].map(n=>{const days=Object.keys(db().loads||{}).filter(d=>d>=shift(today(),-27)&&d<=today()&&db().loads[d]===n);const done=days.filter(d=>db().records[d]&&!db().records[d].rest).length;return '<p>'+['','נמוך','בינוני','גבוה'][n]+' · '+days.length+' ימים דורגו · '+done+' עם פעילות מדווחת</p>'}).join('');$('chosenSkill').textContent='תרגלתי '+title
 $('countSkills').textContent=dates(start).filter(d=>db().records[d]?.skill===true).length+' ימי תרגול מיומנות'
}
$('when').onchange=e=>choose(e.target.value)
$('backToday').onclick=()=>choose(today())
$('prev').onclick=()=>choose(shift(selected,-7))
$('next').onclick=()=>choose([shift(today(),7),shift(selected,7)].sort()[0])
$('add').onclick=()=>{choose(today());edit(today())}
$('mode').onclick=()=>{demo=!demo;choose(today())}
$('exportCSV').onclick=()=>{
 const lines=[['תאריך','הצעה','סרטון','בוצע','כוח','דקות בינוניות','דקות עצימות','מנוחה']]
 let d=Object.keys(db().records).concat(start,anchor).sort()[0]
 while(d<=today()){const r=db().records[d],j=pick(d);lines.push([d,moves[j][1],video(j),r?.skill?'כן':'',r?.g.map(k=>groups[k]).join(' / ')||'',r?.m??'',r?.v??'',r?.rest?'כן':'']);d=shift(d,1)}
 const a=document.createElement('a');a.download='movement-'+today()+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(l=>l.join(',')).join('\r\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}

