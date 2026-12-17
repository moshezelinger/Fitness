function validExtras(d){
const date=k=>/^\d{4}-\d\d-\d\d$/.test(k);
return Object.entries(d.feedback||{}).every(([k,f])=>date(k)&&f&&Number.isInteger(f.exercise)&&f.exercise>=0&&f.exercise<10&&[null,1,2,3].includes(f.difficulty)&&[null,1,2,3].includes(f.satisfaction)&&['','warmup','workout','pause','discard'].includes(f.use)&&(f.fatigue==null||[1,2,3].includes(f.fatigue))&&(f.borg==null||Number.isInteger(f.borg)&&f.borg>=6&&f.borg<=20)&&(f.notes==null||typeof f.notes==='string'&&f.notes.length<=2000))&&(!d.profile||(Array.isArray(d.profile.styles)&&d.profile.styles.every(n=>Number.isInteger(n)&&n>=0&&n<10)&&Number.isInteger(d.profile.duration)&&d.profile.duration>=1&&d.profile.duration<=60&&['brief','gentle','challenge'].includes(d.profile.tone)));
}
function good(d){
 return validExtras(d)&&d?.version===2&&d.goals&&Number.isInteger(d.goals.minutes)&&d.goals.minutes>0&&d.goals.minutes<=10080&&Number.isInteger(d.goals.days)&&d.goals.days>=1&&d.goals.days<=7&&d.records&&typeof d.records==='object'&&!Array.isArray(d.records)&&Object.entries(d.records).every(([k,r])=>/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(r.g)&&r.g.every(g=>['chest','back','arms','shoulders','legs','hips','core'].includes(g))&&Number.isInteger(r.m)&&Number.isInteger(r.v)&&r.m>=0&&r.v>=0&&r.m+r.v<=1440&&typeof r.rest==='boolean')&&Object.entries(d.plans||{}).every(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&typeof v==='string'&&v.length<=240)&&Object.entries(d.loads||{}).every(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&[1,2,3].includes(v))
}
async function api(req,env){
 const user=req.headers.get('oai-authenticated-user-id')
 const out=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
 if(!user)return out({error:'signin_required'},401)
 const path='journals/'+encodeURIComponent(user)+'.json'
 if(req.method==='GET'){const obj=await env.BUCKET.get(path);return out({data:obj?await obj.json():null,etag:obj?.etag||null})}
 if(req.method!=='PUT')return out({error:'method'},405)
 if(req.headers.get('Origin')!==new URL(req.url).origin)return out({error:'origin'},403)
 const raw=await req.text();if(raw.length>1000000)return out({error:'too_large'},413)
 let data;try{data=JSON.parse(raw)}catch{return out({error:'json'},400)}
 if(!good(data))return out({error:'invalid'},400)
 const etag=req.headers.get('If-Match')
 const saved=await env.BUCKET.put(path,JSON.stringify(data),{onlyIf:etag?{etagMatches:etag}:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'}})
 return saved?out({etag:saved.etag}):out({error:'conflict'},409)
}
