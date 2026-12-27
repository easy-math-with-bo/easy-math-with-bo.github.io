"use strict";
/* The 13 puzzle games: 6 number games in the Singapore math order (blocks, then pictures, then numbers) and 7 puzzles.
   They share the screen, voice, sounds and saved progress (P) with app.js, and keep their own question in S.
   Each game has make(q) for question q, hint() for its next right move, board() and foot() to draw, and its own moves.
   Bo's worked example and tools/test.cjs both play a game through hint(). */
const Puzzles=(()=>{
const $=s=>document.querySelector(s),app=$('#app'),ROUND=5;
let S={},on=false,clock=0,mood='',from=null,tilt=0;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),any=l=>l[R(0,l.length-1)],mix=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const bl=n=>n===1?'1 block':n+' blocks';

/* Pieces */
const block=(k,o={})=>o.a?`<button class="b" id="${o.id}" data-a="${o.a}" aria-label="${o.l}" style="--k:${k}"${o.n?' data-new':''}></button>`:`<span class="b" style="--k:${k}"${o.n?' data-new':''}></span>`;
const set=(n,cols,size,f)=>n?`<div class="set" style="--c:${Math.min(cols,n)};--s:${size}">${Array.from({length:n},(_,i)=>f(i)).join('')}</div>`:'';
const M='clamp(2.125rem,9.5vw,3.375rem)',T='clamp(1.375rem,6.2vw,2.125rem)',PAN='clamp(1.75rem,8vw,2.625rem)';
const near=ans=>{const s=new Set([ans]);while(s.size<3)s.add(Math.max(1,ans+R(-2,2)));return[...s].sort((a,b)=>a-b)};
const dots=(n,k,off=0)=>`<span class="dots" style="--c:${Math.min(n,5)};--k:${k}">${Array.from({length:n},(_,i)=>`<b class="${i>=n-off?'off':''}"></b>`).join('')}</span>`;
const picks=(ch,face=x=>x,name=x=>x)=>`<div class="picks">${ch.map((c,i)=>`<button class="pick ${face(c)===c?'':'art'}" id="k${i}" data-a="pick:${i}" aria-label="${name(c)}" ${S.wrong.includes(i)?'disabled':''}>${face(c)}</button>`).join('')}</div>`;
const sh=d=>`<svg viewBox="0 0 60 60" aria-hidden="true">${d}</svg>`;
const TOK={
  'red block':sh('<rect x="5" y="5" width="50" height="50" rx="11" fill="#e4523b"/>'),'blue block':sh('<rect x="5" y="5" width="50" height="50" rx="11" fill="#12798c"/>'),'yellow block':sh('<rect x="5" y="5" width="50" height="50" rx="11" fill="#f6b93b"/>'),
  circle:sh('<circle cx="30" cy="30" r="25" fill="#e4523b"/>'),square:sh('<rect x="7" y="7" width="46" height="46" rx="4" fill="#12798c"/>'),triangle:sh('<path d="M30 6l27 47H3z" fill="#f6b93b" stroke="#f6b93b" stroke-width="4" stroke-linejoin="round"/>'),
  frog:PIC.frog,duck:PIC.duck,fish:PIC.fish,bee:PIC.bee,apple:PIC.apple,bird:PIC.bird};
const tok=x=>TOK[x]||x;

const RANGE=[[4,5],[5,7],[6,8],[7,9],[9,10]];
const G={
bond:{t:'Number bonds',icon:sh('<path d="M30 17L14 44M30 17l16 27" stroke="#8a4b2a" stroke-width="4"/><circle cx="30" cy="15" r="13" fill="#e4523b"/><circle cx="14" cy="45" r="13" fill="#12798c"/><circle cx="46" cy="45" r="13" fill="#f6b93b"/>'),
  /* Stage 0: move real blocks. Stage 1: the same split as a picture. Stage 2: the other part, as a sum. */
  make(q){const n=R(...RANGE[q]),a=R(1,n-1);if(q%2)return{n,a,b:n-a,k:0,st:3,help:0,ch:near(n),msg:`One part is ${a}. One part is ${n-a}. What is the whole?`};return{n,a,b:n-a,k:0,st:0,help:0,msg:`${bl(n)}. Put ${a} on the other raft.`}},
  ans:()=>S.st===3?S.n:S.st===1?S.b:S.a,
  hint(){return S.st?['pick',S.ch.indexOf(this.ans())]:['move','']},
  blocks:()=>`<div class="raft" style="gap:1.375rem">${set(S.a,3,T,()=>block('var(--teal)'))}${set(S.b,3,T,()=>block('var(--red)'))}</div>`,
  picture(){const hide=S.ok?0:S.st,p=(n,k,i)=>hide===i?`<div class="part miss" aria-label="Missing part">?</div>`:`<div class="part">${dots(n,k)}${n}</div>`;
    return`<div class="bond"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 25L18 75M50 25l32 50" stroke="#8a4b2a" stroke-width="3" vector-effect="non-scaling-stroke" style="stroke-width:0.5625rem"/></svg>${hide===3?'<div class="part miss" aria-label="Missing whole">?</div>':`<div class="part whole">${dots(S.n,'var(--ink)')}${S.n}</div>`}<div class="parts">${p(S.a,'var(--teal)',2)}${p(S.b,'var(--red)',1)}</div></div>`},
  board(){
    if(!S.st)return`<div class="raft">${set(S.n-S.k,5,M,i=>block('var(--red)',{id:'m'+i,a:'move',l:'Move a block to the other raft'}))}</div><div class="raft to">${set(S.k,5,M,i=>block('var(--teal)',{n:i===S.k-1}))||'<span style="color:#fff">Other raft</span>'}</div>`;
    const eq=S.st===2?`<div class="eq ${S.ok?'pop':''}"><em>${S.ok?S.a:'?'}</em> + ${S.b} = ${S.n}</div>`:'';
    return eq+(S.st!==2||S.help||S.ok?this.picture():'')+(S.help>(S.st===2?1:0)&&!S.ok?this.blocks():'')},
  foot:()=>S.st?picks(S.ch):'',
  move(){if(S.st||S.k>=S.a)return;S.k++;tone(S.k-1);draw();
    if(S.k<S.a)return say(String(S.k));say(String(S.k));later(()=>{S.st=1;S.fresh=1;S.ch=near(S.b);tell(`The whole is ${S.n}. One part is ${S.a}. What is the other part?`)},1100)},
  pick(c){const ans=this.ans();
    if(c!==ans){S.help++;return oops(`Not ${c}. ${S.st!==2||S.help>1?'Count the blocks.':'Look at the picture.'}`)}
    if(S.st===1){S.st=2;S.help=0;S.wrong=[];S.ch=near(S.a);S.fresh=1;tone(4);return tell('Yes! Find the missing number.')}
    win(`Yes! ${S.a} and ${S.b} make ${S.n}.`)}},
saw:{t:'Seesaw',icon:sh('<path d="M30 34l13 22H17z" fill="#5a3020"/><path d="M4 40L56 28" stroke="#8a4b2a" stroke-width="6" stroke-linecap="round"/><rect x="5" y="22" width="13" height="13" rx="3" fill="#e4523b" transform="rotate(-13 11 28)"/><rect x="41" y="13" width="13" height="13" rx="3" fill="#12798c" transform="rotate(-13 47 19)"/>'),
  /* Odd puzzles start too heavy, so blocks come off instead */
  make(q){const top=R(...RANGE[q]),b=R(1,Math.min(5,top-1)),off=q%2;return off?{n:top-b,a:top,b,off,k:0,st:0,msg:'Make both sides the same. Tap to take blocks off.'}:{n:top,a:top-b,b,off,k:0,st:0,pile:b+2,msg:'Make both sides the same. Tap to add blocks.'}},
  right:()=>S.off?S.a-S.k:S.a+S.k,
  hint(){return S.st?['pick',S.ch.indexOf(S.b)]:['put','']},
  board(){const r=this.right();return`${S.st?`<div class="eq ${S.ok?'pop':''}">${S.off?`${S.a} − <em>${S.ok?S.b:'?'}</em> = ${S.n}`:`${S.n} = ${S.a} + <em>${S.ok?S.b:'?'}</em>`}</div>`:''}
    <div class="saw ${S.st?'level':''}" role="group" aria-label="Left side ${bl(S.n)}. Right side ${bl(r)}."><div class="beam"><div class="pan">${set(S.n,4,PAN,()=>block('var(--red)'))}</div><div class="pan">${set(r,4,PAN,i=>S.off&&!S.st?block('var(--teal)',{id:'u'+i,a:'put',l:'Take this block off'}):i<S.a?block('var(--teal)'):block('var(--yel)',{n:i===r-1}))}</div></div><div class="pivot"></div></div>
    ${S.off&&S.k?`<div class="pile">${set(S.k,7,T,()=>block('var(--yel)'))}</div>`:!S.off&&!S.st?`<div class="pile">${set(S.pile-S.k,7,M,i=>block('var(--yel)',{id:'p'+i,a:'put',l:'Add a block to the right side'}))}</div>`:''}`},
  foot:()=>S.st?picks(S.ch):'',
  put(){if(S.st)return;S.k++;tone(S.k-1);draw();if(this.right()===S.n)later(()=>{S.st=1;S.ch=near(S.b);tell(`Both sides are the same! How many did you ${S.off?'take off':'add'}?`)},900)},
  pick(c){if(c!==S.b)return oops(`Not ${c}. Count the yellow blocks.`);win(S.off?`Yes! ${S.a} take away ${S.b} leaves ${S.n}.`:`Yes! ${S.a} and ${S.b} make ${S.n}.`)}},
pat:{t:'Patterns',icon:sh('<circle cx="12" cy="18" r="10" fill="#e4523b"/><rect x="27" y="8" width="19" height="19" rx="4" fill="#12798c"/><circle cx="12" cy="44" r="10" fill="#e4523b"/><rect x="28" y="35" width="19" height="19" rx="4" fill="none" stroke="#f6b93b" stroke-width="4" stroke-dasharray="6 5"/>'),
  make(q){let row,ans,ch,unit=0,by=0;
    if(q>2){by=any([1,2,5,10]);const s=by===1?R(1,6):by===2?R(1,4)*2:by;row=[0,1,2,3].map(i=>s+by*i);ans=s+by*4;ch=[ans,ans+(by===1?2:1),ans-by].filter(x=>x>0);if(ch.length<3)ch.push(ans+by*2);if(q===4){const at=R(1,3),all=[...row,ans];ans=all[at];all[at]='?';row=all;ch=[ans,ans+(by===1?2:1),ans-by>0?ans-by:ans+by*3]}}
    else{const fam=[['red block','blue block','yellow block'],['frog','duck','fish','bee','apple','bird'],['circle','square','triangle']][q],[a,b,c]=mix(fam),u=[[a,b],any([[a,a,b],[a,b,b]]),[a,b,c]][q],len=u.length*2+R(1,u.length-1);row=Array.from({length:len},(_,i)=>u[i%u.length]);ans=u[len%u.length];unit=u.length;ch=[a,b,c]}
    return{row,ans,mid:q===4,ch:q>2?ch.sort((x,y)=>x-y):mix(ch),unit,by,help:0,msg:q===4?'What is missing?':'What comes next?'}},
  hint(){return['pick',S.ch.indexOf(S.ans)]},
  board(){return`<div class="pat" role="img" aria-label="${S.row.join(', ')}, ${S.mid?'':`then ${S.ok?S.ans:'what?'}`}">${S.row.map((x,i)=>x==='?'?`<span class="tk ${S.ok?'pop':'gap'}">${S.ok?S.ans:'?'}</span>${S.help&&i<S.row.length-1?`<span class="jump">+${S.by}</span>`:''}`:`<span class="tk ${(S.help||S.ok)&&S.unit?'g'+(Math.floor(i/S.unit)%2):''}">${tok(x)}</span>${S.by&&(S.help||S.ok)&&!(S.mid&&i===S.row.length-1)?`<span class="jump">+${S.by}</span>`:''}`).join('')}${S.mid?'':`<span class="tk ${S.ok?'pop g'+(S.unit?Math.floor(S.row.length/S.unit)%2:0):'gap'}">${S.ok?tok(S.ans):'?'}</span>`}</div>`},
  foot:()=>picks(S.ch,tok),
  pick(c){if(c!==S.ans){S.help=1;return oops(S.unit?'Look again. Look for the part that repeats.':'Look again. See how the numbers change.')}win('Yes! You found the pattern!')}}
};

const GROUPS={'More number games':['bond','ways','fact','tens','bars','diff'],Puzzles:['saw','pyr','pat','path','shape','who','mys']};

/* Ten more games */
const NUMS=[12,14,17,21,23,25,32,34,36,41,43,45],ORD=['first','second','third','fourth'];
const words=(ch,f)=>`<div class="picks tall">${ch.map((c,i)=>`<button class="pick wide" id="k${i}" data-a="pick:${i}" ${S.wrong.includes(i)?'disabled':''}>${f(c)}</button>`).join('')}</div>`;
const eq=h=>`<div class="eq ${S.ok?'pop':''}">${h}</div>`,q_=(v,hide)=>hide?'<em>?</em>':v;
/* A bar of n cells. o.solid shows one plain bar with a number. o.tap makes the cells from o.from on tappable. */
const bar=(n,k,o={})=>o.solid?`<div class="bar1 solid" style="--k:${k};--n:${n}">${o.t||n}</div>`:`<div class="bar1">${Array.from({length:n},(_,i)=>{const e=o.empty&&o.empty(i),t=o.tap&&o.tap(i);return t?`<button id="${o.id||'x'}${i}" data-a="cell:${i}" class="${e?'none':''}" aria-label="Bar block ${i+1}" style="--k:${k}"></button>`:`<b class="${e?'none':''} ${o.out&&o.out(i)?'out':''}" style="--k:${o.k2&&o.k2(i)||k}"></b>`}).join('')}</div>`;
const stick='<svg class="stick" viewBox="0 0 10 60" aria-hidden="true"><rect x="2" y="1" width="6" height="58" rx="3" fill="#a8623a"/><path d="M4 8v40" stroke="#c98a5a" stroke-width="1.500"/></svg>';
const bundle='<svg class="bundle" viewBox="0 0 60 60" aria-hidden="true">'+Array.from({length:10},(_,i)=>`<rect x="${2+i*5.6}" y="1" width="5" height="58" rx="2.500" fill="${i%2?'#a8623a':'#8a4b2a'}"/>`).join('')+'<rect y="25" width="60" height="10" rx="3" fill="#e4523b"/></svg>';
const tens=(t,o)=>`<div class="sticks" role="img" aria-label="${t} tens and ${o} ones">${bundle.repeat(t)}<span>${stick.repeat(o)}</span></div>`;
const frame=(n,t)=>`<div class="raft">${set(t,5,T,i=>i<n?block('var(--red)'):'<span class="b" style="--k:#0003;box-shadow:none"></span>')}</div>`;
/* Shapes. Each picture is a list of [shape, drawing]; the child fills them in order. */
const SH={square:'<rect x="8" y="8" width="44" height="44" fill="#12798c"/>',triangle:'<path d="M30 7l25 45H5z" fill="#e4523b"/>',circle:'<circle cx="30" cy="30" r="24" fill="#f6b93b"/>',rectangle:'<rect x="4" y="17" width="52" height="26" fill="#8a4b2a"/>','half circle':'<path d="M4 20h52a26 26 0 0 1-52 0z" fill="#5cc0cc"/>'};
const COL={square:'#12798c',triangle:'#e4523b',circle:'#f6b93b',rectangle:'#8a4b2a','half circle':'#5cc0cc'};
const PICT={house:[['square','M50 90h100v100h-100z'],['triangle','M100 20L165 90H35z'],['rectangle','M85 135h30v55h-30z'],['circle','M85 65a15 15 0 1 0 30 0a15 15 0 1 0 -30 0z']],
 boat:[['half circle','M25 130h150a75 60 0 0 1 -150 0z'],['rectangle','M95 25h10v105h-10z'],['triangle','M112 35L165 120H112z'],['circle','M20 40a20 20 0 1 0 40 0a20 20 0 1 0 -40 0z']],
 rocket:[['rectangle','M70 70h60v90h-60z'],['triangle','M100 12L132 70H68z'],['circle','M83 100a17 17 0 1 0 34 0a17 17 0 1 0 -34 0z'],['square','M85 160h30v30h-30z']]};
const TURN=['M20 20V180H180z','M20 180V20A160 160 0 0 1 180 180z','M20 20H90V110H180V180H20z'];
const HOMES=['#e4523b','#12798c','#f6b93b','#8a4b2a'];

Object.assign(G,{
ways:{t:'All the ways',icon:sh('<g><rect x="3" y="4" width="54" height="14" rx="4" fill="#e4523b"/><path d="M39 4h14a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H39z" fill="#12798c"/><rect x="3" y="23" width="54" height="14" rx="4" fill="#12798c"/><path d="M7 23h20v14H7a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z" fill="#e4523b"/><rect x="3" y="42" width="54" height="14" rx="4" fill="#12798c"/></g>'),
  /* Even puzzles: find every pair. Odd puzzles: one pair is missing from the list. */
  make(q){const n=[3,5,4,8,5][q];if(q%2){const a=R(1,n-1);return{n,a,st:1,ch:mix([a,...mix(Array.from({length:n+1},(_,i)=>i).filter(x=>x!==a)).slice(0,2)]),msg:`These are ways to make ${n}. Which one is missing?`}}
    return{n,a:n,st:0,got:[],msg:`Find all the ways to make ${n}. Tap the blocks to change them.`}},
  hint(){if(S.st)return['pick',S.ch.indexOf(S.a)];if(!S.got.includes(S.a))return['keep',''];const t=Array.from({length:S.n+1},(_,i)=>i).find(x=>!S.got.includes(x));return['flip',t===0?0:t-1]},
  row(a,hide){return`<div class="way ${hide?'gap':''}">${hide?'?':bar(S.n,'var(--teal)',{k2:i=>i<a?'var(--red)':''})+`<span>${a} + ${S.n-a}</span>`}</div>`},
  board(){const all=Array.from({length:S.n+1},(_,i)=>S.n-i);
    if(S.st)return`<div class="wayl">${all.map(a=>this.row(a,a===S.a&&!S.ok)).join('')}</div>`;
    return`${S.ok?'':`<div class="raft">${`<div class="set" style="--c:${S.n};--s:${M}">${Array.from({length:S.n},(_,i)=>block(i<S.a?'var(--red)':'var(--teal)',{id:'f'+i,a:'flip:'+i,l:'Change this block'})).join('')}</div>`}</div>`}<div class="wayl">${all.map(a=>S.got.includes(a)?this.row(a):`<div class="way gap"></div>`).join('')}</div>`},
  foot(){return S.st?words(S.ch,a=>`${a} + ${S.n-a}`):`<button class="go" id="keep" data-a="keep">Keep this way</button>`},
  flip(i){i=+i;S.k=1;S.a=S.a===i+1?i:i+1;tone(S.a);draw()},
  keep(){S.k=1;if(S.got.includes(S.a)){mood='nope';return tell('You have that one. Try another.')}S.got.push(S.a);if(S.got.length>S.n)return win(`Yes! You found all the ways to make ${S.n}!`);tell(`${S.a} and ${S.n-S.a} make ${S.n}.`)},
  pick(a){if(a!==S.a)return oops('Look again. See how the numbers change.');win(`Yes! ${a} and ${S.n-a} make ${S.n}.`)}},
fact:{t:'Fact family',icon:sh('<path d="M4 28L30 6l26 22v28H4z" fill="#e4523b"/><path d="M15 34h12M21 28v12M34 34h12M15 48h12M34 45h12M34 50h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
  make(q){const n=R(...RANGE[q]);let a;do a=R(1,n-1);while(a*2===n);const b=n-a;
    if(q%2){const bad=any([`${n} + ${a} = ${b}`,`${a} − ${b} = ${n}`,`${n} + ${b} = ${a}`]),ch=mix([bad,...mix([`${a} + ${b} = ${n}`,`${n} − ${a} = ${b}`,`${n} − ${b} = ${a}`]).slice(0,2)]);return{n,a,b,st:9,bad,ch,help:0,msg:'Which sum does not belong?'}}
    return{n,a,b,st:0,help:0,ch:near(n),msg:'These numbers are a family. Fill in each sum.'}},
  sums:()=>[[S.a,'+',S.b,S.n],[S.b,'+',S.a,S.n],[S.n,'−',S.a,S.b],[S.n,'−',S.b,S.a]],
  hint(){return['pick',S.ch.indexOf(S.st===9?S.bad:this.sums()[S.st][3])]},
  board(){const c=(n,k,m)=>`<div class="part ${m}" style="border-color:${k}">${S.help?dots(n,k):''}${n}</div>`;return`<div class="fam">${c(S.a,'var(--teal)','')}${c(S.n,'var(--red)','whole')}${c(S.b,'var(--teal)','')}</div>${S.st===9?'':`<div class="facts">${this.sums().map(([x,o,y,z],i)=>`<div class="fact ${i===S.st&&!S.ok?'now':''}">${x} ${o} ${y} = ${i<S.st||S.ok?z:'?'}</div>`).join('')}</div>`}`},
  foot(){return S.st===9?words(S.ch,x=>x):picks(S.ch)},
  pick(c){if(S.st===9){if(c!==S.bad){S.help=1;return oops('That one belongs. Look again.')}return win('Yes! That one does not belong.')}
    const[x,o,y,z]=this.sums()[S.st];if(c!==z){S.help=1;return oops(`Not ${c}. ${o==='+'?'Add the two parts.':'Take one part from the whole.'}`)}
    const m=o==='+'?`${x} and ${y} make ${z}.`:`${x} take away ${y} leaves ${z}.`;if(S.st===3)return win('Yes! '+m);S.st++;S.wrong=[];S.help=0;S.ch=near(this.sums()[S.st][3]);tone(S.st+2);tell('Yes! '+m)}},
tens:{t:'Tens and ones',icon:sh(Array.from({length:6},(_,i)=>`<rect x="${3+i*5}" y="6" width="4.500" height="48" rx="2" fill="${i%2?'#a8623a':'#8a4b2a'}"/>`).join('')+'<rect x="1" y="26" width="33" height="8" rx="3" fill="#e4523b"/><rect x="42" y="6" width="5" height="48" rx="2" fill="#a8623a"/><rect x="51" y="6" width="5" height="48" rx="2" fill="#a8623a"/>'),
  /* 0: tie ten sticks. 1, 3: read a number. 2, 4: build a number. */
  make(q){if(!q){const n=R(11,19);return{n,st:0,ch:[],msg:`There are ${n} sticks. Tap to tie ten together.`}}
    const n=any(NUMS.filter(x=>q<3?x<30:x>20)),t=Math.floor(n/10),o=n%10;if(q%2)return{n,st:2,ch:mix([n,o*10+t,n+(o<5?1:-1)]),msg:'How many sticks?'};return{n,st:3,t:0,o:0,msg:`Make ${n}. Add tens and ones.`}},
  hint(){return S.st===0?['tie','']:S.st===1?['pick',S.ch.indexOf(S.n-10)]:S.st===2?['pick',S.ch.indexOf(S.n)]:S.t<Math.floor(S.n/10)?['add','t']:S.o<S.n%10?['add','o']:['check','']},
  board(){if(S.st===0)return`<button class="raft" id="tie" data-a="tie" aria-label="Tie ten sticks together"><div class="sticks loose">${stick.repeat(S.n)}</div></button>`;
    if(S.st===3)return`<div class="eq">${S.n}</div><div class="raft">${S.t+S.o?tens(S.t,S.o):'<span style="color:#fff">No sticks yet</span>'}</div>`;
    return`<div class="raft">${tens(Math.floor(S.n/10),S.n%10)}</div>${S.ok?eq(`${S.n}`):S.st===1?eq(`${S.n} = 10 + ?`):''}`},
  foot(){return S.st===0?'':S.st===3?`<div class="picks"><button class="pick wide" id="at" data-a="add:t">+ ten</button><button class="pick wide" id="ao" data-a="add:o">+ one</button><button class="pick wide" id="clr" data-a="clear" ${S.t+S.o?'':'disabled'}>Clear</button></div><button class="go" id="check" data-a="check" style="margin-top:0.875rem">Done</button>`:picks(S.ch)},
  tie(){if(S.st)return;S.k=1;S.st=1;S.ch=near(S.n-10);S.fresh=1;tone(5);tell('One ten! How many ones are left?')},
  add(x){S.k=1;if(x==='t'&&S.t<5)S.t++;if(x==='o'&&S.o<9)S.o++;tone(x==='t'?8:3);draw()},
  clear(){S.t=S.o=0;draw()},
  check(){if(S.t*10+S.o===S.n)return win(`Yes! ${S.n}.`);mood='nope';S.miss++;tell('Look again. Count the tens first.')},
  pick(c){if(S.st===1){if(c!==S.n-10)return oops(`Not ${c}. Count the loose sticks.`);return win(`Yes! Ten and ${c} make ${S.n}.`)}if(c!==S.n)return oops('Look again. Count the tens first.');win(`Yes! ${S.n}.`)}},
bars:{t:'Bar stories',icon:sh('<path d="M4 16q0-8 8-8h15l3-5 3 5h15q8 0 8 8" fill="none" stroke="#8a4b2a" stroke-width="3"/><rect x="3" y="22" width="34" height="18" rx="3" fill="#e4523b"/><rect x="38" y="22" width="19" height="18" rx="3" fill="#12798c"/>'),
  make(q){const add=q%2===0,t=any(STORY.filter(x=>x[1]===(add?'add':'sub')));const top=[R(5,6),R(5,7),R(7,9),R(8,10),R(9,10)][q],b=R(2,Math.min(5,top-2)),solid=q>2;
    const o={pic:t[0],add,b,a:add?top-b:top,ans:add?top:top-b,hit:[],solid,help:0,st:solid?1:0};const m=t[2](o.a,b);return{...o,ch:near(o.ans),msg:solid?`${m} ${add?'How many now?':'How many are left?'}`:`${m} Tap to show it on the bar.`}},
  hint(){return S.st?['pick',S.ch.indexOf(S.ans)]:['cell',Array.from({length:S.add?S.ans:S.a},(_,i)=>i).find(i=>(S.add?i>=S.a:i>=S.a-S.b)&&!S.hit.includes(i))]},
  board(){const show=S.solid&&!S.help&&!S.ok,n=S.add?S.ans:S.a,live=i=>S.add?i>=S.a:i>=S.a-S.b;
    const lab=S.add?`${S.st?q_(S.ans,!S.ok):'?'}`:S.a;
    const body=show?(S.add?`<div class="bar1">${bar(S.a,'var(--red)',{solid:1})}${bar(S.b,'var(--teal)',{solid:1})}</div>`:`<div class="bar1">${bar(S.a-S.b,'var(--red)',{solid:1,t:'?'})}${bar(S.b,'var(--teal)',{solid:1})}</div>`):bar(n,'var(--red)',{tap:i=>!S.st&&live(i)&&!S.hit.includes(i),empty:i=>S.add&&!S.st&&live(i)&&!S.hit.includes(i),out:i=>!S.add&&(S.st||S.hit.includes(i))&&live(i),k2:i=>S.add&&live(i)?'var(--teal)':''});
    return`<div class="pica" aria-hidden="true">${PIC[S.pic]}</div><div class="model"><div class="brace"><span>${lab}</span></div>${body}</div>${S.st?eq(`${S.a} ${S.add?'+':'−'} ${S.b} = ${q_(S.ans,!S.ok)}`):''}`},
  foot:()=>S.st?picks(S.ch):'',
  cell(i){i=+i;if(S.st||S.hit.includes(i))return;S.k=1;S.hit.push(i);tone(S.hit.length);draw();say(String(S.hit.length));if(S.hit.length===S.b)later(()=>{S.st=1;tell(S.add?'How many now?':'How many are left?')},1000)},
  pick(c){if(c!==S.ans){S.help=1;return oops(`Not ${c}. ${S.add?'Count all the blocks.':'Count the blocks still there.'}`)}win(S.add?`Yes! ${S.a} and ${S.b} make ${S.ans}.`:`Yes! ${S.a} take away ${S.b} leaves ${S.ans}.`)}},
diff:{t:'How many more?',icon:sh('<rect x="3" y="12" width="54" height="15" rx="3" fill="#e4523b"/><rect x="3" y="33" width="32" height="15" rx="3" fill="#12798c"/><rect x="38" y="34" width="18" height="13" rx="3" fill="none" stroke="#f6b93b" stroke-width="3" stroke-dasharray="5 4"/>'),
  /* 0: tap the extra blocks. 1: fewer. 2: numbers on plain bars. 3: add until the same. 4: plain bars, fewer. */
  make(q){const a=R(...RANGE[q]),d=R(1,Math.min(5,a-1)),b=a-d,w=q===1||q===4?'How many fewer blue blocks?':'How many more red blocks?';return{a,b,d,m:q,w,hit:[],help:0,ch:near(d),st:q===0||q===3?0:1,msg:q===0?'Tap the extra red blocks.':q===3?'Add blue blocks to make them the same.':w}},
  hint(){return S.st?['pick',S.ch.indexOf(S.d)]:['cell',Array.from({length:S.a},(_,i)=>i).find(i=>i>=S.b&&!S.hit.includes(i))]},
  board(){const solid=(S.m===2||S.m===4)&&!S.help&&!S.ok,h=i=>S.hit.includes(i);if(solid)return`<div class="model">${`<div class="bar1">${bar(S.a,'var(--red)',{solid:1})}</div><div class="bar1">${bar(S.b,'var(--teal)',{solid:1})}<div class="bar1 solid none" style="--n:${S.d}">?</div></div>`}</div>`;
    return`<div class="model">${bar(S.a,'var(--red)',{id:'r',tap:i=>S.m===0&&!S.st&&i>=S.b&&!h(i),k2:i=>i>=S.b&&(h(i)||S.ok)?'var(--yel)':''})}${S.m===3?bar(S.a,'var(--teal)',{id:'t',tap:i=>!S.st&&i>=S.b&&!h(i),empty:i=>i>=S.b&&!h(i),k2:i=>i>=S.b?'var(--yel)':''}):bar(S.b,'var(--teal)')}</div>`},
  foot:()=>S.st?picks(S.ch):'',
  cell(i){i=+i;if(S.st||S.hit.includes(i))return;S.k=1;S.hit.push(i);tone(S.hit.length);draw();say(String(S.hit.length));if(S.hit.length===S.d)later(()=>{S.st=1;tell(S.m===3?'How many did you add?':S.w)},1000)},
  pick(c){if(c!==S.d){S.help=1;return oops(`Not ${c}. ${S.m===3?'Count the yellow blocks.':'Count the extra red blocks.'}`)}win(`Yes! ${S.a} is ${S.d} more than ${S.b}.`)}},
pyr:{t:'Number pyramid',icon:sh('<rect x="20" y="4" width="20" height="16" rx="3" fill="#f6b93b"/><rect x="9" y="22" width="20" height="16" rx="3" fill="#e4523b"/><rect x="31" y="22" width="20" height="16" rx="3" fill="#e4523b"/><g fill="#12798c"><rect x="1" y="40" width="18" height="16" rx="3"/><rect x="21" y="40" width="18" height="16" rx="3"/><rect x="41" y="40" width="18" height="16" rx="3"/></g>'),
  /* Rows go from the top down. todo lists the hidden blocks in the order they can be worked out. */
  make(q){let rows,todo;if(q===0||q===2){const a=R(2,5),b=R(1,5);rows=[[a+b],[a,b]];todo=q?[[1,1]]:[[0,0]]}else{const a=R(1,3),b=R(1,2),c=R(1,3);rows=[[a+2*b+c],[a+b,b+c],[a,b,c]];todo=q===1?[[1,0],[1,1],[0,0]]:q===3?[[2,1],[1,1],[0,0]]:[[1,1],[2,1],[2,2]]}
    const o={rows,todo,at:0,help:0};return{...o,...this.ask(o)}},
  ask(o){const[r,c]=o.todo[o.at],up=o.rows[r+1]&&!o.todo.slice(o.at).some(([x,y])=>x===r+1&&(y===c||y===c+1));return{up,ch:near(o.rows[r][c]),msg:up?'Find the yellow block. Add the two blocks below it.':'Find the yellow block. Use the block on top.'}},
  val(){const[r,c]=S.todo[S.at];return S.rows[r][c]},
  hint(){return['pick',S.ch.indexOf(this.val())]},
  near2(){const[r,c]=S.todo[S.at];if(S.up)return[S.rows[r+1][c],S.rows[r+1][c+1]];const p=r-1,k=c>0&&!S.todo.slice(S.at).some(([x,y])=>x===r&&y===c-1)?c-1:c;return[S.rows[p][k],S.rows[r][k===c?c+1:c-1]]},
  board(){const hid=(r,c)=>!S.ok&&S.todo.findIndex(([x,y])=>x===r&&y===c)>=S.at;let h='';if(S.help&&!S.ok){const[x,y]=this.near2();h=`<div class="raft" style="gap:1.375rem">${S.up?set(x,3,T,()=>block('var(--red)'))+set(y,3,T,()=>block('var(--teal)')):set(x,5,T,i=>block(i<y?'var(--teal)':'var(--red)'))}</div>`}
    return`<div class="pyr">${S.rows.map((w,r)=>`<div>${w.map((v,c)=>{const x=hid(r,c),n=x&&S.todo[S.at][0]===r&&S.todo[S.at][1]===c;return`<span class="${n?'now':x?'hid':''}">${x?(n?'?':''):v}</span>`}).join('')}</div>`).join('')}</div>${h}`},
  foot:()=>picks(S.ch),
  pick(c){if(c!==this.val()){S.help=1;return oops(`Not ${c}. ${S.up?'Add the two blocks below it.':'Look at the block on top.'}`)}S.at++;S.help=0;S.wrong=[];tone(S.at+3);if(S.at===S.todo.length)return win('Yes! The pyramid is finished!');Object.assign(S,this.ask(S));tell('Yes! '+S.msg)}},
path:{t:'Bo’s path',icon:sh('<ellipse cx="13" cy="46" rx="11" ry="8" fill="#c9b49a"/><ellipse cx="31" cy="30" rx="11" ry="8" fill="#f6b93b"/><ellipse cx="48" cy="13" rx="11" ry="8" fill="#c9b49a"/>'),
  /* Even: hop stone to stone, each pair makes the target. Odd: find the two stones. */
  make(q){const t=[5,10,10,10,10][q],n=t===5?'five':'ten';if(q%2){let l;do l=mix([1,2,3,4,5,6,7,8,9]).slice(0,6);while(l.filter((x,i)=>l.some((y,j)=>j>i&&x+y===t)).length!==1);return{t,n,l,sel:[],st:1,msg:'Find two stones that make ten.'}}
    return{t,n,st:0,at:0,help:0,...this.stone(t,n)}},
  stone(t,n){const c=R(1,t-1);let ch;do ch=mix([t-c,R(1,t-1),R(1,t-1)]);while(new Set(ch).size<3);return{c,ch,msg:`Bo is on ${c}. Which stone makes ${n} with it?`}},
  hint(){return S.st?['two',S.l.findIndex((x,i)=>!S.sel.includes(i)&&S.l.some((y,j)=>j!==i&&x+y===S.t))]:['pick',S.ch.indexOf(S.t-S.c)]},
  board(){if(S.st)return`<div class="stones" style="grid-template-columns:repeat(3,clamp(4.375rem,22vw,6rem));gap:0.875rem">${S.l.map((x,i)=>`<button class="stone ${S.sel.includes(i)?'at':''}" id="w${i}" data-a="two:${i}">${x}</button>`).join('')}</div>${S.ok?eq(`${S.l[S.sel[0]]} + ${S.l[S.sel[1]]} = 10`):''}`;
    return`<div class="cross">${[0,1,2,3].map(i=>`<span class="stone ${i===S.at?'at':''}">${i===S.at?`${bo}<b>${S.ok?'':S.c}</b>`:i<S.at?'✓':''}</span>`).join('')}</div>${S.ok?'':eq(`${S.c} + ? = ${S.t}`)}${S.help&&!S.ok?frame(S.c,S.t):''}`},
  foot:()=>S.st?'':`<div class="picks">${S.ch.map((c,i)=>`<button class="stone big1" id="k${i}" data-a="pick:${i}" ${S.wrong.includes(i)?'disabled':''}>${c}</button>`).join('')}</div>`,
  two(i){i=+i;S.k=1;if(S.sel.includes(i)){S.sel=S.sel.filter(x=>x!==i);return draw()}S.sel.push(i);tone(S.l[i]);if(S.sel.length<2){draw();return say(String(S.l[i]))}const[x,y]=S.sel.map(j=>S.l[j]);if(x+y===S.t)return win(`Yes! ${x} and ${y} make ${S.t}.`);S.sel=[];mood='nope';S.miss++;tell('That does not make ten. Try another.')},
  pick(c){if(c+S.c!==S.t){S.help=1;return oops(`Not ${c}. Count the empty spaces.`)}S.at++;S.help=0;S.wrong=[];tone(S.at+3);if(S.at===3)return win('Yes! Bo is across the river!');Object.assign(S,this.stone(S.t,S.n));tell('Yes! '+S.msg)}},
shape:{t:'Shape builder',icon:sh('<path d="M30 3l25 23H5z" fill="#e4523b"/><path d="M11 27h38v30H11z" fill="#12798c"/><circle cx="30" cy="42" r="8" fill="#f6b93b"/>'),
  make(q){if(q%2){const f=any(TURN),r=R(1,3);return{st:1,f,r,turn:0,msg:'Tap to turn the shape until it fits.'}}const name=['house','boat','rocket'][q/2];const o={st:0,name,list:PICT[name],at:0};return{...o,...this.ask(o)}},
  ask(o){const s=o.list[o.at][0];return{ch:mix([s,...mix(Object.keys(SH).filter(x=>x!==s&&!(s==='square'&&x==='rectangle')&&!(s==='rectangle'&&x==='square'))).slice(0,2)]),msg:'Which shape fits here?'}},
  hint(){return S.st?['turnit','']:['pick',S.ch.indexOf(S.list[S.at][0])]},
  board(){if(S.st)return`<div class="canvas"><svg viewBox="0 0 200 200" role="img" aria-label="${S.ok?'The shape fits':'An outline to fill'}"><path d="${S.f}" transform="rotate(${S.r*90} 100 100)" fill="#0001" stroke="var(--red)" stroke-width="5" stroke-dasharray="10 8"/>${S.ok?`<path d="${S.f}" transform="rotate(${S.r*90} 100 100)" fill="#e4523b"/>`:''}</svg></div>${S.ok?'':`<button class="turner" id="turn" data-a="turnit" aria-label="Turn the shape"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="${S.f}" transform="rotate(${S.turn*90} 100 100)" fill="#f6b93b"/></svg>Turn</button>`}`;
    return`<div class="canvas"><svg viewBox="0 0 200 200" role="img" aria-label="A ${S.name}, ${S.at} of ${S.list.length} shapes done">${S.list.map(([n,d],i)=>i<S.at?`<path d="${d}" fill="${COL[n]}" stroke="#fff8e8" stroke-width="2"/>`:'').join('')}${S.ok?'':`<path class="slot" d="${S.list[S.at][1]}" fill="#fff" fill-opacity=".75" stroke="#e4523b" stroke-width="4" stroke-dasharray="9 6"/>`}</svg></div>`},
  foot:()=>S.st?'':picks(S.ch,x=>sh(SH[x])),
  turnit(){S.k=1;S.turn=(S.turn+1)%4;tone(S.turn+2);draw();if(S.turn===S.r)later(()=>win('Yes! It fits!'),500)},
  pick(c){const w=S.list[S.at][0];if(c!==w)return oops(`That is a ${c}. Look again.`);S.at++;S.wrong=[];tone(S.at+3);if(S.at===S.list.length)return win(`Yes! You built a ${S.name}!`);Object.assign(S,this.ask(S));tell(`Yes! A ${w}. ${S.msg}`)}},
who:{t:'Who lives where?',icon:sh('<path d="M2 26L16 12l14 14v28H2z" fill="#e4523b"/><path d="M32 26l13-14 13 14v28H32z" fill="#12798c"/><rect x="11" y="36" width="10" height="18" fill="#fff8e8"/><rect x="40" y="36" width="10" height="18" fill="#fff8e8"/>'),
  /* Every clue is enough on its own once the animals before it are home. */
  make(q){const n=q<3?3:4,an=mix(['frog','duck','bird','bee']).slice(0,n),spot=mix([0,1,2,3].slice(0,n)),clue=[];
    if(q===2||q===4){const e=any([0,n-1]);spot.splice(spot.indexOf(e),1);spot.unshift(e);const near1=e?e-1:1;spot.splice(spot.indexOf(near1),1);spot.splice(1,0,near1)}
    an.forEach((x,i)=>{const free=spot.slice(i),last=i===n-1;clue.push(last&&q?`The ${x} gets the empty house.`:i&&(q===2||q===4)&&i===1?`The ${x} is next to the ${an[0]}.`:i&&q&&free.length===2?`The ${x} is not ${ORD[free[1]]}.`:`The ${x} is ${ORD[spot[i]]}.`)});
    return{n,an,spot,clue,at:0,msg:`${clue[0]} Which house is it?`}},
  hint(){return['house',S.spot[S.at]]},
  board(){return`${S.ok?'':`<div class="pica pop">${PIC[S.an[S.at]]}</div>`}<div class="homes">${Array.from({length:S.n},(_,h)=>{const i=S.spot.indexOf(h),in_=S.ok||i<S.at;return`<button id="h${h}" data-a="house:${h}" ${in_?'disabled':''} aria-label="${ORD[h]} house${in_?`, ${S.an[i]}`:', empty'}"><svg viewBox="0 0 100 110" aria-hidden="true"><path d="M50 4L98 46H2z" fill="${HOMES[h]}"/><path d="M12 46h76v60H12z" fill="#fff8e8"/><path d="M30 58h40v48H30z" fill="${in_?'#ffd98f':'#5a3020'}"/></svg>${in_?PIC[S.an[i]]:''}<b>${h+1}</b></button>`}).join('')}</div>`},
  foot:()=>'',
  house(h){h=+h;S.k=1;if(h!==S.spot[S.at]){S.miss++;mood='nope';return tell(`Look again. ${S.clue[S.at]}`)}S.at++;tone(S.at+3);if(S.at===S.n)return win('Yes! Everyone is home!');tell(`Yes! ${S.clue[S.at]} Which house is it?`)}},
mys:{t:'Mystery number',icon:sh('<rect x="8" y="4" width="44" height="52" rx="8" fill="#12798c"/><path d="M21 23q0-10 9.500-10t9.500 9q0 6-6 9-3.500 2-3.500 7" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="30.500" cy="47" r="3.500" fill="#fff"/>'),
  make(q){let c;if(q===2){const n=R(2,8);c=any([[[`It is 1 more than ${n}.`,x=>x===n+1]],[[`It is 1 less than ${n+1}.`,x=>x===n]]])}else if(q===3){const n=R(2,5);c=[[`It is double ${n}.`,x=>x===n*2]]}
    else{const w=[2,3,4][Math.min(q,2)],a=R(2,9-w+(q?0:0)),b=a+w,mid=Array.from({length:w-1},(_,i)=>a+1+i),ans=any(mid);c=[[`It is more than ${a}.`,x=>x>a],[`It is less than ${b}.`,x=>x<b],...mix(mid.filter(x=>x!==ans)).map(n=>[`It is not ${n}.`,x=>x!==n])]}
    const ok=[1,2,3,4,5,6,7,8,9,10].filter(x=>c.every(k=>k[1](x)));return{c,ans:ok[0],only:ok.length===1,out:[],msg:`Find my number. ${c.map(k=>k[0]).join(' ')}`}},
  hint(){return['card',S.ans]},
  board(){return`<ul class="clues">${S.c.map(k=>`<li>${k[0]}</li>`).join('')}</ul><div class="cards">${Array.from({length:10},(_,i)=>`<button class="pick ${S.ok&&i+1===S.ans?'show':''}" id="d${i+1}" data-a="card:${i+1}" ${S.out.includes(i+1)?'disabled':''}>${i+1}</button>`).join('')}</div>`},
  foot:()=>'',
  card(n){n=+n;S.k=1;if(n===S.ans)return win(`Yes! It is ${n}!`);S.out.push(n);S.miss++;mood='nope';tell(`Not ${n}. ${S.c.find(k=>!k[1](n))[0]}`)}}
});

/* Playing */
function later(f,t){const me=S;S.wait=1;setTimeout(()=>{if(S===me){S.wait=0;f()}},t)}
function tell(m){S.msg=m;draw();say(m)}
function oops(m){mood='nope';S.miss++;S.wrong.push(S.last);tell(m)}
function win(m){S.ok=true;mood='yay';if(!S.demo){confetti();const k=P.puz[S.g]=P.puz[S.g]||[0,0];k[1]++;if(!S.miss)k[0]++;save()}S.msg=S.demo?m.replace('Yes! ',''):m;draw();say(S.msg);[0,2,4,5].forEach((x,i)=>setTimeout(()=>tone(x),i*110))}
function ask(g,q,demo){S={v:'q',g,q,fresh:1,ok:false,miss:0,wrong:[],...G[g].make(q)};tilt=0;
  if(demo)return;if(!P.seen[g]){P.seen[g]=1;save();return example()}draw();say(S.msg)}
function example(){const mine=S.demo?S.mine:S;clearTimeout(clock);ask(mine.g,mine.q,1);S.demo=1;S.mine=mine;tell('Watch Bo. '+S.msg);
  const me=S,go=t=>{clock=setTimeout(()=>{if(S!==me)return;if(S.ok)return skip();if(S.wait)return go(300);const st=S.st,[f,x]=G[S.g].hint();
    if(f==='pick'){const el=$('#k'+x);if(el)el.classList.add('show');clock=setTimeout(()=>{if(S===me){run(f,x);go(S.ok?3600:3000)}},still?300:900);return}
    run(f,x);go(S.wait?4200:1000)},t)};go(4800)}
function skip(){clearTimeout(clock);if(!S.demo)return;S=S.mine;S.fresh=1;tilt=0;draw();say('Your turn. '+S.msg)}
function run(f,x){if(S.ok||S.wait)return;if(f==='pick'){S.last=+x;G[S.g].pick(S.ch[+x])}else G[S.g][f](x)}
const act={
  game(g){ask(g,0)},example,skip,again(){say(S.msg)},
  next(){if(S.q<ROUND-1)return ask(S.g,S.q+1);P.done[S.g]=1;save();S={v:'end',g:S.g,fresh:1};confetti();draw();say('Well done!')},
  snd(){P.sound=!P.sound;if(!P.sound)hush();save();draw()}
};
function draw(){
  size();
  const f=document.activeElement&&document.activeElement.id,g=G[S.g];
  if(S.v==='end')app.innerHTML=`<header><button class="small" id="home" data-a="home">Home</button><span class="sp"></span>${soundButton()}</header><main class="play fresh"><div style="width:min(46vw,14.375rem)">${bo}</div><div class="sheet"><h2>You finished the puzzles!</h2><div class="won" style="width:5.625rem;margin:0.5rem auto">${star}</div></div><button class="go" id="nn" data-a="game:${S.g}">Play again</button></main>`;
  else app.innerHTML=`<header><button class="small" id="home" data-a="home">Home</button><ol aria-label="Puzzle ${S.q+1} of ${ROUND}">${RANGE.map((_,i)=>`<li class="dot ${i===S.q?'now':i<S.q?'past':''}"></li>`).join('')}</ol>${soundButton()}</header>
   <main class="play ${S.fresh?'fresh':''}"><button class="say" id="again" data-a="again" aria-label="Hear it again: ${S.msg}">${bo}<h2>${S.msg}</h2></button>${g.board()}
   <div class="foot">${S.ok&&!S.demo?`<button class="go" id="next" data-a="next">Next</button>`:''}${S.ok?'':g.foot()}${S.demo?`<button class="tip" id="skip" data-a="skip" style="margin-top:0.75rem">My turn</button>`:!S.ok&&!S.st&&!S.k&&!S.miss?`<button class="tip" id="ex" data-a="example" style="margin-top:0.75rem">Show me an example</button>`:''}</div></main>`;
  app.classList.toggle('yay',mood==='yay');app.classList.toggle('nope',mood==='nope');app.classList.toggle('hero',S.v!=='q');mood='';S.fresh=0;
  const el=$('[data-new]');if(el&&from&&!still){const q=el.getBoundingClientRect(),x=from.left-q.left,y=from.top-q.top;el.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x*.45}px,${Math.min(y,0)*.5-70}px) rotate(14deg)`,offset:.5},{transform:'none'}],{duration:430,easing:'ease-out'})}from=null;
  const beam=$('.beam');if(beam){const to=Math.max(-9,Math.min(9,(G.saw.right()-S.n)*3));beam.style.transform=`rotate(${to}deg)`;if(!still&&to!==tilt)beam.animate([{transform:`rotate(${tilt}deg)`},{transform:`rotate(${to+(to-tilt)*.35}deg)`,offset:.6},{transform:`rotate(${to}deg)`}],{duration:650,easing:'ease-in-out'});tilt=to}
  const e=f&&document.getElementById(f);if(e)e.focus({preventScroll:true});
}
/* What app.js uses */
const start=g=>{on=true;ask(g,0)};
const stop=()=>{on=false;clearTimeout(clock);S={}};
function click(b){const[a,x]=b.dataset.a.split(':');if(S.demo&&!['snd','skip'].includes(a))return;
  if(act[a])return act[a](x);if(['move','put','cell','add'].includes(a))from=b.getBoundingClientRect();run(a,x)}
const menu=()=>Object.entries(GROUPS).map(([t,l])=>`<h2>${t}</h2><div class="games">${l.map(k=>`<button class="game" id="g-${k}" data-a="puzzle:${k}">${G[k].icon}${G[k].t}${P.done[k]?`<i>${star}</i>`:''}</button>`).join('')}</div>`).join('');
const names=Object.entries(G).map(([k,g])=>[k,g.t]);
return{start,stop,click,menu,names,get on(){return on},get S(){return S},G,run,next:()=>act.next()};
})();
