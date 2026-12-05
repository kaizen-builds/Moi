import { esc } from "./util.ts";
import type { Content } from "./store.ts";

type Theme = { name: string; bg: string; fg: string; accent: string; svg: string; rib?: string };

const svg = (w: number, h: number, inner: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${inner}</svg>`;

export const THEMES: Record<string, Theme> = {
  confetti: {
    name: "Snowfall",
    bg: "#C8202F",
    fg: "#FFFFFF",
    rib: "#FFFFFF",
    accent: "#F2B544",
    svg: svg(64, 64,
      "<g stroke='#fff' stroke-width='1.6' stroke-linecap='round' opacity='.92'><path d='M16 8v12M10 14h12M11.8 9.8l8.4 8.4M20.2 9.8l-8.4 8.4'/><path d='M46 36v12M40 42h12M41.8 37.8l8.4 8.4M50.2 37.8l-8.4 8.4'/></g>" +
      "<circle cx='48' cy='12' r='2.2' fill='#fff'/><circle cx='12' cy='44' r='2' fill='#fff'/><circle cx='30' cy='30' r='1.6' fill='#F2B544'/><circle cx='58' cy='58' r='1.6' fill='#fff'/><circle cx='26' cy='58' r='1.8' fill='#fff'/>"),
  },
  stripes: {
    name: "Candy cane",
    bg: "#FBF8F3",
    fg: "#12281F",
    rib: "#1E6B4A",
    accent: "#C8202F",
    svg: svg(36, 36, "<path d='M-4 4 L4 -4 M-4 22 L22 -4 M14 40 L40 14 M32 40 L40 32' stroke='#C8202F' stroke-width='6'/><path d='M0 36 L36 0' stroke='#C8202F' stroke-width='6'/>"),
  },
  checks: {
    name: "Plaid",
    bg: "#1E6B4A",
    fg: "#FFFFFF",
    rib: "#F2B544",
    accent: "#F2B544",
    svg: svg(48, 48, "<rect width='24' height='24' fill='#175A3D'/><rect x='24' y='24' width='24' height='24' fill='#175A3D'/><path d='M0 12H48M12 0V48' stroke='#C8202F' stroke-opacity='.55' stroke-width='2'/>"),
  },
  waves: {
    name: "Gold waves",
    bg: "#F2B544",
    fg: "#12281F",
    rib: "#C8202F",
    accent: "#12281F",
    svg: svg(56, 28, "<path d='M0 14 Q14 0 28 14 T56 14' fill='none' stroke='#12281F' stroke-width='2.6' stroke-opacity='.75'/>"),
  },
  stars: {
    name: "Pine stars",
    bg: "#0E3B2C",
    fg: "#FFFFFF",
    rib: "#D62839",
    accent: "#F2B544",
    svg: svg(70, 70,
      "<path d='M16 8l2.2 5.6 6 .4-4.6 3.9 1.5 5.8L16 20.4l-5.1 3.3 1.5-5.8-4.6-3.9 6-.4z' fill='#F2B544'/>" +
      "<circle cx='52' cy='20' r='1.8' fill='#fff'/><circle cx='40' cy='52' r='2.2' fill='#F2B544'/><circle cx='12' cy='56' r='1.5' fill='#fff'/><circle cx='60' cy='60' r='1.4' fill='#fff'/>"),
  },
  leaves: {
    name: "Holly",
    bg: "#1E6B4A",
    fg: "#FFFFFF",
    rib: "#D62839",
    accent: "#F2B544",
    svg: svg(60, 60,
      "<path d='M8 22q8-12 18-4q-2 12-18 4z' fill='#2F8F63'/><path d='M34 40q8-12 18-4q-2 12-18 4z' fill='#2F8F63'/><path d='M14 52q6-9 14-3q-2 9-14 3z' fill='#2A8359'/>" +
      "<circle cx='26' cy='22' r='3.4' fill='#D62839'/><circle cx='31' cy='25' r='3.4' fill='#D62839'/><circle cx='52' cy='44' r='3.2' fill='#D62839'/><circle cx='47' cy='47' r='3.2' fill='#D62839'/>"),
  },
};

export const paperVars = (id: string) => {
  const t = THEMES[id] || THEMES.confetti;
  const enc = encodeURIComponent(t.svg).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
  return `--pbg:${t.bg};--pimg:url(data:image/svg+xml,${enc});--rib:${t.rib || "#D62839"}`;
};

export const paperCss = (id: string) => {
  const t = THEMES[id] || THEMES.confetti;
  const enc = encodeURIComponent(t.svg).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
  return `background-color:${t.bg};background-image:url(data:image/svg+xml,${enc});color:${t.fg}`;
};

const HEAD: Record<string, Record<string, (n: string) => string>> = {
  birthday: { en: (n) => `Happy birthday, ${n}!`, fr: (n) => `Joyeux anniversaire, ${n} !`, es: (n) => `¡Feliz cumpleaños, ${n}!`, pt: (n) => `Feliz aniversário, ${n}!` },
  thanks: { en: (n) => `Thank you, ${n}`, fr: (n) => `Merci, ${n}`, es: (n) => `Gracias, ${n}`, pt: (n) => `Gratidão, ${n}` },
  love: { en: (n) => `For you, ${n}`, fr: (n) => `Pour toi, ${n}`, es: (n) => `Para ti, ${n}`, pt: (n) => `Para você, ${n}` },
  congrats: { en: (n) => `Congratulations, ${n}!`, fr: (n) => `Félicitations, ${n} !`, es: (n) => `¡Felicidades, ${n}!`, pt: (n) => `Parabéns, ${n}!` },
  farewell: { en: (n) => `We'll miss you, ${n}`, fr: (n) => `Tu vas nous manquer, ${n}`, es: (n) => `Te vamos a extrañar, ${n}`, pt: (n) => `Vamos sentir sua falta, ${n}` },
  justbecause: { en: (n) => `Thinking of you, ${n}`, fr: (n) => `Je pense à toi, ${n}`, es: (n) => `Pensando en ti, ${n}`, pt: (n) => `Pensando em você, ${n}` },
};

type Copy = {
  letter: (n: string) => string;
  withLove: string;
  birthday: (n: string) => string;
  reasons: (n: string) => string;
  wrapped: (f: string) => string;
  makeOne: string;
  forTag: string;
  dropFrom: (f: string) => string;
  numberOf: (n: number, k: number) => string;
};

const COPY: Record<string, Copy> = {
  en: {
    letter: (n) => `Dear ${n},`,
    withLove: "With love,",
    birthday: (n) => `Happy birthday, ${n}!`,
    reasons: (n) => `Reasons you're great, ${n}`,
    wrapped: (f) => `Wrapped by ${f}. Yours now.`,
    makeOne: "Wrap a gift of your own",
    forTag: "For",
    dropFrom: (f) => `A gift from ${f}`,
    numberOf: (n, k) => `You were number ${n} of ${k} to open this.`,
  },
  fr: {
    letter: (n) => `Pour ${n},`,
    withLove: "Avec tout mon cœur,",
    birthday: (n) => `Joyeux anniversaire, ${n} !`,
    reasons: (n) => `Pourquoi tu es formidable, ${n}`,
    wrapped: (f) => `Emballé par ${f}. C'est à toi maintenant.`,
    makeOne: "Emballez un cadeau",
    forTag: "Pour",
    dropFrom: (f) => `Un cadeau de ${f}`,
    numberOf: (n, k) => `Tu es le numéro ${n} sur ${k} à l'ouvrir.`,
  },
  es: {
    letter: (n) => `Para ${n},`,
    withLove: "Con cariño,",
    birthday: (n) => `¡Feliz cumpleaños, ${n}!`,
    reasons: (n) => `Por qué eres genial, ${n}`,
    wrapped: (f) => `Envuelto por ${f}. Ahora es tuyo.`,
    makeOne: "Envuelve un regalo",
    forTag: "Para",
    dropFrom: (f) => `Un regalo de ${f}`,
    numberOf: (n, k) => `Fuiste la persona ${n} de ${k} en abrirlo.`,
  },
  pt: {
    letter: (n) => `Para ${n},`,
    withLove: "Com carinho,",
    birthday: (n) => `Feliz aniversário, ${n}!`,
    reasons: (n) => `Por que você é incrível, ${n}`,
    wrapped: (f) => `Embrulhado por ${f}. Agora é seu.`,
    makeOne: "Embrulhe um presente",
    forTag: "Para",
    dropFrom: (f) => `Um presente de ${f}`,
    numberOf: (n, k) => `Você foi o número ${n} de ${k} a abrir.`,
  },
};

const paras = (s: string) =>
  s
    .split(/\n{2,}/)
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("");

const BOW = `<svg class="bow" viewBox="0 0 140 84" aria-hidden="true"><path d="M70 46C36 4 4 20 12 46c8 24 42 14 58 0z" fill="#D62839"/><path d="M70 46C104 4 136 20 128 46c-8 24-42 14-58 0z" fill="#D62839"/><path d="M70 46C48 40 26 30 20 40c4 12 30 6 50 6z" fill="#A31828"/><path d="M70 46C92 40 114 30 120 40c-4 12-30 6-50 6z" fill="#A31828"/><path d="M62 52L44 82h16l12-26zM78 52l18 30H80L68 56z" fill="#E0235A"/><rect x="58" y="34" width="24" height="24" rx="8" fill="#D62839"/></svg>`;

export type SiteView = {
  to: string;
  from: string;
  template: string;
  theme: string;
  lang: string;
  occasion?: string;
  content: Content;
  claimNo?: number;
  claimOf?: number;
};

const SITE_CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#EDF4F0;color:#12281F;font:18px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif}
.band{position:relative;min-height:300px;display:flex;align-items:flex-start;justify-content:center;padding-top:22px}
.bow{position:absolute;top:10px;left:50%;width:120px;transform:translateX(-50%);filter:drop-shadow(0 6px 0 rgba(0,0,0,.12))}
.band:before,.band:after{content:"";position:absolute;top:0;bottom:0;width:30px;background:#D62839;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
.band:before{left:calc(50% - 15px)}
.band:after{display:none}
.tag{position:relative;margin-top:112px;background:#fff;color:#12281F;padding:14px 26px 14px 38px;font-family:Georgia,"Iowan Old Style","Times New Roman",serif;font-style:italic;font-size:26px;line-height:1.15;max-width:86vw;clip-path:polygon(0 18px,18px 0,100% 0,100% 100%,0 100%);transform:rotate(-2deg);z-index:2;box-shadow:0 14px 30px -14px rgba(16,26,58,.55)}
.tag small{display:block;font:600 13px/1.3 system-ui,sans-serif;font-style:normal;color:#5B7168;letter-spacing:.02em;margin-bottom:2px}
.tag:before{content:"";position:absolute;left:14px;top:14px;width:10px;height:10px;border-radius:50%;background:#EDF4F0;box-shadow:inset 0 1px 2px rgba(16,26,58,.35)}
main{position:relative;max-width:640px;margin:-64px auto 0;padding:0 14px 72px;z-index:3}
.sheet{background:#fff;padding:34px 26px 30px;box-shadow:0 30px 60px -30px rgba(16,26,58,.5);border-radius:3px}
.sheet h1{font:700 clamp(28px,7vw,40px)/1.12 Georgia,"Iowan Old Style","Times New Roman",serif;margin:0 0 18px;letter-spacing:-.01em;text-wrap:balance}
.sheet p{margin:0 0 1em;max-width:34em}
.emoji{font-size:52px;line-height:1;margin-bottom:12px}
.sheet .sign{margin-top:30px;font-family:Georgia,serif;font-style:italic;font-size:20px}
.dear{font:italic 700 28px/1.2 Georgia,serif;margin:0 0 18px}
.wishes{list-style:none;padding:0;margin:22px 0 0;display:flex;flex-wrap:wrap;gap:10px}
.wishes li{padding:8px 14px;border-radius:999px;font-size:16px;line-height:1.35}
.reasons{list-style:none;padding:0;margin:24px 0 0;display:grid;gap:12px;counter-reset:r}
.reasons li{counter-increment:r;position:relative;padding:14px 16px 14px 60px;border-left:6px solid;font-size:17px;line-height:1.45;background:#F7F8FC}
.reasons li:before{content:counter(r);position:absolute;left:14px;top:10px;font:700 26px/1 Georgia,serif;font-style:italic;opacity:.9}
.gift{position:relative;margin:26px 0 0;padding:26px 22px;border:3px solid #12281F;border-radius:16px;background:#FFF9E3;margin-bottom:34px;box-shadow:0 8px 0 #12281F;font:700 clamp(22px,6vw,30px)/1.3 Georgia,"Iowan Old Style",serif;text-wrap:balance}
.num{font-size:14px;color:#5B7168;margin:18px 0 0}
.foot{max-width:640px;margin:0 auto;padding:0 20px 56px;text-align:center;color:#5B7168;font-size:15px}
.foot b{color:#12281F;font-weight:600}
.foot a{color:#12281F}
.report{background:none;border:0;color:#7E9288;text-decoration:underline;font:inherit;font-size:13px;cursor:pointer;margin-top:14px}
@media (prefers-reduced-motion:no-preference){.tag{animation:sway 4.5s ease-in-out infinite;transform-origin:20px 0}@keyframes sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(1.5deg)}}}
`;

export function siteBody(v: SiteView, opts: { report?: boolean } = {}): string {
  const th = THEMES[v.theme] || THEMES.confetti;
  const c = COPY[v.lang] || COPY.en;
  const { content } = v;
  const accent = th.bg;
  let inner = "";
  if (v.template === "drop") {
    inner =
      `<div class="emoji" aria-hidden="true">${esc(content.emoji)}</div>` +
      `<h1>${esc(content.title || c.dropFrom(v.from))}</h1>` +
      (content.items[0] ? `<div class="gift">${esc(content.items[0])}</div>` : "") +
      (content.message ? paras(content.message) : "") +
      `<p class="sign">${esc(c.withLove)} ${esc(v.from)}</p>` +
      (v.claimNo && v.claimOf && v.claimOf > 1 ? `<p class="num">${esc(c.numberOf(v.claimNo, v.claimOf))}</p>` : "");
  } else if (v.template === "letter") {
    inner =
      (content.title ? `<h1>${esc(content.title)}</h1>` : "") +
      `<p class="dear">${esc(c.letter(v.to))}</p>` +
      paras(content.message) +
      (content.items.length ? content.items.map((i) => `<p>${esc(i)}</p>`).join("") : "") +
      `<p class="sign">${esc(c.withLove)}<br>${esc(v.from)}</p>`;
  } else if (v.template === "reasons") {
    inner =
      `<div class="emoji" aria-hidden="true">${esc(content.emoji)}</div>` +
      `<h1>${esc(content.title || c.reasons(v.to))}</h1>` +
      paras(content.message) +
      (content.items.length
        ? `<ol class="reasons">${content.items.map((i) => `<li style="border-color:${accent}">${esc(i)}</li>`).join("")}</ol>`
        : "") +
      `<p class="sign">${esc(c.withLove)} ${esc(v.from)}</p>`;
  } else {
    const head = (HEAD[v.occasion || "birthday"] || HEAD.birthday)[v.lang] || HEAD.birthday.en;
    inner =
      `<div class="emoji" aria-hidden="true">${esc(content.emoji)}</div>` +
      `<h1>${esc(content.title || head(v.to))}</h1>` +
      paras(content.message) +
      (content.items.length
        ? `<ul class="wishes">${content.items.map((i) => `<li style="background:${th.bg};color:${th.fg}">${esc(i)}</li>`).join("")}</ul>`
        : "") +
      `<p class="sign">${esc(c.withLove)} ${esc(v.from)}</p>`;
  }
  return (
    `<header class="band" style="${esc(paperCss(v.theme))}">${BOW}${v.to ? `<div class="tag"><small>${esc(c.forTag)}</small>${esc(v.to)}</div>` : ""}</header>` +
    `<main><article class="sheet">${inner}</article></main>` +
    `<footer class="foot"><p><b>${esc(c.wrapped(v.from))}</b></p><p><a href="/">${esc(c.makeOne)}</a></p>` +
    (opts.report ? `<button class="report" id="report" type="button">Report this page</button>` : "") +
    `</footer>`
  );
}

export function renderSite(
  v: SiteView,
  opts: { nonce?: string; slug?: string; live?: boolean; report?: boolean } = {},
): string {
  const t = THEMES[v.theme] || THEMES.confetti;
  const script =
    opts.live && opts.slug && opts.nonce
      ? `<script nonce="${opts.nonce}">
(function(){
var slug=${JSON.stringify(opts.slug)};
async function swap(){try{var r=await fetch(location.pathname,{headers:{"x-nook-swap":"1"}});var t=await r.text();var d=new DOMParser().parseFromString(t,"text/html");document.body.innerHTML=d.body.innerHTML;bind();}catch(e){}}
function listen(){fetch("/api/sites/"+slug+"/events").then(function(res){var rd=res.body.getReader(),dec=new TextDecoder(),buf="";
function pump(){return rd.read().then(function(x){if(x.done)throw 0;buf+=dec.decode(x.value,{stream:true});var parts=buf.split("\\n\\n");buf=parts.pop();parts.forEach(function(p){if(p.indexOf("event: update")===0)swap();});return pump();});}
return pump();}).catch(function(){setTimeout(listen,3000);});}
function bind(){var b=document.getElementById("report");if(b)b.onclick=function(){if(!confirm("Report this page as harmful or abusive?"))return;fetch("/api/sites/"+slug+"/report",{method:"POST"}).then(function(){b.textContent="Thanks. We'll review it.";b.disabled=true;});};}
bind();listen();
})();
</script>`
      : "";
  return `<!doctype html><html lang="${esc(v.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="${t.bg}"><title>${esc(v.to)}</title><style>${SITE_CSS}</style></head><body>${siteBody(v, { report: opts.report })}${script}</body></html>`;
}
