import { esc } from "./util.ts";
import { THEME_IDS } from "./content.ts";
import { paperVars } from "./render.ts";
import { shell, HELPERS } from "./ui.ts";
import { BOX_CSS, boxHtml } from "./box3d.ts";

const IDEAS = ["Cozy socks", "A good book", "Coffee or tea", "Chocolate", "A plant", "Something handmade", "A candle", "Surprise me"];
const THEME_LABEL: Record<string, string> = { confetti: "Snowfall", stripes: "Candy cane", checks: "Plaid", waves: "Gold waves", stars: "Pine stars", leaves: "Holly" };

const CSS = `
${BOX_CSS}
.sec{position:relative;background:#fff;border:1px solid #DCE7E1;border-radius:24px;padding:22px;display:grid;gap:14px;box-shadow:0 1px 0 #fff inset,0 24px 44px -28px rgba(18,40,31,.42)}
#lobby:before{content:"";position:absolute;left:22px;right:22px;top:-1px;height:3px;border-radius:0 0 3px 3px;background:repeating-linear-gradient(90deg,var(--ribbon) 0 14px,#fff 14px 20px)}
.sec h2{font:600 26px/1.15 var(--serif);margin:0;letter-spacing:-.01em}
.pills{display:flex;flex-wrap:wrap;gap:8px}
.pill{background:#fff;border:2px solid #D3DFD9;border-radius:999px;padding:6px 12px;font:600 14px/1.2 var(--sans);color:var(--muted)}
.wl{display:grid;gap:8px}
.wl input{width:100%}
.ideas{display:flex;flex-wrap:wrap;gap:8px}
.idea{border:2px solid #D3DFD9;background:#fff;border-radius:999px;padding:8px 12px;font:600 14px/1.2 var(--sans);color:var(--ink);cursor:pointer}
.idea:active{transform:translateY(2px)}
.codetag{position:relative;background:#FFFBEF;padding:14px 20px 14px 40px;clip-path:polygon(0 20px,20px 0,100% 0,100% 100%,0 100%);box-shadow:inset 0 0 0 2px #E8B84E}
.codetag small{display:block;font:600 13px/1.2 var(--sans);color:var(--muted)}
.codetag b{font:700 clamp(28px,9vw,38px)/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em}
.btns{display:flex;flex-wrap:wrap;gap:10px}
.people{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.people li{display:flex;align-items:center;gap:8px;background:#EDF4F0;border-radius:999px;padding:5px 12px 5px 5px;font:600 15px/1.2 var(--sans)}
.people li.new{animation:pop .5s cubic-bezier(.2,1.5,.4,1)}
.people li.done{background:#DDF5EC}
.av{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 14px/1 var(--sans)}
@keyframes pop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.stagebox{position:relative;--s:clamp(150px,44vw,210px);width:calc(var(--s)*1.7);height:calc(var(--s)*1.6);margin:0 auto}
.stagebox .scene{position:absolute;left:0;right:0;top:calc(var(--s)*-.3)}
.holdwrap{display:grid;justify-items:center;gap:8px;background-color:var(--pbg);background-image:var(--pimg);border-radius:26px;padding:26px 14px 28px;box-shadow:0 30px 50px -30px rgba(18,40,31,.7)}
.holdwrap h2{color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.2);text-align:center;font:600 32px/1.1 var(--serif)}
.holdwrap p{color:rgba(255,255,255,.95);margin:0;text-align:center}
.hold{position:relative;width:128px;height:128px;border-radius:50%;border:0;cursor:pointer;background:conic-gradient(#fff calc(var(--p,0)*1turn),rgba(255,255,255,.3) 0);color:var(--ink);padding:0;touch-action:none;-webkit-user-select:none;user-select:none;box-shadow:0 8px 0 rgba(0,0,0,.2)}
.hold span{position:absolute;inset:9px;border-radius:50%;background:#fff;display:grid;place-items:center;font:700 17px/1.2 var(--sans);padding:10px}
.tapalt{background:none;border:0;color:#fff;text-decoration:underline;font:inherit;font-size:15px;cursor:pointer}
.holdwrap.gone .hold,.holdwrap.gone .tapalt{visibility:hidden}
.card2{background:#FFFDF6;border:1px solid #EBD9A6;border-left:8px solid var(--ribbon);border-radius:22px;padding:24px 22px;box-shadow:0 26px 44px -28px rgba(18,40,31,.5);display:grid;gap:10px;animation:rise .6s cubic-bezier(.2,1.2,.4,1)}
.card2 .who{font:600 clamp(36px,11vw,52px)/1.05 var(--serif);word-break:break-word;letter-spacing:-.01em}
.card2 ul{margin:0;padding-left:20px;font-size:18px;line-height:1.5}
@keyframes rise{from{transform:translateY(30px) scale(.97);opacity:0}to{transform:none;opacity:1}}
.thread{display:grid;gap:8px}
.bub{max-width:86%;padding:10px 14px;border-radius:16px;font-size:16px;line-height:1.4}
.bub.me{justify-self:end;background:var(--cobalt);color:#fff;border-bottom-right-radius:4px}
.bub.them{justify-self:start;background:#E6EFEA;border-bottom-left-radius:4px}
.sendrow{display:flex;gap:8px}
.sendrow input{flex:1;min-width:0}
.bar{height:16px;border-radius:999px;background:#E6EFEA;overflow:hidden}
.bar i{display:block;height:100%;width:0;background:var(--ribbon);transition:width .5s}
.cd{position:fixed;inset:0;z-index:80;display:grid;place-content:center;justify-items:center;gap:6px;background:rgba(16,26,58,.92);color:#fff;text-align:center}
.cd b{font:700 clamp(120px,40vw,220px)/1 var(--serif);animation:tick 1s ease-out infinite}
.cd span{font:600 20px/1.3 var(--sans);opacity:.85}
@keyframes tick{0%{transform:scale(1.4);opacity:0}30%{opacity:1}100%{transform:scale(.9);opacity:.9}}
canvas.confetti{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const IDEAS_JS = `
var IDEAS=${JSON.stringify(IDEAS)};
function wishBox(id,start){
  var box=$("#"+id);var inputs=[];
  function add(v){if(inputs.length>=5)return null;var i=document.createElement("input");i.className="txt";i.maxLength=80;i.placeholder="A gift idea";i.value=v||"";i.setAttribute("aria-label","Gift idea");box.appendChild(i);inputs.push(i);return i;}
  (start&&start.length?start:["",""]).forEach(add);
  return {add:add,get:function(){return inputs.map(function(i){return i.value.trim();}).filter(Boolean);},inputs:inputs};
}
function ideaChips(id,wb,onChange){
  var el=$("#"+id);IDEAS.forEach(function(t){var b=document.createElement("button");b.type="button";b.className="idea";b.textContent="+ "+t;
  b.onclick=function(){var empty=wb.inputs.filter(function(i){return !i.value.trim();})[0]||wb.add("");if(!empty)return;empty.value=t;if(onChange)onChange();};el.appendChild(b);});
}
function save(id,pid,token){try{localStorage.setItem("felix:room:"+id,JSON.stringify({pid:pid,token:token}));}catch(e){}}
function post(url,body,headers){return fetch(url,{method:"POST",headers:Object.assign({"content-type":"application/json"},headers||{}),body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"That didn't work. Try again.");return j;});});}
`;

const wishUi = `<fieldset class="field" style="border:0;padding:0;margin:0"><legend>Your wishlist <span class="hint">(optional)</span></legend><p class="hint" style="margin:0 0 8px">Your Secret Santa sees this. Add ideas, not links.</p><div class="wl" id="wl"></div><div class="ideas" id="ideas" aria-label="Ideas"></div></fieldset>`;

export function santaNew(nonce: string, o: { name: string }): string {
  const body = `<header class="top"><a class="logo" href="/">Moi</a></header>
<main class="center">
<h1 style="font-size:clamp(32px,9vw,46px);line-height:1.08">Start a Secret Santa</h1>
<form id="f" class="sec" novalidate style="gap:18px">
 <div class="field"><label for="name">Group name</label><input class="txt" id="name" maxlength="40" value="${esc(o.name)}" placeholder="Family 2026" autocomplete="off"></div>
 <div class="field"><label for="host">Your name</label><input class="txt" id="host" maxlength="30" autocomplete="given-name" placeholder="First name"></div>
 <div class="field"><label for="budget">Budget <span class="hint">(optional)</span></label><input class="txt" id="budget" maxlength="20" placeholder="Like $20 or €15" autocomplete="off"></div>
 <div class="field"><label for="when">Gift day <span class="hint">(optional)</span></label><input class="txt" id="when" maxlength="24" placeholder="Like Dec 24" autocomplete="off"></div>
 <fieldset class="field" style="border:0;padding:0;margin:0"><legend>Wrapping paper</legend><div class="chips">${THEME_IDS.map((t, i) => `<label><input type="radio" name="theme" value="${t}" ${i === 0 ? "checked" : ""}><span>${THEME_LABEL[t]}</span></label>`).join("")}</div></fieldset>
 ${wishUi}
 <p class="err" id="err" role="alert" style="color:#A31828;margin:0"></p>
 <button class="btn" id="go" type="submit">Create the group</button>
</form>
<p class="note">You'll get a code and a link to share. Everyone joins with just a name. No accounts.</p>
</main><div class="toast" id="toast" role="status"></div>`;
  const script = `${HELPERS}${IDEAS_JS}
var wb=wishBox("wl");ideaChips("ideas",wb);
$("#f").addEventListener("submit",function(e){e.preventDefault();var err=$("#err"),go=$("#go");err.textContent="";
  var host=$("#host").value.trim();if(!host){err.textContent="Add your name.";$("#host").focus();return;}
  go.disabled=true;go.textContent="Creating…";
  var th=document.querySelector("input[name=theme]:checked");
  post("/api/rooms",{name:$("#name").value,host:host,budget:$("#budget").value,when:$("#when").value,theme:th?th.value:"confetti",wishlist:wb.get()}).then(function(r){save(r.id,r.pid,r.token);location.href="/r/"+r.id;}).catch(function(x){err.textContent=x.message;go.disabled=false;go.textContent="Create the group";});
});`;
  return shell({ title: "Start a Secret Santa", body, script, nonce, extraCss: CSS });
}

export function joinPage(nonce: string, g: { code: string; name: string; count: number; host: string; drawn: boolean; full: boolean; budget: string; when: string; theme: string }): string {
  const closed = g.drawn || g.full;
  const body = `<header class="top"><a class="logo" href="/">Moi</a></header>
<main class="center">
<div><p class="note" style="margin:0 0 6px">${esc(g.host)} invited you to</p><h1 style="font-size:clamp(32px,9vw,46px);line-height:1.08">${esc(g.name)}</h1>
<div class="pills" style="margin-top:12px"><span class="pill">${g.count} joined</span>${g.budget ? `<span class="pill">Budget ${esc(g.budget)}</span>` : ""}${g.when ? `<span class="pill">${esc(g.when)}</span>` : ""}</div></div>
${
  closed
    ? `<div class="sec"><h2>${g.drawn ? "The names are already drawn." : "This group is full."}</h2><p class="note">${g.drawn ? "Ask the organizer if you were left out. If you already joined, open the link you used before." : "Groups hold up to 30 people."}</p></div>`
    : `<form id="f" class="sec" novalidate style="gap:18px">
 <div class="field"><label for="me">Your name</label><input class="txt" id="me" maxlength="30" autocomplete="given-name" placeholder="First name"></div>
 ${wishUi}
 <p class="err" id="err" role="alert" style="color:#A31828;margin:0"></p>
 <button class="btn" id="go" type="submit">Join the group</button></form>`
}
</main><div class="toast" id="toast" role="status"></div>`;
  const script = closed
    ? ""
    : `${HELPERS}${IDEAS_JS}var CODE=${JSON.stringify(g.code)};
var wb=wishBox("wl");ideaChips("ideas",wb);
$("#f").addEventListener("submit",function(e){e.preventDefault();var err=$("#err"),go=$("#go");err.textContent="";
  var n=$("#me").value.trim();if(!n){err.textContent="Add your name.";$("#me").focus();return;}
  go.disabled=true;go.textContent="Joining…";
  post("/api/rooms/"+CODE+"/join",{name:n,wishlist:wb.get()}).then(function(r){save(r.id,r.pid,r.token);location.href="/r/"+r.id;}).catch(function(x){err.textContent=x.message;go.disabled=false;go.textContent="Join the group";});
});`;
  return shell({ title: "Join " + g.name, body, script, nonce, extraCss: CSS });
}

export function roomPage(nonce: string, id: string, theme: string): string {
  const box = boxHtml({ winTag: "?", winBody: `<b>Secret Santa</b><u></u><u></u>`, winUrl: "moi" });
  const body = `<header class="top"><a class="logo" href="/">Moi</a><span class="live" id="live">Connecting</span></header>
<main class="center" id="app" hidden>
 <div><h1 id="gname" style="font-size:clamp(32px,9vw,46px);line-height:1.08"></h1><div class="pills" id="pills" style="margin-top:12px"></div></div>

 <section id="lobby" class="sec" hidden>
  <h2 id="lobbyh">Invite your group</h2>
  <div class="codetag"><small>Group code</small><b id="code"></b></div>
  <div class="btns"><button class="btn" id="wa" type="button">Send on WhatsApp</button><button class="btn ghost" id="cl" type="button">Copy link</button><button class="btn ghost" id="cc" type="button">Copy code</button></div>
 </section>




 <section class="holdwrap" id="holdwrap" hidden><h2>The names are drawn</h2><p>Hold to unwrap yours. Only you will see it.</p>
  <div class="stagebox" id="stage">${box}</div>
  <button class="hold" id="hold" type="button" aria-label="Hold to unwrap"><span>Hold to unwrap</span></button><button class="tapalt" id="tap" type="button">Or tap here to unwrap</button></section>

 <section id="reveal" hidden>
  <div class="card2"><div class="hint">You're the Secret Santa for</div><div class="who" id="who"></div><div id="wlbox"><div class="hint">Their wishlist</div><ul id="theirs"></ul></div><div class="pills" id="rpills"></div></div>
 </section>

 <section class="sec" id="askbox" hidden><h2 id="askh"></h2><p class="hint" style="margin:0">They'll see your question, but not who asked it.</p><div class="thread" id="askthread"></div><form class="sendrow" id="askform"><input class="txt" id="asktext" maxlength="200" placeholder="Like: what size are you?" aria-label="Your question"><button class="btn small" type="submit">Ask</button></form></section>

 <section class="sec" id="askedbox" hidden><h2>Your Secret Santa has a question</h2><p class="hint" style="margin:0">Answer here. They won't know it's you until you tell them.</p><div class="thread" id="askedthread"></div><form class="sendrow" id="answerform"><input class="txt" id="anstext" maxlength="200" placeholder="Your answer" aria-label="Your answer"><button class="btn small" type="submit">Send</button></form></section>
 <section class="sec" id="togbox" hidden><h2>Open them together</h2><p class="note" style="margin:0">Get everyone to open this page, then tap once. A 3-2-1 plays on every phone and every box opens at the same moment.</p><button class="btn" id="togbtn" type="button">Start the countdown</button></section>
 <section class="sec" id="peoplebox"><h2 id="peopleh"></h2><ul class="people" id="people"></ul><div class="bar" id="barwrap" hidden><i id="bar"></i></div></section>
 <section class="sec" id="wishbox"><h2>Your wishlist</h2><p class="hint" style="margin:0">Your Secret Santa sees this. It saves as you type.</p><div class="wl" id="wl"></div><div class="ideas" id="ideas"></div><span class="hint" id="saved" style="min-height:1.2em"></span></section>
 <section class="sec" id="hostbox" hidden><h2>Ready to draw?</h2><p class="note" id="hostnote"></p><button class="btn" id="drawbtn" type="button">Draw the names</button></section>
</main>
<main class="center" id="nojoin" hidden><div class="sec"><h2>Open this from your own link</h2><p class="note">This group opens on the phone you joined with. If you haven't joined yet, enter the group code you were sent.</p><form action="/join" method="get" class="sendrow"><input class="txt" name="code" maxlength="9" autocomplete="off" autocapitalize="characters" placeholder="ABCD-EFGH" aria-label="Group code"><button class="btn small" type="submit">Join</button></form></div></main>
<div class="cd" id="cd" hidden aria-live="assertive"><b id="cdn">3</b><span>Get ready to unwrap</span></div>
<canvas class="confetti" id="cv" aria-hidden="true"></canvas><div class="toast" id="toast" role="status"></div>`;
  const script = `${HELPERS}${IDEAS_JS}
var ID=${JSON.stringify(id)},PID="",TOK="",S=null,wb=null,wlTimer=0,revealed=false,seenNames={};
try{var c=JSON.parse(localStorage.getItem("felix:room:"+ID)||"null");if(c){PID=c.pid;TOK=c.token;}}catch(e){}
if(!PID){$("#nojoin").hidden=false;$("#live").textContent="";}else{start();}
function H(){return {"x-pid":PID,"x-token":TOK};}
function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
var COLORS=["#0E6B4D","#D62839","#1F9D6B","#E08A00","#7B3FE4","#0E8FB0"];
function start(){
  stream("/api/rooms/"+ID+"/events",H(),function(ev,d){
    if(ev==="state"){S=d;paint();}
    if(ev==="ping"){toast(d.kind==="ask"?"Your Secret Santa asked you something":"Your giftee answered");try{navigator.vibrate&&navigator.vibrate([40,40,80]);}catch(e){}}
    if(ev==="countdown"){runCountdown(d.ms);}
    if(ev==="drawn"){toast("The names are drawn 🎉");try{navigator.vibrate&&navigator.vibrate([60,40,60,40,140]);}catch(e){}}
  },function(on){var l=$("#live");l.textContent=on?"Live":"Reconnecting";l.className="live"+(on?" on":"");});
}
function paint(){
  $("#app").hidden=false;
  $("#gname").textContent=S.name;
  var pills=$("#pills");pills.textContent="";
  if(S.budget)pills.appendChild(el("span","pill","Budget "+S.budget));
  if(S.when)pills.appendChild(el("span","pill",S.when));
  var n=S.people.length;
  // people
  $("#peopleh").textContent=S.drawn?"Everyone in this group":(n===1?"1 person joined":n+" people joined");
  var ul=$("#people");ul.textContent="";
  S.people.forEach(function(p,i){var li=el("li",(seenNames[p.name]?"":"new ")+(p.done?"done":""));seenNames[p.name]=1;
    var av=el("span","av",p.name.charAt(0).toUpperCase());av.style.background=COLORS[i%COLORS.length];li.appendChild(av);
    li.appendChild(document.createTextNode(p.name+(p.you?" (you)":"")+(p.host?" ★":"")));ul.appendChild(li);});
  $("#barwrap").hidden=!S.drawn;if(S.drawn){$("#bar").style.width=Math.round(100*S.opened/n)+"%";}
  // lobby
  $("#lobby").hidden=S.drawn;
  var link=location.origin+"/j/"+S.code.replace(/-/g,"");
  $("#code").textContent=S.codePretty;
  $("#wa").onclick=function(){var t="Join our Secret Santa: "+S.name+" 🎁\\nCode: "+S.codePretty+"\\n"+link;window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener");};
  $("#cl").onclick=function(){copy(link,"Link copied");};
  $("#cc").onclick=function(){copy(S.codePretty,"Code copied");};
  // wishlist
  $("#wishbox").hidden=false;
  if(!wb){wb=wishBox("wl",S.me.wishlist);ideaChips("ideas",wb,queueSave);wb.inputs.forEach(function(i){i.addEventListener("input",queueSave);});var addb=null;}
  // host
  var hb=$("#hostbox");hb.hidden=!(S.isHost&&!S.drawn);
  if(!hb.hidden){var ok=n>=3;$("#hostnote").textContent=ok?"Once you draw, no one else can join, and even you won't see who got whom.":"You need at least 3 people. Share the code to get more.";$("#drawbtn").disabled=!ok;}
  $("#togbox").hidden=!(S.isHost&&S.drawn&&S.opened<S.people.length);
  // drawn
  var hw=$("#holdwrap");
  if(S.drawn&&!S.me.revealed&&!revealed){hw.hidden=false;}else{hw.hidden=true;}
  if(S.drawn&&S.me.revealed&&!revealed){loadReveal(false);}
  paintThreads();
}
function queueSave(){clearTimeout(wlTimer);$("#saved").textContent="";wlTimer=setTimeout(function(){fetch("/api/rooms/"+ID+"/me",{method:"PUT",headers:Object.assign({"content-type":"application/json"},H()),body:JSON.stringify({wishlist:wb.get()})}).then(function(r){$("#saved").textContent=r.ok?"Saved":"Couldn't save";});},700);}
$("#drawbtn").addEventListener("click",function(){if(!confirm("Draw the names now? No one else can join afterwards, and no one can undo it."))return;var b=$("#drawbtn");b.disabled=true;post("/api/rooms/"+ID+"/draw",{},H()).catch(function(e){toast(e.message);b.disabled=false;});});
function bubbles(box,list,mineDir){box.textContent="";list.forEach(function(m){box.appendChild(el("div","bub "+(m.dir===mineDir?"me":"them"),m.text));});}
function paintThreads(){
  var ab=$("#askbox"),db=$("#askedbox");
  ab.hidden=!(S.drawn&&revealed);
  db.hidden=!(S.asked&&S.asked.length);
  if(!ab.hidden){$("#askh").textContent="Ask "+giftee+" anything";var t=$("#askthread");bubbles(t,S.asking,"ask");}
  if(!db.hidden){bubbles($("#askedthread"),S.asked,"answer");$("#answerform").hidden=S.asked[S.asked.length-1].dir==="answer";}
}
var giftee="your giftee";
function sendTo(kind,input){var v=input.value.trim();if(!v)return;input.value="";post("/api/rooms/"+ID+"/"+kind,{text:v},H()).catch(function(e){toast(e.message);input.value=v;});}
$("#askform").addEventListener("submit",function(e){e.preventDefault();sendTo("ask",$("#asktext"));});
$("#answerform").addEventListener("submit",function(e){e.preventDefault();sendTo("answer",$("#anstext"));});

/* ---- reveal ---- */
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
var scene=$(".scene"),hold=$("#hold");
function V(k,v){scene.style.setProperty(k,v);}
V("--yaw","-24deg");
var started=false,done=false,t0=0,raf=0,DUR=1100;
function setP(p){hold.style.setProperty("--p",p);}
function begin(){if(done||started)return;started=true;warm();t0=performance.now();try{navigator.vibrate&&navigator.vibrate(15);}catch(e){}tick();}
function stop(){if(done)return;started=false;cancelAnimationFrame(raf);setP(0);V("--rock","0deg");V("--bow","0deg");V("--pop","1");}
function tick(){var n=performance.now(),p=Math.min(1,(n-t0)/DUR);setP(p);V("--rock",(Math.sin(n*.045)*4.5*p)+"deg");V("--bow",(Math.sin(n*.05)*12*p)+"deg");V("--pop",1+p*.07);if(p>=1)finish();else raf=requestAnimationFrame(tick);}
hold.addEventListener("pointerdown",function(e){e.preventDefault();begin();});
["pointerup","pointerleave","pointercancel"].forEach(function(ev){hold.addEventListener(ev,stop);});
hold.addEventListener("keydown",function(e){if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();begin();}});
hold.addEventListener("keyup",function(e){if(e.key===" "||e.key==="Enter")stop();});
$("#tap").addEventListener("click",function(){warm();setP(1);finish();});
function showCard(r){
  revealed=true;giftee=r.giftee.name;
  $("#who").textContent=r.giftee.name;
  var ul=$("#theirs");ul.textContent="";
  r.giftee.wishlist.forEach(function(w){ul.appendChild(el("li","",w));});
  $("#wlbox").hidden=!r.giftee.wishlist.length;
  var rp=$("#rpills");rp.textContent="";if(r.budget)rp.appendChild(el("span","pill","Budget "+r.budget));if(r.when)rp.appendChild(el("span","pill",r.when));
  $("#holdwrap").hidden=true;$("#reveal").hidden=false;paintThreads();
}
function loadReveal(fancy){
  post("/api/rooms/"+ID+"/reveal",{},H()).then(function(r){
    if(!fancy){showCard(r);return;}
    $("#holdwrap").classList.add("gone");chime();confetti();try{navigator.vibrate&&navigator.vibrate([30,50,30,50,120]);}catch(e){}
    tween(900,function(e){V("--lift",e);V("--yaw",(-24+e*14)+"deg");});
    setTimeout(function(){tween(900,function(e){V("--rise",e);});},450);
    setTimeout(function(){showCard(r);$("#reveal").scrollIntoView({behavior:"smooth",block:"center"});},2100);
  }).catch(function(e){done=false;started=false;setP(0);V("--rock","0deg");V("--bow","0deg");V("--pop","1");toast(e.message);});
}
$("#togbtn").addEventListener("click",function(){var b=$("#togbtn");b.disabled=true;warm();post("/api/rooms/"+ID+"/together",{},H()).catch(function(e){toast(e.message);}).then(function(){setTimeout(function(){b.disabled=false;},12000);});});
var cdOn=false;
function runCountdown(ms){
  if(cdOn||revealed||done||!S||!S.drawn||S.me.revealed)return;cdOn=true;
  var box=$("#cd"),num=$("#cdn"),left=Math.round(ms/1000)-1;box.hidden=false;num.textContent=String(left);
  try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}
  var t=setInterval(function(){left--;if(left>0){num.textContent=String(left);num.style.animation="none";void num.offsetWidth;num.style.animation="";try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}return;}
    clearInterval(t);box.hidden=true;cdOn=false;setP(1);finish();},1000);
}
function finish(){if(done)return;done=true;cancelAnimationFrame(raf);loadReveal(true);}
`;
  return shell({
    title: "Secret Santa",
    body,
    script,
    nonce,
    bodyAttrs: `style="${esc(paperVars(theme))}"`,
    extraCss: CSS,
  });
}
