import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(3),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
for(const [n,i] of [0,6,12,18,24,25,29].entries()){
 await page.evaluate(i=>{window.__QA.freeze(false);window.__QA.start(i)},i);
 await wait(page,()=>window.__QA.run.time>.05);
 // Advance the real physics with the same directional input as the player. Vary the part of each course.
 const result=await page.evaluate(({n,i})=>{
 const qa=window.__QA,r=qa.run,l=r.level,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));qa.freeze(true);
 let target=1,limit=i===29?l.route.length-2:Math.min(l.route.length-2,1+n%3),count=0;
 while(target<=limit&&count++<6500&&r.status==="play"){
  const p=r.p,t=l.route[target],dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);
  if(p.fall){r.step(1/60,{});continue}
  if(d<.5){target++;continue}
  const danger=l.hazards.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<2.8);
  if(r.power&&p.golden<=0&&danger)r.boost();
  let sp=Math.min(4,d*2),wx=d?dx/d*sp:0,wz=d?dz/d*sp:0;r.step(1/60,{x:clamp((wx-p.vx)*.55,-1,1),z:clamp((wz-p.vz)*.55,-1,1),brake:d<1&&Math.hypot(p.vx,p.vz)>2});
 }
 for(let k=0;k<30&&r.status==="play";k++)r.step(1/60,{brake:true});
 qa.freeze(false);return {status:r.status,x:r.p.x,z:r.p.z,stage:r.index,seals:r.sealsGot,hearts:r.p.hearts};
 },{n,i});
 if(result.status!=="play"||result.hearts<1)throw Error("capture failed "+JSON.stringify(result));
 await wait(page,()=>!document.getElementById("toast").classList.contains("on"));
 // Let the actual camera reach the new position before capture.
 await wait(page,()=>Math.abs(window.__QA.view.pos.x-window.__QA.run.p.x)<.55&&Math.abs(window.__QA.view.pos.z-(window.__QA.run.p.z-2.4))<.55);
 await page.evaluate(()=>window.__QA.freeze(true));await page.screenshot({timeout:90000,path:"store/gameplay-"+String(n+1).padStart(2,"0")+".jpg",type:"jpeg",quality:91});
}
if(errors.length)throw Error(errors.join("\n"));console.log("7 real game captures verified");
}finally{await b.close()}
