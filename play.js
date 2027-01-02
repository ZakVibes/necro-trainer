// Real play on top of engine.js. The solver treats unknown cards as blanks; here the library is really shuffled.
// Trick: the engine's "lucky" mode with a fully known library order (s.top) gives exactly the real outcome.
// The player never sees s.top. engine.js itself is a straight copy of ../solver/engine.js.
(function(root){
"use strict";
const e=typeof module!=="undefined"&&module.exports?require("./engine.js"):root.NecroEngine;
const {C,P,D,N}=e;
const LDV="Lim-D\u00fbl's Vault",GRASP="Praetor's Grasp",BETRAYAL="Mnemonic Betrayal",PICKS={Intuition:3,"Gifts Ungiven":4};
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
// ---- The opponents' real cards: s.opp = three of {name, lib (top first), hand, grave}. Only play.js knows them; s.ops[i] is always lib.length.
const mixed=(a,g)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random(g)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function seat(s,rivals,seed,foe,race){   // rivals = three decks {commanders, cards:[[name, l|s|p]]}
  const g={seed:(seed^0x5bd1e995)|0};
  s.opp=rivals.map((r,i)=>{
    const combo=race&&!i?["Thassa's Oracle",C,P]:[],has=i?[]:[].concat(foe||[]),deck=mixed(r.cards.filter(([n])=>!has.includes(n)&&!combo.includes(n)),g);        // the counterspells sit with the first one
    const lib=deck.splice(0,race&&!i?s.ops[1]:s.ops[i]).map(x=>x[0]),hand=[...has,...deck.splice(0,Math.max(0,s.hands[i]-has.length)).map(x=>x[0])];
    if(race&&!i) lib.length=0;            // exiled by their Consultation
    s.ops[i]=lib.length;
    // What is left was played or milled before: early spells and fetchlands are in the graveyard, other permanents on the battlefield.
    return {name:r.commanders.map(n=>n.split(/,| \/\//)[0]).join(" + "),lib,hand,grave:deck.filter(([n,k],j)=>k==="s"||e.fetchTypes[n]||j>=s.turn+2).map(x=>x[0]).concat(race&&!i?[C]:[])};
  });
  s.loot=s.opp.reduce((k,o)=>k+o.grave.length,0);
}
function sync(s,t,m){                    // after a step the engine only has new counts: move the real cards to match
  if(!t.opp) return t;
  t.opp=t.opp.map((o,i)=>{
    let {lib,hand,grave}=o,k=lib.length-t.ops[i];
    if(t.wheel) {grave=[...grave,...hand];hand=lib.slice(0,k);}
    else if(k>0) {
      const drew=Math.min(k,Math.max(0,t.hands[i]-s.hands[i]));
      if(drew) hand=[...hand,...lib.slice(0,drew)];
      if(k>drew) grave=[...grave,...lib.slice(drew,k)];
    }
    if(k>0) lib=lib.slice(k);
    if(!i&&m.kind==="foe") {hand=hand.slice();cut(hand,m.n);grave=[...grave,m.n];}
    const back=(t.returned||[]).filter(x=>x.who===i).map(x=>x.n);
    return {...o,lib,hand,grave:back.length?[...grave,...back]:grave};
  });
  delete t.wheel;delete t.returned;
  t.loot=t.opp.reduce((k,o)=>k+o.grave.length,0);
  return t;
}
function start(p,seed,rivals){const s=e.initial(p,true);if(p.kind==="before"||p.kind==="naus")s.picked=false;s.seed=seed|0;s.adn=false;s.triggers=true;s.full=s.ops.map((k,i)=>k+s.hands[i]);if(rivals)seat(s,rivals,s.seed,p.foe,p.race);return settle(s);}
function draw(s,k){for(const n of s.top.slice(0,k)){cut(s.library,n);s.hand.push(n);}s.top=s.top.slice(k);}

function moves(s){
  if(s.win||s.lost) return [];
  if(s.vault) return [{kind:"vault",n:LDV},...(s.life>1?[{kind:"vault",n:LDV,more:true}]:[])];
  if(s.brain) return [{kind:"brain",n:"Brainstorm"}];
  if(s.dig) return [{kind:"dig",n:P,take:true},{kind:"dig",n:P},{kind:"dig",n:P,all:true},...s.library.slice().sort().map(name=>({kind:"dig",n:P,name}))];
  if(s.adn) return [{kind:"adn",n:"Ad Nauseam",more:true},{kind:"adn",n:"Ad Nauseam",more:false}];
  const q=s.stack.at(-1);
  let out=[];
  if(s.race&&!q) out.push({kind:"theirs",n:"Thassa's Oracle"});           // let their trigger resolve
  if(s.main&&(s.extra||s.picked===false)&&!q&&(s.life>1&&(e.has(s,N)||e.has(s,D))||s.down.length)) out.push({kind:"pickup",n:e.has(s,D)&&!e.has(s,N)?D:N});
  if(s.foe?.length&&e.reply(s)) out=[];            // the opponent answers before this spell can resolve
  else if(q){
    if(q.spell&&q.n===GRASP&&s.opp) {
      out=s.opp.flatMap((o,whose)=>[...new Set(o.lib)].filter(n=>e.costs[n]||e.isLand(n)).map(find=>({kind:"resolve",n:GRASP,hand:true,whose,find})));   // only cards the trainer can play
      if(!out.length) out=[{kind:"resolve",n:GRASP,hand:true}];
    }
    else if(q.spell&&q.n===BETRAYAL&&s.opp) out=[{kind:"resolve",n:BETRAYAL,hand:true}];
    else if(q.spell&&e.byHand.includes(q.n)) out=[{kind:"resolve",n:q.n,hand:true,...(PICKS[q.n]?{pick:Math.min(PICKS[q.n],s.library.length)}:{})}];
    else if(q.spell&&q.n===P) out=[{kind:"resolve",n:P,dig:true}];
    else if(q.spell&&q.n===C&&!q.kind?.startsWith("storm"))
      out=[{kind:"resolve",n:q.n,all:true},...s.library.slice().sort().map(name=>({kind:"resolve",n:q.n,name}))];
    else if(q.n==="Ad Nauseam"&&q.spell) out=[{kind:"resolve",n:q.n,...(s.top.length?{find:s.top[0],adn:true}:{})}];
    else {
      for(const m of e.moves(s,false)){ if(m.kind!=="resolve"&&m.kind!=="decline") break; out.push(m); }
      if(out.some(m=>m.to)&&s.stack.find(x=>x.id===q.on)?.n==="Mental Misstep") out=out.filter(m=>m.to);
      if(q.n==="Gamble"){
        const finds=[...new Set(out.map(m=>m.find).filter(Boolean))];
        out=(finds.length?finds:[undefined]).map(find=>({kind:"resolve",n:"Gamble",...(find?{find}:{}),gamble:true}));
      } else if((e.tutors.includes(q.n)||q.n==="Crop Rotation")&&out.some(m=>m.find)) out=out.filter(m=>m.find);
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
  for(const m of e.moves(s,true)) if(!["resolve","decline","pickup"].includes(m.kind)) out.push(m.kind==="necro"?{kind:"necro",n:N}:m);
  return out;
}
const enchantment=n=>e.permanent(n)&&!e.isArtifact(n)&&!e.isCreature(n);

function apply(s,m){
  const seed={seed:s.seed};
  const rnd=()=>random(seed);
  let x=m;
  if(m.kind==="necro"){                  // k life: the top k cards, face down
    let t=s;for(let i=0;i<(m.k||1);i++) t=settle(e.applyMove(t,{kind:"necro",n:N,take:t.top.slice(0,1)}));
    t.seed=s.seed;return t;
  }
  if(m.name){
    const i=s.top.indexOf(m.name);
    x=m.n===C&&i<6?{kind:"resolve",n:m.n,all:true}:{kind:"resolve",n:m.n,find:m.name,skip:s.top.slice(0,i)};
  } else if(m.gamble){
    const pool=s.hand.concat(m.find?[m.find]:[]);
    x={kind:"resolve",n:"Gamble",...(m.find?{find:m.find}:{}),...(pool.length?{discard:pool[Math.floor(rnd()*pool.length)]}:{})};
  }
  const t=e.applyMove(s,x);
  t.seed=seed.seed;
  if(m.adn) {t.adn=!t.lost&&t.library.length>0;full(t);}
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
      for(const i of [0,1,2]) if(s.ops[i]>=count) e.foeDrew(t,i,count); else e.foeLoses(t,i);
      draw(t,count);t.wheel=true;
    }
  }
  return settle(t);
}
// Before Ad Nauseam: once the last reveal is done the pile is known, and the solver looks at it.
function full(t){if(t.away&&!t.adn&&!t.lost&&!t.stack.some(q=>q.n==="Ad Nauseam")) t.picked=true;}
function reveal(s,more){                 // Ad Nauseam, one card at a time
  const t={...s,adn:more,library:s.library.slice(),hand:s.hand.slice(),top:s.top.slice()};
  if(more){const n=t.top[0];draw(t,1);t.life-=e.mv(n);if(t.life<=0)t.lost=true;if(!t.library.length||t.lost)t.adn=false;}
  full(t);
  return t;
}
// Tainted Pact: exile the top card, then keep it or go on. No card is named, and with no two equal names it can exile everything.
function dig(s,m){
  const t={...s,library:s.library.slice(),hand:s.hand.slice(),top:s.top.slice()};
  const next=()=>{t.dig=t.top.shift()||null;if(t.dig)cut(t.library,t.dig);};
  if(m.take){t.hand.push(t.dig);t.dig=null;}
  else if(m.all){t.library=[];t.top=[];t.dig=null;}
  else if(m.name){while(t.dig!==m.name)next();}
  else next();
  return t;
}
function pact(s){                        // the spell itself resolves as usual; the library is put back and dug into card by card
  const t=e.applyMove(s,{kind:"resolve",n:P,all:true});
  return dig({...t,library:s.library,top:s.top},{});
}
// Spells whose outcome is the real library: the engine pays for them and moves them, the effect happens here.
function byHand(s,m){
  const t=e.applyMove(s,{kind:"resolve",n:m.n});t.gaps=s.gaps.slice();t.seed=s.seed;
  const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random(t)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const take=k=>{if(k>t.library.length)t.lost=true;draw(t,k);};
  if(m.n===GRASP&&!m.find){} else if(m.n===GRASP){
    const o=t.opp[m.whose],lib=mix(o.lib);cut(lib,m.find);
    t.opp=t.opp.map((x,i)=>i===m.whose?{...x,lib}:x);t.ops[m.whose]--;
    t.lent.push({n:m.find,who:m.whose,from:"grasp"});
  } else if(m.n===BETRAYAL){
    t.opp.forEach((o,who)=>o.grave.forEach(n=>t.lent.push({n,who,from:"betrayal"})));
    t.opp=t.opp.map(o=>({...o,grave:[]}));
  } else if(m.pick){                     // the opponent picks at random
    const got=mix(m.names||mix(t.library).slice(0,m.pick)),keep=m.n==="Intuition"?1:Math.max(0,got.length-2);
    got.forEach((n,i)=>{cut(t.library,n);if(i<keep)t.hand.push(n);else e.bury(t,n);});t.top=[];
  } else if(m.n===LDV) t.vault=t.top.slice(0,5);
  else if(m.n==="Brainstorm"){take(3);t.brain=!t.lost;}
  else if(m.n==="Hex Magic"){const k=t.hand.length;t.playable.push(...t.hand);t.hex=t.hand;t.hand=[];take(k);}
  else if(m.n==="Peer into the Abyss"){take(Math.ceil(t.library.length/2));t.life-=Math.ceil(t.life/2);if(t.life<=0)t.lost=true;}
  else if(m.n==="Timetwister"){          // the spell itself is still on the stack until this is done
    const self=t.grave.lastIndexOf(m.n),rest=t.grave.filter((_,i)=>i!==self);
    t.library.push(...t.hand,...rest);t.grave=self<0?[]:[m.n];t.hand=[];t.top=[];settle(t);
    if(t.opp) {
      t.opp=t.opp.map(o=>{const all=mix([...o.lib,...o.hand,...o.grave]);return {...o,hand:all.slice(0,7),lib:all.slice(7),grave:[]};});
      t.ops=t.opp.map(o=>o.lib.length);
    } else t.ops=t.full.map(k=>k-7);
    t.hands=[7,7,7];for(const i of [0,1,2]) e.foeDrew(t,i,7);
    take(7);
  }
  return settle(t);
}
function vault(s,m){
  const t={...s,top:s.top.slice(),library:s.library.slice()};
  if(m.more){t.life--;t.top=[...t.top.slice(5),...t.vault];t.vault=t.top.slice(0,5);}
  else {t.top=(m.names||t.vault).slice();t.vault=null;settle(t);}
  return t;
}
function putBack(s,m){
  const t={...s,top:s.top.slice(),library:s.library.slice(),hand:s.hand.slice(),brain:false};
  for(const n of (m.names||t.hand.slice(0,2)).slice().reverse()){cut(t.hand,n);t.library.push(n);t.top.unshift(n);}
  return t;
}
const pickup=(s,k)=>{
  const least=s.down.length?0:1,most=e.has(s,N)||e.has(s,D)?s.life-1:0;
  const t=e.toEnd(s,s.top.slice(0,Math.max(least,Math.min(k??Math.max(1,s.life-8),most))));t.seed=s.seed;return t;
};
const step=(s,m)=>m.kind==="theirs"?{...s,lost:true,theirs:true}:sync(s,m.hand?byHand(s,m):m.kind==="vault"?vault(s,m):m.kind==="brain"?putBack(s,m):m.kind==="pickup"?pickup(s,m.k):m.kind==="adn"?reveal(s,m.more):m.kind==="dig"?dig(s,m):m.dig?pact(s):apply(s,m),m);

// Payments: hide the ones that are strictly worse (they leave less flexible mana).
function leftover(pool,pay){const r=pool.slice();for(const x of pay)cut(r,x);return r;}
const colours=x=>x==="C"?"":x;
function covers(a,b){                    // can every unit left in b be matched to one in a that makes at least its colours?
  if(a.length!==b.length) return false;
  const used=Array(a.length).fill(-1);
  const ok=(i,seen)=>{for(let j=0;j<a.length;j++) if(!seen[j]&&[...colours(b[i])].every(c=>c==="*"||a[j].includes(c))&&(!a[j].endsWith("*")||b[i].endsWith("*"))){
    seen[j]=1; if(used[j]<0||ok(used[j],seen)){used[j]=i;return true;}} return false;};
  return b.every((_,i)=>ok(i,[]));
}
function bestPays(pool,list){
  const left=list.map(p=>leftover(pool,p));
  return list.filter((_,i)=>!left.some((l,j)=>j!==i&&covers(l,left[i])&&(!covers(left[i],l)||j<i)));
}
// The same Necropotence board, earlier: main phase, Necropotence still in hand, its mana untapped, the pile back in the library.
function rewind(b,names){
  const no=names.indexOf(N),was=[...b.before,...(b.paid||[])],paid=(b.paid||[]).map(i=>names[i]),drew=b.hand.filter(i=>!b.before.includes(i));
  const {verdict,line,reason,random,level,before,paid:_,...r}=b;
  return {...r,id:b.id+"+before",kind:"before",hand:[...was,no],graveyard:b.graveyard.filter(i=>!(b.paid||[]).includes(i)),library:[...b.library,...drew],
    life:b.life+drew.length,storm:Math.max(0,(b.storm||0)-1-paid.length),rograkh:b.rograkh||paid.includes("Culling the Weak"),
    permanents:b.permanents.filter(x=>x.name!==N).map(x=>({...x,tapped:x.tapped&&["Mana Vault","Grim Monolith"].includes(x.name)}))};
}
const api={start,shuffle:settle,rewind,moves,step,bestPays,enchantment};
if(typeof module!=="undefined"&&module.exports) module.exports=api; else root.NecroPlay=api;
})(typeof globalThis!=="undefined"?globalThis:this);
