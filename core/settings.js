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
    enabledActivities: { coloring: true, freeTrace: true, alphabet: true, wordOrder: true, bubbles: true, vocabulary: true }
  };

  let settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  let progress = {
    coloring: { completed: 0, colorsUsed: [] },
    alphabet: { completed: 0, letters: [] },
    wordOrder: { completed: 0, words: [] }
  };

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
          progress = Object.assign({
            coloring: { completed: 0, colorsUsed: [] },
            alphabet: { completed: 0, letters: [] },
            wordOrder: { completed: 0, words: [] }
          }, parsed);
          progress.coloring = Object.assign({ completed: 0, colorsUsed: [] }, progress.coloring || {});
          progress.alphabet = Object.assign({ completed: 0, letters: [] }, progress.alphabet || {});
          progress.wordOrder = Object.assign({ completed: 0, words: [] }, progress.wordOrder || {});
        }
      }
    }catch(e){}
  }

  function saveProgress(){
    try{ localStorage.setItem('colorfoto_progress', JSON.stringify(progress)); }catch(e){}
  }

  function addProgress(activityId, value, colorsUsed){
    if(!progress[activityId]) progress[activityId] = { completed: 0 };
    const p = progress[activityId];
    p.completed = (p.completed || 0) + 1;

    if(activityId === 'coloring' && colorsUsed){
      p.colorsUsed = p.colorsUsed || [];
      colorsUsed.forEach(c => { if(!p.colorsUsed.includes(c)) p.colorsUsed.push(c); });
    }else if(activityId === 'alphabet' && value){
      p.letters = p.letters || [];
      if(!p.letters.includes(value)) p.letters.push(value);
    }else if(activityId === 'wordOrder' && value){
      p.words = p.words || [];
      if(!p.words.includes(value)) p.words.push(value);
    }
    saveProgress();
  }

  CF.settings = {
    DEFAULT_SETTINGS,
    get data(){ return settings; },
    get progressData(){ return progress; },
    loadSettings,
    saveSettings,
    loadProgress,
    saveProgress,
    addProgress
  };
})();