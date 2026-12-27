(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  let db = null;

  function initDB(){
    return new Promise(resolve => {
      if(!window.indexedDB) return resolve();
      try{
        const req = indexedDB.open('colorfoto_app', 1);
        req.onupgradeneeded = e => {
          const d = e.target.result;
          if(!d.objectStoreNames.contains('voices')) d.createObjectStore('voices');
          if(!d.objectStoreNames.contains('drawings')) d.createObjectStore('drawings');
        };
        req.onsuccess = e => { db = e.target.result; resolve(); };
        req.onerror = () => resolve();
      }catch(e){ resolve(); }
    });
  }

  function dbPut(store, key, value){
    return new Promise(resolve => {
      if(!db) return resolve();
      try{
        const tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }catch(e){ resolve(); }
    });
  }

  function dbGet(store, key){
    return new Promise(resolve => {
      if(!db) return resolve(null);
      try{
        const tx = db.transaction(store, 'readonly');
        const req = tx.objectStore(store).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      }catch(e){ resolve(null); }
    });
  }

  function dbDelete(store, key){
    return new Promise(resolve => {
      if(!db) return resolve();
      try{
        const tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }catch(e){ resolve(); }
    });
  }

  function dbGetAll(store){
    return new Promise(resolve => {
      if(!db) return resolve([]);
      try{
        const tx = db.transaction(store, 'readonly');
        const req = tx.objectStore(store).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      }catch(e){ resolve([]); }
    });
  }

  CF.storage = { initDB, dbPut, dbGet, dbDelete, dbGetAll };
})();