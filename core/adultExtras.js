(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  const $ = id => document.getElementById(id);

  const MASCOTS = { panda:'🐼', cat:'🐱', robot:'🤖', owl:'🦉' };
  const ACTIVITY_LABELS = {
    coloring: 'Coloreando',
    freeTrace: 'Trazo libre',
    alphabet: 'Abecedario',
    wordOrder: 'Ordena letras',
    bubbles: 'Burbujas',
    vocabulary: 'Vocabulario'
  };

  /* =========================================================
     1) ESTILOS INYECTADOS
     ========================================================= */
  const style = document.createElement('style');
  style.textContent = `
    body.font-large #menuScreen h1{ font-size: clamp(2.4rem, 6vw, 3.6rem); }
    body.font-large #menuScreen .subtitle{ font-size: 1.2rem; }
    body.font-large .child-card .title{ font-size: 1.5rem; }
    body.font-large .child-card .emoji{ font-size: 3.9rem; }
    body.font-large .quiz-header h2{ font-size: clamp(1.6rem, 3.4vw, 2.3rem); }
    body.font-large .quiz-word{ font-size: clamp(2.4rem, 7vw, 3.6rem); }
    body.font-large .template-card span{ font-size: 1.2rem; }
    body.font-xl #menuScreen h1{ font-size: clamp(2.7rem, 7vw, 4rem); }
    body.font-xl #menuScreen .subtitle{ font-size: 1.35rem; }
    body.font-xl .child-card .title{ font-size: 1.7rem; }
    body.font-xl .child-card .emoji{ font-size: 4.4rem; }
    body.font-xl .quiz-header h2{ font-size: clamp(1.8rem, 4vw, 2.6rem); }
    body.font-xl .quiz-word{ font-size: clamp(2.8rem, 8vw, 4.2rem); }
    body.font-xl .template-card span{ font-size: 1.35rem; }

    #menuScreen{ background: var(--menu-bg, var(--bg)); transition: background .35s ease; }
    body.theme-cream   { --menu-bg: #F7F3EA; }
    body.theme-sky     { --menu-bg: linear-gradient(180deg,#E3F2FD 0%,#BBDEFB 100%); }
    body.theme-mint    { --menu-bg: linear-gradient(180deg,#E8F5E9 0%,#C8E6C9 100%); }
    body.theme-lavender{ --menu-bg: linear-gradient(180deg,#F3E5F5 0%,#E1BEE7 100%); }

    body.daltonic .crayon-label::before{ display:inline-block; margin-right:5px; font-weight:900; }
    body.daltonic .crayon-btn[data-name="Rojo"] .crayon-label::before{ content:'▲'; }
    body.daltonic .crayon-btn[data-name="Azul"] .crayon-label::before{ content:'●'; }
    body.daltonic .crayon-btn[data-name="Amarillo"] .crayon-label::before{ content:'■'; }
    body.daltonic .crayon-btn[data-name="Verde"] .crayon-label::before{ content:'◆'; }
    body.daltonic .crayon-btn[data-name="Anaranjado"] .crayon-label::before{ content:'▼'; }
    body.daltonic .crayon-btn[data-name="Morado"] .crayon-label::before{ content:'★'; }
    body.daltonic .crayon-btn[data-name="Rosado"] .crayon-label::before{ content:'♥'; }
    body.daltonic .crayon-btn[data-name="Marrón"] .crayon-label::before{ content:'✚'; }
    body.daltonic .crayon-btn[data-name="Negro"] .crayon-label::before{ content:'◉'; }
    body.daltonic .crayon-btn[data-name="Blanco"] .crayon-label::before{ content:'○'; }
    body.daltonic .crayon-btn[data-name="Celeste"] .crayon-label::before{ content:'✧'; }
    body.daltonic .crayon-btn[data-name="Color piel"] .crayon-label::before{ content:'✿'; }
    body.daltonic .crayon-btn{ outline: 1px dashed rgba(0,0,0,.35); outline-offset: 2px; }

    #mascot{
      position: fixed; right: 16px; bottom: 16px;
      width: 86px; height: 86px; border-radius: 50%;
      background: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 3.4rem;
      box-shadow: 0 6px 18px rgba(0,0,0,.18);
      border: 3px solid #fff;
      cursor: pointer; z-index: 550; user-select: none;
      animation: mascotFloat 3.2s ease-in-out infinite;
    }
    #mascot:active{ transform: scale(.93); }
    @keyframes mascotFloat{
      0%,100%{ transform: translateY(0) }
      50%{ transform: translateY(-6px) }
    }
    body.in-activity #mascot{ display: none; }

    #adultButton.hidden-by-kiosk{ opacity: 0 !important; pointer-events: none; }
    #adultRevealZone{
      position: fixed; left: 0; bottom: 0; width: 72px; height: 72px;
      z-index: 601; display: none;
    }
    #adultRevealZone.show{ display: block; }

    #limitOverlay{
      position: fixed; inset: 0;
      background: rgba(45,52,54,.96);
      color: #fff; display: none;
      flex-direction: column; align-items: center; justify-content: center;
      gap: 18px; z-index: 950; text-align: center; padding: 24px;
    }
    #limitOverlay.show{ display: flex; }
    #limitOverlay .moon{ font-size: 6rem; animation: mascotFloat 3s ease-in-out infinite; }
    #limitOverlay h2{ font-size: 2rem; margin: 0; }
    #limitOverlay p{ font-size: 1.1rem; margin: 0; opacity: .85; max-width: 460px; }
    #limitOverlay button{
      margin-top: 10px; padding: 14px 24px; border-radius: 16px;
      border: 2px solid rgba(255,255,255,.4); background: rgba(255,255,255,.12);
      color: #fff; font-weight: 800; cursor: pointer; font-size: 1rem;
    }

    #pinModal .modal-content{ max-width: 380px; text-align: center; }
    .pin-dots{ display: flex; justify-content: center; gap: 14px; margin: 18px 0 22px; }
    .pin-dot{ width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--line); background: #fff; }
    .pin-dot.on{ background: var(--azul); border-color: var(--azul); }
    .pin-pad{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .pin-pad button{
      padding: 16px 0; border-radius: 16px; border: 2px solid var(--line);
      background: #fff; font-size: 1.4rem; font-weight: 900; cursor: pointer;
    }
    .pin-pad button:active{ transform: scale(.95); }
    .pin-pad .pin-ok{ background: var(--verde); color: #fff; border-color: var(--verde); }
    .pin-error{ color: var(--rojo); font-weight: 800; min-height: 22px; margin-top: 10px; }

    .brush-preview{
      background: #fff; border: 1px solid var(--line); border-radius: 14px;
      padding: 8px; margin-top: 6px;
    }
    .brush-preview canvas{ display:block; width: 100%; height: 70px; }

    .extra-card{
      background: #fff; border: 1px solid var(--line); border-radius: 16px;
      padding: 14px 16px; margin-bottom: 12px;
    }
    .extra-card h3{
      margin: 0 0 10px; font-size: 1.05rem; color: #3d484b;
      display: flex; align-items: center; gap: 8px;
    }
    .extra-card .setting-row{ background: #F7F9FA; border-color: transparent; margin-bottom: 6px; }
    .extra-card .setting-row:last-child{ margin-bottom: 0; }
    .extra-actions{ display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
    .extra-actions button, .extra-btn{
      padding: 10px 14px; border-radius: 12px; border: 2px solid var(--line);
      background: #fff; font-weight: 800; font-size: .9rem; cursor: pointer;
    }
    .extra-actions button.danger{ border-color: #F4B4B4; color: #B3261E; }
    .extra-actions button.primary{ background: var(--azul); color: #fff; border-color: var(--azul); }
    .extra-help{ font-size: .82rem; color: #6b7679; margin: 6px 0 0; }
    .summary-grid{
      display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 8px; margin-bottom: 8px;
    }
    .summary-cell{
      background: #F7F9FA; border-radius: 12px; padding: 10px 12px; text-align: center;
    }
    .summary-cell .val{ font-size: 1.4rem; font-weight: 900; color: var(--azul); }
    .summary-cell .lbl{ font-size: .78rem; color: #6b7679; }
    .storage-bar{
      height: 10px; border-radius: 999px; background: #E3EAED; overflow: hidden; margin: 6px 0 4px;
    }
    .storage-bar > div{ height: 100%; background: linear-gradient(90deg,#4CAF50,#1976D2); width: 0%; transition: width .4s ease; }
  `;
  document.head.appendChild(style);

  /* =========================================================
     2) VISUAL: mascota, temas, fuente, daltónico
     ========================================================= */
  let mascotEl = null;

  function renderMascot(){
    const s = CF.settings.data;
    if(!mascotEl){
      mascotEl = document.createElement('div');
      mascotEl.id = 'mascot';
      mascotEl.title = '¡Tócame!';
      document.body.appendChild(mascotEl);
      mascotEl.addEventListener('click', () => {
        const name = (CF.settings.data.childName || '').trim();
        const phrases = ['¡Hola!', '¡Vamos a jugar!', '¡Tú puedes!', '¡Qué divertido!', '¡Muy bien!'];
        const p = phrases[Math.floor(Math.random() * phrases.length)];
        CF.audio.init();
        CF.audio.playSfxTone(660, 0.12, 0.05);
        CF.audio.say(name ? (p + ', ' + name) : p);
      });
    }
    mascotEl.textContent = MASCOTS[s.mascot] || '🐼';
  }

  function applyVisualSettings(){
    const s = CF.settings.data;
    document.body.classList.toggle('daltonic', !!s.daltonic);
    document.body.classList.remove('font-large', 'font-xl');
    if(s.fontScale === 'large') document.body.classList.add('font-large');
    if(s.fontScale === 'xl') document.body.classList.add('font-xl');
    document.body.classList.remove('theme-cream','theme-sky','theme-mint','theme-lavender');
    document.body.classList.add('theme-' + (s.menuTheme || 'cream'));
    renderMascot();
  }

  /* =========================================================
     3) PIN DE ADULTO
     ========================================================= */
  let pinModal = null;
  let pinBuffer = '';

  function openAdultPanel(tab){
    if(CF.adult && typeof CF.adult.openAdultPanel === 'function'){
      CF.adult.openAdultPanel(tab || 'ajustes');
    }else{
      const m = $('adultPanelModal');
      if(m) m.classList.add('show');
    }
  }

  function buildPinModal(){
    if(pinModal) return pinModal;
    pinModal = document.createElement('div');
    pinModal.id = 'pinModal';
    pinModal.className = 'modal';
    pinModal.innerHTML = `
      <div class="modal-content">
        <h2>Zona adulto</h2>
        <p>Ingresa el PIN.</p>
        <div class="pin-dots" id="pinDots"></div>
        <div class="pin-pad" id="pinPad"></div>
        <div class="pin-error" id="pinError"></div>
        <div class="modal-actions" style="justify-content:center;margin-top:8px">
          <button class="modal-btn neutral" id="pinCancel">Cancelar</button>
        </div>
      </div>
    `;
    document.body.appendChild(pinModal);

    const pad = pinModal.querySelector('#pinPad');
    ['1','2','3','4','5','6','7','8','9','⌫','0','OK'].forEach(k => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = k;
      if(k === 'OK') b.className = 'pin-ok';
      b.addEventListener('click', () => onPinKey(k));
      pad.appendChild(b);
    });

    pinModal.querySelector('#pinCancel').addEventListener('click', closePinModal);
    pinModal.addEventListener('click', e => { if(e.target === pinModal) closePinModal(); });
    return pinModal;
  }

  function renderPinDots(){
    const dots = pinModal.querySelector('#pinDots');
    dots.innerHTML = '';
    const n = Math.max(4, pinBuffer.length);
    for(let i = 0; i < n; i++){
      const d = document.createElement('div');
      d.className = 'pin-dot' + (i < pinBuffer.length ? ' on' : '');
      dots.appendChild(d);
    }
  }

  function onPinKey(k){
    const err = pinModal.querySelector('#pinError');
    err.textContent = '';
    if(k === '⌫'){ pinBuffer = pinBuffer.slice(0, -1); renderPinDots(); return; }
    if(k === 'OK'){
      const pin = String(CF.settings.data.adultPin || '');
      if(pinBuffer === pin){
        pinBuffer = '';
        closePinModal();
        openAdultPanel('ajustes');
      }else{
        err.textContent = 'PIN incorrecto';
        pinBuffer = '';
        renderPinDots();
        CF.audio.vibrate(60);
      }
      return;
    }
    if(pinBuffer.length >= 6) return;
    pinBuffer += k;
    renderPinDots();
    const pin = String(CF.settings.data.adultPin || '');
    if(pin && pinBuffer === pin) setTimeout(() => onPinKey('OK'), 150);
  }

  function openPinModal(){
    buildPinModal();
    pinBuffer = '';
    pinModal.querySelector('#pinError').textContent = '';
    renderPinDots();
    pinModal.classList.add('show');
  }
  function closePinModal(){
    if(pinModal) pinModal.classList.remove('show');
    pinBuffer = '';
  }

  document.addEventListener('click', e => {
    const t = e.target;
    if(!t || !t.closest) return;
    const btn = t.closest('#adultButton');
    if(!btn) return;
    if(!CF.settings.data.adultPin) return;
    e.stopPropagation();
    e.preventDefault();
    openPinModal();
  }, true);

  /* =========================================================
     4) KIOSCO / OCULTAR BOTÓN ADULTO
     ========================================================= */
  let idleHideTimer = null;

  function ensureRevealZone(){
    let z = $('adultRevealZone');
    if(z) return z;
    z = document.createElement('div');
    z.id = 'adultRevealZone';
    document.body.appendChild(z);
    let lpTimer = null;
    const reveal = () => {
      const btn = $('adultButton');
      if(btn) btn.classList.remove('hidden-by-kiosk');
      z.classList.remove('show');
      armAdultHide();
    };
    z.addEventListener('pointerdown', () => { lpTimer = setTimeout(reveal, 1800); });
    ['pointerup','pointerleave','pointercancel'].forEach(ev =>
      z.addEventListener(ev, () => { if(lpTimer){ clearTimeout(lpTimer); lpTimer = null; } })
    );
    return z;
  }

  function armAdultHide(){
    const btn = $('adultButton');
    if(!btn) return;
    if(idleHideTimer){ clearTimeout(idleHideTimer); idleHideTimer = null; }
    if(btn.classList.contains('hidden-by-kiosk')) return;
    const s = CF.settings.data;
    let secs = Number(s.hideAdultAfter || 0);
    if(!secs && s.kioskMode) secs = 5;
    if(!secs) return;
    idleHideTimer = setTimeout(() => {
      btn.classList.add('hidden-by-kiosk');
      const z = ensureRevealZone();
      z.classList.add('show');
    }, secs * 1000);
  }

  function resetAdultVisibility(){
    const btn = $('adultButton');
    if(btn) btn.classList.remove('hidden-by-kiosk');
    const z = $('adultRevealZone');
    if(z) z.classList.remove('show');
    armAdultHide();
  }

  function tryFullscreen(){
    try{
      if(document.fullscreenElement) return;
      const el = document.documentElement;
      if(el.requestFullscreen) el.requestFullscreen().catch(()=>{});
      else if(el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }catch(e){}
  }

  function ctxHandler(e){ if(CF.settings.data.kioskMode) e.preventDefault(); }
  function beforeUnloadHandler(e){
    if(!CF.settings.data.kioskMode) return;
    e.preventDefault();
    e.returnValue = '';
  }
  function applyKiosk(){
    document.removeEventListener('contextmenu', ctxHandler);
    window.removeEventListener('beforeunload', beforeUnloadHandler);
    if(CF.settings.data.kioskMode){
      document.addEventListener('contextmenu', ctxHandler);
      window.addEventListener('beforeunload', beforeUnloadHandler);
    }
  }

  /* =========================================================
     5) LÍMITE DIARIO + TIEMPO DE USO
     ========================================================= */
  let limitOverlay = null;
  let limitGraceUntil = 0;

  function showLimitOverlay(){
    if(!limitOverlay){
      limitOverlay = document.createElement('div');
      limitOverlay.id = 'limitOverlay';
      limitOverlay.innerHTML = `
        <div class="moon">🌙</div>
        <h2>Hora de descansar</h2>
        <p>Ya jugaste bastante hoy. Nos vemos mañana para seguir coloreando y aprendiendo.</p>
        <button id="limitAdultBtn">Soy adulto</button>
      `;
      document.body.appendChild(limitOverlay);
      limitOverlay.querySelector('#limitAdultBtn').addEventListener('click', () => {
        limitOverlay.classList.remove('show');
        limitGraceUntil = Date.now() + 60000;
        openAdultPanel('ajustes');
      });
    }
    limitOverlay.classList.add('show');
    CF.audio.stopAllAudio();
    CF.audio.say('Es hora de descansar');
  }

  function hideLimitOverlay(){
    if(limitOverlay) limitOverlay.classList.remove('show');
  }

  function checkDailyLimit(){
    if(Date.now() < limitGraceUntil) return;
    const mins = Number(CF.settings.data.dailyLimitMinutes || 0);
    if(!mins){ hideLimitOverlay(); return; }
    const used = CF.settings.getTodayUsage().seconds || 0;
    if(used >= mins * 60) showLimitOverlay();
  }

  function startUsageTracker(){
    let last = Date.now();
    setInterval(() => {
      const now = Date.now();
      const delta = Math.round((now - last) / 1000);
      last = now;
      if(document.visibilityState !== 'visible') return;
      if(delta <= 0 || delta > 40) return;
      CF.settings.addUsageSeconds(delta);
      checkDailyLimit();
    }, 15000);
    setTimeout(checkDailyLimit, 3000);
  }

  /* =========================================================
     6) WRAPPERS DE CF.app (confirmar salida + fullscreen)
     ========================================================= */
  function wrapCloseActivity(){
    if(!CF.app || typeof CF.app.closeActivity !== 'function') return;
    if(CF.app.closeActivity.__wrapped) return;
    const orig = CF.app.closeActivity.bind(CF.app);
    const wrapped = function(){
      if(CF.settings.data.confirmExit){
        CF.ui.askConfirm('Salir', '¿Volver al inicio?', 'Sí, salir', 'Seguir aquí')
          .then(ok => { if(ok) orig(); });
      }else{
        orig();
      }
    };
    wrapped.__wrapped = true;
    CF.app.closeActivity = wrapped;
  }

  function wrapOpenActivity(){
    if(!CF.app || typeof CF.app.openActivity !== 'function') return;
    if(CF.app.openActivity.__wrapped) return;
    const orig = CF.app.openActivity.bind(CF.app);
    const wrapped = function(id){
      if(CF.settings.data.kioskMode) tryFullscreen();
      return orig(id);
    };
    wrapped.__wrapped = true;
    CF.app.openActivity = wrapped;
  }

  /* =========================================================
     7) DATOS / ALMACENAMIENTO
     ========================================================= */
  async function getStorageInfo(){
    let usageBytes = 0, quota = 0;
    try{
      if(navigator.storage && navigator.storage.estimate){
        const est = await navigator.storage.estimate();
        usageBytes = est.usage || 0;
        quota = est.quota || 0;
      }
    }catch(e){}
    let drawingsCount = 0, voicesCount = 0;
    try{
      const ds = await CF.storage.dbGetAll('drawings');
      drawingsCount = ds.length;
    }catch(e){}
    try{
      const vs = await CF.storage.dbGetAll('voices');
      voicesCount = vs.length;
    }catch(e){}
    return { usageBytes, quota, drawingsCount, voicesCount };
  }

  async function clearCaches(){
    try{
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
      CF.ui.showToast('Caché borrada. Recargando…');
      setTimeout(() => location.reload(), 900);
    }catch(e){
      CF.ui.showMessage('Caché', 'No se pudo borrar la caché.');
    }
  }

  async function purgeDrawings(days){
    const all = await CF.storage.dbGetAll('drawings');
    const cutoff = Date.now() - days * 24 * 3600 * 1000;
    let n = 0;
    for(const r of all){
      if(r.id === 'current') continue;
      if((r.createdAt || 0) < cutoff){
        await CF.storage.dbDelete('drawings', r.id);
        n++;
      }
    }
    CF.ui.showToast(n + ' dibujos borrados');
  }

  function downloadConfig(){
    const data = CF.settings.exportConfig();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aprendo-niurka-config-' + Date.now() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    CF.ui.showToast('Configuración exportada');
  }

  function importConfigFromFile(file){
    const reader = new FileReader();
    reader.onload = () => {
      try{
        const obj = JSON.parse(String(reader.result));
        CF.settings.importConfig(obj);
        CF.ui.showToast('Configuración importada. Recargando…');
        setTimeout(() => location.reload(), 900);
      }catch(e){
        CF.ui.showMessage('Importar', 'El archivo no es válido: ' + (e.message || ''));
      }
    };
    reader.readAsText(file);
  }

  /* =========================================================
     8) VISTA PREVIA DEL PINCEL + RESUMEN
     ========================================================= */
  function drawBrushPreview(wrap){
    const canvas = wrap.querySelector('#brushPreview');
    if(!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.floor(rect.width || 300));
    const h = 70;
    canvas.width = w;
    canvas.height = h;
    const cx = canvas.getContext('2d');
    cx.clearRect(0, 0, w, h);
    cx.fillStyle = '#fff';
    cx.fillRect(0, 0, w, h);
    const size = Math.max(4, (CF.settings.data.brushSize || 28) * (w / 800) * 1.6);
    cx.strokeStyle = '#E53935';
    cx.lineWidth = size;
    cx.lineCap = 'round';
    cx.lineJoin = 'round';
    cx.beginPath();
    cx.moveTo(30, h/2);
    cx.bezierCurveTo(w*0.3, 8, w*0.6, h-8, w-30, h/2);
    cx.stroke();
  }

  async function refreshSummaries(){
    const wrap = $('extraAjustes');
    if(!wrap) return;

    const week = CF.settings.getWeekUsage();
    const grid = wrap.querySelector('#summaryGrid');
    const labels = {
      coloring:'Dibujos', freeTrace:'Trazo', alphabet:'Abecedario',
      wordOrder:'Palabras', bubbles:'Burbujas', vocabulary:'Vocabulario'
    };
    grid.innerHTML = '';
    Object.keys(labels).forEach(k => {
      const cell = document.createElement('div');
      cell.className = 'summary-cell';
      cell.innerHTML = '<div class="val">' + (week.byActivity[k] || 0) + '</div><div class="lbl">' + labels[k] + '</div>';
      grid.appendChild(cell);
    });
    const mins = Math.round((week.seconds || 0) / 60);
    const today = CF.settings.getTodayUsage();
    const todayMin = Math.round((today.seconds || 0) / 60);
    wrap.querySelector('#summaryToday').textContent =
      'Tiempo esta semana: ' + mins + ' min · Hoy: ' + todayMin + ' min';

    const info = await getStorageInfo();
    const sgrid = wrap.querySelector('#storageGrid');
    sgrid.innerHTML = '';
    const cells = [
      { v: info.drawingsCount, l: 'Dibujos' },
      { v: info.voicesCount, l: 'Voces' },
      { v: (info.usageBytes/1048576).toFixed(1) + ' MB', l: 'Usado' },
      { v: info.quota ? (info.quota/1048576).toFixed(0) + ' MB' : '—', l: 'Disponible' }
    ];
    cells.forEach(c => {
      const d = document.createElement('div');
      d.className = 'summary-cell';
      d.innerHTML = '<div class="val">' + c.v + '</div><div class="lbl">' + c.l + '</div>';
      sgrid.appendChild(d);
    });
    const pct = info.quota ? Math.min(100, Math.round(info.usageBytes / info.quota * 100)) : 0;
    wrap.querySelector('#storageBarFill').style.width = pct + '%';
    wrap.querySelector('#storageText').textContent = 'Uso del navegador: ' + pct + '%';
  }

  /* =========================================================
     9) INYECCIÓN DE LA SECCIÓN EXTRA EN "AJUSTES"
     ========================================================= */
  function injectAjustes(){
    const content = $('adultContent');
    if(!content) return;
    if($('extraAjustes')) return;

    const wrap = document.createElement('div');
    wrap.id = 'extraAjustes';
    wrap.innerHTML = `
      <div class="extra-card">
        <h3>📊 Esta semana</h3>
        <div class="summary-grid" id="summaryGrid"></div>
        <p class="extra-help" id="summaryToday"></p>
      </div>

      <div class="extra-card">
        <h3>👶 Niño</h3>
        <div class="setting-row">
          <label>Nombre</label>
          <input type="text" id="setChildName" placeholder="(opcional)" maxlength="20"
                 style="padding:10px;border-radius:10px;border:2px solid var(--line);font-weight:700;width:60%;text-align:right">
        </div>
        <div class="setting-row">
          <label>Mascota</label>
          <select id="setMascot">
            <option value="panda">🐼 Panda</option>
            <option value="cat">🐱 Gatito</option>
            <option value="robot">🤖 Robot</option>
            <option value="owl">🦉 Búho</option>
          </select>
        </div>
        <div class="setting-row">
          <label>Fondo del menú</label>
          <select id="setMenuTheme">
            <option value="cream">Crema</option>
            <option value="sky">Celeste</option>
            <option value="mint">Menta</option>
            <option value="lavender">Lavanda</option>
          </select>
        </div>
      </div>

      <div class="extra-card">
        <h3>🔊 Voz y sonido</h3>
        <div class="setting-row">
          <label>Volumen maestro</label>
          <input type="range" id="setMasterVolume" min="0" max="100" step="5">
          <span class="setting-value" id="valMasterVolume">90%</span>
        </div>
        <div class="setting-row">
          <label>Velocidad de voz</label>
          <input type="range" id="setSpeechRate" min="60" max="130" step="5">
          <span class="setting-value" id="valSpeechRate">0.85</span>
        </div>
        <div class="setting-row">
          <label>Tono de voz</label>
          <input type="range" id="setSpeechPitch" min="70" max="140" step="5">
          <span class="setting-value" id="valSpeechPitch">1.05</span>
        </div>
        <div class="setting-row">
          <label>Música de fondo</label>
          <select id="setMusicTrack">
            <option value="calm">Suave (actual)</option>
            <option value="birds">Pájaros</option>
            <option value="none">Sin música</option>
          </select>
        </div>
        <div class="setting-row">
          <label>Duración del "¡Lo lograste!"</label>
          <input type="range" id="setCelebration" min="1" max="6" step="1">
          <span class="setting-value" id="valCelebration">3 s</span>
        </div>
      </div>

      <div class="extra-card">
        <h3>♿ Accesibilidad</h3>
        <div class="setting-row">
          <label><input type="checkbox" id="setDaltonic"> Modo daltónico (símbolos en los crayones)</label>
        </div>
        <div class="setting-row">
          <label>Tamaño de letra</label>
          <select id="setFontScale">
            <option value="normal">Normal</option>
            <option value="large">Grande</option>
            <option value="xl">Extra grande</option>
          </select>
        </div>
        <div class="setting-row">
          <label>Sensibilidad de palma</label>
          <input type="range" id="setPalmThreshold" min="30" max="90" step="5">
          <span class="setting-value" id="valPalmThreshold">45 px</span>
        </div>
        <p class="extra-help">Valores más altos = más tolerante con palmas apoyadas.</p>
      </div>

      <div class="extra-card">
        <h3>🎨 Pincel</h3>
        <div class="setting-row">
          <label>Grosor</label>
          <input type="range" id="setBrushSize" min="10" max="70" step="2">
          <span class="setting-value" id="valBrushSize">28 px</span>
        </div>
        <div class="brush-preview"><canvas id="brushPreview"></canvas></div>
      </div>

      <div class="extra-card">
        <h3>⚙️ Comportamiento</h3>
        <div class="setting-row">
          <label><input type="checkbox" id="setAutosave"> Auto-guardar cada segundo</label>
        </div>
        <div class="setting-row">
          <label><input type="checkbox" id="setConfirmExit"> Confirmar antes de volver al inicio</label>
        </div>
        <div class="setting-row">
          <label><input type="checkbox" id="setResumePosition"> Recordar última letra/palabra</label>
        </div>
      </div>

      <div class="extra-card">
        <h3>🔒 Control parental</h3>
        <div class="setting-row">
          <label>PIN de adulto</label>
          <div style="display:flex;gap:8px;align-items:center;">
            <input type="text" id="setAdultPin" inputmode="numeric" maxlength="6" placeholder="(vacío = suma)"
                   style="padding:10px;border-radius:10px;border:2px solid var(--line);font-weight:700;width:110px;text-align:center;letter-spacing:4px">
            <button id="saveAdultPin" class="extra-btn">Guardar</button>
          </div>
        </div>
        <div class="setting-row">
          <label>Límite diario (min)</label>
          <input type="range" id="setDailyLimit" min="0" max="120" step="5">
          <span class="setting-value" id="valDailyLimit">0 min</span>
        </div>
        <div class="setting-row">
          <label>Ocultar ⚙️ tras inactividad</label>
          <select id="setHideAdultAfter">
            <option value="0">Nunca</option>
            <option value="30">30 s</option>
            <option value="60">1 min</option>
            <option value="120">2 min</option>
          </select>
        </div>
        <div class="setting-row">
          <label><input type="checkbox" id="setKiosk"> Modo kiosco (pantalla completa + bloquear salida)</label>
        </div>
        <p class="extra-help">En modo kiosco, el botón ⚙️ se oculta a los 5 s (o el tiempo elegido). Para mostrarlo, mantén presionada la esquina inferior izquierda 2 s.</p>
      </div>
      <div class="extra-card">
        <h3>🧩 Modo Calma TEA</h3>
        <div class="setting-row">
          <label><input type="checkbox" id="setCalmaTea"> Activar Modo Calma TEA</label>
        </div>
        <div class="setting-row">
          <label>Primero (texto)</label>
          <input type="text" id="setFirstThenTask" maxlength="30" placeholder="ej: pintar la flor"
                 style="padding:10px;border-radius:10px;border:2px solid var(--line);font-weight:700;width:60%;text-align:right">
        </div>
        <div class="setting-row">
          <label>Después (premio)</label>
          <input type="text" id="setFirstThenReward" maxlength="30" placeholder="ej: un abrazo"
                 style="padding:10px;border-radius:10px;border:2px solid var(--line);font-weight:700;width:60%;text-align:right">
        </div>
        <div class="setting-row">
          <label>Timer visual (min)</label>
          <input type="range" id="setDailyTimer" min="0" max="30" step="1">
          <span class="setting-value" id="valDailyTimer">0 min</span>
        </div>
        <div class="setting-row">
          <label>Nivel de opciones (Abecedario)</label>
          <select id="setTeaOptionsLevel">
            <option value="2">2 opciones (fácil)</option>
            <option value="3">3 opciones (medio)</option>
            <option value="4">4 opciones (difícil)</option>
          </select>
        </div>
        <div class="extra-actions" style="margin-top:10px">
          <button id="btnTeaPreset" class="primary">✨ Aplicar preset TEA (recomendado)</button>
        </div>
        <p class="extra-help">El preset activa: música suave, sin sonidos fuertes, sin vibración, 4 colores de paleta, pincel grueso, umbral 55% en Coloreando y 30% en Trazo libre.</p>
      </div>

      <div class="extra-card">
        <h3>💾 Datos y mantenimiento</h3>
        <div class="summary-grid" id="storageGrid"></div>
        <div class="storage-bar"><div id="storageBarFill"></div></div>
        <p class="extra-help" id="storageText"></p>

        <div class="extra-actions">
          <button id="btnExportConfig" class="primary">⬇ Exportar configuración</button>
          <button id="btnImportConfig">⬆ Importar configuración</button>
          <input type="file" id="importConfigFile" accept="application/json" style="display:none">
        </div>
        <p class="extra-help">El archivo incluye ajustes, progreso y estadísticas de uso.</p>

        <div class="extra-actions" style="margin-top:12px">
          <button id="btnResetTodayUsage">↺ Reiniciar tiempo de hoy</button>
          <button id="btnClearCaches">🧹 Borrar caché de imágenes</button>
          <button id="btnPurgeOld" class="danger">🗑 Borrar dibujos de +30 días</button>
        </div>

        <div class="extra-actions" style="margin-top:12px">
          <span style="font-weight:800;font-size:.9rem;align-self:center;margin-right:4px">Reiniciar progreso:</span>
          <button data-reset="coloring">Coloreando</button>
          <button data-reset="freeTrace">Trazo libre</button>
          <button data-reset="alphabet">Abecedario</button>
          <button data-reset="wordOrder">Ordena letras</button>
          <button data-reset="bubbles">Burbujas</button>
          <button data-reset="vocabulary">Vocabulario</button>
        </div>
      </div>
    `;
    content.appendChild(wrap);
    bindAjustes(wrap);
    refreshSummaries();
  }

  function bindAjustes(wrap){
    const s = () => CF.settings.data;
    const save = () => CF.settings.saveSettings();

    const nameEl = wrap.querySelector('#setChildName');
    nameEl.value = s().childName || '';
    nameEl.addEventListener('input', () => { s().childName = nameEl.value.slice(0, 20); save(); });

    const mascot = wrap.querySelector('#setMascot');
    mascot.value = s().mascot || 'panda';
    mascot.addEventListener('change', () => { s().mascot = mascot.value; save(); renderMascot(); });

    const theme = wrap.querySelector('#setMenuTheme');
    theme.value = s().menuTheme || 'cream';
    theme.addEventListener('change', () => { s().menuTheme = theme.value; save(); applyVisualSettings(); });

    const mv = wrap.querySelector('#setMasterVolume');
    const mvVal = wrap.querySelector('#valMasterVolume');
    mv.value = Math.round((s().masterVolume != null ? s().masterVolume : 0.9) * 100);
    mvVal.textContent = mv.value + '%';
    mv.addEventListener('input', () => {
      s().masterVolume = Number(mv.value) / 100;
      mvVal.textContent = mv.value + '%';
      save();
      CF.audio.playSfxTone(440, 0.12, 0.06);
    });

    const sr = wrap.querySelector('#setSpeechRate');
    const srVal = wrap.querySelector('#valSpeechRate');
    sr.value = Math.round((s().speechRate || 0.85) * 100);
    srVal.textContent = (sr.value / 100).toFixed(2);
    sr.addEventListener('input', () => {
      s().speechRate = Number(sr.value) / 100;
      srVal.textContent = (sr.value / 100).toFixed(2);
      save();
    });
    sr.addEventListener('change', () => CF.audio.say('Hola, así se escucha mi voz'));

    const sp = wrap.querySelector('#setSpeechPitch');
    const spVal = wrap.querySelector('#valSpeechPitch');
    sp.value = Math.round((s().speechPitch || 1.05) * 100);
    spVal.textContent = (sp.value / 100).toFixed(2);
    sp.addEventListener('input', () => {
      s().speechPitch = Number(sp.value) / 100;
      spVal.textContent = (sp.value / 100).toFixed(2);
      save();
    });
    sp.addEventListener('change', () => CF.audio.say('Hola, así se escucha mi voz'));

    const mt = wrap.querySelector('#setMusicTrack');
    mt.value = s().musicTrack || 'calm';
    mt.addEventListener('change', () => {
      s().musicTrack = mt.value;
      save();
      CF.audio.stopMusic();
      if(s().music && s().musicTrack !== 'none') CF.audio.startMusic();
    });

    const cel = wrap.querySelector('#setCelebration');
    const celVal = wrap.querySelector('#valCelebration');
    cel.value = s().celebrationSeconds || 3;
    celVal.textContent = cel.value + ' s';
    cel.addEventListener('input', () => {
      s().celebrationSeconds = Number(cel.value);
      celVal.textContent = cel.value + ' s';
      save();
    });

    const dal = wrap.querySelector('#setDaltonic');
    dal.checked = !!s().daltonic;
    dal.addEventListener('change', () => { s().daltonic = dal.checked; save(); applyVisualSettings(); });

    const fs = wrap.querySelector('#setFontScale');
    fs.value = s().fontScale || 'normal';
    fs.addEventListener('change', () => { s().fontScale = fs.value; save(); applyVisualSettings(); });

    const pt = wrap.querySelector('#setPalmThreshold');
    const ptVal = wrap.querySelector('#valPalmThreshold');
    pt.value = s().palmThreshold || 45;
    ptVal.textContent = pt.value + ' px';
    pt.addEventListener('input', () => {
      s().palmThreshold = Number(pt.value);
      ptVal.textContent = pt.value + ' px';
      save();
    });

    const bs = wrap.querySelector('#setBrushSize');
    const bsVal = wrap.querySelector('#valBrushSize');
    bs.value = s().brushSize || 28;
    bsVal.textContent = bs.value + ' px';
    bs.addEventListener('input', () => {
      s().brushSize = Number(bs.value);
      bsVal.textContent = bs.value + ' px';
      save();
      drawBrushPreview(wrap);
    });

    const as = wrap.querySelector('#setAutosave');
    as.checked = s().autosave !== false;
    as.addEventListener('change', () => { s().autosave = as.checked; save(); });

    const ce = wrap.querySelector('#setConfirmExit');
    ce.checked = !!s().confirmExit;
    ce.addEventListener('change', () => { s().confirmExit = ce.checked; save(); });

    const rp = wrap.querySelector('#setResumePosition');
    rp.checked = !!s().resumePosition;
    rp.addEventListener('change', () => { s().resumePosition = rp.checked; save(); });

    const pinEl = wrap.querySelector('#setAdultPin');
    pinEl.value = s().adultPin || '';
    wrap.querySelector('#saveAdultPin').addEventListener('click', () => {
      const v = String(pinEl.value || '').replace(/\D/g, '').slice(0, 6);
      pinEl.value = v;
      s().adultPin = v;
      save();
      CF.ui.showToast(v ? 'PIN guardado' : 'PIN eliminado (vuelve la suma)');
      resetAdultVisibility();
    });

    const dl = wrap.querySelector('#setDailyLimit');
    const dlVal = wrap.querySelector('#valDailyLimit');
    dl.value = s().dailyLimitMinutes || 0;
    dlVal.textContent = dl.value + ' min';
    dl.addEventListener('input', () => {
      s().dailyLimitMinutes = Number(dl.value);
      dlVal.textContent = dl.value + ' min';
      save();
      limitGraceUntil = 0;
    });
    dl.addEventListener('change', () => checkDailyLimit());

    const ha = wrap.querySelector('#setHideAdultAfter');
    ha.value = String(s().hideAdultAfter || 0);
    ha.addEventListener('change', () => {
      s().hideAdultAfter = Number(ha.value);
      save();
      resetAdultVisibility();
    });

    const ki = wrap.querySelector('#setKiosk');
    ki.checked = !!s().kioskMode;
    ki.addEventListener('change', () => {
      s().kioskMode = ki.checked;
      save();
      applyKiosk();
      resetAdultVisibility();
      if(ki.checked) tryFullscreen();
    });
    // --- Modo Calma TEA ---
    const calma = wrap.querySelector('#setCalmaTea');
    calma.checked = !!s().calmaTea;
    calma.addEventListener('change', () => {
      s().calmaTea = calma.checked;
      save();
      if(CF.teaMode && CF.teaMode.refresh) CF.teaMode.refresh();
    });

    const ftt = wrap.querySelector('#setFirstThenTask');
    ftt.value = s().firstThenTask || '';
    ftt.addEventListener('input', () => {
      s().firstThenTask = ftt.value.slice(0, 30);
      save();
      if(CF.teaMode && CF.teaMode.refresh) CF.teaMode.refresh();
    });

    const ftr = wrap.querySelector('#setFirstThenReward');
    ftr.value = s().firstThenReward || '';
    ftr.addEventListener('input', () => {
      s().firstThenReward = ftr.value.slice(0, 30);
      save();
      if(CF.teaMode && CF.teaMode.refresh) CF.teaMode.refresh();
    });

    const dt = wrap.querySelector('#setDailyTimer');
    const dtv = wrap.querySelector('#valDailyTimer');
    dt.value = s().dailyTimerMinutes || 0;
    dtv.textContent = dt.value + ' min';
    dt.addEventListener('input', () => {
      s().dailyTimerMinutes = Number(dt.value);
      dtv.textContent = dt.value + ' min';
      save();
      if(CF.teaMode && CF.teaMode.reapplyTimer) CF.teaMode.reapplyTimer();
    });

    const tol = wrap.querySelector('#setTeaOptionsLevel');
    tol.value = String(s().teaOptionsLevel || 2);
    tol.addEventListener('change', () => {
      s().teaOptionsLevel = Number(tol.value);
      save();
    });

    wrap.querySelector('#btnTeaPreset').addEventListener('click', () => {
      CF.ui.askConfirm(
        'Preset TEA',
        '¿Aplicar configuración recomendada para TEA nivel 2?',
        'Sí, aplicar', 'Cancelar'
      ).then(ok => {
        if(!ok) return;
        CF.settings.applyTeaPreset();
        CF.ui.showToast('Preset TEA aplicado. Recargando…');
        setTimeout(() => location.reload(), 900);
      });
    });
    
    wrap.querySelector('#btnExportConfig').addEventListener('click', downloadConfig);
    const importBtn = wrap.querySelector('#btnImportConfig');
    const importFile = wrap.querySelector('#importConfigFile');
    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', () => {
      const f = importFile.files && importFile.files[0];
      if(f) importConfigFromFile(f);
      importFile.value = '';
    });

    wrap.querySelector('#btnResetTodayUsage').addEventListener('click', () => {
      CF.ui.askConfirm('Tiempo de hoy', '¿Reiniciar el contador de tiempo de hoy?', 'Sí', 'No')
        .then(ok => {
          if(!ok) return;
          CF.settings.resetTodayUsage();
          limitGraceUntil = 0;
          hideLimitOverlay();
          refreshSummaries();
          CF.ui.showToast('Tiempo reiniciado');
        });
    });

    wrap.querySelector('#btnClearCaches').addEventListener('click', () => {
      CF.ui.askConfirm('Caché', '¿Borrar la caché de imágenes y recargar?', 'Sí', 'No')
        .then(ok => { if(ok) clearCaches(); });
    });

    wrap.querySelector('#btnPurgeOld').addEventListener('click', () => {
      CF.ui.askConfirm('Dibujos antiguos', '¿Borrar dibujos guardados con más de 30 días?', 'Sí', 'No')
        .then(async ok => {
          if(!ok) return;
          await purgeDrawings(30);
          refreshSummaries();
        });
    });

    wrap.querySelectorAll('[data-reset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.reset;
        CF.ui.askConfirm('Reiniciar progreso',
          '¿Borrar el progreso de ' + (ACTIVITY_LABELS[id] || id) + '?', 'Sí', 'No')
          .then(ok => {
            if(!ok) return;
            CF.settings.resetProgressFor(id);
            refreshSummaries();
            CF.ui.showToast('Progreso reiniciado');
          });
      });
    });

    drawBrushPreview(wrap);
  }

  /* =========================================================
     10) OBSERVER: inyectar cada vez que se abre "Ajustes"
     ========================================================= */
  function startObserver(){
    const content = $('adultContent');
    if(!content) return;

    content.addEventListener('input', (e) => {
      const w = $('extraAjustes');
      if(!w) return;
      if(e.target && e.target.id !== 'setBrushSize'){
        const bs = w.querySelector('#setBrushSize');
        const v = CF.settings.data.brushSize || 28;
        if(bs){ bs.value = v; w.querySelector('#valBrushSize').textContent = v + ' px'; }
      }
      drawBrushPreview(w);
    });

    const mo = new MutationObserver(() => {
      const active = document.querySelector('#adultTabs button.active');
      if(active && active.dataset.tab === 'ajustes') injectAjustes();
    });
    mo.observe(content, { childList: true });

    setTimeout(() => {
      const active = document.querySelector('#adultTabs button.active');
      if(active && active.dataset.tab === 'ajustes') injectAjustes();
    }, 300);

    const ar = $('activityRoot');
    if(ar){
      const mo2 = new MutationObserver(() => {
        document.body.classList.toggle('in-activity', ar.classList.contains('active'));
      });
      mo2.observe(ar, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* =========================================================
     11) INIT
     ========================================================= */
  function init(){
    applyVisualSettings();
    applyKiosk();
    resetAdultVisibility();
    wrapCloseActivity();
    wrapOpenActivity();
    startUsageTracker();
    startObserver();

    ['pointerdown', 'keydown'].forEach(ev =>
      window.addEventListener(ev, () => armAdultHide(), true)
    );
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  }else{
    init();
  }
})();