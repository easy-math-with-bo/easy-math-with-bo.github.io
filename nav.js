"use strict";
/* Play with arrow keys and Enter, or a TV remote's arrows and OK. It starts at the first arrow press, or at once when the address ends in #tv. */
(()=>{
  const DIR={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},root=document.documentElement,used={};
  let on=false,last=null,lastId='',where='',due=0,had=false;
  const items=()=>[...app.querySelectorAll('button,input,a[href]')].filter(e=>!e.disabled&&e.getBoundingClientRect().width>0);
  const held=()=>{const a=document.activeElement;return a&&app.contains(a)&&!a.disabled?a:null};
  const mid=r=>[r.left+r.width/2,r.top+r.height/2];
  const best=(l,f)=>{let b=null,s=Infinity;for(const e of l){const v=f(e);if(v<s){s=v;b=e}}return b};
  const go=e=>{if(e)e.focus({preventScroll:true})};
  /* the task itself first, not Home or Bo */
  function start(){const l=items(),q=s=>l.find(e=>e.matches(s));return(used[where]&&l.find(e=>e.id===used[where]))||q('#next')||q('#nn')||q('#play')||q('input')||q('main button:not(.say):not(.tip)')||q('main button:not(.say)')||q('main button')||l[0]}
  function settle(){due=0;if(!on)return;const now=app.dataset.page,moved=now!==where;where=now;
    if(moved)return go(start());
    const n=app.querySelector('#next'),done=n&&!had;had=!!n;if(done&&!(held()&&held().closest('header')))return go(n);
    if(held())return;
    if(!last||['next','nn','skip','ex'].includes(lastId)||items().some(e=>e.id==='next'))return go(start());
    const[x,y]=mid(last);go(best(items().filter(e=>e.matches('main button:not(.say):not(.tip)')),e=>{const[a,b]=mid(e.getBoundingClientRect());return Math.hypot(a-x,b-y)})||start())}
  const soon=()=>{if(!due)due=requestAnimationFrame(settle)};
  new MutationObserver(soon).observe(app,{childList:true});
  document.addEventListener('focusin',e=>{last=e.target.getBoundingClientRect();lastId=e.target.id});
  app.addEventListener('click',e=>{const b=e.target.closest('main button');if(b&&/^(home|cat-)/.test(app.dataset.page))used[app.dataset.page]=b.id},true);
  function begin(){on=true;root.classList.add('keys');where=app.dataset.page}
  addEventListener('pointerdown',()=>{if(location.hash!=='#tv'){on=false;root.classList.remove('keys')}});
  /* One long press must not also press something on the next page */
  addEventListener('keydown',e=>{if((e.key==='Enter'||e.keyCode===13)&&e.repeat){e.preventDefault();e.stopPropagation()}},true);
  addEventListener('keydown',e=>{const d=DIR[e.key];if(!d||e.ctrlKey||e.altKey||e.metaKey)return;const h=held(),first=!on;
    if(first)begin();
    if(h&&h.type==='range'&&d[0]){e.preventDefault();h.value=+h.value+d[0]*20;h.dispatchEvent(new Event('input',{bubbles:true}));return}
    if(h&&h.id==='ans'&&d[0])return;
    e.preventDefault();if(!h||first&&h.id==='')return go(start());
    const r=h.getBoundingClientRect(),[x,y]=mid(r),far=loose=>e=>{if(e===h)return Infinity;const b=e.getBoundingClientRect(),[cx,cy]=mid(b),dx=cx-x,dy=cy-y,along=d[0]?dx*d[0]:dy*d[1],off=Math.abs(d[0]?dy:dx),gap=d[0]?Math.max(0,b.top-r.bottom,r.top-b.bottom):Math.max(0,b.left-r.right,r.left-b.right);return along<8||!loose&&along<off*.35?Infinity:along+gap*2+off*.4};
    go(best(items(),far(false))||best(items(),far(true)))});
  if(location.hash==='#tv'){root.classList.add('tv');size();fit();begin();go(start())}
})();
