import { createRequire } from "node:module";
const require = createRequire("/opt/npm-tools/node_modules/");
const { chromium } = require("playwright");
const code = process.argv[2];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const p = await ctx.newPage();
const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
await p.goto("http://localhost:8888/open/"+code,{waitUntil:"networkidle"});
await p.screenshot({path:"/tmp/shots/u0.png"});
await p.click("#tap");
for (const [n,t] of [[1,700],[2,900],[3,1000]]) { await p.waitForTimeout(t); await p.screenshot({path:`/tmp/shots/u${n}.png`}); }
await p.waitForTimeout(1200);
await p.screenshot({path:"/tmp/shots/u4.png"});
console.log(errs.join("\n")||"no errors");await b.close();
