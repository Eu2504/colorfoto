(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const LETTERS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
  const COLORS = ['#E53935','#1976D2','#43A047','#FB8C00'];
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

  function getSavedPos(){
    if(!CF.settings.data.calmaTea) return 0;
    const v = parseInt(localStorage.getItem(POS_KEY) || '0', 10);
    return isNaN(v) ? 0 : Math.max(0, Math.min(LETTERS.length - 1, v));
  }
  function savePos(i){
    if(!CF.settings.data.calmaTea) return;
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
          <div id="ft-canvasArea">
            <div id="ft-sheetFrame">
              <canvas id="ft-drawCanvas"></canvas>
              <canvas id="ft-lineCanvas"></canvas>
            </div>
          </div>
          <aside class="sidebar">
            <div class="tools-row" style="grid-template-columns:1fr 1fr 1fr;">
              <button class="tool-btn active" id="ftBtnPencil">✏️ Lápiz</button>
              <button class="tool-btn" id="ftBtnHome">🏠 Inicio</button>
              <button class="tool-btn" id="ftBtnAgain">🔄 Otra vez</button>
            </div>
            <div class="palette-wrap">
              <div class="palette" id="ftPalette"></div>
            </div>
          </aside>
          <div class="tea-instruction" id="ftInstruction">Repasa la letra con tu dedo</div>
          <button class="next-arrow" id="ftBtnNext" title="Siguiente letra" aria-label="Siguiente">
            <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 6 15 12 9 18"/>
            </svg>
          </button>
        </div>
      `;

      const gridScreen   = root.querySelector('#ft-gridScreen');
      const editorScreen = root.querySelector('#ft-editorScreen');
      const grid         = root.querySelector('#ftGrid');
      const gridHome     = root.querySelector('#ftGridHome');
      const btnHome      = root.querySelector('#ftBtnHome');
      const btnPencil    = root.querySelector('#ftBtnPencil');
      const btnAgain     = root.querySelector('#ftBtnAgain');
      const btnNext      = root.querySelector('#ftBtnNext');
      const paletteEl    = root.querySelector('#ftPalette');
      const drawCanvas   = root.querySelector('#ft-drawCanvas');
      const lineCanvas   = root.querySelector('#ft-lineCanvas');
      const sheetFrame   = root.querySelector('#ft-sheetFrame');
      const instruction  = root.querySelector('#ftInstruction');

      let dctx = null, lctx = null;
      let lineSource = null;
      let pointerController = null;
      let resizeObs = null;
      let coverageTimer = null;
      let destroyed = false;
      let currentIdx = -1;
      let lastPoint = null;
      let color = COLORS[0];
      let hasDrawn = false;
      let celebrated = false;
      let progressBar = null;
      let progressText = null;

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

      /* ---------- Paleta ---------- */
      function markSelected(){
        paletteEl.querySelectorAll('.crayon-btn').forEach(b => {
          b.classList.toggle('selected', b.dataset.hex === color);
        });
      }
      COLORS.forEach(c => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'crayon-btn';
        b.dataset.hex = c;
        b.innerHTML = `<div style="width:100%;height:100%;border-radius:12px;background:${c};box-shadow:inset 0 -4px 0 rgba(0,0,0,.22);border:2px solid rgba(0,0,0,.18);"></div>`;
        b.addEventListener('click', () => {
          color = c;
          markSelected();
          if(!ctx.settings.data.calmaTea) ctx.audio.playSfxTone(440, 0.15, 0.05);
          ctx.audio.vibrate(15);
        });
        paletteEl.appendChild(b);
      });
      markSelected();

      function showScreen(name){
        gridScreen.classList.toggle('active', name === 'grid');
        editorScreen.classList.toggle('active', name === 'editor');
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

      /* Dibuja respetando proporción (NO estira) */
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
        const brush = ctx.settings.data.calmaTea ? baseBrush * 1.5 : baseBrush;

        dctx.save();
        dctx.beginPath();
        dctx.rect(0, 0, W, H);
        dctx.clip();
        dctx.lineCap = 'round';
        dctx.lineJoin = 'round';
        dctx.lineWidth = brush;
        dctx.globalCompositeOperation = 'source-over';
        dctx.strokeStyle = color;
        dctx.fillStyle = color;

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

      /* Cobertura */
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

      function updateProgressUI(cov){
        if(!progressBar){
          progressBar = document.createElement('div');
          progressBar.className = 'tea-progress';
          progressBar.innerHTML = '<div></div>';
          progressText = document.createElement('div');
          progressText.className = 'tea-progress-text';
          const card = editorScreen.querySelector('#ft-canvasArea');
          if(card){
            card.parentNode.insertBefore(progressBar, card);
            card.parentNode.insertBefore(progressText, card);
          }
        }
        const pct = Math.round(cov * 100);
        progressBar.firstChild.style.width = Math.min(100, pct) + '%';
        progressText.textContent = 'Vas ' + pct + '%';
      }

      function scheduleCoverageCheck(){
        if(coverageTimer) clearTimeout(coverageTimer);
        coverageTimer = setTimeout(() => {
          coverageTimer = null;
          const cov = computeCoverage();
          updateProgressUI(cov);
          const thr = ctx.settings.data.teaTraceThreshold || 0.30;
          if(cov >= thr && !celebrated && hasDrawn) triggerCelebration();
        }, 400);
      }

      function triggerCelebration(){
        if(celebrated) return;
        celebrated = true;
        ctx.settings.addProgress('freeTrace', LETTERS[currentIdx]);
        btnNext.classList.add('show');
        const s = ctx.settings.data;
        const secs = Math.max(1, Number(s.celebrationSeconds) || 3);
        const name = (s.childName || '').trim();

        ctx.audio.protect(Math.max(3000, secs * 1000));
        if(!s.calmaTea){
          ctx.audio.playSfxTone(523.25, 0.3, 0.06);
          setTimeout(() => ctx.audio.playSfxTone(659.25, 0.3, 0.06), 180);
          setTimeout(() => ctx.audio.playSfxTone(783.99, 0.4, 0.06), 360);
        }
        ctx.audio.vibrate(60);

        const letter = LETTERS[currentIdx];
        const phrase = name ? ('Muy bien, ' + name + '. Terminaste la ' + letter)
                            : ('Muy bien. Terminaste la ' + letter);
        ctx.audio.playVoiceByKey('phrase:done').then(p => { if(!p) ctx.audio.say(phrase); });

        if(instruction) instruction.textContent = '¡Muy bien! Toca ▶ para seguir';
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
        btnNext.classList.remove('show');
        if(instruction) instruction.textContent = 'Repasa la letra ' + letter + ' con tu dedo';

        showScreen('editor');
        resizeCanvases();
        requestAnimationFrame(() => resizeCanvases());
        setTimeout(() => resizeCanvases(), 100);
        if(dctx) dctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        drawLineSource();
        updateProgressUI(0);

        ctx.audio.protect(1500);
        ctx.audio.say('Esta es la ' + letter + '. Repásala con tu dedo');
      }

      function goGrid(){
        showScreen('grid');
        btnNext.classList.remove('show');
      }

      pointerController = CF.createPointerController({
        canvas: drawCanvas,
        onDown(pos){
          ctx.audio.init();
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

      btnHome.addEventListener('click', () => goGrid());
      gridHome.addEventListener('click', () => CF.app.closeActivity());

      btnAgain.addEventListener('click', () => {
        if(currentIdx >= 0) startLetter(currentIdx);
      });

      btnNext.addEventListener('click', () => {
        let n = currentIdx + 1;
        if(n >= LETTERS.length) n = 0;
        startLetter(n);
      });

      resizeObs = new ResizeObserver(() => {
        if(editorScreen.classList.contains('active')) resizeCanvases();
      });
      resizeObs.observe(sheetFrame);

      // En modo TEA, abrir directamente la letra guardada (paso a paso)
      if(ctx.settings.data.calmaTea){
        const start = getSavedPos();
        setTimeout(() => startLetter(start), 200);
      }

      return {
        destroy(){
          destroyed = true;
          if(coverageTimer) clearTimeout(coverageTimer);
          if(pointerController) pointerController.destroy();
          if(resizeObs) resizeObs.disconnect();
          ctx.audio.stopAllAudio();
        },
        applySettings(){}
      };
    }
  });
})();