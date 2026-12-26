import { SUITS } from "./config.js";
const KEY="popeye-marble-save-v1";
const base=()=>({open:0,stars:{},score:{},coins:0,audio:0,language:"en",best:0,look:[0,0,0,0],owned:{},watches:{},skills:{},skillAds:{},chest:{day:"",free:false,spins:0}});
let s=base(),fresh=true;try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x&&typeof x==="object"){s={...s,...x};fresh=false}}catch{}
// v1.0.x saves: outfit ids and the heart upgrade move to the new wardrobe and skills.
if(typeof s.skin==="string"){const i=SUITS.findIndex(o=>o.id===s.skin);s.look=[Math.max(0,i),0,0,0];delete s.skin}
if(Array.isArray(s.owned)){const o={};for(const id of s.owned){const i=SUITS.findIndex(x=>x.id===id);if(i>0)o["0-"+i]=true}s.owned=o}
if(s.hearts){s.skills.heart=Math.max(s.skills.heart||0,s.hearts);delete s.hearts}
if(!Array.isArray(s.look)||s.look.length!==4)s.look=[0,0,0,0];
s.best=Math.max(s.best||0,s.open||0);
export const FRESH=fresh;
export const SAVE=s;
export function save(){try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch{}}
export const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
export function chestDay(){const t=today();if(SAVE.chest.day!==t)SAVE.chest={day:t,free:false,spins:0};return SAVE.chest}
export function win(idx,score,stars,cargo){SAVE.stars[idx]=Math.max(SAVE.stars[idx]||0,stars);SAVE.score[idx]=Math.max(SAVE.score[idx]||0,score);SAVE.open=Math.max(SAVE.open,idx+1);SAVE.best=Math.max(SAVE.best,SAVE.open);SAVE.coins+=cargo;save()}
export const skill=id=>SAVE.skills[id]||0;
