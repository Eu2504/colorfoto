(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  const $ = id => document.getElementById(id);

  const menuScreen = $('menuScreen');
  const activityRoot = $('activityRoot');
  const childMenu = $('childMenu');

  let currentInstance = null;
  let currentActivityId = null;

  function buildMenu(){
    childMenu.innerHTML = '';
    const list = Object.keys(CF.activities)
      .map(id => CF.activities[id])
      .sort((a,b) => (a.order || 99) - (b.order || 99));

    let shown = 0;
    list.forEach(def => {
      const enabled = CF.settings.data.enabledActivities[def.id] !== false;
      if(!enabled) return;
      shown++;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'child-card';
      card.innerHTML = `
        <div class="emoji">${def.emoji || '🎲'}</div>
        <div class="title">${def.title}</div>
      `;
      card.addEventListener('click', () => openActivity(def.id));
      childMenu.appendChild(card);
    });

    if(shown === 0){
      const p = document.createElement('p');
      p.textContent = 'Pide a un adulto que active una actividad en ⚙️.';
      p.style.color = '#5b6568';
      childMenu.appendChild(p);
    }
  }

  function refreshMenu(){
    buildMenu();
  }

  function openActivity(id){
    const def = CF.activities[id];
    if(!def) return null;

    if(currentActivityId === id && currentInstance){
      return currentInstance;
    }

    if(currentInstance && currentInstance.destroy){
      currentInstance.destroy();
    }
    currentInstance = null;
    currentActivityId = null;

    activityRoot.innerHTML = '';
    activityRoot.classList.add('active');
    menuScreen.classList.remove('active');

    const inst = def.mount(activityRoot, CF.ctx);
    currentInstance = inst;
    currentActivityId = id;

    if(inst && inst.applySettings) inst.applySettings();
    return inst;
  }

  function closeActivity(){
    if(currentInstance && currentInstance.destroy){
      currentInstance.destroy();
    }
    currentInstance = null;
    currentActivityId = null;
    activityRoot.innerHTML = '';
    activityRoot.classList.remove('active');
    menuScreen.classList.add('active');
    refreshMenu();
  }

  function applySettings(){
    document.body.classList.toggle('reduce-motion', !!CF.settings.data.reduceMotion);
    if(CF.settings.data.music) CF.audio.startMusic(); else CF.audio.stopMusic();
    if(currentInstance && currentInstance.applySettings){
      currentInstance.applySettings();
    }
  }

  CF.app = {
    openActivity,
    closeActivity,
    refreshMenu,
    applySettings,
    getActiveInstance: () => currentInstance,
    getActiveActivityId: () => currentActivityId
  };

  CF.ctx = {
    storage: CF.storage,
    settings: CF.settings,
    audio: CF.audio,
    ui: CF.ui,
    openActivity,
    closeActivity,
    refreshMenu,
    getActiveInstance: () => currentInstance,
    getActiveActivityId: () => currentActivityId
  };

  async function init(){
    CF.settings.loadSettings();
    CF.settings.loadProgress();
    await CF.storage.initDB();
    CF.adult.init();
    buildMenu();
    applySettings();
    menuScreen.classList.add('active');
    activityRoot.classList.remove('active');

    if('serviceWorker' in navigator){
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(()=>{});
      });
    }

    document.addEventListener('contextmenu', e => e.preventDefault());
  }

  CF.app.init = init;
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  }else{
    init();
  }
})();