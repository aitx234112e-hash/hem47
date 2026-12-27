/* Loading screen on every visit (index.html adds html.loading before first paint, never with reduced motion).
   A click, tap or key press skips it.
   The walk takes MIN ms at a steady pace (about 3s, so it can be watched); it only reaches 100% once the hero's
   parallax layers, the images in the nav and hero, and the fonts have loaded, or after MAX ms. */
(()=>{
const root=document.documentElement,ld=document.getElementById('loader');
if(!ld)return;
if(!root.classList.contains('loading')){ld.remove();return}
const MIN=2800,MAX=8000,t0=performance.now();
const msg=ld.querySelector('.ld-msg'),pct=ld.querySelector('.ld-pct'),track=ld.querySelector('.ld-track'),walker=ld.querySelector('.ld-walker');
const frames=[...ld.querySelectorAll('.ld-me')];

// everything that moves is a transform (bar: scaleX, walker: translate) so nothing re-lays out the page each frame
let span=0;const measure=()=>{span=track.clientWidth-walker.offsetWidth};measure();addEventListener('resize',measure);

let loaded=false,shown=0,frame=0,lastStep=0,finished=false;
const loadImg=src=>new Promise(done=>{const im=new Image();im.onload=im.onerror=done;im.src=src;if(im.complete)done()});
document.addEventListener('DOMContentLoaded',()=>{
 const layers=[...document.querySelectorAll('#scene .layer')].map(el=>(el.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)||[])[1]).filter(Boolean);
 const imgs=[...document.querySelectorAll('.site-nav img, .hero img')].map(im=>im.currentSrc||im.src).filter(Boolean);
 const jobs=[...new Set([...layers,...imgs])].map(loadImg);
 if(document.fonts&&document.fonts.ready)jobs.push(document.fonts.ready);
 Promise.all(jobs).then(()=>{loaded=true});
});

const show=p=>{ld.style.setProperty('--p',p.toFixed(4));ld.style.setProperty('--x',Math.round(p*span)+'px');pct.textContent=Math.round(p*100)+'%'};
const step=i=>{frames[frame].classList.remove('on');frame=i;frames[frame].classList.add('on')};

const finish=(hold=900)=>{
 finished=true;ld.classList.add('done');msg.textContent='Vào hẻm thôi!';step(0);
 setTimeout(()=>{
  ld.classList.add('out');
  const gone=()=>{root.classList.remove('loading');ld.remove()};
  ld.addEventListener('transitionend',gone,{once:true});setTimeout(gone,1500);
 },hold);
};
const skip=()=>{if(finished)return;shown=1;show(1);finish(150)};
ld.addEventListener('pointerdown',skip);
addEventListener('keydown',skip,{once:true});

// the walk goes at a steady pace and takes MIN ms; it waits at 90% until the art and fonts are in (or MAX passes)
let last=t0;
const tick=now=>{
 if(finished)return;
 const t=now-t0,dt=Math.min(now-last,1000);last=now;
 const goal=Math.min(t/MIN,loaded||t>MAX?1:.9);
 const before=shown;
 shown+=(goal-shown)*(1-Math.exp(-dt/120));
 if(goal-shown<.002)shown=goal;
 show(shown);
 if(shown-before>.0005&&now-lastStep>110){step((frame+1)%frames.length);lastStep=now}
 if(shown>=1){finish();return}
 requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
})();
