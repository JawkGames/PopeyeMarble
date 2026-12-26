import { random } from "./util.js";
// Six harbor themes in Popeye Road's bright palette. Themes repeat every 30 stages; difficulty never stops rising.
// sky, sea, deck A, deck B (alternating planks), trim, support, foliage, accent
export const WORLDS=[
 {en:"Golden Harbor",tr:"Altın Liman",sky:0x9fe6ff,sea:0x16b9d2,deck:0xffc76e,deck2:0xf59f4c,trim:0xfff6dc,post:0x3a5f9a,leaf:0x4fc25a,accent:0xef4235,kind:"wood"},
 {en:"Copper Works",tr:"Bakır Atölyesi",sky:0xffd9a8,sea:0x14c4b3,deck:0xf08a4b,deck2:0xd8683a,trim:0xffe7a8,post:0x5a4a78,leaf:0x2fa765,accent:0x1b9c9d,kind:"forge"},
 {en:"Ice Passage",tr:"Buz Geçidi",sky:0xd4f2ff,sea:0x3aa6e0,deck:0xc7ecff,deck2:0x9fd8f6,trim:0xffffff,post:0x4a6fb0,leaf:0x7fe0d2,accent:0x5889ee,kind:"ice"},
 {en:"Island Rapids",tr:"Ada Akıntıları",sky:0xb6f0d6,sea:0x10c7b0,deck:0xffd36b,deck2:0xe9a948,trim:0xfff2c7,post:0x356b5c,leaf:0x3cbf4e,accent:0xff7854,kind:"jungle"},
 {en:"Storm Rail",tr:"Fırtına Rayı",sky:0xa9c4ff,sea:0x2f7fd0,deck:0xb9c7e8,deck2:0x93a6d6,trim:0xffe16a,post:0x34406e,leaf:0x41a98c,accent:0xffb517,kind:"storm"},
 {en:"Lighthouse Run",tr:"Deniz Feneri",sky:0xffbfa6,sea:0x4999bd,deck:0xffb07a,deck2:0xf08d68,trim:0xfff0d0,post:0x67465a,leaf:0xbc472b,accent:0x9f3848,kind:"night"}];
export const TOTAL=Infinity, BALL_R=.65, HAZ_R=.44;
/** Difficulty 0 → 1, rising slowly forever (half way near stage 45). */
export const tier=i=>1-Math.exp(-i/65);
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
export function level(i){
 if(!Number.isInteger(i)||i<0)throw RangeError("stage");
 const r=random(i*7919+1301),d=tier(i),world=Math.floor(i/5)%WORLDS.length,stage=i%5,theme=WORLDS[world];
 const width=Math.max(3.05,4.6-1.75*d-stage*.05);
 // Route: forward legs (-z) alternate with side legs (x). Forward legs keep every side leg on its own row, so nothing overlaps.
 const legs=Math.min(11,3+Math.floor(i/5)+(stage===4?1:0)),route=[{x:0,z:0}];let x=0,z=0,side=r.sign();
 for(let j=0;j<legs;j++){
  z-=r.range(6,8.5+2*d);route.push({x,z});
  if(j===legs-1)break;
  const lat=r.range(width+1.2,width+3.5+3*d);if(Math.abs(x+side*lat)>11)side=-side;x+=side*lat;route.push({x,z});
  if(r()<.55)side=-side;
 }
 const segments=[];for(let j=0;j<route.length-1;j++){const a=route[j],b=route[j+1],len=dist(a,b);segments.push({a,b,len,width,axis:Math.abs(a.x-b.x)>.1?"x":"z",id:j,ice:theme.kind==="ice",wind:theme.kind==="storm"});}
 const last=route.length-2,seals=[1,Math.floor((route.length-1)/2),last].filter((x,j,a)=>a.indexOf(x)===j&&x>0).map((j,k)=>({id:k,x:route[j].x,z:route[j].z,got:false}));
 const coins=[];segments.forEach((s)=>{const n=s.len>7?3:2;for(let q=1;q<=n;q++){const t=q/(n+1);coins.push({id:coins.length,x:s.a.x+(s.b.x-s.a.x)*t,z:s.a.z+(s.b.z-s.a.z)*t,got:false})}});
 const checkpoints=route.filter((p,j)=>j>0&&j<route.length-1&&j%2===0);
 // Moving bumpers: more of them, faster and closer to the edges as the stages go on.
 const hazards=[],chance=.38+.52*d;
 segments.forEach((s,j)=>{if(j===0)return;const many=s.len>6.5&&d>.35&&r()<d?2:1;for(let k=0;k<many;k++){if(k===0&&r()>chance)continue;const t=many===2?(k?.7:.3):.5;
  hazards.push({id:hazards.length,x:s.a.x+(s.b.x-s.a.x)*t,z:s.a.z+(s.b.z-s.a.z)*t,axis:s.axis==="x"?"z":"x",amp:width*.5-HAZ_R-.12,period:Math.max(1.55,r.range(3.4,4.2)-2.1*d),phase:r()*4,r:HAZ_R+.05*d,kind:theme.kind})}});
 const boss=stage===4;if(boss){const s=segments.at(-1);hazards.push({id:90,x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2,axis:s.axis==="x"?"z":"x",amp:width*.5-.82,period:Math.max(1.9,3.2-1.2*d),phase:1.1,r:.72,kind:"guardian"});}
 const total=segments.reduce((a,s)=>a+s.len,0);
 return {i,world,stage,theme,route,segments,seals,coins,checkpoints,hazards,boss,width,start:route[0],exit:route.at(-1),time:Math.round(25+total*(.95-.35*d))};
}
export function support(l,x,z,margin=.08){for(const s of l.segments){const minX=Math.min(s.a.x,s.b.x),maxX=Math.max(s.a.x,s.b.x),minZ=Math.min(s.a.z,s.b.z),maxZ=Math.max(s.a.z,s.b.z),h=s.width/2-margin;if(x>=minX-h&&x<=maxX+h&&z>=minZ-h&&z<=maxZ+h)return s}return null;}
export function hazardPos(h,t){let v=Math.sin((t+h.phase)*Math.PI*2/h.period)*h.amp;return {x:h.x+(h.axis==="x"?v:0),z:h.z+(h.axis==="z"?v:0)}}
