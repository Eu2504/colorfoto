(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const CATEGORIES = {
    animales: [
      { word:'Perro',   img:'perro' },
      { word:'Gato',    img:'gato' },
      { word:'Vaca',    img:'vaca' },
      { word:'Pato',    img:'pato' },
      { word:'Pez',     img:'pez' },
      { word:'Caballo', img:'caballo' },
      { word:'León',    img:'leon' },
      { word:'Oso',     img:'oso' },
      { word:'Elefante',img:'elefante' },
      { word:'Pájaro',  img:'pajaro' }
    ],
    frutas: [
      { word:'Manzana', img:'manzana' },
      { word:'Plátano', img:'platano' },
      { word:'Naranja', img:'naranja' },
      { word:'Uva',     img:'uva' },
      { word:'Fresa',   img:'fresa' },
      { word:'Pera',    img:'pera' },
      { word:'Sandía',  img:'sandia' },
      { word:'Piña',    img:'pina' },
      { word:'Mango',   img:'mango' },
      { word:'Limón',   img:'limon' }
    ],
    cuerpo: [
      { word:'Mano',    img:'mano' },
      { word:'Pie',     img:'pie' },
      { word:'Ojo',     img:'ojo' },
      { word:'Boca',    img:'boca' },
      { word:'Nariz',   img:'nariz' },
      { word:'Oreja',   img:'oreja' },
      { word:'Cabeza',  img:'cabeza' },
      { word:'Brazo',   img:'brazo' },
      { word:'Pierna',  img:'pierna' },
      { word:'Pelo',    img:'pelo' }
    ],
    emociones: [
      { word:'Feliz',       img:'feliz' },
      { word:'Triste',      img:'triste' },
      { word:'Enojado',     img:'enojado' },
      { word:'Asustado',    img:'asustado' },
      { word:'Sorprendido', img:'sorprendido' },
      { word:'Cansado',     img:'cansado' },
      { word:'Contento',    img:'contento' },
      { word:'Tranquilo',   img:'tranquilo' }
    ]
  };

  function imagePath(cat, img){
    return 'templates/vocab-' + cat + '-' + img + '.png';
  }

  CF.registerActivity({
    id:'vocabulary',
    title:'Vocabulario',
    emoji:'📚',
    level:2,
    enabledByDefault:true,
    order:5,

    mount(root, ctx){
      root.innerHTML = `
        <div class="cf-screen active" id="voc-screen" style="overflow-y:auto;padding:22px 26px 40px;gap:18px;touch-action:pan-y;">
          <button class="home-float" id="vocHome" title="Inicio">🏠</button>
          <h1>Vocabu<span>lario</span></h1>
          <p class="subtitle">Toca una imagen para escuchar.</p>
          <div class="voc-tabs" id="vocTabs"></div>
          <div class="template-grid" id="vocGrid"></div>
        </div>
      `;

      const tabs    = root.querySelector('#vocTabs');
      const grid    = root.querySelector('#vocGrid');
      const btnHome = root.querySelector('#vocHome');

      let currentCat = Object.keys(CATEGORIES)[0];

      function renderTabs(){
        tabs.innerHTML = '';
        Object.keys(CATEGORIES).forEach(cat => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
          b.className = cat === currentCat ? 'active' : '';
          b.addEventListener('click', () => {
            currentCat = cat;
            renderTabs();
            renderGrid();
          });
          tabs.appendChild(b);
        });
      }

      function renderGrid(){
        grid.innerHTML = '';
        CATEGORIES[currentCat].forEach(item => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'template-card';
          card.innerHTML = `
            <img src="${imagePath(currentCat, item.img)}" alt="${item.word}">
            <span>${item.word}</span>
          `;
          const img = card.querySelector('img');
          img.addEventListener('error', () => {
            img.outerHTML = `<div style="width:100%;aspect-ratio:1/1;display:grid;place-items:center;font-size:2rem;font-weight:900;color:#A9C6D8;background:#F0F5F7;border-radius:14px;text-align:center;padding:6px;">${item.word}</div>`;
          });
          card.addEventListener('click', async () => {
            ctx.audio.init();
            ctx.audio.protect(1500);                       // el propio tap no se autosilencia
            ctx.audio.playSfxTone(523.25, 0.15, 0.05);
            ctx.audio.vibrate(20);
            const played = await ctx.audio.playVoiceByKey('vocab:' + item.word);
            if(!played) ctx.audio.say(item.word);
            card.style.transform = 'scale(1.05)';
            setTimeout(() => card.style.transform = '', 200);
          });
          grid.appendChild(card);
        });
      }

      btnHome.addEventListener('click', () => CF.app.closeActivity());

      renderTabs();
      renderGrid();

      return {
        destroy(){ ctx.audio.stopAllAudio(); },
        applySettings(){}
      };
    }
  });
})();