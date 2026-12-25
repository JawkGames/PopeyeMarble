export const WORLDS=[
 {en:"Golden Harbor",tr:"Altın Liman",sky:0x9ed8e9,sea:0x267b9c,deck:0xa97840,trim:0xdec17f,kind:"wood"},
 {en:"Copper Works",tr:"Bakır Atölyesi",sky:0xba7e5a,sea:0x6f392f,deck:0x896257,trim:0xe5ad59,kind:"forge"},
 {en:"Ice Passage",tr:"Buz Geçidi",sky:0xceebf5,sea:0x387caa,deck:0x9fcfe2,trim:0xeaf5fc,kind:"ice"},
 {en:"Island Rapids",tr:"Ada Akıntıları",sky:0xa4d8c1,sea:0x257e6e,deck:0x997549,trim:0xd6cf85,kind:"jungle"},
 {en:"Storm Rail",tr:"Fırtına Rayı",sky:0x8193ac,sea:0x293d5f,deck:0x6b7d91,trim:0xd8ab64,kind:"storm"},
 {en:"Lighthouse Run",tr:"Deniz Feneri",sky:0x797eaa,sea:0x384a72,deck:0x736565,trim:0xffc27c,kind:"night"}];
export const TOTAL=30, BALL_R=.65;
const routes=[
 [[0,0],[0,-8],[6,-8],[6,-16],[1,-16],[1,-24]],
 [[0,0],[0,-7],[-6,-7],[-6,-14],[4,-14],[4,-23]],
 [[0,0],[0,-7],[7,-7],[7,-13],[2,-13],[2,-21],[8,-21],[8,-27]],
 [[0,0],[0,-6],[-7,-6],[-7,-13],[-2,-13],[-2,-20],[-8,-20],[-8,-28]],
 [[0,0],[0,-8],[8,-8],[8,-16],[-2,-16],[-2,-24],[5,-24],[5,-32]]
];
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
export function level(i){
 if(!Number.isInteger(i)||i<0||i>=TOTAL)throw RangeError("stage");
 const world=Math.floor(i/5),stage=i%5,theme=WORLDS[world],flip=world%2?-1:1,scale=1+world*.045,width=4.6-world*.14-stage*.10,route=routes[stage].map(([x,z])=>({x:x*flip*scale,z:z*scale}));
 const segments=[];for(let j=0;j<route.length-1;j++){const a=route[j],b=route[j+1],len=dist(a,b);segments.push({a,b,len,width,axis:Math.abs(a.x-b.x)>.1?"x":"z",id:j,ice:world===2,wind:world===4});}
 const seals=[1,Math.floor((route.length-1)/2),route.length-2].filter((x,j,a)=>a.indexOf(x)===j).map((j,k)=>({id:k,x:route[j].x,z:route[j].z,got:false}));
 const coins=segments.map((s,j)=>({id:j,x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2,got:false}));
 const checkpoints=route.filter((p,j)=>j>0&&j<route.length-1&&j%2===0);
 const hazards=segments.filter((s,j)=>j>0&&(j+stage+world)%2===0).map((s,j)=>({id:j,x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2,axis:s.axis==="x"?"z":"x",amp:(width*.5-.55),period:3.7-world*.18+j*.12,phase:j*.9,r:.68+world*.025,kind:theme.kind}));
 const boss=stage===4;if(boss){const s=segments.at(-1);hazards.push({id:90,x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2,axis:s.axis==="x"?"z":"x",amp:width*.49,period:3.2-world*.16,phase:1.1,r:1.0,kind:"guardian"});}
 return {i,world,stage,theme,route,segments,seals,coins,checkpoints,hazards,boss,width,start:route[0],exit:route.at(-1),time:100+stage*12+world*6};
}
export function support(l,x,z,margin=.08){for(const s of l.segments){const minX=Math.min(s.a.x,s.b.x),maxX=Math.max(s.a.x,s.b.x),minZ=Math.min(s.a.z,s.b.z),maxZ=Math.max(s.a.z,s.b.z),h=s.width/2-margin;if(x>=minX-h&&x<=maxX+h&&z>=minZ-h&&z<=maxZ+h)return s}return null;}
export function hazardPos(h,t){let v=Math.sin((t+h.phase)*Math.PI*2/h.period)*h.amp;return {x:h.x+(h.axis==="x"?v:0),z:h.z+(h.axis==="z"?v:0)}}
