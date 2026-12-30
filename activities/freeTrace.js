(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const LETTERS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
  const COLORS = [
    { name:'Rosado',     hex:'#EC407A' },
    { name:'Rojo',       hex:'#E53935' },
    { name:'Anaranjado', hex:'#FB8C00' },
    { name:'Amarillo',   hex:'#FDD835' },
    { name:'Verde',      hex:'#43A047' },
    { name:'Celeste',    hex:'#29B6F6' },
    { name:'Azul',       hex:'#1976D2' },
    { name:'Morado',     hex:'#8E24AA' },
    { name:'Marrón',     hex:'#795548' },
    { name:'Negro',      hex:'#212121' },
    { name:'Blanco',     hex:'#FFFFFF' },
    { name:'Color piel', hex:'#F5CBA7' }
  ];
  const THRESHOLD = 0.50; // 50% para lograr la actividad
  const POS_KEY = 'colorfoto_tea_trace_pos';

  function imagePath(letter){ return 'templates/letra-' + letter + '.png'; }

  function loadImage(url){
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('missing'));
      img.src = url;
    });
  }

  function hexToRgb(hex){
    const h = hex.replace('#','');
    return {
      r: parseInt(h.substring(0,2),16),
      g: parseInt(h.substring(2,4),16),
      b: parseInt(h.substring(4,6),16)
    };
  }
  function shade(hex, percent){
    const {r,g,b} = hexToRgb(hex);
    const f = v => Math.max(0, Math.min(255, Math.round(v + (percent/100)*255)));
    const toHex = v => v.toString(16).padStart(2,'0');
    return '#' + toHex(f(r)) + toHex(f(g)) + toHex(f(b));
  }

  function crayonSVG(c, idx){
    const base   = c.hex;
    const dark1  = shade(base, -20);
    const dark2  = shade(base, -36);
    const light1 = shade(base, 22);
    const light2 = shade(base, 38);
    const tipCol = c.name === 'Blanco' ? '#777777' : shade(base, -48);
    const stroke = c.name === 'Blanco' ? 'rgba(0,0,0,.45)' : 'rgba(0,0,0,.22)';
    const id = 'fcr' + idx;

    return `
      <svg viewBox="0 0 240 40" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="body-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${dark2}"/>
            <stop offset="14%" stop-color="${dark1}"/>
            <stop offset="34%" stop-color="${light2}"/>
            <stop offset="50%" stop-color="${base}"/>
            <stop offset="78%" stop-color="${dark1}"/>
            <stop offset="100%" stop-color="${dark2}"/>
          </linearGradient>
          <linearGradient id="cone-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${dark2}"/>
            <stop offset="35%" stop-color="${light1}"/>
            <stop offset="65%" stop-color="${base}"/>
            <stop offset="100%" stop-color="${dark1}"/>
          </linearGradient>
        </defs>

        <ellipse cx="118" cy="36" rx="108" ry="2.5" fill="rgba(0,0,0,.13)"/>
        <rect x="6" y="6" width="162" height="28" rx="3"
              fill="url(#body-${id})" stroke="${stroke}" stroke-width="${c.name==='Blanco'?1.5:0.8}"/>
        <rect x="10" y="8.5" width="150" height="5" rx="2"
              fill="rgba(255,255,255,${c.name==='Blanco'?'.9':'.42'})"/>
        <rect x="168" y="5.5" width="6" height="29" rx="1.5" fill="${dark1}" stroke="${stroke}" stroke-width="0.6"/>
        <rect x="175" y="5.5" width="5" height="29" rx="1" fill="${light1}"/>
        <rect x="181" y="5.5" width="7" height="29" rx="1.5" fill="${dark2}" stroke="${stroke}" stroke-width="0.6"/>
        <rect x="189" y="6" width="5" height="28" rx="1" fill="${dark1}"/>
        <path d="M194 6 L223 13.2 L223 26.8 L194 34 Z"
              fill="url(#cone-${id})" stroke="${stroke}" stroke-width="0.7"/>
        <path d="M223 13.5 L235 18.3 C238.5 19.6 238.5 20.4 235 21.7 L223 26.5 Z"
              fill="${tipCol}" stroke="rgba(0,0,0,.45)" stroke-width="0.8"/>
      </svg>`;
  }

  function getSavedPos(){
    const v = parseInt(localStorage.getItem(POS_KEY) || '0', 10);
    return isNaN(v) ? 0 : Math.max(0, Math.min(LETTERS.length - 1, v));
  }
  function savePos(i){
    try{ localStorage.setItem(POS_KEY, String(i)); }catch(e){}
  }

  CF.registerActivity({
    id:'freeTrace',
    title:'Trazo libre',
    emoji:'✏️',
    level:2,
    enabledByDefault:true,
    order:2,

    mount(root, ctx){
      root.innerHTML = `
        <div class="cf-screen active" id="ft-gridScreen" style="overflow-y:auto;padding:22px 26px 40px;gap:18px;touch-action:pan-y;">
          <button class="home-float" id="ftGridHome" title="Inicio">🏠</button>
          <h1>Trazo <span>libre</span></h1>
          <p class="subtitle">Toca una letra para repasarla.</p>
          <div class="template-grid" id="ftGrid"></div>
        </div>

        <div class="cf-screen" id="ft-editorScreen">
          <header class="editor-topbar">
            <div class="editor-tools">
              <button class="tool-btn active" id="ftBtnPencil">✏️ Lápiz</button>
              <button class="tool-btn" id="ftBtnEraser">🧽 Borrador</button>
              <button class="tool-btn" id="ftBtnAgain">🔄 Otra Vez</button>
              <button class="tool-btn" id="ftBtnHome">🏠 Inicio</button>
            </div>
          </header>
          <div class="editor-main">
            <aside class="crayon-rail" id="ftPalette" aria-label="Colores"></aside>
            <div class="editor-canvas-wrap" id="ft-canvasArea">
              <div id="ft-sheetFrame">
                <canvas id="ft-drawCanvas"></canvas>
                <canvas id="ft-lineCanvas"></canvas>
              </div>
            </div>
          </div>
          <footer class="editor-bottom-bar">
            <div class="editor-instruction" id="ftInstruction">Repasa la letra con tu dedo</div>
            <div class="editor-bottom-actions">
              <button class="nav-arrow prev-arrow" id="ftBtnPrev" title="Anterior" aria-label="Anterior">◀</button>
              <button class="nav-arrow next-arrow" id="ftBtnNext" title="Siguiente" aria-label="Siguiente">▶</button>
            </div>
          </footer>
        </div>
      `;

      const gridScreen    = root.querySelector('#ft-gridScreen');
      const editorScreen  = root.querySelector('#ft-editorScreen');
      const grid          = root.querySelector('#ftGrid');
      const gridHome      = root.querySelector('#ftGridHome');
      const btnPencil     = root.querySelector('#ftBtnPencil');
      const btnEraser     = root.querySelector('#ftBtnEraser');
      const btnAgain      = root.querySelector('#ftBtnAgain');
      const btnHome       = root.querySelector('#ftBtnHome');
      const btnPrev       = root.querySelector('#ftBtnPrev');
      const btnNext       = root.querySelector('#ftBtnNext');
      const paletteEl     = root.querySelector('#ftPalette');
      const drawCanvas    = root.querySelector('#ft-drawCanvas');
      const lineCanvas    = root.querySelector('#ft-lineCanvas');
      const sheetFrame    = root.querySelector('#ft-sheetFrame');
      const instructionEl = root.querySelector('#ftInstruction');

      let dctx = null, lctx = null;
      let lineSource = null;
      let pointerController = null;
      let resizeObs = null;
      let coverageTimer = null;
      let destroyed = false;
      let currentIdx = -1;
      let lastPoint = null;
      let color = COLORS[1].hex; // Rojo
      let colorName = COLORS[1].name;
      let tool = 'pencil';
      let hasDrawn = false;
      let celebrated = false;
      let paletteButtons = [];

      /* ---------- Grid de letras ---------- */
      LETTERS.forEach((letter, i) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'template-card';
        card.innerHTML = `<img src="${imagePath(letter)}" alt="Letra ${letter}"><span>Letra ${letter}</span>`;
        const img = card.querySelector('img');
        img.addEventListener('error', () => {
          img.outerHTML = `<div style="width:100%;aspect-ratio:1/1;display:grid;place-items:center;font-size:4rem;font-weight:900;color:#A9C6D8;background:#F0F5F7;border-radius:14px;">${letter}</div>`;
        });
        card.addEventListener('click', () => startLetter(i));
        grid.appendChild(card);
      });

      /* ---------- Paleta 12 colores ---------- */
      function markSelected(){
        paletteButtons.forEach(item => {
          const sel = item.color.hex === color;
          item.btn.classList.toggle('selected', sel);
          item.btn.setAttribute('aria-pressed', sel ? 'true' : 'false');
        });
      }

      function rebuildPalette(){
        paletteEl.innerHTML = '';
        paletteButtons = [];
        COLORS.forEach((c, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'crayon-btn';
          btn.dataset.hex = c.hex;
          btn.title = c.name;
          btn.setAttribute('aria-label', c.name);
          btn.innerHTML = crayonSVG(c, i);
          btn.addEventListener('click', () => selectColor(c));
          paletteEl.appendChild(btn);
          paletteButtons.push({ btn, color: c });
        });
        markSelected();
      }

      function selectColor(c){
        color = c.hex;
        colorName = c.name;
        tool = 'pencil';
        btnPencil.classList.add('active');
        btnEraser.classList.remove('active');
        markSelected();
        if(ctx.audio.init) ctx.audio.init();
        if(ctx.audio.vibrate) ctx.audio.vibrate(10);
        if(ctx.audio.say) ctx.audio.say(c.name);
        resetIdle();
      }

      function showScreen(name){
        gridScreen.classList.toggle('active', name === 'grid');
        editorScreen.classList.toggle('active', name === 'editor');
      }

      function setNextEnabled(v){
        if(!btnNext) return;
        btnNext.classList.toggle('show', v);
      }

      function setInstruction(txt){
        if(instructionEl) instructionEl.textContent = txt;
      }

      /* ---------- Canvas ---------- */
      function resizeCanvases(){
        const cssW = sheetFrame.clientWidth;
        const cssH = sheetFrame.clientHeight;
        if(cssW < 10 || cssH < 10) return false;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(cssW * dpr));
        const h = Math.max(1, Math.floor(cssH * dpr));
        if(dctx && drawCanvas.width === w && drawCanvas.height === h) return true;

        let saved = null;
        if(dctx && drawCanvas.width > 0){
          saved = document.createElement('canvas');
          saved.width = drawCanvas.width;
          saved.height = drawCanvas.height;
          saved.getContext('2d').drawImage(drawCanvas, 0, 0);
        }

        drawCanvas.width = w; drawCanvas.height = h;
        lineCanvas.width = w; lineCanvas.height = h;
        dctx = drawCanvas.getContext('2d');
        lctx = lineCanvas.getContext('2d');
        dctx.clearRect(0, 0, w, h);

        if(saved){
          try{ dctx.drawImage(saved, 0, 0, saved.width, saved.height, 0, 0, w, h); }catch(e){}
        }
        if(lineSource) drawLineSource();
        return true;
      }

      function drawLineSource(){
        if(!lineSource || !lctx) return;
        const w = lineCanvas.width, h = lineCanvas.height;
        lctx.clearRect(0, 0, w, h);
        lctx.fillStyle = '#ffffff';
        lctx.fillRect(0, 0, w, h);
        const sw = lineSource.width, sh = lineSource.height;
        const scale = Math.min(w / sw, h / sh);
        const dw = sw * scale;
        const dh = sh * scale;
        const dx = (w - dw) / 2;
        const dy = (h - dh) / 2;
        lctx.drawImage(lineSource, dx, dy, dw, dh);
      }

      function drawSegment(x, y, from){
        if(!dctx) return;
        const W = drawCanvas.width, H = drawCanvas.height;
        const scaleFactor = Math.max(0.8, W / 800);
        const baseBrush = (ctx.settings.data.brushSize || 28) * scaleFactor;
        const brush = tool === 'eraser' ? baseBrush * 1.8 : baseBrush;

        dctx.save();
        dctx.beginPath();
        dctx.rect(0, 0, W, H);
        dctx.clip();
        dctx.lineCap = 'round';
        dctx.lineJoin = 'round';
        dctx.lineWidth = brush;

        if(tool === 'eraser'){
          dctx.globalCompositeOperation = 'destination-out';
          dctx.strokeStyle = 'rgba(0,0,0,1)';
          dctx.fillStyle = 'rgba(0,0,0,1)';
        }else{
          dctx.globalCompositeOperation = 'source-over';
          dctx.strokeStyle = color;
          dctx.fillStyle = color;
        }

        if(from){
          dctx.beginPath();
          dctx.moveTo(from.x, from.y);
          dctx.lineTo(x, y);
          dctx.stroke();
        }else{
          dctx.beginPath();
          dctx.arc(x, y, brush / 2, 0, Math.PI * 2);
          dctx.fill();
        }
        dctx.restore();
      }

      function computeCoverage(){
        if(!dctx || !lctx) return 0;
        const w = drawCanvas.width, h = drawCanvas.height;
        if(w < 10 || h < 10) return 0;
        let drawData, lineData;
        try{
          drawData = dctx.getImageData(0, 0, w, h).data;
          lineData = lctx.getImageData(0, 0, w, h).data;
        }catch(e){ return 0; }
        let total = 0, painted = 0;
        const step = 2;
        for(let y = 0; y < h; y += step){
          for(let x = 0; x < w; x += step){
            const i = (y * w + x) * 4;
            const lr = lineData[i], lg = lineData[i+1], lb = lineData[i+2];
            if(!(lr < 200 && lg < 200 && lb < 200)) continue;
            total++;
            if(drawData[i+3] > 20) painted++;
          }
        }
        if(total === 0) return 0;
        return Math.min(1, painted / total);
      }

      function scheduleCoverageCheck(){
        if(coverageTimer) clearTimeout(coverageTimer);
        coverageTimer = setTimeout(() => {
          coverageTimer = null;
          if(destroyed) return;
          const cov = computeCoverage();
          if(cov >= THRESHOLD && !celebrated && hasDrawn){
            triggerCelebration();
          }
        }, 400);
      }

      function triggerCelebration(){
        if(celebrated) return;
        celebrated = true;
        ctx.settings.addProgress('freeTrace', LETTERS[currentIdx]);
        setNextEnabled(true);

        const s = ctx.settings.data;
        const secs = Math.max(1, Number(s.celebrationSeconds) || 3);
        const name = (s.childName || '').trim();
        const letter = LETTERS[currentIdx];

        if(ctx.audio.protect) ctx.audio.protect(Math.max(3000, secs * 1000));
        if(!s.calmaTea && ctx.audio.playSfxTone){
          ctx.audio.playSfxTone(523.25, 0.3, 0.06);
          setTimeout(() => ctx.audio.playSfxTone(659.25, 0.3, 0.06), 180);
          setTimeout(() => ctx.audio.playSfxTone(783.99, 0.4, 0.06), 360);
        }
        if(ctx.audio.vibrate) ctx.audio.vibrate(60);

        const phrase = name
          ? ('Muy bien, ' + name + '. Terminaste la ' + letter)
          : ('Muy bien. Terminaste la ' + letter);
        if(ctx.audio.playVoiceByKey){
          ctx.audio.playVoiceByKey('phrase:done').then(p => { if(!p && ctx.audio.say) ctx.audio.say(phrase); });
        }else if(ctx.audio.say){
          ctx.audio.say(phrase);
        }

        setInstruction('¡Muy bien! Toca ▶ para seguir');
      }

      async function startLetter(index){
        if(index < 0 || index >= LETTERS.length) return;
        const letter = LETTERS[index];
        let srcCanvas;
        try{
          const img = await loadImage(imagePath(letter) + '?v=' + Date.now());
          srcCanvas = document.createElement('canvas');
          srcCanvas.width = 1000; srcCanvas.height = 1000;
          const cx = srcCanvas.getContext('2d');
          cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, 1000, 1000);
          const scale = Math.min(1000 / img.width, 1000 / img.height);
          const dw = img.width * scale, dh = img.height * scale;
          cx.drawImage(img, (1000 - dw) / 2, (1000 - dh) / 2, dw, dh);
        }catch(e){
          ctx.ui.showMessage('Trazo libre',
            'Aún no hay imagen para la letra ' + letter + '. Sube templates/letra-' + letter + '.png');
          return;
        }

        currentIdx = index;
        savePos(index);
        lineSource = srcCanvas;
        hasDrawn = false;
        celebrated = false;
        tool = 'pencil';
        btnPencil.classList.add('active');
        btnEraser.classList.remove('active');
        setNextEnabled(false);
        setInstruction('Repasa la letra ' + letter + ' con tu dedo');

        showScreen('editor');
        resizeCanvases();
        requestAnimationFrame(() => resizeCanvases());
        setTimeout(() => resizeCanvases(), 100);
        if(dctx) dctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        drawLineSource();

        if(ctx.audio.protect) ctx.audio.protect(1500);
        if(ctx.audio.say) ctx.audio.say('Esta es la ' + letter + '. Repásala con tu dedo');
      }

      function goGrid(){
        showScreen('grid');
        setNextEnabled(false);
        if(ctx.audio.stopAllAudio) ctx.audio.stopAllAudio();
      }

      function resetIdle(){}

      pointerController = CF.createPointerController({
        canvas: drawCanvas,
        onDown(pos){
          if(ctx.audio.init) ctx.audio.init();
          if(!dctx){ if(!resizeCanvases()) return; }
          hasDrawn = true;
          lastPoint = pos;
          drawSegment(pos.x, pos.y, null);
        },
        onMove(pos){
          drawSegment(pos.x, pos.y, lastPoint);
          lastPoint = pos;
        },
        onUp(){
          lastPoint = null;
          scheduleCoverageCheck();
        },
        onCancel(){ lastPoint = null; }
      });

      /* ---------- Botones ---------- */
      btnPencil.addEventListener('click', () => {
        tool = 'pencil';
        btnPencil.classList.add('active');
        btnEraser.classList.remove('active');
        if(ctx.audio.init) ctx.audio.init();
        if(ctx.audio.playSfxTone && !ctx.settings.data.calmaTea) ctx.audio.playSfxTone(520, 0.12, 0.05);
        if(ctx.audio.say) ctx.audio.say('lápiz');
      });

      btnEraser.addEventListener('click', () => {
        tool = 'eraser';
        btnEraser.classList.add('active');
        btnPencil.classList.remove('active');
        if(ctx.audio.init) ctx.audio.init();
        if(ctx.audio.playSfxTone && !ctx.settings.data.calmaTea) ctx.audio.playSfxTone(320, 0.12, 0.05);
        if(ctx.audio.say) ctx.audio.say('borrador');
      });

      btnAgain.addEventListener('click', () => {
        if(!dctx) return;
        dctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        hasDrawn = false;
        celebrated = false;
        setNextEnabled(false);
        const letter = currentIdx >= 0 ? LETTERS[currentIdx] : '';
        setInstruction('Repasa la letra ' + letter + ' con tu dedo');
        if(ctx.ui && ctx.ui.showToast) ctx.ui.showToast('Trazo borrado');
      });

      btnHome.addEventListener('click', () => goGrid());
      gridHome.addEventListener('click', () => CF.app.closeActivity());

      btnPrev.addEventListener('click', () => {
        let p = currentIdx - 1;
        if(p < 0) p = LETTERS.length - 1;
        startLetter(p);
      });

      btnNext.addEventListener('click', () => {
        if(!celebrated) return;
        let n = currentIdx + 1;
        if(n >= LETTERS.length) n = 0;
        startLetter(n);
      });

      resizeObs = new ResizeObserver(() => {
        if(editorScreen.classList.contains('active')) resizeCanvases();
      });
      resizeObs.observe(sheetFrame);

      rebuildPalette();
      showScreen('grid');

      return {
        destroy(){
          destroyed = true;
          if(coverageTimer) clearTimeout(coverageTimer);
          if(pointerController) pointerController.destroy();
          if(resizeObs) resizeObs.disconnect();
          if(ctx.audio.stopAllAudio) ctx.audio.stopAllAudio();
        },
        applySettings(){
          rebuildPalette();
        }
      };
    }
  });
})();