import { esc } from "./util.ts";
import { THEMES, paperVars } from "./render.ts";
import { shell, HELPERS } from "./ui.ts";
import { BOX_CSS, boxHtml } from "./box3d.ts";

const CSS = `
${BOX_CSS}
body.unwrap{background-color:var(--pbg);background-image:var(--pimg);overflow-x:hidden}
.u-shell{min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:24px 18px;position:relative}
.u-card{width:min(460px,100%);text-align:center;display:grid;gap:10px;justify-items:center}
.u-card h1{font-size:clamp(30px,8vw,44px);line-height:1.08;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.18);text-wrap:balance}
.u-sub{margin:0;color:rgba(255,255,255,.94);font-size:18px;text-shadow:0 1px 0 rgba(0,0,0,.2)}
.u-card.dark h1,.u-card.dark .u-sub,.u-card.dark .u-alt{color:#12281F;text-shadow:none}
.u-stage{position:relative;margin:4px 0 0;--s:clamp(150px,44vw,214px);width:calc(var(--s)*1.7);height:calc(var(--s)*1.7)}
.u-stage .scene{position:absolute;left:0;right:0;top:calc(var(--s)*-.3)}
.hold{position:relative;width:128px;height:128px;border-radius:50%;border:0;cursor:pointer;background:conic-gradient(#fff calc(var(--p,0)*1turn),rgba(255,255,255,.3) 0);color:var(--ink);padding:0;touch-action:none;-webkit-user-select:none;user-select:none;box-shadow:0 8px 0 rgba(0,0,0,.2);margin-top:4px}
.hold span{position:absolute;inset:9px;border-radius:50%;background:#fff;display:grid;place-items:center;font:700 17px/1.2 var(--sans);padding:10px}
.u-alt{background:none;border:0;color:#fff;text-decoration:underline;font:inherit;font-size:15px;cursor:pointer;opacity:.92;margin-top:8px}
.u-card.done .hold,.u-card.done .u-alt,.u-card.done .err{visibility:hidden}
.u-card.done h1,.u-card.done .u-sub{transition:opacity .6s;opacity:0}
.reveal{display:none;width:min(520px,100%);text-align:left;background:#fff;color:var(--ink);padding:26px 22px;border-radius:4px;box-shadow:0 30px 60px -30px rgba(0,0,0,.7);gap:16px}
.reveal.show{display:grid;animation:rise .6s cubic-bezier(.2,1.2,.4,1)}
@keyframes rise{from{transform:translateY(30px) scale(.97);opacity:0}to{transform:none;opacity:1}}
.reveal h1{color:var(--ink);text-shadow:none;font-size:34px;line-height:1.1}
.addr{font:700 20px/1.3 ui-monospace,Menlo,Consolas,monospace;word-break:break-all;background:#EDF4F0;padding:12px 14px;border-radius:8px}
.frame{width:100%;height:280px;border:2px solid #D3DFD9;border-radius:6px;background:#EDF4F0}
.warn{background:#FFF4CC;padding:12px 14px;border-radius:8px;font-size:15px;margin:0}
canvas.confetti{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

export function unwrap(
  nonce: string,
  g: { code: string; to: string; from: string; theme: string; opened: boolean; left?: number; capacity?: number },
): string {
  const t = THEMES[g.theme] || THEMES.confetti;
  const dark = t.fg !== "#FFFFFF";
  const who = g.to || "you";
  const box = boxHtml({ winTag: esc(who), winBody: `<b>${esc(g.from)} sent a gift</b><u></u><u></u>`, winUrl: "moi" });
  const body = g.opened
    ? `<div class="u-shell"><div class="u-card ${dark ? "dark" : ""}"><h1>${(g.capacity || 1) > 1 ? "All the gifts have been opened." : "This gift has been opened."}</h1><p class="u-sub">${(g.capacity || 1) > 1 ? "Every spot from this code is taken." : "Each code works once."} If you opened one, it's saved in this browser.</p><a class="btn" id="mine" style="display:none" href="#">Go to my gift</a><a class="btn ghost" href="/">Wrap a gift of your own</a></div></div>`
    : `<div class="u-shell">
  <div class="u-card ${dark ? "dark" : ""}" id="card">
    <h1>${g.to ? "A gift for " + esc(g.to) : "A gift from " + esc(g.from)}</h1>
    <p class="u-sub">${g.to ? "From " + esc(g.from) : ""}${(g.capacity || 1) > 1 ? (g.to ? " · " : "") + (g.left === 1 ? "Only 1 left" : g.left + " of " + g.capacity + " left") : ""}</p>
    <div class="u-stage" id="ustage">${box}</div>
    <button class="hold" id="hold" type="button" aria-label="Hold to unwrap"><span>Hold to unwrap</span></button>
    <button class="u-alt" id="tap" type="button">Or tap here to unwrap</button>
    <p class="err" id="err" role="alert" style="color:#fff"></p>
  </div>
  <section class="reveal" id="reveal" aria-live="polite">
    <h1>It's yours.</h1>
    <p style="margin:0" id="num"></p>
    <iframe class="frame" id="fr" title="Your gift" style="height:420px"></iframe>
    <a class="btn" id="visit" href="#">Open my gift</a>
    <button class="btn ghost" id="copyEdit" type="button">Copy my link</button>
    <p class="warn"><b>Keep your link.</b> It's saved in this browser, and it's the only way back to your gift.</p>
  </section>
</div>
<canvas class="confetti" id="cv" aria-hidden="true"></canvas>`;
  const script = `
${HELPERS}
var CODE=${JSON.stringify(g.code)};var OPENED=${JSON.stringify(g.opened)};
if(OPENED){
  try{var c=JSON.parse(localStorage.getItem("nook:claim:"+CODE)||"null");if(c){var a=$("#mine");a.style.display="";a.href="/s/"+c.slug;}}catch(e){}
}else{
var scene=$(".scene"),hold=$("#hold"),card=$("#card"),err=$("#err");
function V(k,v){scene.style.setProperty(k,v);}
V("--yaw","-24deg");
var ac=null;
function warm(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();}catch(e){}}
function chime(){try{warm();[523.25,659.25,783.99,1046.5,1318.5].forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.value=f;var t=ac.currentTime+i*0.09;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+1);});}catch(e){}}
function confetti(){
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var cv=$("#cv"),x=cv.getContext("2d");cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio;x.scale(devicePixelRatio,devicePixelRatio);
  var cols=["#D62839","#F2B544","#0E6B4D","#1F9D6B","#FFFFFF"],P=[];
  for(var i=0;i<170;i++){var a=Math.random()*Math.PI*2,s=6+Math.random()*11;P.push({x:innerWidth/2,y:innerHeight*0.42,vx:Math.cos(a)*s,vy:Math.sin(a)*s-8,w:6+Math.random()*7,h:4+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length]});}
  var t0=performance.now();
  (function f(n){var dt=n-t0;x.clearRect(0,0,innerWidth,innerHeight);P.forEach(function(p){p.vy+=.3;p.vx*=.992;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-dt/3200);x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore();});
  if(dt<3300)requestAnimationFrame(f);else x.clearRect(0,0,innerWidth,innerHeight);})(t0);
}
function tween(ms,fn,done){var t0=performance.now();(function f(n){var t=Math.min(1,(n-t0)/ms);fn(1-Math.pow(1-t,3));if(t<1)requestAnimationFrame(f);else done&&done();})(t0);}
var started=false,done=false,t0=0,raf=0,DUR=1100;
function setP(p){hold.style.setProperty("--p",p);}
function begin(){if(done||started)return;started=true;warm();t0=performance.now();try{navigator.vibrate&&navigator.vibrate(15);}catch(e){}tick();}
function stop(){if(done)return;started=false;cancelAnimationFrame(raf);setP(0);V("--rock","0deg");V("--bow","0deg");V("--pop","1");}
function tick(){var n=performance.now(),p=Math.min(1,(n-t0)/DUR);setP(p);V("--rock",(Math.sin(n*.045)*4.5*p)+"deg");V("--bow",(Math.sin(n*.05)*12*p)+"deg");V("--pop",1+p*.07);if(p>=1){finish();}else raf=requestAnimationFrame(tick);}
hold.addEventListener("pointerdown",function(e){e.preventDefault();begin();});
["pointerup","pointerleave","pointercancel"].forEach(function(ev){hold.addEventListener(ev,stop);});
hold.addEventListener("keydown",function(e){if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();begin();}});
hold.addEventListener("keyup",function(e){if(e.key===" "||e.key==="Enter")stop();});
$("#tap").addEventListener("click",function(){warm();setP(1);finish();});
function finish(){
  if(done)return;done=true;cancelAnimationFrame(raf);
  fetch("/api/open/"+CODE,{method:"POST"}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});}).then(function(x){
    if(!x.ok){done=false;started=false;setP(0);V("--rock","0deg");V("--bow","0deg");V("--pop","1");err.textContent=x.j.error||"That didn't work. Try again.";return;}
    var s=x.j;
    try{localStorage.setItem("nook:claim:"+CODE,JSON.stringify({slug:s.slug}));}catch(e){}
    var url=location.origin+"/s/"+s.slug;
    $("#visit").href="/s/"+s.slug;$("#copyEdit").onclick=function(){copy(url,"Link copied");};
    $("#num").textContent=s.left>0?"You were number "+s.n+". "+s.left+" more can still open this code.":"";
    $("#fr").src="/s/"+s.slug;
    card.classList.add("done");V("--rock","0deg");V("--bow","0deg");V("--pop","1");
    chime();confetti();try{navigator.vibrate&&navigator.vibrate([30,50,30,50,120]);}catch(e){}
    tween(900,function(e){V("--lift",e);V("--yaw",(-24+e*14)+"deg");},function(){});
    setTimeout(function(){tween(1000,function(e){V("--rise",e);});},450);
    setTimeout(function(){card.style.display="none";$("#reveal").classList.add("show");window.scrollTo(0,0);},2300);
  }).catch(function(){done=false;started=false;setP(0);err.textContent="No connection. Check your internet and try again.";});
}
}
`;
  return shell({
    title: "A gift for " + g.to,
    body: `<div style="${esc(paperVars(g.theme))}" id="vars">${body}</div>`,
    script,
    nonce,
    bodyAttrs: `class="unwrap" style="${esc(paperVars(g.theme))}"`,
    themeColor: t.bg,
    extraCss: CSS,
  });
}
