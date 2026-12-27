(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  const $ = id => document.getElementById(id);

  function showToast(text){
    const el = $('toast');
    if(!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function showMessage(title, text){
    const m = $('messageModal');
    if(!m) return;
    $('messageTitle').textContent = title;
    $('messageText').textContent = text;
    m.classList.add('show');
  }

  let confirmResolver = null;
  function askConfirm(title, text, okLabel, cancelLabel){
    const m = $('confirmModal');
    $('confirmTitle').textContent = title;
    $('confirmText').textContent = text;
    $('confirmOk').textContent = okLabel || 'Sí';
    $('confirmCancel').textContent = cancelLabel || 'Cancelar';
    m.classList.add('show');
    return new Promise(resolve => { confirmResolver = resolve; });
  }

  function resolveConfirm(value){
    const m = $('confirmModal');
    m.classList.remove('show');
    if(confirmResolver){
      const r = confirmResolver;
      confirmResolver = null;
      r(value);
    }
  }

  function init(){
    const msg = $('messageModal');
    if(msg){
      $('messageOk').addEventListener('click', () => msg.classList.remove('show'));
      msg.addEventListener('click', e => { if(e.target === msg) msg.classList.remove('show'); });
    }
    const conf = $('confirmModal');
    if(conf){
      $('confirmOk').addEventListener('click', () => resolveConfirm(true));
      $('confirmCancel').addEventListener('click', () => resolveConfirm(false));
      conf.addEventListener('click', e => { if(e.target === conf) resolveConfirm(false); });
    }
  }

  CF.ui = { showToast, showMessage, askConfirm, init };
})();