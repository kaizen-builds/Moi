import { esc } from "./util.ts";
import { THEMES, paperCss } from "./render.ts";
import { EMOJIS, THEME_IDS } from "./content.ts";

export const BOW = `<svg class="bow" viewBox="0 0 140 84" aria-hidden="true"><path d="M70 46C36 4 4 20 12 46c8 24 42 14 58 0z" fill="#D62839"/><path d="M70 46C104 4 136 20 128 46c-8 24-42 14-58 0z" fill="#D62839"/><path d="M70 46C48 40 26 30 20 40c4 12 30 6 50 6z" fill="#A31828"/><path d="M70 46C92 40 114 30 120 40c-4 12-30 6-50 6z" fill="#A31828"/><path d="M62 52L44 82h16l12-26zM78 52l18 30H80L68 56z" fill="#E0235A"/><rect x="58" y="34" width="24" height="24" rx="8" fill="#D62839"/></svg>`;

const CSS = `
:root{--tissue:#F4F7F5;--ink:#12281F;--muted:#5B7168;--ribbon:#D62839;--ribbon-d:#A31828;--tape:#F2B544;--cobalt:#0E6B4D;--white:#fff;--serif:"Didot","Bodoni 72","Bodoni MT","Playfair Display","Iowan Old Style",Georgia,serif;--sans:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif}
@view-transition{navigation:auto}
::view-transition-old(root),::view-transition-new(root){animation-duration:.28s}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--tissue);color:var(--ink);font:17px/1.55 var(--sans);min-height:100vh}
a{color:var(--ink)}
:focus-visible{outline:3px solid var(--cobalt);outline-offset:3px}
.top{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;max-width:1040px;margin:0 auto}
.logo{font:italic 700 26px/1 var(--serif);text-decoration:none;letter-spacing:-.02em}
.top a.link{font-size:15px;color:var(--muted)}
.btn{appearance:none;border:0;cursor:pointer;font:700 17px/1 var(--sans);padding:17px 28px;border-radius:999px;background:linear-gradient(#E4384A,var(--ribbon));color:#fff;box-shadow:0 4px 0 var(--ribbon-d),0 10px 18px -8px rgba(163,24,40,.55);text-decoration:none;display:inline-block;text-align:center;transition:transform .08s,box-shadow .08s}
.btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--ribbon-d)}
.btn[disabled]{opacity:.55;cursor:default}
.btn.ghost{background:#fff;color:var(--ink);box-shadow:0 3px 0 #D3DFD9,0 8px 14px -8px rgba(18,40,31,.25)}
.btn.ghost:active{box-shadow:0 1px 0 #D3DFD9}
.btn.small{padding:12px 18px;font-size:15px;border-radius:999px}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
h1,h2{font-family:var(--serif);letter-spacing:-.015em;margin:0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* Landing */
.hero{display:grid;gap:26px;justify-items:center;text-align:center;padding:14px 0 40px}
.hero h1{font-size:clamp(36px,9vw,64px);line-height:1.04;font-weight:700;max-width:12em;text-wrap:balance}
.lede{max-width:30em;color:var(--muted);font-size:18px;margin:0}
.stage{position:relative;width:min(300px,78vw);height:300px;margin:6px 0 22px}
.giftbox{position:absolute;inset:34px 0 0 0;cursor:pointer;border:0;padding:0;border-radius:6px;box-shadow:0 30px 50px -26px rgba(16,26,58,.65);transition:transform .25s}
.giftbox:hover{transform:rotate(-1.5deg) scale(1.02)}
.giftbox .rv,.giftbox .rh{position:absolute;background:var(--ribbon);box-shadow:inset 0 0 0 1px rgba(0,0,0,.07)}
.giftbox .rv{left:calc(50% - 17px);top:0;bottom:0;width:34px}
.giftbox .rh{top:calc(50% - 17px);left:0;right:0;height:34px}
.stage .bow{position:absolute;left:50%;top:0;width:128px;transform:translateX(-50%);filter:drop-shadow(0 5px 0 rgba(0,0,0,.14));pointer-events:none}
.bigtag{position:absolute;right:-18px;bottom:-26px;width:min(240px,64vw);background:#fff;padding:12px 18px 12px 34px;clip-path:polygon(0 18px,18px 0,100% 0,100% 100%,0 100%);transform:rotate(-4deg);box-shadow:0 14px 26px -12px rgba(16,26,58,.6);text-align:left}
.bigtag:before{content:"";position:absolute;left:13px;top:13px;width:10px;height:10px;border-radius:50%;background:var(--tissue);box-shadow:inset 0 1px 2px rgba(16,26,58,.4)}
.bigtag label{display:block;font:600 13px/1.2 var(--sans);color:var(--muted)}
.bigtag input{width:100%;border:0;background:transparent;font:italic 700 28px/1.2 var(--serif);color:var(--ink);padding:2px 0;outline:none;border-bottom:2px dashed #D3DFD9}
.bigtag input:focus{border-bottom-color:var(--ribbon)}
.bigtag input::placeholder{color:#A9BDB4}
.cta{display:grid;gap:34px;justify-items:center}
.how{display:grid;gap:0;max-width:640px;margin:0 auto 56px;padding:0;list-style:none}
.how li{padding:18px 0 18px 22px;border-left:5px solid var(--tape)}
.how li:nth-child(2){border-color:var(--ribbon)}
.how li:nth-child(3){border-color:var(--cobalt)}
.how b{display:block;font:700 22px/1.2 var(--serif);margin-bottom:4px}
.how span{color:var(--muted)}
.codebox{max-width:520px;margin:0 auto 56px;background:#fff;padding:24px;border-radius:4px;box-shadow:0 24px 50px -30px rgba(16,26,58,.5)}
.codebox h2{font-size:26px;margin-bottom:6px}
.codebox p{margin:0 0 14px;color:var(--muted)}
.codebox form{display:flex;gap:10px;flex-wrap:wrap}
.codebox input{flex:1 1 180px;min-width:0;font:700 24px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;padding:14px 14px;border:2px solid #D3DFD9;border-radius:10px;background:#fff;color:var(--ink)}
.codebox input:focus{border-color:var(--ink);outline:none}
.fine{text-align:center;color:var(--muted);font-size:14px;padding:0 20px 44px;max-width:640px;margin:0 auto}

/* Builder */
.builder{display:grid;gap:20px;max-width:1040px;margin:0 auto;padding:0 20px 120px}
.panel{background:#fff;padding:24px 20px;border-radius:4px;box-shadow:0 24px 50px -32px rgba(16,26,58,.5);display:grid;gap:22px}
.panel h1{font-size:30px;line-height:1.1}
.field{display:grid;gap:6px}
.field>label,legend{font:700 15px/1.3 var(--sans)}
fieldset{border:0;padding:0;margin:0;display:block;min-width:0}
legend{padding:0;margin-bottom:10px}
.hint{color:var(--muted);font-size:14px;font-weight:400}
.txt,textarea,select{width:100%;font:17px/1.4 var(--sans);padding:12px 13px;border:2px solid #D3DFD9;border-radius:10px;background:#fff;color:var(--ink)}
textarea{resize:vertical;min-height:140px}
.txt:focus,textarea:focus,select:focus{border-color:var(--ink);outline:none}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chips label{cursor:pointer}
.idea{border:2px solid #D3DFD9;background:#fff;border-radius:999px;padding:8px 12px;font:600 14px/1.2 var(--sans);color:var(--ink);cursor:pointer;text-align:left}
.idea:active{transform:translateY(2px)}
.sugg{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.chips input{position:absolute;opacity:0;pointer-events:none}
.chips span{display:inline-block;padding:9px 15px;border:2px solid #D3DFD9;border-radius:999px;font-weight:600;font-size:15px;background:#fff}
.chips input:checked+span{background:var(--ink);border-color:var(--ink);color:#fff}
.chips input:focus-visible+span{outline:3px solid var(--cobalt);outline-offset:2px}
.papers{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.papers label{cursor:pointer;display:block}
.papers input{position:absolute;opacity:0;pointer-events:none}
.papers span{display:block;aspect-ratio:1;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.papers input:checked+span{outline:3px solid var(--ink);outline-offset:2px}
.papers input:focus-visible+span{outline:3px solid var(--cobalt);outline-offset:2px}
.styles{display:grid;gap:8px}
.styles label{cursor:pointer;display:block}
.styles input{position:absolute;opacity:0;pointer-events:none}
.styles span{display:block;padding:12px 14px;border:2px solid #D3DFD9;border-radius:10px}
.styles b{display:block}
.styles small{color:var(--muted)}
.styles input:checked+span{border-color:var(--ink);box-shadow:4px 4px 0 var(--tape)}
.styles input:focus-visible+span{outline:3px solid var(--cobalt);outline-offset:2px}
.emojis{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.emojis label{cursor:pointer}
.emojis input{position:absolute;opacity:0;pointer-events:none}
.emojis span{display:grid;place-items:center;aspect-ratio:1;font-size:26px;border:2px solid transparent;border-radius:10px;background:#EDF4F0}
.emojis input:checked+span{border-color:var(--ink);background:#fff}
.emojis input:focus-visible+span{outline:3px solid var(--cobalt)}
.count{font-size:13px;color:var(--muted);text-align:right}
.line{display:flex;gap:8px}
.line .txt{flex:1}
.line button{border:0;background:#EDF4F0;border-radius:10px;width:46px;font-size:22px;cursor:pointer;color:var(--muted)}
.err{color:#B0123F;font-weight:600;min-height:1.4em;margin:0}
.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:rgba(237,240,247,.94);backdrop-filter:blur(8px);justify-content:center;z-index:20}
.bar .btn{flex:1;max-width:260px}
.peek{position:fixed;inset:0;background:var(--tissue);z-index:30;display:none;grid-template-rows:auto 1fr}
.peek.open{display:grid}
.peek header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px}
.peek iframe{width:100%;height:100%;border:0;background:#EDF4F0}
@media(min-width:980px){
 .builder{grid-template-columns:minmax(0,1fr) 420px;align-items:start;gap:32px}
 .peek{display:grid;position:sticky;top:16px;inset:auto;height:calc(100vh - 32px);z-index:1;grid-template-rows:1fr;border-radius:4px;overflow:hidden;box-shadow:0 24px 50px -30px rgba(16,26,58,.6)}
 .peek header{display:none}
 #peekbtn{display:none}
 .panel{padding:30px}
}

/* Giver */
.center{max-width:640px;margin:0 auto;padding:0 20px 80px;display:grid;gap:26px}
.codetag{position:relative;background:#fff;padding:22px 24px 22px 44px;clip-path:polygon(0 24px,24px 0,100% 0,100% 100%,0 100%);box-shadow:0 24px 40px -22px rgba(16,26,58,.5);transform:rotate(-1deg)}
.codetag:before{content:"";position:absolute;left:17px;top:17px;width:12px;height:12px;border-radius:50%;background:var(--tissue);box-shadow:inset 0 1px 2px rgba(16,26,58,.4)}
.codetag small{display:block;color:var(--muted);font-weight:600;font-size:14px}
.code{font:700 clamp(34px,10vw,52px)/1.1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em}
.share{display:flex;flex-wrap:wrap;gap:10px}
.fxbox{width:min(520px,100%);text-align:left}
.meter{height:18px;border-radius:999px;background:#fff;border:2px solid var(--ink);overflow:hidden}
.bar2{height:100%;width:0;background:var(--ribbon);transition:width .5s cubic-bezier(.2,1.2,.4,1)}
.count2{font:700 22px/1.2 var(--serif);margin:10px 0 12px}
.gfx{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.gfx li{background:#fff;border:2px solid var(--ink);border-radius:12px;padding:10px 14px;display:flex;justify-content:space-between;gap:10px;font:600 16px/1.3 var(--sans)}
.gfx li span{color:var(--muted);font-weight:500}
.gfx li.new{animation:arr .6s cubic-bezier(.2,1.4,.4,1)}
@keyframes arr{from{transform:translateY(-14px) scale(.96);opacity:0}to{transform:none;opacity:1}}
.stamps{display:grid;gap:12px}
.stamp{display:grid;grid-template-columns:44px 1fr;gap:14px;align-items:center;padding:14px 16px;border:2px dashed #AEB7D6;border-radius:6px;background:rgba(255,255,255,.5);color:var(--muted)}
.stamp i{font-style:normal;font-size:28px;filter:grayscale(1);opacity:.5}
.stamp b{display:block;color:var(--muted)}
.stamp.on{background:#fff;border:2px solid var(--ink);color:var(--ink);box-shadow:5px 5px 0 var(--tape)}
.stamp.on i{filter:none;opacity:1}
.stamp.pop{animation:slam .55s cubic-bezier(.2,1.6,.4,1)}
@keyframes slam{0%{transform:scale(1.35) rotate(-4deg);opacity:.2}100%{transform:none;opacity:1}}
.stamp.on b{color:var(--ink)}
.live{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:var(--muted)}
.live:before{content:"";width:9px;height:9px;border-radius:50%;background:#B7BDD6}
.live.on:before{background:#18B48B;box-shadow:0 0 0 4px rgba(24,180,139,.2)}
.note{color:var(--muted);margin:0}
.toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--ink);color:#fff;padding:12px 18px;border-radius:10px;font-weight:600;z-index:50;opacity:0;pointer-events:none;transition:opacity .2s}
.toast.show{opacity:1}

/* Unwrap */
body.unwrap{background-size:auto;overflow-x:hidden}
.u-shell{min-height:100vh;display:grid;place-items:center;padding:24px 18px;position:relative}
.u-card{width:min(440px,100%);text-align:center;display:grid;gap:22px;justify-items:center}
.u-card h1{font-size:clamp(30px,8vw,44px);line-height:1.08;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.18);text-wrap:balance}
.u-sub{margin:0;color:rgba(255,255,255,.92);font-size:18px;text-shadow:0 1px 0 rgba(0,0,0,.2)}
.u-card.dark h1,.u-card.dark .u-sub{color:#12281F;text-shadow:none}
.u-box{position:relative;width:min(240px,64vw);height:240px;margin:20px 0 10px}
.u-body{position:absolute;left:0;right:0;bottom:0;height:150px;background:#fff;border-radius:4px 4px 8px 8px;box-shadow:0 26px 40px -22px rgba(0,0,0,.6);overflow:hidden}
.u-body i{position:absolute;left:calc(50% - 17px);top:0;bottom:0;width:34px;background:var(--ribbon);transition:transform .6s}
.u-lid{z-index:2;position:absolute;left:-8px;right:-8px;bottom:136px;height:62px;background:#fff;border-radius:6px;box-shadow:0 10px 18px -8px rgba(0,0,0,.4);transition:transform .7s cubic-bezier(.3,1.5,.5,1),opacity .6s .3s;overflow:hidden}
.u-lid i{position:absolute;left:calc(50% - 17px);top:0;bottom:0;width:34px;background:var(--ribbon)}
.u-box .bow{position:absolute;left:50%;bottom:176px;width:118px;transform:translateX(-50%);transition:transform .7s cubic-bezier(.3,1.5,.5,1),opacity .6s .3s;filter:drop-shadow(0 5px 0 rgba(0,0,0,.16))}
.u-site{position:absolute;left:22px;right:22px;bottom:60px;height:150px;background:#fff;border-radius:8px 8px 0 0;box-shadow:0 10px 24px -10px rgba(0,0,0,.5);transform:translateY(40px);opacity:0;transition:transform .9s cubic-bezier(.2,1.4,.4,1) .15s,opacity .3s .15s;overflow:hidden;z-index:0}
.u-site b{display:block;height:22px;background:#E6EFEA;position:relative}
.u-site b:before{content:"";position:absolute;left:9px;top:8px;width:6px;height:6px;border-radius:50%;background:#D62839;box-shadow:10px 0 #F2B544,20px 0 #1F9D6B}
.u-site b:after{content:"";position:absolute;left:46px;right:10px;top:6px;height:10px;border-radius:5px;background:#fff}
.u-site em{display:block;margin:14px 14px 0;height:16px;width:55%;background:var(--ink);border-radius:3px}
.u-site em+em{height:8px;width:80%;background:#D3DFD9;margin-top:10px}
.u-site em+em+em{width:65%;margin-top:7px}
.u-box.open .u-site{transform:translateY(-64px);opacity:1}
.u-card.done .hold,.u-card.done .u-alt{visibility:hidden}
.u-body{z-index:1}
.u-box.open .u-lid{transform:translateY(-120px) rotate(-14deg);opacity:0}
.u-box.open .bow{transform:translate(-50%,-150px) rotate(18deg);opacity:0}
.u-box.open .u-body i{transform:translateY(130%)}
.u-box.shake{animation:shake .25s linear infinite}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px) rotate(-.5deg)}75%{transform:translateX(2px) rotate(.5deg)}}
.hold{position:relative;width:132px;height:132px;border-radius:50%;border:0;cursor:pointer;background:conic-gradient(#fff calc(var(--p,0)*1turn),rgba(255,255,255,.28) 0);color:var(--ink);padding:0;touch-action:none;-webkit-user-select:none;user-select:none;box-shadow:0 8px 0 rgba(0,0,0,.18)}
.hold span{position:absolute;inset:9px;border-radius:50%;background:#fff;display:grid;place-items:center;font:700 17px/1.2 var(--sans);padding:10px}
.u-alt{background:none;border:0;color:inherit;text-decoration:underline;font:inherit;font-size:15px;cursor:pointer;opacity:.9}
.reveal{display:none;width:min(520px,100%);text-align:left;background:#fff;color:var(--ink);padding:26px 22px;border-radius:4px;box-shadow:0 30px 60px -30px rgba(0,0,0,.7);gap:16px}
.reveal.show{display:grid}
.reveal h1{color:var(--ink);text-shadow:none;font-size:34px;line-height:1.1}
.addr{font:700 20px/1.3 ui-monospace,Menlo,Consolas,monospace;word-break:break-all;background:#EDF4F0;padding:12px 14px;border-radius:8px}
.frame{width:100%;height:280px;border:2px solid #D3DFD9;border-radius:6px;background:#EDF4F0}
.warn{background:#FFF4CC;padding:12px 14px;border-radius:8px;font-size:15px;margin:0}
canvas.confetti{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

export function shell(o: { title: string; body: string; script?: string; nonce: string; bodyAttrs?: string; themeColor?: string; extraCss?: string }): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="${o.themeColor || "#F4F7F5"}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><title>${esc(o.title)}</title><style>${CSS}${o.extraCss || ""}</style></head><body ${o.bodyAttrs || ""}>${o.body}<div class="toast" id="toast" role="status" aria-live="polite"></div>${o.script ? `<script nonce="${o.nonce}">${o.script}</script>` : ""}</body></html>`;
}

export const HELPERS = `
function $(s,r){return (r||document).querySelector(s);}
function toast(m){var t=document.getElementById("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove("show");},2200);}
function copy(text,msg){function ok(){toast(msg||"Copied");}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok,function(){fallback();});}else fallback();function fallback(){var a=document.createElement("textarea");a.value=text;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");ok();}catch(e){toast("Copy didn't work. Select the text and copy it.");}a.remove();}}
function stream(url,headers,onEvent,onState){
  var stopped=false;
  function go(){
    fetch(url,{headers:headers||{}}).then(function(res){
      if(!res.ok||!res.body)throw 0;
      onState&&onState(true);
      var rd=res.body.getReader(),dec=new TextDecoder(),buf="";
      function pump(){return rd.read().then(function(x){
        if(x.done)throw 0;
        buf+=dec.decode(x.value,{stream:true});
        var parts=buf.split("\\n\\n");buf=parts.pop();
        parts.forEach(function(p){var ev="message",data="";p.split("\\n").forEach(function(l){if(l.indexOf("event: ")===0)ev=l.slice(7);else if(l.indexOf("data: ")===0)data+=l.slice(6);});if(data){try{onEvent(ev,JSON.parse(data));}catch(e){}}});
        return pump();});}
      return pump();
    }).catch(function(){onState&&onState(false);if(!stopped)setTimeout(go,3000);});
  }
  go();return function(){stopped=true;};
}
function hashKey(){var m=location.hash.match(/k=([A-Za-z0-9_-]+)/);return m?m[1]:"";}
`;

/* ---------------- Builder / editor ---------------- */
const PRESETS = {
  birthday: { template: "drop", emoji: "🎂", theme: "confetti", ph: "A few words to go with these. What do you wish for them?" },
  thanks: { template: "drop", emoji: "🌻", theme: "leaves", ph: "Tell them what they did and what it meant to you." },
  love: { template: "drop", emoji: "💌", theme: "checks", ph: "Write what you'd say if they were sitting next to you." },
  congrats: { template: "drop", emoji: "🎉", theme: "waves", ph: "Say what you're proud of them for." },
  farewell: { template: "drop", emoji: "🕊️", theme: "stars", ph: "Say what you'll remember most." },
  justbecause: { template: "drop", emoji: "☕", theme: "stripes", ph: "Say the thing you keep meaning to say." },
};

export function builder(nonce: string, mode: "create" | "edit", opts: { to?: string; theme?: string; slug?: string } = {}): string {
  const theme = THEME_IDS.includes(opts.theme as any) ? opts.theme! : "confetti";
  const create = mode === "create";
  const occasions: [string, string][] = [
    ["birthday", "Birthday"], ["thanks", "Thank you"], ["love", "Love"], ["congrats", "Congratulations"], ["farewell", "Farewell"], ["justbecause", "Just because"],
  ];
  const body = `
<header class="top"><a class="logo" href="/">Moi</a><span class="live" id="saved"></span></header>
<div class="builder">
<form class="panel" id="f" novalidate autocomplete="off">
  <h1>${create ? "Wrap a gift" : "Change your page"}</h1>
  <div class="field"><label for="to">${create ? "Who is it for? <span class=\"hint\">(leave empty for anyone)</span>" : "Your name on the page"}</label><input class="txt" id="to" name="to" maxlength="40" value="${esc(opts.to || "")}" placeholder="Their name, or leave empty"></div>
  ${create ? `<div class="field"><label for="from">Your name</label><input class="txt" id="from" name="from" maxlength="40" placeholder="So they know who it's from"></div>
  <fieldset class="field"><legend>What's the occasion?</legend><div class="chips">${occasions
    .map(([v, l], i) => `<label><input type="radio" name="occasion" value="${v}" ${i === 0 ? "checked" : ""}><span>${l}</span></label>`)
    .join("")}</div></fieldset>` : ""}
  ${create ? `<fieldset class="field"><legend>How many people can open it?</legend><div class="chips" id="cap">${[1, 5, 10, 25, 50, 100].map((n, i) => `<label><input type="radio" name="capacity" value="${n}" ${i === 0 ? "checked" : ""}><span>${n === 1 ? "Just one" : n}</span></label>`).join("")}</div><p class="hint" style="margin:8px 0 0">Everyone uses the same code. It closes when the last one is opened.</p></fieldset>` : ""}
  <fieldset class="field"><legend>Wrapping paper</legend><div class="papers">${THEME_IDS.map(
    (id) => `<label><input type="radio" name="theme" value="${id}" ${id === theme ? "checked" : ""}><span style="${esc(paperCss(id))}" title="${esc(THEMES[id].name)}"></span><span class="sr">${esc(THEMES[id].name)}</span></label>`,
  ).join("")}</div></fieldset>
  <input type="hidden" name="template" value="drop">
  <fieldset class="field"><legend>A picture for the top</legend><div class="emojis">${EMOJIS.map(
    (e, i) => `<label><input type="radio" name="emoji" value="${e}" ${i === 0 ? "checked" : ""}><span>${e}</span><span class="sr">emoji ${i + 1}</span></label>`,
  ).join("")}</div></fieldset>
  ${create ? `<div class="field"><label for="lang">Language of the page</label><select id="lang" name="lang"><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="pt">Português</option></select></div>` : `<input type="hidden" name="lang" value="en">`}
  <div class="field"><label for="title">Heading <span class="hint">(optional, we write one if you skip it)</span></label><input class="txt" id="title" name="title" maxlength="80"></div>
  <div class="field"><label for="message">A note to go with it</label><textarea id="message" name="message" maxlength="700" placeholder="Say what you wish for them this year."></textarea><div class="count" id="count">0 / 700</div></div>
  <fieldset class="field"><legend id="linesLabel">What's inside</legend><p class="hint" style="margin:0 0 10px">Write what they unwrap. Add more than one and each person draws one at random.</p><div id="lines" style="display:grid;gap:8px"></div><div><button class="btn ghost small" type="button" id="addLine">Add another</button></div><div class="chips sugg" id="sugg" aria-label="Ideas"></div></fieldset>
  <p class="err" id="err" role="alert"></p>
</form>
<aside class="peek" id="peek" aria-label="Preview of the website"><header><b>Preview</b><button class="btn ghost small" type="button" id="closePeek">Back to editing</button></header><iframe id="frame" title="Preview of the website" sandbox></iframe></aside>
</div>
<div class="bar"><button class="btn ghost" type="button" id="peekbtn">Preview</button><button class="btn" type="button" id="save">${create ? "Wrap it" : "Save changes"}</button></div>`;

  const script = `
${HELPERS}
var MODE=${JSON.stringify(mode)};var SLUG=${JSON.stringify(opts.slug || "")};var PRESETS=${JSON.stringify(PRESETS)};
var form=$("#f"),frame=$("#frame"),err=$("#err"),linesBox=$("#lines");
function val(n){var e=form.elements[n];return e?e.value:"";}
function radio(n){var r=form.querySelector('input[name="'+n+'"]:checked');return r?r.value:"";}
function setRadio(n,v){var r=form.querySelector('input[name="'+n+'"][value="'+v+'"]');if(r)r.checked=true;}
function lines(){var o=[];linesBox.querySelectorAll("input").forEach(function(i){if(i.value.trim())o.push(i.value);});return o;}
function addLine(v){if(linesBox.children.length>=5)return;var d=document.createElement("div");d.className="line";var i=document.createElement("input");i.className="txt";i.maxLength=140;i.value=v||"";i.setAttribute("aria-label","A line");var b=document.createElement("button");b.type="button";b.textContent="\\u00d7";b.setAttribute("aria-label","Remove this line");b.onclick=function(){d.remove();syncAdd();schedule();};i.addEventListener("input",schedule);d.appendChild(i);d.appendChild(b);linesBox.appendChild(d);syncAdd();}
function syncAdd(){$("#addLine").style.display=linesBox.children.length>=5?"none":"";}
function labels(){}
function collect(){return {to:val("to"),capacity:radio("capacity")||"1",from:val("from")||(MODE==="edit"?"":"Someone"),occasion:radio("occasion"),theme:radio("theme"),template:"drop",emoji:radio("emoji"),lang:val("lang")||"en",title:val("title"),message:val("message")||"Your note will appear here.",items:lines()};}
var timer;function schedule(){clearTimeout(timer);timer=setTimeout(preview,300);}
var pv=0;
function preview(){var n=++pv;var body=collect();if(!body.items.length)body.items=["What you write here is what they unwrap."];if(!body.to)body.to="you";if(MODE==="edit")body.slug=SLUG;
  fetch("/api/preview",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}).then(function(r){return r.json();}).then(function(j){if(n!==pv)return;if(j.html){frame.srcdoc=j.html;err.textContent="";}else if(j.error){err.textContent=j.error;}}).catch(function(){});}
form.addEventListener("input",function(e){$("#count").textContent=val("message").length+" / 700";schedule();});
form.addEventListener("change",function(e){if(e.target.name==="template")labels();if(e.target.name==="occasion"){var p=PRESETS[e.target.value];setRadio("template",p.template);setRadio("emoji",p.emoji);setRadio("theme",p.theme);form.elements.message.placeholder=p.ph;labels();}schedule();});
$("#addLine").onclick=function(){addLine("");var l=linesBox.querySelectorAll("input");l[l.length-1].focus();};
$("#peekbtn").onclick=function(){$("#peek").classList.add("open");preview();};
$("#closePeek").onclick=function(){$("#peek").classList.remove("open");};
form.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.tagName==="INPUT")e.preventDefault();});
var saving=false;
function fail(m){err.textContent=m;err.scrollIntoView({block:"center",behavior:"smooth"});}
$("#save").onclick=function(){
  if(saving)return;err.textContent="";
  var c=collect();c.message=val("message");
  if(MODE==="create"&&!val("from").trim())return fail("Add your name so they know who it's from.");
  if(!c.message.trim())return fail("Write a short note. A few words is enough.");if(!c.items.length)return fail("Write what's inside. Even one line is enough.");
  saving=true;$("#save").disabled=true;
  if(MODE==="create"){
    fetch("/api/gifts",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(c)}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});}).then(function(x){
      if(!x.ok)throw new Error(x.j.error||"That didn't work. Try again.");
      try{var all=JSON.parse(localStorage.getItem("nook:gifts")||"[]");all.push({id:x.j.id,key:x.j.giverKey,to:c.to});localStorage.setItem("nook:gifts",JSON.stringify(all));}catch(e){}
      location.href="/g/"+x.j.id+"#k="+x.j.giverKey;
    }).catch(function(e){saving=false;$("#save").disabled=false;fail(e.message);});
  }else{
    delete c.from;
    fetch("/api/sites/"+SLUG,{method:"PUT",headers:{"content-type":"application/json","x-key":hashKey()},body:JSON.stringify(c)}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});}).then(function(x){
      if(!x.ok)throw new Error(x.j.error||"That didn't save. Try again.");
      saving=false;$("#save").disabled=false;toast("Saved. Your page is updated.");$("#saved").innerHTML='<a href="/s/'+SLUG+'">See your page</a>';
    }).catch(function(e){saving=false;$("#save").disabled=false;fail(e.message);});
  }
};
var IDEAS=["Thank you for being there when it mattered.","Coffee is on me next time.","You're one of the good ones.","Here's a day with no plans and nobody needing you.","A memory I'll never forget: ","You make hard days easier."];
(function(){var box=$("#sugg");IDEAS.forEach(function(t){var l=document.createElement("label");var b=document.createElement("button");b.type="button";b.className="idea";b.textContent="+ "+t;b.onclick=function(){if(linesBox.children.length>=5)return;addLine(t);syncAdd();schedule();};l.appendChild(b);box.appendChild(l);});})();
(function init(){
  labels();
  if(MODE==="create"){var p=PRESETS.birthday;setRadio("template",p.template);setRadio("emoji",p.emoji);if(!${JSON.stringify(opts.theme || "")})setRadio("theme",p.theme);form.elements.message.placeholder=p.ph;(function(){var t=${JSON.stringify(opts.theme || "")};if(t)setRadio("theme",t);})();preview();if(!val("to"))$("#to").focus();else $("#from").focus();}
  else{
    var k=hashKey();
    if(!k){fail("This edit link is missing its key. Open the edit link from your gift again.");$("#save").disabled=true;return;}
    fetch("/api/sites/"+SLUG+"/edit-state",{headers:{"x-key":k}}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});}).then(function(x){
      if(!x.ok)throw new Error(x.j.error);var s=x.j;
      form.elements.to.value=s.to;form.elements.title.value=s.content.title;form.elements.message.value=s.content.message;
      setRadio("theme",s.theme);setRadio("template",s.template);setRadio("emoji",s.content.emoji);form.elements.lang.value=s.lang;
      s.content.items.forEach(function(i){addLine(i);});labels();$("#count").textContent=s.content.message.length+" / 700";
      window.__occasion=s.occasion;preview();
    }).catch(function(e){fail(e.message||"This edit link doesn't work.");$("#save").disabled=true;});
  }
})();
`;
  return shell({ title: create ? "Wrap a gift" : "Change your page", body, script, nonce, bodyAttrs: `data-mode="${mode}"` });
}

/* ---------------- Giver status ---------------- */
export function giver(nonce: string, id: string): string {
  const body = `
<header class="top"><a class="logo" href="/">Moi</a><span class="live" id="live">Connecting</span></header>
<main class="center">
  <div><h1 id="h" style="font-size:34px;line-height:1.1">Your gift is wrapped.</h1><p class="note" id="sub">Send them the code. You'll see here the second they open it.</p></div>
  <div class="codetag"><small>Gift code</small><div class="code" id="code">&nbsp;</div></div>
  <div class="share">
    <a class="btn" id="wa" href="#" target="_blank" rel="noopener">Send on WhatsApp</a>
    <button class="btn ghost" id="share" type="button" style="display:none">Share</button>
    <button class="btn ghost" id="copyLink" type="button">Copy link</button>
    <button class="btn ghost" id="copyCode" type="button">Copy code</button>
  </div>
  <div class="stamps" id="stamps">
    <div class="stamp on"><i>🎁</i><div><b>Wrapped</b><span id="s1">Ready to send</span></div></div>
    <div class="stamp" id="st2"><i>🎀</i><div><b>Opened</b><span id="s2">Waiting</span></div></div>
    <div class="stamp" id="st3"><i>👀</i><div><b>Visited</b><span id="s3">No visits yet</span></div></div>
  </div>
  <div class="fxbox" id="board" hidden><div class="meter"><div class="bar2" id="bar2"></div></div><p class="count2" id="count2"></p><ul class="gfx" id="arrivals"></ul></div>
  <p class="note">Keep this page's address. It's your only way back here, and it works only on the device that has the full link.</p>
</main>`;
  const script = `
${HELPERS}
var ID=${JSON.stringify(id)};var KEY=hashKey();var S=null;
function when(t){if(!t)return"";var d=new Date(t);return d.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});}
function paint(){
  if(!S)return;
  $("#code").textContent=S.codePretty;
  var link=location.origin+"/open/"+S.code;
  var text=(S.capacity>1?"I wrapped a gift for the first "+S.capacity+" people to open it 🎁":"I wrapped a gift for you 🎁")+"\\nCode: "+S.codePretty+"\\nOpen it here: "+link;
  $("#wa").href="https://wa.me/?text="+encodeURIComponent(text);
  $("#copyLink").onclick=function(){copy(link,"Link copied");};
  $("#copyCode").onclick=function(){copy(S.codePretty,"Code copied");};
  if(navigator.share){var b=$("#share");b.style.display="";b.onclick=function(){navigator.share({title:"A gift for "+S.to,text:text,url:link}).catch(function(){});};}
  var many=S.capacity>1,done=S.claimed>=S.capacity,opened=S.claimed>0;
  $("#h").textContent=done?(many?"All "+S.capacity+" gifts are opened.":(S.to||"They")+" opened your gift."):opened?S.claimed+" of "+S.capacity+" opened.":(S.to?"Your gift for "+S.to+" is wrapped.":"Your gift is wrapped.");
  $("#sub").textContent=done?"Every spot is taken. The code is now closed.":opened?"It's live. New openings show up below the moment they happen.":"Send the code"+(many?" to up to "+S.capacity+" people":"")+". You'll see here the second someone opens it.";
  var was=$("#st2").className.indexOf("on")>-1;$("#st2").className="stamp"+(opened?" on":"")+(opened&&!was&&window.__seen?" pop":"");window.__seen=true;
  $("#s2").textContent=opened?(many?S.claimed+" of "+S.capacity+" opened":"Opened at "+when(S.openedAt)):"Waiting for the first one";
  $("#st3").className="stamp"+(S.visits>0?" on":"");
  paintBoard();
  $("#s3").textContent=S.visits>0?(S.visits===1?"1 visit":S.visits+" visits"):"No visits yet";
}
function paintBoard(fresh){
  var box=$("#board");if(!S||S.capacity<2){box.hidden=true;return;}
  box.hidden=false;
  $("#bar2").style.width=Math.round(100*S.claimed/S.capacity)+"%";
  $("#count2").textContent=S.claimed+" of "+S.capacity+" opened";
  var list=(S.claims||[]).slice().reverse();
  $("#arrivals").innerHTML=list.map(function(c,i){return '<li class="'+(fresh&&i===0?"new":"")+'">Gift #'+c.n+' opened<span>'+when(c.at)+'</span></li>';}).join("");
}
fetch("/api/g/"+ID,{headers:{"x-key":KEY}}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});}).then(function(x){
  if(!x.ok){$("#h").textContent="This page needs its full link.";$("#sub").textContent=x.j.error;return;}
  S=x.j;paint();
  stream("/api/g/"+ID+"/events",{"x-key":KEY},function(ev,d){
    if(ev==="state"){S=d;paint();}
    if(ev==="opened"){S.openedAt=d.openedAt;S.slug=d.slug;}
    if(ev==="visit"){S.visits=d.visits;paint();}
    if(ev==="claimed"){S.claimed=d.claimed;S.claims=(S.claims||[]).concat([{n:d.n,at:d.at}]);paint();paintBoard(true);toast("Gift #"+d.n+" just opened"+(d.left>0?" ("+d.left+" left)":""));try{navigator.vibrate&&navigator.vibrate([40,40,80]);}catch(e){}}

  },function(on){var l=$("#live");l.textContent=on?"Live":"Reconnecting";l.className="live"+(on?" on":"");});
}).catch(function(){$("#h").textContent="Couldn't load your gift.";});
`;
  return shell({ title: "Your gift", body, script, nonce });
}

export function messagePage(nonce: string, title: string, text: string, status = 200): { html: string; status: number } {
  const body = `<header class="top"><a class="logo" href="/">Moi</a></header><main class="center"><h1 style="font-size:34px;line-height:1.1">${esc(title)}</h1><p>${esc(text)}</p><div><a class="btn" href="/">Back to start</a></div></main>`;
  return { html: shell({ title, body, nonce }), status };
}

export const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="8" y="22" width="48" height="34" rx="4" fill="#0E6B4D"/><rect x="5" y="14" width="54" height="12" rx="4" fill="#5A6BFF"/><rect x="27" y="14" width="10" height="42" fill="#D62839"/><path d="M32 14C22 2 12 8 18 14zM32 14C42 2 52 8 46 14z" fill="#D62839"/></svg>`;
