function authorized(request,env){return !!env.ADMIN_PIN&&request.headers.get("x-admin-pin")===env.ADMIN_PIN;}
export async function onRequest({request,env}){
 if(!authorized(request,env))return Response.json({error:"Unauthorized"},{status:401});
 if(request.method!=="POST")return new Response("Method not allowed",{status:405});
 const {hotkey}=await request.json();const allowed=["F6","F7","F8","F9","F10","F11"];
 if(!allowed.includes(hotkey))return Response.json({error:"Недопустимая клавиша"},{status:400});
 await env.DB.prepare("INSERT INTO settings(key,value) VALUES('hotkey',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(hotkey).run();
 return Response.json({ok:true});
}