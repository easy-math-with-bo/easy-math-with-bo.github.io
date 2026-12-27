"use strict";
/* Easy Math with Bo: the game. S is the screen now showing, P is the saved progress, draw() paints S. */
const $=s=>document.querySelector(s),app=$('#app');
const W=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const STEPS=['Count','Build','Join','Split'];
const OPS={add:{s:'+',t:'Add'},sub:{s:'−',t:'Take away'},ten:{s:'10',t:'Make ten'},hop:{s:'→',t:'Hop'},story:{s:PIC.frog,t:'Stories'},cmp:{s:'>',t:'Which is more?'},mul:{s:'×',t:'Groups'},div:{s:'÷',t:'Share'}};
const ORDER=['add','sub','ten','hop','story','cmp','mul','div'],CORE=ORDER.slice(0,5);
let P={done:{},skill:[[0,0],[0,0],[0,0],[0,0]],sound:true};
const fix=()=>{P.sums=P.sums||{};P.ops=P.ops||{};P.lvl=P.lvl||{};P.run=P.run||{};P.seen=P.seen||{};P.puz=P.puz||{};P.prize=P.prize||0;for(const o of ORDER){P.ops[o]=P.ops[o]||[0,0];P.lvl[o]=P.lvl[o]||(o==='mul'||o==='div'?1:2);P.run[o]=P.run[o]||0}};
try{const s=JSON.parse(localStorage.getItem('easy-math-v1'));if(s&&s.skill&&s.done)P=s}catch(e){}
fix();
let S={v:'home'};
const save=()=>{try{localStorage.setItem('easy-math-v1',JSON.stringify(P))}catch(e){}};
let ac;
function tone(i,len=.22){if(!P.sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.value=262*2**([0,2,4,7,9,12,14,16,19,21,24][i]/12);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}catch(e){}}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fx=$('#fx');
let from=null,mood='';
function grab(el){from=still||!el?null:el.getBoundingClientRect()}
function away(el){if(still||!el)return;const q=el.getBoundingClientRect(),c=el.cloneNode(true);c.removeAttribute('id');c.style.cssText+=`;left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`;fx.append(c);c.animate([{transform:'none',opacity:1},{transform:'translate(40px,-110px) rotate(25deg)',opacity:1,offset:.5},{transform:'translate(150px,-190px) rotate(70deg)',opacity:0}],{duration:800,easing:'ease-out'}).onfinish=()=>c.remove()}
function confetti(n=26){if(still)return;const cs=['#e4523b','#f6b93b','#5cc0cc','#fff8e8','#12798c'];for(let i=0;i<n;i++){const d=document.createElement('div'),x=innerWidth/2,y=innerHeight*.45,a=Math.random()*6.283,v=90+Math.random()*Math.min(innerWidth*.45,320);d.style.cssText=`left:${x}px;top:${y}px;width:12px;height:${i%3?12:18}px;border-radius:${i%2?'50%':'3px'};background:${cs[i%5]}`;fx.append(d);d.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*v}px,${Math.sin(a)*v-90}px) rotate(200deg)`,opacity:1,offset:.45},{transform:`translate(${Math.cos(a)*v*1.15}px,${innerHeight*.5}px) rotate(560deg)`,opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.2,.7,.5,1)'}).onfinish=()=>d.remove()}}
function after(){
  const el=$('[data-new]');
  if(el&&from){const q=el.getBoundingClientRect(),x=from.left-q.left,y=from.top-q.top;el.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x*.45}px,${Math.min(y,0)*.5-70}px) rotate(14deg)`,offset:.5},{transform:'translate(0,0) scale(1.12,.86)',offset:.88},{transform:'none'}],{duration:430,easing:'ease-out'})}
  from=null;
  const tk=$('.tok');if(tk){const pos=n=>{const h=$('#h'+n);return[h.offsetLeft+h.offsetWidth/2-tk.offsetWidth/2,h.offsetTop+h.offsetHeight/2-tk.offsetWidth*.92]};const put=n=>{const[x,y]=pos(n);tk.style.left=x+'px';tk.style.top=y+'px'};put(S.ok?S.ans:S.a);
    if(S.ok&&mood==='yay'&&!still){const[ex,ey]=pos(S.ans),kf=[],d=S.ans>S.a?1:-1;for(let n=S.a;;n+=d){const[x,y]=pos(n);kf.push({transform:`translate(${x-ex}px,${y-ey}px)`});if(n===S.ans)break;const[u,v]=pos(n+d);kf.push({transform:`translate(${(x+u)/2-ex}px,${(y+v)/2-ey-38}px)`})}tk.animate(kf,{duration:380*S.b})}}
  mood='';S.fresh=0;
}
/* Makes everything as large as the window allows. All sizes are in rem, so this one number scales the whole game.
   NEED is the height and width each game takes at normal size; tools/measure.cjs prints it. */
const NEED={num:[619,805],hop:[538,394],sub:[447,685],cmp:[530,330],add:[547,685],ten:[547,608],mul:[440,494],story:[547,685],ways:[549,330],fact:[488,435],tens:[523,379],div:[595,563],diff:[327,472],pyr:[519,288],pat:[338,684],path:[543,392],bars:[540,472],who:[435,562],mys:[472,420],shape:[605,284],bond:[614,400],saw:[606,540]};
const FIT={};let nest='';
const page=()=>Puzzles.on?(Puzzles.S.v==='end'?'end':Puzzles.S.g):S.v==='sum'?S.op:S.v==='play'?'num':S.v==='cat'?'cat-'+S.c:S.v==='grown'?'grown'+(S.tab||0):S.v;
function size(){
  const w=innerWidth,h=innerHeight,k=page(),need=NEED[k],f=FIT[k]||1,wide=w>=600&&w>h*1.15,two=wide&&!!need;
  const z=two?Math.min(w/(Math.max(need[1],480)+375),h/Math.max(need[0]+20,500)):wide?Math.min(w/960,h/540):Math.max(1,need?Math.min(w/700,h/(need[0]+260)):Math.min(w/520,h/760));
  const r=document.documentElement.style;r.fontSize=16*Math.min(z,4)*f+'px';r.setProperty('--vw',w/100*f+'px');r.setProperty('--vh',h/100*f+'px');
  app.classList.toggle('two',two);app.classList.toggle('wide',wide);app.dataset.page=k;
}
/* No page scrolls: if one is still too tall, make it a little smaller and remember that */
function fit(){const k=page();while(document.documentElement.scrollHeight>innerHeight+1&&(FIT[k]||1)>.5){FIT[k]=(FIT[k]||1)-.03;size()}}
const homeButton=()=>`<button class="small" id="home" data-a="home">${nest?'Back':'Home'}</button>`;
addEventListener('resize',()=>{for(const k in FIT)delete FIT[k];size();fit()});
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const bl=(n)=>n===1?'1 block':n+' blocks';
const block=(k,o={})=>{const c=`b ${o.c||''} ${o.p?'pic':''}`,t=o.p?PIC[o.p]+(o.t?`<em>${o.t}</em>`:''):o.t||'',n=o.n?' data-new':'';return o.id?`<button class="${c}" id="${o.id}" data-a="${o.a}" aria-label="${o.l}" style="--k:${k}"${n}>${t}</button>`:`<span class="${c}" style="--k:${k}"${n}>${t}</span>`};
/* wide: how many go in a row when the game has a wide screen */
const set=(n,cols,size,f,wide)=>`<div class="set ${wide?'wd':''}" style="--c:${cols};--d:${wide};--s:${size}">${Array.from({length:n},(_,i)=>f(i)).join('')}</div>`;
const five=i=>i<5?'var(--red)':'var(--teal)';
const SZ='clamp(2.75rem,calc(13*var(--vw)),4.5rem)';
function picks(ans){const s=new Set([ans]);while(s.size<3)s.add(Math.max(1,ans+R(-2,2)));return[...s].sort((a,b)=>a-b)}
function begin(n,step){
  S={v:'play',fresh:1,n,step,miss:0,ok:false,wrong:[],msg:''};
  if(step===0){S.hit=[];S.msg=`Tap every block to count.`}
  if(step===1){S.on=0;S.pile=n+3;S.msg=`Bo needs ${bl(n)}. Tap to load the raft.`}
  if(step===2){S.a=R(1,n-1);S.j=false;S.ch=picks(n);S.msg=`${S.a} and ${n-S.a}. Slide them together.`}
  if(step===3){S.h=R(1,Math.min(n-1,5));S.ch=picks(S.h);S.msg=`${bl(n)}. Some are under the leaf. How many are hiding?`}
  draw();say(S.msg);
}
function win(msg){S.ok=true;mood='yay';confetti();S.msg=msg;const k=P.skill[S.step];k[1]++;if(!S.miss)k[0]++;save();draw();say(msg);[0,2,4,5].forEach((x,i)=>setTimeout(()=>tone(x),i*110))}
function ask(op,q,mix,ex){
  let a,b,ans,msg,sg=OPS[op].s;const L=P.lvl[op];
  if(op==='add'){ans=[R(3,5),R(6,10),R(11,20)][L-1];b=R(1,Math.min(L+2,ans-1));a=ans-b;msg=`${a} on the raft. Add ${b} more.`}
  if(op==='sub'){a=[R(3,5),R(6,10),R(11,20)][L-1];b=R(1,Math.min(L+2,a-1));ans=a-b;msg=`${a} on the raft. Tap ${b} to take away.`}
  if(op==='ten'){a=L<3?R(8,9):R(6,8);b=R(11-a,L<3?5:9);ans=a+b;sg='+';msg=`${a} and ${b}. Fill the raft to make ten.`}
  if(op==='hop'){const top=[5,10,20][L-1];b=R(1,L+1);const f=Math.random()<.5;a=f?R(1,top-b):R(b+1,top);ans=f?a+b:a-b;sg=f?'+':'−';msg=`Bo is on ${a}. He hops ${f&&b===4?'forward 4 times':`${b} ${f?'forward':'back'}`}. Tap where he lands.`}
  if(op==='mul'){a=R(2,L+1);b=R(2,L+2);ans=a*b;msg=`${a} rafts. Tap each raft to load ${b} blocks.`}
  if(op==='div'){b=R(2,Math.min(3,L+1));ans=R(L,L+2);if(ans<2)ans=2;a=ans*b;msg=`Share ${a} blocks between ${b} friends. Tap to give one each.`}
  let pic='';
  if(op==='story'){const t=STORY[R(0,STORY.length-1)];pic=t[0];if(t[1]==='add'){ans=[R(4,5),R(6,10),R(11,18)][L-1];b=R(2,Math.min(L+2,ans-2));a=ans-b;sg='+'}else{a=[R(4,5),R(6,10),R(11,18)][L-1];b=R(2,Math.min(L+2,a-1));ans=a-b;sg='−'}msg=t[2](a,b)+(sg==='+'?' Tap to bring them in.':` Tap ${b}.`)}
  if(op==='cmp'){const top=[5,10,15][L-1];a=R(1,top);do b=R(1,top);while(b===a);ans=Math.max(a,b);sg='?';msg='Which raft has more blocks? Tap it.'}
  S={v:'sum',fresh:1,pic,op,q,mix:mix||null,sg,a,b,ans,k:0,gone:[],full:[],tal:[],need:op==='mul'?a:op==='div'?a:op==='ten'?10-a:op==='hop'||op==='cmp'?99:b,ch:picks(ans),wrong:[],miss:0,ok:false,msg};
  if(!ex&&!P.seen[op]){P.seen[op]=1;save();return example()}
  draw();say(msg);
}
const rate=o=>P.ops[o][1]?P.ops[o][0]/P.ops[o][1]:.5;
function path(){const by=[...CORE].sort(()=>Math.random()-.5).sort((x,y)=>rate(x)-rate(y));return[by[0],...by.slice(0,4)].sort(()=>Math.random()-.5)}
/* Worked example: Bo plays one sum by himself, then hands back the child's own question */
let clock=0;
function example(){
  const mine=S;clearTimeout(clock);
  ask(mine.op,mine.q,mine.mix,1);S.demo=1;S.mine=mine;S.msg='Watch Bo. '+S.msg;draw();say(S.msg);
  const me=S,go=(f,t)=>{clock=setTimeout(()=>{if(S===me)f()},t)};
  const tick=()=>{
    if(S.op!=='hop'&&S.op!=='cmp'&&!ready()){const q={add:'more',ten:'more',story:S.sg==='+'?'more':'less',sub:'less',mul:'load',div:'deal'}[S.op],el=$(`main [data-a^="${q}"]`);act[q](el.dataset.a.split(':')[1],el);return go(tick,ready()?2300:S.op==='div'?620:950)}
    sumWin();go(skip,4200+(S.op==='hop'?S.b*300:0))};
  go(tick,Math.max(3800,S.msg.length*92));
}
function skip(){clearTimeout(clock);if(!S.demo)return;S=S.mine;S.fresh=1;draw();say('Your turn. '+S.msg)}
const ready=()=>S.k>=S.need;
const askNow=()=>S.op==='add'||(S.op==='story'&&S.sg==='+')?'How many now? Tap to count.':(S.op==='sub'||S.sg==='−')?'How many are left? Tap to count.':S.op==='ten'?`Ten and ${S.b-S.need} more. How many? Tap to count.`:S.op==='mul'?'How many blocks in all? Tap to count.':'How many does each friend get? Tap to count.';
function stepped(word){tone(Math.min(S.k-1,10));if(ready()){S.msg=askNow();draw();say(S.msg)}else{draw();if(word)say(String(word))}}
/* Once the blocks are moved, each one left can be tapped: it shows its number and Bo says it */
const order=(g,i)=>{const mine=S.tal.filter(x=>x.startsWith(g+'_'));return mine.indexOf(g+'_'+i)+1};
const left=(k,o,i,g=0)=>{if(!ready()||S.ok||S.demo)return block(k,o);const n=order(g,i);return block(k,{...o,n:0,id:`y${g}_${i}`,a:`tally:${g}_${i}`,t:n||'',l:n?`Number ${n}`:'Tap to count this one',c:n&&S.now===g+'_'+i?'pop':''})};
const Z='clamp(2.375rem,calc(11*var(--vw)),3.75rem)',Z2='clamp(1.625rem,calc(7.5*var(--vw)),2.5rem)';
function sumBoard(){
  const{op,a,b,k}=S;
  if(op==='cmp')return`<div class="many">${[a,b].map((n,i)=>`<button class="raft side ${S.ok&&n===S.ans?'best':''}" id="side${i}" data-a="side:${i}" ${S.ok?'disabled':''} aria-label="Raft with ${bl(n)}">${set(n,3,Z2,()=>block(i?'var(--teal)':'var(--red)'))}</button>`).join('')}</div>`;
  const add=op==='add'||(op==='story'&&S.sg==='+'),pc=S.pic;
  if(add)return`<div class="raft">${set(a+k,Math.min(5,a+k),Z,i=>left(i<a?'var(--red)':'var(--teal)',{p:pc,n:i===a+k-1&&k},i),Math.min(10,a+k))}</div>${ready()?'':`<div class="pile">${set(b-k,b-k,Z,i=>block('var(--yel)',{p:pc,id:'s'+i,a:'more',l:pc?`Bring in a ${pc}`:'Add a block to the raft'}))}</div>`}`;
  if(op==='sub'||op==='story')return`<div class="raft">${set(a,Math.min(5,a),Z,i=>S.gone.includes(i)?'<span class="b" style="--k:#0002;box-shadow:none"></span>':ready()?left('var(--red)',{p:pc},i):block('var(--red)',{p:pc,id:'t'+i,a:'less:'+i,l:pc?`Take this ${pc} away`:'Take this block away'}),Math.min(10,a))}</div>`;
  if(op==='ten')return`<div class="raft">${set(10,5,Z,i=>i<a?left('var(--red)',{},i):i<a+k?left('var(--teal)',{n:i===a+k-1},i):'<span class="b" style="--k:#0003;box-shadow:none"></span>')}</div><div class="pile">${set(b-k,Math.min(5,b-k),Z,i=>ready()?left('var(--teal)',{},10+i):block('var(--yel)',{id:'s'+i,a:'more',l:'Move a block to the raft'}),Math.min(10,b-k))}</div>`;
  if(op==='hop')return`<div class="stones">${Array.from({length:[5,10,20][Math.max(P.lvl.hop,a>10||S.ans>10?3:a>5||S.ans>5?2:1)-1]},(_,i)=>`<button class="stone ${i+1===(S.ok?S.ans:a)?'at':''}" id="h${i+1}" data-a="land:${i+1}" ${S.ok||S.wrong.includes(i+1)?'disabled':''} ${S.ok&&i+1===S.ans?'style="opacity:1"':''}>${i+1}</button>`).join('')}<div class="tok">${bo}</div></div>`;
  if(op==='mul')return`<div class="many">${Array.from({length:a},(_,i)=>S.full.includes(i)?`<div class="raft ${S.full.at(-1)===i&&!S.ok?'stagger':''}">${set(b,2,Z2,j=>left(i%2?'var(--teal)':'var(--red)',{},i*b+j))}</div>`:`<button class="raft" id="g${i}" data-a="load:${i}" aria-label="Empty raft, tap to load ${b} blocks" style="color:#fff">Tap</button>`).join('')}</div>`;
  return`${ready()?'':`<div class="pile">${set(a-k,Math.min(6,a-k),Z2,i=>block('var(--yel)',{id:'d'+i,a:'deal',l:'Give a block to the next friend'}),Math.min(12,a-k))}</div>`}<div class="many">${Array.from({length:b},(_,i)=>{const c=Math.floor(k/b)+(i<k%b?1:0);return`<div class="pal">${bo}<div class="raft">${c?set(c,2,Z2,j=>left('var(--teal)',{n:j===c-1&&(k-1)%b===i},j,i)):''}</div></div>`}).join('')}</div>`;
}
function sumWin(){const m={story:S.sg==='+'?`Yes! ${S.a} and ${S.b} make ${S.ans}.`:`Yes! ${S.a} take away ${S.b} leaves ${S.ans}.`,cmp:`Yes! ${S.ans} is more than ${Math.min(S.a,S.b)}.`,add:`Yes! ${S.a} and ${S.b} make ${S.ans}.`,sub:`Yes! ${S.a} take away ${S.b} leaves ${S.ans}.`,ten:`Yes! ${S.a} and ${S.b} make ${S.ans}.`,hop:`Yes! Bo lands on ${S.ans}.`,mul:`Yes! ${S.a} groups of ${S.b} make ${S.ans}.`,div:`Yes! ${S.a} shared by ${S.b} is ${S.ans} each.`}[S.op];S.ok=true;S.msg=m;mood='yay';if(S.demo)S.msg=m.replace('Yes! ','');else confetti();const o=S.op,k=P.ops[o];if(S.demo);else if(k[1]++,!S.miss){k[0]++;if(++P.run[o]>1){P.run[o]=0;P.lvl[o]=Math.min(3,P.lvl[o]+1)}}else{P.run[o]=0;P.lvl[o]=Math.max(1,P.lvl[o]-1)}save();draw();say(m);[0,2,4,5].forEach((x,i)=>setTimeout(()=>tone(x),i*110))}
const last=n=>n===1?1:3;
function next(){if(S.step<last(S.n))begin(S.n,S.step+1);else{P.done[S.n]=1;save();S={v:'end',fresh:1,n:S.n};confetti(40);draw();say(`You built ${W[S.n]}!`)}}
function board(){
  const {n,step}=S;
  if(step===0)return`<div class="raft">${set(n,Math.min(n,5),SZ,i=>{const h=S.hit.indexOf(i);return block(five(i),{id:'c'+i,a:'count:'+i,c:h<0?'dim':'',t:h<0?'':h+1,l:h<0?'Block, not counted':'Block '+(h+1)})},n)}</div>`;
  if(step===1)return`<div class="raft" aria-label="Raft with ${bl(S.on)}">${S.on?set(S.on,Math.min(S.on,5),'clamp(2.375rem,calc(11*var(--vw)),3.75rem)',i=>S.ok?block(five(i)):block(five(i),{n:i===S.on-1,id:'r'+i,a:'off',l:'Take a block off the raft'}),S.on):'<span style="color:#fff">The raft is empty</span>'}</div>
   ${S.ok?'':`<div class="pile">${set(S.pile-S.on,Math.min(7,Math.max(1,S.pile-S.on)),'clamp(2.25rem,calc(10*var(--vw)),3.25rem)',i=>block('var(--yel)',{id:'p'+i,a:'on',l:'Put a block on the raft'}),Math.max(1,S.pile-S.on))}</div>`}`;
  if(step===2){const b=n-S.a,ca=Math.ceil(S.a/2),cb=Math.ceil(b/2),s=`min(4rem,calc((calc(100*var(--vw)) - 7.5rem - var(--side,0rem))/${ca+cb+1}))`;
   return`<div class="raft" id="join" style="gap:${S.j?.3:5.6}rem;align-items:end">${set(S.a,ca,s,()=>block('var(--red)'))}${set(b,cb,s,()=>block('var(--teal)'))}</div>`}
  const v=n-S.h;return`<div class="raft">${set(v,Math.min(v,3),'clamp(2rem,calc(9*var(--vw)),3.375rem)',()=>block('var(--red)'))}${S.ok?set(S.h,Math.min(S.h,3),'clamp(2rem,calc(9*var(--vw)),3.375rem)',()=>block('var(--teal)',{})):leaf}</div>`;
}
function foot(){
  if(S.ok)return`<button class="go" id="next" data-a="next">Next</button>`;
  if(S.step===1)return`<button class="go" id="check" data-a="check">Done</button>`;
  if(S.step===2&&!S.j)return`<input type="range" id="slide" min="0" max="100" value="0" aria-label="Slide the two groups together">`;
  if(S.step>1)return`<div class="picks">${S.ch.map(c=>`<button class="pick" id="k${c}" data-a="pick:${c}" ${S.wrong.includes(c)?'disabled':''}>${c}</button>`).join('')}</div>`;
  return'';
}
const CATS={more:{t:'More number games',g:'More number games',w:3,p:2},puz:{t:'Puzzles',g:'Puzzles',w:4,p:2},warm:{t:'Warm up',w:5,p:3}};
const TEACH={add:'Moving blocks first, with totals up to 20.',sub:'Taking blocks away, then counting what is left.',ten:'Filling ten first makes bigger sums easier.',hop:'Adding and taking away as moves along the numbers.',story:'Hearing a sum in words, with 12 different stories.',cmp:'Comparing two amounts.',mul:'Equal groups, the start of multiplying.',div:'Fair shares, the start of dividing.',
  bond:'Two parts make a whole.',ways:'One number splits in many ways.',fact:'How adding and taking away are linked.',tens:'What each digit in a two-digit number means.',bars:'Showing a sum as bars, as in Singapore math.',diff:'Comparing two amounts with bars.',
  saw:'The equals sign means both sides are the same.',pyr:'Finding missing numbers.',pat:'What repeats, and what comes next.',path:'Missing numbers, and pairs that make ten.',shape:'Shapes and turning.',who:'First, second and third, from clues.',mys:'Comparing numbers to find a hidden one.',
  0:'One number word for each block. The last word is the total.',1:'Hearing a number and making that amount.',2:'Two parts make a whole, the start of adding.',3:'Finding the missing part, the start of taking away.'};
const soundButton=()=>`<button class="small" id="snd" data-a="snd" aria-pressed="${P.sound}">${P.sound?'Sound on':'Sound off'}</button>`;
function draw(){
  size();
  const f=document.activeElement&&document.activeElement.id;
  if(S.v==='home')app.innerHTML=`<header>${window.WEBSITE?'<a class="small" id="about" href="about.html">About</a><a class="small" id="get" href="android.html">Get the app</a>':''}<span class="sp"></span>${soundButton()}<button class="small" id="gr" data-a="gate">Grown-ups</button></header>
   <main class="hm"><div class="home"><div><h1>Easy Math with Bo</h1><p>Do five sums and win a prize for Bo.</p><button class="go" id="play" data-a="play">Play</button></div>${bo}</div>
   <div class="prizes" role="img" aria-label="Bo's prizes: ${Math.min(P.prize,6)} of 6">${PRIZES.map((z,i)=>`<span class="${i<P.prize?'':'no'}">${z[1]}</span>`).join('')}</div>
   <div class="games2"><div class="ops">${Object.entries(OPS).map(([k,o])=>`<button class="op" id="o-${k}" data-a="sum:${k}"><b aria-hidden="true">${o.s}</b>${o.t}${P.sums[k]?`<i>${star}</i>`:''}</button>`).join('')}</div>
   <div class="nest">${Object.entries(CATS).map(([k,c])=>`<button class="op" id="t-${k}" data-a="cat:${k}">${c.g?Puzzles.G[Puzzles.GROUPS[c.g][0]].icon:'<b aria-hidden="true">123</b>'}${c.t}</button>`).join('')}</div></div></main>`;
  else if(S.v==='cat'){const c=CATS[S.c];app.innerHTML=`<header><button class="small" id="home" data-a="home">Home</button><h1 class="title">${c.t}</h1>${soundButton()}</header>
   <main class="cat" style="--w:${c.w};--p:${c.p}">${c.g?Puzzles.menu(c.g):W.slice(1).map((w,i)=>`<button class="op" id="n${i+1}" data-a="num:${i+1}" aria-label="Number ${w}${P.done[i+1]?', built':''}"><b aria-hidden="true">${i+1}</b>${w}${P.done[i+1]?`<i>${star}</i>`:''}</button>`).join('')}</main>`}
  else if(S.v==='sum')app.innerHTML=`<header>${homeButton()}<ol aria-label="Question ${S.q+1} of 5">${[0,1,2,3,4].map(i=>`<li class="dot ${i===S.q?'now':i<S.q?'past':''}"></li>`).join('')}</ol>${soundButton()}</header>
   <main class="play ${S.fresh?'fresh':''}"><button class="say" id="again" data-a="again" aria-label="Hear it again: ${S.msg}">${bo}<h2>${S.msg}</h2></button>
   <div class="eq ${S.ok?'pop':''}">${S.op==='cmp'?`${S.a} ${S.ok?(S.a>S.b?'&gt;':'&lt;'):'?'} ${S.b}`:`${S.a} ${S.sg} ${S.b} = ${S.ok?S.ans:'?'}`}</div>${sumBoard()}
   <div class="foot">${S.demo?`<button class="tip" id="skip" data-a="skip">My turn</button>`:S.ok?`<button class="go" id="next" data-a="sumnext">Next</button>`:!S.k&&!S.miss?`<button class="tip" id="ex" data-a="example">Show me an example</button>`:ready()?`<div class="picks">${S.ch.map(c=>`<button class="pick" id="k${c}" data-a="sumpick:${c}" ${S.wrong.includes(c)?'disabled':''}>${c}</button>`).join('')}</div>`:''}</div></main>`;
  else if(S.v==='sumend')app.innerHTML=`<header>${homeButton()}<span class="sp"></span>${soundButton()}</header><main class="play ${S.fresh?'fresh':''}"><div style="width:min(calc(46*var(--vw)),14.375rem)">${bo}</div><div class="sheet"><h2>${S.pz<6?`You won ${PRIZES[S.pz][0]}!`:'5 sums done!'}</h2><div class="won" style="width:5.625rem;margin:0.5rem auto">${S.pz<6?PRIZES[S.pz][1]:star}</div></div><button class="go" id="nn" data-a="${S.mix?'play':'sum:'+S.op}">Play again</button></main>`;
  else if(S.v==='play')app.innerHTML=`<header>${homeButton()}<ol>${STEPS.slice(0,last(S.n)+1).map((s,i)=>`<li class="${i===S.step?'now':i<S.step?'past':''}" ${i===S.step?'aria-current="step"':''}>${s}</li>`).join('')}</ol>${soundButton()}</header>
   <main class="play ${S.fresh?'fresh':''}"><button class="say" id="again" data-a="again" aria-label="Hear it again: ${S.msg}">${bo}<h2>${S.msg}</h2></button>
   ${S.ok?`<div class="big pop">${S.step===3?S.h:S.n}</div>`:''}${board()}<div class="foot">${foot()}</div></main>`;
  else if(S.v==='end')app.innerHTML=`<header>${homeButton()}<span class="sp"></span>${soundButton()}</header>
   <main class="play ${S.fresh?'fresh':''}"><div style="width:min(calc(46*var(--vw)),14.375rem)">${bo}</div><div class="sheet"><h2>You built ${W[S.n]}!</h2><div style="width:5rem;margin:0.5rem auto">${star}</div></div>${S.n<10?`<button class="go" id="nn" data-a="num:${S.n+1}">Build ${S.n+1}</button>`:`<button class="go" id="nn" data-a="home">All numbers</button>`}</main>`;
  else if(S.v==='gate')app.innerHTML=`<header><button class="small" id="home" data-a="home">Home</button></header><main class="play ${S.fresh?'fresh':''}"><div class="sheet" style="max-width:28.75rem;text-align:start"><h2>For grown-ups</h2><p><label for="ans">What is ${S.x} × ${S.y}?</label></p><form id="gf"><input id="ans" inputmode="numeric" autocomplete="off"><button class="go">Open</button></form><p role="status">${S.err||''}</p></div></main>`;
  else{const t=S.tab||0,row=(n,[c,q],d)=>`<div><strong>${n}</strong><span>${q?`${c} of ${q}`:'Not played'}</span><p>${d}</p></div>`,puz=g=>Puzzles.GROUPS[g].map(k=>row(Puzzles.G[k].t,P.puz[k]||[0,0],TEACH[k])).join('');
   app.innerHTML=`<header><button class="small" id="home" data-a="home">Home</button><h1 class="title">For grown-ups</h1></header><main class="kids"><div class="tabs">${['Sums','Number games','Puzzles','Warm up'].map((n,i)=>`<button class="small" id="tab${i}" data-a="tab:${i}" aria-pressed="${i===t}">${n}</button>`).join('')}</div>
   <div class="sheet"><h2>Right first time</h2><div class="gr">${t===0?Object.entries(OPS).map(([k,o])=>row(o.t,P.ops[k],TEACH[k])).join(''):t===1?puz('More number games'):t===2?puz('Puzzles'):STEPS.map((n,i)=>row(n,P.skill[i],TEACH[i])).join('')}</div>
   ${t===0?'<p>Sums get harder after two right first time, and easier after a mistake.</p>':t===3?`<p>Progress stays in this device only.</p><button class="go" id="rs" data-a="reset">${S.sure?'Tap again to clear':'Clear progress'}</button>`:''}</div></main>`}
  app.classList.toggle('yay',mood==='yay');app.classList.toggle('nope',mood==='nope');app.classList.toggle('hero',S.v==='home'||S.v==='end'||S.v==='sumend');fit();after();
  const e=f&&document.getElementById(f);if(e)e.focus({preventScroll:true});
}
const act={
  home(){clearTimeout(clock);const game=Puzzles.on||!['home','cat'].includes(S.v);Puzzles.stop();hush();if(nest&&game)S={v:'cat',c:nest};else{nest='';S={v:'home'}}draw()},
  cat(c){nest=c;S={v:'cat',c};draw()},
  tab(t){S={v:'grown',tab:+t};draw()},
  puzzle(g){S={v:'puzzle'};Puzzles.start(g)},
  num(n){begin(+n,0)},
  sum(op){ask(op,0)},
  play(){const m=path();ask(m[0],0,m)},
  land(n){n=+n;if(S.ok)return;if(n===S.ans)return sumWin();mood='nope';S.miss++;S.wrong.push(n);S.msg=`Not ${n}. Start on ${S.a}. Count ${S.b} ${S.ans>S.a?'forward':'back'}.`;draw();say(S.msg)},
  sumnext(){if(S.q<4)return ask(S.mix?S.mix[S.q+1]:S.op,S.q+1,S.mix);if(!S.mix)P.sums[S.op]=1;const z=P.prize++;save();S={v:'sumend',fresh:1,op:S.op,mix:S.mix,pz:z};confetti(50);draw();say(z<6?`Well done! Bo gets ${PRIZES[z][0]}!`:'Well done! Five sums finished.')},
  example,skip,
  tally(x){if(S.ok)return;if(!S.tal.includes(x))S.tal.push(x);S.now=x;const[g,i]=x.split('_'),n=order(g,i);tone(Math.min(n-1,10));draw();say(String(n))},
  side(i){if(S.ok)return;if([S.a,S.b][+i]===S.ans)return sumWin();mood='nope';S.miss++;S.msg='Look again. Count both rafts.';draw();say(S.msg)},
  more(x,el){if(ready())return;grab(el);S.k++;stepped(S.a+S.k)},
  less(i,el){i=+i;if(ready()||S.gone.includes(i))return;away(el);S.gone.push(i);S.k++;stepped(S.k)},
  load(i){i=+i;if(S.full.includes(i))return;S.full.push(i);S.k++;stepped(S.k*S.b)},
  deal(x,el){if(ready())return;grab(el);S.k++;stepped()},
  sumpick(c){c=+c;if(S.ok)return;if(c===S.ans)return sumWin();mood='nope';S.miss++;S.wrong.push(c);S.msg=`Not ${c}. ${S.op==='div'?"Count one friend's blocks.":S.op==='ten'?'Start at ten and count on.':S.op==='sub'?'Count the blocks still there.':S.op==='story'?(S.sg==='+'?'Count them all.':'Count the ones still there.'):'Count all the blocks.'}`;draw();say(S.msg)},
  next,again(){say(S.msg)},
  snd(){P.sound=!P.sound;if(!P.sound)hush();save();draw()},
  gate(){S={v:'gate',x:R(6,9),y:R(6,9)};draw();$('#ans').focus()},
  reset(){if(!S.sure){S.sure=1;draw();return}P={done:{},skill:[[0,0],[0,0],[0,0],[0,0]],sound:P.sound,seen:P.seen};fix();save();S={v:'grown',tab:3};draw()},
  count(i){i=+i;if(S.ok||S.hit.includes(i))return;S.hit.push(i);const c=S.hit.length;tone(c-1);if(c===S.n)win(`${c}! ${c===1?'There is':'There are'} ${bl(c)}.`);else{draw();say(String(c));document.getElementById('c'+i).classList.add('pop')}},
  on(x,el){if(S.on<S.pile){grab(el);S.on++;tone(Math.min(S.on-1,10));draw()}},
  off(x,el){if(S.on){away(el);S.on--;draw()}},
  check(){if(S.on===S.n)return win(`Yes! ${bl(S.n)} on the raft.`);S.miss++;mood='nope';S.msg=`The raft has ${S.on||'no blocks'}. Bo needs ${S.n}. ${S.on<S.n?'Add some more.':'Take some off.'}`;draw();say(S.msg)},
  pick(c){c=+c;if(S.ok)return;const want=S.step===2?S.n:S.h;if(c===want)return win(S.step===2?`Yes! ${S.a} and ${S.n-S.a} make ${S.n}.`:`Yes! ${S.n-S.h} and ${S.h} make ${S.n}.`);
    mood='nope';S.miss++;S.wrong.push(c);S.msg=S.step===2?`Not ${c}. Count all the blocks.`:`Not ${c}. Start at ${S.n-S.h}. Count up to ${S.n}.`;draw();say(S.msg)}
};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const[a,x]=b.dataset.a.split(':');if(Puzzles.on&&a!=='home')return Puzzles.click(b);if(S.demo&&!['home','snd','skip'].includes(a))return;act[a](x,b)});
app.addEventListener('input',e=>{if(e.target.id!=='slide'||S.j)return;const v=+e.target.value;$('#join').style.gap=5.6-5.3*v/100+'rem';if(v>=95){S.j=true;S.msg='How many now?';tone(4,.4);draw();say(S.msg)}});
app.addEventListener('submit',e=>{e.preventDefault();if(+$('#ans').value===S.x*S.y)S={v:'grown'};else S.err='Not quite. Try again.';draw()});
draw();
/* Android's Back button asks this: true means the app went one page back */
window.appBack=()=>{if(S.v==='home')return false;act.home();return true};
