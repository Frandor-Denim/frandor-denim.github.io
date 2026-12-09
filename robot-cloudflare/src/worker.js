const ALLOWED_PLATFORMS = new Set(['instagram','tiktok','whatsapp_status']);
const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
const nowIso = () => new Date().toISOString();
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status,headers:{'content-type':'application/json; charset=utf-8',...headers}});
function cors(request, env) {
  const origin=request.headers.get('Origin')||'';
  const allowed=origin===env.APP_ORIGIN || origin==='http://localhost:8788' || origin==='http://127.0.0.1:8788';
  return {'access-control-allow-origin':allowed?origin:'null','access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS','access-control-allow-headers':'Authorization,Content-Type,X-Frandor-Environment','access-control-max-age':'86400','vary':'Origin'};
}
async function authorize(request, env) {
  const token=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
  const environment=request.headers.get('X-Frandor-Environment');
  if(!token) throw new Error('Faça login no aplicativo.');
  if(!['test','live'].includes(environment)) throw new Error('Selecione um ambiente válido no Firebase.');
  const check=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(env.FIREBASE_API_KEY)}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({idToken:token})});
  const auth=await check.json().catch(()=>({}));
  const user=auth.users?.[0];
  if(!check.ok||!user?.localId) throw new Error('A sessão do Firebase expirou. Entre novamente no aplicativo.');
  const url=`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(env.FIREBASE_PROJECT_ID)}/databases/(default)/documents/frandor_access/${encodeURIComponent(user.localId)}`;
  const profileResponse=await fetch(url,{headers:{authorization:`Bearer ${token}`}});
  const profile=await profileResponse.json().catch(()=>({}));
  if(!profileResponse.ok) throw new Error('Não foi possível validar a autorização em frandor_access.');
  if(profile.fields?.activo?.booleanValue!==true) throw new Error('Esta conta não está autorizada no aplicativo.');
  return {uid:user.localId,email:user.email||'',environment};
}
function mediaUrl(request, env, key) { return `${env.PUBLIC_BASE_URL||new URL(request.url).origin}/media/${encodeURIComponent(key)}`; }
async function getPosts(env, environment) {
  const rows=await env.DB.prepare('SELECT * FROM posts WHERE environment=? ORDER BY scheduled_at ASC, created_at DESC LIMIT 200').bind(environment).all();
  return (rows.results||[]).map(row=>({id:row.id,title:row.title,caption:row.caption,scheduledAt:row.scheduled_at,platforms:JSON.parse(row.platforms_json||'[]'),repeatApproved:!!row.repeat_approved,productId:row.product_id||null,mediaKey:row.media_key||'',mediaUrl:row.media_key?`${env.PUBLIC_BASE_URL||'https://worker.invalid'}/media/${encodeURIComponent(row.media_key)}`:'',status:row.status,lastPublishedAt:row.last_published_at,lastError:row.last_error}));
}
async function savePost(request, env, actor, existingId=null) {
  const body=await request.json();
  const title=String(body.title||'').trim(),caption=String(body.caption||'').trim(),scheduledAt=String(body.scheduledAt||'');
  const when=new Date(scheduledAt);
  const platforms=[...new Set(Array.isArray(body.platforms)?body.platforms:[])];
  if(!title||title.length>100) return json({error:'O nome interno deve ter entre 1 e 100 caracteres.'},400);
  if(!caption||caption.length>2200) return json({error:'O texto deve ter entre 1 e 2200 caracteres.'},400);
  if(Number.isNaN(+when)||when<=new Date()) return json({error:'A data e o horário precisam estar no futuro.'},400);
  if(!platforms.length||platforms.some(p=>!ALLOWED_PLATFORMS.has(p))) return json({error:'Selecione Instagram, TikTok ou Estado do WhatsApp.'},400);
  if(body.mediaKey && (!/^[a-zA-Z0-9._-]{1,140}$/.test(String(body.mediaKey)) || !(await env.MEDIA.head(String(body.mediaKey))))) return json({error:'Envie a mídia pelo formulário antes de salvar.'},400);
  const id=existingId||crypto.randomUUID(),environment=actor.environment,stamp=nowIso();
  const previous=existingId?await env.DB.prepare('SELECT * FROM posts WHERE id=? AND environment=?').bind(id,environment).first():null;
  if(existingId&&!previous) return json({error:'A publicação não existe neste ambiente.'},404);
  if(previous?.status==='published') return json({error:'Uma publicação já enviada às redes não pode ser editada por aqui.'},409);
  const mediaKey=body.keepExistingMedia&&previous?.media_key?previous.media_key:(body.mediaKey||null);
  await env.DB.prepare(`INSERT INTO posts (id,environment,title,caption,scheduled_at,platforms_json,repeat_approved,product_id,media_key,status,last_published_at,last_error,created_by,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,'scheduled',NULL,NULL,?,?,?)
    ON CONFLICT(id) DO UPDATE SET title=excluded.title,caption=excluded.caption,scheduled_at=excluded.scheduled_at,platforms_json=excluded.platforms_json,repeat_approved=excluded.repeat_approved,product_id=excluded.product_id,media_key=excluded.media_key,status='scheduled',last_error=NULL,updated_at=excluded.updated_at`)
    .bind(id,environment,title,caption,when.toISOString(),JSON.stringify(platforms),body.repeatApproved?1:0,body.productId||null,mediaKey,actor.uid,stamp,stamp).run();
  return json({id,status:'scheduled'});
}
async function storeMedia(request, env) {
  const form=await request.formData(),file=form.get('file');
  if(!(file instanceof File)) return json({error:'Selecione uma foto ou um vídeo.'},400);
  if(file.size<1||file.size>MAX_MEDIA_BYTES) return json({error:'O arquivo deve ter até 25 MB.'},413);
  if(!/^image\/(jpeg|png|webp)|^video\/(mp4|quicktime|webm)$/.test(file.type)) return json({error:'Formato de mídia não aceito. Use JPG, PNG, WEBP, MP4, MOV ou WEBM.'},415);
  const key=`${crypto.randomUUID()}-${String(file.name||'media').replace(/[^a-zA-Z0-9._-]/g,'_').slice(-80)}`;
  await env.MEDIA.put(key,file.stream(),{httpMetadata:{contentType:file.type,cacheControl:'public, max-age=86400'}});
  return json({key,url:mediaUrl(request,env,key)});
}
async function snapshot(request, env, actor) {
  const body=await request.json(),products=Array.isArray(body.products)?body.products:[];
  if(products.length>5000) return json({error:'Snapshot excede o limite de produtos.'},413);
  const cleaned=products.map(p=>({id:String(p.id||'').slice(0,150),name:String(p.name||'').slice(0,200),sku:String(p.sku||'').slice(0,80),saleEnabled:p.saleEnabled!==false,onlineEnabled:p.onlineEnabled===true,total:Math.max(0,Number(p.total)||0),stock:p.stock&&typeof p.stock==='object'?p.stock:{},photoUrl:String(p.photoUrl||'').startsWith('https://')?String(p.photoUrl):''})).filter(p=>p.id);
  await env.DB.prepare(`INSERT INTO stock_snapshot(environment,payload_json,updated_at) VALUES(?,?,?) ON CONFLICT(environment) DO UPDATE SET payload_json=excluded.payload_json,updated_at=excluded.updated_at`).bind(actor.environment,JSON.stringify(cleaned),String(body.updatedAt||nowIso())).run();
  return json({ok:true,products:cleaned.length,environment:actor.environment});
}
async function publishInstagram(post, env) {
  if(env.ENABLE_INSTAGRAM_PUBLISHING!=='true') throw new Error('Publicação automática desativada. Ative-a somente depois dos testes e da autorização da conta.');
  if(!env.INSTAGRAM_ACCESS_TOKEN||!env.INSTAGRAM_ACCOUNT_ID) throw new Error('Configure INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_ACCOUNT_ID nos secrets do Worker.');
  if(!post.media_key) throw new Error('Instagram precisa de uma foto ou um vídeo anexado.');
  const media=await env.MEDIA.head(post.media_key);
  if(!media) throw new Error('O arquivo de mídia não foi encontrado.');
  const type=media.httpMetadata?.contentType||'';
  const host=(env.INSTAGRAM_GRAPH_HOST||'graph.instagram.com').replace(/^https?:\/\//,'').replace(/\/$/,'');
  const version=env.INSTAGRAM_GRAPH_VERSION||'v27.0';
  const base=`https://${host}/${version}`;
  const form=new FormData();
  form.set('caption',post.caption);
  form.set('access_token',env.INSTAGRAM_ACCESS_TOKEN);
  if(type.startsWith('image/'))form.set('image_url',mediaUrl({url:env.PUBLIC_BASE_URL||'https://worker.invalid'},env,post.media_key));
  else if(type.startsWith('video/')){form.set('media_type','REELS');form.set('video_url',mediaUrl({url:env.PUBLIC_BASE_URL||'https://worker.invalid'},env,post.media_key));form.set('share_to_feed','true');}
  else throw new Error('Instagram aceita somente foto ou vídeo nesta versão.');
  const created=await fetch(`${base}/${encodeURIComponent(env.INSTAGRAM_ACCOUNT_ID)}/media`,{method:'POST',body:form});
  const container=await created.json().catch(()=>({}));
  if(!created.ok||container.error||!container.id)throw new Error(container.error?.message||`Meta recusou a criação da mídia (${created.status}).`);
  if(type.startsWith('video/')){
    let ready=false;
    for(let attempt=0;attempt<8;attempt++){
      if(attempt)await new Promise(resolve=>setTimeout(resolve,3000));
      const check=await fetch(`${base}/${encodeURIComponent(container.id)}?fields=status_code&access_token=${encodeURIComponent(env.INSTAGRAM_ACCESS_TOKEN)}`);
      const info=await check.json().catch(()=>({}));
      if(info.status_code==='FINISHED'){ready=true;break;}
      if(info.status_code==='ERROR')throw new Error('Instagram informou erro ao processar o vídeo.');
    }
    if(!ready)throw new Error('O vídeo ainda está sendo processado pela Instagram; será necessário tentar novamente.');
  }
  const publishForm=new FormData();publishForm.set('creation_id',container.id);publishForm.set('access_token',env.INSTAGRAM_ACCESS_TOKEN);
  const published=await fetch(`${base}/${encodeURIComponent(env.INSTAGRAM_ACCOUNT_ID)}/media_publish`,{method:'POST',body:publishForm});
  const result=await published.json().catch(()=>({}));
  if(!published.ok||result.error||!result.id)throw new Error(result.error?.message||`Meta recusou a publicação (${published.status}).`);
  return result.id;
}
async function deliverPost(post, env, environment) {
  const platforms=JSON.parse(post.platforms_json||'[]');let allPublished=true;const errors=[];
  for(const platform of platforms){
    const prior=await env.DB.prepare("SELECT id FROM deliveries WHERE post_id=? AND environment=? AND platform=? AND status='published' LIMIT 1").bind(post.id,environment,platform).first();
    if(prior)continue;
    let result;
    try{
      if(platform==='instagram'){
        const remoteId=await publishInstagram(post,env);
        result={platform,status:'published',error:null,remoteId};
      }else if(platform==='tiktok'){
        result={platform,status:'waiting_for_connection',error:'O conector TikTok exige app de desenvolvedor, escopo video.publish aprovado e configuração da transferência de mídia.'};
      }else{
        result={platform,status:'not_supported',error:'Esta versão não publica Status do WhatsApp pela API oficial.'};
      }
    }catch(e){result={platform,status:'error',error:e.message||'Falha ao publicar.'};}
    if(result.status!=='published'){allPublished=false;errors.push(`${platform}: ${result.error}`);}
    await env.DB.prepare('INSERT INTO deliveries(post_id,environment,platform,status,error,attempted_at) VALUES(?,?,?,?,?,?)').bind(post.id,environment,platform,result.status,result.error,nowIso()).run();
  }
  const finalStatus=allPublished?'published':'partial_or_waiting';
  await env.DB.prepare('UPDATE posts SET status=?,last_published_at=CASE WHEN ?=1 THEN ? ELSE last_published_at END,last_error=?,updated_at=? WHERE id=? AND environment=?').bind(finalStatus,allPublished?1:0,nowIso(),errors.join(' | ')||null,nowIso(),post.id,environment).run();
}
async function productAvailable(env, environment, productId) {
  if(!productId)return true;
  const row=await env.DB.prepare('SELECT payload_json FROM stock_snapshot WHERE environment=?').bind(environment).first();
  if(!row)return false;
  const product=JSON.parse(row.payload_json).find(p=>p.id===productId);
  return !!product&&product.saleEnabled===true&&product.onlineEnabled===true&&product.total>0;
}
async function runSchedule(env) {
  const now=nowIso();
  const due=await env.DB.prepare("SELECT * FROM posts WHERE environment='live' AND status='scheduled' AND scheduled_at<=? ORDER BY scheduled_at ASC LIMIT 20").bind(now).all();
  for(const post of due.results||[]) {
    if(!(await productAvailable(env,'live',post.product_id))) {
      await env.DB.prepare("UPDATE posts SET status='skipped_out_of_stock',last_error='Produto pausado para venda/divulgação ou sem estoque vendível.',updated_at=? WHERE id=?").bind(now,post.id).run();
      continue;
    }
    await deliverPost(post,env,'live');
  }
  const local=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Argentina/Buenos_Aires'}));
  const hh=Number(env.FALLBACK_HOUR_AR||12),mm=Number(env.FALLBACK_MINUTE_AR||0);
  if(local.getHours()!==hh||local.getMinutes()!==mm)return;
  const dayKey=`${local.getFullYear()}-${String(local.getMonth()+1).padStart(2,'0')}-${String(local.getDate()).padStart(2,'0')}`;
  const scheduled=await env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE environment='live' AND substr(scheduled_at,1,10)=? AND status NOT IN ('cancelled')").bind(dayKey).first();
  if(Number(scheduled?.n||0)>0)return;
  const candidates=await env.DB.prepare("SELECT * FROM posts WHERE environment='live' AND repeat_approved=1 AND status IN ('scheduled','partial_or_waiting','waiting_for_connection','published','skipped_out_of_stock') AND (last_published_at IS NULL OR substr(last_published_at,1,10)<>?) ORDER BY COALESCE(last_published_at,'1970-01-01') ASC, created_at ASC LIMIT 30").bind(dayKey).all();
  for(const post of candidates.results||[]) {
    if(!(await productAvailable(env,'live',post.product_id)))continue;
    await deliverPost(post,env,'live');
    break;
  }
}
export default {
  async fetch(request,env,ctx) {
    const headers=cors(request,env),url=new URL(request.url),path=url.pathname;
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(path.startsWith('/media/')) {
      if(request.method!=='GET')return new Response('Method not allowed',{status:405,headers});
      const key=decodeURIComponent(path.slice('/media/'.length));
      const object=await env.MEDIA.get(key);
      if(!object)return new Response('Not found',{status:404,headers});
      const h=new Headers(headers);object.writeHttpMetadata(h);h.set('etag',object.httpEtag);h.set('cache-control','public, max-age=86400');
      return new Response(object.body,{headers:h});
    }
    if(path==='/api/health'&&request.method==='GET')return json({ok:true,service:'frandor-denim-robot',time:nowIso()},200,headers);
    if(!path.startsWith('/api/'))return json({error:'Rota não encontrada.'},404,headers);
    let actor;try{actor=await authorize(request,env)}catch(e){return json({error:e.message||'Acesso negado.'},401,headers)}
    if(path==='/api/posts'&&request.method==='GET')return json({posts:await getPosts(env,actor.environment)},200,headers);
    if(path==='/api/posts'&&request.method==='POST') {const r=await savePost(request,env,actor);return new Response(r.body,{status:r.status,headers:{...Object.fromEntries(r.headers),...headers}})}
    const postMatch=path.match(/^\/api\/posts\/([a-zA-Z0-9_-]+)$/);
    if(postMatch&&request.method==='PUT') {const r=await savePost(request,env,actor,postMatch[1]);return new Response(r.body,{status:r.status,headers:{...Object.fromEntries(r.headers),...headers}})}
    if(postMatch&&request.method==='DELETE') {
      const row=await env.DB.prepare('SELECT status,media_key FROM posts WHERE id=? AND environment=?').bind(postMatch[1],actor.environment).first();
      if(!row)return json({error:'Publicação não encontrada.'},404,headers);
      if(row.status==='published')return json({error:'A publicação já saiu nas redes. A remoção precisa ser feita separadamente na rede.'},409,headers);
      await env.DB.prepare('DELETE FROM posts WHERE id=? AND environment=?').bind(postMatch[1],actor.environment).run();
      if(row.media_key)await env.MEDIA.delete(row.media_key);
      return json({ok:true},200,headers);
    }
    if(path==='/api/media'&&request.method==='POST'){const r=await storeMedia(request,env);return new Response(r.body,{status:r.status,headers:{...Object.fromEntries(r.headers),...headers}})}
    if(path==='/api/stock/snapshot'&&request.method==='POST'){const r=await snapshot(request,env,actor);return new Response(r.body,{status:r.status,headers:{...Object.fromEntries(r.headers),...headers}})}
    return json({error:'Rota não encontrada.'},404,headers);
  },
  async scheduled(event,env,ctx) { ctx.waitUntil(runSchedule(env)); }
};
