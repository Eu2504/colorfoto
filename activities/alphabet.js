(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const LETTERS = [
    { letter:'A', word:'Avión',     emoji:'✈️' },
    { letter:'B', word:'Barco',     emoji:'⛵' },
    { letter:'C', word:'Casa',      emoji:'🏠' },
    { letter:'D', word:'Dado',      emoji:'🎲' },
    { letter:'E', word:'Elefante',  emoji:'🐘' },
    { letter:'F', word:'Flor',      emoji:'🌸' },
    { letter:'G', word:'Gato',      emoji:'🐱' },
    { letter:'H', word:'Helado',    emoji:'🍦' },
    { letter:'I', word:'Isla',      emoji:'🏝️' },
    { letter:'J', word:'Jirafa',    emoji:'🦒' },
    { letter:'K', word:'Koala',     emoji:'🐨' },
    { letter:'L', word:'Luna',      emoji:'🌙' },
    { letter:'M', word:'Manzana',   emoji:'🍎' },
    { letter:'N', word:'Nube',      emoji:'☁️' },
    { letter:'Ñ', word:'Ñame',      emoji:'🥔' },
    { letter:'O', word:'Ojo',       emoji:'👁️' },
    { letter:'P', word:'Pez',       emoji:'🐟' },
    { letter:'Q', word:'Queso',     emoji:'🧀' },
    { letter:'R', word:'Ratón',     emoji:'🐭' },
    { letter:'S', word:'Sol',       emoji:'☀️' },
    { letter:'T', word:'Tren',      emoji:'🚂' },
    { letter:'U', word:'Uva',       emoji:'🍇' },
    { letter:'V', word:'Vaca',      emoji:'🐄' },
    { letter:'W', word:'Wafle',     emoji:'🧇' },
    { letter:'X', word:'Xilófono',  emoji:'🎼' },
    { letter:'Y', word:'Yate',      emoji:'🛥️' },
    { letter:'Z', word:'Zorro',     emoji:'🦊' }
  ];

  const POS_KEY = 'colorfoto_tea_alpha_pos';
  const STREAK_KEY = 'colorfoto_tea_alpha_streak';

  function shuffle(arr){
    const a = arr.slice();
    for(let i = a.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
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
  function getStreak(){
    if(!CF.settings.data.calmaTea) return 0;
    const v = parseInt(localStorage.getItem(STREAK_KEY) || '0', 10);
    return isNaN(v) ? 0 : v;
  }
  function setStreak(n){
    if(!CF.settings.data.calmaTea) return;
    try{ localStorage.setItem(STREAK_KEY, String(n)); }catch(e){}
  }

  CF.registerActivity({
    id:'alphabet',
    title:'Abecedario',
    emoji:'🔤',
    level:3,
    enabledByDefault:true,
    order:3,

    mount(root, ctx){
      root.innerHTML = `
        <div class="quiz-activity">
          <div class="quiz-header">
            <h2>Abecedario</h2>
            <button class="home-float" id="alphaHome" title="Inicio">🏠</button>
          </div>
          <div class="quiz-card">
            <div class="tea-instruction" id="alphaInstr" style="position:static;margin-bottom:6px">Toca la letra correcta</div>
            <div class="quiz-image" id="alphaImage" title="Toca para escuchar">🌳</div>
            <div class="quiz-word" id="alphaWord" style="font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif;">Avión</div>
            <div class="quiz-options" id="alphaOptions"></div>
            <div class="quiz-streak" id="alphaStreak" style="display:none;font-weight:800;color:#43A047;font-size:1rem;"></div>
            <div class="quiz-actions" id="alphaActions" style="margin-top:10px;display:none;gap:10px;">
              <button class="quiz-reset" id="alphaRepeat" style="padding:12px 18px;">🔊 Repetir</button>
              <button class="quiz-reset" id="alphaNext" style="padding:12px 24px;background:#4CAF50;color:#fff;border-color:#4CAF50;font-weight:900;">Siguiente ▶</button>
            </div>
          </div>
        </div>
      `;

      const imageEl   = root.querySelector('#alphaImage');
      const wordEl    = root.querySelector('#alphaWord');
      const optionsEl = root.querySelector('#alphaOptions');
      const btnHome   = root.querySelector('#alphaHome');
      const instrEl   = root.querySelector('#alphaInstr');
      const streakEl  = root.querySelector('#alphaStreak');
      const actions   = root.querySelector('#alphaActions');
      const btnRepeat = root.querySelector('#alphaRepeat');
      const btnNext   = root.querySelector('#alphaNext');

      let index = getSavedPos();
      let locked = false;
      let idleTimer = null;
      let destroyed = false;
      let currentItem = null;

      function resetIdle(){
        if(idleTimer) clearTimeout(idleTimer);
        idleTimer = null;
        if(destroyed) return;
        if(!ctx.settings.data.idleHelp) return;
        if(!ctx.settings.data.voice) return;
        idleTimer = setTimeout(() => {
          idleTimer = null;
          if(destroyed) return;
          const s = CF.settings.data;
          if(s.calmaTea && currentItem){
            ctx.audio.say('Toca la ' + currentItem.letter);
          }else{
            ctx.audio.playVoiceByKey('phrase:encourage').then(played => {
              if(!played) ctx.audio.say('vamos, tú puedes');
            });
          }
        }, Math.max(3, ctx.settings.data.idleSeconds) * 1000);
      }

      async function speakPrompt(item){
        const played = await ctx.audio.playVoiceByKey('prompt:alphabet');
        if(!played) ctx.audio.say('¿Con qué letra empieza ' + item.word + '?');
      }

      function optionsCount(){
        if(!ctx.settings.data.calmaTea) return 3;
        return Math.max(2, Math.min(4, Number(ctx.settings.data.teaOptionsLevel || 2)));
      }

      function render(){
        if(destroyed) return;
        locked = false;
        actions.style.display = 'none';
        streakEl.style.display = 'none';
        currentItem = LETTERS[index % LETTERS.length];
        const item = currentItem;

        // Imagen
        imageEl.textContent = item.emoji;
        const img = new Image();
        img.alt = item.word;
        img.onload  = () => { imageEl.replaceChildren(img); };
        img.onerror = () => {};
        img.src = 'templates/abecedario-' + item.letter + '.png?v=' + Date.now();

        // Palabra completa con letra inicial destacada
        wordEl.innerHTML = '<span style="color:#E53935;font-weight:900;">' + item.letter + '</span>' +
                           item.word.slice(1);
        wordEl.classList.remove('completed');

        // Opciones
        const n = optionsCount();
        const options = [item.letter];
        while(options.length < n){
          const r = LETTERS[Math.floor(Math.random() * LETTERS.length)].letter;
          if(!options.includes(r)) options.push(r);
        }
        optionsEl.innerHTML = '';
        shuffle(options).forEach(letter => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'quiz-option';
          btn.textContent = letter;
          btn.addEventListener('click', () => choose(letter, item, btn));
          optionsEl.appendChild(btn);
        });

        // En TEA: la imagen grande es la guía principal, no llenar de opciones al instante
        instrEl.textContent = '¿Con qué letra empieza?';

        resetIdle();
        setTimeout(() => {
          if(!destroyed) speakPrompt(item);
        }, 350);
      }

      function choose(letter, item, btn){
        if(locked || destroyed) return;
        ctx.audio.init();
        resetIdle();

        if(letter === item.letter){
          locked = true;
          btn.classList.add('correct');

          // Completar la palabra
          wordEl.innerHTML = '<span style="color:#43A047;font-weight:900;">' + item.letter + '</span>' + item.word.slice(1);
          wordEl.classList.add('completed');

          // Racha (solo TEA)
          if(ctx.settings.data.calmaTea){
            const streak = getStreak() + 1;
            setStreak(streak);
            if(streak >= 3){
              streakEl.textContent = '✓ ' + streak + ' seguidas';
              streakEl.style.display = 'block';
            }
          }

          ctx.audio.protect(2500);
          if(!ctx.settings.data.calmaTea){
            ctx.audio.playSfxTone(523.25, 0.2, 0.06);
            setTimeout(() => ctx.audio.playSfxTone(659.25, 0.25, 0.06), 140);
          }
          const name = (ctx.settings.data.childName || '').trim();
          const phrase = name
            ? ('Muy bien, ' + name + '. ' + item.letter + ' de ' + item.word)
            : ('Muy bien. ' + item.letter + ' de ' + item.word);
          ctx.audio.say(phrase);
          ctx.settings.addProgress('alphabet', item.letter);
          ctx.audio.vibrate(30);

          // En TEA: esperar a que el niño toque "Siguiente". En no-TEA: auto-avance
          if(ctx.settings.data.calmaTea){
            actions.style.display = 'flex';
            // Desaparecer las opciones incorrectas
            optionsEl.querySelectorAll('.quiz-option').forEach(b => {
              if(b !== btn) b.classList.add('used');
            });
            instrEl.textContent = '¡Muy bien! Toca Siguiente ▶';
          }else{
            setTimeout(() => {
              wordEl.classList.remove('completed');
              index++;
              savePos(index);
              render();
            }, 1600);
          }
        }else{
          btn.classList.add('wrong');
          // En TEA: opción incorrecta desaparece silenciosamente
          if(ctx.settings.data.calmaTea){
            setTimeout(() => {
              btn.classList.add('used');
              btn.classList.remove('wrong');
            }, 400);
          }else{
            ctx.audio.say('Inténtalo otra vez');
            setTimeout(() => btn.classList.remove('wrong'), 600);
          }
        }
      }

      function advance(){
        wordEl.classList.remove('completed');
        index++;
        savePos(index);
        render();
      }

      imageEl.addEventListener('click', () => {
        if(destroyed || !currentItem) return;
        speakPrompt(currentItem);
      });

      btnRepeat.addEventListener('click', () => {
        if(destroyed || !currentItem) return;
        speakPrompt(currentItem);
      });

      btnNext.addEventListener('click', () => {
        if(!locked) return;
        advance();
      });

      btnHome.addEventListener('click', () => CF.app.closeActivity());

      render();

      return {
        destroy(){
          destroyed = true;
          if(idleTimer) clearTimeout(idleTimer);
          ctx.audio.stopAllAudio();
        },
        applySettings(){}
      };
    }
  });
})();