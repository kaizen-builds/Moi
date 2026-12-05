import { esc } from "./util.ts";
import { THEMES, paperVars } from "./render.ts";
import { THEME_IDS } from "./content.ts";
import { shell, HELPERS } from "./ui.ts";
import { BOX_CSS, boxHtml } from "./box3d.ts";

const enc = (svg: string) => encodeURIComponent(svg).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");

const CSS = `
${BOX_CSS}
html{scroll-behavior:smooth}
.top.fx{position:fixed;left:0;right:0;top:0;z-index:30;max-width:none;padding:12px 18px;pointer-events:none}
.top.fx>*{pointer-events:auto}
.top .nav{display:flex;align-items:center;gap:14px}
.story{position:relative;height:400vh}
.pin{--s:clamp(150px,46vw,224px);--pbg:#0E6B4D;--pimg:none;--rib:#D62839;position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;background:#E4EFF3;background:radial-gradient(90% 46% at 50% 100%,color-mix(in srgb,var(--pbg) 22%,transparent),transparent 72%),linear-gradient(#CFE3EE,#F4F9F8 78%);transition:background .6s}
.pin:before,.pin:after{content:"";position:absolute;left:0;right:0;top:-100%;bottom:0;pointer-events:none;z-index:1;background-repeat:repeat;opacity:.9}
.pin:before{background-image:radial-gradient(circle,#fff 0 2.2px,transparent 3px),radial-gradient(circle,#fff 0 1.6px,transparent 2.4px);background-size:160px 190px,110px 140px;background-position:0 0,40px 60px;animation:snow 22s linear infinite}
.pin:after{background-image:radial-gradient(circle,#fff 0 3px,transparent 4px),radial-gradient(circle,rgba(255,255,255,.9) 0 1.2px,transparent 2px);background-size:240px 280px,90px 120px;background-position:70px 30px,10px 10px;animation:snow 34s linear infinite;filter:blur(.4px)}
@keyframes snow{to{transform:translateY(50%)}}
.slots{position:absolute;left:0;right:0;top:calc(66px + 2.4svh);height:30svh;padding:0 22px;text-align:center;pointer-events:none;z-index:5}
.slot{position:absolute;left:22px;right:22px;top:0;opacity:0;transform:translateY(18px);will-change:opacity,transform}
.slot h1,.slot h2{font-size:clamp(36px,10vw,66px);line-height:1.02;font-weight:600;letter-spacing:-.015em;max-width:11em;margin:0 auto;text-wrap:balance}
.slot p{margin:12px auto 0;max-width:27em;color:var(--muted);font-size:clamp(16px,4.2vw,19px)}
.stage{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:calc(var(--s)*1.7);height:calc(var(--s)*2.02);z-index:2}
.stage .scene{position:absolute;inset:0}
.cta{position:absolute;inset:0;z-index:4;pointer-events:none;will-change:opacity,transform}
.cta .btn,.cta .bigtag{pointer-events:auto}
.cta .btn{position:absolute;left:50%;bottom:0;transform:translateX(-50%);white-space:nowrap}
.cta .btn:active{transform:translateX(-50%) translateY(3px)}
.bigtag{position:absolute;bottom:auto;height:auto;right:calc(var(--s)*-.06);top:calc(var(--s)*1.04);width:min(236px,60vw);background:#fff;padding:12px 18px 12px 34px;clip-path:polygon(0 18px,18px 0,100% 0,100% 100%,0 100%);transform:rotate(-4deg);box-shadow:0 14px 26px -12px rgba(16,26,58,.6);text-align:left;z-index:3;will-change:opacity,transform}
.bigtag:before{content:"";position:absolute;left:13px;top:13px;width:10px;height:10px;border-radius:50%;background:var(--tissue);box-shadow:inset 0 1px 2px rgba(16,26,58,.4)}
.bigtag label{display:block;font:600 13px/1.2 var(--sans);color:var(--muted)}
.bigtag input,.finale .ft input{min-height:0;height:auto;box-shadow:none;border-radius:0;margin:0}
.bigtag input{width:100%;padding:2px 0!important;border:0;background:transparent;font:italic 700 28px/1.2 var(--serif);color:var(--ink);padding:2px 0;outline:none;border-bottom:2px dashed #D3DFD9}
.bigtag input:focus{border-bottom-color:var(--ribbon)}
.bigtag input::placeholder{color:#A9BDB4}
.codeflip{position:absolute;left:50%;top:calc(var(--s)*1.5);transform:translateX(-50%) rotate(-3deg);background:#fff;padding:12px 18px 12px 34px;clip-path:polygon(0 18px,18px 0,100% 0,100% 100%,0 100%);box-shadow:0 14px 26px -12px rgba(16,26,58,.6);z-index:3;opacity:0;will-change:opacity,transform;white-space:nowrap}
.codeflip:before{content:"";position:absolute;left:13px;top:13px;width:10px;height:10px;border-radius:50%;background:var(--tissue);box-shadow:inset 0 1px 2px rgba(16,26,58,.4)}
.codeflip small{display:block;font:600 12px/1.2 var(--sans);color:var(--muted)}
.codeflip b{font:700 clamp(22px,6.4vw,30px)/1.15 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em}
.hint{position:absolute;left:50%;bottom:calc(var(--s)*.02 + 70px);transform:translateX(-50%);color:var(--muted);font-size:14px;z-index:4;pointer-events:none;display:none}
.finale{padding:12vh 20px 8vh;display:grid;gap:44px;justify-items:center;text-align:center;background:var(--tissue);position:relative;z-index:3}
.finale h2{font-size:clamp(34px,9vw,58px);line-height:1.05;max-width:10em}
.finale .row{display:grid;gap:18px;justify-items:center;width:100%}
.finale .ft{position:relative;background:#fff;padding:14px 22px 14px 40px;width:min(320px,86vw);clip-path:polygon(0 20px,20px 0,100% 0,100% 100%,0 100%);box-shadow:0 18px 34px -16px rgba(16,26,58,.55);transform:rotate(-1.5deg);text-align:left}
.finale .ft:before{content:"";position:absolute;left:15px;top:15px;width:11px;height:11px;border-radius:50%;background:var(--tissue);box-shadow:inset 0 1px 2px rgba(16,26,58,.4)}
.finale .ft label{display:block;font:600 13px/1.2 var(--sans);color:var(--muted)}
.finale .ft input{width:100%;border:0;background:transparent;font:italic 700 32px/1.2 var(--serif);color:var(--ink);padding:2px 0;outline:none;border-bottom:2px dashed #D3DFD9}
.finale .ft input:focus{border-bottom-color:var(--ribbon)}
.finale .ft input::placeholder{color:#A9BDB4}
.finale .codebox{margin:0;width:min(520px,100%);text-align:left}
@media (min-width:900px){.slots{top:calc(76px + 3svh)}.pin{--s:clamp(190px,24vw,250px)}}
@media (prefers-reduced-motion:reduce){
 .pin:before,.pin:after{animation:none}
 html{scroll-behavior:auto}
 .story{height:auto}
 .pin{position:relative;height:auto;min-height:100svh;padding:90px 0 40px;display:grid;justify-items:center;gap:20px}
 .slots{position:relative;top:auto;height:auto;padding:0 22px}
 .slot{position:relative;opacity:1!important;transform:none!important}
 .slot+.slot{display:none}
 .stage{position:relative;left:auto;transform:none;bottom:auto}
 .hint,.codeflip{display:none}
}
`;

export function landing(nonce: string): string {
  const themes = THEME_IDS.map((id) => ({ id, pbg: THEMES[id].bg, img: `url(data:image/svg+xml,${enc(THEMES[id].svg)})`, rib: THEMES[id].rib || "#D62839" }));
  const box = boxHtml({
    winTag: `<span id="winfor">Secret Santa</span>`,
    winBody: `<b id="winh"></b><u></u><u></u>`,
    winUrl: "moi",
  });
  const tagInput = (id: string) => `<label for="${id}">Group name</label><input id="${id}" name="name" maxlength="40" autocomplete="off" placeholder="Family 2026">`;
  const body = `
<header class="top fx"><a class="logo" href="/">Moi</a><nav class="nav"><a class="link" href="#code">Have a code?</a><a class="btn small" href="#make">Start a Secret Santa</a></nav></header>
<section class="story" id="story" aria-label="How it works">
 <div class="pin" id="pin" style="${esc(paperVars("confetti"))}">
  <div class="slots">
   <div class="slot" id="s0"><h1>Secret Santa nobody can peek at.</h1><p>Share one code. Everyone unwraps their match on their own phone.</p></div>
   <div class="slot" id="s1"><h2>Everyone adds ideas.</h2><p>People join with just a name and add a few gift ideas. No accounts, no apps.</p></div>
   <div class="slot" id="s2"><h2>One tap draws the names.</h2><p>Nobody can draw themselves, and even the organizer can't peek.</p></div>
   <div class="slot" id="s3"><h2>Open them together. 3, 2, 1.</h2><p>Everyone holds to unwrap, and the host can start a countdown so every phone reveals at once.</p></div>
  </div>
  <div class="stage" id="stage">
   ${box}
   <form class="cta" id="cta" action="/santa/new" method="get">
     <input type="hidden" name="theme" id="theme" value="confetti">
     <div class="bigtag" id="tagwrap">${tagInput("to")}</div>
     <button class="btn" id="go" type="submit">Start a Secret Santa</button>
   </form>
   <div class="codeflip" id="codeflip" aria-hidden="true"><small>Gift code</small><b id="codeText">--------</b></div>
  </div>
  <div class="hint" id="hint">Scroll to see how it works</div>
 </div>
</section>
<section class="finale" id="make">
 <h2>Ready to draw names?</h2>
 <form class="row" action="/santa/new" method="get">
   <input type="hidden" name="theme" id="theme2" value="confetti">
   <div class="ft"><label for="to2">Group name</label><input id="to2" name="name" maxlength="40" autocomplete="off" placeholder="Family 2026"></div>
   <button class="btn" id="go2" type="submit">Start a Secret Santa</button>
 </form>
 <div class="codebox" id="code">
   <h2 style="font-size:26px">Joining a group?</h2>
   <p>Type the 8 letters and numbers the organizer sent.</p>
   <form action="/join" method="get"><input name="code" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH" aria-label="Group code" required><button class="btn" type="submit">Join group</button></form>
 </div>
 <p class="fine" style="padding:0">No accounts, no apps, no peeking. Not even the organizer sees who got whom. Built on Netlify Server for Netlify Unwrapped.</p>
</section>`;

  const script = `
${HELPERS}
var THEMES=${JSON.stringify(themes)};var ORDER=[0,1,2,3,4,5,0];
var story=$("#story"),pin=$("#pin"),stage=$("#stage"),scene=$(".scene"),tag=$("#tagwrap"),cta=$("#cta"),flip=$("#codeflip"),hint=$("#hint");
var slots=[$("#s0"),$("#s1"),$("#s2"),$("#s3")];
var to=$("#to"),to2=$("#to2"),th=$("#theme"),th2=$("#theme2"),go=$("#go"),go2=$("#go2"),winfor=$("#winfor"),winh=$("#winh");
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function clamp(x){return x<0?0:x>1?1:x;}
function seg(p,a,b){return clamp((p-a)/(b-a));}
function easeOut(t){return 1-Math.pow(1-t,3);}
var CH="23456789ABCDEFGHJKMNPQRSTUVWXYZ",FINAL="";for(var i=0;i<8;i++){FINAL+=CH[Math.floor(Math.random()*CH.length)];if(i===3)FINAL+="-";}
var name="";
function nm(){return name||"Sam";}
function sync(src){name=src.value.trim();if(src!==to)to.value=src.value;if(src!==to2)to2.value=src.value;var n=name;go2.textContent=go.textContent;update();}
to.addEventListener("input",function(){sync(to);});to2.addEventListener("input",function(){sync(to2);});
var cur=-1,popT;
function setTheme(i){if(i===cur)return;var first=cur===-1;cur=i;var t=THEMES[i];[pin].forEach(function(el){el.style.setProperty("--pbg",t.pbg);el.style.setProperty("--pimg",t.img);el.style.setProperty("--rib",t.rib);});th.value=t.id;th2.value=t.id;if(!first){scene.style.setProperty("--pop","1.06");clearTimeout(popT);popT=setTimeout(function(){scene.style.setProperty("--pop","1");},140);}}
scene.style.transition="none";
var cube=$(".cube");cube.style.transition="transform .22s cubic-bezier(.3,1.6,.5,1)";
var flipped=false,ft;
function runFlip(){if(flipped)return;flipped=true;var i=0;clearInterval(ft);ft=setInterval(function(){var s="";for(var k=0;k<FINAL.length;k++){s+=k<i?FINAL[k]:(FINAL[k]==="-"?"-":CH[Math.floor(Math.random()*CH.length)]);}$("#codeText").textContent=s;i++;if(i>FINAL.length){clearInterval(ft);$("#codeText").textContent=FINAL;}},65);}
var mx=0;
if(!reduce)window.addEventListener("pointermove",function(e){if(e.pointerType==="mouse"){mx=(e.clientX/innerWidth-.5)*18;schedule();}});
var raf=0;function schedule(){if(!raf)raf=requestAnimationFrame(function(){raf=0;update();});}
function setSlot(el,v){el.style.opacity=v;el.style.transform="translateY("+((1-v)*18)+"px)";}
function update(){
  var p;
  if(reduce){p=0.9;}else{var r=story.getBoundingClientRect(),tot=story.offsetHeight-innerHeight;p=tot>0?clamp(-r.top/tot):0;}
  var idx=Math.min(ORDER.length-1,Math.floor(seg(p,.02,.30)*ORDER.length));
  setTheme(reduce?0:ORDER[idx]);
  if(!reduce){
    setSlot(slots[0],1-seg(p,.04,.11));
    setSlot(slots[1],seg(p,.10,.16)*(1-seg(p,.27,.32)));
    setSlot(slots[2],seg(p,.31,.37)*(1-seg(p,.52,.57)));
    setSlot(slots[3],seg(p,.55,.62));
    var tv=1-seg(p,.03,.09);cta.style.opacity=tv;cta.style.transform="translateY("+((1-tv)*24)+"px)";cta.style.visibility=tv<.02?"hidden":"visible";
    var cv=seg(p,.31,.37)*(1-seg(p,.52,.57));flip.style.opacity=cv;flip.style.transform="translateX(-50%) translateY("+((1-cv)*26)+"px) rotate(-3deg)";
    if(p>.31&&p<.56)runFlip();else if(p<.28)flipped=false;
    hint.style.opacity=1-seg(p,0,.03);
  }
  var shake=reduce?0:seg(p,.55,.63)*(1-seg(p,.66,.70));
  var rock=Math.sin(p*340)*3.6*shake,bow=Math.sin(p*290)*9*shake;
  var lift=reduce?1:easeOut(seg(p,.64,.80)),rise=reduce?1:easeOut(seg(p,.76,.93));
  var yaw=-28+(reduce?0:16*p)+mx;
  var st=scene.style;st.setProperty("--yaw",yaw+"deg");st.setProperty("--lift",lift);st.setProperty("--rise",rise);st.setProperty("--rock",rock+"deg");st.setProperty("--bow",bow+"deg");
  var full="You got Alex!",n=Math.round(full.length*seg(p,.82,.95));winh.textContent=full.slice(0,reduce?full.length:n);
}
window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);
update();
`;
  return shell({ title: "Moi: Secret Santa that nobody can peek at", body, script, nonce, bodyAttrs: "", extraCss: CSS } as any);
}
