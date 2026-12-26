// Portrait in-game shot for the loading screen (web/assets/loading.webp). Runs in CI (.github/workflows/shot.yml), result on the "shot" branch.
import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(2.5),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
 await page.evaluate(()=>{window.__QA.freeze(false);window.__QA.start(4)});await wait(page,()=>window.__QA.run.time>.05);
 // Popeye a few steps before the lighthouse gate, facing the camera, bumpers and coins around him.
 await page.evaluate(()=>{const qa=window.__QA,r=qa.run,l=r.level,sg=l.segments.at(-1),len=Math.hypot(sg.b.x-sg.a.x,sg.b.z-sg.a.z),dx=(sg.b.x-sg.a.x)/len,dz=(sg.b.z-sg.a.z)/len;qa.freeze(true);
  r.p.x=l.exit.x-dx*3.4;r.p.z=l.exit.z-dz*3.4;r.p.vx=r.p.vz=0;
  const st=document.createElement("style");st.textContent="#hud,#controls,#hint,#toast,#screen,#jawk-fullscreen,#banner-test{display:none!important}";document.head.append(st);
  const v=qa.view;v.setMode("show",.35);v.zoom=.5;v.resize();v.clock=1.6;qa.freeze(false)});
 await page.waitForTimeout(2500);await page.evaluate(()=>window.__QA.freeze(true));
 await page.screenshot({path:"store/loading.png",type:"png"});
 if(errors.length)throw Error(errors.join("\n"));console.log("loading shot saved");
}finally{await b.close()}
