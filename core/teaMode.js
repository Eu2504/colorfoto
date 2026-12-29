(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  const $ = id => document.getElementById(id);

  /* ================== ESTILOS ================== */
  const style = document.createElement('style');
  style.textContent = `
    body.calma-tea .child-card{ animation: none !important; }
    body.calma-tea .child-card:hover{ border-color: #e3eaed; }
    body.calma-tea #mascot{ animation: none !important; }
    body.calma-tea #menuScreen{ background: #F7F3EA !important; }

    #teaGreeting{
      font-size: clamp(1.2rem, 3vw, 1.6rem);
      font-weight: 800;
      color: #2D3436;
      margin: -6px 0 6px;
    }

    #teaFirstThen{
      display: none;
      width: min(760px, 96%);
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 14px;
      background: #fff;
      border: 3px solid #e3eaed;
      border-radius: 22px;
      padding: 14px 18px;
      margin: 6px 0 14px;
      box-shadow: 0 4px 12px rgba(45,52,54,.08);
    }
    #teaFirstThen.show{ display: grid; }
    #teaFirstThen .box{
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      padding: 8px 12px; border-radius: 14px;
    }
    #teaFirstThen .box.first{ background: #EAF3F5; }
    #teaFirstThen .box.then{ background: #FFF4D6; }
    #teaFirstThen .lbl{
      font-size: .78rem; color: #5b6568; font-weight: 800;
      text-transform: uppercase; letter-spacing: .04em;
    }
    #teaFirstThen .val{
      font-size: 1rem; font-weight: 900; color: #2D3436; text-align: center;
    }
    #teaFirstThen .arrow{ font-size: 1.4rem; color: #A9C6D8; font-weight: 900; }

    #teaSeeMore{
      display: none;
      margin: 14px auto 0;
      padding: 14px 24px;
      border-radius: 16px;
      border: 2px solid var(--line);
      background: #fff;
      font-weight: 800;
      font-size: 1rem;
      cursor: pointer;
    }

    #teaTimer{
      position: fixed;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      display: none;
      align-items: center;
      gap: 10px;
      background: rgba(255,255,255,.92);
      border: 2px solid #e3eaed;
      border-radius: 999px;
      padding: 6px 14px 6px 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,.1);
      z-index: 500;
      font-weight: 800;
      font-size: .95rem;
      color: #2D3436;
    }
    #teaTimer.show{ display: flex; }
    #teaTimer .ring{ width: 32px; height: 32px; transform: rotate(-90deg); }
    #teaTimer .ring circle{ fill: none; stroke-width: 6; }
    #teaTimer .bgc{ stroke: #e3eaed; }
    #teaTimer .fgc{ stroke: #4CAF50; transition: stroke-dashoffset .4s linear; }
    #teaTimer.ending .fgc{ stroke: #FB8C00; }
  `;
  document.head.appendChild(style);

  /* ================== ESTADO ================== */
  let menuObserver = null;
  let timerInterval = null;
  let applying = false;
  let applyScheduled = false;
  let seeMoreExpanded = false;
  let lastTeaState = null;
  let bootTested = false;
  let currentActivity = null;

  function isTea(){ return !!CF.settings.data.calmaTea; }

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, ch => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    })[ch]);
  }

  function scheduleApply(){
    if(applyScheduled) return;
    applyScheduled = true;
    requestAnimationFrame(() => {
      applyScheduled = false;
      applyMenuChanges();
    });
  }

  function hideLoader(){
    const loader = $('bootLoader');
    if(loader && !loader.classList.contains('hide')){
      loader.classList.add('hide');
      setTimeout(() => { if(loader.parentNode) loader.remove(); }, 400);
    }
  }

  /* ================== MENÚ: idempotente ================== */
  function applyMenuChanges(){
    if(applying) return;
    applying = true;
    try{
      const tea = isTea();
      if(tea !== lastTeaState){
        seeMoreExpanded = false;
        lastTeaState = tea;
      }
      document.body.classList.toggle('calma-tea', tea);

      const childMenu = $('childMenu');
      const menuScreen = $('menuScreen');
      if(!childMenu || !menuScreen) return;

      /* ---- Greeting ---- */
      let greeting = $('teaGreeting');
      if(tea){
        if(!greeting){
          greeting = document.createElement('div');
          greeting.id = 'teaGreeting';
          const h1 = menuScreen.querySelector('h1');
          if(h1 && h1.parentNode) h1.parentNode.insertBefore(greeting, h1.nextSibling);
        }
        const name = (CF.settings.data.childName || '').trim();
        const txt = name ? ('Hola, ' + name + ' 👋') : '¡Hola! 👋';
        if(greeting.textContent !== txt) greeting.textContent = txt;
        greeting.style.display = '';
      }else if(greeting){
        greeting.style.display = 'none';
      }

      /* ---- First-Then ---- */
      let ft = $('teaFirstThen');
      if(tea){
        if(!ft){
          ft = document.createElement('div');
          ft.id = 'teaFirstThen';
          menuScreen.insertBefore(ft, childMenu);
        }
        const task = (CF.settings.data.firstThenTask || '').trim() || 'tu actividad';
        const reward = (CF.settings.data.firstThenReward || '').trim() || 'tu premio ⭐';
        const key = task + '||' + reward;
        if(ft.__key !== key){
          ft.innerHTML = `
            <div class="box first"><span class="lbl">Primero</span><span class="val">${escapeHtml(task)}</span></div>
            <div class="arrow">→</div>
            <div class="box then"><span class="lbl">Después</span><span class="val">${escapeHtml(reward)}</span></div>
          `;
          ft.__key = key;
        }
        ft.classList.add('show');
      }else if(ft){
        ft.classList.remove('show');
      }

      /* ---- Tarjetas visibles ---- */
      const cards = Array.from(childMenu.querySelectorAll('.child-card'));
      if(cards.length > 0) hideLoader();

      const shouldCollapse =
        tea && CF.settings.data.teaShowOnlyThree &&
        cards.length > 3 && !seeMoreExpanded;

      if(shouldCollapse){
        cards.forEach((c, i) => { c.style.display = (i < 3) ? '' : 'none'; });
        let seeMore = $('teaSeeMore');
        if(!seeMore){
          seeMore = document.createElement('button');
          seeMore.id = 'teaSeeMore';
          seeMore.type = 'button';
          seeMore.textContent = 'Ver más actividades ▾';
          seeMore.addEventListener('click', () => {
            seeMoreExpanded = true;
            scheduleApply();
          });
          childMenu.parentNode.insertBefore(seeMore, childMenu.nextSibling);
        }
        seeMore.style.display = 'block';
      }else{
        cards.forEach(c => { c.style.display = ''; });
        const seeMore = $('teaSeeMore');
        if(seeMore) seeMore.style.display = 'none';
      }

      /* ---- Boot test (una vez) ---- */
      if(cards.length > 0 && !bootTested){
        bootTested = true;
        setTimeout(runBootTest, 600);
      }
    }finally{
      applying = false;
    }
  }

  /* ================== TIMER VISUAL ================== */
  function renderTimer(){
    let el = $('teaTimer');
    const minutes = Number(CF.settings.data.dailyTimerMinutes || 0);
    if(!minutes){ if(el) el.classList.remove('show'); return; }
    if(!el){
      el = document.createElement('div');
      el.id = 'teaTimer';
      el.innerHTML = `
        <svg class="ring" viewBox="0 0 36 36">
          <circle class="bgc" cx="18" cy="18" r="15"/>
          <circle class="fgc" cx="18" cy="18" r="15" stroke-dasharray="94.25" stroke-dashoffset="0"/>
        </svg>
        <span class="t">00:00</span>
      `;
      document.body.appendChild(el);
    }
    el.classList.add('show');
    startTimerLoop();
  }

  function startTimerLoop(){
    if(timerInterval) clearInterval(timerInterval);
    const totalSec = Number(CF.settings.data.dailyTimerMinutes || 0) * 60;
    if(!totalSec) return;

    const tick = () => {
      const el = $('teaTimer');
      if(!el) return;
      const used = CF.settings.getTodayUsage().seconds || 0;
      const remaining = Math.max(0, totalSec - used);
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      el.querySelector('.t').textContent =
        String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
      const fg = el.querySelector('.fgc');
      const pct = totalSec ? remaining / totalSec : 0;
      fg.style.strokeDashoffset = String(94.25 * (1 - pct));
      el.classList.toggle('ending', remaining <= 60);
    };
    tick();
    timerInterval = setInterval(tick, 1000);
  }

  /* ================== WRAP CF.app ================== */
  function wrapApp(){
    if(!CF.app) return;
    if(typeof CF.app.openActivity === 'function' && !CF.app.openActivity.__teaWrapped){
      const orig = CF.app.openActivity.bind(CF.app);
      const wrapped = function(id){
        currentActivity = id;
        return orig(id);
      };
      wrapped.__teaWrapped = true;
      CF.app.openActivity = wrapped;
    }
  }

  /* ================== OBSERVADOR (sin loop) ================== */
  function startObservers(){
    const menuScreen = $('menuScreen');
    const childMenu  = $('childMenu');
    if(!menuScreen) return;

    if(menuObserver) menuObserver.disconnect();

    menuObserver = new MutationObserver((mutations) => {
      if(applying) return;
      // Solo reaccionamos a:
      //  - class de menuScreen (para detectar cuando vuelve a estar activo)
      //  - childList dentro de #childMenu (cuando app.js añade las tarjetas)
      let relevant = false;
      for(const m of mutations){
        if(m.type === 'attributes' && m.target === menuScreen && m.attributeName === 'class'){
          relevant = true; break;
        }
        if(m.type === 'childList' && childMenu && m.target === childMenu){
          relevant = true; break;
        }
      }
      if(relevant) scheduleApply();
    });

    menuObserver.observe(menuScreen, { attributes: true, attributeFilter: ['class'] });
    if(childMenu) menuObserver.observe(childMenu, { childList: true });

    // Adult panel: al cerrarlo puede haber cambiado calmaTea/teaShowOnlyThree
    const adultModal = $('adultPanelModal');
    if(adultModal && !adultModal.__teaObs){
      adultModal.__teaObs = true;
      const obs = new MutationObserver(() => {
        if(!adultModal.classList.contains('show')){
          scheduleApply();
          renderTimer();
          startTimerLoop();
        }
      });
      obs.observe(adultModal, { attributes: true, attributeFilter: ['class'] });
    }

    scheduleApply();
  }

  /* ================== BOOT TEST ================== */
  function runBootTest(){
    const report = { ok: true, items: [] };
    const add = (name, ok, detail) => {
      report.items.push({ name, ok, detail });
      if(!ok) report.ok = false;
    };

    const childMenu = $('childMenu');
    add('childMenu existe', !!childMenu);

    const cards = childMenu ? childMenu.querySelectorAll('.child-card') : [];
    add('tarjetas renderizadas', cards.length > 0, cards.length + ' tarjetas');

    if(isTea() && CF.settings.data.teaShowOnlyThree && cards.length > 3){
      const visible = Array.from(cards).filter(c => c.style.display !== 'none').length;
      add('solo 3 visibles en TEA', visible === 3, visible + ' visibles');

      const seeMore = $('teaSeeMore');
      add('botón Ver más existe', !!seeMore);

      if(seeMore){
        add('botón Ver más visible', seeMore.style.display !== 'none');
      }
    }

    if(!report.ok) console.warn('[BootTest] FALLÓ:', report);
    else console.log('[BootTest] OK:', report);
    return report;
  }

  /* ================== INIT ================== */
  function init(){
    document.body.classList.toggle('calma-tea', isTea());
    wrapApp();
    startObservers();
    applyMenuChanges();
    renderTimer();

    // Fallback: si en 6s no hay tarjetas, mostrar botón recargar
    setTimeout(() => {
      const loader = $('bootLoader');
      const childMenu = $('childMenu');
      if(loader && (!childMenu || childMenu.querySelectorAll('.child-card').length === 0)){
        loader.innerHTML =
          '<div style="text-align:center">' +
          '<p style="margin:0 0 12px">No se pudo cargar</p>' +
          '<button onclick="location.reload()" style="padding:12px 22px;border-radius:12px;border:2px solid #cdd8dc;background:#fff;font-weight:800;cursor:pointer;font-size:1rem;">Recargar</button>' +
          '</div>';
      }
    }, 6000);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  }else{
    setTimeout(init, 100);
  }

  CF.teaMode = {
    isTea,
    refresh(){ scheduleApply(); renderTimer(); startTimerLoop(); },
    reapplyTimer(){ renderTimer(); startTimerLoop(); },
    bootTest: runBootTest
  };
})();