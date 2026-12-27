"use strict";
/* Saves the game on this device so it opens without the internet. With data saver on, sounds are saved only as they are played. */
if('serviceWorker' in navigator)addEventListener('load',async()=>{
  try{
    await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
    const reg=await navigator.serviceWorker.ready;
    if(!(navigator.connection&&navigator.connection.saveData))reg.active.postMessage('save-clips');
  }catch(e){}
});
