import {T} from "./core.js";import {advanceRide} from "./ride-gait.js";import {Hero} from "./hero.js";import {BALL_R,hazardPos} from "../sim/levels.js";import {SHELLS,TRAILS} from "../config.js";import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
// Popeye Road look: bright painted planks, turquoise sea, striped buoys, beach-ball bumpers, flags and palms.
const G={box:new T.BoxGeometry(1,1,1),bevel:new RoundedBoxGeometry(1,1,1,3,.06),ball:new T.SphereGeometry(1,28,20),cyl:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,12),ring:new T.TorusGeometry(1,.09,8,24),flag:new T.ConeGeometry(1,1,3)};
const M=(c,r=.62,m=.08)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
const hex=c=>"#"+c.toString(16).padStart(6,"0"),PAINT=[0xef4235,0xffb517,0x23bbc9,0x5889ee,0x7ec635,0xff7854];
function part(g,m,p,x,y,z,sx=1,sy=1,sz=1){const a=new T.Mesh(G[g]||g,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}
function canvas(n=256){const c=document.createElement("canvas");c.width=c.height=n;return [c,c.getContext("2d")]}
function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
// Painted deck planks in two alternating colours with a soft grain.
function planks(a,b,kind){const [c,g]=canvas(),r=rnd(a+17);for(let i=0;i<8;i++){g.fillStyle=hex(i%2?b:a);g.fillRect(0,i*32,256,32)}
 for(let i=0;i<260;i++){g.strokeStyle=(i%2?"rgba(255,255,255,":"rgba(90,40,20,")+(r()*.10)+")";g.lineWidth=r()*1.4+.4;const x=r()*256,y=r()*256;g.beginPath();g.moveTo(x,y);g.lineTo(x+20+r()*40,y+(r()-.5)*2);g.stroke()}
 g.fillStyle=kind==="ice"?"rgba(60,110,170,.25)":"rgba(70,35,20,.32)";for(let i=1;i<8;i++)g.fillRect(0,i*32-1,256,2);
 if(kind!=="ice"){g.fillStyle="rgba(60,30,20,.4)";for(let i=0;i<8;i++){const x=(i*97)%256;g.fillRect(x,i*32+2,2,28)}}return tex(c)}
function seaTex(color){const [c,g]=canvas(),r=rnd(color);g.fillStyle=hex(color);g.fillRect(0,0,256,256);for(let i=0;i<70;i++){g.strokeStyle="rgba(255,255,255,"+(.18+r()*.3)+")";g.lineWidth=2+r()*2;const x=r()*256,y=r()*256,w=14+r()*26;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w/2,y-5,x+w,y);g.stroke()}return tex(c)}
function skyTex(top){const c=document.createElement("canvas");c.width=4;c.height=256;const g=c.getContext("2d"),k=g.createLinearGradient(0,0,0,256),t=new T.Color(top);k.addColorStop(0,"#"+t.clone().offsetHSL(0,0,-.08).getHexString());k.addColorStop(1,"#"+t.clone().lerp(new T.Color(0xffffff),.55).getHexString());g.fillStyle=k;g.fillRect(0,0,4,256);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;return x}
// Beach-ball bumpers: bright stripes make their rolling easy to read.
function stripes(list){const [c,g]=canvas(128);const w=128/list.length;list.forEach((col,i)=>{g.fillStyle=hex(col);g.fillRect(i*w,0,w+1,128)});g.fillStyle="#ffffff";g.fillRect(0,0,128,10);g.fillRect(0,118,128,10);const t=tex(c);t.wrapT=T.ClampToEdgeWrapping;return t}
export class MarbleView{
 constructor(canvas,look){this.canvas=canvas;this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.05;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-5,5,8,-8,.1,130);
  this.sun=new T.DirectionalLight(0xfff1d6,3.1);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);Object.assign(this.sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:45});this.sun.shadow.bias=-.0005;this.hemi=new T.HemisphereLight(0xf2fbff,0x5a86a8,2.3);this.scene.add(this.sun,this.sun.target,this.hemi);let fill=new T.DirectionalLight(0xbfeaff,1.0);fill.position.set(-10,7,-9);this.scene.add(fill);
  this.world=new T.Group();this.scene.add(this.world);this.owned=[];this.hero=new Hero(look);this.hero.root.scale.setScalar(.92);this.scene.add(this.hero.root);
  this.ball=new T.Group();this.scene.add(this.ball);this.shell=M(0x2c9ca4,.22,.35);this.rim=M(0xe6b45c,.3,.5);part("ball",this.shell,this.ball,0,0,0,BALL_R,BALL_R,BALL_R);for(const r of [0,Math.PI/2]){const a=part("ring",this.rim,this.ball,0,0,0,BALL_R*.96,BALL_R*.96,BALL_R*.96);a.rotation.x=r}const rivet=M(0xfff0b8,.36,.4);for(let i=0;i<10;i++){const a=i*Math.PI*2/10;part("ball",rivet,this.ball,Math.cos(a)*.648,0,Math.sin(a)*.648,.052,.052,.052);}
  this.glow=M(0x4ee6d0,.22,.3);this.glow.emissive.set(0x1b837e);this.glow.emissiveIntensity=.3;for(const y of [-.27,.27]){const o=part("ring",this.glow,this.ball,0,y,0,.57,.57,.57);o.rotation.x=Math.PI/2;}
  // Trail puffs behind the sphere (wardrobe "trail" tab).
  this.trail=[];this.trailColors=[];this.trailClock=0;this.trailGroup=new T.Group();this.scene.add(this.trailGroup);for(let i=0;i<26;i++){const m=new T.Mesh(G.ball,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}));m.visible=false;m.userData.life=0;this.trailGroup.add(m);this.trail.push(m)}
  this.pos=new T.Vector3();this.quality=2;this.clock=0;this.frames=0;this.fpsTime=0;this.zoom=1;this.mode="play";this.look(look);this.resize();addEventListener("resize",()=>this.resize())}
 own(x){this.owned.push(x);return x}
 resize(){let w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.25,1.65][this.quality]));this.renderer.setSize(w,h,false);let a=w/h,half=Math.max(6.1,5.4/a)*this.zoom;this.camera.left=-half*a;this.camera.right=half*a;this.camera.top=half;this.camera.bottom=-half;this.camera.updateProjectionMatrix()}
 /** "play": follow camera; "show": close-up of Popeye for the wardrobe. */
 setMode(m,lift=0){this.lift=lift;if(this.mode===m)return;this.mode=m;this.zoom=m==="show"?.36:1;this.resize();this.pos.copy(this.ball.position)}
 clear(){this.scene.remove(this.world);for(const m of this.owned)m.dispose?.();this.owned=[];this.world=new T.Group();this.scene.add(this.world)}
 build(run){this.run=run;this.clear();const l=run.level,th=l.theme,g=this.world,R=rnd(l.i*31+800);this.scene.background=this.own(skyTex(th.sky));this.scene.fog=new T.Fog(th.sky,34,90);
  const kind=th.kind,deckMat=this.own(new T.MeshStandardMaterial({map:this.own(planks(th.deck,th.deck2,kind)),roughness:kind==="ice"?.25:.6,metalness:kind==="ice"?.1:0})),post=this.own(M(th.post,.55,.2)),trim=this.own(M(th.trim,.45,.1)),white=this.own(M(0xffffff,.5)),red=this.own(M(0xef4235,.5)),green=this.own(M(0x5ccf2c,.45)),accent=this.own(M(th.accent,.5)),leaf=this.own(M(th.leaf,.6)),gold=this.own(M(0xffce36,.35,.3)),dark=this.own(M(0x20304a,.6)),paint=PAINT.map(c=>this.own(M(c,.6))),sand=this.own(M(kind==="ice"?0xf3fbff:0xffe4a0,.8)),trunk=this.own(M(0x9a6a3a,.8)),barrel=this.own(M(0x2f7fd0,.5)),lampMat=this.own(Object.assign(M(0xfff1a6,.3),{emissive:new T.Color(0xffd24a),emissiveIntensity:.9}));
  this.waterTex=this.own(seaTex(th.sea));this.waterTex.repeat.set(10,14);const sea=this.own(new T.MeshStandardMaterial({map:this.waterTex,roughness:.25,metalness:.05}));let water=part("box",sea,g,0,-3.2,-30,170,.3,170);water.castShadow=false;
  const deck=(x,z,w,d,corner=false)=>{const s=part("bevel",post,g,x,-.36,z,w,.56,d);s.castShadow=false;const top=part("bevel",deckMat,g,x,-.06,z,w*.985,.16,d*.985);top.material=deckMat;
   if(corner){for(const a of [-1,1])for(const b of [-1,1]){part("cyl",trim,g,x+a*(w/2-.2),-1.9,z+b*(d/2-.2),.14,3.4,.14)}}};
  const w=l.width;for(const p of l.route)deck(p.x,p.z,w,w,true);
  // Plank texture always runs across the travel direction.
  for(const s of l.segments){let x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2,len=s.len-w;if(len>.05)deck(x,z,s.axis==="x"?len:w,s.axis==="z"?len:w);
   for(const side of [-1,1]){const px=x+(s.axis==="z"?side*w*.49:0),pz=z+(s.axis==="x"?side*w*.49:0);part("box",trim,g,px,.05,pz,s.axis==="x"?Math.max(.05,len):.1,.1,s.axis==="z"?Math.max(.05,len):.1);
    // Little bunting flags along the rails.
    const n=Math.floor(Math.max(0,len)/1.4);for(let q=0;q<n;q++){const t=(q+.5)/n-.5,fx=px+(s.axis==="x"?t*len:0),fz=pz+(s.axis==="z"?t*len:0),f=part("flag",paint[(q+s.id)%paint.length],g,fx,.24,fz,.1,.22,.03);f.rotation.z=Math.PI;f.castShadow=false}}
  }
  // Gate: striped lighthouse arch. The lamp turns green when every seal is collected.
  const e=l.exit;this.gate=new T.Group();this.gate.position.set(e.x,0,e.z);g.add(this.gate);
  for(const x of [-1.5,1.5])for(let k=0;k<4;k++)part("cyl",k%2?white:accent,this.gate,x,.42+k*.8,0,.24,.8,.24);part("bevel",gold,this.gate,0,3.35,0,3.5,.34,.46);this.light=part("ball",red,this.gate,0,3.75,0,.3,.3,.3);this.red=red;this.green=green;
  this.sealObjects=run.seals.map(s=>{let a=new T.Group();a.position.set(s.x,.78,s.z);g.add(a);part("cyl",gold,a,0,0,0,.46,.14,.46).rotation.x=Math.PI/2;part("ring",white,a,0,0,.085,.31,.31,.31);part("ball",red,a,0,0,.12,.18,.18,.09);return a});
  this.coinGeo=this.own(new T.CylinderGeometry(.2,.2,.07,18));this.coinObjects=run.pickups.map(s=>{let a=new T.Mesh(this.coinGeo,gold);a.position.set(s.x,.6,s.z);a.rotation.x=Math.PI/2;a.castShadow=true;g.add(a);return a});
  for(const c of l.checkpoints){let a=part("ring",green,g,c.x,.06,c.z,1.0,1.0,1.0);a.rotation.x=Math.PI/2;part("cyl",white,g,c.x+1.5,.6,c.z,.06,1.2,.06);const f=part("bevel",green,g,c.x+1.82,1.05,c.z,.62,.38,.06);f.castShadow=false}
  // Bumpers sit on the deck; the ball rolls around its own centre (it used to spin around its bottom point and sink into the deck).
  const ballTex=this.own(stripes([0xef4235,0xffffff,0xffb517,0x23bbc9,0xffffff,0x5889ee])),bumper=this.own(new T.MeshStandardMaterial({map:ballTex,roughness:.35,metalness:.02})),boss=this.own(new T.MeshStandardMaterial({map:this.own(stripes([0xef4235,0xffffff,0xef4235,0xffffff])),roughness:.35}));
  this.hazards=l.hazards.map(h=>{const a=new T.Group(),q=hazardPos(h,run.time);a.position.set(q.x,h.r,q.z);g.add(a);const b=part("ball",h.kind==="guardian"?boss:bumper,a,0,0,0,h.r,h.r,h.r);a.userData={ball:b,last:q};
   if(h.kind==="guardian"){const face=new T.Group();a.add(face);for(const s of [-1,1]){part("ball",white,face,s*.26,.18,h.r*.86,.17,.17,.08);part("ball",dark,face,s*.26,.18,h.r*.93,.08,.08,.04)}part("cyl",gold,face,0,h.r+.05,0,.35,.16,.35);a.userData.face=face}return a});
  // Scenery: buoys, crates, barrels, palms and a lighthouse beside the route.
  for(let j=0;j<l.route.length-1;j++){const s=l.route[j],side=(j%2?-1:1),x=s.x+side*(w/2+2.4+R()*1.8),z=s.z-1.2;
   const isl=part("bevel",sand,g,x,-2.9,z,3.4,.9,2.8);isl.castShadow=false;
   const r=R();if(kind==="jungle"||kind==="wood"&&r<.5){for(let k=0;k<2;k++){const px=x+(k-.5)*1.2,pz=z+(R()-.5);part("cyl",trunk,g,px,-1.3,pz,.12,2.6,.12);for(let f=0;f<6;f++){const a=part("cone",leaf,g,px+Math.sin(f)*.45,0,pz+Math.cos(f)*.45,.2,1.1,.32);a.rotation.z=Math.sin(f)*1.3;a.rotation.x=Math.cos(f)*1.3}}}
   else if(kind==="ice"){for(let k=0;k<3;k++)part("cone",white,g,x+(R()-.5)*2,-1.7+k*.15,z+(R()-.5)*1.6,.6,1.5+k*.4,.7)}
   else if(kind==="night"||r<.25){for(let k=0;k<5;k++)part("cyl",k%2?white:accent,g,x,-2.2+k*.8,z,.55-k*.05,.8,.55-k*.05);const lamp=part("ball",lampMat,g,x,1.95,z,.42,.42,.42);lamp.castShadow=false}
   else{for(let k=0;k<3;k++)part("bevel",paint[(k+j)%paint.length],g,x+(R()-.5)*2,-2.1+k*.08,z+(R()-.5)*1.6,.9,.8,.9);part("cyl",barrel,g,x+1,-2.1,z+.8,.35,.8,.35)}
   // Floating buoys in the water.
   const bx=s.x-side*(w/2+3+R()*3),bz=s.z-R()*4;for(let k=0;k<3;k++)part("cyl",k%2?white:red,g,bx,-2.95+k*.32,bz,.34-k*.06,.32,.34-k*.06);
  }
  this.ride={phase:0,weight:0};this.lastDistance=run.distance;this.pos.set(run.p.x,0,run.p.z-2);for(const m of this.trail){m.visible=false;m.userData.life=0}this.sync(0,run);this.render(0,run)
 }
 look(look){this.hero.wear(look);const sh=SHELLS[look?.[2]||0]||SHELLS[0];this.shell.color.set(sh.c[0]);this.rim.color.set(sh.c[1]);this.glow.color.set(sh.c[2]);this.glow.emissive.set(sh.c[2]).multiplyScalar(.45);this.trailColors=(TRAILS[look?.[3]||0]||TRAILS[0]).c.map(c=>new T.Color(c))}
 equip(look){this.look(look)}
 sync(dt,run){const p=run.p,l=run.level;this.clock+=dt;
  const traveled=Math.max(0,run.distance-this.lastDistance);this.lastDistance=run.distance;
  this.ball.position.set(p.x,p.y,p.z);const sp=Math.hypot(p.vx,p.vz);if(traveled>0&&sp>.02){let axis=new T.Vector3(p.vz,0,-p.vx).normalize();this.ball.rotateOnWorldAxis(axis,traveled/BALL_R)}this.shell.emissive.set(p.golden>0?0x39b582:0x000000);this.shell.emissiveIntensity=p.golden>0?.6:0;
  const riding=run.status==="play"&&!p.fall&&!p.hurt,show=this.mode==="show";
  advanceRide(this.ride,traveled,dt,riding);
  this.hero.root.position.set(p.x,p.y+BALL_R-.03,p.z);this.hero.root.rotation.y=show?Math.sin(this.clock*.6)*.6-.2:p.yaw-.72;
  this.hero.update(Math.max(.001,dt),{...p,dir:1,yaw:.72,vs:sp,punch:0,combo:0,ridePhase:this.ride.phase,rideWeight:this.ride.weight,ballRadius:BALL_R,riderScale:this.hero.root.scale.x},run.status==="won"?"win":p.fall?"fall":p.hurt?"hurt":"ride");this.hero.root.visible=true;
  // Trail puffs
  this.trailClock-=dt;const tc=this.trailColors;if(tc.length&&(sp>.6||show)&&this.trailClock<=0&&!p.fall){this.trailClock=show?.12:.045;const m=this.trail.find(x=>x.userData.life<=0);if(m){m.userData.life=1;m.visible=true;const k=Math.floor(this.clock*9)%tc.length;m.material.color.copy(tc[k]);const off=show?new T.Vector3(Math.sin(this.clock)*.8,0,.9):new T.Vector3(-p.vx,0,-p.vz).normalize().multiplyScalar(.55);m.position.set(p.x+off.x,.18,p.z+off.z)}}
  for(const m of this.trail){if(m.userData.life<=0)continue;m.userData.life-=dt*1.6;const f=Math.max(0,m.userData.life);m.scale.setScalar(.06+.2*f);m.material.opacity=.85*f;m.position.y+=dt*.3;if(f<=0)m.visible=false}
  for(let i=0;i<run.seals.length;i++){const v=this.sealObjects[i];v.visible=!run.seals[i].got;v.rotation.y+=dt*2;v.position.y=.8+.12*Math.sin(this.clock*4+i)}
  for(let i=0;i<run.pickups.length;i++){const o=this.coinObjects[i];o.visible=!run.pickups[i].got;o.rotation.z+=dt*3;o.position.y=.6+.08*Math.sin(this.clock*5+i)}
  l.hazards.forEach((h,i)=>{const q=hazardPos(h,run.time),v=this.hazards[i],u=v.userData,dx=q.x-u.last.x,dz=q.z-u.last.z,dd=Math.hypot(dx,dz);v.position.set(q.x,h.r,q.z);
   if(dd>1e-5)u.ball.rotateOnWorldAxis(new T.Vector3(dz,0,-dx).normalize(),dd/h.r);u.last=q;if(u.face)u.face.rotation.y=Math.atan2(p.x-q.x,p.z-q.z)});
  this.light.material=run.sealsGot===run.seals.length?this.green:this.red;this.waterTex.offset.y=this.clock*.012;this.waterTex.offset.x=Math.sin(this.clock*.3)*.02;
  const target=show?new T.Vector3(p.x,1.05+(this.lift||0),p.z):new T.Vector3(p.x,0,p.z-2.4);this.pos.lerp(target,dt?Math.min(1,dt*(show?6:3.2)):1);this.camera.position.copy(this.pos).add(new T.Vector3(0,12.6,15.8));this.camera.lookAt(this.pos);this.sun.target.position.copy(this.pos);this.sun.position.copy(this.pos).add(new T.Vector3(-8,16,9));this.sun.target.updateMatrixWorld();
 }
 render(dt,run){this.sync(dt,run);this.renderer.render(this.scene,this.camera);this.fpsTime+=dt;this.frames++;if(this.fpsTime>2.5){if(this.frames/this.fpsTime<25&&this.quality>0){this.quality--;if(!this.quality)this.renderer.shadowMap.enabled=false;this.resize()}this.fpsTime=0;this.frames=0}}
}
