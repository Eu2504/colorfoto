(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const NOTES_TEA = [261.63, 293.66, 329.63, 349.23, 392.00];  // pentatónica
  const NOTES_FULL = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
  const COLORS_TEA = ['#BAE1FF','#BAFFC9','#E0BBE4','#FFDFBA']; // pasteles
  const COLORS_FULL = ['#FFB3BA','#FFDFBA','#FFFFBA','#BAFFC9','#BAE1FF','#E0BBE4','#FFC8DD','#A0E7E5'];

  CF.registerActivity({
    id:'bubbles',
    title:'Burbujas',
    emoji:'🫧',
    level:1,
    enabledByDefault:true,
    order:5,

    mount(root, ctx){
      root.innerHTML = `
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,#E3F2FD 0%,#BBDEFB 100%);overflow:hidden;">
          <button class="home-float" id="bubHome" title="Inicio">🏠</button>
          <div id="bubCounter" style="position:absolute;top:14px;left:50%;transform:translateX(-50%);background:rgba(255,255,255,.92);border-radius:999px;padding:8px 18px;font-weight:900;font-size:1.1rem;color:#1976D2;box-shadow:0 3px 10px rgba(0,0,0,.12);z-index:30;">🫧 0</div>
          <canvas id="bubCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;"></canvas>
        </div>
      `;

      const canvas  = root.querySelector('#bubCanvas');
      const btnHome = root.querySelector('#bubHome');
      const counter = root.querySelector('#bubCounter');
      const c2d     = canvas.getContext('2d');

      let bubbles = [];
      let ripples = [];
      let running = true;
      let rafId = null;
      let lastTime = performance.now();
      let spawnTimer = 0;
      let dpr = 1;
      let popped = 0;
      let goal = 5;
      let sessionEnd = 0;
      let noteIdx = 0;

      function isTea(){ return !!ctx.settings.data.calmaTea; }
      function maxBubbles(){ return isTea() ? 4 : 14; }
      function popNote(){
        if(isTea()){
          // Nota pentatónica ascendente, predecible
          const n = NOTES_TEA[noteIdx % NOTES_TEA.length];
          noteIdx++;
          return n;
        }
        return NOTES_FULL[Math.floor(Math.random() * NOTES_FULL.length)];
      }
      function bubbleColor(){
        const arr = isTea() ? COLORS_TEA : COLORS_FULL;
        return arr[Math.floor(Math.random() * arr.length)];
      }

      function resize(){
        const rect = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width  = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      }

      function spawnBubble(){
        const W = canvas.width / dpr;
        const H = canvas.height / dpr;
        const r = isTea() ? (35 + Math.random() * 25) : (30 + Math.random() * 50);
        // En TEA: siempre sube, velocidad constante lenta
        if(isTea()){
          bubbles.push({
            x: r + Math.random() * (W - r * 2),
            y: H + r,
            r,
            speed: 22 + Math.random() * 8,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 0.25 + Math.random() * 0.15,
            wobbleAmp: 4 + Math.random() * 6,
            color: bubbleColor(),
            alive: true
          });
          return;
        }
        // Modo no-TEA: desde 4 bordes con velocidad variable
        const speed = (20 + Math.random() * 30) * 1.2;
        const edge = Math.floor(Math.random() * 4);
        let x, y, vx, vy;
        const drift = (Math.random() - 0.5) * speed * 0.6;
        if(edge === 0){ x = r + Math.random() * (W - r * 2); y = -r; vx = drift; vy = speed; }
        else if(edge === 1){ x = W + r; y = r + Math.random() * (H - r * 2); vx = -speed; vy = drift; }
        else if(edge === 2){ x = r + Math.random() * (W - r * 2); y = H + r; vx = drift; vy = -speed; }
        else { x = -r; y = r + Math.random() * (H - r * 2); vx = speed; vy = drift; }
        bubbles.push({
          x, y, r, vx, vy,
          color: bubbleColor(),
          alive: true
        });
      }

      function popBubble(b){
        b.alive = false;
        ripples.push({
          x: b.x, y: b.y, r: b.r * 0.6,
          alpha: isTea() ? 0.6 : 1,
          color: b.color,
          life: 1,
          decay: isTea() ? 0.4 : 1.5
        });
        // En TEA: solo pop suave sin notas aleatorias
        if(isTea()){
          ctx.audio.playSfxTone(popNote(), 0.35, 0.05);
        }else{
          ctx.audio.playSfxTone(popNote(), 0.5, 0.08);
        }
        ctx.audio.vibrate(15);
        popped++;
        updateCounter();
        if(isTea() && popped === goal){
          ctx.audio.protect(2000);
          ctx.audio.say('Muy bien. Terminaste');
        }
      }

      function updateCounter(){
        const name = (ctx.settings.data.childName || '').trim();
        if(isTea()){
          counter.textContent = '🫧 ' + popped + ' / ' + goal;
        }else{
          counter.textContent = '🫧 ' + popped;
        }
      }

      function onPointerDown(e){
        // En TEA: rechazar palmas
        if(isTea() && e.pointerType === 'touch'){
          const w = e.width || 0, h = e.height || 0;
          const lim = (ctx.settings.data.palmThreshold || 45);
          if(w > lim || h > lim) return;
        }
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        for(const b of bubbles){
          if(!b.alive) continue;
          const dx = x - b.x, dy = y - b.y;
          if(dx * dx + dy * dy < b.r * b.r){
            popBubble(b);
            break;
          }
        }
        ripples.push({ x, y, r: 5, alpha: 0.5, color: '#A0E7E5', life: 1, decay: 1.2 });
      }

      function drawBubble(b){
        c2d.save();
        c2d.globalAlpha = 0.9;
        const grad = c2d.createRadialGradient(
          b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1,
          b.x, b.y, b.r
        );
        grad.addColorStop(0, 'rgba(255,255,255,.95)');
        grad.addColorStop(0.35, b.color);
        grad.addColorStop(1, b.color);
        c2d.fillStyle = grad;
        c2d.beginPath(); c2d.arc(b.x, b.y, b.r, 0, Math.PI * 2); c2d.fill();
        c2d.beginPath(); c2d.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.15, 0, Math.PI * 2);
        c2d.fillStyle = 'rgba(255,255,255,.85)'; c2d.fill();
        c2d.beginPath(); c2d.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        c2d.strokeStyle = 'rgba(255,255,255,.7)'; c2d.lineWidth = 2; c2d.stroke();
        c2d.restore();
      }

      function drawRipple(r){
        c2d.save();
        c2d.globalAlpha = r.alpha;
        c2d.strokeStyle = r.color;
        c2d.lineWidth = 3;
        c2d.beginPath(); c2d.arc(r.x, r.y, r.r, 0, Math.PI * 2); c2d.stroke();
        c2d.restore();
      }

      function loop(now){
        if(!running) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        // En TEA: fin de sesión a los 2 min
        if(isTea()){
          if(sessionEnd && now > sessionEnd){
            running = false;
            ctx.audio.say('Listo, terminamos');
            setTimeout(() => CF.app.closeActivity(), 1800);
            return;
          }
        }

        spawnTimer -= dt;
        if(spawnTimer <= 0){
          if(bubbles.length < maxBubbles()) spawnBubble();
          spawnTimer = isTea() ? (1.6 + Math.random() * 0.8) : (0.7 + Math.random() * 0.7);
        }

        const W = canvas.width / dpr;
        const H = canvas.height / dpr;

        if(isTea()){
          for(const b of bubbles){
            if(!b.alive) continue;
            b.y -= b.speed * dt;
            b.wobble += b.wobbleSpeed * dt;
            b.x += Math.sin(b.wobble) * b.wobbleAmp * dt;
          }
          bubbles = bubbles.filter(b => b.alive && b.y > -b.r * 2);
        }else{
          for(const b of bubbles){
            if(!b.alive) continue;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
          }
          bubbles = bubbles.filter(b =>
            b.alive &&
            b.x > -b.r * 3 && b.x < W + b.r * 3 &&
            b.y > -b.r * 3 && b.y < H + b.r * 3
          );
        }

        for(const r of ripples){
          r.r += (isTea() ? 80 : 200) * dt;
          r.alpha -= r.decay * dt;
          if(r.alpha < 0) r.alpha = 0;
        }
        ripples = ripples.filter(r => r.alpha > 0.02);

        c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        c2d.clearRect(0, 0, W, H);
        for(const r of ripples) drawRipple(r);
        for(const b of bubbles) drawBubble(b);

        rafId = requestAnimationFrame(loop);
      }

      canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
      const onResize = () => resize();
      window.addEventListener('resize', onResize);

      resize();
      if(isTea()) sessionEnd = performance.now() + 120000;  // 2 min
      updateCounter();
      rafId = requestAnimationFrame(loop);

      btnHome.addEventListener('click', () => CF.app.closeActivity());

      return {
        destroy(){
          running = false;
          if(rafId) cancelAnimationFrame(rafId);
          window.removeEventListener('resize', onResize);
          canvas.removeEventListener('pointerdown', onPointerDown);
          ctx.audio.stopAllAudio();
        },
        applySettings(){}
      };
    }
  });
})();