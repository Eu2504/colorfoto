(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  const DEFAULT_SETTINGS = {
    voice: true,
    sfx: true,
    vibration: false,
    music: false,
    idleHelp: true,
    idleSeconds: 5,
    threshold: 0.90,
    paletteCount: 12,
    brushSize: 28,
    paletteSide: 'right',
    flatCrayons: false,
    reduceMotion: false,
    enabledActivities: {
      coloring: true, freeTrace: true, alphabet: true,
      wordOrder: true, bubbles: true, vocabulary: true
    },
    /* --- Ajustes generales --- */
    masterVolume: 0.9,
    speechRate: 0.85,
    speechPitch: 1.05,
    musicTrack: 'calm',
    celebrationSeconds: 3,
    daltonic: false,
    fontScale: 'normal',
    palmThreshold: 45,
    autosave: true,
    confirmExit: false,
    resumePosition: false,
    childName: '',
    mascot: 'panda',
    menuTheme: 'cream',
    adultPin: '',
    dailyLimitMinutes: 0,
    kioskMode: false,
    hideAdultAfter: 0,
    /* --- Perfil TEA --- */
    calmaTea: true,
    dailyTimerMinutes: 0,
    firstThenTask: '',
    firstThenReward: '',
    teaThreshold: 0.55,
    teaTraceThreshold: 0.30,
    teaShowOnlyThree: true,
    teaOptionsLevel: 2        // 2, 3 o 4 opciones en Abecedario
  };

  let settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  let progress = {
    coloring: { completed: 0, colorsUsed: [] },
    freeTrace: { completed: 0, letters: [] },
    alphabet: { completed: 0, letters: [] },
    wordOrder: { completed: 0, words: [] },
    bubbles: { completed: 0 },
    vocabulary: { completed: 0, listened: [] }
  };
  let usage = { days: {} };

  function loadSettings(){
    try{
      const raw = localStorage.getItem('colorfoto_settings');
      if(raw){
        const parsed = JSON.parse(raw);
        settings = Object.assign({}, DEFAULT_SETTINGS, parsed);
        settings.enabledActivities = Object.assign(
          {}, DEFAULT_SETTINGS.enabledActivities, parsed.enabledActivities || {}
        );
      }
    }catch(e){}
  }

  function saveSettings(){
    try{ localStorage.setItem('colorfoto_settings', JSON.stringify(settings)); }catch(e){}
  }

  function emptyProgress(){
    return {
      coloring: { completed: 0, colorsUsed: [] },
      freeTrace: { completed: 0, letters: [] },
      alphabet: { completed: 0, letters: [] },
      wordOrder: { completed: 0, words: [] },
      bubbles: { completed: 0 },
      vocabulary: { completed: 0, listened: [] }
    };
  }

  function loadProgress(){
    try{
      const raw = localStorage.getItem('colorfoto_progress');
      if(raw){
        const parsed = JSON.parse(raw);
        if(typeof parsed.completed === 'number' && !parsed.coloring){
          progress.coloring = {
            completed: parsed.completed || 0,
            colorsUsed: parsed.colorsUsed || []
          };
        }else{
          const base = emptyProgress();
          Object.keys(base).forEach(k => {
            const incoming = parsed[k];
            if(incoming && typeof incoming === 'object'){
              base[k] = Object.assign({}, base[k], incoming);
            }
          });
          progress = base;
        }
      }
    }catch(e){}
  }

  function saveProgress(){
    try{ localStorage.setItem('colorfoto_progress', JSON.stringify(progress)); }catch(e){}
  }

  function todayKey(d){
    const x = d || new Date();
    return x.getFullYear() + '-' +
      String(x.getMonth() + 1).padStart(2, '0') + '-' +
      String(x.getDate()).padStart(2, '0');
  }

  function loadUsage(){
    try{
      const raw = localStorage.getItem('colorfoto_usage');
      if(raw){ const p = JSON.parse(raw); if(p && p.days) usage = p; }
    }catch(e){}
  }
  function saveUsage(){
    try{ localStorage.setItem('colorfoto_usage', JSON.stringify(usage)); }catch(e){}
  }
  function getBucket(key){
    key = key || todayKey();
    if(!usage.days[key]) usage.days[key] = { seconds: 0 };
    return usage.days[key];
  }
  function addUsageSeconds(n){
    if(!(n > 0)) return;
    const b = getBucket();
    b.seconds = (b.seconds || 0) + n;
    saveUsage();
  }
  function addHistory(activityId){
    const b = getBucket();
    b[activityId] = (b[activityId] || 0) + 1;
    saveUsage();
  }
  function getTodayUsage(){ return getBucket(); }
  function resetTodayUsage(){
    const b = getBucket();
    b.seconds = 0;
    saveUsage();
  }
  function getWeekUsage(){
    const out = { seconds: 0, total: 0, byActivity: {} };
    const now = new Date();
    for(let i = 0; i < 7; i++){
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const b = usage.days[todayKey(d)];
      if(!b) continue;
      out.seconds += b.seconds || 0;
      Object.keys(b).forEach(k => {
        if(k === 'seconds') return;
        out.byActivity[k] = (out.byActivity[k] || 0) + b[k];
        out.total += b[k];
      });
    }
    return out;
  }

  function addProgress(activityId, value, colorsUsed){
    if(!progress[activityId]) progress[activityId] = { completed: 0 };
    const p = progress[activityId];
    p.completed = (p.completed || 0) + 1;
    if(activityId === 'coloring' && colorsUsed){
      p.colorsUsed = p.colorsUsed || [];
      colorsUsed.forEach(c => { if(!p.colorsUsed.includes(c)) p.colorsUsed.push(c); });
    }else if((activityId === 'alphabet' || activityId === 'freeTrace') && value){
      p.letters = p.letters || [];
      if(!p.letters.includes(value)) p.letters.push(value);
    }else if(activityId === 'wordOrder' && value){
      p.words = p.words || [];
      if(!p.words.includes(value)) p.words.push(value);
    }else if(activityId === 'vocabulary' && value){
      p.listened = p.listened || [];
      if(!p.listened.includes(value)) p.listened.push(value);
    }
    saveProgress();
    addHistory(activityId);
  }

  function resetProgressFor(activityId){
    if(!progress[activityId]) return;
    progress[activityId] = { completed: 0 };
    if(activityId === 'coloring') progress[activityId].colorsUsed = [];
    if(activityId === 'alphabet' || activityId === 'freeTrace') progress[activityId].letters = [];
    if(activityId === 'wordOrder') progress[activityId].words = [];
    if(activityId === 'vocabulary') progress[activityId].listened = [];
    saveProgress();
  }

  function resetAllProgress(){
    progress = emptyProgress();
    saveProgress();
  }

  function exportConfig(){
    return {
      app: 'colorfoto', version: 3, exportedAt: Date.now(),
      settings: JSON.parse(JSON.stringify(settings)),
      progress: JSON.parse(JSON.stringify(progress)),
      usage: JSON.parse(JSON.stringify(usage))
    };
  }

  function importConfig(obj){
    if(!obj || obj.app !== 'colorfoto') throw new Error('Archivo no reconocido');
    if(obj.settings){
      const s = Object.assign({}, DEFAULT_SETTINGS, obj.settings);
      s.enabledActivities = Object.assign(
        {}, DEFAULT_SETTINGS.enabledActivities, obj.settings.enabledActivities || {}
      );
      settings = s;
      saveSettings();
    }
    if(obj.progress){
      const base = emptyProgress();
      const p = obj.progress || {};
      Object.keys(base).forEach(k => {
        if(p[k] && typeof p[k] === 'object') base[k] = Object.assign({}, base[k], p[k]);
      });
      progress = base;
      saveProgress();
    }
    if(obj.usage && obj.usage.days){ usage = obj.usage; saveUsage(); }
  }

  function applyTeaPreset(){
    const s = settings;
    s.calmaTea = true;
    s.sfx = false;
    s.vibration = false;
    s.music = true;
    s.musicTrack = 'calm';
    s.idleHelp = true;
    s.idleSeconds = 10;
    s.paletteCount = 4;
    s.brushSize = 40;
    s.threshold = 0.55;
    s.celebrationSeconds = 4;
    s.confirmExit = true;
    s.autosave = true;
    s.reduceMotion = true;
    s.teaShowOnlyThree = true;
    s.teaOptionsLevel = 2;
    saveSettings();
  }

  CF.settings = {
    DEFAULT_SETTINGS,
    get data(){ return settings; },
    get progressData(){ return progress; },
    get usageData(){ return usage; },
    loadSettings, saveSettings, loadProgress, saveProgress, addProgress,
    resetProgressFor, resetAllProgress,
    addUsageSeconds, getTodayUsage, getWeekUsage, resetTodayUsage,
    exportConfig, importConfig, applyTeaPreset
  };

  loadUsage();
})();