const $=s=>document.querySelector(s);let me=null,hotkey='F6';
async function api(path,method='GET',body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json'},credentials:'same-origin',body:body?JSON.stringify(body):undefined});let d={};try{d=await r.json()}catch{}if(!r.ok)throw Error(d.error||'Ошибка');return d}
function msg(t,err=false){$('#authError').textContent=err?t:'';$('#toast').textContent=err?'':t;setTimeout(()=>{$('#toast').textContent=''},2500)}
function tab(which){$('#loginForm').hidden=which!=='login';$('#registerForm').hidden=which!=='register';$('#loginTab').classList.toggle('active',which==='login');$('#registerTab').classList.toggle('active',which==='register');msg('')}
$('#loginTab').onclick=()=>tab('login');$('#registerTab').onclick=()=>tab('register');
function showPanel(u){me=u;$('#auth').hidden=true;$('#panel').hidden=false;$('#who').textContent=u.username;$('#role').textContent=u.role==='owner'?' / ВЛАДЕЛЕЦ':'';$('#owner').hidden=u.role!=='owner';load()}
function showAuth(){me=null;$('#panel').hidden=true;$('#auth').hidden=false}
async function load(){const d=await api('reports');$('#total').textContent=d.total;$('#today').textContent=d.today;hotkey=d.hotkey||'F6';$('#hotkey').value=hotkey;$('#hotkeyText').textContent=hotkey;$('#entries').innerHTML=d.entries.length?d.entries.map(x=>`<div class="entry"><span>${new Date(x.created_at).toLocaleString('ru-RU')}</span><b>+1 REP</b></div>`).join(''):'<p class="empty">Записей пока нет.</p>';if(me.role==='owner')await loadUsers()}
$('#loginBtn').onclick=async()=>{try{const d=await api('auth/login','POST',{username:$('#loginName').value,password:$('#loginPass').value});showPanel(d.user);msg('Вход выполнен')}catch(e){msg(e.message,true)}};
$('#registerBtn').onclick=async()=>{try{const d=await api('auth/register','POST',{username:$('#regName').value,password:$('#regPass').value,invite:$('#invite').value});showPanel(d.user)}catch(e){msg(e.message,true)}};
$('#logout').onclick=async()=>{await api('auth/logout','POST',{});showAuth()};
$('#add').onclick=async()=>{try{await api('reports','POST',{});await load();msg('Репорт засчитан')}catch(e){msg(e.message)}};
$('#undo').onclick=async()=>{try{await api('reports','DELETE');await load();msg('Последняя запись отменена')}catch(e){msg(e.message)}};
$('#hotkey').onchange=async e=>{try{await api('reports','PUT',{hotkey:e.target.value});await load()}catch(err){msg(err.message)}};
document.addEventListener('keydown',e=>{if(me&&e.key===hotkey&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();$('#add').click()}});
$('#makeInvite').onclick=async()=>{try{const d=await api('admin/invites','POST',{label:$('#inviteLabel').value});$('#inviteResult').innerHTML=`<div class="code">Код: <b>${d.code}</b><br><small>Передай его новому администратору. Код одноразовый.</small></div>`;$('#inviteLabel').value='';}catch(e){msg(e.message)}};
async function loadUsers(){const d=await api('admin/users');$('#users').innerHTML=d.users.map(u=>`<div class="userline"><span>${u.username}</span><span>${u.role==='owner'?'Владелец':'Администратор'}</span></div>`).join('')}
(async()=>{try{const d=await api('auth/me');showPanel(d.user)}catch{showAuth()}})();