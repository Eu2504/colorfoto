(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  // Orden de dificultad creciente: 3 letras → 4 letras
  const WORDS = [
    { word:'SOL',  emoji:'☀️', letter:'S' },
    { word:'PEZ',  emoji:'🐟', letter:'P' },
    { word:'LUNA', emoji:'🌙', letter:'L' },
    { word:'CASA', emoji:'🏠', letter:'C' },
    { word:'GATO', emoji:'🐱', letter:'G' },
    { word:'FLOR', emoji:'🌸', letter:'F' },
    { word:'TREN', emoji:'🚂', letter:'T' },
    { word:'MANO', emoji:'✋', letter:'M' },
    { word:'VACA', emoji:'🐄', letter:'V' },
    { word:'PATO', emoji:'🦆', letter:'P' }
  ];

  const POS_KEY = 'colorfoto_tea_word_pos';

  function shuffle(arr){
    const a = arr.slice();
    for(let i = a.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function scrambleWord(word){
    const arr = word.split('');
    let out; let tries = 0;
    do{
      out = shuffle(arr);
      tries++;
    }while(out.join('') === word && tries < 12);
    if(out.join('') === word && word.length > 1){
      out = arr.slice().reverse();
    }
    return out;
  }

  function getSavedPos(){
    if(!CF.settings.data.calmaTea) return 0;
    const v = parseInt(localStorage.getItem(POS_KEY) || '0', 10);
    return isNaN(v) ? 0 : Math.max(0, Math.min(WORDS.length - 1, v));
  }
  function savePos(i){
    if(!CF.settings.data.calmaTea) return;
    try{ localStorage.setItem(POS_KEY, String(i)); }catch(e){}
  }

  CF.registerActivity({
    id:'wordOrder',
    title:'Ordena letras',
    emoji:'🔤',
    level:4,
    enabledByDefault:true,
    order:4,

    mount(root, ctx){
      root.innerHTML = `
        <div class="quiz-activity">
          <div class="quiz-header">
            <h2>Ordena las letras</h2>
            <button class="home-float" id="woHome" title="Inicio">🏠</button>
          </div>
          <div class="quiz-card">
            <div class="tea-instruction" id="woInstr" style="position:static;margin-bottom:6px">Toca las letras en orden</div>
            <div class="quiz-image" id="woImage" title="Toca para escuchar">☀️</div>
            <div class="quiz-slots" id="woSlots"></div>
            <div class="quiz-letters" id="woLetters"></div>
            <div class="quiz-actions" id="woActions" style="margin-top:10px;display:none;gap:10px;">
              <button class="quiz-reset" id="woPrev" style="padding:12px 18px;">◀ Anterior</button>
              <button class="quiz-reset" id="woReset" style="padding:12px 18px;">🔄 Otra vez</button>
              <button class="quiz-reset" id="woNext" style="padding:12px 24px;background:#4CAF50;color:#fff;border-color:#4CAF50;font-weight:900;">Siguiente ▶</button>
            </div>
          </div>
        </div>
      `;

      const imageEl   = root.querySelector('#woImage');
      const slotsEl   = root.querySelector('#woSlots');
      const lettersEl = root.querySelector('#woLetters');
      const btnHome   = root.querySelector('#woHome');
      const instrEl   = root.querySelector('#woInstr');
      const actions   = root.querySelector('#woActions');
      const btnPrev   = root.querySelector('#woPrev');
      const btnReset  = root.querySelector('#woReset');
      const btnNext   = root.querySelector('#woNext');

      let index = getSavedPos();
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
          if(ctx.settings.data.calmaTea){
            ctx.audio.say('Toca la siguiente letra');
          }else{
            ctx.audio.playVoiceByKey('phrase:encourage').then(played => {
              if(!played) ctx.audio.say('vamos, tú puedes');
            });
          }
        }, Math.max(3, ctx.settings.data.idleSeconds) * 1000);
      }

      async function speakPrompt(item){
        const played = await ctx.audio.playVoiceByKey('prompt:wordOrder');
        if(!played) ctx.audio.say('Ordena las letras de ' + item.word);
      }

      function renderWord(){
        if(destroyed) return;
        locked = false;
        placed = 0;
        actions.style.display = 'none';
        currentItem = WORDS[index % WORDS.length];
        const word = currentItem.word;

        imageEl.textContent = currentItem.emoji;
        const img = new Image();
        img.alt = currentItem.word;
        img.onload  = () => { imageEl.replaceChildren(img); };
        img.onerror = () => {};
        img.src = 'templates/abecedario-' + currentItem.letter + '.png?v=' + Date.now();

        slotsEl.innerHTML = '';
        for(let i = 0; i < word.length; i++){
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

        instrEl.textContent = 'Toca las letras en orden: ' + word.charAt(0);
        resetIdle();
        setTimeout(() => {
          if(!destroyed) speakPrompt(currentItem);
        }, 350);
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
          slot.style.transform = 'scale(1.15)';
          setTimeout(() => slot.style.transform = '', 180);
          placed++;
          if(!ctx.settings.data.calmaTea) ctx.audio.playSfxTone(440 + placed * 40, 0.12, 0.05);

          if(placed === word.length){
            locked = true;
            if(!ctx.settings.data.calmaTea){
              ctx.audio.playSfxTone(523.25, 0.2, 0.06);
              setTimeout(() => ctx.audio.playSfxTone(659.25, 0.25, 0.06), 140);
            }
            const name = (ctx.settings.data.childName || '').trim();
            ctx.audio.protect(2500);
            const phrase = name
              ? ('Muy bien, ' + name + '. ' + word + '. ' + word)
              : ('Muy bien. ' + word + '. ' + word);
            ctx.audio.say(phrase);
            ctx.settings.addProgress('wordOrder', word);
            ctx.audio.vibrate(30);

            if(ctx.settings.data.calmaTea){
              actions.style.display = 'flex';
              instrEl.textContent = '¡Muy bien! Toca Siguiente ▶';
            }else{
              setTimeout(() => {
                index++;
                savePos(index);
                renderWord();
              }, 1600);
            }
          }else{
            // Pista visual: ilumina la siguiente letra que se busca
            const nextNeeded = word[placed];
            instrEl.textContent = 'Ahora la ' + nextNeeded;
          }
        }else{
          // En TEA: rechazo suave sin sonido negativo
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 400);
        }
      }

      btnReset.addEventListener('click', () => {
        if(locked || destroyed) return;
        placed = 0;
        slotsEl.querySelectorAll('.quiz-slot').forEach(s => {
          s.textContent = '';
          s.classList.remove('filled');
        });
        letterButtons.forEach(b => b.classList.remove('used'));
        instrEl.textContent = 'Toca las letras en orden: ' + currentItem.word.charAt(0);
        resetIdle();
      });

      btnPrev.addEventListener('click', () => {
        if(index === 0) return;
        index--;
        savePos(index);
        renderWord();
      });

      btnNext.addEventListener('click', () => {
        if(!locked) return;
        index++;
        savePos(index);
        renderWord();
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