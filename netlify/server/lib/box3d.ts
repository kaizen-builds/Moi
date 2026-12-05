import { BOW } from "./ui.ts";

// A real 3D gift box in plain CSS: no libraries, no images, about 4 KB.
// Pages drive it with five custom properties on the .scene element:
//   --yaw   turn of the box (deg)        --lift  how far the lid has been thrown (0..1)
//   --rise  how far the website has risen out of the box (0..1)
//   --rock  shaking (deg)                --bow   bow wiggle (deg)
// and the wrapping paper with --pbg, --pimg and --rib (see paperVars in render.ts).
export const BOX_CSS = `
.scene{--s:clamp(150px,46vw,224px);--h:calc(var(--s)*.72);--lh:calc(var(--s)*.2);--yaw:-28deg;--lift:0;--rise:0;--rock:0deg;--bow:0deg;--pop:1;position:relative;width:calc(var(--s)*1.7);height:calc(var(--s)*2);perspective:1300px;perspective-origin:50% 28%;pointer-events:none}
.scene .shadow{position:absolute;left:50%;top:calc(var(--s)*1.4);width:calc(var(--s)*1.5);height:calc(var(--s)*.5);transform:translateX(-50%);background:radial-gradient(closest-side,rgba(16,26,58,.34),rgba(16,26,58,0));filter:blur(2px)}
.cube{position:absolute;left:50%;top:calc(var(--s)*1.08);width:var(--s);height:var(--h);transform-style:preserve-3d;transform:translate(-50%,-50%) scale(var(--pop)) rotateX(-22deg) rotateY(var(--yaw)) rotateZ(var(--rock))}
.cube .f{position:absolute;left:50%;top:50%;backface-visibility:hidden;background-color:var(--pbg);background-image:var(--pimg)}
.cube .f:after{content:"";position:absolute;inset:0;pointer-events:none}
.cube .f:before{content:"";position:absolute;top:0;bottom:0;left:41%;width:18%;background:var(--rib);box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.fr{width:var(--s);height:var(--h);transform:translate(-50%,-50%) translateZ(calc(var(--s)/2))}
.bk{width:var(--s);height:var(--h);transform:translate(-50%,-50%) rotateY(180deg) translateZ(calc(var(--s)/2))}
.rt{width:var(--s);height:var(--h);transform:translate(-50%,-50%) rotateY(90deg) translateZ(calc(var(--s)/2))}
.lf{width:var(--s);height:var(--h);transform:translate(-50%,-50%) rotateY(-90deg) translateZ(calc(var(--s)/2))}
.bt{width:var(--s);height:var(--s);transform:translate(-50%,-50%) rotateX(-90deg) translateZ(calc(var(--h)/2));background:#07241A!important}
.rt:after{background:rgba(0,0,40,.16)}
.lf:after{background:rgba(0,0,40,.3)}
.bk:after{background:rgba(0,0,40,.22)}
.cube .in{position:absolute;left:50%;top:50%;backface-visibility:hidden;background:linear-gradient(#1B5A43,#07241A)}
.ib{width:var(--s);height:var(--h);transform:translate(-50%,-50%) translateZ(calc(var(--s)/-2 + 3px))}
.ir{width:var(--s);height:var(--h);transform:translate(-50%,-50%) rotateY(-90deg) translateZ(calc(var(--s)/-2 + 3px));filter:brightness(.8)}
.il{width:var(--s);height:var(--h);transform:translate(-50%,-50%) rotateY(90deg) translateZ(calc(var(--s)/-2 + 3px));filter:brightness(.65)}
.ifl{width:var(--s);height:var(--s);transform:translate(-50%,-50%) rotateX(90deg) translateZ(calc(var(--h)/-2 + 3px));background:#04170F}
.glow{position:absolute;left:50%;top:50%;width:calc(var(--s)*.96);height:calc(var(--s)*.96);transform:translate(-50%,-50%) rotateX(90deg) translateZ(calc(var(--h)/2 - 8px));background:radial-gradient(circle,rgba(255,214,102,.95),rgba(255,214,102,0) 66%);opacity:var(--lift)}
.lid{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;transform:translate3d(calc(var(--lift)*var(--s)*.26),calc(var(--h)*-.5 - var(--lh)*.5 - var(--lift)*var(--s)*.95),calc(var(--lift)*var(--s)*-.9)) rotateZ(calc(var(--lift)*36deg)) rotateX(calc(var(--lift)*-28deg))}
.lid .f{background-color:var(--pbg);background-image:var(--pimg)}
.lid .f:before{display:none}
.lfr,.lbk,.lrt,.llf{height:var(--lh)}
.lfr,.lbk,.lrt,.llf,.ltp,.lbm{width:calc(var(--s)*1.08)}
.lfr{transform:translate(-50%,-50%) translateZ(calc(var(--s)*.54))}
.lbk{transform:translate(-50%,-50%) rotateY(180deg) translateZ(calc(var(--s)*.54))}
.lrt{transform:translate(-50%,-50%) rotateY(90deg) translateZ(calc(var(--s)*.54))}
.llf{transform:translate(-50%,-50%) rotateY(-90deg) translateZ(calc(var(--s)*.54))}
.ltp{height:calc(var(--s)*1.08);transform:translate(-50%,-50%) rotateX(90deg) translateZ(calc(var(--lh)/2))}
.lbm{height:calc(var(--s)*1.08);transform:translate(-50%,-50%) rotateX(-90deg) translateZ(calc(var(--lh)/2));background:#07241A!important}
.lfr:after,.lbk:after,.lrt:after,.llf:after,.ltp:after{content:"";position:absolute;inset:0}
.lrt:after{background:rgba(0,0,40,.16)}.llf:after{background:rgba(0,0,40,.3)}.lbk:after{background:rgba(0,0,40,.22)}.ltp:after{background:rgba(255,255,255,.12)}
.lfr i,.lbk i,.lrt i,.llf i{position:absolute;top:0;bottom:0;left:41%;width:18%;background:var(--rib)}
.ltp i{position:absolute;background:var(--rib);z-index:1}
.ltp i:nth-child(1){top:0;bottom:0;left:41%;width:18%}
.ltp i:nth-child(2){left:0;right:0;top:41%;height:18%}
.bow3{position:absolute;left:0;top:calc(var(--lh)/-2);width:calc(var(--s)*.64);transform:translate(-50%,-86%) rotateY(calc(var(--yaw)*-1)) rotateX(22deg) rotateZ(var(--bow));transform-origin:50% 100%}
.bow3 svg{display:block;width:100%;height:auto;filter:drop-shadow(0 4px 0 rgba(0,0,0,.18))}
.win{position:absolute;left:50%;top:50%;width:calc(var(--s)*.8);height:calc(var(--s)*.64);font-size:calc(var(--s)*.065);line-height:1.2;transform:translate(-50%,-50%) translateY(calc(var(--s)*-.035 - var(--rise)*var(--s)*.92)) rotateY(calc(var(--yaw)*-1)) rotateX(22deg);background:#fff;border-radius:.5em .5em 0 0;box-shadow:0 .6em 1.6em -.4em rgba(0,0,0,.5);overflow:hidden;color:#12281F;text-align:left}
.wbar{height:1.7em;background:#E6EFEA;position:relative}
.wbar i{position:absolute;top:.62em;left:.7em;width:.46em;height:.46em;border-radius:50%;background:#D62839;box-shadow:.8em 0 #F2B544,1.6em 0 #1F9D6B}
.wbar span{position:absolute;left:3.8em;right:.7em;top:.4em;height:.9em;border-radius:.5em;background:#fff;font:600 .62em/.9em system-ui,sans-serif;color:#7E9288;padding:0 .8em;overflow:hidden;white-space:nowrap}
.wband{height:3.6em;background-color:var(--pbg);background-image:var(--pimg);position:relative}
.wband:before{content:"";position:absolute;left:calc(50% - .9em);top:0;bottom:0;width:1.8em;background:var(--rib)}
.wtag{position:absolute;left:50%;bottom:-.9em;transform:translateX(-50%) rotate(-3deg);background:#fff;padding:.25em .9em;font:italic 700 1.3em/1.1 Georgia,serif;box-shadow:0 .3em .6em -.2em rgba(0,0,0,.4);white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis}
.wbody{padding:1.5em 1em 0}
.wbody b{display:block;font:700 1.25em/1.15 Georgia,serif;min-height:1.2em}
.wbody u{display:block;height:.5em;border-radius:.3em;background:#D3DFD9;margin-top:.6em;text-decoration:none}
.wbody u+u{width:70%}
.beam{position:absolute;left:50%;top:calc(var(--s)*.1);width:calc(var(--s)*1.1);height:calc(var(--s)*1.1);transform:translateX(-50%);background:radial-gradient(closest-side,rgba(255,225,130,.55),rgba(255,225,130,0));opacity:calc(var(--lift)*.9);z-index:-1}
`;

const bowSvg = BOW.replace('class="bow"', "");

export function boxHtml(o: { winTag: string; winBody: string; winUrl?: string; vars?: string }): string {
  return `<div class="scene" ${o.vars ? `style="${o.vars}"` : ""} aria-hidden="true">
<div class="beam"></div><div class="shadow"></div>
<div class="cube">
  <div class="in ib"></div><div class="in ir"></div><div class="in il"></div><div class="in ifl"></div><div class="glow"></div>
  <div class="win"><div class="wbar"><i></i><span>${o.winUrl || ""}</span></div><div class="wband"><div class="wtag">${o.winTag}</div></div><div class="wbody">${o.winBody}</div></div>
  <div class="f fr"></div><div class="f bk"></div><div class="f rt"></div><div class="f lf"></div><div class="f bt"></div>
  <div class="lid">
    <div class="f lbm"></div><div class="f lfr"><i></i></div><div class="f lbk"><i></i></div><div class="f lrt"><i></i></div><div class="f llf"><i></i></div>
    <div class="f ltp"><i></i><i></i></div>
    <div class="bow3">${bowSvg}</div>
  </div>
</div></div>`;
}
