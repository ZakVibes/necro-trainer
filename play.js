// Real play on top of engine.js. The solver treats unknown cards as blanks; here the library is really shuffled.
// Trick: the engine's "lucky" mode with a fully known library order (s.top) gives exactly the real outcome.
// The player never sees s.top. engine.js itself is a straight copy of ../solver/engine.js.
(function(root){
"use strict";
const e=typeof module!=="undefined"&&module.exports?require("./engine.js"):root.NecroEngine;
const {C,P,D,N}=e;
const cut=(a,n)=>{const i=a.indexOf(n);if(i>=0)a.splice(i,1);};
function random(s){                      // mulberry32; the seed lives in the state, so undo + redo gives the same cards
  s.seed=(s.seed+0x6D2B79F5)|0;
  let t=Math.imul(s.seed^s.seed>>>15,1|s.seed);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296;
}
function settle(s){                      // keep the whole order known; after a tutor the engine clears it = reshuffle
  s.top=s.top.filter(n=>s.library.includes(n));
  if(s.top.length<s.library.length){
    const rest=s.library.filter(n=>!s.top.includes(n)).sort();
    for(let i=rest.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
    s.top=s.top.concat(rest);
  }
  return s;
}
function start(p,seed){const s=e.initial(p,true);s.seed=seed|0;s.adn=false;return settle(s);}
function draw(s,k){for(const n of s.top.slice(0,k)){cut(s.library,n);s.hand.push(n);}s.top=s.top.slice(k);}

function moves(s){
  if(s.win||s.lost) return [];
  if(s.adn) return [{kind:"adn",n:"Ad Nauseam",more:true},{kind:"adn",n:"Ad Nauseam",more:false}];
  const q=s.stack.at(-1);
  let out=[];
  if(q){
    if(q.spell&&(q.n===C||q.n===P)&&!q.kind?.startsWith("storm"))
      out=[{kind:"resolve",n:q.n,all:true},...s.library.slice().sort().map(name=>({kind:"resolve",n:q.n,name}))];
    else if(q.n==="Ad Nauseam"&&q.spell) out=[{kind:"resolve",n:q.n,...(s.top.length?{find:s.top[0],adn:true}:{})}];
    else {
      for(const m of e.moves(s,false)){ if(m.kind!=="resolve"&&m.kind!=="decline") break; out.push(m); }
      if(q.n==="Gamble"){
        const finds=[...new Set(out.map(m=>m.find).filter(Boolean))];
        out=(finds.length?finds:[undefined]).map(find=>({kind:"resolve",n:"Gamble",...(find?{find}:{}),gamble:true}));
      } else if(e.tutors.includes(q.n)&&out.some(m=>m.find)) out=out.filter(m=>m.find);
      else if(["Reality Scramble","Polymorph","Transmogrify"].includes(q.n)&&q.spell&&q.kind!=="free"){
        // The first matching card from the top, not the player's choice.
        const same=(a,b)=>e.isCreature(a)&&e.isCreature(b)||q.n==="Reality Scramble"&&
          (e.isArtifact(a)&&e.isArtifact(b)||e.isLand(a)&&e.isLand(b)||enchantment(a)&&enchantment(b));
        const find=e.has(s,q.target)?s.top.find(n=>same(q.target,n)):undefined;
        const m={kind:"resolve",n:q.n,...(find?{find}:{})};
        out=e.mayBury(s,m)?[m,{...m,gy:true}]:[m];
      }
    }
    if(q.kind==="allocate") return out;
  }
  // "quick" only shortens the list of escape fuel and cards kept for an extra turn; the page lets the player pick those.
  for(const m of e.moves(s,true)) if(!["resolve","decline","necro"].includes(m.kind)) out.push(m);
  return out;
}
const enchantment=n=>e.permanent(n)&&!e.isArtifact(n)&&!e.isCreature(n);

function apply(s,m){
  const seed={seed:s.seed};
  const rnd=()=>random(seed);
  let x=m;
  if(m.name){
    const i=s.top.indexOf(m.name);
    x=m.n===C&&i<6?{kind:"resolve",n:m.n,all:true}:{kind:"resolve",n:m.n,find:m.name,skip:s.top.slice(0,i)};
  } else if(m.gamble){
    const pool=s.hand.concat(m.find?[m.find]:[]);
    x={kind:"resolve",n:"Gamble",...(m.find?{find:m.find}:{}),...(pool.length?{discard:pool[Math.floor(rnd()*pool.length)]}:{})};
  }
  const t=e.applyMove(s,x);
  t.seed=seed.seed;
  if(m.adn) t.adn=!t.lost&&t.library.length>0;
  if(t.win&&t.win.includes("possible refill")){
    t.win=null;
    if(m.n==="Griselbrand") draw(t,7);
    else {
      const count=m.n==="Windfall"?Math.max(s.hand.length,...s.hands):7;
      const old=t.hand; t.hand=[];
      const kept=!t.will&&!e.has(t,D);
      if(kept) for(const n of old){ t.grave.push(n); if(e.has(t,N)) t.stack.push({kind:"discard",n,pending:true,id:++t.serial}); }
      if(t.ops.every(k=>k<count)) t.win="deck-out, immediate";
      t.ops=t.ops.map(k=>Math.max(0,k-count)); t.hands=t.hands.map(()=>count);
      draw(t,count);
    }
  }
  return settle(t);
}
function reveal(s,more){                 // Ad Nauseam, one card at a time
  const t={...s,adn:more,library:s.library.slice(),hand:s.hand.slice(),top:s.top.slice()};
  if(more){const n=t.top[0];draw(t,1);t.life-=e.mv(n);if(t.life<=0)t.lost=true;if(!t.library.length||t.lost)t.adn=false;}
  return t;
}
const step=(s,m)=>m.kind==="adn"?reveal(s,m.more):apply(s,m);

// Payments: hide the ones that are strictly worse (they leave less flexible mana).
function leftover(pool,pay){const r=pool.slice();for(const x of pay)cut(r,x);return r;}
const colours=x=>x==="C"?"":x;
function covers(a,b){                    // can every unit left in b be matched to one in a that makes at least its colours?
  if(a.length!==b.length) return false;
  const used=Array(a.length).fill(-1);
  const ok=(i,seen)=>{for(let j=0;j<a.length;j++) if(!seen[j]&&[...colours(b[i])].every(c=>a[j].includes(c))){
    seen[j]=1; if(used[j]<0||ok(used[j],seen)){used[j]=i;return true;}} return false;};
  return b.every((_,i)=>ok(i,[]));
}
function bestPays(pool,list){
  const left=list.map(p=>leftover(pool,p));
  return list.filter((_,i)=>!left.some((l,j)=>j!==i&&covers(l,left[i])&&(!covers(left[i],l)||j<i)));
}
const api={start,moves,step,bestPays,enchantment};
if(typeof module!=="undefined"&&module.exports) module.exports=api; else root.NecroPlay=api;
})(typeof globalThis!=="undefined"?globalThis:this);
