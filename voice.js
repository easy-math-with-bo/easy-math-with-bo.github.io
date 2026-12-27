"use strict";
/* Bo's voice: one recorded clip per sentence, played in turn. A missing clip falls back to the device's own voice. */
const player=new Audio();let queue=[],turn=0;
const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const talk=on=>document.getElementById('app').classList.toggle('talking',on);
function hush(){turn++;queue=[];player.pause();try{speechSynthesis.cancel()}catch(e){}talk(false)}
function say(text){
  hush();if(!P.sound)return;
  queue=(String(text).match(/[^.!?]+[.!?]?/g)||[]).map(t=>t.trim()).filter(Boolean);speakNext(turn);
}
function speakNext(mine){
  if(mine!==turn)return;const t=queue.shift();if(!t)return talk(false);
  const next=()=>speakNext(mine);
  player.onended=()=>setTimeout(next,90);
  player.onerror=()=>{if(mine===turn)deviceVoice(t,next)};
  player.src='audio/'+slug(t)+'.mp3';talk(true);
  const p=player.play();if(p)p.catch(e=>{if(mine===turn&&e.name==='NotAllowedError')talk(false)});
}
function deviceVoice(t,next){try{const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.85;u.onend=u.onerror=next;speechSynthesis.speak(u)}catch(e){talk(false)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
