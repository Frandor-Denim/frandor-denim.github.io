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
    @media(max-width:600px){.planning-card{padding:13px}.content-item{grid-template-columns:54px 1fr}.content-item .content-actions{grid-column:2}.content-thumb{width:54px;height:64px}}
  `;
  document.head.append(style);

  const tabs = document.querySelector('.tabs');
  const main = document.querySelector('main');
  if (!tabs || !main || typeof state === 'undefined' || typeof save !== 'function') return;

  tabs.insertAdjacentHTML('beforeend', '<button class="tab" data-tab="publicaciones">Biblioteca y calendario</button><button class="tab" data-tab="migracion">Preparar Firebase</button>');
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
    <section id="migracion" class="panel">
      <div class="planning-card">
        <h2>Revisar y elegir datos para Firebase</h2>
        <div class="planning-banner"><b>Nada se envía a Firebase desde esta pantalla.</b> Todavía no hay conexión con la base. Aquí se eligen registros locales o copias JSON de otros dispositivos y se genera un paquete para revisar antes de la migración real. No se borra ni modifica el origen. Los archivos multimedia de publicaciones no van dentro del paquete JSON; en la conexión a Firebase se deberán subir aparte al almacenamiento de archivos.</div>
        <p class="hint">Primero se incluyen solo los registros que marques. Los datos no seleccionados permanecen intactos en su dispositivo o archivo original.</p>
        <label for="migrationFiles">Agregar copias JSON de otros dispositivos</label><input id="migrationFiles" type="file" accept="application/json" multiple>
        <div id="migrationSources"></div>
        <div class="row" style="margin-top:12px"><button class="btn light" type="button" id="selectNoMigration">Desmarcar todo</button><button class="btn gold" type="button" id="exportMigration">Descargar selección para revisar</button></div>
        <p class="hint" id="migrationCount" aria-live="polite"></p>
      </div>
    </section>`);

  document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab,.panel').forEach(node => node.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab)?.classList.add('active');
    if (typeof window.render === 'function') window.render();
    renderPosts();
    renderMigration();
  }));

  const sourceStates = [{ name: 'Este dispositivo · datos guardados en este navegador', state: state }];
  const chosen = new Set();
  const categories = [
    ['productos', 'Productos y saldos'], ['historial', 'Historial de movimientos'], ['clientes', 'Clientes y permisos de contacto'],
    ['localizaciones', 'Tiendas y depósito'], ['telas', 'Telas y lotes'], ['ordenesProduccion', 'Órdenes y recepciones de producción'], ['talleres', 'Talleres'], ['ajustes', 'Configuración comercial']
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
  document.getElementById('exportMigration').addEventListener('click', () => {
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
    const bundle = { formato: 'frandor-seleccion-migracion-v1', creadoEn: new Date().toISOString(), aclaracion: 'Paquete de revisión. No sincroniza ni crea datos en Firebase. Comparar duplicados y saldos antes de importar.', origenes: exportSources };
    const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'frandor_seleccion_para_revisar_firebase.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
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

  updateDestinationFields(); updatePreview(); renderPosts(); renderMigration();
})();
