(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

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
  const DEFAULT_COLOR_INDEX = 1;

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

  function crayonSVG(c, idx){
    const base   = c.hex;
    const dark1  = shade(base, -20);
    const dark2  = shade(base, -36);
    const light1 = shade(base, 22);
    const light2 = shade(base, 38);
    const tipCol = c.name === 'Blanco' ? '#777777' : shade(base, -48);
    const stroke = c.name === 'Blanco' ? 'rgba(0,0,0,.45)' : 'rgba(0,0,0,.22)';
    const id = 'cr' + idx;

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
        <rect x="6" y="6" width="162" height="28" rx="3" fill="url(#body-${id})" stroke="${stroke}" stroke-width="${c.name==='Blanco'?1.5:0.8}"/>
        <rect x="10" y="8.5" width="150" height="5" rx="2" fill="rgba(255,255,255,${c.name==='Blanco'?'.9':'.42'})"/>
        <rect x="168" y="5.5" width="6" height="29" rx="1.5" fill="${dark1}" stroke="${stroke}" stroke-width="0.6"/>
        <rect x="175" y="5.5" width="5" height="29" rx="1" fill="${light1}"/>
        <rect x="181" y="5.5" width="7" height="29" rx="1.5" fill="${dark2}" stroke="${stroke}" stroke-width="0.6"/>
        <rect x="189" y="6" width="5" height="28" rx="1" fill="${dark1}"/>
        <path d="M194 6 L223 13.2 L223 26.8 L194 34 Z" fill="url(#cone-${id})" stroke="${stroke}" stroke-width="0.7"/>
        <path d="M223 13.5 L235 18.3 C238.5 19.6 238.5 20.4 235 21.7 L223 26.5 Z" fill="${tipCol}" stroke="rgba(0,0,0,.45)" stroke-width="0.8"/>
      </svg>`;
  }

  /* ---------- Plantillas dibujadas (respaldo) ---------- */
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

  /* Thumbnail robusto: nunca lanza; devuelve null si falla */
  function makeThumbFromCanvas(canvas, size){
    try{
      if(!canvas || !canvas.width || !canvas.height) return null;
      const out = document.createElement('canvas');
      out.width = size; out.height = size;
      const ctx = out.getContext('2d');
      if(!ctx) return null;
      ctx.fillStyle = '#fff'; ctx.fillRect(0,0,size,size);
      const scale = Math.min(size/canvas.width, size/canvas.height);
      const dw = canvas.width*scale, dh = canvas.height*scale;
      const dx = (size-dw)/2, dy = (size-dh)/2;
      ctx.drawImage(canvas, dx,dy,dw,dh);
      return out.toDataURL('image/jpeg', 0.86);
    }catch(e){
      console.warn('[Coloring] makeThumbFromCanvas falló:', e);
      return null;
    }
  }

  /* Canvas mínimo de respaldo si el draw programático falla */
  function fallbackCanvasFor(t){
    try{
      const c = document.createElement('canvas');
      c.width = 1000; c.height = 1000;
      const cx = c.getContext('2d');
      cx.fillStyle = '#ffffff'; cx.fillRect(0,0,1000,1000);
      cx.strokeStyle = '#222'; cx.lineWidth = 24;
      cx.strokeRect(120, 120, 760, 760);
      cx.fillStyle = '#A9C6D8';
      cx.font = 'bold 360px system-ui, sans-serif';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText((t.name || '?').charAt(0).toUpperCase(), 500, 500);
      return c;
    }catch(e){
      console.warn('[Coloring] fallbackCanvasFor falló:', e);
      return null;
    }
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
    }catch(e){
      console.warn('[Coloring] draw falló para', t.id, e);
    }
    if(!t.canvas){
      t.canvas = fallbackCanvasFor(t);
    }
    if(!t.thumb && t.canvas){
      t.thumb = makeThumbFromCanvas(t.canvas, 240);
    }
    if(!t.thumb){
      console.warn('[Coloring] sin thumb para', t.id);
    }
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
        const thumb = makeThumbFromCanvas(c, 240);
        if(thumb) t.thumb = thumb;
      }catch(e){ /* PNG no subido → mantiene dibujo programático */ }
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

  CF.registerActivity({
    id:'coloring',
    title:'Coloreando',
    emoji:'🎨',
    level:1,
    enabledByDefault:true,
    order:1,

    mount(root, ctx){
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
          <header class="editor-topbar">
            <div class="editor-tools">
              <button class="tool-btn active" id="colBtnPencil">✏️ Lápiz</button>
              <button class="tool-btn" id="colBtnEraser">🧽 Borrador</button>
              <button class="tool-btn" id="colBtnAgain">🔄 Otra Vez</button>
              <button class="tool-btn" id="colBtnHome">🏠 Inicio</button>
            </div>
          </header>
          <div class="editor-main">
            <aside class="crayon-rail" id="colPalette" aria-label="Colores"></aside>
            <div class="editor-canvas-wrap" id="colCanvasArea">
              <div id="colSheetFrame">
                <canvas id="colDrawCanvas"></canvas>
                <canvas id="colLineCanvas"></canvas>
                <div id="colWhiteBadge">Blanco</div>
              </div>
            </div>
          </div>
          <footer class="editor-bottom-bar">
            <div class="editor-instruction" id="colInstruction">Toca un color y pinta</div>
            <div class="editor-bottom-actions">
              <button id="colBtnDone" class="done-btn" title="Ya terminé">✓ Ya terminé</button>
              <button class="nav-arrow prev-arrow" id="colBtnPrev" title="Anterior" aria-label="Anterior">◀</button>
              <button class="nav-arrow next-arrow" id="colBtnNext" title="Siguiente" aria-label="Siguiente">▶</button>
            </div>
          </footer>
        </div>
      `;

      const templateScreen  = root.querySelector('#col-templateScreen');
      const editorScreen    = root.querySelector('#col-editorScreen');
      const templateGrid    = root.querySelector('#colTemplateGrid');
      const savedGrid       = root.querySelector('#colSavedGrid');
      const savedSection    = root.querySelector('#colSavedSection');
      const btnTemplateHome = root.querySelector('#colTemplateHome');
      const btnHome         = root.querySelector('#colBtnHome');
      const drawCanvas      = root.querySelector('#colDrawCanvas');
      const lineCanvas      = root.querySelector('#colLineCanvas');
      const sheetFrame      = root.querySelector('#colSheetFrame');
      const paletteEl       = root.querySelector('#colPalette');
      const btnPencil       = root.querySelector('#colBtnPencil');
      const btnEraser       = root.querySelector('#colBtnEraser');
      const btnAgain        = root.querySelector('#colBtnAgain');
      const btnNext         = root.querySelector('#colBtnNext');
      const btnPrev         = root.querySelector('#colBtnPrev');
      const btnDone         = root.querySelector('#colBtnDone');
      const instructionEl   = root.querySelector('#colInstruction');

      let dctx = null;
      let lctx = null;
      let lastPoint = null;
      let idleTimer = null;
      let coverageTimer = null;
      let autoSaveTimer = null;
      let pointerController = null;
      let destroyed = false;
      let paletteButtons = [];

      const state = {
        color: COLORS[DEFAULT_COLOR_INDEX].hex,
        colorName: COLORS[DEFAULT_COLOR_INDEX].name,
        tool: 'pencil',
        lineSource: null,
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

      function showLocalScreen(name){
        templateScreen.classList.toggle('active', name === 'template');
        editorScreen.classList.toggle('active', name === 'editor');
      }
      function setNextEnabled(v){
        if(!btnNext) return;
        btnNext.classList.toggle('show', v);
      }
      function setDoneVisible(v){
        if(!btnDone) return;
        btnDone.style.display = v ? '' : 'none';
      }
      function setInstruction(txt){
        if(instructionEl) instructionEl.textContent = txt;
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
        lctx.drawImage(state.lineSource, 0, 0, w, h);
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
        return Math.min(1, painted / Math.max(1, total*0.50));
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

      /* ---------- Guardado ---------- */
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

      /* ---------- Abrir plantilla / registro ---------- */
      async function startNewFromLineSource(lineSource, name, templateId){
        await prepareForNewDrawing();
        state.lineSource = lineSource;
        state.templateId = templateId || ('custom-' + Date.now());
        state.templateName = name || 'Dibujo';
        state.hasDrawn = false;
        state.dirty = false;
        state.celebrated = false;
        state.coverage = 0;
        state.usedColors = new Set();

        setNextEnabled(false);
        setDoneVisible(!!ctx.settings.data.calmaTea);
        setInstruction('Toca un color y pinta');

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
        if(!t.canvas){
          console.warn('[Coloring] startTemplate sin canvas para', id);
          ctx.ui.showMessage('Plantilla', 'Esta plantilla no está disponible.');
          return;
        }
        await startNewFromLineSource(t.canvas, t.name, t.id);
      }

      function stepTemplate(delta){
        const idx = TEMPLATES.findIndex(t => t.id === state.templateId);
        const base = idx < 0 ? 0 : idx;
        const nextIdx = (base + delta + TEMPLATES.length) % TEMPLATES.length;
        startTemplate(TEMPLATES[nextIdx].id);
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
          state.templateId = record.templateId;
          state.templateName = record.title || 'Dibujo';
          state.celebrated = !!record.celebrated;
          state.hasDrawn = record.hasDrawing !== undefined ? record.hasDrawing : true;
          state.dirty = false;
          state.currentSaved = true;
          state.coverage = record.coverage || 0;
          state.usedColors = new Set();
          state.sourceAlbumId = record.id !== 'current' ? record.id : null;

          setNextEnabled(state.celebrated);
          setDoneVisible(!state.celebrated && !!ctx.settings.data.calmaTea);
          setInstruction(state.celebrated ? '¡Muy bien! Toca ▶ para seguir' : 'Toca un color y pinta');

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

      /* ---------- Cards + Grid de plantillas ---------- */
      function makeCard(thumb, label, className, onClick){
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'template-card ' + (className || '');
        if(thumb){
          card.innerHTML = `<img src="${thumb}" alt="${label}"><span>${label}</span>`;
        }else{
          // Fallback: bloque de color + nombre (siempre tocable)
          const bg = className === 'saved' ? '#E8F2F8' : '#FFF4D6';
          card.innerHTML =
            `<div style="width:100%;aspect-ratio:1/1;background:${bg};border-radius:14px;display:grid;place-items:center;font-size:3rem;">🎨</div>` +
            `<span>${label}</span>`;
        }
        card.addEventListener('click', onClick);
        return card;
      }

      async function refreshTemplateScreen(){
        if(!templateGrid){
          console.warn('[Coloring] templateGrid no encontrado');
          return;
        }
        templateGrid.innerHTML = '';
        console.log('[Coloring] Render plantillas:',
          TEMPLATES.map(t => ({ id: t.id, hasThumb: !!t.thumb, hasCanvas: !!t.canvas })));

        TEMPLATES.forEach(t => {
          templateGrid.appendChild(makeCard(t.thumb, t.name, '', () => startTemplate(t.id)));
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
      function updateWhiteMode(){
        const isWhite = state.colorName === 'Blanco';
        if(sheetFrame) sheetFrame.classList.toggle('white-mode', isWhite);
      }
      function markSelected(){
        paletteButtons.forEach(item => {
          const sel = item.color.hex === state.color;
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
          btn.dataset.name = c.name;
          btn.title = c.name;
          btn.setAttribute('aria-label', c.name);
          btn.innerHTML = crayonSVG(c, i);
          btn.addEventListener('click', () => selectColor(c));
          paletteEl.appendChild(btn);
          paletteButtons.push({ btn, color: c });
        });
        markSelected();
        updateWhiteMode();
      }
      function selectColor(c){
        state.color = c.hex;
        state.colorName = c.name;
        state.tool = 'pencil';
        state.usedColors.add(c.name);

        btnPencil.classList.add('active');
        btnEraser.classList.remove('active');
        markSelected();
        updateWhiteMode();

        if(ctx.audio.init) ctx.audio.init();
        if(ctx.audio.vibrate) ctx.audio.vibrate(10);

        const key = 'color:' + c.name;
        if(ctx.audio.playVoiceByKey){
          ctx.audio.playVoiceByKey(key).then(played => {
            if(!played && ctx.audio.say) ctx.audio.say(c.name);
          }).catch(() => { if(ctx.audio.say) ctx.audio.say(c.name); });
        }else if(ctx.audio.say){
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
            if(ctx.audio.playVoiceByKey){
              ctx.audio.playVoiceByKey('phrase:encourage').then(played => {
                if(!played && ctx.audio.say) ctx.audio.say('vamos, tú puedes');
              });
            }else if(ctx.audio.say){
              ctx.audio.say('vamos, tú puedes');
            }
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

        setNextEnabled(true);
        setDoneVisible(false);
        setInstruction('¡Muy bien! Toca ▶ para seguir');

        if(ctx.audio.protect) ctx.audio.protect(Math.max(3000, secs * 1000));
        if(!s.calmaTea && ctx.audio.playSfxTone){
          ctx.audio.playSfxTone(523.25, 0.3, 0.06);
          setTimeout(() => ctx.audio.playSfxTone(659.25, 0.3, 0.06), 180);
          setTimeout(() => ctx.audio.playSfxTone(783.99, 0.4, 0.06), 360);
        }
        if(ctx.audio.vibrate) ctx.audio.vibrate(60);

        if(ctx.audio.playVoiceByKey){
          ctx.audio.playVoiceByKey('phrase:done').then(played => {
            if(!played && ctx.audio.say){
              ctx.audio.say(name ? ('lo lograste, ' + name) : 'lo lograste');
            }
          });
        }else if(ctx.audio.say){
          ctx.audio.say(name ? ('lo lograste, ' + name) : 'lo lograste');
        }
      }

      /* ---------- Limpiar / Otra Vez ---------- */
      function clearCurrent(){
        if(!dctx) return;
        dctx.clearRect(0,0,drawCanvas.width,drawCanvas.height);
        state.hasDrawn = false;
        state.celebrated = false;
        state.dirty = true;
        state.coverage = 0;
        setNextEnabled(false);
        setDoneVisible(!!ctx.settings.data.calmaTea);
        setInstruction('Toca un color y pinta');
        updateCoverage();
        scheduleCurrentSave();
        if(ctx.ui && ctx.ui.showToast) ctx.ui.showToast('Dibujo borrado');
      }

      /* ---------- Pointer ---------- */
      pointerController = CF.createPointerController({
        canvas: drawCanvas,
        onDown(pos){
          if(ctx.audio.init) ctx.audio.init();
          if(!dctx){ if(!resizeCanvases(true)) return; }
          state.hasDrawn = true;
          state.dirty = true;
          state.currentSaved = false;
          lastPoint = pos;
          resetIdle();
          drawSegment(pos.x, pos.y, null);
          if(!ctx.settings.data.calmaTea && state.tool !== 'pencil' && ctx.audio.playSfxTone){
            ctx.audio.playSfxTone(120, 0.07, 0.03);
          }
        },
        onMove(pos){
          drawSegment(pos.x, pos.y, lastPoint);
          lastPoint = pos;
          resetIdle();
        },
        onUp(){
          lastPoint = null;
          scheduleCoverageCheck();
          scheduleCurrentSave();
          resetIdle();
        },
        onCancel(){ lastPoint = null; }
      });

      /* ---------- Botones ---------- */
      btnPencil.addEventListener('click', () => {
        if(ctx.audio.init) ctx.audio.init();
        state.tool = 'pencil';
        btnPencil.classList.add('active');
        btnEraser.classList.remove('active');
        if(ctx.audio.playSfxTone && !ctx.settings.data.calmaTea) ctx.audio.playSfxTone(520, 0.12, 0.05);
        if(ctx.audio.playVoiceByKey){
          ctx.audio.playVoiceByKey('tool:pencil').then(p => { if(!p && ctx.audio.say) ctx.audio.say('lápiz'); });
        }else if(ctx.audio.say){ ctx.audio.say('lápiz'); }
        resetIdle();
      });

      btnEraser.addEventListener('click', () => {
        if(ctx.audio.init) ctx.audio.init();
        state.tool = 'eraser';
        btnEraser.classList.add('active');
        btnPencil.classList.remove('active');
        if(ctx.audio.playSfxTone && !ctx.settings.data.calmaTea) ctx.audio.playSfxTone(320, 0.12, 0.05);
        if(ctx.audio.playVoiceByKey){
          ctx.audio.playVoiceByKey('tool:eraser').then(p => { if(!p && ctx.audio.say) ctx.audio.say('borrador'); });
        }else if(ctx.audio.say){ ctx.audio.say('borrador'); }
        resetIdle();
      });

      btnAgain.addEventListener('click', () => clearCurrent());
      btnHome.addEventListener('click', async () => { await goTemplateScreen(); });
      btnTemplateHome.addEventListener('click', () => CF.app.closeActivity());

      if(btnPrev) btnPrev.addEventListener('click', () => stepTemplate(-1));
      if(btnNext) btnNext.addEventListener('click', () => { if(state.celebrated) stepTemplate(1); });
      if(btnDone) btnDone.addEventListener('click', () => {
        if(state.celebrated) return;
        if(!state.hasDrawn){
          ctx.ui.showMessage('¡Casi!', 'Pinta un poquito antes de terminar.');
          return;
        }
        triggerCelebration();
      });

      /* ---------- Resize / ciclo ---------- */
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

      /* ---------- Arranque seguro ---------- */
      showLocalScreen('template');   // 1º muestra plantillas (nunca queda en blanco)
      try{ rebuildPalette(); }catch(e){ console.warn('[Coloring] rebuildPalette falló:', e); }
      refreshTemplateScreen();       // 2º pinta cards (con fallback si no hay thumb)
      loadCustomTemplates().then(() => { if(!destroyed) refreshTemplateScreen(); });

      const instance = {
        destroy(){
          destroyed = true;
          if(idleTimer) clearTimeout(idleTimer);
          if(coverageTimer) clearTimeout(coverageTimer);
          if(autoSaveTimer) clearTimeout(autoSaveTimer);
          if(pointerController) pointerController.destroy();
          if(ro) ro.disconnect();
          window.removeEventListener('resize', onResize);
          window.removeEventListener('pagehide', onPageHide);
          document.removeEventListener('visibilitychange', onVisibility);
          if(editorScreen.classList.contains('active') && state.hasDrawn){
            saveCurrentDrawing();
          }
          if(ctx.audio.stopAllAudio) ctx.audio.stopAllAudio();
          if(currentInstance === instance) currentInstance = null;
        },
        applySettings(){ rebuildPalette(); },
        startTemplate, openRecord,
        startWithLineSource: startNewFromLineSource,
        goTemplateScreen, clearCurrent
      };

      currentInstance = instance;
      return instance;
    }
  });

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
    clearCurrent(){
      if(currentInstance && CF.app.getActiveActivityId() === 'coloring') currentInstance.clearCurrent();
    }
  };
})();