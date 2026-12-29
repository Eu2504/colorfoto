(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const COLORS = [
    { name:'Rojo',       hex:'#E53935' },
    { name:'Azul',       hex:'#1976D2' },
    { name:'Amarillo',   hex:'#FDD835' },
    { name:'Verde',      hex:'#43A047' },
    { name:'Anaranjado', hex:'#FB8C00' },
    { name:'Morado',     hex:'#8E24AA' },
    { name:'Rosado',     hex:'#EC407A' },
    { name:'Marrón',     hex:'#795548' },
    { name:'Negro',      hex:'#212121' },
    { name:'Blanco',     hex:'#FFFFFF' },
    { name:'Celeste',    hex:'#29B6F6' },
    { name:'Color piel', hex:'#F5CBA7' }
  ];
  const DEFAULT_COLOR_INDEX = 0;

  let currentInstance = null;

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
  function luminance(hex){
    const {r,g,b} = hexToRgb(hex);
    return (0.299*r + 0.587*g + 0.114*b) / 255;
  }
  function labelStyleFor(c){
    const lum = luminance(c.hex);
    if(c.name === 'Negro') return { color:'#F7F7F7', stroke:'#111111' };
    return { color:c.hex, stroke: lum > 0.72 ? '#2D3436' : '#161616' };
  }

  function crayonSVG(c, idx, flat){
    const base = c.hex;
    const dark1 = shade(base, -22);
    const dark2 = shade(base, -36);
    const light1 = shade(base, 20);
    const light2 = shade(base, 34);
    const isWhite = c.name === 'Blanco';
    const strokeCol = isWhite ? 'rgba(0,0,0,.32)' : 'rgba(0,0,0,.14)';
    const id = 'c' + idx;

    if(flat){
      return `
        <svg viewBox="0 0 240 56" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="42" y="10" width="186" height="36" rx="4" fill="${base}" stroke="${strokeCol}" stroke-width="${isWhite?2:1}"/>
          <polygon points="42,10 8,28 42,46" fill="${base}" stroke="${strokeCol}" stroke-width="${isWhite?2:1}" stroke-linejoin="round"/>
          <rect x="64" y="10" width="7" height="36" fill="#222"/>
          <rect x="75" y="10" width="7" height="36" fill="#222"/>
          <rect x="200" y="10" width="7" height="36" fill="#222"/>
          <rect x="211" y="10" width="7" height="36" fill="#222"/>
        </svg>`;
    }

    return `
      <svg viewBox="0 0 240 56" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="body-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${dark2}"/><stop offset="14%" stop-color="${dark1}"/>
            <stop offset="34%" stop-color="${base}"/><stop offset="50%" stop-color="${light2}"/>
            <stop offset="64%" stop-color="${base}"/><stop offset="86%" stop-color="${dark1}"/>
            <stop offset="100%" stop-color="${dark2}"/>
          </linearGradient>
          <linearGradient id="cone-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${dark2}"/><stop offset="22%" stop-color="${dark1}"/>
            <stop offset="46%" stop-color="${light1}"/><stop offset="62%" stop-color="${base}"/>
            <stop offset="86%" stop-color="${dark1}"/><stop offset="100%" stop-color="${dark2}"/>
          </linearGradient>
          <linearGradient id="band-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#050505"/><stop offset="38%" stop-color="#3d3d3d"/>
            <stop offset="56%" stop-color="#1b1b1b"/><stop offset="100%" stop-color="#000000"/>
          </linearGradient>
          <linearGradient id="shine-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="rgba(255,255,255,.72)"/>
            <stop offset="100%" stop-color="rgba(255,255,255,.08)"/>
          </linearGradient>
        </defs>
        <ellipse cx="120" cy="52" rx="104" ry="2.5" fill="rgba(0,0,0,.14)"/>
        <rect x="42" y="10" width="186" height="36" rx="3" fill="url(#body-${id})" stroke="${strokeCol}" stroke-width="${isWhite?1.6:1}"/>
        <rect x="64" y="10" width="7" height="36" fill="url(#band-${id})"/>
        <rect x="75" y="10" width="7" height="36" fill="url(#band-${id})"/>
        <rect x="200" y="10" width="7" height="36" fill="url(#band-${id})"/>
        <rect x="211" y="10" width="7" height="36" fill="url(#band-${id})"/>
        <path d="M42 10 C37 10 34 12 31 15 L8 28 L31 41 C34 44 37 46 42 46 Z"
              fill="url(#cone-${id})" stroke="${strokeCol}" stroke-width="${isWhite?1.6:1}" stroke-linejoin="round"/>
        <rect x="48" y="13" width="176" height="6.5" rx="3.2" fill="url(#shine-${id})" opacity="${isWhite?'.95':'.78'}"/>
        <path d="M40 14 L14 28" stroke="rgba(255,255,255,${isWhite?'.9':'.45'})" stroke-width="2.8" stroke-linecap="round" opacity=".85"/>
        <ellipse cx="10" cy="28" rx="2" ry="3.5" fill="rgba(255,255,255,${isWhite?'.95':'.35'})"/>
        <rect x="44" y="42.5" width="182" height="2" rx="1" fill="rgba(0,0,0,.18)"/>
      </svg>`;
  }

  function newTemplateCanvas(){
    const c = document.createElement('canvas');
    c.width = 1000; c.height = 1000;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,0,1000,1000);
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return { c, ctx };
  }
  function roundRectPath(ctx,x,y,w,h,r){
    const rr = Math.min(r,w/2,h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr,y);
    ctx.arcTo(x+w,y,x+w,y+h,rr);
    ctx.arcTo(x+w,y+h,x,y+h,rr);
    ctx.arcTo(x,y+h,x,y,rr);
    ctx.arcTo(x,y,x+w,y,rr);
    ctx.closePath();
  }
  function starPath(ctx,cx,cy,outer,inner,points){
    ctx.beginPath();
    for(let i=0;i<points*2;i++){
      const r = i%2===0 ? outer : inner;
      const a = -Math.PI/2 + i*Math.PI/points;
      const x = cx + Math.cos(a)*r, y = cy + Math.sin(a)*r;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.closePath();
  }

  function drawFlower(){
    const {c,ctx} = newTemplateCanvas();
    const cx=500, cy=370, radius=210;
    const angles=[-90,-18,54,126,198];
    angles.forEach(deg=>{
      const a=deg*Math.PI/180;
      const px=cx+Math.cos(a)*radius, py=cy+Math.sin(a)*radius;
      ctx.save();
      ctx.translate(px,py);
      ctx.rotate(a+Math.PI/2);
      ctx.beginPath();
      ctx.ellipse(0,0,72,108,0,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(cx,cy,90,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx,cy,45,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx,cy+90); ctx.lineTo(cx,920); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(490,720);
    ctx.quadraticCurveTo(260,660,240,790);
    ctx.quadraticCurveTo(360,850,490,780);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(510,820);
    ctx.quadraticCurveTo(740,760,760,890);
    ctx.quadraticCurveTo(640,950,510,880);
    ctx.closePath(); ctx.stroke();
    return c;
  }

  function drawSnowman(){
    const {c,ctx} = newTemplateCanvas();
    ctx.beginPath(); ctx.arc(500,220,90,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(500,450,130,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(500,750,160,0,Math.PI*2); ctx.stroke();
    roundRectPath(ctx,410,20,180,80,12); ctx.stroke();
    roundRectPath(ctx,350,100,300,30,15); ctx.stroke();
    ctx.lineWidth=12;
    ctx.beginPath(); ctx.arc(465,195,12,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(535,195,12,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(500,215); ctx.lineTo(500,245); ctx.lineTo(455,230); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(500,420,14,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(500,470,14,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(500,520,14,0,Math.PI*2); ctx.stroke();
    ctx.lineWidth=14;
    ctx.beginPath(); ctx.moveTo(370,450); ctx.lineTo(230,400); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(630,450); ctx.lineTo(770,400); ctx.stroke();
    return c;
  }

  function drawWitch(){
    const {c,ctx} = newTemplateCanvas();
    ctx.beginPath();
    ctx.moveTo(380,310); ctx.lineTo(500,100); ctx.lineTo(620,310);
    ctx.closePath(); ctx.stroke();
    roundRectPath(ctx,290,310,420,42,21); ctx.stroke();
    starPath(ctx,500,210,32,14,5); ctx.stroke();
    ctx.beginPath(); ctx.arc(500,460,95,0,Math.PI*2); ctx.stroke();
    ctx.lineWidth=12;
    ctx.beginPath(); ctx.arc(465,445,10,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(535,445,10,0,Math.PI*2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(470,495);
    ctx.quadraticCurveTo(500,525,530,495);
    ctx.stroke();
    ctx.lineWidth=16;
    ctx.beginPath();
    ctx.moveTo(410,570); ctx.lineTo(500,900); ctx.lineTo(590,570);
    ctx.closePath(); ctx.stroke();
    ctx.lineWidth=14;
    ctx.beginPath(); ctx.ellipse(440,930,45,22,0,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(560,930,45,22,0,0,Math.PI*2); ctx.stroke();
    return c;
  }

  function drawHouse(){
    const {c,ctx} = newTemplateCanvas();
    ctx.beginPath(); ctx.rect(250,420,500,420); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(200,420); ctx.lineTo(500,180); ctx.lineTo(800,420);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.rect(450,640,120,200); ctx.stroke();
    ctx.beginPath(); ctx.rect(310,500,100,100); ctx.stroke();
    ctx.beginPath(); ctx.rect(590,500,100,100); ctx.stroke();
    ctx.beginPath(); ctx.arc(850,150,60,0,Math.PI*2); ctx.stroke();
    ctx.lineWidth=12;
    const rays=[0,45,90,135,180,225,270,315];
    rays.forEach(deg=>{
      const a=deg*Math.PI/180;
      ctx.beginPath();
      ctx.moveTo(850+Math.cos(a)*78,150+Math.sin(a)*78);
      ctx.lineTo(850+Math.cos(a)*105,150+Math.sin(a)*105);
      ctx.stroke();
    });
    return c;
  }

  function makeThumbFromCanvas(canvas, size){
    const out = document.createElement('canvas');
    out.width = size; out.height = size;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,size,size);
    const scale = Math.min(size/canvas.width, size/canvas.height);
    const dw = canvas.width*scale, dh = canvas.height*scale;
    const dx = (size-dw)/2, dy = (size-dh)/2;
    ctx.drawImage(canvas, dx,dy,dw,dh);
    return out.toDataURL('image/jpeg', 0.86);
  }

  const TEMPLATES = [
    { id:'flor',    name:'Flor',            imageUrl:'templates/flor.png',    draw: drawFlower  },
    { id:'snowman', name:'Muñeco de nieve', imageUrl:'templates/snowman.png', draw: drawSnowman },
    { id:'witch',   name:'Bruja',           imageUrl:'templates/witch.png',   draw: drawWitch   },
    { id:'house',   name:'Casa',            imageUrl:'templates/house.png',   draw: drawHouse   }
  ];
  TEMPLATES.forEach(t => {
    try{
      t.canvas = t.draw();
      t.thumb = makeThumbFromCanvas(t.canvas, 240);
    }catch(e){ /* noop */ }
  });

  async function loadCustomTemplates(){
    for(const t of TEMPLATES){
      if(!t.imageUrl) continue;
      try{
        const img = await new Promise((resolve, reject) => {
          const i = new Image();
          i.onload  = () => resolve(i);
          i.onerror = () => reject(new Error('missing'));
          i.src = t.imageUrl + '?v=' + Date.now();
        });
        const c = document.createElement('canvas');
        c.width = 1000; c.height = 1000;
        const cx = c.getContext('2d');
        cx.fillStyle = '#ffffff';
        cx.fillRect(0,0,1000,1000);
        const scale = Math.min(1000/img.width, 1000/img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        cx.drawImage(img, (1000-dw)/2, (1000-dh)/2, dw, dh);
        t.canvas = c;
        t.thumb = makeThumbFromCanvas(c, 240);
      }catch(e){ /* fallback */ }
    }
  }

  function processImage(img){
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.floor(img.width*scale), h = Math.floor(img.height*scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,w,h);
    ctx.drawImage(img,0,0,w,h);
    const imgData = ctx.getImageData(0,0,w,h);
    const data = imgData.data;
    const gray = new Float32Array(w*h);
    for(let i=0;i<data.length;i+=4){
      gray[i/4] = 0.299*data[i] + 0.587*data[i+1] + 0.114*data[i+2];
    }
    const edges = new Uint8ClampedArray(w*h);
    const T = 65;
    for(let y=1;y<h-1;y++){
      for(let x=1;x<w-1;x++){
        const i = y*w+x;
        const gx = -gray[i-w-1] -2*gray[i-1] -gray[i+w-1] +gray[i-w+1] +2*gray[i+1] +gray[i+w+1];
        const gy = -gray[i-w-1] -2*gray[i-w] -gray[i-w+1] +gray[i+w-1] +2*gray[i+w] +gray[i+w+1];
        const mag = Math.sqrt(gx*gx+gy*gy);
        edges[i] = mag > T ? 0 : 255;
      }
    }
    for(let x=0;x<w;x++){ edges[x]=255; edges[(h-1)*w+x]=255; }
    for(let y=0;y<h;y++){ edges[y*w]=255; edges[y*w+(w-1)]=255; }
    for(let i=0;i<data.length;i+=4){
      const v = edges[i/4];
      data[i]=v; data[i+1]=v; data[i+2]=v; data[i+3]=255;
    }
    ctx.putImageData(imgData,0,0);
    return c;
  }

  function handleFile(e){
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        try{
          const line = processImage(img);
          CF.coloring.startWithLineSource(line, 'Foto', 'foto-' + Date.now());
        }catch(err){
          CF.ui.showMessage('Imagen', 'No se pudo procesar la imagen.');
        }
      };
      img.onerror = () => CF.ui.showMessage('Imagen', 'No se pudo cargar la imagen.');
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  const camInput = document.getElementById('fileInputCamera');
  const galInput = document.getElementById('fileInputGallery');
  if(camInput) camInput.addEventListener('change', handleFile);
  if(galInput) galInput.addEventListener('change', handleFile);

  /* ============================================================
     REGISTRO DE LA ACTIVIDAD
     ============================================================ */
  CF.registerActivity({
    id:'coloring',
    title:'Coloreando',
    emoji:'🎨',
    level:1,
    enabledByDefault:true,
    order:1,

    mount(root, ctx){
      /* ---------- HTML completo (incluye botones TEA) ---------- */
      root.innerHTML = `
        <div class="cf-screen" id="col-templateScreen">
          <button class="home-float" id="colTemplateHome" title="Inicio">🏠</button>
          <h1>ColorFoto <span>Calma</span></h1>
          <p class="subtitle">Toca un dibujo para empezar a colorear.</p>
          <div class="template-grid" id="colTemplateGrid"></div>
          <div id="colSavedSection">
            <h2 class="section-title">Mis dibujos</h2>
            <div class="template-grid" id="colSavedGrid"></div>
          </div>
        </div>

        <div class="cf-screen" id="col-editorScreen">
          <div id="colCanvasArea">
            <div id="colSheetFrame">
              <canvas id="colDrawCanvas"></canvas>
              <canvas id="colLineCanvas"></canvas>
              <div id="colWhiteBadge">Blanco</div>
            </div>
          </div>
          <aside class="sidebar">
            <div class="tools-row">
              <button class="tool-btn active" id="colBtnPencil">✏️ Lápiz</button>
              <button class="tool-btn" id="colBtnEraser">🧽 Borrar</button>
              <button class="tool-btn" id="colBtnHome">🏠 Inicio</button>
            </div>
            <div class="palette-wrap">
              <div class="palette" id="colPalette"></div>
            </div>
          </aside>
          <div class="tea-instruction" id="colInstruction">Pinta con el color que quieras</div>
          <button id="colBtnDone" title="Ya terminé">✓ Ya terminé</button>
          <button class="next-arrow" id="colBtnNext" title="Siguiente dibujo" aria-label="Siguiente">
            <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 6 15 12 9 18"/>
            </svg>
          </button>
        </div>

        <div id="colCelebrationModal" class="modal">
          <div class="modal-content">
            <div class="celebration-star">⭐</div>
            <h2>¡Lo lograste!</h2>
            <p>Tu dibujo quedó guardado en Mis dibujos.</p>
            <div class="modal-actions" style="justify-content:center">
              <button class="modal-btn green" id="colBtnContinue">Seguir coloreando</button>
              <button class="modal-btn neutral" id="colBtnNew">Nuevo dibujo</button>
            </div>
          </div>
        </div>
      `;

      /* ---------- Referencias (null-safe) ---------- */
      const templateScreen     = root.querySelector('#col-templateScreen');
      const editorScreen       = root.querySelector('#col-editorScreen');
      const templateGrid       = root.querySelector('#colTemplateGrid');
      const savedGrid          = root.querySelector('#colSavedGrid');
      const savedSection       = root.querySelector('#colSavedSection');
      const btnTemplateHome    = root.querySelector('#colTemplateHome');
      const btnHome            = root.querySelector('#colBtnHome');
      const drawCanvas         = root.querySelector('#colDrawCanvas');
      const lineCanvas         = root.querySelector('#colLineCanvas');
      const sheetFrame         = root.querySelector('#colSheetFrame');
      const whiteBadge         = root.querySelector('#colWhiteBadge');
      const sidebar            = root.querySelector('.sidebar');
      const paletteEl          = root.querySelector('#colPalette');
      const btnPencil          = root.querySelector('#colBtnPencil');
      const btnEraser          = root.querySelector('#colBtnEraser');
      const celebrationModal   = root.querySelector('#colCelebrationModal');
      const btnContinue        = root.querySelector('#colBtnContinue');
      const btnNew             = root.querySelector('#colBtnNew');
      const btnNext            = root.querySelector('#colBtnNext');
      const btnDone            = root.querySelector('#colBtnDone');
      const colInstruction     = root.querySelector('#colInstruction');

      let dctx = null;
      let lctx = null;
      let lastPoint = null;
      let idleTimer = null;
      let coverageTimer = null;
      let autoSaveTimer = null;
      let pencilSoundTimer = null;
      let pointerController = null;
      let destroyed = false;

      const state = {
        color: COLORS[DEFAULT_COLOR_INDEX].hex,
        colorName: COLORS[DEFAULT_COLOR_INDEX].name,
        tool: 'pencil',
        lineSource: null,
        lineStretch: true,
        templateId: null,
        templateName: 'Dibujo',
        hasDrawn: false,
        dirty: false,
        celebrated: false,
        coverage: 0,
        inkBBox: null,
        usedColors: new Set(),
        currentSaved: false,
        sourceAlbumId: null
      };

      /* ---------- Helpers de UI ---------- */
      function showLocalScreen(name){
        templateScreen.classList.toggle('active', name === 'template');
        editorScreen.classList.toggle('active', name === 'editor');
      }

      function setDoneVisible(v){
        if(!btnDone) return;
        btnDone.style.display = v ? '' : 'none';
      }
      function setNextVisible(v){
        if(!btnNext) return;
        btnNext.classList.toggle('show', v);
      }

      /* ---------- Canvas ---------- */
      function resizeCanvases(force){
        const cssW = sheetFrame.clientWidth;
        const cssH = sheetFrame.clientHeight;
        if(cssW < 10 || cssH < 10) return false;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(cssW * dpr));
        const h = Math.max(1, Math.floor(cssH * dpr));
        if(!force && dctx && drawCanvas.width === w && drawCanvas.height === h) return true;

        let savedDraw = null;
        if(dctx && drawCanvas.width > 0 && drawCanvas.height > 0){
          try{
            savedDraw = document.createElement('canvas');
            savedDraw.width = drawCanvas.width;
            savedDraw.height = drawCanvas.height;
            savedDraw.getContext('2d').drawImage(drawCanvas, 0, 0);
          }catch(e){ savedDraw = null; }
        }

        drawCanvas.width = w; drawCanvas.height = h;
        lineCanvas.width = w; lineCanvas.height = h;
        dctx = drawCanvas.getContext('2d');
        lctx = lineCanvas.getContext('2d');
        dctx.clearRect(0,0,w,h);

        if(savedDraw){
          try{ dctx.drawImage(savedDraw,0,0,savedDraw.width,savedDraw.height,0,0,w,h); }catch(e){}
        }
        if(state.lineSource) drawLineSource();
        return true;
      }

      function drawLineSource(){
        if(!state.lineSource || !lctx) return;
        const w = lineCanvas.width, h = lineCanvas.height;
        lctx.clearRect(0,0,w,h);
        lctx.fillStyle = '#ffffff';
        lctx.fillRect(0,0,w,h);

        if(state.lineStretch){
          lctx.drawImage(state.lineSource,0,0,w,h);
        }else{
          const sw = state.lineSource.width, sh = state.lineSource.height;
          const scale = Math.min(w/sw, h/sh);
          const dw = sw*scale, dh = sh*scale;
          const dx = (w-dw)/2, dy = (h-dh)/2;
          lctx.drawImage(state.lineSource, dx,dy,dw,dh);
        }
        computeInkBBox();
      }

      function computeInkBBox(){
        if(!lctx || lineCanvas.width === 0){ state.inkBBox = null; return; }
        const w = lineCanvas.width, h = lineCanvas.height;
        let data;
        try{ data = lctx.getImageData(0,0,w,h).data; }catch(e){ state.inkBBox = {x:0,y:0,w,h}; return; }

        let minX=w, minY=h, maxX=0, maxY=0, found=false;
        for(let y=0;y<h;y+=2){
          for(let x=0;x<w;x+=2){
            const i = (y*w+x)*4;
            const r=data[i], g=data[i+1], b=data[i+2], a=data[i+3];
            if(a>100 && r<100 && g<100 && b<100){
              found = true;
              if(x<minX) minX=x;
              if(x>maxX) maxX=x;
              if(y<minY) minY=y;
              if(y>maxY) maxY=y;
            }
          }
        }
        if(!found){ state.inkBBox = {x:0,y:0,w,h}; return; }
        const pad = 12;
        minX = Math.max(0, minX-pad);
        minY = Math.max(0, minY-pad);
        maxX = Math.min(w-1, maxX+pad);
        maxY = Math.min(h-1, maxY+pad);
        state.inkBBox = { x:minX, y:minY, w:Math.max(1,maxX-minX), h:Math.max(1,maxY-minY) };
      }

      function drawSegment(x,y,from){
        if(!dctx) return;
        const W = drawCanvas.width, H = drawCanvas.height;
        const isEraser = state.tool === 'eraser';
        const scaleFactor = Math.max(0.7, W/800);
        const baseBrush = (ctx.settings.data.brushSize || 28) * scaleFactor;
        const brush = isEraser ? baseBrush*1.8 : baseBrush;

        dctx.save();
        dctx.beginPath();
        dctx.rect(0,0,W,H);
        dctx.clip();
        dctx.lineCap = 'round';
        dctx.lineJoin = 'round';
        dctx.lineWidth = brush;

        if(isEraser){
          dctx.globalCompositeOperation = 'destination-out';
          dctx.strokeStyle = 'rgba(0,0,0,1)';
          dctx.fillStyle = 'rgba(0,0,0,1)';
        }else{
          dctx.globalCompositeOperation = 'source-over';
          dctx.strokeStyle = state.color || '#E53935';
          dctx.fillStyle = dctx.strokeStyle;
        }

        if(from){
          dctx.beginPath();
          dctx.moveTo(from.x, from.y);
          dctx.lineTo(x,y);
          dctx.stroke();
        }else{
          dctx.beginPath();
          dctx.arc(x,y,brush/2,0,Math.PI*2);
          dctx.fill();
        }
        dctx.restore();
      }

      /* ---------- Sonido de pincel ---------- */
      function startPencilSound(){
        if(pencilSoundTimer) return;
        const tick = () => {
          if(!pointerController || !pointerController.isDrawing()){
            pencilSoundTimer = null;
            return;
          }
          if(typeof ctx.audio.playSfxTone === 'function'){
            ctx.audio.playSfxTone(180 + Math.random()*80, 0.08, 0.022);
          }
          pencilSoundTimer = setTimeout(tick, 180);
        };
        tick();
      }
      function stopPencilSound(){
        if(pencilSoundTimer){ clearTimeout(pencilSoundTimer); pencilSoundTimer = null; }
      }

      /* ---------- Cobertura ---------- */
      function computeCoverage(){
        if(!dctx || !state.inkBBox) return 0;
        const b = state.inkBBox;
        const x = Math.max(0, Math.floor(b.x));
        const y = Math.max(0, Math.floor(b.y));
        const w = Math.min(drawCanvas.width - x, Math.floor(b.w));
        const h = Math.min(drawCanvas.height - y, Math.floor(b.h));
        if(w <= 0 || h <= 0) return 0;
        let data;
        try{ data = dctx.getImageData(x,y,w,h).data; }catch(e){ return 0; }
        let painted = 0, total = 0;
        for(let yy=0; yy<h; yy+=2){
          for(let xx=0; xx<w; xx+=2){
            const i = (yy*w+xx)*4 + 3;
            total++;
            if(data[i] > 20) painted++;
          }
        }
        const ratio = painted / Math.max(1, total*0.50);
        return Math.min(1, ratio);
      }

      function updateCoverage(){
        state.coverage = computeCoverage();
        return state.coverage;
      }

      function threshold(){
        const s = ctx.settings.data;
        return s.calmaTea ? (s.teaThreshold || 0.55) : (s.threshold || 0.90);
      }

      function scheduleCoverageCheck(){
        if(coverageTimer) clearTimeout(coverageTimer);
        coverageTimer = setTimeout(() => {
          coverageTimer = null;
          updateCoverage();
          if(state.coverage >= threshold() && !state.celebrated && state.hasDrawn){
            triggerCelebration();
          }
        }, 450);
      }

      /* ---------- Composición / guardado ---------- */
      function compositeCanvas(maxW){
        const sw = drawCanvas.width, sh = drawCanvas.height;
        const scale = maxW ? Math.min(1, maxW/sw) : 1;
        const w = Math.max(1, Math.floor(sw*scale));
        const h = Math.max(1, Math.floor(sh*scale));
        const out = document.createElement('canvas');
        out.width = w; out.height = h;
        const octx = out.getContext('2d');
        octx.fillStyle = '#ffffff';
        octx.fillRect(0,0,w,h);
        octx.drawImage(drawCanvas,0,0,w,h);
        octx.globalCompositeOperation = 'multiply';
        octx.drawImage(lineCanvas,0,0,w,h);
        return out;
      }

      function makeThumb(){
        const c = compositeCanvas(240);
        return c.toDataURL('image/jpeg', 0.84);
      }

      async function saveCurrentDrawing(){
        if(!drawCanvas.width || !lineCanvas.width) return;
        const record = {
          id: 'current',
          templateId: state.templateId,
          title: state.templateName || 'Dibujo',
          drawDataURL: drawCanvas.toDataURL('image/png'),
          lineDataURL: lineCanvas.toDataURL('image/png'),
          thumbDataURL: makeThumb(),
          coverage: state.coverage || 0,
          createdAt: Date.now(),
          celebrated: state.celebrated,
          lineStretch: state.lineStretch,
          hasDrawing: state.hasDrawn
        };
        await ctx.storage.dbPut('drawings', 'current', record);
      }

      function scheduleCurrentSave(){
        if(ctx.settings.data.autosave === false) return;
        if(autoSaveTimer) clearTimeout(autoSaveTimer);
        autoSaveTimer = setTimeout(() => {
          autoSaveTimer = null;
          saveCurrentDrawing();
        }, 1000);
      }

      async function saveAlbumSnapshot(showMsg){
        if(!drawCanvas.width || !lineCanvas.width) return;
        updateCoverage();
        const record = {
          id: 'work-' + Date.now() + '-' + Math.floor(Math.random()*1000),
          templateId: state.templateId,
          title: state.templateName || 'Dibujo',
          drawDataURL: drawCanvas.toDataURL('image/png'),
          lineDataURL: lineCanvas.toDataURL('image/png'),
          thumbDataURL: makeThumb(),
          coverage: state.coverage || 0,
          createdAt: Date.now(),
          celebrated: state.celebrated,
          lineStretch: state.lineStretch,
          hasDrawing: true
        };
        await ctx.storage.dbPut('drawings', record.id, record);
        state.sourceAlbumId = record.id;
        state.dirty = false;
        state.currentSaved = true;
        if(showMsg) ctx.ui.showToast('Guardado en Mis dibujos');
      }

      async function preserveCurrentAsAlbum(){
        const existing = await ctx.storage.dbGet('drawings', 'current');
        if(existing && existing.hasDrawing){
          const id = 'work-' + Date.now() + '-' + Math.floor(Math.random()*1000);
          await ctx.storage.dbPut('drawings', id, Object.assign({}, existing, {
            id, createdAt: existing.createdAt || Date.now()
          }));
        }
      }

      async function prepareForNewDrawing(){
        if(state.hasDrawn && state.dirty){
          await saveAlbumSnapshot(false);
        }else if(state.hasDrawn && !state.sourceAlbumId){
          await preserveCurrentAsAlbum();
        }else if(!state.hasDrawn){
          await preserveCurrentAsAlbum();
        }
        await ctx.storage.dbDelete('drawings', 'current');
        state.hasDrawn = false;
        state.dirty = false;
        state.currentSaved = false;
        state.celebrated = false;
        state.coverage = 0;
        state.inkBBox = null;
        state.sourceAlbumId = null;
      }

      function loadImage(dataURL){
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('No se pudo cargar la imagen'));
          img.src = dataURL;
        });
      }

      /* ---------- Abrir dibujos ---------- */
      async function startNewFromLineSource(lineSource, name, templateId){
        await prepareForNewDrawing();
        state.lineSource = lineSource;
        state.lineStretch = true;
        state.templateId = templateId || ('custom-' + Date.now());
        state.templateName = name || 'Dibujo';
        state.hasDrawn = false;
        state.dirty = false;
        state.celebrated = false;
        state.coverage = 0;
        state.usedColors = new Set();

        setNextVisible(false);
        setDoneVisible(true);

        if(colInstruction) colInstruction.textContent = 'Pinta con el color que quieras';

        showLocalScreen('editor');
        resizeCanvases(true);
        requestAnimationFrame(() => resizeCanvases(true));
        setTimeout(() => resizeCanvases(true), 100);
        if(dctx) dctx.clearRect(0,0,drawCanvas.width,drawCanvas.height);
        drawLineSource();
        computeInkBBox();
        updateCoverage();
        resetIdle();
      }

      async function startTemplate(id){
        const t = TEMPLATES.find(x => x.id === id);
        if(!t) return;
        await startNewFromLineSource(t.canvas, t.name, t.id);
      }

      async function openRecord(record){
        if(!record) return;
        if(record.id !== 'current'){
          await prepareForNewDrawing();
        }
        try{
          const lineImg = await loadImage(record.lineDataURL);
          const lc = document.createElement('canvas');
          lc.width = lineImg.width;
          lc.height = lineImg.height;
          lc.getContext('2d').drawImage(lineImg, 0, 0);

          state.lineSource = lc;
          state.lineStretch = true;
          state.templateId = record.templateId;
          state.templateName = record.title || 'Dibujo';
          state.celebrated = !!record.celebrated;
          state.hasDrawn = record.hasDrawing !== undefined ? record.hasDrawing : true;
          state.dirty = false;
          state.currentSaved = true;
          state.coverage = record.coverage || 0;
          state.usedColors = new Set();
          state.sourceAlbumId = record.id !== 'current' ? record.id : null;

          setNextVisible(state.celebrated);
          setDoneVisible(!state.celebrated);

          if(colInstruction) colInstruction.textContent = 'Pinta con el color que quieras';

          showLocalScreen('editor');
          resizeCanvases(true);
          requestAnimationFrame(() => resizeCanvases(true));

          const drawImg = await loadImage(record.drawDataURL);
          if(dctx){
            dctx.clearRect(0,0,drawCanvas.width,drawCanvas.height);
            dctx.drawImage(drawImg,0,0,drawCanvas.width,drawCanvas.height);
          }
          computeInkBBox();
          updateCoverage();
          resetIdle();
          if(record.id !== 'current') await saveCurrentDrawing();
        }catch(e){
          ctx.ui.showMessage('No se pudo abrir', 'El dibujo guardado no se pudo cargar.');
        }
      }

      async function goTemplateScreen(){
        if(state.hasDrawn && state.dirty){
          updateCoverage();
          await saveAlbumSnapshot(false);
        }
        if(state.hasDrawn){
          await saveCurrentDrawing();
        }
        showLocalScreen('template');
        await refreshTemplateScreen();
        if(idleTimer) clearTimeout(idleTimer);
      }

      /* ---------- Grid de plantillas ---------- */
      function makeCard(thumb, label, className, onClick){
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'template-card ' + (className || '');
        card.innerHTML = `<img src="${thumb}" alt="${label}"><span>${label}</span>`;
        card.addEventListener('click', onClick);
        return card;
      }

      async function refreshTemplateScreen(){
        templateGrid.innerHTML = '';
        TEMPLATES.forEach(t => {
          if(t.thumb){
            templateGrid.appendChild(makeCard(t.thumb, t.name, '', () => startTemplate(t.id)));
          }
        });

        let all = [];
        try{ all = await ctx.storage.dbGetAll('drawings'); }catch(e){ all = []; }
        const current = all.find(r => r.id === 'current' && r.hasDrawing);
        const album = all.filter(r => r.id !== 'current')
          .sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0));

        savedGrid.innerHTML = '';
        if(current){
          savedGrid.appendChild(makeCard(current.thumbDataURL, 'Continuar', 'saved', () => openRecord(current)));
        }
        album.forEach(r => {
          savedGrid.appendChild(makeCard(r.thumbDataURL, r.title || 'Dibujo', 'saved', () => openRecord(r)));
        });
        if(!current && album.length === 0){
          const p = document.createElement('p');
          p.className = 'empty-saved';
          p.textContent = 'Todavía no hay dibujos guardados. Colorea uno y se guardará aquí.';
          savedGrid.appendChild(p);
        }
        if(savedSection) savedSection.style.display = 'block';
      }

      /* ---------- Paleta ---------- */
      function markSelected(hex){
        root.querySelectorAll('.crayon-btn').forEach(b => {
          b.classList.toggle('selected', b.dataset.hex === hex);
        });
      }

      function updateWhiteMode(){
        const isWhite = state.colorName === 'Blanco';
        if(sheetFrame) sheetFrame.classList.toggle('white-mode', isWhite);
      }

      function rebuildPalette(){
        const s = ctx.settings.data;
        let count;
        if(s.calmaTea) count = 4;
        else count = s.paletteCount === 6 ? 6 : 12;

        const allowed = COLORS.slice(0, count);
        if(!allowed.some(c => c.hex === state.color)){
          state.color = allowed[0].hex;
          state.colorName = allowed[0].name;
        }
        paletteEl.innerHTML = '';
        allowed.forEach((c, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'crayon-btn';
          btn.dataset.hex = c.hex;
          btn.dataset.name = c.name;
          btn.setAttribute('aria-label', c.name);
          const ls = labelStyleFor(c);
          btn.style.setProperty('--label-color', ls.color);
          btn.style.setProperty('--label-stroke', ls.stroke);
          btn.innerHTML = `${crayonSVG(c, i, s.flatCrayons)}<span class="crayon-label">${c.name}</span>`;
          btn.addEventListener('click', () => selectColor(c));
          paletteEl.appendChild(btn);
        });
        sidebar.classList.toggle('flat-crayons', s.flatCrayons);
        markSelected(state.color);
        updateWhiteMode();
      }

      async function selectColor(c){
        ctx.audio.init();
        state.color = c.hex;
        state.colorName = c.name;
        state.tool = 'pencil';
        state.usedColors.add(c.name);
        btnPencil.classList.add('active');
        btnEraser.classList.remove('active');
        markSelected(c.hex);
        updateWhiteMode();
        ctx.audio.vibrate(15);
        const played = await ctx.audio.playVoiceByKey('color:' + c.name);
        if(!played){
          if(!ctx.settings.data.calmaTea && typeof ctx.audio.playSfxTone === 'function'){
            ctx.audio.playSfxTone(440, 0.20, 0.06);
          }
          ctx.audio.say(c.name);
        }
        resetIdle();
      }

      /* ---------- Idle ---------- */
      function resetIdle(){
        if(idleTimer) clearTimeout(idleTimer);
        idleTimer = null;
        if(destroyed) return;
        if(!editorScreen.classList.contains('active')) return;
        if(!ctx.settings.data.idleHelp) return;
        if(!ctx.settings.data.voice) return;
        idleTimer = setTimeout(() => {
          idleTimer = null;
          if(!destroyed && editorScreen.classList.contains('active') &&
             (!pointerController || !pointerController.isDrawing())){
            ctx.audio.playVoiceByKey('phrase:encourage').then(played => {
              if(!played) ctx.audio.say('vamos, tú puedes');
            });
          }
        }, Math.max(3, ctx.settings.data.idleSeconds) * 1000);
      }

      /* ---------- Celebración ---------- */
      async function triggerCelebration(){
        if(state.celebrated) return;
        state.celebrated = true;
        updateCoverage();
        await saveAlbumSnapshot(false);
        await saveCurrentDrawing();
        ctx.settings.addProgress('coloring', null, Array.from(state.usedColors));

        const s = ctx.settings.data;
        const secs = Math.max(1, Number(s.celebrationSeconds) || 3);
        const name = (s.childName || '').trim();

        let banner = document.getElementById('colCelebrationBanner');
        if(!banner){
          banner = document.createElement('div');
          banner.id = 'colCelebrationBanner';
          banner.innerHTML = '<span class="star">⭐</span><span>¡Lo lograste!</span>';
          document.body.appendChild(banner);
        }
        banner.classList.remove('show');
        void banner.offsetWidth;
        banner.classList.add('show');
        clearTimeout(triggerCelebration._t);
        triggerCelebration._t = setTimeout(() => banner.classList.remove('show'), secs * 1000);

        setNextVisible(true);
        setDoneVisible(false);
        if(colInstruction) colInstruction.textContent = '¡Muy bien! Toca ▶ para seguir';

        if(typeof ctx.audio.protect === 'function'){
          ctx.audio.protect(Math.max(3000, secs * 1000));
        }
        if(!s.calmaTea && typeof ctx.audio.playSfxTone === 'function'){
          ctx.audio.playSfxTone(523.25, 0.3, 0.06);
          setTimeout(() => ctx.audio.playSfxTone(659.25, 0.3, 0.06), 180);
          setTimeout(() => ctx.audio.playSfxTone(783.99, 0.4, 0.06), 360);
        }
        ctx.audio.vibrate(60);
        const played = await ctx.audio.playVoiceByKey('phrase:done');
        if(!played) ctx.audio.say(name ? ('lo lograste, ' + name) : 'lo lograste');
      }

      /* ---------- Export / clear ---------- */
      function exportPNG(){
        try{
          const out = compositeCanvas(0);
          out.toBlob(blob => {
            if(!blob){ ctx.ui.showMessage('Exportar', 'No se pudo generar el PNG.'); return; }
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'colorfoto-' + Date.now() + '.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 2000);
            ctx.ui.showToast('PNG exportado');
          }, 'image/png');
        }catch(e){
          ctx.ui.showMessage('Exportar', 'No se pudo exportar la imagen.');
        }
      }

      function clearCurrent(){
        if(!dctx) return;
        dctx.clearRect(0,0,drawCanvas.width,drawCanvas.height);
        state.hasDrawn = false;
        state.celebrated = false;
        state.dirty = true;
        state.coverage = 0;
        updateCoverage();
        scheduleCurrentSave();
        ctx.ui.showToast('Dibujo borrado');
      }

      /* ---------- Pointer ---------- */
      pointerController = CF.createPointerController({
        canvas: drawCanvas,
        onDown(pos){
          ctx.audio.init();
          if(!dctx){ if(!resizeCanvases(true)) return; }
          state.hasDrawn = true;
          state.dirty = true;
          state.currentSaved = false;
          lastPoint = pos;
          resetIdle();
          drawSegment(pos.x, pos.y, null);
          if(!ctx.settings.data.calmaTea){
            if(state.tool === 'pencil') startPencilSound();
            else if(typeof ctx.audio.playSfxTone === 'function') ctx.audio.playSfxTone(120, 0.07, 0.03);
          }
        },
        onMove(pos){
          drawSegment(pos.x, pos.y, lastPoint);
          lastPoint = pos;
          resetIdle();
        },
        onUp(){
          lastPoint = null;
          stopPencilSound();
          scheduleCoverageCheck();
          scheduleCurrentSave();
          resetIdle();
        },
        onCancel(){
          lastPoint = null;
          stopPencilSound();
        }
      });

      /* ---------- Botones ---------- */
      btnPencil.addEventListener('click', async () => {
        ctx.audio.init();
        state.tool = 'pencil';
        btnPencil.classList.add('active');
        btnEraser.classList.remove('active');
        const played = await ctx.audio.playVoiceByKey('tool:pencil');
        if(!played){
          if(typeof ctx.audio.playSfxTone === 'function') ctx.audio.playSfxTone(520, 0.15, 0.05);
          ctx.audio.say('lápiz');
        }
        resetIdle();
      });

      btnEraser.addEventListener('click', async () => {
        ctx.audio.init();
        state.tool = 'eraser';
        btnEraser.classList.add('active');
        btnPencil.classList.remove('active');
        const played = await ctx.audio.playVoiceByKey('tool:eraser');
        if(!played){
          if(typeof ctx.audio.playSfxTone === 'function') ctx.audio.playSfxTone(320, 0.15, 0.05);
          ctx.audio.say('borrador');
        }
        resetIdle();
      });

      btnTemplateHome.addEventListener('click', () => CF.app.closeActivity());
      btnHome.addEventListener('click', async () => { await goTemplateScreen(); });

      if(btnNext){
        btnNext.addEventListener('click', async () => {
          const idx = TEMPLATES.findIndex(t => t.id === state.templateId);
          const next = TEMPLATES[(idx + 1) % TEMPLATES.length] || TEMPLATES[0];
          if(next) await startTemplate(next.id);
        });
      }

      if(btnDone){
        btnDone.addEventListener('click', () => {
          if(state.celebrated) return;
          updateCoverage();
          if(!state.hasDrawn){
            ctx.ui.showMessage('¡Casi!', 'Pinta un poquito antes de terminar.');
            return;
          }
          triggerCelebration();
        });
      }

      if(btnContinue){
        btnContinue.addEventListener('click', () => {
          celebrationModal.classList.remove('show');
          resetIdle();
        });
      }
      if(btnNew){
        btnNew.addEventListener('click', async () => {
          celebrationModal.classList.remove('show');
          await goTemplateScreen();
        });
      }

      /* ---------- Resize / página ---------- */
      const onResize = () => {
        if(editorScreen.classList.contains('active')) resizeCanvases();
      };
      window.addEventListener('resize', onResize);

      let ro = null;
      if(window.ResizeObserver){
        ro = new ResizeObserver(() => {
          if(editorScreen.classList.contains('active')) resizeCanvases();
        });
        ro.observe(sheetFrame);
      }

      const onPageHide = () => {
        if(editorScreen.classList.contains('active')) saveCurrentDrawing();
      };
      const onVisibility = () => {
        if(document.hidden && editorScreen.classList.contains('active')) saveCurrentDrawing();
      };
      window.addEventListener('pagehide', onPageHide);
      document.addEventListener('visibilitychange', onVisibility);

      /* ---------- Settings reactivos ---------- */
      function applySettings(){
        editorScreen.classList.toggle('palette-left', ctx.settings.data.paletteSide === 'left');
        sidebar.classList.toggle('flat-crayons', ctx.settings.data.flatCrayons);
        rebuildPalette();
      }

      showLocalScreen('template');
      applySettings();
      refreshTemplateScreen();                                        // fallbacks inmediatos
      loadCustomTemplates().then(() => { if(!destroyed) refreshTemplateScreen(); });

      /* ---------- Instancia ---------- */
      const instance = {
        destroy(){
          destroyed = true;
          if(idleTimer) clearTimeout(idleTimer);
          if(coverageTimer) clearTimeout(coverageTimer);
          if(autoSaveTimer) clearTimeout(autoSaveTimer);
          stopPencilSound();
          if(pointerController) pointerController.destroy();
          if(ro) ro.disconnect();
          window.removeEventListener('resize', onResize);
          window.removeEventListener('pagehide', onPageHide);
          document.removeEventListener('visibilitychange', onVisibility);
          if(editorScreen.classList.contains('active') && state.hasDrawn){
            saveCurrentDrawing();
          }
          ctx.audio.stopAllAudio();
          if(currentInstance === instance) currentInstance = null;
        },
        applySettings,
        startTemplate,
        openRecord,
        startWithLineSource: startNewFromLineSource,
        goTemplateScreen,
        exportPNG,
        saveAlbumSnapshot,
        clearCurrent
      };

      currentInstance = instance;
      return instance;
    }
  });

  /* ============================================================
     API pública (para adultExtras / teaMode / otros)
     ============================================================ */
  CF.coloring = {
    getTemplates(){ return TEMPLATES.map(t => ({ id:t.id, name:t.name, thumb:t.thumb })); },
    openTemplate(id){
      const inst = CF.app.openActivity('coloring');
      if(inst && inst.startTemplate) inst.startTemplate(id);
    },
    openRecord(record){
      const inst = CF.app.openActivity('coloring');
      if(inst && inst.openRecord) inst.openRecord(record);
    },
    startWithLineSource(line, name, templateId){
      const inst = CF.app.openActivity('coloring');
      if(inst && inst.startWithLineSource) inst.startWithLineSource(line, name, templateId);
    },
    goTemplates(){
      if(currentInstance && CF.app.getActiveActivityId() === 'coloring'){
        currentInstance.goTemplateScreen();
      }else{
        CF.app.openActivity('coloring');
      }
    },
    exportPNG(){
      if(currentInstance && CF.app.getActiveActivityId() === 'coloring') currentInstance.exportPNG();
      else CF.ui.showMessage('Exportar', 'Abre Colorear primero.');
    },
    saveAlbumSnapshot(show){
      if(currentInstance && CF.app.getActiveActivityId() === 'coloring') currentInstance.saveAlbumSnapshot(show);
      else CF.ui.showMessage('Guardar', 'Abre Colorear primero.');
    },
    clearCurrent(){
      if(currentInstance && CF.app.getActiveActivityId() === 'coloring') currentInstance.clearCurrent();
      else CF.ui.showMessage('Borrar', 'Abre Colorear primero.');
    }
  };
})();