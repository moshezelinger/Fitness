import json
from pathlib import Path
root=Path(__file__).resolve().parent.parent
assets={('/' if p.name=='index.html' else '/'+p.name):{'type':'text/html; charset=utf-8' if p.suffix=='.html' else 'text/javascript; charset=utf-8','body':p.read_text()} for p in (root/'web').glob('*') if p.is_file()}
code=(root/'worker/coach.js').read_text()+'\n'+(root/'worker/api.js').read_text()+'\nconst assets='+json.dumps(assets,ensure_ascii=False)+""";
export default {async fetch(req,env){try{
const p=new URL(req.url).pathname;
if(p==='/api/coach/report-skill')return await recordSkillReport(req,env);
if(p==='/api/coach')return await coachSnapshot(req,env);
if(p==='/api/journal')return await api(req,env);
const a=assets[p];return a?new Response(a.body,{headers:{'Content-Type':a.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}}):new Response('Not found',{status:404})
}catch{return Response.json({error:'server_error'},{status:500})}}}
"""
(root/'dist/server').mkdir(parents=True,exist_ok=True)
(root/'dist/server/index.js').write_text(code)
(root/'dist/.openai').mkdir(exist_ok=True)
(root/'dist/.openai/hosting.json').write_text((root/'.openai/hosting.json').read_text())
