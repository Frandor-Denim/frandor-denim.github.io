/* Frandor Denim: biblioteca de publicaciones y selección de datos para futura migración. */
(() => {
  'use strict';

  const style = document.createElement('style');
  style.textContent = `
    .planning-banner{padding:12px 14px;border-radius:10px;background:#fff8e8;border:1px solid #ead9ae;color:#604b1f;margin:10px 0 14px}
    .planning-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
    .planning-card{border:1px solid var(--line);border-radius:12px;background:#fff;padding:16px;margin-bottom:14px}
    .planning-card h2,.planning-card h3{margin:0 0 10px}
    .planning-form label{display:block;font-weight:650;font-size:.88rem;color:var(--muted);margin:8px 0 4px}
    .planning-form input,.planning-form select,.planning-form textarea{width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:8px;font:inherit;background:#fff;color:var(--text)}
    .planning-form textarea{min-height:76px;resize:vertical}
    .planning-checks{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
    .planning-check{display:flex;align-items:center;gap:6px;background:#f7f7f9;border:1px solid var(--line);border-radius:8px;padding:7px 9px;font-size:.9rem}
    .planning-check input{width:auto}
    .creative-preview{position:relative;overflow:hidden;display:grid;place-items:center;min-height:220px;max-height:420px;background:#151722;color:#fff;border-radius:12px;margin-top:10px;aspect-ratio:9/16;max-width:260px}
    .creative-preview img,.creative-preview video{width:100%;height:100%;position:absolute;inset:0;object-fit:cover}
    .creative-overlay{position:absolute;left:7%;right:7%;bottom:9%;padding:10px 12px;text-align:center;font-weight:800;font-size:1.05rem;line-height:1.2;text-shadow:0 1px 5px #000;background:rgba(0,0,0,.24);border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere}
    .creative-empty{padding:20px;text-align:center;color:#d8d8df}
    .content-item{display:grid;grid-template-columns:68px 1fr auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
    .content-thumb{width:68px;height:78px;object-fit:cover;border-radius:8px;background:#eee}
    .content-thumb.video{display:grid;place-items:center;color:#fff;background:#25283a;font-size:1.4rem}
    .migration-source{border:1px solid var(--line);border-radius:10px;padding:12px;margin:12px 0;background:#fbfbfc}
    .migration-category{margin-top:10px;border-top:1px solid var(--line);padding-top:8px}
    .migration-row{display:flex;gap:8px;align-items:flex-start;padding:5px 0;font-size:.9rem}
    .migration-row input{width:auto;margin-top:3px;flex:none}
    .migration-summary{font-weight:700;color:#343746}
    .metric-inputs{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
    .metric-inputs label{flex:1;min-width:100px}
    .debt-notice{max-width:1240px;margin:12px auto 0;padding:12px 16px;border-radius:10px;background:#fff5e8;border:1px solid #efc98f;color:#49371a}
    .debt-notice .notice-head{display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:750}
    .debt-notice ul{margin:8px 0 0;padding-left:20px}
    @media(max-width:600px){.planning-card{padding:13px}.content-item{grid-template-columns:54px 1fr}.content-item .content-actions{grid-column:2}.content-thumb{width:54px;height:64px}}
  `;
  document.head.append(style);

  const tabs = document.querySelector('.tabs');
  const main = document.querySelector('main');
  if (!tabs || !main || typeof state === 'undefined' || typeof save !== 'function') return;

  tabs.insertAdjacentHTML('beforeend', '<button class="tab" data-tab="publicaciones">Biblioteca y calendario</button><button class="tab" data-tab="cuentas">Cuenta corriente</button><button class="tab" data-tab="migracion">Preparar Firebase</button>');
  main.insertAdjacentHTML('beforeend', `
    <section id="publicaciones" class="panel">
      <div class="planning-card">
        <h2>Biblioteca y calendario de publicaciones</h2>
        <div class="planning-banner"><b>Biblioteca local de preparación.</b> Los archivos se guardan en este dispositivo y no se incluyen en el backup JSON actual. Guarde también sus fotos y videos originales. El calendario organiza el contenido, pero todavía no publica automáticamente: eso requiere Firebase, un servicio en línea y autorización oficial de cada red.</div>
        <form id="postForm" class="planning-form">
          <div class="planning-grid">
            <div><label for="postFile">Foto o video</label><input id="postFile" type="file" accept="image/*,video/*" required></div>
            <div><label for="postDestination">Dónde publicar</label><select id="postDestination"><option value="instagram_feed">Instagram · Feed</option><option value="instagram_story">Instagram · Story</option><option value="tiktok">TikTok</option><option value="whatsapp_status">WhatsApp · Estado</option></select></div>
            <div><label for="postProduct">Producto relacionado (opcional)</label><select id="postProduct"><option value="">Sin producto relacionado</option></select></div>
            <div><label for="postDate">Día</label><input id="postDate" type="date" required></div>
            <div><label for="postTime">Hora</label><input id="postTime" type="time" required></div>
          </div>
          <div id="overlayFields"><label for="postOverlay">Texto que va encima del Story o Estado</label><textarea id="postOverlay" maxlength="180" placeholder="Ej.: Nueva colección disponible · Consultanos por talle"></textarea><small class="hint">La vista previa muestra el texto encima; el archivo original no se modifica en esta versión. Para publicar con el texto incorporado, suba el creativo ya editado o espere a integrar el procesamiento de medios.</small></div>
          <label for="postCaption">Texto o descripción de la publicación</label><textarea id="postCaption" maxlength="2200" placeholder="Escriba la descripción, precio si corresponde y cómo consultar."></textarea>
          <div class="planning-grid"><div><label for="postCallToAction">Llamada a la acción (opcional)</label><input id="postCallToAction" placeholder="Ej.: Pedí tu talle por WhatsApp"></div><div><label for="postNotes">Nota interna (opcional)</label><input id="postNotes" placeholder="Detalle para el equipo; no se publica"></div></div>
          <div class="creative-preview" id="creativePreview"><span class="creative-empty">La vista previa del contenido aparecerá aquí.</span><div class="creative-overlay" id="creativeOverlay"></div></div>
          <div class="row" style="margin-top:12px"><button class="btn gold" type="submit">Guardar en el calendario</button><button class="btn light" type="button" id="clearPostForm">Limpiar</button></div>
        </form>
      </div>
      <div class="planning-card"><h3>Publicaciones preparadas</h3><p class="hint">Ordenadas por día y hora. Los resultados de Stories/Estados y publicaciones pueden anotarse para que el análisis aprenda qué horarios funcionaron mejor.</p><div id="postList"></div></div>
      <div class="planning-card"><h3>Feedback de horarios</h3><p class="hint">El sistema comparará visualizaciones e interacciones por día, horario y red con los datos que se registren. Instagram ofrece insights mediante su API autorizada; la disponibilidad para TikTok depende de la integración aprobada. El Estado de WhatsApp puede requerir medición manual; no asumiré que existe una API oficial para programarlo o consultar sus visualizaciones.</p><div class="planning-grid" id="bestTimeSummary"></div></div>
    </section>
    <section id="cuentas" class="panel">
      <div class="planning-card">
        <h2>Cuenta corriente de clientes</h2>
        <div class="planning-banner"><b>Ventas a plazo y cobros.</b> Al elegir “Cuenta corriente” en una venta, el stock se descuenta como en cualquier venta y aquí queda el importe, el vencimiento y los pagos. Esta información todavía se guarda solo en este dispositivo. El aviso de vencimientos aparecerá a quien abra esta versión local; cuando haya login, se restringirá al perfil Dueño y los vendedores no tendrán acceso a esta función.</div>
        <div class="grid g4" id="accountKpis"></div>
      </div>
      <div class="planning-card"><h3>Agregar saldo inicial o deuda existente</h3><p class="hint">Use este formulario para registrar una cuenta que el cliente ya tenía antes de empezar a usar la aplicación. No descuenta stock ni crea una venta.</p>
        <form id="openingAccountForm" class="planning-form"><div class="planning-grid"><div><label for="openingCustomer">Nombre del cliente</label><input id="openingCustomer" required></div><div><label for="openingPhone">Teléfono (opcional)</label><input id="openingPhone" type="tel"></div><div><label for="openingDate">Fecha de compra / origen de la deuda</label><input id="openingDate" type="date" required></div><div><label for="openingDue">Fecha límite de pago</label><input id="openingDue" type="date" required></div><div><label for="openingAmount">Importe adeudado (ARS)</label><input id="openingAmount" type="number" min="0.01" step="0.01" required></div><div><label for="openingNote">Detalle (opcional)</label><input id="openingNote" placeholder="Productos, acuerdo o referencia"></div></div><div class="row" style="margin-top:10px"><button class="btn gold" type="submit">Registrar saldo inicial</button></div></form>
      </div>
      <div class="planning-card"><div class="row" style="justify-content:space-between"><h3>Deudas y pagos</h3><div class="row"><select id="accountFilter" aria-label="Filtrar cuentas"><option value="pendientes">Pendientes</option><option value="todas">Todas</option><option value="vencidas">Vencidas</option><option value="saldadas">Saldadas</option></select><button class="btn light" type="button" id="exportAccounts">Exportar CSV de cuentas</button></div></div><div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Compra</th><th>Vence</th><th>Importe</th><th>Pagado</th><th>Saldo</th><th>Estado</th><th>Detalle / pago</th></tr></thead><tbody id="accountTable"></tbody></table></div></div>
      <div class="planning-card" id="paymentPanel" style="display:none"><h3>Registrar pago</h3><p class="hint" id="paymentAccountLabel"></p><form id="accountPaymentForm" class="planning-form"><input id="paymentAccountId" type="hidden"><div class="planning-grid"><div><label for="accountPaymentAmount">Importe recibido (ARS)</label><input id="accountPaymentAmount" type="number" min="0.01" step="0.01" required></div><div><label for="accountPaymentDate">Fecha del pago</label><input id="accountPaymentDate" type="date" required></div><div><label for="accountPaymentMethod">Medio de pago</label><select id="accountPaymentMethod"><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option><option>Mercado Pago / QR</option><option>Otro</option></select></div><div><label for="accountPaymentNote">Nota (opcional)</label><input id="accountPaymentNote"></div></div><div class="row" style="margin-top:10px"><button class="btn gold" type="submit">Guardar pago</button><button class="btn light" id="cancelAccountPayment" type="button">Cancelar</button></div></form></div>
    </section>
    <section id="migracion" class="panel">
      <div class="planning-card">
        <h2>Revisar y elegir datos para Firebase</h2>
        <div class="planning-banner"><b>La nube está separada por ambiente.</b> “Pruebas” permite verificar el acceso y borrar después únicamente los datos de prueba en Firebase. “Producción” es un espacio distinto. Nada local se envía sin seleccionar los registros y confirmar el envío. Las fotos y videos de la biblioteca de publicaciones siguen guardados en este dispositivo.</div>
        <p class="hint">Primero se incluyen solo los registros que marques. Los datos no seleccionados permanecen intactos en su dispositivo o archivo original.</p>
        <label for="migrationFiles">Agregar copias JSON de otros dispositivos</label><input id="migrationFiles" type="file" accept="application/json" multiple>
        <div id="migrationSources"></div>
        <div class="row" style="margin-top:12px"><button class="btn light" type="button" id="selectNoMigration">Desmarcar todo</button><button class="btn light" type="button" id="exportMigration">Descargar selección para revisar</button><button class="btn gold" type="button" id="sendMigrationToFirebase">Enviar selección a Firebase</button><button class="btn light" type="button" id="clearFirebaseTestData">Borrar datos del ambiente de pruebas</button></div>
        <p class="hint" id="migrationCount" aria-live="polite"></p>
      </div>
    </section>`);

  document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab,.panel').forEach(node => node.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab)?.classList.add('active');
    if (typeof window.render === 'function') window.render();
    renderPosts();
    renderAccounts();
    renderMigration();
  }));

  /* Cuenta corriente: compatible con la venta y con saldos iniciales anteriores. */
  const paymentSelect = document.getElementById('paymentMethod');
  if (paymentSelect && ![...paymentSelect.options].some(o => o.value === 'Cuenta corriente')) {
    paymentSelect.insertAdjacentHTML('beforeend', '<option value="Cuenta corriente">Cuenta corriente · pago a plazo</option>');
  }
  const saleHint = document.getElementById('saleHint');
  saleHint?.insertAdjacentHTML('afterend', `<div id="creditFields" class="planning-card" style="display:none;margin:8px 0 12px;padding:12px"><b>Venta a plazo</b><div class="planning-grid"><div><label for="creditDueDate">Fecha límite de pago</label><input id="creditDueDate" type="date"></div><div><label for="creditInitialPayment">Entrega inicial (ARS, opcional)</label><input id="creditInitialPayment" type="number" min="0" step=".01" value="0"></div><div><label for="creditInitialMethod">Medio de la entrega inicial</label><select id="creditInitialMethod"><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option><option>Mercado Pago / QR</option><option>Otro</option></select></div></div><small class="hint">Ingrese el nombre del cliente en el campo anterior. El saldo restante y el vencimiento aparecerán en Cuenta corriente.</small></div>`);
  const creditFields = document.getElementById('creditFields');
  const creditDue = document.getElementById('creditDueDate');
  const creditInitial = document.getElementById('creditInitialPayment');
  const clientInput = document.getElementById('client');
  function localYmd(d) { const date = new Date(d); date.setMinutes(date.getMinutes() - date.getTimezoneOffset()); return date.toISOString().slice(0,10); }
  function updateCreditFields() {
    const active = paymentSelect?.value === 'Cuenta corriente';
    if (creditFields) creditFields.style.display = active ? '' : 'none';
    if (clientInput) clientInput.required = !!active;
    if (creditDue) creditDue.required = !!active;
    if (active && creditDue && !creditDue.value) {
      const now = new Date(); creditDue.value = localYmd(new Date(now.getFullYear(), now.getMonth()+1, 0));
    }
  }
  paymentSelect?.addEventListener('change', updateCreditFields);
  updateCreditFields();

  function accounts() { if (!Array.isArray(state.cuentasCorrientes)) state.cuentasCorrientes = []; return state.cuentasCorrientes; }
  const debtState = account => {
    const balance = Math.max(0, Number(account.saldo ?? account.importe ?? 0));
    if (balance <= 0.009) return 'Saldada';
    const today = localYmd(new Date());
    if (account.fechaVencimiento && account.fechaVencimiento < today) return 'Vencida';
    if (account.fechaVencimiento) {
      const diff = Math.ceil((new Date(`${account.fechaVencimiento}T12:00:00`) - new Date(`${today}T12:00:00`)) / 86400000);
      if (diff <= 7) return 'Por vencer';
    }
    return 'Pendiente';
  };
  const accountDate = v => v ? new Date(`${v}T12:00:00`).toLocaleDateString('es-AR') : '—';
  const newAccountId = () => `cc_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
  function renderAccounts() {
    const body = document.getElementById('accountTable'); if (!body) return;
    const rows = accounts().map(a => ({...a, saldo: Math.max(0, Number(a.saldo ?? a.importe ?? 0)), estado: debtState(a)}));
    const open = rows.filter(a => a.saldo > .009), now = localYmd(new Date()), next = localYmd(new Date(Date.now()+7*86400000));
    const totalDue = open.reduce((n,a) => n+a.saldo,0), overdue = open.filter(a => a.estado==='Vencida').reduce((n,a)=>n+a.saldo,0), upcoming = open.filter(a => a.fechaVencimiento && a.fechaVencimiento>=now && a.fechaVencimiento<=next).reduce((n,a)=>n+a.saldo,0), clients = new Set(open.map(a=>a.clienteId||a.clienteNombre)).size;
    document.getElementById('accountKpis').innerHTML = `<div class="kpi">Saldo total pendiente<b>${money(totalDue)}</b></div><div class="kpi">Vencido<b>${money(overdue)}</b></div><div class="kpi">Vence en 7 días<b>${money(upcoming)}</b></div><div class="kpi">Clientes con saldo<b>${clients}</b></div>`;
    const filter = document.getElementById('accountFilter')?.value || 'pendientes';
    const filtered = rows.filter(a => filter==='todas' || (filter==='vencidas' ? a.estado==='Vencida' : filter==='saldadas' ? a.estado==='Saldada' : a.saldo>.009));
    body.innerHTML = filtered.length ? filtered.sort((a,b)=>String(a.fechaVencimiento||'').localeCompare(String(b.fechaVencimiento||''))).map(a => {
      const paid = Math.max(0, Number(a.importe||0)-a.saldo), detail = (a.items||[]).map(x=>`${x.producto||'Producto'}: ${Object.entries(x.talles||{}).map(([t,q])=>`${t} ${q}`).join(', ')}`).join(' · ') || a.observacion || 'Saldo inicial';
      const paymentRows = (a.pagos||[]).map(p=>`${accountDate(p.fecha)} ${money(p.importe)} ${p.medioPago||''}`).join('<br>');
      return `<tr><td><b>${fmt(a.clienteNombre||'—')}</b>${a.telefono?`<br>${fmt(a.telefono)}`:''}</td><td>${accountDate(a.fechaVenta)}</td><td>${accountDate(a.fechaVencimiento)}</td><td>${money(a.importe)}</td><td>${money(paid)}${paymentRows?`<br><small>${paymentRows}</small>`:''}</td><td><b>${money(a.saldo)}</b></td><td><span class="badge ${a.estado==='Vencida'?'warn':a.estado==='Saldada'?'ok':''}">${a.estado}</span></td><td>${fmt(detail)}${a.saldo>.009?`<br><button class="btn light" type="button" data-account-pay="${fmt(a.id)}" style="margin-top:6px">Registrar pago</button>`:''}</td></tr>`;
    }).join('') : '<tr><td colspan="8" class="empty">No hay cuentas para este filtro.</td></tr>';
    body.querySelectorAll('[data-account-pay]').forEach(btn => btn.addEventListener('click', () => {
      const account = accounts().find(a=>a.id===btn.dataset.accountPay); if(!account)return;
      document.getElementById('paymentAccountId').value=account.id;
      document.getElementById('paymentAccountLabel').textContent=`${account.clienteNombre} · saldo actual ${money(account.saldo)} · vence ${accountDate(account.fechaVencimiento)}`;
      document.getElementById('accountPaymentAmount').value=Number(account.saldo).toFixed(2);
      document.getElementById('accountPaymentAmount').max=Number(account.saldo).toFixed(2);
      document.getElementById('accountPaymentDate').value=localYmd(new Date());
      document.getElementById('accountPaymentNote').value='';
      document.getElementById('paymentPanel').style.display='';
      document.getElementById('paymentPanel').scrollIntoView({behavior:'smooth',block:'start'});
    }));
  }
  const NOTICE_KEY='frandor_debt_notice_date_v1';
  const header=document.querySelector('header');
  if(header&&!document.getElementById('debtNotice'))header.insertAdjacentHTML('afterend','<aside class="debt-notice" id="debtNotice" role="status" aria-live="polite" hidden></aside>');
  function daysToDue(due){if(!due)return null;const today=new Date(`${localYmd(new Date())}T12:00:00`),target=new Date(`${due}T12:00:00`);return Math.round((target-today)/86400000)}
  function renderDebtNotice(force=false){
    const box=document.getElementById('debtNotice');if(!box)return;
    const active=accounts().filter(a=>Number(a.saldo??a.importe??0)>.009),today=localYmd(new Date());
    if(!active.length){box.hidden=true;return}
    let seen='';try{seen=localStorage.getItem(NOTICE_KEY)||''}catch{}
    if(!force&&seen===today){box.hidden=true;return}
    const total=active.reduce((sum,a)=>sum+Number(a.saldo??a.importe??0),0),alerts=active.filter(a=>{const d=daysToDue(a.fechaVencimiento);return d===2||d===0||d<0});
    const lines=alerts.slice(0,8).map(a=>{const d=daysToDue(a.fechaVencimiento),when=d<0?`vencida el ${accountDate(a.fechaVencimiento)}`:d===0?'vence hoy':'vence en dos días';return `<li><b>${fmt(a.clienteNombre||'Cliente')}</b>: ${money(a.saldo)} · ${when}</li>`}).join('');
    box.innerHTML=`<div class="notice-head"><span>Recordatorio de cobro: ${active.length} cuenta(s) pendiente(s) · ${money(total)} por cobrar</span><div class="row"><button class="btn light" type="button" id="openAccountsFromNotice">Ver cuentas</button><button class="btn light" type="button" id="dismissDebtNotice" aria-label="Cerrar aviso">Cerrar</button></div></div>${lines?`<ul>${lines}</ul>`:'<div class="hint">Revise los vencimientos en Cuenta corriente.</div>'}`;
    box.hidden=false;
    const dismiss=()=>{try{localStorage.setItem(NOTICE_KEY,today)}catch{}box.hidden=true};
    document.getElementById('dismissDebtNotice').onclick=dismiss;
    document.getElementById('openAccountsFromNotice').onclick=()=>{dismiss();document.querySelector('[data-tab="cuentas"]')?.click()};
  }
  document.getElementById('accountFilter').addEventListener('change',renderAccounts);
  document.getElementById('openingDate').value=localYmd(new Date());
  document.getElementById('openingDue').value=localYmd(new Date(new Date().getFullYear(),new Date().getMonth()+1,0));
  document.getElementById('openingAccountForm').addEventListener('submit',event=>{
    event.preventDefault(); const name=document.getElementById('openingCustomer').value.trim(), phone=document.getElementById('openingPhone').value.trim(), amount=Number(document.getElementById('openingAmount').value), date=document.getElementById('openingDate').value, due=document.getElementById('openingDue').value;
    if(!name||!date||!due||!Number.isFinite(amount)||amount<=0)return alert('Complete nombre, fechas e importe de la deuda.');
    const customer=saveClient(name,phone,false);
    accounts().unshift({id:newAccountId(),origen:'saldo_inicial',clienteId:customer?.id||'',clienteNombre:name,telefono:phone,fechaVenta:date,fechaVencimiento:due,importe:+amount.toFixed(2),saldo:+amount.toFixed(2),observacion:document.getElementById('openingNote').value.trim(),items:[],pagos:[]});
    save(); event.target.reset(); document.getElementById('openingDate').value=localYmd(new Date()); renderAccounts(); alert('Saldo inicial registrado.');
  });
  document.getElementById('accountPaymentForm').addEventListener('submit',event=>{
    event.preventDefault(); const account=accounts().find(a=>a.id===document.getElementById('paymentAccountId').value); if(!account)return;
    const amount=Number(document.getElementById('accountPaymentAmount').value), balance=Number(account.saldo||0), date=document.getElementById('accountPaymentDate').value;
    if(!Number.isFinite(amount)||amount<=0||amount>balance+.009)return alert(`El pago debe ser mayor que cero y no superar el saldo de ${money(balance)}.`);
    const method=document.getElementById('accountPaymentMethod').value, note=document.getElementById('accountPaymentNote').value.trim();
    account.pagos=Array.isArray(account.pagos)?account.pagos:[]; account.pagos.push({id:`pay_${Date.now()}`,fecha:date,importe:+amount.toFixed(2),medioPago:method,observacion:note}); account.saldo=Math.max(0,+((balance-amount).toFixed(2))); account.estado=debtState(account);
    const paidDate=new Date(`${date}T12:00:00`); log({tipo:'Cobro cuenta corriente',lugar:account.lugar||'—',productId:'',producto:'Cobro · '+account.clienteNombre,talle:'—',cantidad:0,lista:0,descuento:0,total:+amount.toFixed(2),canal:'Cuenta corriente',medioPago:method,clienteId:account.clienteId||'',clienteNombre:account.clienteNombre||'',clienteTelefono:account.telefono||'',cuentaCorrienteId:account.id,fechaVencimiento:account.fechaVencimiento,fecha:paidDate.toLocaleDateString('es-AR'),fechaISO:paidDate.toISOString(),observacion:note||'Pago registrado'});
    save(); document.getElementById('paymentPanel').style.display='none'; event.target.reset(); renderAccounts(); alert(account.saldo===0?'Cuenta saldada.':'Pago registrado. Saldo restante: '+money(account.saldo));
  });
  document.getElementById('cancelAccountPayment').addEventListener('click',()=>{document.getElementById('paymentPanel').style.display='none';document.getElementById('accountPaymentForm').reset()});
  document.getElementById('exportAccounts').addEventListener('click',()=>{
    const headers=['cliente','telefono','fechaVenta','fechaVencimiento','importe','saldo','estado','pagos','detalle'];
    const rows=accounts().map(a=>[a.clienteNombre,a.telefono,a.fechaVenta,a.fechaVencimiento,a.importe,a.saldo,debtState(a),(a.pagos||[]).map(p=>`${p.fecha} ${p.importe} ${p.medioPago}`).join(' | '),a.observacion]);
    const csv=[headers,...rows].map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');
    const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='cuentas_corrientes_frandor.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  const originalFinishSale=document.getElementById('finishSale')?.onclick;
  if(originalFinishSale) document.getElementById('finishSale').onclick=function(event){
    if(paymentSelect.value!=='Cuenta corriente')return originalFinishSale.call(this,event);
    const customerName=clientInput.value.trim(), customerPhone=document.getElementById('clientPhone').value.trim(), due=creditDue.value, amount=Number(creditInitial.value||0), totals=getTotals(), saleReason=document.getElementById('discountReason').value.trim();
    if(!customerName)return alert('Para vender a cuenta corriente, indique el nombre del cliente.'),false;
    if(!due)return alert('Indique la fecha límite de pago.'),false;
    if(due<localYmd(new Date()))return alert('La fecha límite no puede estar en el pasado para una venta nueva.'),false;
    if(!Number.isFinite(amount)||amount<0||amount>totals.net+.009)return alert('La entrega inicial debe estar entre cero y el total de la venta.'),false;
    const order=JSON.parse(JSON.stringify(cart)),before=new Set(state.historial.map(h=>h.id)),entryMethod=document.getElementById('creditInitialMethod').value;
    originalFinishSale.call(this,event);
    if(cart.length!==0)return false;
    const phone=customerPhone,digits=phone.replace(/\D/g,''),customer=digits?state.clientes.find(c=>c.telefonoClave===digits):[...state.clientes].reverse().find(c=>String(c.nombre||'').toLowerCase()===customerName.toLowerCase());
    const id=newAccountId(), total=+totals.net.toFixed(2), down=+amount.toFixed(2), balance=+(total-down).toFixed(2), now=new Date();
    const record={id,origen:'venta',clienteId:customer?.id||'',clienteNombre:customerName,telefono:phone,fechaVenta:localYmd(now),fechaVencimiento:due,importe:total,saldo:balance,lugar:order[0]?.lugar||'',observacion:saleReason,items:order.map((x,i)=>({producto:x.nombre,color:x.color,lugar:x.lugar,averiada:x.averiada,talles:x.cant,cantidad:x.qtd,importe:+Math.max(0,(totals.subs[i]-(totals.gross?totals.discount*totals.subs[i]/totals.gross:0))).toFixed(2)})),pagos:down>0?[{id:`pay_${Date.now()}`,fecha:localYmd(now),importe:down,medioPago:entryMethod,observacion:'Entrega inicial'}]:[]};
    accounts().unshift(record);
    state.historial.filter(h=>!before.has(h.id)).forEach(h=>{h.cuentaCorrienteId=id;h.fechaVencimiento=due});
    if(down>0){const paidDate=new Date();log({tipo:'Cobro cuenta corriente',lugar:record.lugar,productId:'',producto:'Entrega inicial · '+customerName,talle:'—',cantidad:0,lista:0,descuento:0,total:down,canal:'Cuenta corriente',medioPago:entryMethod,clienteId:record.clienteId,clienteNombre:customerName,clienteTelefono:phone,cuentaCorrienteId:id,fechaVencimiento:due,observacion:'Entrega inicial'});}
    save(); creditInitial.value='0'; updateCreditFields(); renderAccounts(); renderDebtNotice(true); return false;
  };

  const sourceStates = [{ name: 'Este dispositivo · datos guardados en este navegador', state: state }];
  const chosen = new Set();
  const categories = [
    ['productos', 'Productos y saldos'], ['historial', 'Historial de movimientos'], ['clientes', 'Clientes y permisos de contacto'],
    ['localizaciones', 'Tiendas y depósito'], ['telas', 'Telas y lotes'], ['ordenesProduccion', 'Órdenes y recepciones de producción'], ['talleres', 'Talleres'], ['ajustes', 'Configuración comercial'], ['cuentasCorrientes', 'Cuentas corrientes y pagos']
  ];
  const fmt = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const getList = (s, key) => key === 'talleres' ? (Array.isArray(s.talleres) ? s.talleres : []) : key === 'ajustes' ? [{ minSurtido: s.minSurtido }] : (Array.isArray(s[key]) ? s[key] : []);

  function summary(item, key) {
    if (key === 'productos') {
      const stock = Object.entries(item.talles || {}).reduce((sum, [, places]) => sum + Object.values(places || {}).reduce((a, n) => a + (+n || 0), 0), 0) + Object.values(item.averias || {}).reduce((sum, places) => sum + Object.values(places || {}).reduce((a, n) => a + (+n || 0), 0), 0);
      return `${item.sku || 'Sin SKU'} · ${item.nombre || 'Sin nombre'} · stock registrado: ${stock}`;
    }
    if (key === 'historial') return [item.fecha, item.tipo, item.producto || item.modelo, item.lugar, item.talle, item.cantidad != null ? `cant. ${item.cantidad}` : ''].filter(Boolean).join(' · ');
    if (key === 'clientes') return [item.nombre || 'Sin nombre', item.telefono || 'Sin teléfono', item.aceptaMarketingWhatsApp ? 'autorizó novedades' : 'sin autorización'].join(' · ');
    if (key === 'localizaciones') return `${item.nombre || item.id} · ${item.tipo || ''} · ${item.activa === false ? 'inactiva/archivada' : 'activa'}`;
    if (key === 'telas') return [item.nombre, item.calidad, item.lote, `disponible: ${item.metrosDisponibles ?? item.metros ?? '—'} m`].filter(Boolean).join(' · ');
    if (key === 'ordenesProduccion') return [item.productoNombre || item.modelo || item.productoId, item.taller, item.fecha, `solicitadas: ${item.totalSolicitado ?? '—'}`, `perfectas: ${item.totalPerfectas ?? '—'}`, `averiadas: ${item.totalAveriadas ?? '—'}`].filter(Boolean).join(' · ');
    if (key === 'ajustes') return `Mínimo de prendas para mayorista surtido: ${item.minSurtido ?? '—'}`;
    if (key === 'cuentasCorrientes') return `${item.clienteNombre || 'Cliente'} · deuda: ARS ${Number(item.importe||0).toLocaleString('es-AR')} · saldo: ARS ${Number(item.saldo||0).toLocaleString('es-AR')} · vence: ${item.fechaVencimiento || '—'}`;
    return String(item);
  }
  function sourceKey(si, cat, i) { return `${si}|${cat}|${i}`; }
  function renderMigration() {
    const root = document.getElementById('migrationSources');
    if (!root) return;
    sourceStates[0].state = state;
    root.innerHTML = sourceStates.map((src, si) => `<div class="migration-source"><div class="migration-summary">${fmt(src.name)}</div>${categories.map(([key, title]) => {
      const items = getList(src.state, key);
      if (!items.length) return '';
      const rows = items.map((item, i) => {
        const id = sourceKey(si, key, i);
        return `<label class="migration-row"><input type="checkbox" data-migration-item="${fmt(id)}" ${chosen.has(id) ? 'checked' : ''}><span>${fmt(summary(item, key))}</span></label>`;
      }).join('');
      return `<div class="migration-category"><div class="row" style="justify-content:space-between"><b>${fmt(title)} (${items.length})</b><button class="btn light" type="button" data-select-category="${si}|${key}">Marcar todos</button></div>${rows}</div>`;
    }).join('')}</div>`).join('');
    root.querySelectorAll('[data-migration-item]').forEach(box => box.addEventListener('change', () => { box.checked ? chosen.add(box.dataset.migrationItem) : chosen.delete(box.dataset.migrationItem); updateMigrationCount(); }));
    root.querySelectorAll('[data-select-category]').forEach(button => button.addEventListener('click', () => {
      const [si, key] = button.dataset.selectCategory.split('|');
      getList(sourceStates[+si].state, key).forEach((_, i) => chosen.add(sourceKey(+si, key, i)));
      renderMigration();
    }));
    updateMigrationCount();
  }
  function updateMigrationCount() {
    const count = document.getElementById('migrationCount');
    if (count) count.textContent = `${chosen.size} registro(s) marcado(s) em ${sourceStates.length} origem(ns).`;
  }
  document.getElementById('migrationFiles').addEventListener('change', async event => {
    for (const file of [...(event.target.files || [])]) {
      try {
        const parsed = JSON.parse(await file.text());
        const src = parsed?.state && Array.isArray(parsed.state.productos) ? parsed.state : parsed;
        if (!Array.isArray(src.productos) || !Array.isArray(src.historial)) throw new Error('Formato inesperado');
        sourceStates.push({ name: file.name, state: src });
      } catch { alert(`No se pudo leer ${file.name}. Seleccione una copia JSON válida de la aplicación.`); }
    }
    event.target.value = '';
    renderMigration();
  });
  document.getElementById('selectNoMigration').addEventListener('click', () => { chosen.clear(); renderMigration(); });
  function buildMigrationBundle() {
    if (!chosen.size) return alert('Marque al menos un registro para preparar la selección.');
    const exportSources = sourceStates.map((src, si) => {
      const records = {};
      categories.forEach(([key]) => {
        const list = getList(src.state, key);
        const picked = list.filter((_, i) => chosen.has(sourceKey(si, key, i)));
        if (picked.length) records[key] = picked;
      });
      return Object.keys(records).length ? { origen: src.name, registros: records } : null;
    }).filter(Boolean);
    return { formato: 'frandor-seleccion-migracion-v1', creadoEn: new Date().toISOString(), aclaracion: 'Selección marcada por la usuaria para importar.', origenes: exportSources };
  }
  document.getElementById('exportMigration').addEventListener('click', () => {
    const bundle = buildMigrationBundle(); if (!bundle) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'frandor_seleccion_para_revisar_firebase.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.getElementById('sendMigrationToFirebase').addEventListener('click', async () => {
    const bundle = buildMigrationBundle(); if (!bundle) return;
    if (!window.FrandorFirebase) return alert('Firebase todavía no está disponible. Revise su conexión e inicie sesión.');
    const env = document.getElementById('fbEnv')?.value || 'test';
    const label = env === 'test' ? 'PRUEBAS' : 'PRODUCCIÓN';
    if (!confirm(`Va a enviar únicamente los registros marcados al ambiente ${label}. El estado local activo se reemplazará por la selección después de importar. ¿Continuar?`)) return;
    try { await window.FrandorFirebase.importSelected(bundle, env); alert(`Selección enviada al ambiente ${label}.`); }
    catch (error) { alert(error?.message || 'No se pudo enviar la selección.'); }
  });
  document.getElementById('clearFirebaseTestData').addEventListener('click', async () => {
    if (document.getElementById('fbEnv')?.value !== 'test') return alert('Seleccione primero el ambiente “Pruebas”.');
    const phrase = prompt('Esto borra los registros de prueba guardados en Firebase. La producción y los datos locales no se borran. Escriba BORRAR PRUEBAS para confirmar:');
    if (phrase !== 'BORRAR PRUEBAS') return;
    try { await window.FrandorFirebase.clearTestData(); alert('Se borraron los datos guardados en el ambiente de pruebas. Los datos locales permanecen en este dispositivo.'); }
    catch (error) { alert(error?.message || 'No se pudieron borrar los datos.'); }
  });

  const DB_NAME = 'frandor-content-library-v1';
  function openMediaDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('media')) req.result.createObjectStore('media'); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function mediaStore(mode, key, value) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('media', 'readwrite');
      const store = tx.objectStore('media');
      const req = mode === 'put' ? store.put(value, key) : mode === 'delete' ? store.delete(key) : store.get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }
  const destinations = { instagram_feed: 'Instagram · Feed', instagram_story: 'Instagram · Story', tiktok: 'TikTok', whatsapp_status: 'WhatsApp · Estado' };
  const postForm = document.getElementById('postForm');
  const fileInput = document.getElementById('postFile');
  const preview = document.getElementById('creativePreview');
  const overlayInput = document.getElementById('postOverlay');
  let previewUrl = '';
  function updateDestinationFields() {
    const dest = document.getElementById('postDestination').value;
    const story = dest === 'instagram_story' || dest === 'whatsapp_status';
    document.getElementById('overlayFields').style.display = story ? '' : 'none';
    document.getElementById('creativeOverlay').style.display = story ? '' : 'none';
  }
  function updatePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = '';
    const file = fileInput.files?.[0];
    const dest = document.getElementById('postDestination').value;
    const story = dest === 'instagram_story' || dest === 'whatsapp_status';
    const overlay = document.getElementById('creativeOverlay');
    overlay.textContent = story ? overlayInput.value.trim() : '';
    overlay.style.display = story ? '' : 'none';
    if (!file) { preview.innerHTML = `<span class="creative-empty">La vista previa del contenido aparecerá aquí.</span><div class="creative-overlay" id="creativeOverlay">${story ? fmt(overlayInput.value) : ''}</div>`; return; }
    previewUrl = URL.createObjectURL(file);
    const media = file.type.startsWith('video/') ? `<video src="${previewUrl}" controls muted playsinline></video>` : `<img src="${previewUrl}" alt="Vista previa">`;
    preview.innerHTML = `${media}<div class="creative-overlay" id="creativeOverlay" style="display:${story ? 'block' : 'none'}">${story ? fmt(overlayInput.value) : ''}</div>`;
  }
  fileInput.addEventListener('change', updatePreview);
  overlayInput.addEventListener('input', updatePreview);
  document.getElementById('postDestination').addEventListener('change', () => { updateDestinationFields(); updatePreview(); });
  document.getElementById('postDate').value = new Date().toISOString().slice(0,10);
  const productSelect = document.getElementById('postProduct');
  function fillProductSelect() { productSelect.innerHTML = '<option value="">Sin producto relacionado</option>' + (state.productos || []).map(p => `<option value="${fmt(p.id)}">${fmt([p.sku,p.nombre,p.color].filter(Boolean).join(' · '))}</option>`).join(''); }
  function posts() { if (!Array.isArray(state.publicaciones)) state.publicaciones = []; return state.publicaciones; }
  postForm.addEventListener('submit', async event => {
    event.preventDefault();
    const file = fileInput.files?.[0];
    if (!file) return alert('Seleccione una imagen o un video.');
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) return alert('Use um arquivo de imagem ou vídeo.');
    const mediaId = `media_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
    try { await mediaStore('put', mediaId, { blob: file, name: file.name, type: file.type, size: file.size }); }
    catch { return alert('No se pudo guardar el archivo en este dispositivo. Pruebe con un archivo más liviano o libere espacio.'); }
    const dest = document.getElementById('postDestination').value;
    const productId = productSelect.value;
    const product = state.productos.find(p => p.id === productId);
    posts().push({ id: `post_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, mediaId, fileName: file.name, mediaType: file.type, destination: dest, productId: productId || '', productName: product?.nombre || '', fecha: document.getElementById('postDate').value, hora: document.getElementById('postTime').value, overlay: (dest === 'instagram_story' || dest === 'whatsapp_status') ? overlayInput.value.trim() : '', caption: document.getElementById('postCaption').value.trim(), callToAction: document.getElementById('postCallToAction').value.trim(), notes: document.getElementById('postNotes').value.trim(), estado: 'Preparada · publicación automática pendiente de integración', metricas: { visualizaciones: null, interacciones: null, consultas: null, ventas: null } });
    save(); postForm.reset(); document.getElementById('postDate').value = new Date().toISOString().slice(0,10); updateDestinationFields(); updatePreview(); renderPosts();
  });
  document.getElementById('clearPostForm').addEventListener('click', () => { postForm.reset(); document.getElementById('postDate').value = new Date().toISOString().slice(0,10); updateDestinationFields(); updatePreview(); });

  async function renderPosts() {
    const root = document.getElementById('postList'); if (!root) return;
    fillProductSelect();
    const items = [...posts()].sort((a,b) => `${a.fecha||''}T${a.hora||''}`.localeCompare(`${b.fecha||''}T${b.hora||''}`));
    if (!items.length) root.innerHTML = '<p class="empty">Aún no hay publicaciones preparadas.</p>';
    else {
      root.innerHTML = items.map(p => `<article class="content-item"><div class="content-thumb ${String(p.mediaType).startsWith('video/') ? 'video' : ''}" data-thumb="${fmt(p.id)}">${String(p.mediaType).startsWith('video/') ? '▶' : '…'}</div><div><b>${fmt(destinations[p.destination]||p.destination)}</b><br><span>${fmt(p.fecha)} · ${fmt(p.hora)}</span><br><span class="hint">${fmt(p.productName||p.fileName)}</span><div class="planning-grid"><label>Estado<select data-post-status="${fmt(p.id)}"><option ${p.estado==='Preparada · pendiente de integración'?'selected':''}>Preparada · pendiente de integración</option><option ${p.estado==='Publicada manualmente'?'selected':''}>Publicada manualmente</option><option ${p.estado==='Falló / no publicada'?'selected':''}>Falló / no publicada</option></select></label></div><br>${p.overlay ? `<span>Texto en Story/Estado: “${fmt(p.overlay)}”</span><br>` : ''}${p.caption ? `<span>${fmt(p.caption)}</span>` : ''}<div class="metric-inputs"><label>Visualizaciones<input type="number" min="0" data-metric="visualizaciones" data-post="${fmt(p.id)}" value="${p.metricas?.visualizaciones ?? ''}" placeholder="0"></label><label>Interacciones<input type="number" min="0" data-metric="interacciones" data-post="${fmt(p.id)}" value="${p.metricas?.interacciones ?? ''}" placeholder="0"></label><label>Consultas<input type="number" min="0" data-metric="consultas" data-post="${fmt(p.id)}" value="${p.metricas?.consultas ?? ''}" placeholder="0"></label><label>Ventas<input type="number" min="0" data-metric="ventas" data-post="${fmt(p.id)}" value="${p.metricas?.ventas ?? ''}" placeholder="0"></label></div></div><div class="content-actions"><button class="btn light" type="button" data-delete-post="${fmt(p.id)}">Quitar</button></div></article>`).join('');
      for (const p of items) {
        const thumb = root.querySelector(`[data-thumb="${CSS.escape(p.id)}"]`); if (!thumb) continue;
        try { const media = await mediaStore('get', p.mediaId); if (!media?.blob) continue; const url = URL.createObjectURL(media.blob); if (String(p.mediaType).startsWith('video/')) thumb.innerHTML = `<video src="${url}" muted playsinline></video>`; else thumb.innerHTML = `<img src="${url}" alt="">`; } catch {}
      }
    }
    root.querySelectorAll('[data-delete-post]').forEach(btn => btn.addEventListener('click', async () => {
      const post = posts().find(p => p.id === btn.dataset.deletePost); if (!post || !confirm('¿Quitar esta publicación del calendario?')) return;
      posts().splice(posts().indexOf(post),1); try { await mediaStore('delete', post.mediaId); } catch {} save(); renderPosts();
    }));
    root.querySelectorAll('[data-metric]').forEach(input => input.addEventListener('change', () => {
      const post = posts().find(p => p.id === input.dataset.post); if (!post) return;
      post.metricas = post.metricas || {}; post.metricas[input.dataset.metric] = input.value === '' ? null : Math.max(0, Number(input.value)); save(); renderBestTimes();
    }));
    root.querySelectorAll('[data-post-status]').forEach(input => input.addEventListener('change', () => {
      const post = posts().find(p => p.id === input.dataset.postStatus); if (!post) return;
      post.estado = input.value; save();
    }));
    renderBestTimes();
  }
  function renderBestTimes() {
    const root = document.getElementById('bestTimeSummary'); if (!root) return;
    const all = posts();
    const weekdays = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
    root.innerHTML = Object.entries(destinations).map(([key,label]) => {
      const rows = all.filter(p => p.destination === key && p.metricas?.visualizaciones != null);
      if (!rows.length) return `<div class="kpi">${fmt(label)}<b>Faltan resultados</b><span>Registre visualizaciones después de publicar.</span></div>`;
      const byHour = {};
      rows.forEach(p => { const hour = (p.hora || '').slice(0,2); if (!hour) return; const day = p.fecha ? new Date(`${p.fecha}T12:00:00`).getDay() : -1; const slot = `${day}|${hour}`; (byHour[slot] ||= { views:0, count:0 }).views += Number(p.metricas.visualizaciones||0); byHour[slot].count++; });
      const best = Object.entries(byHour).sort((a,b) => (b[1].views/Math.max(1,b[1].count))-(a[1].views/Math.max(1,a[1].count)))[0];
      const [day, hour] = best ? best[0].split('|') : [];
      return `<div class="kpi">${fmt(label)}<b>${best ? `${weekdays[Number(day)] || 'día'} · ${hour}:00` : 'Registre horario'}</b><span>${best ? `${Math.round(best[1].views/best[1].count)} visualizaciones promedio · ${rows.length} publicación(es) con resultado` : 'Sin datos suficientes'}</span></div>`;
    }).join('');
  }

  updateDestinationFields(); updatePreview(); renderPosts(); renderAccounts(); renderDebtNotice(); renderMigration();

  // Directorio de clientes: combina el registro de contacto con ventas y cuentas.
  tabs.insertAdjacentHTML('beforeend','<button class="tab" data-tab="directorioClientes">Clientes</button>');
  main.insertAdjacentHTML('beforeend',`<section id="directorioClientes" class="panel"><div class="planning-card"><h2>Clientes y fidelidad</h2><p class="hint">Se agrupan por teléfono normalizado para reconocer a la misma persona aunque se escriba con espacios o prefijos distintos. Las ventas nuevas se cuentan por ticket; los registros antiguos sin identificador se estiman por fecha.</p><div class="planning-grid"><div><label for="customerSearch">Buscar nombre o teléfono</label><input id="customerSearch" type="search" placeholder="Escriba para filtrar"></div><div><label for="customerSort">Ordenar por</label><select id="customerSort"><option value="spent">Mayor gasto</option><option value="sales">Más compras</option><option value="units">Más prendas</option><option value="recent">Compra más reciente</option><option value="name">Nombre</option></select></div></div><div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Teléfono</th><th>Compras</th><th>Prendas</th><th>Total comprado</th><th>Última compra</th><th>Promociones</th></tr></thead><tbody id="directoryCustomers"></tbody></table></div><div class="row" style="margin-top:10px"><button class="btn light" id="exportDirectoryCustomers" type="button">Exportar lista CSV</button></div></div></section>`);
  function phoneKey(v){return String(v||'').replace(/\D/g,'')}
  function clientRows(){
    const groups=new Map(), ensure=(phone,id,name)=>{const key=phoneKey(phone)||`id:${id||String(name||'').trim().toLowerCase()}`;if(!groups.has(key))groups.set(key,{key,id:id||'',name:name||'',phone:phone||'',consent:false,saleIds:new Set(),legacyDays:new Set(),units:0,spent:0,last:''});return groups.get(key)};
    (state.clientes||[]).forEach(c=>{const g=ensure(c.telefono,c.id,c.nombre);g.id=g.id||c.id;g.name=c.nombre||g.name;g.phone=c.telefono||g.phone;g.consent=g.consent||!!c.aceptaMarketingWhatsApp});
    (state.cuentasCorrientes||[]).forEach(a=>{const g=ensure(a.telefono,a.clienteId,a.clienteNombre);g.name=a.clienteNombre||g.name;g.phone=a.telefono||g.phone});
    (state.historial||[]).filter(h=>String(h.tipo||'').startsWith('Venta')&&(h.clienteTelefono||h.clienteId||h.clienteNombre)).forEach(h=>{const g=ensure(h.clienteTelefono,h.clienteId,h.clienteNombre);g.name=h.clienteNombre||g.name;g.phone=h.clienteTelefono||g.phone;const d=h.fechaISO||h.fecha||'';if(h.ventaId)g.saleIds.add(h.ventaId);else if(d)g.legacyDays.add(String(d).slice(0,10));g.units+=Math.abs(Number(h.cantidad)||0);g.spent+=Math.max(0,Number(h.total)||0);if(d>g.last)g.last=d});
    return [...groups.values()].map(g=>({...g,sales:g.saleIds.size+g.legacyDays.size}));
  }
  function renderDirectory(){const body=document.getElementById('directoryCustomers');if(!body)return;const query=(document.getElementById('customerSearch').value||'').toLowerCase(),sort=document.getElementById('customerSort').value;let rows=clientRows().filter(x=>(x.name+' '+x.phone).toLowerCase().includes(query));rows.sort((a,b)=>sort==='sales'?b.sales-a.sales:sort==='units'?b.units-a.units:sort==='recent'?String(b.last).localeCompare(String(a.last)):sort==='name'?a.name.localeCompare(b.name,'es'):b.spent-a.spent);body.innerHTML=rows.length?rows.map(x=>`<tr><td>${fmt(x.name||'—')}</td><td>${fmt(x.phone||'—')}</td><td>${x.sales}</td><td>${x.units}</td><td>${money(x.spent)}</td><td>${fmt(x.last?new Date(x.last).toLocaleDateString('es-AR'):'—')}</td><td>${x.consent?'Autorizó WhatsApp':'Sin autorización'}</td></tr>`).join(''):'<tr><td colspan="7" class="empty">No hay clientes que coincidan.</td></tr>'}
  document.getElementById('customerSearch').addEventListener('input',renderDirectory);document.getElementById('customerSort').addEventListener('change',renderDirectory);
  document.getElementById('exportDirectoryCustomers').addEventListener('click',()=>{const rows=[['Cliente','Teléfono','Compras','Prendas','Total comprado','Última compra','Autorizó promociones'],...clientRows().map(x=>[x.name,x.phone,x.sales,x.units,x.spent,x.last,x.consent?'Sí':'No'])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='clientes_frandor.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});

  // Etapa posterior a costura: no habilita stock vendible hasta confirmar el lavado.
  const productionPanel=document.getElementById('produccion');
  if(productionPanel)productionPanel.insertAdjacentHTML('beforeend',`<div class="planning-card"><h2>Lavado · después de costura</h2><p class="hint">Las prendas recibidas del taller quedan pendientes aquí. El stock vendible se suma una sola vez cuando se registra la recepción del lavado.</p><div class="tablewrap"><table><thead><tr><th>Pedido / modelo</th><th>Taller</th><th>Prendas perfectas</th><th>Con defecto</th><th>Estado</th><th>Destino</th><th>Acción</th></tr></thead><tbody id="laundryOrders"></tbody></table></div></div>`);
  function renderLaundry(){const body=document.getElementById('laundryOrders');if(!body)return;const orders=(state.ordenesProduccion||[]).filter(o=>o.costuraCompleta&&o.lavadoEstado!=='Completado');body.innerHTML=orders.length?orders.map(o=>{const good=Number(o.totalPerfectas||0),bad=Number(o.totalAveriadas||0),opts=(state.localizaciones||[]).filter(l=>l.activa!==false).map(l=>`<option value="${fmt(l.id)}">${fmt(l.nombre||l.id)}</option>`).join('');return `<tr><td>${fmt(o.id)}<br>${fmt(o.producto||'Modelo')}</td><td>${fmt(o.taller||'—')}</td><td>${good}</td><td>${bad}</td><td>${fmt(o.lavadoEstado||'Pendiente')}</td><td><select data-laundry-place="${fmt(o.id)}">${opts}</select></td><td><button class="btn gold" data-laundry-done="${fmt(o.id)}" type="button">Registrar lavado recibido</button></td></tr>`}).join(''):'<tr><td colspan="7" class="empty">No hay pedidos pendientes de lavado.</td></tr>';body.querySelectorAll('[data-laundry-done]').forEach(btn=>btn.addEventListener('click',()=>{const order=(state.ordenesProduccion||[]).find(o=>o.id===btn.dataset.laundryDone);if(!order||order.lavadoEstado==='Completado')return;const place=body.querySelector(`[data-laundry-place="${CSS.escape(order.id)}"]`)?.value;if(!place)return alert('Seleccione la tienda o el depósito que recibe las prendas.');if(!confirm(`Confirmar recepción del lavado para ${order.producto||'este pedido'}? Las prendas pasarán al stock vendible.`))return;const product=(state.productos||[]).find(p=>p.id===order.productId);if(!product)return alert('No se encontró el modelo asociado al pedido.');product.talles=product.talles||{};product.averias=product.averias||{};Object.entries(order.recibidas||{}).forEach(([size,total])=>{const defect=Number(order.recibidasAveriadas?.[size]||0),perfect=Math.max(0,Number(total||0)-defect);product.talles[size]=product.talles[size]||{};product.averias[size]=product.averias[size]||{};product.talles[size][place]=(Number(product.talles[size][place])||0)+perfect;product.averias[size][place]=(Number(product.averias[size][place])||0)+defect;if(typeof log==='function'){if(perfect)log({tipo:'Recepción de lavado · prendas perfectas',lugar:place,productId:product.id,producto:order.producto,talle:size,cantidad:perfect,total:0,canal:'Lavado',observacion:`Pedido ${order.id}`});if(defect)log({tipo:'Recepción de lavado · prendas con defecto',lugar:place,productId:product.id,producto:order.producto,talle:size,cantidad:defect,total:0,canal:'Lavado',observacion:`Pedido ${order.id}`})}});order.lavadoEstado='Completado';order.lavadoCompletado=true;order.lavadoLocalizacion=place;order.fechaRecepcionLavado=new Date().toISOString();order.estado=String(order.estado||'').includes('faltantes')?'Cerrado con faltantes':'Completado';save();render();renderLaundry();alert('Lavado registrado y prendas agregadas al stock.') }));}
  const baseRender=window.render;if(typeof baseRender==='function')window.render=function(){baseRender();renderDirectory();renderLaundry()};
  document.querySelector('[data-tab="directorioClientes"]')?.addEventListener('click',event=>{document.querySelectorAll('.tab,.panel').forEach(node=>node.classList.remove('active'));event.currentTarget.classList.add('active');document.getElementById('directorioClientes').classList.add('active');renderDirectory()});renderDirectory();renderLaundry();

})();
