const encouragements=["משה, אפשר לשמור את המשימה ולתת לעצמך רגע של תנועה. כמו בהוראה שלך, נתחיל בהתנסות קצרה ונלמד מהתחושה בגוף.","יש כאן בחירה קטנה שאתה יכול לעשות גם ביום מלא. שתי דקות של תרגול מוכר, ואז להחליט אם להמשיך.","משה, הדאן שלך נבנה מהרבה חזרות. גם החזרה של היום יכולה להיות קטנה. בחר איכות תנועה שמתאימה לאנרגיה שיש לך.","כשאתה לומד תנועה חדשה, אתה פוגש את הפער בין מה שדמיינת למה שהגוף עושה. הסקרנות לפער הזה היא הזמנה לתרגול.","אפשר לתרגל היום את היכולת לבחור קצב. חזרה שקטה, עצירה, ושוב חזרה. גם האטה מכוונת היא פעולה שאתה מנהל.","משה, משימה אחת יכולה לחכות חמש דקות. שים לב לנשימה, למגע בכפות הרגליים ולמרחק מהמסך. בחר תרגיל אחד שאתה רוצה לנסות.","תחושת מסוגלות יכולה להיבנות מהבטחה קטנה שאתה מקיים לעצמך. בחר גרסה קלה דיה שתאפשר לך להתחיל היום."]
const verifiedQuotes=[{"author":"אפיקטטוס","work":"המדריך, סעיף 1","text":"יש דברים שבשליטתנו ויש דברים שאינם בשליטתנו.","translation":"תרגום חופשי לעברית","source":"https://classics.mit.edu/Epictetus/epicench.html"},{"author":"אפיקטטוס","work":"המדריך, סעיף 33","text":"קבע לעצמך אופי ודרך התנהגות שתשמור עליהם ביחידות ובחברה.","translation":"תרגום חופשי לעברית","source":"https://classics.mit.edu/Epictetus/epicench.html"}]
function showEncouragement(){
 const n=Math.floor((Date.parse(selected)-Date.parse('2026-12-17'))/86400000),i=((n%7)+7)%7
 const f=db().feedback?.[selected]
 $('encouragement').textContent=f?.fatigue===3?'היום דיווחת על עייפות גבוהה. אפשר לבחור תרגול מוכר וקל, או מנוחה מכוונת. אתה יכול להחליט לפי ההרגשה.':encouragements[i]
 $('quote').replaceChildren()
 if(i===0||i===3){
 const q=verifiedQuotes[i===0?0:1],p=document.createElement('p'),link=document.createElement('a')
 p.textContent='״'+q.text+'״ — '+q.author+' · '+q.translation
 link.href=q.source;link.target='_blank';link.rel='noopener';link.textContent=q.work+' · מקור'
 $('quote').append(p,link)
 }
}
