(function(){
  'use strict';
  const CF = window.CF = window.CF || {};
  CF.activities = CF.activities || {};
  CF.registerActivity = function(def){
    CF.activities[def.id] = def;
  };
})();