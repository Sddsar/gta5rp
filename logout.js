import {json,cookie,clearCookie} from "../../_lib.js";
const enc=new TextEncoder();async function tokenHash(t){const h=await crypto.subtle.digest("SHA-256",enc.encode(t));return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")}
export async function onRequestPost({request,env}){const t=cookie(request,"rc_session");if(t){const h=await tokenHash(t);await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(h).run()}return json({ok:true},200,{"set-cookie":clearCookie})}
