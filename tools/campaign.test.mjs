import test from "node:test";import assert from "node:assert/strict";import {Run} from "../src/sim/game.js";import {level,support,hazardPos} from "../src/sim/levels.js";const STAGES=[...Array(60).keys(),89,120,199,300,499];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
for(const i of STAGES)test("course "+(i+1)+" fully rollable and passes natural physics",()=>{
 const l=level(i);for(const s of l.segments)for(let q=0;q<=1;q+=.125)assert(support(l,s.a.x+(s.b.x-s.a.x)*q,s.a.z+(s.b.z-s.a.z)*q));
 const r=new Run(i);let target=1,steps=0;
 while(r.status!=="won"&&steps++<18000){
  if(r.status==="lost"){if(!r.continueRun())break;target=Math.max(1,l.route.findIndex(c=>Math.hypot(c.x-r.checkpoint.x,c.z-r.checkpoint.z)<.1)+1)}
  if(r.p.fall){r.step(1/60,{});continue}
  const p=r.p,t=l.route[target],dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);
  if(d<.5&&target<l.route.length-1){target++;continue}
  const hz=l.hazards.map(h=>hazardPos(h,r.time));if(r.power&&p.golden<=0&&hz.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<2.2))r.boost();
  const speed=Math.min(4.0,d*2),wantX=d?dx/d*speed:0,wantZ=d?dz/d*speed:0;
  r.step(1/60,{x:clamp((wantX-p.vx)*.55,-1,1),z:clamp((wantZ-p.vz)*.55,-1,1),brake:d<1&&Math.hypot(p.vx,p.vz)>2.0});
 }
 assert.equal(r.status,"won",JSON.stringify({i,remaining:r.remaining,target,life:r.p.hearts,p:r.p,seals:r.sealsGot,continues:r.continues}));assert.equal(r.sealsGot,r.seals.length);assert(r.continues<=2)
});
test("falling loses a life and preserves checkpoint",()=>{const r=new Run(0);for(let i=0;i<180&&r.p.hearts===3;i++)r.step(1/60,{x:1});assert.equal(r.p.hearts,2);assert(!r.p.fall);assert(Math.hypot(r.p.x,r.p.z)<.01)});
test("timeout and reward restore lives, preserving seals",()=>{const r=new Run(0);r.seals[0].got=true;r.remaining=.01;r.step(.02,{});assert.equal(r.status,"lost");assert(r.continueRun());assert.equal(r.sealsGot,1);assert.equal(r.p.hearts,3);assert.equal(r.status,"play")});
