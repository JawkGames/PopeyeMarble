import {level,support,hazardPos,BALL_R} from "./levels.js";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<r;
export class Run{
 constructor(index,{hearts=3,magnet=0,power=1,grip=0,time=0,shield=0}={}){this.level=level(index);this.perk={magnet,grip,shield};this.index=index;this.p={x:0,z:0,y:BALL_R,vx:0,vz:0,vy:0,hearts,maxHearts:hearts,inv:1.5,fall:false,spin:0,yaw:0,golden:0,hurt:0};this.status="play";this.time=0;this.remaining=this.level.time+time;this.score=0;this.coins=0;this.power=power;this.shield=shield;this.continues=0;this.events=[];this.seals=this.level.seals.map(s=>({...s}));this.pickups=this.level.coins.map(s=>({...s}));this.checkpoint={...this.level.start};this.lastSafe={...this.checkpoint};this.lastLocked=-5;this.distance=0}
 get sealsGot(){return this.seals.filter(s=>s.got).length}get progress(){return this.sealsGot/this.seals.length}
 emit(name,meta={}){this.events.push({name,...meta})}
 recover(){Object.assign(this.p,{x:this.checkpoint.x,z:this.checkpoint.z,y:BALL_R,vx:0,vz:0,vy:0,fall:false,inv:2.4,hurt:0})}
 harm(k,dx=0,dz=0){if(this.status!=="play"||(this.p.inv>0&&k!=="fall"))return false;if(k==="bump"&&this.shield>0){this.shield--;this.p.inv=1.6;this.p.vx+=dx*3.7;this.p.vz+=dz*3.7;this.emit("shield");return true}this.p.hearts--;this.emit(k);if(this.p.hearts<=0){this.status="lost";this.emit("lost");return true}if(k==="fall")this.recover();else{this.p.inv=2.3;this.p.hurt=.4;this.p.vx+=dx*3.7;this.p.vz+=dz*3.7;}return true}
 boost(){if(this.status!=="play"||this.p.fall||this.power<=0)return false;this.power--;this.p.golden=5.5;this.p.inv=5.5;this.emit("power");return true}
 step(dt,input={}){this.events=[];if(this.status!=="play")return;dt=clamp(dt,0,.05);this.time+=dt;this.remaining=Math.max(0,this.remaining-dt);if(!this.remaining){this.p.hearts=0;this.status="lost";this.emit("timeout");return}const p=this.p,l=this.level;p.inv=Math.max(0,p.inv-dt);p.golden=Math.max(0,p.golden-dt);p.hurt=Math.max(0,p.hurt-dt);
 if(p.fall){p.vy-=14*dt;p.y+=p.vy*dt;p.x+=p.vx*.5*dt;p.z+=p.vz*.5*dt;if(p.y<-2.4)this.harm("fall");return}
 let ax=clamp(+input.x||0,-1,1),az=clamp(+input.z||0,-1,1),m=Math.hypot(ax,az);if(m>1){ax/=m;az/=m}
 const surface=support(l,p.x,p.z);const ice=!!surface?.ice,g=this.perk.grip;let accel=(ice?13:18)*(1+.06*g),drag=input.brake?9*(1+.12*g):ice?.7+.35*g:2.9,max=p.golden>0?7.8:6.3;
 p.vx+=ax*accel*dt;p.vz+=az*accel*dt;if(surface?.wind)p.vx+=Math.sin(this.time*1.15)*1.9*dt;
 const damping=Math.exp(-drag*dt);p.vx*=damping;p.vz*=damping;let sp=Math.hypot(p.vx,p.vz);if(sp>max){p.vx*=max/sp;p.vz*=max/sp;sp=max}
 p.x+=p.vx*dt;p.z+=p.vz*dt;p.spin+=sp*dt/BALL_R;this.distance+=sp*dt;if(sp>.2)p.yaw=Math.atan2(p.vx,p.vz);
 if(!support(l,p.x,p.z,-.12)){p.fall=true;p.vy=0;return}this.lastSafe={x:p.x,z:p.z};
 for(const h of l.hazards){const v=hazardPos(h,this.time),dx=p.x-v.x,dz=p.z-v.z,d=Math.hypot(dx,dz);if(d<h.r+BALL_R-.04&&p.golden<=0){this.harm("bump",dx/(d||1),dz/(d||1));if(this.status!=="play")return}}
 for(const c of this.seals)if(!c.got&&near(c,p,1.02)){c.got=true;this.score+=500;this.emit("seal")}
 const reach=.82+this.perk.magnet*.55;for(const c of this.pickups)if(!c.got&&near(c,p,reach)){c.got=true;this.coins++;this.score+=100;this.emit("coin");if(this.coins%4===0)this.power=Math.min(3,this.power+1)}
 for(const c of l.checkpoints)if(near(c,p,.95)&&!near(c,this.checkpoint,.1)){this.checkpoint={...c};this.emit("checkpoint")}
 if(near(l.exit,p,1.1)){if(this.sealsGot===this.seals.length&&sp<5.8){this.status="won";this.score+=Math.round(this.remaining*10)+p.hearts*200;this.coins+=8+Math.min(30,Math.floor(this.index/3));this.emit("win")}else if(this.sealsGot<this.seals.length&&this.time-this.lastLocked>1.8){this.lastLocked=this.time;this.emit("locked")}}
 }
 continueRun(){if(this.status!=="lost"||this.continues>=2)return false;this.continues++;this.status="play";this.p.hearts=this.p.maxHearts;this.remaining=Math.max(35,this.remaining+25);this.recover();return true}
 stars(){return this.continues?1:this.p.hearts===this.p.maxHearts&&this.remaining>this.level.time*.30?3:2}
}
