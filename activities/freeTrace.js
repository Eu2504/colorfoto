(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const LETTERS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

  function imagePath(letter){
    return 'templates/letra-' + letter + '.png';
  }

  function loadImage(url){
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload  = () => resolve(img);
      img.onerror = () => reject(new Error('missing'));
      img.src = url;
    });
  }

  async function startTracing(letter){
    try{
      const img = await loadImage(imagePath(letter) + '?v=' + Date.now());
      const c  = document.createElement('canvas');
      c.width  = 1000; c.height = 1000;
      const cx = c.getContext('2d');
      cx.fillStyle = '#ffffff';
      cx.fillRect(0, 0, 1000, 1000);
      const scale = Math.min(1000/img.width, 1000/img.height);
      const dw = img.width  * scale;
      const dh = img.height * scale;
      cx.drawImage(img, (1000-dw)/2, (1000-dh)/2, dw, dh);
      CF.coloring.startWithLineSource(c, 'Letra ' + letter, 'letra-' + letter);
    }catch(e){
      CF.ui.showMessage('Trazo libre',
        'Aún no hay imagen para la letra ' + letter + '. Sube templates/letra-' + letter + '.png');
    }
  }

  CF.registerActivity({
    id:'freeTrace',
    title:'Trazo libre',
    emoji:'✏️',
    level:2,
    enabledByDefault:true,
    order:2,

    mount(root, ctx){
      root.innerHTML = `
        <div class="cf-screen active" id="ft-screen" style="overflow-y:auto;padding:22px 26px 40px;gap:18px;touch-action:pan-y;">
          <button class="home-float" id="ftHome" title="Inicio">🏠</button>
          <h1>Trazo <span>libre</span></h1>
          <p class="subtitle">Toca una letra para repasarla.</p>
          <div class="template-grid" id="ftGrid"></div>
        </div>
      `;

      const grid    = root.querySelector('#ftGrid');
      const btnHome = root.querySelector('#ftHome');

      LETTERS.forEach(letter => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'template-card';
        card.innerHTML = `
          <img src="${imagePath(letter)}" alt="Letra ${letter}">
          <span>${letter}</span>
        `;
        const img = card.querySelector('img');
        img.addEventListener('error', () => {
          img.outerHTML = `<div style="width:100%;aspect-ratio:1/1;display:grid;place-items:center;font-size:4.5rem;font-weight:900;color:#A9C6D8;background:#F0F5F7;border-radius:14px;">${letter}</div>`;
        });
        card.addEventListener('click', () => startTracing(letter));
        grid.appendChild(card);
      });

      btnHome.addEventListener('click', () => CF.app.closeActivity());

      return {
        destroy(){},
        applySettings(){}
      };
    }
  });
})();