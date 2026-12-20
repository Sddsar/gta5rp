function authorized(request, env) { return !!env.ADMIN_PIN && request.headers.get("x-admin-pin") === env.ADMIN_PIN; }
function dayKey(d=new Date()){return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);}
export async function onRequest({request,env}) {
  if(!authorized(request,env)) return Response.json({error:"Unauthorized"},{status:401});
  if(request.method==="GET"){
    const rows=await env.DB.prepare("SELECT id, created_at FROM reports ORDER BY id DESC LIMIT 100").all();
    const total=await env.DB.prepare("SELECT COUNT(*) AS n FROM reports").first();
    const today=await env.DB.prepare("SELECT COUNT(*) AS n FROM reports WHERE day_key=?").bind(dayKey()).first();
    const setting=await env.DB.prepare("SELECT value FROM settings WHERE key='hotkey'").first();
    return Response.json({entries:rows.results||[],total:total.n,today:today.n,hotkey:setting?.value||"F6"});
  }
  if(request.method==="POST"){
    await env.DB.prepare("INSERT INTO reports(created_at,day_key) VALUES(?,?)").bind(new Date().toISOString(),dayKey()).run();
    return Response.json({ok:true});
  }
  if(request.method==="DELETE"){
    const last=await env.DB.prepare("SELECT id FROM reports ORDER BY id DESC LIMIT 1").first();
    if(last) await env.DB.prepare("DELETE FROM reports WHERE id=?").bind(last.id).run();
    return Response.json({ok:true});
  }
  return new Response("Method not allowed",{status:405});
}