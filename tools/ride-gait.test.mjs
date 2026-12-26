import test from "node:test";
import assert from "node:assert/strict";
import { advanceRide, rideFoot } from "../src/view/ride-gait.js";
const TAU = Math.PI * 2;
test("ride cadence follows simulated distance, not stationary time", () => {
  const a = {phase:0,weight:0}, b = {phase:0,weight:0};
  for (let i=0;i<60;i++) { advanceRide(a,0.02,1/60,true); advanceRide(b,0.04,1/60,true); }
  assert(Math.abs(a.phase - (1.2*TAU/1.75)%TAU)<1e-8);
  assert(Math.abs(b.phase - (2.4*TAU/1.75)%TAU)<1e-8);
  const phase = a.phase;
  for (let i=0;i<60;i++) advanceRide(a,0,1/60,true);
  assert.equal(a.phase,phase); assert.equal(a.weight,0);
  advanceRide(a,2,0.1,false); assert.equal(a.phase,phase);
});
test("feet alternate stance and lift, with continuous finite joint angles", () => {
  let leftLift=false,rightLift=false;
  for (let i=0;i<200;i++) {
    const p=i/200*TAU, l=rideFoot(p,1,.65,.92,-.06,"L"),r=rideFoot(p,1,.65,.92,-.06,"R");
    assert(l.stance||r.stance);
    for (const f of [l,r]) {
      assert([f.hip,f.knee,f.foot].every(Number.isFinite));
      assert(f.knee>=0 && f.knee<2.2);
      if(f.stance)assert.equal(f.raise,0);
    }
    leftLift||=l.raise>.1;rightLift||=r.raise>.1;
  }
  assert(leftLift&&rightLift);
  for (const side of ["L","R"]) {
    const a=rideFoot(0,0,.65,.92,-.018,side),b=rideFoot(3,0,.65,.92,-.018,side);
    for(const k of ["hip","knee","foot"])assert.equal(a[k],b[k]);
  }
});
