/* FRANDOR DENIM · agenda compartilhada com o serviço do robô. */
(() => {
  'use strict';
  const URL_KEY = 'frandor_robot_api_url_v1';
  const status = document.getElementById('robotStatus');
  const saveStatus = document.getElementById('robotSaveStatus');
  const urlInput = document.getElementById('robotApiUrl');
  const list = document.getElementById('robotPostList');
  const form = document.getElementById('robotPostForm');
  if (!status || !urlInput || !form) return;
  urlInput.value = localStorage.getItem(URL_KEY) || '';
  const apiBase = () => (localStorage.getItem(URL_KEY) || '').trim().replace(/\/+$/, '');
  const environment = () => localStorage.getItem('frandor_firebase_active_env_v1') || '';
  const authToken = async () => {
    const user = window.firebase?.auth?.().currentUser;
    if (!user) throw new Error('Entre no aplicativo com sua conta autorizada do Firebase.');
    if (!environment()) throw new Error('Selecione e carregue o ambiente de Pruebas ou Producción no Firebase.');
    return user.getIdToken();
  };
  async function request(path, options={}) {
    if (!apiBase()) throw new Error('Configure primeiro o endereço do robô.');
    const token = await authToken();
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token}`);
    headers.set('X-Frandor-Environment', environment());
    if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type','application/json');
    const response = await fetch(apiBase()+path, {...options, headers});
    const body = await response.json().catch(()=>({error:'Resposta inválida do robô.'}));
    if (!response.ok) throw new Error(body.error || `Falha do robô (${response.status}).`);
    return body;
  }
  function show(message, bad=false) { status.textContent=message; status.style.color=bad?'#a62929':''; }
  function showSave(message, bad=false) { if(!saveStatus)return; saveStatus.textContent=message; saveStatus.style.color=bad?'#a62929':'#167245'; }
  function esc(v) { return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  const dateText = v => { const d=new Date(v); return Number.isNaN(+d)?'—':d.toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'}); };
  document.getElementById('saveRobotUrl').addEventListener('click',()=>{
    const value=urlInput.value.trim().replace(/\/+$/,'');
    if(value && !/^https:\/\//i.test(value)) return show('Use o endereço HTTPS do serviço Cloudflare Workers.',true);
    localStorage.setItem(URL_KEY,value); show(value?'Endereço guardado neste aparelho. Conectando…':'Endereço removido.'); if(value)pushCachedStock(); loadPosts();
  });
  document.getElementById('refreshRobotPosts').addEventListener('click',loadPosts);
  async function pushCachedStock(){try{const raw=JSON.parse(localStorage.getItem('frandor_stock_sales_catalog_v3')||'{}');if(!Array.isArray(raw.productos))return;const products=raw.productos.map(p=>({id:String(p.id||''),name:String(p.nombre||''),sku:String(p.sku||''),saleEnabled:p.ventaActiva!==false,onlineEnabled:p.incluirEnTiendaOnline!==false,total:Object.values(p.talles||{}).reduce((sum,locs)=>sum+Object.values(locs||{}).reduce((a,n)=>a+(Number(n)||0),0),0),stock:Object.fromEntries(Object.entries(p.talles||{}).map(([size,locs])=>[size,Object.values(locs||{}).reduce((a,n)=>a+(Number(n)||0),0)])),photoUrl:''}));await request('/api/stock/snapshot',{method:'POST',body:JSON.stringify({updatedAt:new Date().toISOString(),products})});}catch(e){show(`Agenda conectada; não consegui enviar o estoque atual: ${e.message||e}`,true);}}
  async function loadProducts() {
    const select=document.getElementById('robotPostProduct');
    if(!select || !window.firebase?.firestore) return;
    const env=environment(); if(!env)return;
    try {
      const snap=await firebase.firestore().collection(`frandor_${env}_productos`).get();
      const previous=select.value;
      const products=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es'));
      select.innerHTML='<option value="">Sem produto específico</option>'+products.map(p=>`<option value="${esc(p.id)}">${esc(p.nombre||p.id)}${p.sku?' · '+esc(p.sku):''}</option>`).join('');
      if(products.some(p=>p.id===previous))select.value=previous;
    } catch(e) { show(`Não consegui carregar os produtos do Firebase: ${e.message||e}`,true); }
  }
  function draw(posts) {
    if(!posts.length){list.innerHTML='<p class="hint">Ainda não há publicações compartilhadas com o robô.</p>';return;}
    list.innerHTML=`<table><thead><tr><th>Conteúdo</th><th>Quando</th><th>Redes</th><th>Repetir</th><th>Estado</th><th>Ação</th></tr></thead><tbody>${posts.map(p=>`<tr><td><b>${esc(p.title)}</b><br><small>${esc(p.caption).slice(0,180)}</small>${p.mediaUrl?`<br><a href="${esc(p.mediaUrl)}" target="_blank" rel="noopener">Ver mídia</a>`:''}</td><td>${dateText(p.scheduledAt)}</td><td>${esc((p.platforms||[]).join(', '))}</td><td>${p.repeatApproved?'Aprovado':'Não'}</td><td>${esc(p.status||'Agendado')}${p.lastError?`<br><small>${esc(p.lastError)}</small>`:''}</td><td>${p.status==='published'?'Publicado':`<button type="button" class="btn light" data-edit-post="${esc(p.id)}">Editar</button> <button type="button" class="btn light" data-delete-post="${esc(p.id)}">Cancelar</button>`}</td></tr>`).join('')}</tbody></table>`;
  }
  async function loadPosts() {
    if(!apiBase()){show('Robot sem conexão. Configure o endereço depois que o serviço for implantado.');return;}
    try { show('Carregando a agenda compartilhada…');const data=await request('/api/posts');draw(data.posts||[]);show('Agenda sincronizada com o robô.');await loadProducts(); }
    catch(e){show(e.message||String(e),true);list.innerHTML='<p class="hint">Não foi possível carregar a agenda.</p>';}
  }
  list.addEventListener('click',async e=>{
    const edit=e.target.closest('[data-edit-post]');if(edit){try{const {posts=[]}=await request('/api/posts');const p=posts.find(x=>x.id===edit.dataset.editPost);if(!p)throw new Error('Publicação não encontrada.');document.getElementById('robotPostId').value=p.id;document.getElementById('robotPostTitle').value=p.title;document.getElementById('robotPostCaption').value=p.caption;document.getElementById('robotPostAt').value=new Date(new Date(p.scheduledAt).getTime()-new Date(p.scheduledAt).getTimezoneOffset()*60000).toISOString().slice(0,16);document.getElementById('robotPostProduct').value=p.productId||'';document.getElementById('robotRepeatApproved').checked=!!p.repeatApproved;form.querySelectorAll('[name="robotPlatform"]').forEach(x=>x.checked=(p.platforms||[]).includes(x.value));document.getElementById('robotCurrentMedia').value=p.mediaUrl||'';document.getElementById('robotPostMediaUrl').value=p.mediaUrl||'';document.getElementById('robotPostTitle').focus();show('Edite os campos e salve para atualizar a agenda do robô.');}catch(err){show(err.message||String(err),true);}return;}
    const b=e.target.closest('[data-delete-post]');if(!b)return;
    if(!confirm('Cancelar esta publicação? Se ainda não foi publicada, ela será retirada da agenda compartilhada.'))return;
    b.disabled=true;
    try { await request('/api/posts/'+encodeURIComponent(b.dataset.deletePost),{method:'DELETE'});show('Publicação cancelada e removida da agenda do robô.');await loadPosts(); }
    catch(err){show(err.message||String(err),true);b.disabled=false;}
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    showSave('');
    const platforms=[...form.querySelectorAll('[name="robotPlatform"]:checked')].map(x=>x.value),editingId=document.getElementById('robotPostId').value;
    if(!platforms.length)return show('Selecione pelo menos uma rede.',true);
    const scheduledAt=new Date(document.getElementById('robotPostAt').value);
    if(Number.isNaN(+scheduledAt))return show('Informe uma data e um horário válidos.',true);
    if(scheduledAt<=new Date())return show('A data da publicação precisa estar no futuro.',true);
    const button=form.querySelector('[type="submit"]');button.disabled=true;
    try {
      const enteredMediaUrl=document.getElementById('robotPostMediaUrl').value.trim(),previousMediaUrl=document.getElementById('robotCurrentMedia').value;
      if(enteredMediaUrl&&!/^https:\/\//i.test(enteredMediaUrl))throw new Error('Informe um endereço HTTPS público para a mídia.');
      const mediaUrl=enteredMediaUrl||previousMediaUrl,keepExistingMedia=!!editingId&&!enteredMediaUrl;
      await request('/api/posts'+(editingId?'/'+encodeURIComponent(editingId):''),{method:editingId?'PUT':'POST',body:JSON.stringify({title:document.getElementById('robotPostTitle').value.trim(),caption:document.getElementById('robotPostCaption').value.trim(),scheduledAt:scheduledAt.toISOString(),platforms,productId:document.getElementById('robotPostProduct').value||null,repeatApproved:document.getElementById('robotRepeatApproved').checked,mediaUrl:mediaUrl||null,keepExistingMedia})});
      form.reset();document.getElementById('robotPostId').value='';document.getElementById('robotCurrentMedia').value='';showSave(editingId?'Alterações salvas na agenda do robô.':'Material salvo na agenda do robô.');await loadPosts();
    } catch(err){const message=err.message||String(err);show(message,true);showSave(`Não foi possível salvar: ${message}`,true);} finally {button.disabled=false;}
  });
  window.addEventListener('frandor-state-synced',async e=>{
    if(!apiBase()||!e.detail?.products)return;
    try {await request('/api/stock/snapshot',{method:'POST',body:JSON.stringify({updatedAt:e.detail.updatedAt,products:e.detail.products})});}
    catch(err){show(`Firebase sincronizado; estoque do robô ainda não: ${err.message||err}`,true);}
  });
  window.addEventListener('frandor-role-changed',()=>{if(firebase.auth().currentUser){loadProducts();loadPosts();}});
  if(window.firebase?.auth)firebase.auth().onAuthStateChanged(user=>{if(user){loadProducts();loadPosts();}else show('Entre no aplicativo para sincronizar a agenda.');});
  document.querySelector('[data-tab="marketing"]')?.addEventListener('click',()=>{loadProducts();loadPosts();});
})();
