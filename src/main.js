import {initUI,loadingStep,loadingDone} from "./jawk-ui.js";
import { VERSION, SUITS, TABS, LOOKS, adsFor, SKILLS, SKILL_ADS, CHEST } from "./config.js";
import { WORLDS } from "./sim/levels.js";
import { Run } from "./sim/game.js";
import { MarbleView } from "./view/marble.js";
import { loadModels } from "./view/models.js";
import { SAVE,save,win,FRESH,skill,chestDay } from "./save.js";
import { L,LANGS,RTL,deviceLanguage } from "./i18n.js";
import { audioStart,audioMode,cue } from "./audio.js";
import * as ads from "./ads.js";
if(FRESH)SAVE.language=deviceLanguage();if(!L[SAVE.language])SAVE.language="en";document.documentElement.lang=SAVE.language;SAVE.audio=[0,1,2].includes(SAVE.audio)?SAVE.audio:0;audioMode(SAVE.audio);initUI();
const $=id=>document.getElementById(id),screen=$("screen"),hud=$("hud"),controls=$("controls"),hint=$("hint");
let view,run,state="load",currentIndex=0,awarded=false,doubled=false,toastUntil=0,last=performance.now(),acc=0,frozen=false,shop={tab:0,tryOn:[...SAVE.look]},chestPrize=null,spinachAd=false;
const lang=()=>L[SAVE.language]||L.en,tx=k=>lang()[k]??L.en[k]??k,lst=(k,i)=>(lang()[k]||L.en[k])[i];
// ---------- Popeye Road style building blocks ----------
const P={play:"M7 4L20 12 7 20Z",pause:"M7 4V20M17 4V20",home:"M2 11L12 3 22 11M5 10V21H10V15H14V21H19V10",shop:"M8 4L3 6 1 11 6 13 7 11V21H17V11L18 13 23 11 21 6 16 4Q12 11 8 4Z",gift:"M3 8H21V12H3ZM5 12V21H19V12M12 8V21M12 8C1 8 6 -3 12 8C18 -3 23 8 12 8",lang:"M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2",x:"M5 5L19 19M19 5L5 19",ad:"M2 5H22V19H2ZM10 9L15 12 10 15Z",check:"M3 12L9 18 21 5",retry:"M4 10A8.6 8.6 0 1 1 6 18M4 4V10H10",loud:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15M19 5Q26 12 19 19",fx:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15",mute:"M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15",medal:"M6 3H18V8Q18 15 12 15T6 8ZM6 5H2Q2 12 8 12M18 5H22Q22 12 16 12M12 15V20M7 21H17",bolt:"M13 2L4 14H11L10 22 20 9H13Z",help:"M9 9Q9 5 12 5T15 9Q15 11 12 12V15M12 19V19.5",next:"M5 12H19M13 6L19 12 13 18"};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'" stroke-width="'+(n==="pause"?5:2.55)+'" fill="'+(n==="play"?"currentColor":"none")+'"/></svg>';
const COIN='<b class="coin">★</b>',money=n=>'<span class="money">'+COIN+' '+n+'</span>';
const btn=(act,html,css="",title="")=>'<button type="button" class="'+css+'" data-act="'+act+'"'+(title?' aria-label="'+title+'"':'')+'>'+html+'</button>';
const round=(act,n,title,css="")=>btn(act,icon(n),"round "+css,title);
const adBtn=(act,label,css="blue")=>btn(act,icon("ad")+'<span>'+label+'</span>',css+" reward");
const closeBtn=act=>round(act,"x",tx("back"),"red close");
const panel=(title,body,cls="",back="home")=>'<section class="modal"><div class="panel '+cls+'"><header>'+title+'</header>'+closeBtn(back)+body+'</div></section>';
const starsTxt=n=>"★".repeat(n||0)+"☆".repeat(3-(n||0));
const totalStars=()=>Object.values(SAVE.stars).reduce((a,b)=>a+b,0);
const speaker=()=>round("audio",["loud","fx","mute"][SAVE.audio],lst("sound",SAVE.audio))+(SAVE.audio===1?'<small class="effects">FX</small>':"");
const topbar=(left)=>'<div class="bar topbar"><div>'+left+'</div><div class="wallet">'+money(SAVE.coins)+'</div></div>';
const toast=t=>{$("toast").textContent=t;$("toast").classList.add("on");toastUntil=performance.now()+1800};
const worldName=w=>{const i=WORLDS.indexOf(w);return (i>=0&&lang().worlds?.[i])||w?.en||""};
const chestReady=()=>{const c=chestDay();return !c.free||c.spins<CHEST.adSpins};
function setState(s,html=""){state=s;const play=s==="playing";screen.hidden=play;hud.hidden=!play;controls.hidden=!play;hint.hidden=!play;document.body.dataset.mode=s;screen.dir=RTL.has(SAVE.language)?"rtl":"ltr";screen.innerHTML=html;
 ads.banner(["playing","pause","won","lost"].includes(s)&&SAVE.open>=3);if(view)view.setMode(["home","shop","skills","chest","levels","language","help"].includes(s)?"show":"play",s==="shop"?-.95:s==="home"?-.3:0);
 if(typeof down!=="undefined"){down.clear();stick={x:0,z:0};braking=false;}}
// ---------- Screens ----------
function stageRun(i){return new Run(i,{hearts:3+skill("heart"),magnet:skill("magnet"),power:1+skill("spinach"),grip:skill("grip"),time:skill("time")*6,shield:skill("shield")})}
function menuScene(){if(!run||run.index!==SAVE.open||run.time>0){run=stageRun(SAVE.open);view.build(run)}view.equip(SAVE.look)}
function home(){menuScene();const dot=chestReady()?'<b class="dot"></b>':"";
 setState("home",topbar(speaker())+'<h1 id="title" dir="ltr"><span class="t1">POPEYE</span><span class="t2">MARBLE</span><small>HARBOR ROLL</small></h1><div id="dock">'+
  btn("levels",icon("medal")+' '+tx("stage")+' '+(SAVE.open+1)+'<i></i>★ '+totalStars(),"medal")+
  btn("play",icon("play")+tx("play"),"green play")+
  '<nav>'+btn("shop",icon("shop")+'<span>'+tx("wardrobe")+'</span>',"navbtn")+btn("skills",icon("bolt")+'<span>'+tx("skills")+'</span>',"navbtn")+btn("chest",icon("gift")+'<span>'+tx("chest")+'</span>'+dot,"navbtn gold"+(dot?" glow":""))+round("language","lang",tx("language"))+'</nav><small class="ver">v'+VERSION+'</small></div>')}
function tile(tab,i){const item=LOOKS[tab][i];let fill;
 if(tab===0)fill="linear-gradient(130deg,"+item.c[0]+" 52%,"+item.c[1]+" 53%)";else if(tab===1)fill=item.c||SUITS[shop.tryOn[0]].c[0];else if(tab===2)fill="radial-gradient(circle at 35% 30%,"+item.c[2]+","+item.c[0]+" 60%)";else fill=item.c.length?"linear-gradient(135deg,"+item.c.join()+")":"#245381";
 const cost=item.cost||0,owned=!cost||SAVE.owned[tab+"-"+i],badge=owned?icon("check"):cost<0?icon("ad"):COIN,label=tab===0?["⚓","♛","☀","☂","⛅","⚙","✦","☾","★","♔"][i]||"":tab===3&&!i?"—":i?"":"↺";
 return btn("pick:"+i,'<b style="background:'+fill+'">'+label+'</b><small>'+badge+'</small>',"item"+(shop.tryOn[tab]===i?" active":""))}
function wardrobe(){menuScene();const tab=shop.tab,i=shop.tryOn[tab],item=LOOKS[tab][i],cost=item.cost||0,key=tab+"-"+i,owned=!cost||SAVE.owned[key],wearing=SAVE.look[tab]===i,need=adsFor(cost),have=SAVE.watches[key]||0;
 let act;if(wearing)act=btn("none",icon("check")+tx("using"),"worn");else if(owned)act=btn("wear",tx("wear"),"green");else act=(cost>0?btn("buy",tx("buy")+' '+money(cost),"gold"+(SAVE.coins<cost?" poor":"")):"")+adBtn("adItem",tx("watch")+' · '+have+'/'+need);
 view.equip(shop.tryOn);
 setState("shop",'<div class="shopbar topbar">'+money(SAVE.coins)+closeBtn("shopClose")+'</div><section class="locker"><nav>'+TABS.map((k,j)=>btn("tab:"+j,tx(k),tab===j?"gold":"")).join("")+'</nav><div class="tiles" dir="ltr">'+LOOKS[tab].map((_,j)=>tile(tab,j)).join("")+'</div><div class="purchase">'+act+'</div></section>')}
function skills(){menuScene();const rows=SKILLS.map((s,i)=>{const lv=skill(s.id),max=s.cost.length,cost=s.cost[lv],have=SAVE.skillAds[s.id]||0;
  const pips='<span class="pips">'+Array.from({length:max},(_,k)=>'<i class="'+(k<lv?"on":"")+'"></i>').join("")+'</span>';
  const acts=lv>=max?'<b class="maxed">'+tx("max")+'</b>':'<nav>'+btn("skill:"+i,money(cost),"gold"+(SAVE.coins<cost?" poor":""))+adBtn("skillAd:"+i,have+'/'+SKILL_ADS)+'</nav>';
  return '<article class="skill"><div class="ico">'+s.icon+'</div><div class="info"><strong>'+lst("sk",i)+'</strong>'+pips+'<small>'+lst("sd",i)+'</small></div>'+acts+'</article>'}).join("");
 setState("skills",topbar('')+panel(tx("skills"),'<div class="list">'+rows+'</div>',"skills"))}
function chest(){menuScene();const c=chestDay(),left=CHEST.adSpins-c.spins;let act;
 if(!c.free)act=btn("spinFree",icon("gift")+tx("open")+' · '+tx("free"),"green");else if(left>0)act=adBtn("spinAd",tx("open")+' · '+left+' '+tx("spinsLeft"),"green");else act='<b class="maxed">'+tx("tomorrow")+'</b>';
 const prize=chestPrize?'<article class="prize"><small>'+tx("prize")+'</small><h3>'+chestPrize+'</h3></article>':'';
 setState("chest",topbar('')+panel(tx("chest"),'<div class="chestbox'+(chestPrize?' opened':'')+'">🎁</div><p>'+tx("chestText")+'</p>'+prize+act,"chest"))}
function levels(){menuScene();let h='<div class="levels" dir="ltr">';for(let i=SAVE.open;i>=0;i--)h+=btn("stage:"+i,(i+1)+(i%5===4?" ⚓":"")+'<small>'+starsTxt(SAVE.stars[i])+'</small>',"lvl"+(i%5===4?" boss":"")+(i===SAVE.open?" gold":""));setState("levels",topbar('')+panel(tx("stages"),h+'</div>',"levelsp"))}
function chooseLanguage(){menuScene();setState("language",topbar('')+panel(tx("language"),'<div class="languages">'+LANGS.map(([c,n])=>btn("select-language:"+c,'<span dir="auto">'+n+'</span>',SAVE.language===c?"gold":"")).join("")+'</div><nav>'+btn("help",icon("help")+tx("how"),"")+(ads.privacyAvailable()?btn("privacy",tx("privacy"),""):"")+'</nav>'))}
function how(back="language"){menuScene();setState("help",topbar('')+panel(tx("how"),'<div class="help">'+lang().tips.map((x,i)=>'<p><b>'+(i+1)+'</b> '+x+'</p>').join("")+'</div>'+btn("go",icon("play")+tx("play"),"green"),"helpp",back))}
function start(i){if(!Number.isInteger(i)||i<0||i>SAVE.open)return;audioStart();audioMode(SAVE.audio);currentIndex=i;awarded=false;doubled=false;spinachAd=false;run=stageRun(i);view.build(run);view.equip(SAVE.look);setState("playing");toast(worldName(run.level.theme)+" · "+tx("stage")+" "+(i+1));syncHud(true)}
function pause(){if(state!=="playing")return;const offer=!spinachAd&&ads.available("rewarded")?'<article><strong>'+tx("spinach")+'</strong><nav>'+adBtn("spinachAd",tx("spinachAd"),"green")+'</nav></article>':"";
 setState("pause",panel(tx("pause"),btn("resume",icon("play")+tx("resume"),"green")+offer+'<nav>'+round("home","home",tx("home"))+'<div>'+speaker()+'</div>'+round("retry","retry",tx("restart"))+'</nav>',"pausep","resume"))}
function summary(){return '<div class="summary"><b>'+tx("paint")+'<em>◆ '+run.sealsGot+'/'+run.seals.length+'</em></b><b>'+tx("stage")+'<em>'+(run.index+1)+'</em></b><b>'+COIN+'<em>+'+(run.coins*(doubled?2:1))+'</em></b></div>'}
let record=false;
function finish(){if(state!=="playing")return;cue(run.status==="won"?"win":"lost");if(run.status==="won"&&!awarded){record=run.index===SAVE.open;win(currentIndex,run.score,run.stars(),run.coins);awarded=true}showResult()}
function showResult(){
 if(run.status==="won"){
  setState("won",panel(record?tx("record"):tx("victory"),'<div class="stars">'+starsTxt(run.stars())+'</div>'+summary()+(!doubled&&ads.available("rewardedInterstitial")?adBtn("double",'×2 '+money(run.coins),"gold"):"")+btn("next",tx("next")+icon("next"),"green")+'<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"),"blue")+'</nav>',"results","home"))}
 else setState("lost",panel(tx("lost"),summary()+(run.continues<2&&ads.available("rewarded")?adBtn("reward",tx("reward"),"green"):"")+'<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"),"blue")+'</nav>',"results","home"))}
let hudStamp="";
function syncHud(force){if(!run)return;const p=run.p,stamp=[Math.ceil(run.remaining),p.hearts,run.sealsGot,run.power,run.shield,SAVE.coins+run.coins].join();if(!force&&stamp===hudStamp)return;hudStamp=stamp;
 $("points").innerHTML=tx("stage")+' '+(run.index+1)+'<small>⌛ '+Math.ceil(run.remaining)+'</small>';
 $("hearts").textContent="♥".repeat(Math.max(0,p.hearts))+"♡".repeat(Math.max(0,p.maxHearts-p.hearts))+(run.shield?" 🛡":"");
 $("seals").textContent=tx("paint")+" ◆ "+run.sealsGot+"/"+run.seals.length+(run.level.boss?" · "+tx("boss"):"");
 $("hud-coins").innerHTML=COIN+" "+(SAVE.coins+run.coins);$("power-num").textContent=run.power;$("power").disabled=!run.power;$("power-text").textContent=tx("spinach");$("brake").textContent=tx("brake");hint.textContent=tx("hint")}
function power(){if(state==="playing"&&run.boost()){cue("power");toast(tx("power"));syncHud()}}
// ---------- Wardrobe, skills and chest rules ----------
function own(tab,i){SAVE.owned[tab+"-"+i]=true;delete SAVE.watches[tab+"-"+i]}
function levelUp(i){const s=SKILLS[i];SAVE.skills[s.id]=Math.min(s.cost.length,skill(s.id)+1);delete SAVE.skillAds[s.id]}
function lockedItems(){const out=[];LOOKS.forEach((list,tab)=>list.forEach((it,i)=>{if(it.cost&&!SAVE.owned[tab+"-"+i])out.push([tab,i])}));return out}
function itemName(tab,i){return tx(TABS[tab])+(tab===0?" · "+SUITS[i].id[0].toUpperCase()+SUITS[i].id.slice(1):" #"+i)}
// One chest spin: mostly coins, sometimes progress toward a locked item or skill, rarely a whole item.
function spin(){const r=Math.random(),locked=lockedItems(),pick=a=>a[Math.floor(Math.random()*a.length)];
 if(r<.07&&locked.length){const [t,i]=pick(locked);own(t,i);return tx("prizeItem")+" "+itemName(t,i)}
 if(r<.32&&locked.length){const [t,i]=pick(locked),k=t+"-"+i;SAVE.watches[k]=(SAVE.watches[k]||0)+1;if(SAVE.watches[k]>=adsFor(LOOKS[t][i].cost))own(t,i);return tx("prizeProgress")+" · "+itemName(t,i)}
 const open=SKILLS.map((s,i)=>i).filter(i=>skill(SKILLS[i].id)<SKILLS[i].cost.length);
 if(r<.47&&open.length){const i=pick(open),id=SKILLS[i].id;SAVE.skillAds[id]=(SAVE.skillAds[id]||0)+1;if(SAVE.skillAds[id]>=SKILL_ADS)levelUp(i);return tx("prizeSkill")+" · "+lst("sk",i)}
 const n=Math.round(pick([40,60,60,80,100,150,250])*(1+Math.min(3,SAVE.open/40)));SAVE.coins+=n;return "★ "+n}
function reward(kind,ok,fail){if(ads.busy())return;ads.show(kind,got=>{if(got)ok();else{toast(tx("unavailable"));fail?.()}})}
// ---------- Input ----------
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.disabled)return;audioStart();cue("click");const [a,arg]=b.dataset.act.split(":");switch(a){
 case"play":if(!SAVE.tutorial){SAVE.tutorial=true;save();how("home");break}start(SAVE.open);break;case"go":start(SAVE.open);break;
 case"stage":start(+arg);break;case"home":home();break;case"levels":levels();break;case"skills":skills();break;case"chest":chestPrize=null;chest();break;case"language":chooseLanguage();break;case"help":how();break;
 case"shop":shop={tab:0,tryOn:[...SAVE.look]};wardrobe();break;case"shopClose":view.equip(SAVE.look);home();break;
 case"tab":shop.tab=+arg;wardrobe();break;case"pick":shop.tryOn[shop.tab]=+arg;wardrobe();break;
 case"wear":{const t=shop.tab,i=shop.tryOn[t];if(!LOOKS[t][i].cost||SAVE.owned[t+"-"+i]){SAVE.look[t]=i;save();wardrobe()}break}
 case"buy":{const t=shop.tab,i=shop.tryOn[t],c=LOOKS[t][i].cost;if(c>0&&SAVE.coins>=c){SAVE.coins-=c;own(t,i);SAVE.look[t]=i;save();cue("seal");wardrobe()}else{cue("locked");toast("★ ✗")}break}
 case"adItem":{const t=shop.tab,i=shop.tryOn[t],k=t+"-"+i;reward("rewarded",()=>{SAVE.watches[k]=(SAVE.watches[k]||0)+1;if(SAVE.watches[k]>=adsFor(LOOKS[t][i].cost)){own(t,i);SAVE.look[t]=i;toast(tx("prizeItem"))}else toast(tx("rewarded"));save();if(state==="shop")wardrobe()});break}
 case"skill":{const i=+arg,s=SKILLS[i],c=s.cost[skill(s.id)];if(c&&SAVE.coins>=c){SAVE.coins-=c;levelUp(i);save();cue("seal");skills()}else{cue("locked");toast("★ ✗")}break}
 case"skillAd":{const i=+arg,id=SKILLS[i].id;reward("rewarded",()=>{SAVE.skillAds[id]=(SAVE.skillAds[id]||0)+1;if(SAVE.skillAds[id]>=SKILL_ADS){levelUp(i);toast(lst("sk",i)+" ↑")}else toast(tx("rewarded"));save();if(state==="skills")skills()});break}
 case"spinFree":{const c=chestDay();if(!c.free){c.free=true;chestPrize=spin();save();cue("seal");chest()}break}
 case"spinAd":reward("rewarded",()=>{const c=chestDay();if(c.spins<CHEST.adSpins){c.spins++;chestPrize=spin();save();cue("seal")}if(state==="chest")chest()});break;
 case"resume":setState("playing");syncHud(true);break;case"retry":ads.between(SAVE.best,()=>start(currentIndex));break;case"next":ads.between(SAVE.best,()=>start(currentIndex+1));break;
 case"spinachAd":reward("rewarded",()=>{spinachAd=true;run.power=Math.min(5,run.power+1);toast(tx("spinachAd"));if(state==="pause")pause()});break;
 case"reward":reward("rewarded",()=>{if(run.continueRun()){setState("playing");toast(tx("rewarded"));syncHud(true)}});break;
 case"double":b.disabled=true;reward("rewardedInterstitial",()=>{if(!doubled){doubled=true;SAVE.coins+=run.coins;save();toast(tx("rewarded"));if(state==="won")showResult()}},()=>{b.disabled=false});break;
 case"audio":SAVE.audio=(SAVE.audio+1)%3;audioMode(SAVE.audio);save();refreshSpeaker();break;
 case"select-language":if(L[arg]){SAVE.language=arg;document.documentElement.lang=arg;save();chooseLanguage()}break;case"privacy":ads.privacy();break;
 }});
function refreshSpeaker(){for(const el of document.querySelectorAll('[data-act="audio"]')){const holder=el.parentElement;holder.querySelector(".effects")?.remove();el.outerHTML=speaker()}}
const down=new Set();let stick={x:0,z:0},finger=null,braking=false;
$("pause").addEventListener("click",pause);$("power").addEventListener("click",power);
const joy=$("joystick"),knob=$("stick");function joystick(e){let r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.36),z=(e.clientY-r.top-r.height/2)/(r.height*.36),d=Math.max(1,Math.hypot(x,z));stick={x:x/d,z:z/d};knob.style.transform="translate("+stick.x*r.width*.3+"px,"+stick.z*r.height*.3+"px)"}
joy.addEventListener("pointerdown",e=>{e.preventDefault();if(finger!==null)return;finger=e.pointerId;joy.setPointerCapture(e.pointerId);joystick(e)});joy.addEventListener("pointermove",e=>{if(e.pointerId===finger)joystick(e)});for(const type of ["pointerup","pointercancel","lostpointercapture"])joy.addEventListener(type,e=>{if(finger===e.pointerId){finger=null;stick={x:0,z:0};knob.style.transform=""}});
const brake=$("brake");brake.addEventListener("pointerdown",e=>{e.preventDefault();braking=true;brake.setPointerCapture(e.pointerId)});for(const type of ["pointerup","pointercancel","lostpointercapture"])brake.addEventListener(type,()=>braking=false);
const codes=new Set(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","Space"]);
addEventListener("keydown",e=>{if(codes.has(e.code)){e.preventDefault();down.add(e.code)}else if(e.code==="KeyE"&&!e.repeat){e.preventDefault();power()}else if(e.code==="Escape"&&!e.repeat){e.preventDefault();if(state==="playing")pause();else if(state==="pause"){setState("playing");syncHud(true)}}});
addEventListener("keyup",e=>down.delete(e.code));addEventListener("blur",()=>{down.clear();stick={x:0,z:0};braking=false;if(state==="playing")pause()});
const has=(a,b)=>down.has(a)||down.has(b),input=()=>({x:stick.x+(has("KeyD","ArrowRight")?1:0)-(has("KeyA","ArrowLeft")?1:0),z:stick.z+(has("KeyS","ArrowDown")?1:0)-(has("KeyW","ArrowUp")?1:0),brake:braking||down.has("Space")});
const SAY=new Set(["seal","power","fall","bump","checkpoint","locked","shield"]);
function loop(now){let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;if(frozen){requestAnimationFrame(loop);return}if($("toast").classList.contains("on")&&now>toastUntil)$("toast").classList.remove("on");
 if(view&&run){if(state==="playing"){acc+=dt;while(acc>=1/60){run.step(1/60,input());acc-=1/60;for(const event of run.events){if(event.name!=="win"&&event.name!=="lost")cue(event.name==="shield"?"bump":event.name);if(SAY.has(event.name))toast(tx(event.name))}if(run.status!=="play"){finish();break}}syncHud()}
  view.render(state==="playing"||view.mode==="show"?dt:0,run)}requestAnimationFrame(loop)}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="playing")pause()});
(async()=>{try{await loadModels("assets/",loadingStep);view=new MarbleView($("world"),SAVE.look);await loadingDone();home();requestAnimationFrame(loop);ads.initAds();
 if(location.protocol==="http:"&&["127.0.0.1","localhost"].includes(location.hostname)&&new URLSearchParams(location.search).has("qa"))window.__QA={get state(){return state},get run(){return run},get view(){return view},freeze(v){frozen=v},start(i){SAVE.open=Math.max(SAVE.open,i);SAVE.tutorial=true;start(i)},power,forceLost(){run.p.hearts=0;run.status="lost";finish()}};}catch(e){console.error(e);setState("error",'<section class="modal"><div class="panel"><header>Loading error</header><p>'+String(e.message)+'</p></div></section>')}})();
