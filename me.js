import {json,currentUser} from "../../_lib.js";
export async function onRequestGet({request,env}){const u=await currentUser(request,env);return u?json({user:u}):json({error:"Не авторизован."},401)}
