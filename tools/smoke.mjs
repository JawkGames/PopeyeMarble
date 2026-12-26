import assert from "node:assert/strict";import {openBrowser,wait} from "./browser.mjs";
const b=await openBrowser(),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");await page.getByRole("button",{name:"Play",exact:true}).click();await page.getByRole("button",{name:"Play",exact:true}).click();await wait(page,()=>window.__QA.state==="playing");assert.equal(await page.evaluate(()=>window.__QA.run.p.hearts),3);
const beforePose=await page.evaluate(()=>({phase:window.__QA.view.ride.phase,left:window.__QA.view.hero.bones.legL.quaternion.toArray()}));
await page.keyboard.down("ArrowUp");await wait(page,()=>window.__QA.run.p.z<-1.0);
const movingPose=await page.evaluate(()=>({phase:window.__QA.view.ride.phase,left:window.__QA.view.hero.bones.legL.quaternion.toArray(),weight:window.__QA.view.ride.weight}));
assert(movingPose.weight>.2);assert.notEqual(movingPose.phase,beforePose.phase);assert.notDeepEqual(movingPose.left,beforePose.left);
await page.keyboard.up("ArrowUp");await page.keyboard.down("Space");await wait(page,()=>Math.abs(window.__QA.run.p.vz)<.5);await wait(page,()=>window.__QA.view.ride.weight<.02);
const stopped=await page.evaluate(()=>window.__QA.view.ride.phase);
await page.waitForTimeout(350);
assert.equal(await page.evaluate(()=>window.__QA.view.ride.phase),stopped);
await page.keyboard.up("Space");const joy=await page.locator("#joystick").boundingBox(),client=await page.context().newCDPSession(page);
const before=await page.evaluate(()=>window.__QA.run.p.z);
await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:joy.x+joy.width/2,y:joy.y+joy.height*.12}]});
await wait(page,b=>window.__QA.run.p.z<b-.4,before);
await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
await page.keyboard.press("KeyE");await wait(page,()=>window.__QA.run.p.golden>0);
await page.keyboard.press("Escape");await wait(page,()=>window.__QA.state==="pause");await page.getByRole("button",{name:"Resume",exact:true}).click();await wait(page,()=>window.__QA.state==="playing");
for(const i of [0,5,10,15,20,25,29]){await page.evaluate(i=>window.__QA.start(i),i);await wait(page,i=>window.__QA.run.index===i&&window.__QA.run.time>.12,i);assert(await page.evaluate(()=>window.__QA.view.renderer.info.render.calls>0))}
await page.evaluate(()=>window.__QA.forceLost());await wait(page,()=>window.__QA.state==="lost");await page.getByRole("button",{name:/Watch ad.*Continue/}).click();await wait(page,()=>window.__QA.state==="playing");assert.equal(await page.evaluate(()=>window.__QA.run.continues),1);assert.equal(await page.evaluate(()=>window.__QA.run.p.hearts),3);
await page.keyboard.press("Escape");await wait(page,()=>window.__QA.state==="pause");await page.locator('[data-act="home"]').first().click();await wait(page,()=>window.__QA.state==="home");
for(const [act,st] of [["shop","shop"],["skills","skills"],["chest","chest"],["levels","levels"],["language","language"]]){await page.locator('[data-act="'+act+'"]').first().click();await wait(page,s=>window.__QA.state===s,st);
 if(act==="shop"){await page.locator('[data-act="tab:2"]').click();await page.locator('[data-act="pick:1"]').click();assert.equal(await page.evaluate(()=>window.__QA.view.shell.color.getHexString()),"e84339");await page.locator('[data-act="shopClose"]').click()}
 else if(act==="chest"){await page.locator('[data-act="spinFree"]').click();await page.locator(".prize").waitFor();await page.locator(".close").click()}
 else await page.locator(".close").click();
 await wait(page,()=>window.__QA.state==="home")}
if(errors.length)throw Error(errors.join("\n"));console.log("Browser smoke: rolling rider gait, stationary feet, mobile touch joystick, brake, power, pause, seven scenes, reward continuation passed.")
}finally{await b.close()}
