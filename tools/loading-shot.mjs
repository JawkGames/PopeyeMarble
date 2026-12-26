// Portrait in-game shot for the loading screen (web/assets/loading.webp). Runs in CI (.github/workflows/shot.yml), result on the "shot" branch.
import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(2.5),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
 await page.evaluate(()=>{window.__QA.freeze(false);window.__QA.start(4)});await wait(page,()=>window.__QA.run.time>.05);
 await page.evaluate(()=>{const qa=window.__QA,r=qa.run,l=r.level,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));qa.freeze(true);let target=1,count=0;
  while(target<=3&&count++<4000&&r.status==="play"){const p=r.p,t=l.route[target],dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);if(p.fall){r.step(1/60,{});continue}if(d<.5){target++;continue}
   const sp=Math.min(4,d*2);r.step(1/60,{x:clamp((dx/d*sp-p.vx)*.55,-1,1),z:clamp((dz/d*sp-p.vz)*.55,-1,1)})}
  for(let k=0;k<20;k++)r.step(1/60,{z:-.6});
  const st=document.createElement("style");st.textContent="#hud,#controls,#hint,#toast,#screen,#jawk-fullscreen{display:none!important}";document.head.append(st);
  const v=qa.view;v.setMode("show",-.55);v.zoom=.58;v.resize();v.clock=1.2;qa.freeze(false)});
 await page.waitForTimeout(2500);await page.evaluate(()=>window.__QA.freeze(true));
 await page.screenshot({path:"store/loading.png",type:"png"});
 if(errors.length)throw Error(errors.join("\n"));console.log("loading shot saved");
}finally{await b.close()}
