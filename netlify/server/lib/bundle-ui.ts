import { esc } from "./util.ts";
import { THEME_IDS } from "./content.ts";
import { THEMES, paperVars } from "./render.ts";
import { shell, HELPERS } from "./ui.ts";
import { BOX_CSS, boxHtml } from "./box3d.ts";

const LAYER_EMOJI = ["🎁", "💛", "🎂", "🌟", "😂", "🥹", "🔥", "🎉", "☕", "🌻", "🎶", "🕊️"];
const REACTIONS = ["❤️", "😂", "🥹", "😭", "🔥", "🙏"];
const OCC: Record<string, { label: string; emoji: string; ph: string; title: (n: string) => string }> = {
  christmas: { label: "Christmas", emoji: "🎄", ph: "Your favorite moment with them this year.", title: (n) => "Merry Christmas, " + n },
  birthday: { label: "Birthday", emoji: "🎂", ph: "A memory with them, or what you wish for them this year.", title: (n) => "Happy birthday, " + n },
  thanks: { label: "Thank you", emoji: "🌻", ph: "What did they do, and what did it mean to you?", title: (n) => "Thank you, " + n },
  farewell: { label: "Goodbye", emoji: "🕊️", ph: "What will you miss most?", title: (n) => "We'll miss you, " + n },
  congrats: { label: "Congrats", emoji: "🎉", ph: "What are you proud of them for?", title: (n) => "So proud of you, " + n },
  justbecause: { label: "Just because", emoji: "💛", ph: "Say the thing you keep meaning to say.", title: (n) => "This is for you, " + n },
};

// Every wrapping paper as CSS values, for pages that re-wrap the box live.
const PAPERS: Record<string, { pbg: string; pimg: string; rib: string; c: string[]; name: string }> = Object.fromEntries(
  THEME_IDS.map((id) => {
    const t = THEMES[id];
    const v = Object.fromEntries(paperVars(id).split(";").map((kv) => [kv.slice(2, kv.indexOf(":")), kv.slice(kv.indexOf(":") + 1)]));
    return [id, { pbg: v.pbg, pimg: v.pimg, rib: v.rib, c: [t.bg, t.rib || "#D62839", t.accent], name: t.name }];
  }),
);

const CSS = `
${BOX_CSS}
.scene .win{display:none}
main.col{max-width:560px;margin:0 auto;padding:4px 20px 64px;display:grid;gap:22px}
.sec{position:relative;background:#fff;border:1px solid #DCE7E1;border-radius:24px;padding:22px;display:grid;gap:14px;box-shadow:0 24px 44px -28px rgba(18,40,31,.42)}
.sec h2{font:600 25px/1.15 var(--serif);margin:0}
.hint{font-size:14px;color:var(--muted)}
.note{color:var(--muted);margin:0}
.field{display:grid;gap:6px}
.field>label,.field>legend{font:600 15px/1.2 var(--sans)}
.txt{width:100%;font:17px/1.4 var(--sans);padding:14px 16px;border:2px solid #D3DFD9;border-radius:14px;background:#fff;color:var(--ink)}
.txt:focus{border-color:var(--cobalt);outline:0}
textarea.txt{min-height:120px;resize:vertical;font:20px/1.45 var(--serif)}
.err{color:#A31828;margin:0;min-height:1.2em;font-size:15px}
.row{display:flex;flex-wrap:wrap;gap:8px}
.chip{position:relative}
.chip input{position:absolute;opacity:0;pointer-events:none}
.chip span{display:inline-flex;align-items:center;gap:6px;border:2px solid #D3DFD9;background:#fff;border-radius:999px;padding:9px 14px;font:600 15px/1.1 var(--sans);cursor:pointer}
.chip input:checked+span{border-color:var(--ink);background:var(--ink);color:#fff}
.chip input:focus-visible+span{outline:3px solid var(--cobalt);outline-offset:2px}
.emo span{font-size:22px;padding:6px 10px}
.sw span{width:58px;height:58px;padding:0;border-radius:14px;border:3px solid #fff;box-shadow:0 0 0 2px #D3DFD9;background-color:var(--pbg);background-image:var(--pimg);background-size:auto}
.sw input:checked+span{box-shadow:0 0 0 3px var(--ink);background-color:var(--pbg)}
.tagin{position:relative;background:#FFFBEF;padding:18px 20px 18px 44px;clip-path:polygon(0 22px,22px 0,100% 0,100% 100%,0 100%);box-shadow:inset 0 0 0 2px #E8B84E}
.tagin:before{content:"";position:absolute;left:14px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:#F4F7F5;box-shadow:inset 0 0 0 2px #E8B84E}
.tagin label{display:block;font:600 13px/1.2 var(--sans);color:var(--muted)}
.tagin input{border:0;background:none;font:600 clamp(28px,8vw,36px)/1.2 var(--serif);width:100%;padding:4px 0;color:var(--ink)}
.tagin input:focus{outline:0;box-shadow:0 2px 0 var(--ribbon)}
.lede{font-size:18px;color:var(--muted);margin:8px 0 0;max-width:30em}
h1.big{font:600 clamp(34px,10vw,52px)/1.04 var(--serif);letter-spacing:-.02em;margin:0;text-wrap:balance}

/* The parcel, cut in half: one band of paper per friend */
.parcel{display:grid;gap:0;border-radius:20px;overflow:hidden;box-shadow:0 26px 40px -26px rgba(18,40,31,.6)}
.band{position:relative;min-height:48px;display:flex;align-items:center;gap:10px;padding:10px 16px;background-color:var(--pbg);background-image:var(--pimg);color:#fff;font:600 16px/1.2 var(--sans)}
.band:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.38),rgba(0,0,0,0) 70%);pointer-events:none}
.band b{position:relative;z-index:1;background:rgba(255,255,255,.95);color:var(--ink);border-radius:999px;padding:5px 12px;font:600 15px/1.2 var(--sans)}
.band small{position:relative;z-index:1;margin-left:auto;background:rgba(0,0,0,.35);border-radius:999px;padding:4px 10px;font:600 12px/1.2 var(--sans)}
.band.new{animation:slidein .7s cubic-bezier(.2,1.3,.4,1)}
.band.heart b:before{content:"♥ ";color:var(--ribbon)}
.band.done{filter:saturate(.25) brightness(1.25)}
.band.done b{text-decoration:line-through;text-decoration-color:rgba(0,0,0,.35)}
@keyframes slidein{from{transform:translateX(-30%);opacity:0}to{transform:none;opacity:1}}
.share{display:grid;gap:10px}
.linkbox{font:600 15px/1.3 ui-monospace,Menlo,Consolas,monospace;background:#EDF4F0;border-radius:12px;padding:12px 14px;word-break:break-all}
.status{display:flex;align-items:center;gap:10px;font:600 17px/1.3 var(--sans)}
.dot{width:12px;height:12px;border-radius:50%;background:#A9B8B1;flex:none}
.dot.on{background:#1F9D6B;box-shadow:0 0 0 0 rgba(31,157,107,.6);animation:pulse 1.6s infinite}
@keyframes pulse{to{box-shadow:0 0 0 14px rgba(31,157,107,0)}}
.feed{display:grid;gap:12px}
.lc{position:relative;background:#FFFDF6;border:1px solid #EBD9A6;border-radius:20px;padding:18px 18px 16px 20px;display:grid;gap:8px;box-shadow:0 18px 34px -24px rgba(18,40,31,.55);overflow:hidden}
.lc:before{content:"";position:absolute;left:0;top:0;bottom:0;width:8px;background-color:var(--pbg);background-image:var(--pimg)}
.lc .e{font-size:30px;line-height:1}
.lc p{margin:0;font:400 20px/1.45 var(--serif);white-space:pre-wrap;word-break:break-word}
.lc .by{font:600 15px/1.2 var(--sans);color:var(--muted)}
.lc .rx{position:absolute;right:14px;top:12px;font-size:28px;animation:pop .5s cubic-bezier(.2,1.6,.4,1)}
.lc.new{animation:rise .6s cubic-bezier(.2,1.2,.4,1)}
@keyframes rise{from{transform:translateY(24px) scale(.97);opacity:0}to{transform:none;opacity:1}}
@keyframes pop{from{transform:scale(0)}to{transform:none}}
.floaty{position:fixed;bottom:-60px;font-size:44px;pointer-events:none;z-index:70;animation:floatup 2.6s ease-out forwards}
@keyframes floatup{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1}100%{transform:translateY(-80vh) scale(1.3) rotate(var(--r,10deg));opacity:0}}
.thanks{background:linear-gradient(135deg,#D62839,#A31828);color:#fff;border-radius:24px;padding:24px;display:grid;gap:8px;box-shadow:0 26px 44px -26px rgba(163,24,40,.8)}
.thanks p{margin:0;font:500 22px/1.4 var(--serif);white-space:pre-wrap}
canvas.confetti{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
[hidden]{display:none!important}

/* The show: the page the gift is for */
body.show{background:radial-gradient(120% 70% at 50% 0%,#1C5440,#0B2A1F 60%,#061A13);color:#fff;min-height:100svh}
body.show .logo{color:#fff}
body.show .top{position:relative;z-index:3}
.snow{position:fixed;inset:-100% 0 0;pointer-events:none;z-index:0;background-image:radial-gradient(circle,#fff 0 1.6px,transparent 2.4px),radial-gradient(circle,rgba(255,255,255,.7) 0 1.1px,transparent 1.8px);background-size:150px 170px,90px 110px;background-position:0 0,30px 50px;animation:snow 26s linear infinite;opacity:.5}
@keyframes snow{to{transform:translateY(50%)}}
.showmain{position:relative;z-index:2;max-width:560px;margin:0 auto;padding:0 20px 60px;display:grid;gap:18px;justify-items:center;text-align:center}
.showmain h1{font:600 clamp(36px,10.5vw,58px)/1.03 var(--serif);letter-spacing:-.02em;margin:0;text-wrap:balance}
.showmain .sub{color:rgba(255,255,255,.78);font-size:18px;margin:0;max-width:26em}
.stagebox{position:relative;--s:clamp(140px,42vw,200px);width:calc(var(--s)*1.7);height:calc(var(--s)*1.55);margin:-6px auto 0}
.stagebox .scene{position:absolute;left:0;right:0;top:calc(var(--s)*-.32)}
.stagebox .shadow{background:radial-gradient(closest-side,rgba(0,0,0,.55),rgba(0,0,0,0))}
.flash{position:absolute;inset:10% 15% 20%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,240,200,.95),rgba(255,240,200,0));opacity:0;pointer-events:none}
.flash.go{animation:flash .55s ease-out}
@keyframes flash{0%{opacity:0;transform:scale(.6)}30%{opacity:1}100%{opacity:0;transform:scale(1.5)}}
.count{display:flex;gap:8px;justify-content:center}
.count div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:10px 4px;min-width:70px}
.count b{display:block;font:600 34px/1 var(--serif);font-variant-numeric:tabular-nums}
.count span{font-size:13px;color:rgba(255,255,255,.7)}
.layerdots{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;max-width:320px}
.layerdots i{width:22px;height:10px;border-radius:5px;background-color:var(--pbg);background-image:var(--pimg);background-size:30px;box-shadow:0 0 0 1.5px rgba(255,255,255,.6)}
.layerdots i.off{opacity:.22;box-shadow:none}
.hold{position:relative;width:132px;height:132px;border-radius:50%;border:0;cursor:pointer;background:conic-gradient(#F2B544 calc(var(--p,0)*1turn),rgba(255,255,255,.18) 0);color:var(--ink);padding:0;touch-action:none;-webkit-user-select:none;user-select:none;box-shadow:0 10px 30px -6px rgba(0,0,0,.6)}
.hold span{position:absolute;inset:9px;border-radius:50%;background:#fff;display:grid;place-items:center;font:700 16px/1.2 var(--sans);padding:12px}
.tapalt{background:none;border:0;color:rgba(255,255,255,.85);text-decoration:underline;font:inherit;font-size:15px;cursor:pointer}
.watchers{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.1);border-radius:999px;padding:7px 14px;font:600 14px/1.2 var(--sans)}
.showmain .lc{color:var(--ink);text-align:left;width:100%}
.rxrow{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.rxb{font-size:26px;width:52px;height:52px;border-radius:50%;border:0;background:rgba(255,255,255,.12);cursor:pointer}
.rxb[aria-pressed=true]{background:#fff;transform:scale(1.1)}
.rxb:active{transform:scale(.9)}
.showmain .sec{color:var(--ink);text-align:left;width:100%}
.allcards{display:grid;gap:12px;width:100%}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.snow{display:none}}
`;

const papersJs = `var PAPERS=${JSON.stringify(PAPERS)};
function wrapWith(el,id){var p=PAPERS[id]||PAPERS.confetti;el.style.setProperty("--pbg",p.pbg);el.style.setProperty("--pimg",p.pimg);el.style.setProperty("--rib",p.rib);}
function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function post(url,body,headers,method){return fetch(url,{method:method||"POST",headers:Object.assign({"content-type":"application/json"},headers||{}),body:JSON.stringify(body||{})}).then(function(r){return r.json().then(function(j){if(!r.ok){var e=new Error(j.error||"That didn't work. Try again.");e.status=r.status;throw e;}return j;});});}
function save(id,lid,token){try{localStorage.setItem("moi:g:"+id,JSON.stringify({lid:lid,token:token}));}catch(e){}}
function card(l,fresh){var c=el("div","lc"+(fresh?" new":""));wrapWith(c,l.paper);c.appendChild(el("div","e",l.emoji));c.appendChild(el("p","",l.text));c.appendChild(el("div","by","From "+l.from));if(l.reaction)c.appendChild(el("span","rx",l.reaction));return c;}
var ac=null;
function warm(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();}catch(e){}}
function chime(big){try{warm();var notes=big?[523.25,659.25,783.99,1046.5,1318.5]:[783.99,1046.5];notes.forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.value=f;var t=ac.currentTime+i*0.09;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(big?.18:.12,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+1);});}catch(e){}}
function confetti(cols,n,y){
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var cv=document.getElementById("cv");if(!cv)return;var x=cv.getContext("2d");cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio;x.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
  var P=[];for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,s=5+Math.random()*10;P.push({x:innerWidth/2,y:innerHeight*(y||.4),vx:Math.cos(a)*s,vy:Math.sin(a)*s-7,w:6+Math.random()*8,h:4+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length]});}
  var t0=performance.now();(function f(now){var dt=now-t0;x.clearRect(0,0,innerWidth,innerHeight);P.forEach(function(p){p.vy+=.28;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-dt/2800);x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore();});if(dt<2900)requestAnimationFrame(f);else x.clearRect(0,0,innerWidth,innerHeight);})(t0);
}
function floaty(e){var f=el("div","floaty",e);f.style.left=(10+Math.random()*75)+"vw";f.style.setProperty("--r",(Math.random()*40-20)+"deg");document.body.appendChild(f);setTimeout(function(){f.remove();},2700);}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}
`;

const emojiPicker = (name: string, sel = "🎁") =>
  `<fieldset class="field" style="border:0;padding:0;margin:0"><legend>Pick an emoji</legend><div class="row">${LAYER_EMOJI.map((e) => `<label class="chip emo"><input type="radio" name="${name}" value="${e}" ${e === sel ? "checked" : ""}><span>${e}</span></label>`).join("")}</div></fieldset>`;
const paperPicker = (name: string, sel: string) =>
  `<fieldset class="field" style="border:0;padding:0;margin:0"><legend>Your wrapping paper</legend><div class="row">${THEME_IDS.map((t) => `<label class="chip sw" title="${THEMES[t].name}"><input type="radio" name="${name}" value="${t}" ${t === sel ? "checked" : ""} aria-label="${THEMES[t].name}"><span style="${esc(paperVars(t))}"></span></label>`).join("")}</div></fieldset>`;
const PROMPTS: Record<string, string[]> = {
  christmas: ["Your favorite moment with them this year.", "What would you wrap for them if money didn't matter?", "A wish for them in 2027.", "The thing they did this year that you'll never forget.", "Why Christmas is better with them around."],
  birthday: ["A memory with them you still laugh about.", "What you wish for them this year.", "The best thing about them, in one line."],
  thanks: ["What did they do, and what did it mean to you?", "The moment you knew you could count on them."],
  farewell: ["What will you miss most?", "Your favorite memory together.", "What you wish for them next."],
  congrats: ["What are you proud of them for?", "What you always knew they could do."],
  justbecause: ["Say the thing you keep meaning to say.", "Why you're glad they're in your life."],
};
const layerFields = (occ: string, paper: string) => `
 <div class="field"><label for="from">Your name</label><input class="txt" id="from" maxlength="30" autocomplete="given-name" placeholder="First name"></div>
 <div class="field"><label for="text">Your note</label><textarea class="txt" id="text" maxlength="280" placeholder="${esc(OCC[occ].ph)}"></textarea><div class="row" style="justify-content:space-between;align-items:center"><span class="hint" id="left">280 characters left. Words only, no links.</span><button class="btn small ghost" type="button" id="idea">Need an idea?</button></div></div>
 ${emojiPicker("emoji")}
 ${paperPicker("paper", paper)}`;
const layerJs = () => `
var ta=$("#text");ta.addEventListener("input",function(){$("#left").textContent=(280-[...ta.value].length)+" characters left. Words only, no links.";});
var PROMPTS=${JSON.stringify(PROMPTS)},OCCK=(document.querySelector("input[name=occ]:checked")||{}).value||(window.GOCC||"christmas"),pi=0;
$("#idea").addEventListener("click",function(){var occ=(document.querySelector("input[name=occ]:checked")||{}).value||OCCK;var l=PROMPTS[occ]||PROMPTS.christmas;ta.placeholder=l[pi++%l.length];if(!ta.value)ta.focus();});
function picked(n){var r=document.querySelector("input[name="+n+"]:checked");return r?r.value:"";}
function layerBody(){return {from:$("#from").value.trim(),text:ta.value.trim(),emoji:picked("emoji"),paper:picked("paper")};}
function check(v){if(!v.from){$("#from").focus();return "Add your name.";}if(!v.text){ta.focus();return "Write a few words for your layer.";}return "";}
`;

export function makePage(nonce: string, o: { to: string; occasion: string }): string {
  const body = `<header class="top"><a class="logo" href="/">Moi</a></header>
<main class="col">
<div><h1 class="big">${o.occasion === "christmas" ? "Wrap a Christmas gift together" : "Wrap a gift together"}</h1><p class="lede">You write the first layer. Friends add theirs. On ${o.occasion === "christmas" ? "Christmas morning" : "the day"} they unwrap every one, and you all watch it happen live.</p></div>
<form id="f" class="sec" novalidate style="gap:18px">
 <div class="tagin"><label for="to">This gift is for</label><input id="to" maxlength="30" value="${esc(o.to)}" placeholder="Their name" autocomplete="off"></div>
 <fieldset class="field" style="border:0;padding:0;margin:0"><legend>What's the occasion?</legend><div class="row">${Object.entries(OCC).map(([k, v]) => `<label class="chip"><input type="radio" name="occ" value="${k}" ${k === o.occasion ? "checked" : ""}><span>${v.emoji} ${v.label}</span></label>`).join("")}</div></fieldset>
 ${layerFields(o.occasion, "confetti")}
 <p class="err" id="err" role="alert"></p>
 <button class="btn" id="go" type="submit">Wrap the first layer</button>
</form>
<p class="note" style="text-align:center">Your layer is opened last, as the heart of the gift. No accounts.</p>
</main>`;
  const script = `${HELPERS}${papersJs}${layerJs()}
var PH=${JSON.stringify(Object.fromEntries(Object.entries(OCC).map(([k, v]) => [k, v.ph])))};
document.querySelectorAll("input[name=occ]").forEach(function(r){r.addEventListener("change",function(){ta.placeholder=PH[r.value];});});
$("#f").addEventListener("submit",function(e){e.preventDefault();var err=$("#err"),go=$("#go");err.textContent="";
  var to=$("#to").value.trim();if(!to){err.textContent="Who is this gift for?";$("#to").focus();return;}
  var v=layerBody(),bad=check(v);if(bad){err.textContent=bad;return;}
  v.to=to;v.occasion=picked("occ");go.disabled=true;go.textContent="Wrapping…";
  post("/api/gifts",v).then(function(r){save(r.id,r.lid,r.token);location.href="/g/"+r.id;}).catch(function(x){err.textContent=x.message;go.disabled=false;go.textContent="Wrap the first layer";});
});`;
  return shell({ title: "Wrap a Christmas gift together", body, script, nonce, extraCss: CSS });
}

export function addPage(nonce: string, g: { invite: string; id: string; to: string; occasion: string; host: string; count: number; sent: boolean; full: boolean; papers: string[] }): string {
  const occ = OCC[g.occasion] || OCC.justbecause;
  const closed = g.sent || g.full;
  const nextPaper = THEME_IDS[g.count % THEME_IDS.length];
  const body = `<header class="top"><a class="logo" href="/">Moi</a></header>
<main class="col">
<div><p class="note" style="margin:0 0 6px">${esc(g.host)} is wrapping a gift for ${esc(g.to)} ${occ.emoji}</p><h1 class="big">Add your layer</h1>
<p class="lede">${g.count === 1 ? "1 friend has" : g.count + " friends have"} added a layer. ${esc(g.to)} unwraps them one by one, and everyone watches live.</p></div>
<div class="parcel" aria-label="Layers so far">${g.papers.map((p) => `<div class="band" style="${esc(paperVars(p))}"><b>A friend</b></div>`).join("")}<div class="band" style="${esc(paperVars(nextPaper))};opacity:.55" id="yourband"><b>You?</b></div></div>
${
  closed
    ? `<div class="sec"><h2>${g.sent ? "This gift has already been sent." : "This gift is full."}</h2><p class="note">${g.sent ? "If you already added a layer, open the link on the phone you used. You can still watch from there." : "A gift holds up to 30 layers."}</p></div>`
    : `<form id="f" class="sec" novalidate style="gap:18px">
 ${layerFields(g.occasion, nextPaper)}
 <p class="err" id="err" role="alert"></p>
 <button class="btn" id="go" type="submit">Add my layer</button>
 <p class="hint" style="margin:0">Only ${esc(g.to)} reads it, when they unwrap. Friends who added a layer see it as it's opened.</p>
</form>`
}
</main>`;
  const script = closed
    ? ""
    : `var GOCC=${JSON.stringify(g.occasion)};${HELPERS}${papersJs}${layerJs()}var INV=${JSON.stringify(g.invite)},GID=${JSON.stringify(g.id)};
try{var mine=JSON.parse(localStorage.getItem("moi:g:"+GID)||"null");if(mine){location.replace("/g/"+GID);}}catch(e){}
document.querySelectorAll("input[name=paper]").forEach(function(r){r.addEventListener("change",function(){wrapWith($("#yourband"),r.value);$("#yourband").style.opacity="1";});});
$("#from").addEventListener("input",function(){$("#yourband b").textContent=$("#from").value.trim()||"You?";$("#yourband").style.opacity="1";});
$("#f").addEventListener("submit",function(e){e.preventDefault();var err=$("#err"),go=$("#go");err.textContent="";
  var v=layerBody(),bad=check(v);if(bad){err.textContent=bad;return;}
  go.disabled=true;go.textContent="Adding…";
  post("/api/add/"+INV,v).then(function(r){save(r.id,r.lid,r.token);location.href="/g/"+r.id;}).catch(function(x){err.textContent=x.message;go.disabled=false;go.textContent="Add my layer";});
});`;
  return shell({ title: "Add your layer for " + g.to, body, script, nonce, extraCss: CSS });
}

export function roomPage(nonce: string, id: string, to: string): string {
  const body = `<header class="top"><a class="logo" href="/">Moi</a><span class="live" id="live"></span></header>
<main class="col" id="app" hidden>
 <div><p class="note" id="occ" style="margin:0 0 6px"></p><h1 class="big" id="title"></h1><p class="lede" id="lede"></p></div>

 <section class="sec" id="watch" hidden>
  <div class="status"><span class="dot" id="hdot"></span><span id="hline"></span></div>
  <p class="hint" style="margin:0" id="wline"></p>
  <div class="thanks" id="thx" hidden><div class="hint" style="color:#fff;opacity:.85" id="thxh"></div><p id="thxt"></p></div>
  <div class="feed" id="feed"></div>
 </section>

 <section class="sec" id="sendbox" hidden>
  <h2 id="sendh"></h2>
  <p class="note" id="sendnote"></p>
  <fieldset class="field" style="border:0;padding:0;margin:0"><legend>When can they open it?</legend><div class="row"><label class="chip" id="xmaschip"><input type="radio" name="when" value="xmas"><span>🎄 Christmas morning</span></label><label class="chip"><input type="radio" name="when" value="now"><span>Right away</span></label><label class="chip"><input type="radio" name="when" value="later"><span>Pick a time</span></label></div><span class="hint" id="whenhint"></span></fieldset>
  <div class="field" id="atwrap" hidden><label for="at">Opens at</label><input class="txt" type="datetime-local" id="at"></div>
  <p class="err" id="senderr" role="alert"></p>
  <button class="btn" id="sendbtn" type="button"></button>
 </section>

 <section class="sec" id="tobox" hidden>
  <h2 id="toh"></h2><p class="note" id="tonote"></p>
  <div class="linkbox" id="tolink"></div>
  <div class="row"><button class="btn" id="towa" type="button">Send on WhatsApp</button><button class="btn ghost" id="tocopy" type="button">Copy link</button></div>
 </section>

 <section class="sec" id="layersbox">
  <h2 id="layersh"></h2>
  <div class="parcel" id="parcel"></div>
  <div class="share" id="invite" hidden>
   <p class="note" id="invnote"></p>
   <div class="row"><button class="btn" id="wa" type="button">Invite on WhatsApp</button><button class="btn ghost" id="cl" type="button">Copy invite link</button></div>
  </div>
 </section>

 <section class="sec" id="minebox">
  <h2>Your layer</h2>
  <div id="minecard"></div>
  <form id="editf" hidden style="display:grid;gap:14px" novalidate>
   <textarea class="txt" id="etext" maxlength="280" aria-label="Your note"></textarea>
   ${emojiPicker("eemoji")}
   ${paperPicker("epaper", "confetti")}
   <p class="err" id="eerr" role="alert"></p>
   <div class="row"><button class="btn small" type="submit">Save my layer</button><button class="btn small ghost" type="button" id="ecancel">Cancel</button></div>
  </form>
  <button class="btn small ghost" id="editbtn" type="button" style="justify-self:start">Edit my layer</button>
 </section>
</main>
<main class="col" id="nojoin" hidden><div class="sec"><h2>Open this from your own link</h2><p class="note">This page opens on the phone you added your layer from. If you haven't added one yet, ask for the invite link.</p></div></main>
<canvas class="confetti" id="cv" aria-hidden="true"></canvas>`;
  const script = `${HELPERS}${papersJs}
var ID=${JSON.stringify(id)},LID="",TOK="",S=null,seen={},fed={},editing=false;
var OCC=${JSON.stringify(Object.fromEntries(Object.entries(OCC).map(([k, v]) => [k, { l: v.label, e: v.emoji }])))};
try{var c=JSON.parse(localStorage.getItem("moi:g:"+ID)||"null");if(c){LID=c.lid;TOK=c.token;}}catch(e){}
if(!LID){$("#nojoin").hidden=false;}else{start();}
function H(){return {"x-lid":LID,"x-token":TOK};}
function start(){
  stream("/api/gifts/"+ID+"/events",H(),function(ev,d){
    if(ev==="state"){var first=!S;S=d;paint(first);}
    if(ev==="joined"){toast(d.name+" added a layer");buzz(20);}
    if(ev==="presence"&&d.here){toast("👀 "+S.to+" just opened the link");buzz([40,40,80]);}
    if(ev==="opened"){buzz([30,40,30]);chime(d.i===d.total-1);if(d.i===d.total-1)confetti(PAPERS[d.paper].c.concat(["#fff","#F2B544"]),160,.35);}
    if(ev==="reaction"){for(var k=0;k<5;k++)setTimeout(function(){floaty(d.emoji);},k*160);buzz(25);}
    if(ev==="thanks"){chime(true);confetti(["#D62839","#F2B544","#fff","#1F9D6B"],140,.3);}
    if(ev==="sent"){toast("It's on its way to "+S.to+" 🎁");}
  },function(on){var l=$("#live");l.textContent=on?"Live":"Reconnecting";l.className="live"+(on?" on":"");});
}
function fmt(ms){try{return new Date(ms).toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});}catch(e){return new Date(ms).toString();}}
function paint(first){
  $("#app").hidden=false;
  var o=OCC[S.occasion]||OCC.justbecause,n=S.total,others=n-1;
  $("#occ").textContent=o.e+" "+o.l;
  $("#title").textContent="A gift for "+S.to;
  // layers
  $("#layersh").textContent=n===1?"1 layer so far":n+" layers";
  var par=$("#parcel");par.textContent="";
  var openedNames={};S.layers.forEach(function(l){openedNames[l.from]=1;});
  S.people.forEach(function(p){var b=el("div","band"+(seen[p.name]||first?"":" new")+(p.host?" heart":"")+(openedNames[p.name]?" done":""));seen[p.name]=1;wrapWith(b,p.paper);b.appendChild(el("b","",p.name+(p.you?" (you)":"")));if(openedNames[p.name])b.appendChild(el("small","","opened"));par.appendChild(b);});
  var inv=location.origin+"/add/"+S.invite;
  $("#invite").hidden=S.sent;
  $("#invnote").textContent="The more friends, the more layers "+S.to+" gets to unwrap.";
  $("#wa").onclick=function(){window.open("https://wa.me/?text="+encodeURIComponent((S.occasion==="christmas"?"We're wrapping a Christmas gift for "+S.to+" 🎄 Add your layer (takes a minute). They open it on Christmas morning and we all watch:\\n":"We're wrapping a gift for "+S.to+" "+o.e+" Add your layer (takes a minute):\\n")+inv),"_blank","noopener");};
  $("#cl").onclick=function(){copy(inv,"Invite link copied");};
  // mine
  if(!editing){var mc=$("#minecard");mc.textContent="";mc.appendChild(card({paper:S.me.paper,emoji:S.me.emoji,text:S.me.text,from:S.me.from}));}
  $("#editbtn").hidden=S.sent||editing;
  $("#minebox").hidden=S.sent&&S.opened>=n;
  // send (host, before sent)
  var sb=$("#sendbox");sb.hidden=!(S.isHost&&!S.sent);
  if(!sb.hidden){$("#sendh").textContent="Ready to send it?";$("#sendnote").textContent=others<1?"It's just your layer so far. Invite a few friends first, it's better with more layers.":"Once it's sent, no one else can add a layer. "+S.to+" unwraps "+n+" layers, and yours is last.";$("#sendbtn").textContent="Send it to "+S.to;}
  // to link (host, after sent)
  var tb=$("#tobox");tb.hidden=!(S.isHost&&S.sent&&S.openKey&&!S.seen);
  if(!tb.hidden){var tl=location.origin+"/for/"+S.openKey;$("#toh").textContent="Now send this to "+S.to;$("#tonote").textContent="Only "+S.to+" should get this link."+(S.unlockAt?" They can open it from "+fmt(S.unlockAt)+".":"");$("#tolink").textContent=tl;
    $("#towa").onclick=function(){window.open("https://wa.me/?text="+encodeURIComponent((S.unlockAt&&S.occasion==="christmas"?"Something's waiting for you under the tree 🎄 It opens on Christmas morning:\\n":S.unlockAt?"Something's waiting for you 🎁 You can open it on "+fmt(S.unlockAt)+":\\n":"Something's waiting for you 🎁 Open it here:\\n")+tl),"_blank","noopener");};
    $("#tocopy").onclick=function(){copy(tl,"Link copied");};}
  // lede
  $("#lede").textContent=!S.sent?(S.isHost?"Invite friends to add a layer, then send it.":"Your layer is in. When it's sent, you'll watch "+S.to+" unwrap it live, right here."):(S.opened>=n?S.to+" unwrapped every layer.":(S.unlockAt&&S.unlockAt>S.now?"It opens "+fmt(S.unlockAt)+". Keep this page; you'll watch it live.":"Keep this page open to watch "+S.to+" unwrap it."));
  // watch
  var w=$("#watch");w.hidden=!S.sent;
  if(S.sent){
    var dot=$("#hdot");dot.className="dot"+(S.here?" on":"");
    $("#hline").textContent=S.opened>=n?S.to+" opened all "+n+" layers 🎉":S.here?(S.opened?S.to+" is unwrapping… "+S.opened+" of "+n:S.to+" is here 👀 about to unwrap"):(S.seen?"Waiting for "+S.to+" to come back":"Waiting for "+S.to+" to open the link");
    $("#wline").textContent=S.watching>1?(S.watching-1)+" other "+(S.watching===2?"friend is":"friends are")+" watching with you":"";
    var feed=$("#feed");
    S.layers.forEach(function(l){var c=card(l,!fed[l.i]&&!first);fed[l.i]=c;});
    feed.textContent="";Object.keys(fed).map(Number).sort(function(a,b){return b-a;}).forEach(function(k){feed.appendChild(fed[k]);});
    var thx=$("#thx");thx.hidden=!S.thanks;if(S.thanks){$("#thxh").textContent=S.to+" says";$("#thxt").textContent=S.thanks;}
  }
}
$("#editbtn").addEventListener("click",function(){editing=true;$("#editf").hidden=false;$("#editbtn").hidden=true;$("#minecard").hidden=true;$("#etext").value=S.me.text;
  var e=document.querySelector("input[name=eemoji][value='"+S.me.emoji+"']");if(e)e.checked=true;var p=document.querySelector("input[name=epaper][value='"+S.me.paper+"']");if(p)p.checked=true;$("#etext").focus();});
$("#ecancel").addEventListener("click",function(){editing=false;$("#editf").hidden=true;$("#minecard").hidden=false;paint(false);});
$("#editf").addEventListener("submit",function(e){e.preventDefault();var t=$("#etext").value.trim();if(!t){$("#eerr").textContent="Write a few words.";return;}
  var em=document.querySelector("input[name=eemoji]:checked"),pp=document.querySelector("input[name=epaper]:checked");
  post("/api/gifts/"+ID+"/me",{text:t,emoji:em?em.value:"🎁",paper:pp?pp.value:"confetti"},H(),"PUT").then(function(){editing=false;$("#editf").hidden=true;$("#minecard").hidden=false;$("#eerr").textContent="";toast("Saved");}).catch(function(x){$("#eerr").textContent=x.message;});});
function xmasAt(){var n=new Date(),d=new Date(n.getFullYear(),11,25,8,0,0);if(d.getTime()<=Date.now())d=new Date(n.getFullYear()+1,11,25,8,0,0);return d.getTime();}
(function(){var r=document.querySelector("input[name=when][value=xmas]"),days=Math.ceil((xmasAt()-Date.now())/864e5);if(days>40){r=document.querySelector("input[name=when][value=now]");}r.checked=true;whenHint();})();
function whenHint(){var v=document.querySelector("input[name=when]:checked").value;$("#whenhint").textContent=v==="xmas"?"Sealed until 8am on Christmas Day, your time ("+fmt(xmasAt())+"). Everyone watches it open.":v==="now"?"They can open it as soon as you send the link.":"";}
document.querySelectorAll("input[name=when]").forEach(function(r){r.addEventListener("change",function(){whenHint();$("#atwrap").hidden=r.value!=="later"||!r.checked;if(r.value==="later"&&r.checked){var d=new Date(Date.now()+864e5);d.setMinutes(0,0,0);var pad=function(x){return String(x).padStart(2,"0");};$("#at").value=d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+"T"+pad(d.getHours())+":00";}});});
$("#sendbtn").addEventListener("click",function(){var err=$("#senderr");err.textContent="";var wv=document.querySelector("input[name=when]:checked").value,later=wv==="later",at=wv==="xmas"?xmasAt():null;
  if(later){var v=$("#at").value;if(!v){err.textContent="Pick a date and time.";return;}at=new Date(v).getTime();if(!(at>Date.now())){err.textContent="Pick a time in the future.";return;}}
  if(!confirm(S.total<2?"Send it with only your layer? No one can add one afterwards.":"Send it now? No one can add a layer afterwards."))return;
  var b=$("#sendbtn");b.disabled=true;post("/api/gifts/"+ID+"/send",{unlockAt:at},H()).then(function(){confetti(["#D62839","#F2B544","#fff","#1F9D6B"],90,.5);}).catch(function(x){err.textContent=x.message;b.disabled=false;});});
`;
  return shell({ title: "A gift for " + to, body, script, nonce, extraCss: CSS });
}

export function forPage(nonce: string, key: string, to: string): string {
  const box = boxHtml({ winTag: "", winBody: "" });
  const body = `<div class="snow" aria-hidden="true"></div><header class="top"><a class="logo" href="/">Moi</a></header>
<main class="showmain" id="app" hidden>
 <div style="display:grid;gap:10px;justify-items:center"><span class="watchers" id="watchers" hidden><span class="dot on"></span><span id="wtext"></span></span><h1 id="title"></h1><p class="sub" id="sub"></p></div>
 <div class="stagebox" id="stage">${box}<div class="flash" id="flash"></div></div>
 <div class="layerdots" id="dots" aria-hidden="true"></div>

 <div id="waitbox" hidden style="display:grid;gap:12px;justify-items:center"><div class="count" id="count"></div><p class="sub" id="waitnote"></p></div>

 <div id="now" hidden style="display:grid;gap:14px;width:100%">
  <div id="nowcard"></div>
  <div class="rxrow" id="rx" role="group" aria-label="React">${REACTIONS.map((r) => `<button class="rxb" type="button" data-e="${r}" aria-pressed="false" aria-label="React ${r}">${r}</button>`).join("")}</div>
  <p class="sub" id="rxnote" style="font-size:14px;margin:0">Your friends see your reaction live.</p>
 </div>

 <div id="holdbox" hidden style="display:grid;gap:10px;justify-items:center">
  <button class="hold" id="hold" type="button"><span id="holdl">Hold to unwrap</span></button>
  <button class="tapalt" id="tap" type="button">Or tap here</button>
 </div>

 <section id="end" hidden style="display:grid;gap:16px;width:100%">
  <div class="sec" id="thxbox"><h2 id="thxh">Say thank you</h2><p class="note" id="thxnote">Everyone who wrapped a layer sees it straight away.</p>
   <form id="thxf" style="display:grid;gap:10px" novalidate><textarea class="txt" id="thxt" maxlength="280" placeholder="Thank you all, I…" aria-label="Your thank-you"></textarea><p class="err" id="thxerr" role="alert"></p><button class="btn" type="submit">Send to everyone</button></form>
   <p id="thxdone" hidden style="margin:0;font:500 20px/1.4 var(--serif);white-space:pre-wrap"></p>
  </div>
  <h2 style="font:600 26px/1.2 var(--serif);margin:6px 0 0" id="allh"></h2>
  <div class="allcards" id="all"></div>
 </section>
</main>
<canvas class="confetti" id="cv" aria-hidden="true"></canvas>`;
  const script = `${HELPERS}${papersJs}
var KEY=${JSON.stringify(key)},S=null,skew=0,busy=false,shown=-1,cur=null,timer=0;
var TITLES=${JSON.stringify(Object.fromEntries(Object.entries(OCC).map(([k, v]) => [k, v.title("{n}")])))};
document.body.classList.add("show");
var scene=$(".scene"),hold=$("#hold");
function V(k,v){scene.style.setProperty(k,v);}
V("--yaw","-24deg");
stream("/api/for/"+KEY+"/events",{},function(ev,d){
  if(ev==="state"){var first=!S;S=d;skew=Date.now()-d.now;paint(first);}
  if(ev==="watching"&&S){S.watching=d.n;paintWatch();}
},function(){});
function paintWatch(){var w=$("#watchers");w.hidden=!S.watching;$("#wtext").textContent=S.watching===1?"1 friend is watching live":S.watching+" friends are watching live";}
function locked(){return S.unlockAt&&S.unlockAt>Date.now()-skew;}
function paint(first){
  $("#app").hidden=false;
  $("#title").textContent=(TITLES[S.occasion]||TITLES.justbecause).replace("{n}",S.to);
  paintWatch();
  var dots=$("#dots");dots.textContent="";S.papers.forEach(function(p,i){var d=el("i",i<S.opened?"off":"");wrapWith(d,p);dots.appendChild(d);});
  if(first){wrapWith(scene,S.papers[Math.min(S.opened,S.papers.length-1)]);if(S.opened>=S.total){V("--lift","1");}}
  if(S.opened>=S.total){showEnd(first);return;}
  if(locked()){$("#sub").textContent=S.occasion==="christmas"?S.total+(S.total===1?" friend":" friends")+" wrapped something for you, one layer each. It's sealed until Christmas morning 🎄":S.total+(S.total===1?" friend":" friends")+" wrapped something for you, one layer each. It isn't ready to open yet.";$("#waitbox").hidden=false;$("#holdbox").hidden=true;tickCount();return;}
  $("#waitbox").hidden=true;
  if(!busy){
    var left=S.total-S.opened;
    $("#sub").textContent=S.opened===0?S.total+(S.total===1?" friend":" friends")+" wrapped a layer each. Unwrap them one at a time.":left===1?"One layer left. This is the heart of it.":left+" layers to go.";
    $("#holdbox").hidden=false;$("#holdl").textContent=S.opened===0?"Hold to unwrap":(left===1?"Hold for the last layer":"Hold for the next layer");
    if(S.opened>0&&shown<0)loadLayer(S.opened-1,false);
  }
}
function tickCount(){clearTimeout(timer);if(!locked()){paint(false);return;}
  var ms=S.unlockAt-(Date.now()-skew),s=Math.floor(ms/1000),parts=[["days",Math.floor(s/86400)],["hours",Math.floor(s%86400/3600)],["min",Math.floor(s%3600/60)],["sec",s%60]];
  if(parts[0][1]===0)parts.shift();
  var c=$("#count");c.textContent="";parts.forEach(function(p){var d=el("div");d.appendChild(el("b","",String(p[1]).padStart(2,"0")));d.appendChild(el("span","",p[0]));c.appendChild(d);});
  var when;try{when=new Date(S.unlockAt).toLocaleString(undefined,{weekday:"long",hour:"numeric",minute:"2-digit"});}catch(e){when="";}
  $("#waitnote").textContent=when?"Come back "+when+". Leave this page open and it unlocks by itself.":"";
  timer=setTimeout(tickCount,1000);}

/* hold to unwrap */
var started=false,t0=0,raf=0,DUR=900;
function setP(p){hold.style.setProperty("--p",p);}
function begin(){if(busy||started)return;started=true;warm();t0=performance.now();buzz(12);tick();}
function stop(){if(busy)return;started=false;cancelAnimationFrame(raf);setP(0);V("--rock","0deg");V("--bow","0deg");V("--pop","1");}
function tick(){var n=performance.now(),p=Math.min(1,(n-t0)/DUR);setP(p);V("--rock",(Math.sin(n*.05)*5*p)+"deg");V("--bow",(Math.sin(n*.055)*14*p)+"deg");V("--pop",1+p*.08);if(p>=1)unwrap();else raf=requestAnimationFrame(tick);}
hold.addEventListener("pointerdown",function(e){e.preventDefault();begin();});
["pointerup","pointerleave","pointercancel"].forEach(function(ev){hold.addEventListener(ev,stop);});
hold.addEventListener("keydown",function(e){if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();begin();}});
hold.addEventListener("keyup",function(e){if(e.key===" "||e.key==="Enter")stop();});
$("#tap").addEventListener("click",function(){if(busy)return;warm();setP(1);unwrap();});
function tween(ms,fn,done){var a=performance.now();(function f(n){var t=Math.min(1,(n-a)/ms);fn(1-Math.pow(1-t,3));if(t<1)requestAnimationFrame(f);else done&&done();})(a);}
function unwrap(){if(busy)return;busy=true;cancelAnimationFrame(raf);started=false;
  post("/api/for/"+KEY+"/next",{i:S.opened}).then(function(r){
    var oldPaper=r.layer.paper;
    V("--rock","0deg");V("--bow","0deg");
    $("#flash").classList.remove("go");void $("#flash").offsetWidth;$("#flash").classList.add("go");
    confetti(PAPERS[oldPaper].c.concat(["#fff"]),r.last?190:70,.42);
    chime(r.last);buzz(r.last?[30,50,30,50,140]:[20,30,40]);
    if(r.last){tween(900,function(e){V("--lift",e);V("--yaw",(-24+e*14)+"deg");V("--pop",1.08-e*.08);});}
    else{tween(380,function(e){V("--pop",1.08+.1*Math.sin(e*Math.PI)-e*.08);});if(r.nextPaper)setTimeout(function(){wrapWith(scene,r.nextPaper);},140);}
    S.opened=r.opened;
    setTimeout(function(){busy=false;setP(0);showLayer(r.layer,true);paint(false);},r.last?1300:450);
  }).catch(function(x){busy=false;setP(0);V("--pop","1");toast(x.message);});
}
function loadLayer(i,fresh){post("/api/for/"+KEY+"/next",{i:i}).then(function(r){showLayer(r.layer,fresh);});}
function showLayer(l,fresh){shown=l.i;cur=l;var b=$("#nowcard");b.textContent="";b.appendChild(card(l,fresh));$("#now").hidden=false;
  document.querySelectorAll(".rxb").forEach(function(x){x.setAttribute("aria-pressed",String(x.dataset.e===l.reaction));});
  if(fresh&&S.opened<S.total)$("#now").scrollIntoView({behavior:"smooth",block:"center"});}
document.querySelectorAll(".rxb").forEach(function(x){x.addEventListener("click",function(){if(!cur)return;var e=x.dataset.e;cur.reaction=e;
  document.querySelectorAll(".rxb").forEach(function(y){y.setAttribute("aria-pressed",String(y===x));});floaty(e);buzz(15);
  var c=$("#nowcard .lc");if(c){var old=c.querySelector(".rx");if(old)old.remove();c.appendChild(el("span","rx",e));}
  post("/api/for/"+KEY+"/react",{i:cur.i,emoji:e}).catch(function(err){toast(err.message);});});});
var ended=false;
function showEnd(first){
  $("#holdbox").hidden=true;$("#waitbox").hidden=true;
  $("#sub").textContent="Every layer, from everyone.";
  if(!ended){ended=true;
    if(!first){setTimeout(function(){confetti(["#D62839","#F2B544","#fff","#1F9D6B","#0E6B4D"],220,.35);},300);}
    if(first)$("#now").hidden=true;
  }
  $("#end").hidden=false;
  $("#allh").textContent="All "+S.total+" layers";
  var all=$("#all");all.textContent="";S.layers.forEach(function(l){all.appendChild(card(l,false));});
  if(S.thanks){$("#thxf").hidden=true;$("#thxh").textContent="You said thank you";$("#thxnote").textContent="Everyone who wrapped a layer saw it.";var d=$("#thxdone");d.hidden=false;d.textContent=S.thanks;}
}
$("#thxf").addEventListener("submit",function(e){e.preventDefault();var t=$("#thxt").value.trim();if(!t){$("#thxerr").textContent="Write a few words.";return;}
  post("/api/for/"+KEY+"/thanks",{text:t}).then(function(){toast("Sent to everyone 💛");confetti(["#D62839","#F2B544","#fff"],80,.6);}).catch(function(x){$("#thxerr").textContent=x.message;});});
`;
  return shell({ title: "Something's waiting for " + to, body, script, nonce, extraCss: CSS, themeColor: "#0B2A1F" });
}
