(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const CATEGORIES = {
    animales: {
      label: 'Animales',
      items: [
        { word:'Perro',    article:'El', img:'perro',    emoji:'🐶', ono:'guau guau' },
        { word:'Gato',     article:'El', img:'gato',     emoji:'🐱', ono:'miau' },
        { word:'Vaca',     article:'La', img:'vaca',     emoji:'🐮', ono:'muu' },
        { word:'Pato',     article:'El', img:'pato',     emoji:'🦆', ono:'cuac cuac' },
        { word:'Pez',      article:'El', img:'pez',      emoji:'🐟', ono:'blub blub' },
        { word:'Caballo',  article:'El', img:'caballo',  emoji:'🐴', ono:'hiiii' },
        { word:'León',     article:'El', img:'leon',     emoji:'🦁', ono:'roar' },
        { word:'Oso',      article:'El', img:'oso',      emoji:'🐻', ono:'grrr' },
        { word:'Elefante', article:'El', img:'elefante', emoji:'🐘', ono:'pruuum' },
        { word:'Pájaro',   article:'El', img:'pajaro',   emoji:'🐦', ono:'pío pío' }
      ]
    },
    frutas: {
      label: 'Frutas',
      items: [
        { word:'Manzana',  article:'La', img:'manzana',  emoji:'🍎', ono:'' },
        { word:'Plátano',  article:'El', img:'platano',  emoji:'🍌', ono:'' },
        { word:'Naranja',  article:'La', img:'naranja',  emoji:'🍊', ono:'' },
        { word:'Uva',      article:'La', img:'uva',      emoji:'🍇', ono:'' },
        { word:'Fresa',    article:'La', img:'fresa',    emoji:'🍓', ono:'' },
        { word:'Pera',     article:'La', img:'pera',     emoji:'🍐', ono:'' },
        { word:'Sandía',   article:'La', img:'sandia',   emoji:'🍉', ono:'' },
        { word:'Piña',     article:'La', img:'pina',     emoji:'🍍', ono:'' },
        { word:'Mango',    article:'El', img:'mango',    emoji:'🥭', ono:'' },
        { word:'Limón',    article:'El', img:'limon',    emoji:'🍋', ono:'' }
      ]
    },
    cuerpo: {
      label: 'Cuerpo',
      items: [
        { word:'Mano',    article:'La', img:'mano',   emoji:'✋', ono:'' },
        { word:'Pie',     article:'El', img:'pie',    emoji:'🦶', ono:'' },
        { word:'Ojo',     article:'El', img:'ojo',    emoji:'👁️', ono:'' },
        { word:'Boca',    article:'La', img:'boca',   emoji:'👄', ono:'' },
        { word:'Nariz',   article:'La', img:'nariz',  emoji:'👃', ono:'' },
        { word:'Oreja',   article:'La', img:'oreja',  emoji:'👂', ono:'' },
        { word:'Cabeza',  article:'La', img:'cabeza', emoji:'🧠', ono:'' },
        { word:'Brazo',   article:'El', img:'brazo',  emoji:'💪', ono:'' },
        { word:'Pierna',  article:'La', img:'pierna', emoji:'🦵', ono:'' },
        { word:'Pelo',    article:'El', img:'pelo',   emoji:'💇', ono:'' }
      ]
    },
    emociones: {
      label: 'Emociones',
      items: [
        { word:'Feliz',       article:'', img:'feliz',       emoji:'😀', ono:'' },
        { word:'Triste',      article:'', img:'triste',      emoji:'😢', ono:'' },
        { word:'Enojado',     article:'', img:'enojado',     emoji:'😠', ono:'' },
        { word:'Asustado',    article:'', img:'asustado',    emoji:'😨', ono:'' },
        { word:'Sorprendido', article:'', img:'sorprendido', emoji:'😲', ono:'' },
        { word:'Cansado',     article:'', img:'cansado',     emoji:'😴', ono:'' },
        { word:'Contento',    article:'', img:'contento',    emoji:'😊', ono:'' },
        { word:'Tranquilo',   article:'', img:'tranquilo',   emoji:'😌', ono:'' }
      ]
    },
    casa: {
      label: 'Casa',
      items: [
        { word:'Silla',  article:'La', img:'silla',  emoji:'🪑', ono:'' },
        { word:'Mesa',   article:'La', img:'mesa',   emoji:'🪑', ono:'' },
        { word:'Cama',   article:'La', img:'cama',   emoji:'🛏️', ono:'' },
        { word:'Puerta', article:'La', img:'puerta', emoji:'🚪', ono:'' },
        { word:'Vaso',   article:'El', img:'vaso',   emoji:'🥛', ono:'' },
        { word:'Ventana',article:'La', img:'ventana',emoji:'🪟', ono:'' }
      ]
    }
  };

  const CAT_ORDER = ['animales', 'frutas', 'cuerpo', 'emociones', 'casa'];
  const POS_KEY = 'colorfoto_tea_vocab_pos';

  function imagePath(cat, img){
    return 'templates/vocab-' + cat + '-' + img + '.png';
  }
  function getSavedPos(){
    if(!CF.settings.data.calmaTea) return 0;
    const v = parseInt(localStorage.getItem(POS_KEY) || '0', 10);
    return isNaN(v) ? 0 : Math.max(0, v);
  }
  function savePos(i){
    if(!CF.settings.data.calmaTea) return;
    try{ localStorage.setItem(POS_KEY, String(i)); }catch(e){}
  }

  CF.registerActivity({
    id:'vocabulary',
    title:'Vocabulario',
    emoji:'📚',
    level:2,
    enabledByDefault:true,
    order:6,

    mount(root, ctx){
      root.innerHTML = `
        <div class="cf-screen active" id="voc-screen" style="overflow-y:auto;padding:22px 26px 40px;gap:18px;touch-action:pan-y;">
          <button class="home-float" id="vocHome" title="Inicio">🏠</button>
          <h1>Vocabu<span>lario</span></h1>
          <p class="subtitle">Toca una imagen para escuchar.</p>
          <div class="voc-tabs" id="vocTabs"></div>
          <div class="template-grid" id="vocGrid"></div>
          <div id="vocTeaCard" style="display:none;"></div>
        </div>
      `;

      const tabs    = root.querySelector('#vocTabs');
      const grid    = root.querySelector('#vocGrid');
      const teaCard = root.querySelector('#vocTeaCard');
      const btnHome = root.querySelector('#vocHome');

      let currentCat = CAT_ORDER[0];
      let teaIndex = getSavedPos();

      function isTea(){ return !!ctx.settings.data.calmaTea; }

      function playWord(cat, item){
        ctx.audio.init();
        // En TEA: no protect, cada tap cancela el anterior (fix bug encolado)
        if(isTea()) ctx.audio.stopAllAudio();
        ctx.audio.protect(600);
        const text = (item.article ? item.article + ' ' : '') + item.word + (item.ono ? '... ' + item.ono : '');
        const key = 'vocab:' + item.word;
        ctx.audio.playVoiceByKey(key).then(played => {
          if(!played) ctx.audio.say(text);
        });
        if(!isTea()) ctx.audio.playSfxTone(523.25, 0.15, 0.05);
        ctx.audio.vibrate(15);
        ctx.settings.addProgress('vocabulary', cat + ':' + item.word);
      }

      function renderTabs(){
        tabs.innerHTML = '';
        CAT_ORDER.forEach(cat => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = CATEGORIES[cat].label;
          b.className = cat === currentCat ? 'active' : '';
          b.addEventListener('click', () => {
            currentCat = cat;
            renderTabs();
            renderContent();
          });
          tabs.appendChild(b);
        });
      }

      /* --- Modo TEA: una tarjeta por vez, paso a paso --- */
      function renderTeaCard(){
        const items = CATEGORIES[currentCat].items;
        const idx = Math.max(0, Math.min(items.length - 1, teaIndex));
        const item = items[idx];

        teaCard.innerHTML = `
          <div class="quiz-card" style="max-width:520px;margin:0 auto;text-align:center;">
            <div style="font-size:1rem;font-weight:800;color:#5b6568;">${CATEGORIES[currentCat].label}</div>
            <div style="width:100%;max-width:340px;aspect-ratio:1/1;display:grid;place-items:center;background:#F7F3EA;border-radius:24px;margin:0 auto;overflow:hidden;">
              <img id="vocTeaImg" alt="${item.word}" style="max-width:100%;max-height:100%;object-fit:contain;">
            </div>
            <div style="font-size:clamp(1.8rem,5vw,2.6rem);font-weight:900;color:#2D3436;margin-top:8px;">${(item.article ? item.article + ' ' : '') + item.word}</div>
            ${item.ono ? `<div style="font-size:1.1rem;color:#5b6568;font-weight:700;">"${item.ono}"</div>` : ''}
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              <button class="quiz-reset" id="vocTeaPlay" style="padding:14px 22px;font-weight:900;">🔊 Escuchar</button>
              <button class="quiz-reset" id="vocTeaNext" style="padding:14px 26px;background:#4CAF50;color:#fff;border-color:#4CAF50;font-weight:900;">Siguiente ▶</button>
            </div>
            <div style="font-size:.85rem;color:#6b7679;margin-top:6px;">${idx + 1} / ${items.length}</div>
          </div>
        `;

        const imgEl = teaCard.querySelector('#vocTeaImg');
        imgEl.src = imagePath(currentCat, item.img) + '?v=' + Date.now();
        imgEl.onerror = () => {
          imgEl.outerHTML = `<div style="font-size:7rem;">${item.emoji}</div>`;
        };

        teaCard.querySelector('#vocTeaPlay').addEventListener('click', () => playWord(currentCat, item));
        teaCard.querySelector('#vocTeaNext').addEventListener('click', () => {
          teaIndex = (idx + 1) % items.length;
          savePos(teaIndex);
          renderTeaCard();
          setTimeout(() => {
            const newItem = CATEGORIES[currentCat].items[teaIndex];
            playWord(currentCat, newItem);
          }, 300);
        });

        // Reproducción automática al entrar
        ctx.audio.protect(800);
        ctx.audio.say(
          (item.article ? item.article + ' ' : '') + item.word + (item.ono ? '... ' + item.ono : '')
        );
      }

      /* --- Modo normal: grid con todas las tarjetas --- */
      function renderGrid(){
        grid.innerHTML = '';
        teaCard.style.display = 'none';
        grid.style.display = '';
        CATEGORIES[currentCat].items.forEach(item => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'template-card';
          card.innerHTML = `
            <img src="${imagePath(currentCat, item.img)}" alt="${item.word}">
            <span>${item.word}</span>
          `;
          const img = card.querySelector('img');
          img.addEventListener('error', () => {
            img.outerHTML = `<div style="width:100%;aspect-ratio:1/1;display:grid;place-items:center;font-size:4rem;border-radius:14px;background:#F0F5F7;">${item.emoji}</div>`;
          });
          card.addEventListener('click', () => {
            playWord(currentCat, item);
            card.style.transform = 'scale(1.05)';
            setTimeout(() => card.style.transform = '', 200);
          });
          grid.appendChild(card);
        });
      }

      function renderContent(){
        if(isTea()){
          grid.style.display = 'none';
          teaCard.style.display = 'block';
          renderTeaCard();
        }else{
          renderGrid();
        }
      }

      btnHome.addEventListener('click', () => CF.app.closeActivity());

      renderTabs();
      renderContent();

      return {
        destroy(){ ctx.audio.stopAllAudio(); },
        applySettings(){}
      };
    }
  });
})();