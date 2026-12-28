(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const NOTES = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
  const COLORS = ['#FFB3BA','#FFDFBA','#FFFFBA','#BAFFC9','#BAE1FF','#E0BBE4','#FFC8DD','#A0E7E5'];

  CF.registerActivity({
    id:'bubbles',
    title:'Burbujas',
    emoji:'🫧',
    level:1,
    enabledByDefault:true,
    order:4,

    mount(root, ctx){
      root.innerHTML = `
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,#E3F2FD 0%,#BBDEFB 100%);overflow:hidden;">
          <button class="home-float" id="bubHome" title="Inicio">🏠</button>
          <canvas id="bubCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;"></canvas>
        </div>
      `;

      const canvas  = root.querySelector('#bubCanvas');
      const btnHome = root.querySelector('#bubHome');
      const c2d     = canvas.getContext('2d');

      let bubbles = [];
      let ripples = [];
      let running = true;
      let rafId = null;
      let lastTime = performance.now();
      let spawnTimer = 0;
      let dpr = 1;
      let speedTarget = 1;
      let speedCur = 1;
      let speedTimer = 3;

      function resize(){
        const rect = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width  = Math.max(1, Math.floor(rect.width  * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      }

      function spawnBubble(){
        const W = canvas.width  / dpr;
        const H = canvas.height / dpr;
        const r = 30 + Math.random() * 50;
        bubbles.push({
          x: r + Math.random() * (W - r*2),
          y: H + r,
          r: r,
          speed: 20 + Math.random() * 30,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.3 + Math.random() * 0.5,
          wobbleAmp: 8 + Math.random() * 15,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alive: true
        });
      }

      function popBubble(b){
        b.alive = false;
        ripples.push({ x:b.x, y:b.y, r:10, alpha:1, color:b.color });
        const note = NOTES[Math.floor(Math.random() * NOTES.length)];
        ctx.audio.playSfxTone(note, 0.5, 0.08);
        ctx.audio.vibrate(20);
      }

      function onPointerDown(e){
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        for(const b of bubbles){
          if(!b.alive) continue;
          const dx = x - b.x, dy = y - b.y;
          if(dx*dx + dy*dy < b.r*b.r){ popBubble(b); break; }
        }
        ripples.push({ x, y, r:5, alpha:0.6, color:'#A0E7E5' });
      }

      function drawBubble(b){
        c2d.save();
        c2d.globalAlpha = 0.9;
        const grad = c2d.createRadialGradient(b.x - b.r*0.3, b.y - b.r*0.3, b.r*0.1, b.x, b.y, b.r);
        grad.addColorStop(0, 'rgba(255,255,255,.95)');
        grad.addColorStop(0.35, b.color);
        grad.addColorStop(1, b.color);
        c2d.fillStyle = grad;
        c2d.beginPath(); c2d.arc(b.x, b.y, b.r, 0, Math.PI*2); c2d.fill();
        c2d.beginPath(); c2d.arc(b.x - b.r*0.35, b.y - b.r*0.35, b.r*0.15, 0, Math.PI*2);
        c2d.fillStyle = 'rgba(255,255,255,.85)'; c2d.fill();
        c2d.beginPath(); c2d.arc(b.x, b.y, b.r, 0, Math.PI*2);
        c2d.strokeStyle = 'rgba(255,255,255,.7)'; c2d.lineWidth = 2; c2d.stroke();
        c2d.restore();
      }

      function drawRipple(r){
        c2d.save();
        c2d.globalAlpha = r.alpha;
        c2d.strokeStyle = r.color;
        c2d.lineWidth = 3;
        c2d.beginPath(); c2d.arc(r.x, r.y, r.r, 0, Math.PI*2); c2d.stroke();
        c2d.restore();
      }
      function pickSpeedTarget(){
        const r = Math.random();
        if(r < 0.4)       speedTarget = 0.45 + Math.random()*0.25;   // lento
        else if(r < 0.7)  speedTarget = 0.95 + Math.random()*0.20;   // medio
        else              speedTarget = 1.55 + Math.random()*0.70;   // rápido
      }
      pickSpeedTarget();

            function loop(now){
        if(!running) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        // Cambios suaves entre lento ↔ rápido (cada 4–8 s)
        speedTimer -= dt;
        if(speedTimer <= 0){
          pickSpeedTarget();
          speedTimer = 4 + Math.random() * 4;
        }
        speedCur += (speedTarget - speedCur) * Math.min(1, dt * 1.5);

        spawnTimer -= dt;
        if(spawnTimer <= 0){
          if(bubbles.length < 12) spawnBubble();
          spawnTimer = 1.2 + Math.random() * 0.8;
        }

        for(const b of bubbles){
          if(!b.alive) continue;
          b.y -= b.speed * speedCur * dt;
          b.wobble += b.wobbleSpeed * dt;
          b.x += Math.sin(b.wobble) * b.wobbleAmp * dt;
        }
        bubbles = bubbles.filter(b => b.alive && b.y > -b.r*2);

        for(const r of ripples){ r.r += 200 * dt; r.alpha -= 1.5 * dt; if(r.alpha < 0) r.alpha = 0; }
        ripples = ripples.filter(r => r.alpha > 0.02);

        c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        c2d.clearRect(0, 0, canvas.width/dpr, canvas.height/dpr);
        for(const r of ripples) drawRipple(r);
        for(const b of bubbles) drawBubble(b);

        rafId = requestAnimationFrame(loop);
      }

      canvas.addEventListener('pointerdown', onPointerDown, { passive:true });
      const onResize = () => resize();
      window.addEventListener('resize', onResize);

      resize();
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