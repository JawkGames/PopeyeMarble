// New original procedural rhythm and cues for this rolling arcade workflow.
let ctx,master,music,fx,mode=0,duck=false,beat=0;
const stepSeq=[0,7,3,10,5,12,8,14,2,9,4,11,7,15,10,5],base=[45,50,48,55];
function note(m,len=.16,v=.08,type="triangle",gain=fx,delay=0){if(!ctx||!gain||blocked()||mode===2||(gain===music&&mode!==0)||ctx.state!=="running")return;let t=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=440*2**((m-69)/12);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(a);a.connect(gain);track(o,gain);o.start(t);o.stop(t+len+.01)}
function play(){if(mode||!ctx)return;let r=base[Math.floor(beat/8)%base.length];note(r+12+stepSeq[beat%16],.20,.06,"triangle",music);if(beat%4===0)note(r,.24,.07,"sine",music);beat++}

const voices=new Map();
let hidden=typeof document!=="undefined"&&document.hidden,blurred=false,nativeInactive=false,pageAway=false,interval=null;
const blocked=()=>hidden||blurred||nativeInactive||pageAway||duck;
function stopVoices(onlyMusic=false){for(const [o,bus] of voices)if(!onlyMusic||bus===music){try{o.stop()}catch{}try{o.disconnect()}catch{}voices.delete(o)}}
function track(o,bus){voices.set(o,bus);o.addEventListener("ended",()=>voices.delete(o),{once:true})}
function refresh(){if(!ctx||!master||!music||!fx)return;const mute=blocked()||mode===2;
 master.gain.value=mute?0:.72;music.gain.value=mode===0&&!mute?.23:0;fx.gain.value=!mute?.72:0;
 if(mute)stopVoices();else if(mode===1)stopVoices(true);
 if(!mute&&mode===0&&interval===null)interval=setInterval(play,240);
 else if((mute||mode!==0)&&interval!==null){clearInterval(interval);interval=null}
 if(!mute&&ctx.state==="suspended")ctx.resume().catch(()=>{});
}
function lifecycle(){if(typeof window==="undefined")return;
 document.addEventListener("visibilitychange",()=>{hidden=document.hidden;refresh()});
 window.addEventListener("blur",()=>{blurred=true;refresh()});
 window.addEventListener("focus",()=>{blurred=false;refresh()});
 window.addEventListener("pagehide",()=>{pageAway=true;refresh()});
 window.addEventListener("pageshow",()=>{pageAway=false;hidden=document.hidden;refresh()});
 window.addEventListener("jawk-app-inactive",()=>{nativeInactive=true;refresh()});
 window.addEventListener("jawk-app-active",()=>{nativeInactive=false;blurred=false;hidden=document.hidden;refresh()});
 document.addEventListener("pause",()=>{nativeInactive=true;refresh()});
 document.addEventListener("resume",()=>{nativeInactive=false;blurred=false;hidden=document.hidden;refresh()});
}
lifecycle();
export function audioStart(){if(blocked())return;if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();music.connect(master);fx.connect(master);master.connect(ctx.destination)}catch{return}}refresh()}
export function audioMode(m){mode=[0,1,2].includes(m)?m:0;refresh()}
export function audioDuck(v){duck=!!v;refresh()}
export const audioStatus=()=>({mode,blocked:blocked(),music:music?.gain.value??0,fx:fx?.gain.value??0,master:master?.gain.value??0,voices:voices.size,timer:interval!==null});
export function cue(k){if(mode===2)return;switch(k){case"coin":note(81,.12,.1);break;case"seal":note(63,.15,.12);note(75,.2,.1,"triangle",fx,.1);break;case"checkpoint":note(62,.17,.1);note(69,.2,.1,"triangle",fx,.12);break;case"power":note(54,.22,.12);note(78,.3,.12,"triangle",fx,.13);break;case"fall":case"bump":note(32,.22,.16,"sawtooth");break;case"win":[62,67,74,79].forEach((n,i)=>note(n,.32,.10,"triangle",fx,i*.09));break;case"click":note(84,.05,.045,"sine");break;case"locked":note(45,.12,.08,"square");break;case"lost":case"timeout":note(40,.3,.12);note(31,.4,.09,"triangle",fx,.25);break}}
