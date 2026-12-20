import {json,currentUser} from "../../_lib.js";
export async function onRequestGet({request,env}){const u=await currentUser(request,env);if(!u||u.role!=="owner")return json({error:"Недостаточно прав."},403);const rows=await env.DB.prepare("SELECT id,username,role,created_at FROM users ORDER BY id").all();return json({users:rows.results||[]})}
