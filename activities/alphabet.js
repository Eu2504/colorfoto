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
    { letter:'Ñ', word:'Ñandú',     emoji:'🦤' },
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

  function shuffle(arr){
    const a = arr.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }

  CF.registerActivity({
    id:'alphabet',
    title:'Abecedario',
    emoji:'🔤',
    level:3,
    enabledByDefault:true,
    order:2,

    mount(root, ctx){
      root.innerHTML = `
        <div class="quiz-activity">
          <div class="quiz-header">
            <h2>Abecedario</h2>
            <button class="home-float" id="alphaHome" title="Inicio">🏠</button>
          </div>
          <div class="quiz-card">
            <div class="quiz-image" id="alphaImage" title="Toca para escuchar">🌳</div>
            <div class="quiz-word" id="alphaWord">?asa</div>
            <div class="quiz-options" id="alphaOptions"></div>
          </div>
        </div>
      `;

      const imageEl = root.querySelector('#alphaImage');
      const wordEl = root.querySelector('#alphaWord');
      const optionsEl = root.querySelector('#alphaOptions');
      const btnHome = root.querySelector('#alphaHome');

      let index = 0;
      let locked = false;
      let idleTimer = null;
      let destroyed = false;

      function resetIdle(){
        if(idleTimer) clearTimeout(idleTimer);
        idleTimer = null;
        if(destroyed) return;
        if(!ctx.settings.data.idleHelp) return;
        if(!ctx.settings.data.voice) return;
        idleTimer = setTimeout(() => {
          idleTimer = null;
          if(destroyed) return;
          ctx.audio.playVoiceByKey('phrase:encourage').then(played => {
            if(!played) ctx.audio.say('vamos, tu puedes');
          });
        }, Math.max(3, ctx.settings.data.idleSeconds) * 1000);
      }

      async function speakPrompt(item){
        const played = await ctx.audio.playVoiceByKey('prompt:alphabet');
        if(!played) ctx.audio.say(`¿Con qué letra empieza ${item.word}?`);
      }

            function render(){
        if(destroyed) return;
        locked = false;
        const item = LETTERS[index % LETTERS.length];

        // Imagen real si existe; emoji como respaldo
        imageEl.textContent = item.emoji;
        const img = new Image();
        img.alt = item.word;
        img.onload = () => { imageEl.replaceChildren(img); };
        img.onerror = () => { /* deja el emoji */ };
        img.src = 'templates/abecedario-' + item.letter + '.png?v=' + Date.now();

        // "_" en vez de "?" para que el niño no se confunda
        wordEl.textContent = '_' + item.word.slice(1);

        const correct = item.letter;
        const options = [correct];
        while(options.length < 3){
          const r = LETTERS[Math.floor(Math.random()*LETTERS.length)].letter;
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

        resetIdle();
        setTimeout(() => { if(!destroyed) speakPrompt(item); }, 350);
      }

      function choose(letter, item, btn){
        if(locked || destroyed) return;
        ctx.audio.init();
        resetIdle();

        if(letter === item.letter){
          locked = true;
          btn.classList.add('correct');
          ctx.audio.playSfxTone(523.25, 0.2, 0.06);
          setTimeout(() => ctx.audio.playSfxTone(659.25, 0.25, 0.06), 140);
          ctx.audio.say(`Muy bien. ${item.letter} de ${item.word}`);
          ctx.settings.addProgress('alphabet', item.letter);
          ctx.audio.vibrate(30);
          setTimeout(() => {
            index++;
            render();
          }, 1500);
        }else{
          btn.classList.add('wrong');
          ctx.audio.say('Inténtalo otra vez');
          setTimeout(() => btn.classList.remove('wrong'), 600);
        }
      }

      imageEl.addEventListener('click', () => {
        if(destroyed) return;
        const item = LETTERS[index % LETTERS.length];
        speakPrompt(item);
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