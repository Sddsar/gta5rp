const enc=new TextEncoder();
export function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8",...headers}})}
export function cookie(request,name){const raw=request.headers.get("Cookie")||"";return raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1)||null}
export function randomToken(n=32){const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,"0")).join("")}
export async function hashPassword(password,salt=randomToken(16)){const key=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),iterations:210000,hash:"SHA-256"},key,256);return {salt,hash:[...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,"0")).join("")}}
export async function verifyPassword(password,salt,expected){const got=await hashPassword(password,salt);return constantTime(got.hash,expected)}
function constantTime(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
export async function currentUser(request,env){const token=cookie(request,"rc_session");if(!token)return null;const h=await crypto.subtle.digest("SHA-256",enc.encode(token));const hash=[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("");const row=await env.DB.prepare("SELECT u.id,u.username,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").bind(hash,Date.now()).first();return row||null}
export async function requireUser(request,env){return await currentUser(request,env)}
export function sessionCookie(token){return `rc_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`}
export const clearCookie="rc_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";
export function validUsername(s){return typeof s==="string"&&/^[a-zA-Z0-9_]{3,20}$/.test(s)}
export function validPassword(s){return typeof s==="string"&&s.length>=10&&s.length<=128}
