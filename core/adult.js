(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  const $ = id => document.getElementById(id);

  const VOICE_ITEMS = [
    { name:'Rojo', hex:'#E53935' }, { name:'Azul', hex:'#1976D2' },
    { name:'Amarillo', hex:'#FDD835' }, { name:'Verde', hex:'#43A047' },
    { name:'Anaranjado', hex:'#FB8C00' }, { name:'Morado', hex:'#8E24AA' },
    { name:'Rosado', hex:'#EC407A' }, { name:'Marrón', hex:'#795548' },
    { name:'Negro', hex:'#212121' }, { name:'Blanco', hex:'#FFFFFF' },
    { name:'Celeste', hex:'#29B6F6' }, { name:'Color piel', hex:'#F5CBA7' }
  ].map(c => ({ key:'color:' + c.name, name:c.name, swatch:c.hex })).concat([
    { key:'tool:pencil', name:'Lápiz', swatch:'#C9A227' },
    { key:'tool:eraser', name:'Borrador', swatch:'#9FB3C8' },
    { key:'phrase:encourage', name:'"Vamos, tú puedes"', swatch:'#29B6F6' },
    { key:'phrase:done', name:'"Lo lograste"', swatch:'#4CAF50' },
    { key:'prompt:alphabet', name:'"¿Con qué letra empieza?"', swatch:'#8E24AA' },
    { key:'prompt:wordOrder', name:'"Ordena las letras"', swatch:'#FB8C00' }
  ]);

  const recordingState = {
    active:false, currentKey:null, recorder:null, stream:null, chunks:[]
  };

  let currentAuthAnswer = 0;
  let adultTab = 'ajustes';

  function isRecordingSupported(){
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }

  function openAuthModal(){
    const a = 2 + Math.floor(Math.random()*8);
    const b = 2 + Math.floor(Math.random()*8);
    currentAuthAnswer = a + b;
    $('authQuestion').textContent = `¿Cuánto es ${a} + ${b}?`;

    const options = [currentAuthAnswer];
    while(options.length < 3){
      let wrong = currentAuthAnswer + (Math.floor(Math.random()*9) - 4);
      if(wrong <= 0) wrong = currentAuthAnswer + 1 + Math.floor(Math.random()*4);
      if(!options.includes(wrong)) options.push(wrong);
    }
    for(let i=options.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    const wrap = $('authOptions');
    wrap.innerHTML = '';
    options.forEach(v => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.value = String(v);
      btn.textContent = String(v);
      wrap.appendChild(btn);
    });

    $('authModal').classList.add('show');
  }

  function closeAuthModal(){ $('authModal').classList.remove('show'); }

  function openAdultPanel(tab){
    adultTab = tab || 'ajustes';
    $('adultPanelModal').classList.add('show');
    switchAdultTab(adultTab);
  }

  function closeAdultPanel(){
    if(recordingState.active) stopRecording();
    $('adultPanelModal').classList.remove('show');
  }

  function switchAdultTab(tab){
    adultTab = tab;
    if(recordingState.active) stopRecording();
    document.querySelectorAll('#adultTabs button').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    renderAdultTab(tab);
  }

  function renderAdultTab(tab){
    if(tab === 'ajustes') renderAjustesTab();
    else if(tab === 'actividades') renderActividadesTab();
    else if(tab === 'voces') renderVocesTab();
    else if(tab === 'progreso') renderProgresoTab();
    else if(tab === 'dibujos') renderDibujosTab();
    else if(tab === 'album') renderAlbumTab();
  }

  function renderAjustesTab(){
    const s = CF.settings.data;
    const content = $('adultContent');
    content.innerHTML = `
      <div class="setting-row"><label><input type="checkbox" id="setVoice"> Voz</label></div>
      <div class="setting-row"><label><input type="checkbox" id="setSfx"> Sonidos</label></div>
      <div class="setting-row"><label><input type="checkbox" id="setVibration"> Vibración</label></div>
      <div class="setting-row"><label><input type="checkbox" id="setMusic"> Música suave</label></div>
      <div class="setting-row"><label><input type="checkbox" id="setIdleHelp"> Ayuda por voz tras pausa</label></div>

      <div class="setting-row">
        <label for="setIdleSeconds">Tiempo de ayuda</label>
        <input type="range" id="setIdleSeconds" min="5" max="20" step="1">
        <span class="setting-value" id="lblIdleSeconds"></span>
      </div>

      <div class="setting-row">
        <label for="setThreshold">Sensibilidad de logro</label>
        <input type="range" id="setThreshold" min="70" max="95" step="1">
        <span class="setting-value" id="lblThreshold"></span>
      </div>

      <div class="setting-row">
        <label for="setPaletteCount">Colores en paleta</label>
        <select id="setPaletteCount">
          <option value="6">6 colores</option>
          <option value="12">12 colores</option>
        </select>
      </div>

      <div class="setting-row">
        <label for="setBrushSize">Grosor del pincel</label>
        <input type="range" id="setBrushSize" min="14" max="48" step="1">
        <span class="setting-value" id="lblBrushSize"></span>
      </div>

      <div class="setting-row">
        <label for="setPaletteSide">Lado de la paleta</label>
        <select id="setPaletteSide">
          <option value="right">Derecha</option>
          <option value="left">Izquierda</option>
        </select>
      </div>

      <div class="setting-row">
        <label for="setCrayonStyle">Estilo de crayones</label>
        <select id="setCrayonStyle">
          <option value="realistic">Realistas</option>
          <option value="flat">Planos</option>
        </select>
      </div>

      <div class="setting-row"><label><input type="checkbox" id="setReduceMotion"> Reducir animaciones</label></div>

      <div class="modal-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="modal-btn neutral" id="adultResetSettings">Restablecer ajustes</button>
      </div>
    `;

    const bindCheck = (id, key) => {
      const el = $(id);
      el.checked = !!s[key];
      el.onchange = () => {
        CF.settings.data[key] = el.checked;
        CF.settings.saveSettings();
        CF.app.applySettings();
      };
    };
    bindCheck('setVoice','voice');
    bindCheck('setSfx','sfx');
    bindCheck('setVibration','vibration');
    bindCheck('setMusic','music');
    bindCheck('setIdleHelp','idleHelp');
    bindCheck('setReduceMotion','reduceMotion');

    const idle = $('setIdleSeconds');
    const lblIdle = $('lblIdleSeconds');
    idle.value = s.idleSeconds;
    lblIdle.textContent = s.idleSeconds + ' s';
    idle.oninput = () => {
      CF.settings.data.idleSeconds = parseInt(idle.value,10);
      lblIdle.textContent = CF.settings.data.idleSeconds + ' s';
      CF.settings.saveSettings();
    };

    const th = $('setThreshold');
    const lblTh = $('lblThreshold');
    th.value = Math.round(s.threshold*100);
    lblTh.textContent = Math.round(s.threshold*100) + '%';
    th.oninput = () => {
      CF.settings.data.threshold = parseInt(th.value,10)/100;
      lblTh.textContent = Math.round(CF.settings.data.threshold*100) + '%';
      CF.settings.saveSettings();
    };

    const pc = $('setPaletteCount');
    pc.value = String(s.paletteCount);
    pc.onchange = () => {
      CF.settings.data.paletteCount = parseInt(pc.value,10);
      CF.settings.saveSettings();
      CF.app.applySettings();
    };

    const bs = $('setBrushSize');
    const lblBs = $('lblBrushSize');
    bs.value = s.brushSize;
    lblBs.textContent = s.brushSize + ' px';
    bs.oninput = () => {
      CF.settings.data.brushSize = parseInt(bs.value,10);
      lblBs.textContent = CF.settings.data.brushSize + ' px';
      CF.settings.saveSettings();
    };

    const ps = $('setPaletteSide');
    ps.value = s.paletteSide;
    ps.onchange = () => {
      CF.settings.data.paletteSide = ps.value;
      CF.settings.saveSettings();
      CF.app.applySettings();
    };

    const cs = $('setCrayonStyle');
    cs.value = s.flatCrayons ? 'flat' : 'realistic';
    cs.onchange = () => {
      CF.settings.data.flatCrayons = cs.value === 'flat';
      CF.settings.saveSettings();
      CF.app.applySettings();
    };

    $('adultResetSettings').onclick = async () => {
      const ok = await CF.ui.askConfirm('Restablecer ajustes', 'Se volverán a los valores iniciales.', 'Restablecer', 'Cancelar');
      if(!ok) return;
      const def = JSON.parse(JSON.stringify(CF.settings.DEFAULT_SETTINGS));
      Object.assign(CF.settings.data, def);
      CF.settings.saveSettings();
      CF.app.applySettings();
      renderAjustesTab();
      CF.ui.showToast('Ajustes restablecidos');
    };
  }

  function renderActividadesTab(){
    const content = $('adultContent');
    const list = Object.keys(CF.activities).map(id => CF.activities[id])
      .sort((a,b) => (a.order||99) - (b.order||99));
    content.innerHTML = `<div id="actList"></div>`;
    const wrap = $('actList');

    list.forEach(def => {
      const row = document.createElement('div');
      row.className = 'setting-row';
      const enabled = CF.settings.data.enabledActivities[def.id] !== false;
      row.innerHTML = `
        <label><input type="checkbox" ${enabled ? 'checked' : ''}> ${def.emoji || ''} ${def.title}</label>
        <button class="modal-btn neutral" style="min-width:110px;min-height:44px;padding:8px 14px">Abrir</button>
      `;
      const checkbox = row.querySelector('input');
      checkbox.onchange = () => {
        CF.settings.data.enabledActivities[def.id] = checkbox.checked;
        CF.settings.saveSettings();
        CF.app.refreshMenu();
      };
      row.querySelector('button').onclick = () => {
        closeAdultPanel();
        CF.app.openActivity(def.id);
      };
      wrap.appendChild(row);
    });
  }

  function renderVocesTab(){
    const content = $('adultContent');
    content.innerHTML = `
      <p style="margin-top:0;color:#5b6568;font-size:.9rem">
        Graba tu voz para cada color, herramienta y frase. Se guarda en este dispositivo.
      </p>
      <div class="voice-grid" id="voiceGrid"></div>
    `;
    buildVoiceItems();
  }

  function renderProgresoTab(){
    const p = CF.settings.progressData;
    const content = $('adultContent');
    content.innerHTML = `
      <div class="progress-box">
        <div><strong>Colorear:</strong> ${p.coloring.completed || 0} completados · Colores: ${(p.coloring.colorsUsed||[]).join(', ') || '—'}</div>
        <div><strong>Abecedario:</strong> ${p.alphabet.completed || 0} completados · Letras: ${(p.alphabet.letters||[]).join(', ') || '—'}</div>
        <div><strong>Ordena letras:</strong> ${p.wordOrder.completed || 0} completados · Palabras: ${(p.wordOrder.words||[]).join(', ') || '—'}</div>
      </div>
      <div class="modal-actions" style="justify-content:flex-start">
        <button class="modal-btn danger" id="resetProgress">Reiniciar progreso</button>
      </div>
    `;
    $('resetProgress').onclick = async () => {
      const ok = await CF.ui.askConfirm('Reiniciar progreso', 'Se borrarán las estadísticas de progreso.', 'Reiniciar', 'Cancelar');
      if(!ok) return;
      const p2 = CF.settings.progressData;
      p2.coloring = { completed:0, colorsUsed:[] };
      p2.alphabet = { completed:0, letters:[] };
      p2.wordOrder = { completed:0, words:[] };
      CF.settings.saveProgress();
      renderProgresoTab();
      CF.ui.showToast('Progreso reiniciado');
    };
  }

  function renderDibujosTab(){
    const content = $('adultContent');
    content.innerHTML = `
      <div class="adult-grid">
        <button id="adultPhoto">📷 Tomar foto</button>
        <button id="adultGallery">🖼️ Elegir imagen</button>
        <button id="adultExport">💾 Exportar PNG</button>
        <button id="adultSaveAlbum">⭐ Guardar en Mis dibujos</button>
        <button id="adultNew">📄 Volver a plantillas</button>
        <button id="adultClear">🧽 Borrar dibujo actual</button>
        <button id="adultOpenColor">🎨 Abrir Colorear</button>
      </div>
      <h3 style="margin:8px 0">Plantillas</h3>
      <div class="adult-templates" id="adultTemplates"></div>
    `;

    const tplWrap = $('adultTemplates');
    CF.coloring.getTemplates().forEach(t => {
      const b = document.createElement('button');
      b.textContent = t.name;
      b.onclick = async () => {
        const ok = await CF.ui.askConfirm('Cambiar dibujo', 'El dibujo actual se guardará en Mis dibujos.', 'Cambiar', 'Cancelar');
        if(!ok) return;
        closeAdultPanel();
        CF.coloring.openTemplate(t.id);
      };
      tplWrap.appendChild(b);
    });

    $('adultPhoto').onclick = () => { closeAdultPanel(); document.getElementById('fileInputCamera').click(); };
    $('adultGallery').onclick = () => { closeAdultPanel(); document.getElementById('fileInputGallery').click(); };
    $('adultExport').onclick = () => CF.coloring.exportPNG();
    $('adultSaveAlbum').onclick = () => CF.coloring.saveAlbumSnapshot(true);
    $('adultNew').onclick = async () => { closeAdultPanel(); CF.coloring.goTemplates(); };
    $('adultClear').onclick = async () => {
      const ok = await CF.ui.askConfirm('Borrar dibujo actual', 'Se borrará lo coloreado, pero la plantilla se mantiene.', 'Borrar', 'Cancelar');
      if(!ok) return;
      CF.coloring.clearCurrent();
    };
    $('adultOpenColor').onclick = () => { closeAdultPanel(); CF.app.openActivity('coloring'); };
  }

  async function renderAlbumTab(){
    const content = $('adultContent');
    content.innerHTML = `<div id="albumList" class="album-list"></div>`;
    const list = $('albumList');
    const all = await CF.storage.dbGetAll('drawings');
    const album = all.filter(r => r.id !== 'current')
      .sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0));
    if(!album.length){
      list.innerHTML = `<p style="color:#5b6568">Todavía no hay dibujos guardados.</p>`;
      return;
    }
    album.forEach(r => {
      const card = document.createElement('div');
      card.className = 'album-card';
      const date = new Date(r.createdAt || Date.now()).toLocaleDateString('es-ES');
      card.innerHTML = `
        <img src="${r.thumbDataURL}" alt="${r.title || 'Dibujo'}">
        <div class="meta">${r.title || 'Dibujo'} · ${date}</div>
        <div class="actions">
          <button data-open>Abrir</button>
          <button data-del>Borrar</button>
        </div>
      `;
      card.querySelector('[data-open]').onclick = () => {
        closeAdultPanel();
        CF.coloring.openRecord(r);
      };
      card.querySelector('[data-del]').onclick = async () => {
        const ok = await CF.ui.askConfirm('Borrar dibujo', '¿Eliminar este dibujo de Mis dibujos?', 'Borrar', 'Cancelar');
        if(!ok) return;
        await CF.storage.dbDelete('drawings', r.id);
        renderAlbumTab();
        CF.ui.showToast('Dibujo borrado');
      };
      list.appendChild(card);
    });
  }

  /* VOCES */
  function buildVoiceItems(){
    const grid = $('voiceGrid');
    if(!grid) return;
    grid.innerHTML = '';
    VOICE_ITEMS.forEach(it => {
      const div = document.createElement('div');
      div.className = 'voice-item';
      div.dataset.voiceKey = it.key;
      div.innerHTML = `
        <div class="voice-swatch" style="background:${it.swatch}"></div>
        <div class="voice-name">${it.name}</div>
        <button type="button" class="voice-btn" data-action="record" title="Grabar">🎤</button>
        <button type="button" class="voice-btn" data-action="play" title="Escuchar">▶️</button>
        <button type="button" class="voice-btn" data-action="delete" title="Borrar">🗑️</button>
      `;
      grid.appendChild(div);
    });

    if(!isRecordingSupported()){
      grid.querySelectorAll('[data-action="record"]').forEach(b => {
        b.disabled = true;
        b.title = 'Grabación no disponible en este navegador';
      });
    }

    grid.onclick = async e => {
      const btn = e.target.closest('.voice-btn');
      if(!btn) return;
      const item = btn.closest('.voice-item');
      const key = item.dataset.voiceKey;
      const action = btn.dataset.action;
      CF.audio.init();

      if(action === 'record'){
        if(!isRecordingSupported()){
          CF.ui.showMessage('Grabación', 'Este navegador no soporta grabación de audio.');
          return;
        }
        if(recordingState.active && recordingState.currentKey === key){
          stopRecording();
        }else{
          if(recordingState.active) stopRecording();
          await startRecording(key);
        }
      }else if(action === 'play'){
        await CF.audio.playVoiceByKey(key, true);
      }else if(action === 'delete'){
        await CF.storage.dbDelete('voices', key);
        updateVoiceUI();
      }
    };
    updateVoiceUI();
  }

  async function startRecording(key){
    try{
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      const recorder = new MediaRecorder(stream);
      recordingState.active = true;
      recordingState.currentKey = key;
      recordingState.recorder = recorder;
      recordingState.stream = stream;
      recordingState.chunks = [];

      recorder.ondataavailable = e => {
        if(e.data.size > 0) recordingState.chunks.push(e.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(recordingState.chunks, { type: recorder.mimeType || 'audio/webm' });
        if(blob.size > 0){
          await CF.storage.dbPut('voices', key, blob);
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.onended = () => URL.revokeObjectURL(url);
          audio.play().catch(()=>{});
        }
        try{ stream.getTracks().forEach(t => t.stop()); }catch(e){}
        recordingState.active = false;
        recordingState.currentKey = null;
        recordingState.recorder = null;
        recordingState.stream = null;
        updateVoiceUI();
      };

      recorder.start();
      updateVoiceUI();
      setTimeout(() => {
        if(recordingState.active && recordingState.currentKey === key) stopRecording();
      }, 4000);
    }catch(e){
      CF.ui.showMessage('Micrófono', 'No se pudo acceder al micrófono. Verifica los permisos.');
    }
  }

  function stopRecording(){
    if(recordingState.recorder && recordingState.recorder.state === 'recording'){
      recordingState.recorder.stop();
    }
  }

  async function updateVoiceUI(){
    const items = document.querySelectorAll('.voice-item');
    for(const el of items){
      const key = el.dataset.voiceKey;
      const blob = await CF.storage.dbGet('voices', key);
      const recordBtn = el.querySelector('[data-action="record"]');
      const playBtn = el.querySelector('[data-action="play"]');
      const deleteBtn = el.querySelector('[data-action="delete"]');
      const isRec = recordingState.active && recordingState.currentKey === key;

      if(isRec){
        recordBtn.textContent = '⏹️';
        recordBtn.classList.add('recording');
      }else{
        recordBtn.textContent = '🎤';
        recordBtn.classList.remove('recording');
      }
      if(blob){
        el.classList.add('has-voice');
        playBtn.disabled = false;
        deleteBtn.disabled = false;
      }else{
        el.classList.remove('has-voice');
        playBtn.disabled = true;
        deleteBtn.disabled = true;
      }
    }
  }

  function init(){
    CF.ui.init();
    $('adultButton').addEventListener('click', openAuthModal);
    $('authOptions').addEventListener('click', e => {
      const btn = e.target.closest('button[data-value]');
      if(!btn) return;
      if(parseInt(btn.dataset.value,10) === currentAuthAnswer){
        closeAuthModal();
        openAdultPanel('ajustes');
      }else{
        CF.ui.showMessage('Zona adulto', 'Respuesta incorrecta. Inténtalo de nuevo.');
      }
    });
    $('authCancel').addEventListener('click', closeAuthModal);
    $('authModal').addEventListener('click', e => { if(e.target === $('authModal')) closeAuthModal(); });

    $('closeAdultPanel').addEventListener('click', closeAdultPanel);
    $('adultPanelModal').addEventListener('click', e => {
      if(e.target === $('adultPanelModal')) closeAdultPanel();
    });

    $('adultTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-tab]');
      if(!btn) return;
      switchAdultTab(btn.dataset.tab);
    });

    document.addEventListener('touchstart', e => {
      if(e.touches && e.touches.length === 3){
        e.preventDefault();
        openAuthModal();
      }
    }, { passive:false });
  }

  CF.adult = { init };
})();