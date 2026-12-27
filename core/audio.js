(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  let audioCtx = null;
  let currentAudio = null;
  let musicInterval = null;
  let protectUntil = 0;       // ← ventana de protección anti-cancelación

  function init(){
    if(!audioCtx){
      try{ audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){}
    }
    if(audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
  }

  function playTone(freq, duration, vol){
    if(!audioCtx) return;
    try{
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = audioCtx.currentTime;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol || 0.08, t + 0.02);
      gain.gain.linearRampToValueAtTime(0, t + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + duration + 0.05);
    }catch(e){}
  }

  function playSfxTone(freq, duration, vol){
    if(!CF.settings.data.sfx) return;
    playTone(freq, duration, vol);
  }

  function startMusic(){
    if(musicInterval) return;
    init();
    const tick = () => {
      if(!CF.settings.data.music) return;
      playTone(220, 2.4, 0.010);
      playTone(330, 2.4, 0.010);
    };
    tick();
    musicInterval = setInterval(tick, 4000);
  }

  function stopMusic(){
    if(musicInterval){ clearInterval(musicInterval); musicInterval = null; }
  }

  function stopAllAudio(){
    if(Date.now() < protectUntil) return;   // protegido: no cancela nada
    if(currentAudio){
      try{ currentAudio.pause(); currentAudio.currentTime = 0; }catch(e){}
      currentAudio = null;
    }
    if('speechSynthesis' in window){
      try{ window.speechSynthesis.cancel(); }catch(e){}
    }
  }

  function say(text, force){
    if(!CF.settings.data.voice && !force) return;
    if(!('speechSynthesis' in window)) return;
    try{
      if(Date.now() >= protectUntil) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-ES'; u.rate = 0.85; u.pitch = 1.05; u.volume = 0.9;
      window.speechSynthesis.speak(u);
    }catch(e){}
  }

  async function playVoiceByKey(key, force){
    if(!CF.settings.data.voice && !force) return false;
    const blob = await CF.storage.dbGet('voices', key);
    if(!blob) return false;
    if(Date.now() >= protectUntil) stopAllAudio();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      URL.revokeObjectURL(url);
      if(currentAudio === audio) currentAudio = null;
    };
    audio.onerror = () => URL.revokeObjectURL(url);
    try{ await audio.play(); return true; }catch(e){ URL.revokeObjectURL(url); return false; }
  }

  function vibrate(ms){
    if(CF.settings.data.vibrate === false) return;
    if('vibrate' in navigator){
      try{ navigator.vibrate(ms || 30); }catch(e){}
    }
  }

  function protect(ms){ protectUntil = Date.now() + (ms || 3000); }

  CF.audio = { init, playTone, playSfxTone, startMusic, stopMusic, stopAllAudio, say, playVoiceByKey, vibrate, protect };
})();
