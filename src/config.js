export const VERSION="1.1.1",APP_ID="com.jawk.popeyemarble";
export const ADS={"android":{"app":"ca-app-pub-7983529419004158~2849091700","interstitial":"ca-app-pub-7983529419004158/2427942386","rewarded":"ca-app-pub-7983529419004158/8153389279","rewardedInterstitial":"ca-app-pub-7983529419004158/8989481304","banner":"ca-app-pub-7983529419004158/7241888002"},"ios":{"app":"ca-app-pub-7983529419004158~5199922872","interstitial":"ca-app-pub-7983529419004158/6043753767","rewarded":"ca-app-pub-7983529419004158/2424072950","rewardedInterstitial":"ca-app-pub-7983529419004158/6648735917","banner":"ca-app-pub-7983529419004158/3358483318"}};
export const AD_RULES={gap:110,quiet:60,freeStages:2};
// Wardrobe, one data table per tab. cost > 0: coins (or ad watches), cost < 0: only |cost| ad watches.
// Suits: Popeye Road's six suits + Marble's Dock Keeper and Engineer + two new ones. c = shirt, scarf, pants, boots, hat.
export const SUITS=[
 {id:"sailor",hat:"sailor",cost:0,c:["#183054","#e84339","#2967bb","#6b3f22","#fff9ed"]},
 {id:"captain",hat:"captain",cost:360,c:["#fff8e6","#226dcc","#123464","#17191f","#ffffff"]},
 {id:"deckhand",hat:"captain",cost:690,c:["#159f96","#fbd747","#0a4851","#3a2a22","#18ac9a"]},
 {id:"fisher",hat:"souwester",cost:1050,c:["#c63432","#fff0cb","#23344d","#2a2230","#c13726"]},
 {id:"keeper",hat:"souwester",cost:820,c:["#eab72e","#22304a","#354663","#23262d","#dfc574"]},
 {id:"engineer",hat:"helmet",cost:1300,c:["#b66e3a","#442c20","#594c3a","#303539","#e8c169"]},
 {id:"spinach",hat:"sailor",cost:960,c:["#3fae49","#ffd33d","#1f5a35","#3a2a22","#fff9ed"]},
 {id:"night",hat:"captain",cost:1530,c:["#473065","#70eaff","#201c46","#1b1830","#4c3979"]},
 {id:"midnight",hat:"captain",cost:-3,c:["#17253d","#f5ac32","#162035","#111622","#19263a"]},
 {id:"admiral",hat:"captain",cost:-5,c:["#f2c230","#ffffff","#1d2f5e","#17191f","#ffffff"]}];
export const DYES=[{c:""},{c:"#ee4536",cost:135},{c:"#24b6d1",cost:135},{c:"#5bba49",cost:180},{c:"#ffb42b",cost:180},{c:"#b06bec",cost:240},{c:"#fb74aa",cost:240},{c:"#f5f8ff",cost:300}];
// Cargo sphere shell, ring, glow
export const SHELLS=[{c:["#2c9ca4","#e6b45c","#4ee6d0"]},{c:["#e84339","#fff4d9","#ffd166"],cost:120},{c:["#ffc21a","#3a5f9a","#fff6c8"],cost:120},{c:["#5bba49","#fff1b8","#c8fb66"],cost:160},{c:["#7b55d6","#ffcf53","#70eaff"],cost:160},{c:["#fb74aa","#ffffff","#ffd1e6"],cost:220},{c:["#1d4f9c","#ff9914","#67dbff"],cost:220},{c:["#d9dde6","#ffce36","#ffffff"],cost:-3}];
export const TRAILS=[{c:[]},{c:["#8be9ff","#fcfffa"],cost:150},{c:["#ffd033","#fff0ac"],cost:270},{c:["#3fffac","#1588fe"],cost:360},{c:["#ff5252","#ffbf32","#60ff96","#40cbff","#b490ff"],cost:-3}];
export const TABS=["suit","dye","shell","trail"],LOOKS=[SUITS,DYES,SHELLS,TRAILS];
/** Ad watches that unlock a priced item instead of coins. */
export const adsFor=cost=>cost<0?-cost:Math.max(2,Math.min(5,Math.ceil(cost/350)));
// Skills replace the old heart upgrade: buy each level with coins or with ad watches.
export const SKILLS=[
 {id:"heart",icon:"♥",cost:[450,1100]},
 {id:"magnet",icon:"🧲",cost:[200,450,800]},
 {id:"spinach",icon:"✦",cost:[300,750]},
 {id:"grip",icon:"◎",cost:[180,420,760]},
 {id:"time",icon:"⌛",cost:[150,380,700]},
 {id:"shield",icon:"🛡",cost:[900]}];
export const SKILL_ADS=3;
// Lucky chest: one free spin a day, more spins with a rewarded ad.
export const CHEST={adSpins:6};
