const $=s=>document.querySelector(s);let pin=localStorage.getItem('rc_pin')||'';let state={};
async function api(path,method='GET',body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json','x-admin-pin':pin},body:body?JSON.stringify(body):undefined});let d={};try{d=await r.json()}catch{}if(!r.ok)throw Error(d.error||'Ошибка запроса');return d}
function notify(t){$('#toast').textContent=t;setTimeout(()=>$('#toast').textContent='',2200)}
function showApp(){ $('#auth').hidden=true;$('#app').hidden=false; }
function showAuth(msg=''){ $('#auth').hidden=false;$('#app').hidden=true;$('#authError').textContent=msg; }
async function refresh(){state=await api('reports');$('#total').textContent=state.total;$('#today').textContent=state.today;$('#hotkey').value=state.hotkey||'F6';$('#hotkeyView').textContent=state.hotkey||'F6';$('#entries').innerHTML=state.entries.length?state.entries.map(x=>`<div class="entry"><span>${new Date(x.created_at).toLocaleString('ru-RU')}</span><b>+1 REP</b></div>`).join(''):'<p class="empty">Пока записей нет.</p>'}
async function login(){pin=$('#pin').value.trim();try{await refresh();localStorage.setItem('rc_pin',pin);showApp()}catch(e){pin='';showAuth('Неверный PIN или сервер недоступен.');}}
$('#login').onclick=login;$('#pin').addEventListener('keydown',e=>{if(e.key==='Enter')login()});
$('#add').onclick=async()=>{try{await api('reports','POST',{});await refresh();notify('Репорт засчитан.')}catch(e){notify(e.message)}};
$('#undo').onclick=async()=>{try{await api('reports','DELETE');await refresh();notify('Последняя запись отменена.')}catch(e){notify(e.message)}};
$('#hotkey').onchange=async e=>{try{await api('settings','POST',{hotkey:e.target.value});await refresh()}catch(err){notify(err.message)}};
document.addEventListener('keydown',e=>{if(!$('#app').hidden&&e.key===($('#hotkey').value||'F6')&&!e.repeat){e.preventDefault();$('#add').click()}});
$('#logout').onclick=()=>{localStorage.removeItem('rc_pin');pin='';$('#pin').value='';showAuth()};
if(pin){$('#pin').value=pin;login()}