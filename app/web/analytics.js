function periodBounds(d,kind){
 if(kind==='day')return [d,d]
 if(kind==='week')return [sunday(d),shift(sunday(d),6)]
 const last=new Date(d.slice(0,7)+'-01T12:00Z');last.setUTCMonth(last.getUTCMonth()+1);last.setUTCDate(0)
 return [d.slice(0,7)+'-01',last.toISOString().slice(0,10)]
}
function metricValues(d,kind,getter){
 const [first,last]=periodBounds(d,kind);const ds=new Set([...Object.keys(db().records),...Object.keys(db().feedback||{}),...Object.keys(db().loads||{})])
 return [...ds].filter(x=>x>=first&&x<=last&&x<=today()).map(x=>getter(x)).filter(v=>typeof v==='number'&&Number.isFinite(v))
}
function averageCell(values,percentage=false){
 if(!values.length)return '—<small>ללא דיווחים</small>'
 const sum=values.reduce((a,b)=>a+b,0),avg=sum/values.length
 return (percentage?Math.round(avg*100)+'%':avg.toFixed(1))+'<small>'+values.length+' ימי דיווח'+(percentage?' · '+sum+' ימים סומנו':'')+'</small>'
}
function renderAnalytics(){
 const d=selected;const cols=['day','week','month'],data=db()
 const reportValue=fn=>date=>{const r=data.records[date];return r?fn(r):null}
 const metrics=[
 ['אירובי בינוני · דקות ליום',reportValue(r=>r.m)],
 ['אירובי בעצימות גבוהה · דקות ליום',reportValue(r=>r.v)],
 ['אירובי שקול · דקות ליום',reportValue(r=>r.m+2*r.v)],
 ['ימי פעילות · שיעור מימי הדיווח',reportValue(r=>+!r.rest),true],
 ['ימי מנוחה · שיעור מימי הדיווח',reportValue(r=>+r.rest),true],
 ['תרגול מיומנות · שיעור מימי הדיווח',reportValue(r=>+(r.skill===true)),true],
 ...Object.entries(groups).map(([k,label])=>[label+' · שיעור מימי הדיווח',reportValue(r=>+normalizedGroups(r).includes(k)),true]),
 ['עומס יומי · 1–3',date=>data.loads?.[date]],
 ['עייפות לפני אימון · 1–3',date=>data.feedback?.[date]?.fatigue],
 ['קושי התרגיל · 1–3',date=>data.feedback?.[date]?.difficulty],
 ['שביעות רצון · 1–3',date=>data.feedback?.[date]?.satisfaction],
 ['בורג באירובי · 6–20',date=>data.feedback?.[date]?.borg]]
 $('analytics').innerHTML='<thead><tr><th>רכיב</th><th>יום נבחר</th><th>שבוע נבחר</th><th>חודש נבחר</th></tr></thead><tbody>'+metrics.map(([label,getter,percent])=>'<tr><td>'+label+'</td>'+cols.map(c=>'<td>'+averageCell(metricValues(d,c,getter),percent)+'</td>').join('')+'</tr>').join('')+'</tbody>'
 $('analyticsRange').textContent=cols.map((c,i)=>['יום','שבוע','חודש'][i]+' '+periodBounds(d,c).map(fmt).join('–')).join(' · ')
 $('choices').textContent=cols.map((c,i)=>{
 const [a,b]=periodBounds(d,c),counts={}
 for(const [date,f] of Object.entries(data.feedback||{})){if(date>=a&&date<=b&&date<=today()&&f.use)counts[f.use]=(counts[f.use]||0)+1}
 return ['יום','שבוע','חודש'][i]+' · '+Object.entries({warmup:'חימום',workout:'אימון',pause:'השהיה',discard:'ויתור'}).map(([key,label])=>label+' '+(counts[key]||0)).join(' | ')
 }).join(' • ')+' · בחירות אלה מוצגות כספירה. להערות חופשיות אין ממוצע מספרי.'
}
