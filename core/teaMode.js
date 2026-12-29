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
    body.calma-tea #teaFirstThen.show{ display: grid; }
    #teaFirstThen .box{
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      padding: 8px 12px; border-radius: 14px;
    }
    #teaFirstThen .box.first{ background: #EAF3F5; }
    #teaFirstThen .box.then{ background: #FFF4D6; }
    #teaFirstThen .lbl{ font-size: .78rem; color: #5b6568; font-weight: 800; text-transform: uppercase; letter-spacing: .04em; }
    #teaFirstThen .val{ font-size: 1rem; font-weight: 900; color: #2D3436; text-align: center; }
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
    body.calma-tea #teaSeeMore.show{ display: block; }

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

    /* Botón "Ya terminé" */
    .done-btn{
      position: absolute;
      left: 18px;
      bottom: 18px;
      padding: 14px 22px;
      border-radius: 999px;
      border: none;
      background: linear-gradient(135deg, #7CE38A 0%, #4CAF50 100%);
      color: #fff;
      font-weight: 900;
      font-size: 1rem;
      cursor: pointer;
      box-shadow: 0 6px 18px rgba(76,175,80,.45), 0 0 0 3px #fff;
      z-index: 30;
      display: none;
      align-items: center;
      gap: 8px;
    }
    body.calma-tea .done-btn{ display: flex; }
    .done-btn:active{ transform: scale(.95); }

    /* Flecha deshabilitada visualmente cuando no está lista */
    .next-arrow:not(.show){
      display: flex !important;
      opacity: .28;
      filter: grayscale(.7);
      pointer-events: none;
      animation: none !important;
    }

    /* Banner de instrucción en actividades */
    .tea-instruction{
      display: none;
      position: absolute;
      top: 14px; left: 50%;
      transform: translateX(-50%);
      background: rgba(255,255,255,.96);
      border: 2px solid #e3eaed;
      border-radius: 999px;
      padding: 8px 20px;
      font-weight: 800;
      font-size: .95rem;
      color: #2D3436;
      box-shadow: 0 3px 10px rgba(0,0,0,.1);
      z-index: 40;
      white-space: nowrap;
    }
    body.calma-tea .tea-instruction{ display: block; }

    /* Barra de progreso en Trazo libre y Abecedario */
    .tea-progress{
      display: none;
      width: min(420px, 90%);
      margin: 6px auto 0;
      background: #E3EAED;
      border-radius: 999px;
      height: 12px;
      overflow: hidden;
    }
    body.calma-tea .tea-progress{ display: block; }
    .tea-progress > div{
      height: 100%;
      background: linear-gradient(90deg, #4CAF50, #1976D2);
      width: 0%;
      transition: width .35s ease;
    }
    .tea-progress-text{
      display: none;
      text-align: center;
      font-weight: 800;
      color: #5b6568;
      font-size: .9rem;
      margin-top: 4px;
    }
    body.calma-tea .tea-progress-text{ display: block; }

    /* En TEA: ocultar "Mis dibujos" de la pantalla de plantillas */
    body.calma-tea #colSavedSection{ display: none !important; }

    /* En TEA: anillo de instrucción sobre la tarjeta */
    body.calma-tea .child-card{ position: relative; }
    body.calma-tea .child-card .title{ z-index: 2; }
  `;
  document.head.appendChild(style);

  /* ================== ESTADO ================== */
  let menuObserver = null;
  let timerInterval = null;
  let currentActivity = null;

  function isTea(){ return !!CF.settings.data.calmaTea; }

  /* ================== MENÚ SIMPLIFICADO ================== */
  function applyMenuChanges(){
    document.body.classList.toggle('calma-tea', isTea());

    const childMenu = $('childMenu');
    const menuScreen = $('menuScreen');
    if(!childMenu || !menuScreen) return;

    // Limpiar elementos previos
    ['teaGreeting','teaFirstThen','teaSeeMore'].forEach(id => {
      const old = $(id);
      if(old) old.remove();
    });

    // Saludo
    const name = (CF.settings.data.childName || '').trim();
    const greeting = document.createElement('div');
    greeting.id = 'teaGreeting';
    greeting.textContent = name ? ('Hola, ' + name + ' 👋') : '¡Hola! 👋';
    if(isTea()){
      const h1 = menuScreen.querySelector('h1');
      if(h1) h1.parentNode.insertBefore(greeting, h1.nextSibling);
    }

    // First-Then
    const ft = document.createElement('div');
    ft.id = 'teaFirstThen';
    const task = (CF.settings.data.firstThenTask || '').trim() || 'tu actividad';
    const reward = (CF.settings.data.firstThenReward || '').trim() || 'tu premio ⭐';
    ft.innerHTML = `
      <div class="box first"><span class="lbl">Primero</span><span class="val">${escapeHtml(task)}</span></div>
      <div class="arrow">→</div>
      <div class="box then"><span class="lbl">Después</span><span class="val">${escapeHtml(reward)}</span></div>
    `;
    if(isTea()) menuScreen.insertBefore(ft, childMenu);

    // Mostrar solo 3 tarjetas
    const cards = Array.from(childMenu.querySelectorAll('.child-card'));
    if(isTea() && CF.settings.data.teaShowOnlyThree && cards.length > 3){
      cards.forEach((c, i) => {
        c.style.display = (i < 3) ? '' : 'none';
      });
      const seeMore = document.createElement('button');
      seeMore.id = 'teaSeeMore';
      seeMore.textContent = 'Ver más actividades ▾';
      seeMore.addEventListener('click', () => {
        cards.forEach(c => c.style.display = '');
        seeMore.remove();
      });
      childMenu.parentNode.insertBefore(seeMore, childMenu.nextSibling);
    }else{
      cards.forEach(c => c.style.display = '');
    }
  }

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, ch => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    })[ch]);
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

  /* ================== WRAP CF.app PARA FIRST-THEN ================== */
  function wrapApp(){
    if(!CF.app || CF.app.__teaWrapped) return;
    if(typeof CF.app.openActivity === 'function' && !CF.app.openActivity.__teaWrapped){
      const orig = CF.app.openActivity.bind(CF.app);
      const wrapped = function(id){
        currentActivity = id;
        return orig(id);
      };
      wrapped.__teaWrapped = true;
      CF.app.openActivity = wrapped;
    }
    CF.app.__teaWrapped = true;
  }

  /* ================== OBSERVADORES ================== */
  function startObservers(){
    const menuScreen = $('menuScreen');
    if(menuScreen && !menuObserver){
      menuObserver = new MutationObserver(() => {
        if(menuScreen.classList.contains('active')) applyMenuChanges();
      });
      menuObserver.observe(menuScreen, {
        childList:true, subtree:true, attributes:true, attributeFilter:['class']
      });
      if(menuScreen.classList.contains('active')) applyMenuChanges();
    }

    // Botón de adulto: aplicar cambios cada vez que se cierra el panel
    const adultModal = $('adultPanelModal');
    if(adultModal && !adultModal.__teaObs){
      adultModal.__teaObs = true;
      const obs = new MutationObserver(() => {
        if(!adultModal.classList.contains('show')){
          applyMenuChanges();
          renderTimer();
          startTimerLoop();
          document.body.classList.toggle('calma-tea', isTea());
        }
      });
      obs.observe(adultModal, { attributes:true, attributeFilter:['class'] });
    }
  }

  /* ================== INIT ================== */
  function init(){
    document.body.classList.toggle('calma-tea', isTea());
    wrapApp();
    startObservers();
    applyMenuChanges();
    renderTimer();
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  }else{
    setTimeout(init, 100);
  }

  CF.teaMode = {
    isTea,
    refresh(){ applyMenuChanges(); renderTimer(); startTimerLoop(); },
    reapplyTimer(){ renderTimer(); startTimerLoop(); }
  };
})();