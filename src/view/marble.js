import {T} from "./core.js";import {advanceRide} from "./ride-gait.js";import {Hero} from "./hero.js";import {BALL_R,hazardPos} from "../sim/levels.js";import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
const G={box:new T.BoxGeometry(1,1,1),bevel:new RoundedBoxGeometry(1,1,1,3,.045),ball:new T.SphereGeometry(1,28,20),cyl:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,12),ring:new T.TorusGeometry(1,.09,8,24)};
const M=(c,r=.65,m=.15)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
function part(g,m,p,x,y,z,sx=1,sy=1,sz=1){const a=new T.Mesh(G[g]||g,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}
function surf(color,kind){const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d"),r=rnd(color+723);g.fillStyle="#"+color.toString(16).padStart(6,"0");g.fillRect(0,0,256,256);for(let i=0;i<750;i++){g.strokeStyle=(i%2?"rgba(240,239,219,":"rgba(28,28,44,")+(r()*.14)+")";g.lineWidth=r()*1.8+.5;let x=r()*256,y=r()*256;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+12,y-1,x+30,y+2,x+35+r()*30,y);g.stroke()}if(kind!=="sea"){g.strokeStyle="rgba(12,26,36,.28)";g.lineWidth=3;for(let y=0;y<256;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
export class MarbleView{
 constructor(canvas,skin){this.canvas=canvas;this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.14;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-5,5,8,-8,.1,130);this.sun=new T.DirectionalLight(0xffdfb5,3);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);Object.assign(this.sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:45});this.sun.shadow.bias=-.0005;this.scene.add(this.sun,this.sun.target,new T.HemisphereLight(0xe9f3ff,0x38536a,2.1));let fill=new T.DirectionalLight(0x8fd8ff,1.1);fill.position.set(-10,7,-9);this.scene.add(fill);this.world=new T.Group();this.scene.add(this.world);this.owned=[];this.hero=new Hero(skin);this.hero.root.scale.setScalar(.92);this.scene.add(this.hero.root);this.ball=new T.Group();this.scene.add(this.ball);this.shell=M(0x2c9ca4,.20,.48);this.rim=M(0xe6b45c,.31,.56);part("ball",this.shell,this.ball,0,0,0,BALL_R,BALL_R,BALL_R);for(const r of [0,Math.PI/2]){const a=part("ring",this.rim,this.ball,0,0,0,BALL_R*.96,BALL_R*.96,BALL_R*.96);a.rotation.x=r}const rivet=M(0xf9d995,.36,.55);for(let i=0;i<10;i++){const a=i*Math.PI*2/10;part("ball",rivet,this.ball,Math.cos(a)*.648,0,Math.sin(a)*.648,.052,.052,.052);}
 const glow=M(0x4ee6d0,.22,.36);glow.emissive.set(0x1b837e);glow.emissiveIntensity=.22;for(const y of [-.27,.27]){const o=part("ring",glow,this.ball,0,y,0,.57,.57,.57);o.rotation.x=Math.PI/2;}
this.pos=new T.Vector3();this.quality=2;this.clock=0;this.frames=0;this.fpsTime=0;this.resize();addEventListener("resize",()=>this.resize())}
 own(x){this.owned.push(x);return x}
 resize(){let w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.25,1.65][this.quality]));this.renderer.setSize(w,h,false);let a=w/h,half=Math.max(6.1,5.4/a);this.camera.left=-half*a;this.camera.right=half*a;this.camera.top=half;this.camera.bottom=-half;this.camera.updateProjectionMatrix()}
 clear(){this.scene.remove(this.world);for(const m of this.owned)m.dispose?.();this.owned=[];this.world=new T.Group();this.scene.add(this.world)}
 build(run){this.run=run;this.clear();const l=run.level,th=l.theme,g=this.world;this.scene.background=new T.Color(th.sky);this.scene.fog=new T.Fog(th.sky,30,85);const base=this.own(new T.MeshStandardMaterial({map:this.own(surf(th.deck,th.kind)),roughness:th.kind==="ice"?.4:.68,metalness:th.kind==="forge"?.35:.05})),metal=this.own(M(0x344b5d,.57,.42)),trim=this.own(M(th.trim,.43,.5)),white=this.own(M(0xffeed5)),red=this.own(M(0xdd6244)),green=this.own(M(0x47b581,.35,.24));
 this.waterTex=this.own(surf(th.sea,"sea"));this.waterTex.repeat.set(12,18);const sea=this.own(new T.MeshStandardMaterial({map:this.waterTex,roughness:.3,metalness:.14}));let water=part("box",sea,g,0,-4.0,-18,120,.3,120);water.castShadow=false;
 const deck=(x,z,w,d,corner=false)=>{part("bevel",metal,g,x,-.34,z,w,.60,d);part("bevel",base,g,x,-.055,z,w*.99,.15,d*.99);
  if(w>=d){for(let q=-w/2+.3;q<w/2;q+=.56)part("box",trim,g,x+q,.02,z,.035,.035,d*.96);}
  else{for(let q=-d/2+.3;q<d/2;q+=.56)part("box",trim,g,x,.02,z+q,w*.96,.035,.035);}
  if(corner){for(const a of [-1,1])for(const b of [-1,1]){part("cyl",metal,g,x+a*(w/2-.20),-.03,z+b*(d/2-.20),.10,.13,.1);part("cyl",trim,g,x+a*(w/2-.2),-1.9,z+b*(d/2-.2),.13,3.6,.13)}}
 };
 const w=l.width;for(const p of l.route)deck(p.x,p.z,w,w,true);
 for(const s of l.segments){let x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2,len=s.len-w;if(len>.05)deck(x,z,s.axis==="x"?len:w,s.axis==="z"?len:w); // deck junctions are integrated, no floating supports
  for(const side of [-1,1]){const px=x+(s.axis==="z"?side*w*.49:0),pz=z+(s.axis==="x"?side*w*.49:0);part("box",trim,g,px,.045,pz,s.axis==="x"?Math.max(.05,len):.09,.09,s.axis==="z"?Math.max(.05,len):.09);}
 }
 // End gate is wide enough for both sailor and cargo ball.
 const e=l.exit;this.gate=new T.Group();this.gate.position.set(e.x,0,e.z);g.add(this.gate);
 for(const x of [-1.55,1.55])part("box",metal,this.gate,x,1.65,0,.35,3.3,.35);part("box",trim,this.gate,0,3.3,0,3.45,.32,.42);this.light=part("ball",red,this.gate,0,3.62,0,.25,.25,.25);this.red=red;this.green=green;
 this.sealObjects=run.seals.map(s=>{let a=new T.Group();a.position.set(s.x,.70,s.z);g.add(a);part("cyl",trim,a,0,0,0,.45,.14,.45).rotation.x=Math.PI/2;part("ring",white,a,0,0,.085,.30,.30,.30);part("ball",green,a,0,0,.12,.18,.18,.09);return a});
 this.coinObjects=run.pickups.map(s=>{let a=part("cyl",trim,g,s.x,.65,s.z,.22,.08,.22);a.rotation.x=Math.PI/2;return a});
 for(const c of l.checkpoints){let a=part("ring",green,g,c.x,.08,c.z,1.0,1.0,1.0);a.rotation.x=Math.PI/2;part("cyl",trim,g,c.x+1.6,.5,c.z,.08,1,.08);part("bevel",green,g,c.x+1.9,1,c.z,.68,.39,.08)}
 this.hazards=l.hazards.map(h=>{const a=new T.Group();g.add(a);part("ball",h.kind==="guardian"?red:metal,a,0,h.r,0,h.r,h.r,h.r);for(const q of [-1,1]){let o=part("ring",trim,a,0,h.r,0,h.r*.90,h.r*.90,h.r*.9);o.rotation.y=q*Math.PI/3;}if(h.kind==="guardian"){part("cyl",trim,a,0,h.r*2+.13,0,.4,.23,.4);for(const q of [-1,1]){part("ball",white,a,q*.32,h.r*1.2,h.r*.8,.16,.15,.09);part("ball",red,a,q*.32,h.r*1.2,h.r*.89,.07,.07,.04)}}return a});
 const r=rnd(l.world+800);for(let j=0;j<l.route.length-1;j++){let s=l.route[j],x=s.x+(j%2?-1:1)*(6+r()*2),z=s.z-1;part("bevel",base,g,x,-2.4,z,3.8,.9,3.1);for(const a of [-1,1])for(const b of [-1,1])part("cyl",metal,g,x+a*1.5,-3.2,z+b*1.15,.2,2,.2);for(let q=0;q<3;q++)part("bevel",base,g,x+(r()-.5)*2,-1.7+q*.45,z+(r()-.5)*2,.7,.65,.7);
  if(th.kind==="ice"){for(let j=0;j<3;j++)part("cone",white,g,x+(r()-.5)*2,-1+qj(j),z+(r()-.5)*2,.7,2+j*.4,.8)}
  else if(th.kind==="jungle"){for(let j=0;j<2;j++){const xx=x+j*1.2;part("cyl",metal,g,xx,-.7,z,.14,3,.14);for(let k=0;k<5;k++){let a=part("cone",green,g,xx+Math.sin(k)*.5,.9,z+Math.cos(k)*.5,.28,1.4,.3);a.rotation.z=Math.sin(k)*1.2;a.rotation.x=Math.cos(k)*1.2}}}
  else if(th.kind==="forge"){for(let j=0;j<2;j++){part("cyl",metal,g,x+j,-.3,z,.4,3.7,.4);part("cyl",trim,g,x+j,1.55,z,.5,.18,.5)}}
  else{part("box",metal,g,x,-.6,z,.3,4,.3);part("box",trim,g,x+.7,1.4,z,2,.2,.2);part("cyl",metal,g,x+1.7,.4,z,.035,2,.035)}
 }
 this.ride={phase:0,weight:0};this.lastDistance=run.distance;this.pos.set(run.p.x,0,run.p.z-2);this.sync(0,run);this.render(0,run)
 }
 equip(id){this.hero.wear(id)}
 sync(dt,run){const p=run.p,l=run.level;this.clock+=dt;
  const traveled=Math.max(0,run.distance-this.lastDistance);this.lastDistance=run.distance;
  this.ball.position.set(p.x,p.y,p.z);const sp=Math.hypot(p.vx,p.vz);if(traveled>0&&sp>.02){let axis=new T.Vector3(p.vz,0,-p.vx).normalize();this.ball.rotateOnWorldAxis(axis,traveled/BALL_R)}this.shell.emissive.set(p.golden>0?0x39b582:0x000000);this.shell.emissiveIntensity=p.golden>0?.6:0;
  const riding=run.status==="play"&&!p.fall&&!p.hurt;
  advanceRide(this.ride,traveled,dt,riding);
  this.hero.root.position.set(p.x,p.y+BALL_R-.03,p.z);this.hero.root.rotation.y=p.yaw-.72;
  this.hero.update(Math.max(.001,dt),{...p,dir:1,yaw:.72,vs:sp,punch:0,combo:0,ridePhase:this.ride.phase,rideWeight:this.ride.weight,ballRadius:BALL_R,riderScale:this.hero.root.scale.x},run.status==="won"?"win":p.fall?"fall":p.hurt?"hurt":"ride");this.hero.root.visible=true;
  for(let i=0;i<run.seals.length;i++){const v=this.sealObjects[i];v.visible=!run.seals[i].got;v.rotation.y+=dt*2;v.position.y=.72+.12*Math.sin(this.clock*4+i)}
  for(let i=0;i<run.pickups.length;i++){const o=this.coinObjects[i];o.visible=!run.pickups[i].got;o.rotation.z+=dt*2.5;o.position.y=.58+.08*Math.sin(this.clock*5+i)}
  l.hazards.forEach((h,i)=>{const q=hazardPos(h,run.time),v=this.hazards[i];v.position.set(q.x,0,q.z);v.rotation.z+=dt*1.8;});this.light.material=run.sealsGot===run.seals.length?this.green:this.red;this.waterTex.offset.y=this.clock*.007;
  const target=new T.Vector3(p.x,0,p.z-2.4);this.pos.lerp(target,dt?Math.min(1,dt*3.2):1);this.camera.position.copy(this.pos).add(new T.Vector3(0,12.6,15.8));this.camera.lookAt(this.pos);this.sun.target.position.copy(this.pos);this.sun.position.copy(this.pos).add(new T.Vector3(-8,16,9));this.sun.target.updateMatrixWorld();
 }
 render(dt,run){this.sync(dt,run);this.renderer.render(this.scene,this.camera);this.fpsTime+=dt;this.frames++;if(this.fpsTime>2.5){if(this.frames/this.fpsTime<25&&this.quality>0){this.quality--;if(!this.quality)this.renderer.shadowMap.enabled=false;this.resize()}this.fpsTime=0;this.frames=0}}
}
function qj(j){return j*.2}
