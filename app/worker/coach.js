// Read-only service endpoint. Deployment must remain owner-private.
// Service authentication is enforced by Sites dispatch, not query parameters.
async function coachSnapshot(req,env){
 const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 if(req.method!=='GET')return response({error:'method_not_allowed'},405);
 const files=await env.BUCKET.list({prefix:'journals/',limit:2});
 if(files.truncated||files.objects.length>1)return response({error:'ambiguous_user_scope'},409);
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jerusalem'}).format(new Date());
 if(!files.objects.length)return response({status:'no_data',date:day,readOnly:true});
 const obj=await env.BUCKET.get(files.objects[0].key);
 if(!obj)return response({error:'journal_not_found'},503);
 const data=await obj.json();
 const shiftDay=n=>{const d=new Date(day+'T12:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 const filter=(source,from,to)=>Object.fromEntries(Object.entries(source||{}).filter(([date])=>date>=from&&date<=to));
 return response({status:'ok',date:day,readOnly:true,goals:data.goals,profile:data.profile||{},today:{record:data.records?.[day]||null,feedback:data.feedback?.[day]||null,load:data.loads?.[day]||null,plan:data.plans?.[day]||null},records:filter(data.records,shiftDay(-27),day),feedback:filter(data.feedback,shiftDay(-27),day),loads:filter(data.loads,shiftDay(-27),day),plans:filter(data.plans,shiftDay(-27),shiftDay(7)),note:'Missing records are unknown. Plans and feedback alone are not completed activities.'});
}

// Explicit user-reported skill completion. No arbitrary journal replacement.
async function recordSkillReport(req,env){
 const out=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
 if(req.method!=='POST')return out({error:'method'},405);
 let input;try{input=await req.json()}catch{return out({error:'json'},400)}
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jerusalem'}).format(new Date());
 if(!/^\d{4}-\d\d-\d\d$/.test(input.date)||input.date>now||new Date(input.date+'T12:00Z').toISOString().slice(0,10)!==input.date||!Number.isInteger(input.exercise)||input.exercise<0||input.exercise>9||![1,2,3].includes(input.difficulty))return out({error:'invalid'},400);
 const listing=await env.BUCKET.list({prefix:'journals/',limit:2});
 if(listing.truncated||listing.objects.length!==1)return out({error:'ambiguous_user_scope'},409);
 const key=listing.objects[0].key,obj=await env.BUCKET.get(key);
 if(!obj)return out({error:'no_journal'},409);
 const data=await obj.json();data.records??={};data.feedback??={};
 const oldFeedback=data.feedback[input.date];
 if(oldFeedback&&oldFeedback.exercise!==input.exercise)return out({error:'different_exercise_feedback_exists'},409);
 data.records[input.date]={...(data.records[input.date]||{g:[],m:0,v:0}),skill:true,rest:false};
 data.feedback[input.date]={difficulty:null,satisfaction:null,use:'',...(oldFeedback||{}),exercise:input.exercise,difficulty:input.difficulty};
 const saved=await env.BUCKET.put(key,JSON.stringify(data),{onlyIf:{etagMatches:obj.etag},httpMetadata:{contentType:'application/json'}});
 return saved?out({saved:true,date:input.date,record:data.records[input.date],feedback:data.feedback[input.date]}):out({error:'conflict'},409);
}
