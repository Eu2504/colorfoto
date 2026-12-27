(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

    const WORDS = [
    { word:'SOL',   emoji:'☀️', letter:'S' },
    { word:'PEZ',   emoji:'🐟', letter:'P' },
    { word:'LUNA',  emoji:'🌙', letter:'L' },
    { word:'CASA',  emoji:'🏠', letter:'C' },
    { word:'GATO',  emoji:'🐱', letter:'G' },
    { word:'FLOR',  emoji:'🌸', letter:'F' },
    { word:'TREN',  emoji:'🚂', letter:'T' },
    { word:'VACA',  emoji:'🐄', letter:'V' },
    { word:'MANO',  emoji:'✋', letter:'M' },
    { word:'PATO',  emoji:'🦆', letter:'P' }
  ];

  function shuffle(arr){
    const a = arr.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }

  function scrambleWord(word){
    const arr = word.split('');
    let out;
    let tries = 0;
    do{
      out = shuffle(arr);
      tries++;
    }while(out.join('') === word && tries < 12);
    if(out.join('') === word && word.length > 1){
      out = arr.slice().reverse();
    }
    return out;
  }

  CF.registerActivity({
    id:'wordOrder',
    title:'Ordena letras',
    emoji:'🔤',
    level:4,
    enabledByDefault:true,
    order:3,

    mount(root, ctx){
      root.innerHTML = `
        <div class="quiz-activity">
          <div class="quiz-header">
            <h2>Ordena las letras</h2>
            <button class="home-float" id="woHome" title="Inicio">🏠</button>
          </div>
          <div class="quiz-card">
            <div class="quiz-image" id="woImage">☀️</div>
            <div class="quiz-slots" id="woSlots"></div>
            <div class="quiz-letters" id="woLetters"></div>
            <button class="quiz-reset" id="woReset">🔄 Otra vez</button>
          </div>
        </div>
      `;

      const imageEl = root.querySelector('#woImage');
      const slotsEl = root.querySelector('#woSlots');
      const lettersEl = root.querySelector('#woLetters');
      const resetBtn = root.querySelector('#woReset');
      const btnHome = root.querySelector('#woHome');

      let index = 0;
      let placed = 0;
      let locked = false;
      let idleTimer = null;
      let destroyed = false;
      let currentItem = WORDS[0];
      let letterButtons = [];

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
        const played = await ctx.audio.playVoiceByKey('prompt:wordOrder');
        if(!played) ctx.audio.say(`Ordena las letras de ${item.word}`);
      }

      function renderWord(){
        if(destroyed) return;
        locked = false;
        placed = 0;
        currentItem = WORDS[index % WORDS.length];
        const word = currentItem.word;

        imageEl.textContent = currentItem.emoji;
        const img = new Image();
        img.alt = currentItem.word;
        img.onload  = () => { imageEl.replaceChildren(img); };
        img.onerror = () => { /* deja el emoji */ };
        img.src = 'templates/abecedario-' + currentItem.letter + '.png?v=' + Date.now();

        slotsEl.innerHTML = '';
        for(let i=0; i<word.length; i++){
          const slot = document.createElement('div');
          slot.className = 'quiz-slot';
          slotsEl.appendChild(slot);
        }

        lettersEl.innerHTML = '';
        letterButtons = [];
        const scrambled = scrambleWord(word);
        scrambled.forEach((ch, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'quiz-letter';
          btn.textContent = ch;
          btn.dataset.char = ch;
          btn.dataset.index = String(i);
          btn.addEventListener('click', () => chooseLetter(btn));
          lettersEl.appendChild(btn);
          letterButtons.push(btn);
        });

        resetIdle();
        setTimeout(() => { if(!destroyed) speakPrompt(currentItem); }, 350);
      }

      function chooseLetter(btn){
        if(locked || destroyed) return;
        if(btn.classList.contains('used')) return;
        ctx.audio.init();
        resetIdle();

        const word = currentItem.word;
        const ch = btn.dataset.char;

        if(ch === word[placed]){
          btn.classList.add('used');
          const slot = slotsEl.children[placed];
          slot.textContent = ch;
          slot.classList.add('filled');
          placed++;
          ctx.audio.playSfxTone(440 + placed*40, 0.12, 0.05);

          if(placed === word.length){
            locked = true;
            ctx.audio.playSfxTone(523.25, 0.2, 0.06);
            setTimeout(() => ctx.audio.playSfxTone(659.25, 0.25, 0.06), 140);
            ctx.audio.say(`Muy bien, formaste ${word}`);
            ctx.settings.addProgress('wordOrder', word);
            ctx.audio.vibrate(30);
            setTimeout(() => {
              index++;
              renderWord();
            }, 1600);
          }
        }else{
          btn.classList.add('wrong');
          ctx.audio.say('Inténtalo otra vez');
          setTimeout(() => btn.classList.remove('wrong'), 600);
        }
      }

      resetBtn.addEventListener('click', () => {
        if(locked || destroyed) return;
        placed = 0;
        slotsEl.querySelectorAll('.quiz-slot').forEach(s => {
          s.textContent = '';
          s.classList.remove('filled');
        });
        letterButtons.forEach(b => b.classList.remove('used'));
        resetIdle();
      });

      imageEl.addEventListener('click', () => {
        if(destroyed) return;
        speakPrompt(currentItem);
      });

      btnHome.addEventListener('click', () => CF.app.closeActivity());

      renderWord();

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