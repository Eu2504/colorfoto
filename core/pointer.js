(function(){
  'use strict';
  const CF = window.CF = window.CF || {};

  CF.createPointerController = function(opts){
    const canvas = opts.canvas;
    const onDown = opts.onDown || function(){};
    const onMove = opts.onMove || function(){};
    const onUp = opts.onUp || function(){};
    const onCancel = opts.onCancel || function(){};

    let activePointer = null;
    let penMode = false;
    let lastPenTime = 0;

    function getPos(e){
      const rect = canvas.getBoundingClientRect();
      if(!rect.width || !rect.height) return { x:0, y:0 };
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height)
      };
    }
    function isPen(e){ return e.pointerType === 'pen'; }
    function isTouch(e){ return e.pointerType === 'touch'; }
        function looksLikePalm(e){
      if(e.pointerType !== 'touch') return false;
      if(e.isPrimary === false) return true;
      const lim = (CF.settings && CF.settings.data && CF.settings.data.palmThreshold) || 45;
      const w = e.width || 0, h = e.height || 0;
      if(w > lim || h > lim) return true;
      return false;
    }

    function down(e){
      if(e.pointerType === 'mouse' && e.button !== 0) return;
      const now = performance.now();

      if(isPen(e)){
        penMode = true;
        lastPenTime = now;
        if(activePointer !== null){
          activePointer = null;
          onCancel();
        }
      }else if(isTouch(e)){
        if(activePointer !== null) return;
        if(penMode && now - lastPenTime < 3000) return;
        if(looksLikePalm(e)) return;
      }else{
        if(activePointer !== null) return;
      }

      if(activePointer !== null) return;

      e.preventDefault();
      activePointer = e.pointerId;
      try{ canvas.setPointerCapture(e.pointerId); }catch(err){}
      onDown(getPos(e), e);
    }

    function move(e){
      if(e.pointerId !== activePointer) return;
      if(isPen(e)){
        penMode = true;
        lastPenTime = performance.now();
      }
      if(isTouch(e) && penMode && performance.now() - lastPenTime < 3000){
        activePointer = null;
        onCancel();
        return;
      }
      if(e.cancelable) e.preventDefault();
      onMove(getPos(e), e);
    }

    function up(e){
      if(isPen(e)){
        penMode = true;
        lastPenTime = performance.now();
      }
      if(e.pointerId !== activePointer) return;
      activePointer = null;
      try{ canvas.releasePointerCapture(e.pointerId); }catch(err){}
      onUp(getPos(e), e);
    }

    function cancel(e){
      if(e.pointerId !== activePointer) return;
      activePointer = null;
      onCancel(e);
    }

    function hoverPen(e){
      if(isPen(e)){
        penMode = true;
        lastPenTime = performance.now();
      }
    }

    canvas.addEventListener('pointerdown', down, { passive:false });
    window.addEventListener('pointermove', move, { passive:false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    canvas.addEventListener('pointermove', hoverPen, { passive:true });

    return {
      destroy(){
        canvas.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
        canvas.removeEventListener('pointermove', hoverPen);
      },
      isDrawing(){ return activePointer !== null; },
      cancel(){
        if(activePointer !== null){
          activePointer = null;
          onCancel();
        }
      }
    };
  };
})();