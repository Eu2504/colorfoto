(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  let audioCtx = null;
  let currentAudio = null;
  let musicInterval = null;
  let protectUntil = 0;

  function init(){
    if(!audioCtx){
      try{ audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){}
    }
    if(audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
  }

  function masterGain(){
    try{
      const mv = CF.settings && CF.settings.data ? CF.settings.data.masterVolume : 1;
      if(mv == null) return 1;
      return Math.max(0, Math.min(1, Number(mv)));
    }catch(e){ return 1; }
  }

  function playTone(freq, duration, vol){
    if(!audioCtx) return;
    try{
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = audioCtx.currentTime;
      const v = (vol || 0.08) * masterGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(v, t + 0.02);
      gain.gain.linearRampToValueAtTime(0, t + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + duration + 0.05);
    }catch(e){}
  }

    function playSfxTone(freq, duration, vol){
    if(!CF.settings.data.sfx) return;
    let v = vol || 0.08;
    if(CF.settings.data.calmaTea) v *= 0.55;
    playTone(freq, duration, v);
  }

  function playSfxBell(freq, duration, vol){
    if(!CF.settings.data.sfx || !audioCtx) return;
    try{
      const t = audioCtx.currentTime;
      const volume = (vol || 0.08) * masterGain();
      const partials = [
        { ratio:1, level:1, decay:1 },
        { ratio:2.01, level:0.32, decay:0.72 },
        { ratio:3.9, level:0.12, decay:0.48 }
      ];
      partials.forEach(partial => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq * partial.ratio;
        gain.gain.setValueAtTime(Math.max(0.0001, volume * partial.level), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration * partial.decay);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + duration * partial.decay + 0.02);
      });
    }catch(e){}
  }

  function startMusic(){
    if(musicInterval) return;
    init();
    const track = (CF.settings && CF.settings.data && CF.settings.data.musicTrack) || 'calm';
    if(track === 'none') return;
    const tick = () => {
      if(!CF.settings.data.music) return;
      if(track === 'birds'){
        playTone(880 + Math.random()*420, 0.35, 0.008);
        setTimeout(() => playTone(990 + Math.random()*500, 0.30, 0.007), 380);
        setTimeout(() => playTone(760 + Math.random()*300, 0.25, 0.006), 900);
      }else{
        playTone(220, 2.4, 0.010);
        playTone(330, 2.4, 0.010);
      }
    };
    tick();
    musicInterval = setInterval(tick, track === 'birds' ? 2600 : 4000);
  }

  function stopMusic(){
    if(musicInterval){ clearInterval(musicInterval); musicInterval = null; }
  }

  function stopAllAudio(){
    if(Date.now() < protectUntil) return;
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
      const s = CF.settings.data;
      u.lang = 'es-ES';
      u.rate = s.speechRate || 0.85;
      u.pitch = s.speechPitch || 1.05;
      u.volume = masterGain();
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
    audio.volume = masterGain();
    currentAudio = audio;
    audio.onended = () => {
      URL.revokeObjectURL(url);
      if(currentAudio === audio) currentAudio = null;
    };
    audio.onerror = () => URL.revokeObjectURL(url);
    try{ await audio.play(); return true; }catch(e){ URL.revokeObjectURL(url); return false; }
  }

  function vibrate(ms){
    if(!CF.settings.data.vibration) return;
    if(navigator.vibrate) navigator.vibrate(ms || 20);
  }

  function protect(ms){ protectUntil = Date.now() + (ms || 3000); }

  CF.audio = { init, playTone, playSfxTone, playSfxBell, startMusic, stopMusic, stopAllAudio, say, playVoiceByKey, vibrate, protect };
})();