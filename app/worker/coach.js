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
