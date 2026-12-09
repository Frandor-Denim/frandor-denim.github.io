/* Frandor Denim · Firebase Auth + sincronización explícita y separada por ambiente. */
(() => {
  'use strict';
  const firebaseConfig = {
    apiKey: 'AIzaSyBmz5WTPPyCFMdQ6urDtkTREnUTBqIeGuI',
    authDomain: 'frandor-denim.firebaseapp.com',
    projectId: 'frandor-denim',
    storageBucket: 'frandor-denim.firebasestorage.app',
    messagingSenderId: '612589965207',
    appId: '1:612589965207:web:05d5637d6c996386ab7ed2',
    measurementId: 'G-LRBG0TJ863'
  };
  const kinds = ['productos','historial','clientes','localizaciones','telas','insumos','comprasEmpresa','ordenesProduccion','lavados','lavanderias','cuentasCorrientes','talleres'];
  const activeKey = 'frandor_firebase_active_env_v1';
  let auth, db, activeEnv = localStorage.getItem(activeKey) || '', syncBusy = false, saveTimer = 0, currentRole = '', accessGranted = false;
  const $ = (s, r=document) => r.querySelector(s);
  const gate = $('#accessGate'), gateStatus = $('#accessGateStatus'), gateLogin = $('#accessGateLogin');
  let gateRetry = false;
  const withTimeout = (promise, ms, message) => {
    let timer;
    return Promise.race([promise, new Promise((_, reject) => { timer=setTimeout(() => reject(new Error(message)), ms); })]).finally(() => clearTimeout(timer));
  };
  function setGate(granted, message) {
    accessGranted = !!granted;
    if (gate) gate.style.display = accessGranted ? 'none' : 'flex';
    if (gateStatus && message) gateStatus.textContent = message;
    if (gateLogin) gateLogin.disabled = false;
  }
  const safeId = value => String(value ?? '').replaceAll('/', '_').slice(0, 140) || 'sin-id';
  const collectionName = (env, key) => `frandor_${env}_${key}`;
  const plain = value => JSON.parse(JSON.stringify(value));
  const ui = document.createElement('section');
  ui.id='firebaseConnectionCard';
  ui.style.cssText='max-width:1240px;margin:12px auto;padding:14px 16px;border:1px solid #d8e2ee;border-radius:12px;background:#fff;color:#172b4d;box-shadow:0 3px 12px #10243b0d';
  ui.innerHTML=`<div style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b>Conexión Firebase</b><div id="fbStatus" style="font-size:.9rem;color:#596579;margin-top:4px">Desconectado · los cambios siguen guardándose en este dispositivo.</div></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label for="fbEnv" style="font-size:.9rem">Ambiente</label><select id="fbEnv" style="padding:8px;border:1px solid #ccd6e2;border-radius:8px"><option value="test">Pruebas</option><option value="live">Producción</option></select><button id="fbConnect" class="btn light" type="button">Ingresar</button><button id="fbSignOut" class="btn light" type="button" hidden>Salir</button></div></div><div id="fbActions" style="margin-top:10px;font-size:.9rem;color:#596579">Inicie sesión para consultar la nube. La app no enviará sus datos locales hasta que elija registros y confirme la importación.</div>`;
  document.body.insertBefore(ui, document.querySelector('main') || document.body.firstChild);
  const status = $('#fbStatus'), actions = $('#fbActions'), envSelect = $('#fbEnv'), connect = $('#fbConnect'), signOut = $('#fbSignOut');
  envSelect.value = activeEnv || 'test';
  const modal=document.createElement('dialog');
  modal.innerHTML=`<form id="fbLoginForm" method="dialog" style="min-width:min(90vw,360px);padding:8px"><img id="fbLoginLogo" alt="Marca FRANDOR DENIM" style="display:block;width:92px;height:92px;object-fit:cover;border-radius:50%;border:1px solid #c9a45c;margin:0 auto 12px"><h2 style="margin-top:0;text-align:center">Iniciar sesión</h2><label for="fbEmail">Correo electrónico</label><input id="fbEmail" type="email" autocomplete="username" required style="width:100%;padding:10px;margin:5px 0 12px"><label for="fbPassword">Contraseña</label><input id="fbPassword" type="password" autocomplete="current-password" required style="width:100%;padding:10px;margin:5px 0 14px"><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn light" value="cancel">Cancelar</button><button id="fbLoginSubmit" class="btn gold" value="login">Ingresar</button></div><p id="fbLoginError" class="hint" role="alert"></p></form>`;
  document.body.append(modal);
  const modalLogo=$('#fbLoginLogo',modal); if(modalLogo&&window.FRANDOR_BRAND_LOGO) modalLogo.src=window.FRANDOR_BRAND_LOGO;
  const error=$('#fbLoginError',modal);
  if (!window.firebase) { status.textContent='No se pudo cargar Firebase. Compruebe su conexión a internet.'; if(gateStatus)gateStatus.textContent='No se pudo cargar Firebase. Compruebe su conexión a internet y vuelva a cargar la página.'; return; }
  try { firebase.initializeApp(firebaseConfig); auth=firebase.auth(); db=firebase.firestore(); }
  catch (e) { status.textContent='No se pudo iniciar Firebase: '+(e.message||e); if(gateStatus)gateStatus.textContent='No se pudo iniciar la conexión segura. Recargue la página o contacte al administrador.'; return; }
  if(gateStatus)gateStatus.textContent='Inicie sesión para acceder a las funciones y los datos.';
  function updateControls(user) {
    connect.hidden=!!user; signOut.hidden=!user;
    status.textContent=user ? `Sesión iniciada: ${user.email || user.uid} · Ambiente: ${envSelect.value==='test'?'Pruebas':'Producción'}.` : 'Desconectado · los cambios siguen guardándose en este dispositivo.';
    actions.innerHTML=user ? `<span id="fbCloudStatus">Elija los registros en “Preparar Firebase” y use “Enviar selección al ambiente ${envSelect.value==='test'?'de pruebas':'de producción'}”.</span>` : 'Inicie sesión para consultar la nube. La app no enviará sus datos locales hasta que elija registros y confirme la importación.';
  }
  const readRemote = async env => {
    const out={productos:[],historial:[],clientes:[],localizaciones:[],telas:[],insumos:[],comprasEmpresa:[],ordenesProduccion:[],lavados:[],lavanderias:[],cuentasCorrientes:[],talleres:[]};
    for (const kind of kinds) {
      const snap=await db.collection(collectionName(env,kind)).get();
      out[kind]=snap.docs.map(doc=>{const data=doc.data();return kind==='talleres'?data.nombre:data;});
    }
    const settings=await db.collection(collectionName(env,'ajustes')).doc('principal').get();
    if(settings.exists) out.minSurtido=Number(settings.data().minSurtido||6);
    const meta=await db.collection('frandor_sync_meta').doc(env).get();
    return {state:out, initialized:!!meta.data()?.initialized, version:Number(meta.data()?.version||0)};
  };
  async function writeState(env, raw, expectedVersion=null) {
    const metaRef=db.collection('frandor_sync_meta').doc(env);
    const meta=await metaRef.get(); const current=Number(meta.data()?.version||0);
    if(expectedVersion!==null && current!==expectedVersion) throw new Error('Los datos en Firebase cambiaron desde la última lectura. Actualice la página antes de guardar para evitar sobrescribir cambios de otro dispositivo.');
    for(const kind of kinds) {
      const list=Array.isArray(raw[kind])?raw[kind]:[];
      const col=db.collection(collectionName(env,kind));
      const existing=await col.get();
      const byId=new Map(list.map((item,i)=>{const id=safeId(typeof item==='string'?(kind==='talleres'?item:`registro_${i}`):(item?.id ?? item?.uid ?? `registro_${i}`));const copy=typeof item==='string'?{id,nombre:item}:plain(item);copy.id=copy.id||id;return [id,copy]}));
      let batch=db.batch(), ops=0;
      for(const doc of existing.docs) if(!byId.has(doc.id)){batch.delete(doc.ref);ops++;}
      for(const [id,item] of byId){batch.set(col.doc(id),item);ops++;if(ops>=400){await batch.commit();batch=db.batch();ops=0;}}
      if(ops) await batch.commit();
    }
    await metaRef.set({initialized:true,version:current+1,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedBy:auth.currentUser.uid});
    const settingCol=db.collection(collectionName(env,'ajustes'));
    await settingCol.doc('principal').set({minSurtido:Number(raw.minSurtido||6)});
    return current+1;
  }
  async function applyRemote(env) {
    const remote=await readRemote(env);
    if(!remote.initialized){activeEnv='';localStorage.removeItem(activeKey);return {initialized:false};}
    if(!Array.isArray(remote.state.localizaciones)||!remote.state.localizaciones.length) throw new Error('La base no tiene tiendas/deposito. Vuelva a preparar una selección que incluya las localizaciones.');
    if(typeof window.normalizeState==='function') state=normalizeState(remote.state); else state=remote.state;
    localStorage.setItem(KEY,JSON.stringify(state));
    activeEnv=env;localStorage.setItem(activeKey,env);
    if(typeof render==='function') render();
    notifyRobotStock();
    return {initialized:true,version:remote.version};
  }
  window.FrandorFirebase={
    getCurrentRole(){return currentRole;},
    async importSelected(bundle,env=envSelect.value){
      if(!accessGranted||!auth.currentUser) throw new Error('Inicie sesión con una cuenta autorizada primero.');
      const merged={productos:[],historial:[],clientes:[],localizaciones:[],telas:[],insumos:[],comprasEmpresa:[],ordenesProduccion:[],lavados:[],lavanderias:[],cuentasCorrientes:[],talleres:[],minSurtido:6};
      (bundle.origenes||[]).forEach(source=>Object.entries(source.registros||{}).forEach(([key,list])=>{if(key==='ajustes'){if(list[0]?.minSurtido!=null)merged.minSurtido=list[0].minSurtido;}else if(Array.isArray(merged[key]))merged[key].push(...list)}));
      if(!merged.productos.length||!merged.localizaciones.length) throw new Error('Para iniciar la nube marque al menos un producto y las tiendas/deposito.');
      await writeState(env,merged);
      localStorage.setItem('frandor_precloud_backup_'+new Date().toISOString().replaceAll(':','-'),JSON.stringify(state));
      state=normalizeState(merged);localStorage.setItem(KEY,JSON.stringify(state));activeEnv=env;localStorage.setItem(activeKey,env);render();
      actions.innerHTML=`Selección enviada al ambiente ${env==='test'?'de pruebas':'de producción'}. Los datos locales activos ahora corresponden a esta selección.`;
    },
    async clearTestData(){
      if(!accessGranted||!auth.currentUser) throw new Error('Inicie sesión con una cuenta autorizada primero.');
      if(envSelect.value!=='test') throw new Error('Elija “Pruebas” antes de borrar. Los datos de producción no se tocarán.');
      const env='test';
      for(const kind of [...kinds,'ajustes']){const col=db.collection(collectionName(env,kind));while(true){const snap=await col.limit(400).get();if(snap.empty)break;const batch=db.batch();snap.docs.forEach(d=>batch.delete(d.ref));await batch.commit();}}
      await db.collection('frandor_sync_meta').doc('test').set({initialized:false,version:0,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedBy:auth.currentUser.uid});
      if(activeEnv==='test'){activeEnv='';localStorage.removeItem(activeKey);}
      updateControls(auth.currentUser);
      return true;
    }
  };
  const originalSave=window.save;
  function notifyRobotStock(){if(!accessGranted||!auth.currentUser||!activeEnv)return;const snapshot={environment:activeEnv,updatedAt:new Date().toISOString(),products:(state.productos||[]).map(p=>({id:String(p.id||''),name:String(p.nombre||''),sku:String(p.sku||''),saleEnabled:p.ventaActiva!==false,onlineEnabled:p.incluirEnTiendaOnline!==false,stock:Object.fromEntries(Object.entries(p.talles||{}).map(([size,locs])=>[size,Object.values(locs||{}).reduce((sum,n)=>sum+(Number(n)||0),0)])),total:Object.values(p.talles||{}).reduce((sum,locs)=>sum+Object.values(locs||{}).reduce((a,n)=>a+(Number(n)||0),0),0),photoUrl:String(p.fotoUrl||p.imagenUrl||'')}))};window.dispatchEvent(new CustomEvent('frandor-state-synced',{detail:snapshot}));}
  if(typeof originalSave==='function') window.save=function(){originalSave();if(accessGranted&&auth.currentUser&&activeEnv){clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{if(syncBusy)return;syncBusy=true;try{const remote=await readRemote(activeEnv);if(!remote.initialized)return;const version=await writeState(activeEnv,state,remote.version);actions.textContent=`Sincronizado con Firebase · versión ${version} · ambiente ${activeEnv==='test'?'pruebas':'producción'}.`;notifyRobotStock();}catch(e){actions.textContent='Guardado localmente; error al sincronizar: '+(e.message||e); }finally{syncBusy=false;}},700);}};
  connect.addEventListener('click',()=>{error.textContent='';modal.showModal();});
  gateLogin?.addEventListener('click',()=>{if(gateRetry){window.location.reload();return;}connect.click();});
  $('#fbLoginForm',modal).addEventListener('submit',async e=>{e.preventDefault();if(e.submitter?.value==='cancel'){modal.close();return;}const btn=$('#fbLoginSubmit',modal);btn.disabled=true;error.textContent='';try{await auth.signInWithEmailAndPassword($('#fbEmail',modal).value.trim(),$('#fbPassword',modal).value);modal.close();}catch(err){error.textContent=err.code==='auth/invalid-credential'?'Correo o contraseña incorrectos.':(err.message||'No se pudo iniciar sesión.');}finally{btn.disabled=false;}});
  signOut.addEventListener('click',()=>auth.signOut());
  envSelect.addEventListener('change',async()=>{if(!auth.currentUser){updateControls(null);return;}updateControls(auth.currentUser);if(confirm(`¿Cargar los datos guardados en el ambiente ${envSelect.value==='test'?'de pruebas':'de producción'}? Esto reemplazará los datos visibles en este dispositivo por los de ese ambiente.`)){try{const result=await applyRemote(envSelect.value);actions.textContent=result.initialized?'Ambiente cargado desde Firebase.':`Ese ambiente aún está vacío. En “Preparar Firebase” seleccione los datos iniciales.`;}catch(e){actions.textContent=e.message||String(e);}}});
  auth.onAuthStateChanged(async user=>{
    currentRole='';
    if(!user){gateRetry=false;if(gateLogin)gateLogin.textContent='Ingresar con correo y contraseña';setGate(false,'Inicie sesión con su correo y contraseña de Firebase para acceder.');updateControls(null);window.dispatchEvent(new CustomEvent('frandor-role-changed',{detail:{role:''}}));return;}
    setGate(false,`Correo y contraseña aceptados para ${user.email||'esta cuenta'}. Comprobando su perfil de acceso…`);
    updateControls(user);
    let authorized=false;
    try{
      const profile=await withTimeout(db.collection('frandor_access').doc(user.uid).get(),7000,'La contraseña fue aceptada, pero Firestore no respondió al verificar frandor_access. Revise la conexión, el UID del documento y las reglas publicadas.');
      const data=profile.data()||{};
      if(auth.currentUser?.uid!==user.uid)return;
      if(!profile.exists||data.activo!==true){setGate(false,'Esta cuenta no está autorizada. Pida al administrador que active su UID en frandor_access.');currentRole='';window.dispatchEvent(new CustomEvent('frandor-role-changed',{detail:{role:''}}));await auth.signOut();return;}
      currentRole=String(data.rol||data.role||'').trim().toLowerCase();
      authorized=true;
    }catch(e){currentRole='';gateRetry=true;if(gateLogin)gateLogin.textContent='Reintentar';setGate(false,`No se pudo verificar su autorización: ${e.message||e.code||'error desconocido'}. Compruebe internet, que el documento frandor_access/{UID} exista con activo = true y que las reglas de Firestore estén publicadas.`);actions.textContent='No se pudo leer el perfil de acceso: '+(e.message||e);}
    window.dispatchEvent(new CustomEvent('frandor-role-changed',{detail:{role:currentRole}}));
    if(authorized&&activeEnv){setGate(false,'Perfil confirmado. Cargando los datos de Firebase…');try{const result=await withTimeout(applyRemote(activeEnv),15000,'La cuenta está autorizada, pero Firebase tardó demasiado en cargar los datos. Revise la conexión y las reglas de Firestore.');actions.textContent=result.initialized?'Datos cargados desde Firebase.':`El ambiente ${activeEnv==='test'?'de pruebas':'de producción'} todavía no está inicializado. Elija qué importar en “Preparar Firebase”.`;}catch(e){authorized=false;gateRetry=true;if(gateLogin)gateLogin.textContent='Reintentar';setGate(false,`La cuenta está autorizada, pero no se pudieron cargar los datos: ${e.message||e.code||'error desconocido'}. Publique la versión actualizada de firestore.rules y vuelva a cargar la página.`);actions.textContent='No se pudo leer Firestore: '+(e.message||e);}}
    if(authorized)setGate(true,'Acceso autorizado.');
  });
})();
