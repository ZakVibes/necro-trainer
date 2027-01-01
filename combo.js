(function(root){const module={exports:{}},require=()=>root.NecroEngine;
"use strict";
const e=require("./engine");
const {L,F,B,W,V,X,D,G,R,S,O,N}=e;
const wheel=["Wheel of Fortune","Windfall"];
const total=a=>a.reduce((x,y)=>x+y,0);
const has=(s,n)=>s.hand.includes(n) || s.playable.includes(n) || e.has(s,B) && s.grave.includes(n);
const ready=s=>s.main || s.flash || e.has(s,V);
const node=(parent,move)=>({parent,move,s:e.applyMove(parent.s,move),depth:parent.depth+1});
function lineOf(n) {
  const line=[];
  while(n.move) {line.push(n.move); n=n.parent;}
  return line.reverse();
}
// Guided witness builder. Every action comes from the engine, including
// escape fuel, the selected mana units and the storm allocation. Failure
// here conveys no information about the existence of a winning line.
function finish(root,deadline) {
  const wheels=deckThem(root,deadline);
  if(wheels && wheels.line.at(-1).kind!=="pass" && wheels.line.length<30) return wheels;
  const own=oracle(root,deadline);
  if(!own) return wheels;
  return wheels && wheels.line.at(-1).kind!=="pass" && wheels.line.length<=own.line.length ? wheels : own;
}
// The most cards that may be left when we cast Oracle: its trigger allows as many as our devotion to blue, and with
// Necropotence out we can pay life to exile the rest while the trigger waits.
const slack=s=>e.devotion(s)+(e.has(s,O)?0:2)+(e.has(s,N)?Math.max(0,s.life-1):0);
// Mill our whole library with Brain Freeze and cast Thassa's Oracle. Oracle is a creature, so outside a main phase it
// needs Borne Upon a Wind first (Valley Floodcaller doesn't help it). Borne draws, so it comes before the last mill.
function oracle(root,deadline) {
  const s=root.s;
  if(e.has(s,D) || s.will || s.pact || e.has(s,X) || s.foe?.length || s.stack.some(q=>!e.waits(q)) || !(ready(s) || has(s,W))) return null;
  if(e.has(s,B)) {
    if(!has(s,F) || !(has(s,O) || e.mayFind(s,O) || s.pool?.includes(O))) return null;
  // Without Breach there is one Brain Freeze at most: it and the life we have must be enough.
  } else if(!has(s,O) || !(s.main || s.flash || has(s,W)) || e.size(s)>slack(s)+(has(s,F)?3*(s.storm+2):0)) return null;
  const tops=["Vampiric Tutor","Mystical Tutor","Imperial Seal"],toHand=["Demonic Tutor","Demonic Counsel","Diabolic Intent"];
  const probe="Gitaxian Probe",keep=new Set([F,L,O,W,probe,...tops,...toHand]);
  let at;
  const top=()=>at.s.stack.at(-1),busy=()=>top() && !e.waits(top());
  const go=m=>{const n=node(at,m);if(n.s.lost || n.s.gaps.length>at.s.gaps.length) return false;at=n;return true;};
  function settle(find) {
    for(let i=0;busy() && i<9;i++) {
      const all=[...e.moves(at.s,true)].filter(m=>m.kind==="resolve" || m.kind==="decline");
      const m=find && all.some(x=>x.find)?all.find(x=>x.find===find):all[0];
      if(!m || !go(m)) return false;
    }
    return !busy();
  }
  // Escape with cards the plan doesn't need. Blanks go late: exiling one loses track of the others.
  function fuel(m) {
    if(!m.fuel) return m;
    const left=at.s.grave.slice();left.splice(left.indexOf(m.n),1);
    const worth=n=>n===e.blank?5:keep.has(n)?9:0;
    return {...m,fuel:left.sort((a,b)=>worth(a)-worth(b)).slice(0,3).sort()};
  }
  const price=m=>m.pay.reduce((k,c)=>k+(c==="C"?0:c.includes("U")?3:c.includes("B")?2:1),0)+(m.life || 0)*2+(m.sac?4:0);
  function cast(n,target) {
    for(let i=0;i<12;i++) {
      const all=[...e.moves(at.s,true)];
      const c=all.filter(m=>m.kind==="cast" && m.n===n && (target===undefined || m.target===target)).sort((a,b)=>price(a)-price(b))[0];
      if(c) return go(fuel(c));
      if(!has(at.s,n)) return false;
      const tap=all.find(m=>["tap","treasure","drum","mantle","guide"].includes(m.kind) && (m.life || 0)<at.s.life-1);
      if(tap) {if(!go(tap)) return false;continue;}
      const led=e.has(at.s,B) && all.find(m=>m.kind==="led" && m.c===(tops.includes(n) && n!=="Mystical Tutor" || toHand.includes(n)?"B":"U"));
      if(led) {if(!go(led)) return false;continue;}
      const rock=n!==L && all.find(m=>m.kind==="cast" && m.n===L);
      if(!rock || !go(fuel(rock)) || !settle()) return false;
    }
    return false;
  }
  let spare=false;                       // stop milling once life can deal with the rest
  const goal=()=>spare && has(at.s,O)?slack(at.s):0;
  function mill() {
    for(let i=0;i<8 && e.size(at.s)>goal();i++) {
      if(!cast(F,0)) return false;
      while(top()?.kind==="storm" || top()?.kind==="allocate") {
        const q=top(),need=Math.ceil((e.size(at.s)-goal())/3),self=Math.max(0,Math.min(q.count,need));
        // The last packet named resolves first; what we don't need goes at an opponent.
        const want=q.count>self?{target:1,copies:q.count-self}:{target:0,copies:self};
        const m=[...e.moves(at.s,false,{kind:"resolve",n:F,...want})].find(x=>x.target===want.target && x.copies===want.copies);
        if(!m || !go(m)) return false;
      }
      while(e.size(at.s)>goal() && busy()) if(!go([...e.moves(at.s,true)].find(m=>m.kind==="resolve"))) return false;
    }
    return e.size(at.s)<=goal();
  }
  // Borne may have drawn Oracle unseen: once LED discards the hand, a full mill shows it either way.
  function show() {
    if(has(at.s,O)) return true;
    if(!at.s.pool || !at.s.hand.includes(e.blank)) return false;
    if(!e.has(at.s,L)) {const m=[...e.moves(at.s,true)].find(x=>x.kind==="cast" && x.n===L);if(!m || !go(fuel(m)) || !settle()) return false;}
    const m=[...e.moves(at.s,true)].find(x=>x.kind==="led" && x.c==="U");
    return !!m && go(m) && has(at.s,O);
  }
  const tutor=(t,n)=>has(at.s,t) && cast(t) && settle(n);
  const plans=[];
  if(s.main || s.flash) plans.push(()=>true);
  if(!s.flash) {
    const borne=()=>cast(W) && settle();
    if(has(s,W)) {
      plans.push(borne);
      for(const t of tops) if(t!=="Mystical Tutor" && has(s,t) && !has(s,O)) plans.push(()=>tutor(t,O) && borne());
    } else if(e.mayFind(s,W)) {
      for(const t of toHand) if(has(s,t)) plans.push(()=>tutor(t,W) && borne());
      for(const t of tops) if(has(s,t) && has(s,probe)) plans.push(()=>tutor(t,W) && cast(probe) && settle() && has(at.s,W) && borne());
    }
  }
  let best=null;
  for(const plan of plans) for(spare of [true,false]) {
    if(performance.now()>deadline) break;
    at=root;
    if(!plan() || !mill() || !show()) continue;
    if(!at.s.flash) {let i=0;while(top() && i++<99) if(!go([...e.moves(at.s,true)].find(m=>m.kind==="resolve"))) break;if(top()) continue;}
    if(!cast(O)) continue;
    for(let i=0;i<99 && !at.s.win;i++) {
      const pay=top()?.kind==="oracle" && e.size(at.s)>e.devotion(at.s);
      const m=[...e.moves(at.s,true)].find(x=>x.kind===(pay?"necro":"resolve"));
      if(!m || !go(m)) break;
    }
    if(!at.s.win?.includes(O)) continue;
    const line=lineOf(at);
    if(!best || line.length<best.line.length) best={line};
  }
  return best;
}
function deckThem(root,deadline) {
  let current=root;
  const find=(filter)=> {
    for(const m of e.moves(current.s,true)) if(filter(m)) return m;
  };
  function play(filter) {
    let m=find(filter);
    if(!m) return false;
    if(!m.gy && e.mayBury(current.s,m)) m={...m,gy:true};      // Breach is out: a dead commander is fuel
    current=node(current,m);
    return !current.s.lost;
  }
  const is=(kind,n)=>m=>m.kind===kind && m.n===n;
  const cast=n=>play(is("cast",n));
  const tutors=["Demonic Tutor","Demonic Counsel","Diabolic Intent","Beseech the Mirror","Gamble"];
  const tops=["Mystical Tutor","Scheming Symmetry","Vampiric Tutor","Imperial Seal"];
  const canTutor=s=>tutors.some(n=>has(s,n)) || e.has(s,"Wishclaw Talisman") ||
    tops.some(n=>has(s,n));                // drawn with Borne or Probe, or milled by our own Freeze
  // On our own turn Necropotence exiles what LED discards, so a wheel in hand is not safe there.
  const safe=(s,n)=>has(s,n) && !(e.has(s,N) && s.main && s.hand.includes(n));
  const goal=s=>wheel.find(n=>safe(s,n)) || (canTutor(s)?wheel.find(n=>e.mayFind(s,n)):null) || wheel.find(n=>has(s,n));
  // If a wheel is still in the library, fetch it before a partial self-mill
  // hides its location. Keep the spell on the stack while cracking LED if
  // necessary. All changes are on a temporary branch until the tutor works.
  function fetchWheel() {
    const s=current.s, wanted=goal(s);
    if(!wanted || has(s,wanted) || !e.mayFind(s,wanted) || e.size(s)<8) return false;
    const start=current;
    const list=[...tutors,"Wishclaw Talisman"];
    for(const tutor of e.has(s,N) && s.main?[...tops,...list]:[...list,...tops]) {
      current=start;
      if(tutor==="Wishclaw Talisman") {
        if(!play(is("wish",tutor))) continue;
      } else {
        if(!has(s,tutor) || tutor==="Gamble" && s.hand.length && !s.lucky) continue;
        if(!cast(tutor)) {
          if(!e.has(current.s,L) && !cast(L)) continue;
          if(current.s.stack.at(-1)?.kind==="cast" && !resolve()) continue;
          if(!led(tutor==="Mystical Tutor"?"U":"B") || !cast(tutor)) continue;
        }
      }
      if(!play(m=>m.kind==="resolve" && m.find===wanted)) continue;
      if(has(current.s,wanted)) return true;
      if(tops.includes(tutor)) {
        if(e.has(s,N) && s.main) {
          const drawn=current;
          if(millWheel(wanted)) return true;
          current=drawn;
        }
        if(cast("Gitaxian Probe") && resolve() && has(current.s,wanted)) return true;
        if(!has(current.s,W)) {if(millWheel(wanted)) return true;continue;}
        if(!cast(W)) {
          if(!e.has(current.s,L) && (!cast(L) || !resolve())) continue;
          if(!led("U") || !cast(W)) continue;
        }
        if(resolve() && has(current.s,wanted)) return true;
      }
      if(current.s.stack.at(-1)?.kind==="free" && play(is("decline",wanted))) return true;
    }
    current=start;
    return false;
  }
  // The wheel is on top of our library: Freeze ourselves, and Breach casts it from the graveyard.
  function millWheel(wanted) {
    if(e.size(current.s)<10) return false;
    const freeze=m=>m.kind==="cast" && m.n===F && m.target===0;
    if(!play(freeze)) {
      if(!e.has(current.s,L) && (!cast(L) || !resolve())) return false;
      if(!led("U") || !play(freeze)) return false;
    }
    while(["storm","allocate"].includes(current.s.stack.at(-1)?.kind)) {
      const s=current.s,q=s.stack.at(-1),self=Math.min(q.count,Math.floor((e.size(s)-7)/3)-1,8);
      const want=self>0 && q.count<=self?{target:0,copies:q.count}:{target:1+s.ops.indexOf(Math.max(...s.ops)),copies:q.count-Math.max(0,self)};
      const m=[...e.moves(s,false,{kind:"resolve",n:F,...want})].find(x=>x.target===want.target && x.copies===want.copies);
      if(!m) return false;
      current=node(current,m);
    }
    for(let i=0;i<40 && current.s.stack.length && !e.waits(current.s.stack.at(-1));i++) if(!resolve()) return false;
    return has(current.s,wanted) && e.size(current.s)>=7;
  }
  const resolve=()=>play(m=>m.kind==="resolve");
  const led=c=>play(m=>m.kind==="led" && m.c===c);
  function mana() {
    return play(m=>["tap","treasure","guide","drum","mantle"].includes(m.kind) &&
      (m.c?.includes("U") || m.kind==="guide" || m.c?.includes("C")));
  }
  function lock(target) {
    // Split copies into packets. The last one resolves first. Allocate
    // enough self-mill for another pair of escapes before excess opponent
    // mill. Reserve seven cards whenever a wheel is already available.
    const s=current.s, q=s.stack.at(-1);
    if(q?.kind!=="storm") return true;
    const ops=s.ops.slice();
    if(target) ops[target-1]=Math.max(0,ops[target-1]-3);
    const wanted=goal(s);
    const visible=wheel.some(n=>has(s,n));
    const reserve=visible?7:wanted?8:0;
    const safe=Math.max(0,e.size(s)-reserve);
    const grave=s.grave.filter(n=>![L,F,...wheel].includes(n)).length;
    // Work backwards. Each additional Freeze costs three cards, and each
    // new LED costs another three. Reserve the wheel's own three cards and
    // one last LED if the current floating mana will not pay for it. Copies
    // can be split across opponents, but each needs ceil(library/3) effects.
    const remaining=total(ops.map(n=>Math.ceil(n/3)));
    let future=0, capacity=q.count;
    while(capacity<remaining && future<16) {
      future++;
      capacity+=s.storm+2*future;
    }
    const finalCost=visible?3:0;
    const needsLED=visible && (future>0 || s.mana.length<3);
    const ledCost=needsLED && !e.has(s,L)?3:0;
    const futureCost=6*future;
    const discarded=e.has(s,L)?s.hand.filter(n=>![F,L,...wheel].includes(n)).length:0;
    const deficit=Math.max(0,futureCost+finalCost+ledCost-grave-discarded);
    const needed=Math.ceil(deficit/3);
    const allowed=reserve?Math.floor(safe/3):Math.ceil(safe/3);
    let self=Math.min(q.count,needed,allowed);
    if(!target) self=Math.max(0,self-1);
    const packets=[];
    let left=q.count-self;
    for(let i=0;i<3 && left;i++) {
      const k=Math.min(left,Math.ceil(ops[i]/3));
      if(k) packets.push({target:i+1,copies:k});
      left-=k;
    }
    if(left) {
      if(packets.length) packets[0].copies+=left;
      else packets.push({target:1,copies:left});
    }
    if(self) packets.push({target:0,copies:self});
    for(const packet of packets) {
      const want={kind:"resolve",n:F,...packet};
      // The fast generator samples packet sizes. The full engine allows
      // any positive packet up to the number of unallocated copies.
      const m=Array.from(e.moves(current.s,false,want)).find(x=>x.target===packet.target && x.copies===packet.copies);
      if(!m) return false;
      current=node(current,m);
    }
    return true;
  }
  function serve() {
    const s=current.s;
    const q=s.stack.at(-1);
    if(e.waits(q)) return true;
    if(q?.kind==="storm" || q?.kind==="allocate") return false;
    return !q || resolve();
  }
  const s=root.s;
  if(!ready(s) || !e.has(s,B) || e.has(s,D) || s.will || e.has(s,X) ||
     !has(s,F) || !(has(s,L) || e.has(s,L)) ||
     s.stack.some(q=>!e.waits(q))) return null;
  for(let i=0;i<160 && performance.now()<deadline;i++) {
    const t=current.s;
    if(t.win) return {line:lineOf(current)};
    const q=t.stack.at(-1);
    if(q && !e.waits(q)) {
      if(!serve()) return null;
      continue;
    }
    if(e.decked(t)) {
      if(e.size(t)>=7) {
        if(fetchWheel()) continue;
        const w=wheel.find(n=>has(t,n));
        if(w) {
          if(cast(w)) continue;
          if(e.has(t,L) && led(w==="Windfall"?"U":"R")) continue;
          if(has(t,L) && cast(L)) continue;
          if(mana()) continue;
        }
      }
      if(q) {if(!resolve()) return null;continue;}
      const proof=e.wheelImpossible(t);
      if(play(is("pass","deck-out"))) return {line:lineOf(current),proof};
      return null;
    }
    if(fetchWheel()) continue;
    if(!e.has(t,L) && !t.mana.some(c=>c.includes("U"))) {
      if(cast(L)) continue;
      if(!has(t,L)) return null;
    }
    // A first Freeze can be paid from floating mana, keeping LED in play.
    // Otherwise discard the hand to LED and escape Freeze above any
    // Necropotence triggers. Resolving the original returns it to the yard.
    const target=t.grave.length<8 && e.size(t)>10 && t.storm<4 ? 0 :
      1+t.ops.indexOf(Math.max(...t.ops));
    const freeze=m=>m.kind==="cast" && m.n===F && m.target===target;
    if(play(freeze)) {
      if(!lock(target)) return null;
      continue;
    }
    if(e.has(t,L) && led("U")) continue;
    if(has(t,L) && cast(L)) continue;
    if(mana()) continue;
    if(q && resolve()) continue;
    return null;
  }
  return null;
}

const targets=[B,L,F];
const setupCards=new Set([B,L,F,W,V,G,"Sol Ring","Mana Vault","Grim Monolith","Lotus Petal","Mox Opal",
  "Mox Diamond","Mox Amber","Chrome Mox","Arcane Signet","Fellwar Stone","Springleaf Drum",
  "Paradise Mantle","Talisman of Dominance","Vexing Bauble","Chromatic Star","Dark Ritual",
  "Cabal Ritual","Culling the Weak","Infernal Plunge","Rain of Filth","Seething Song","Pyretic Ritual",
  "Rite of Flame","Gitaxian Probe","Demonic Tutor","Demonic Counsel","Diabolic Intent","Beseech the Mirror",
  "Wishclaw Talisman","Gamble","Mystical Tutor","Vampiric Tutor","Imperial Seal","Scheming Symmetry","An Offer You Can't Refuse","Chain of Vapor","Jeska's Will","Simian Spirit Guide"]);
const isCombo=(s,n)=>has(s,n) || e.has(s,n) || s.stack.some(x=>x.n===n && (x.spell || x.kind==="free"));
function progress(s,balanced) {
  const castable=targets.filter(n=>isCombo(s,n)).length;
  const active=e.has(s,B);
  const mana=s.mana.length;
  const pool=s.mana;
  const sources=s.board.filter(n=>!s.tapped.includes(n) && (e.manaSource(s,n) ||
    ["Mox Opal","Mox Amber","Springleaf Drum","Treasure"].includes(n)));
  const stack=s.stack.at(-1);
  const potential=ready(s)?1:0;
  const cards=[...s.hand,...s.playable,...(active?s.grave:[])];
  const wheelReady=wheel.some(n=>cards.includes(n));
  const search=cards.filter(n=>e.tutors.includes(n) && !e.topTutors.includes(n)).length;
  const tutorsOnStack=s.stack.some(q=>e.tutors.includes(q.n) && (q.n!=="Wishclaw Talisman" || q.kind==="wish"));
  const future=(s.top.some(n=>targets.includes(n)) || targets.includes(s.next)) && (cards.some(n=>[W,"Gitaxian Probe",X,"Chromatic Star"].includes(n)) || cards.includes("Jeska's Will") && s.board.some(x=>e.cmd.includes(x)));
  const shortage=targets.some(n=>!isCombo(s,n) && !e.mayFind(s,n));
  const manaHalf=pool.some(c=>c.includes("R"))+pool.some(c=>c.includes("B"))+pool.some(c=>c.includes("U"));
  const keyMana=Number(pool.some(c=>c.includes("B")) && search>0)*6+Number(pool.some(c=>c.includes("R")) && !active)*5;
  const lock=e.has(s,D)?1:0;
  return castable*48+potential*40+Number(active)*44+Number(e.has(s,L))*18+Number(wheelReady)*9+Math.min(10,mana+sources.length)*6+
    manaHalf*2+keyMana+Number(tutorsOnStack)*49+Math.min(2,search)*5+Math.min(10,s.grave.length)*1.5+
    Math.min(s.storm,12)*1.5+Number(e.has(s,"Wishclaw Talisman"))*17+Number(e.has(s,G))*4-
    lock*55-Number(e.has(s,X))*18-(e.waits(stack)?0:s.stack.length*2)+(balanced?Number(future)*36-Number(shortage)*85:0);
}
function options(s,balanced,moves=e.moves) {
  const q=s.stack.at(-1), missing=targets.filter(n=>!isCombo(s,n));
  const list=[];
  for(const m of moves(s,true)) {
      if(e.idle(s,m)) continue;
    const n=m.n;
    let rank=0;
    if(m.kind==="resolve") {
      if(m.find && missing.includes(m.find)) rank=100;
      else if(m.find && wheel.includes(m.find) && !missing.length) rank=92;
      else if(m.find && setupCards.has(m.find)) rank=45;
      else if(m.find) continue;
      else if(m.use) rank=50-Number(setupCards.has(m.use))*20+Number(e.color(m.use).includes("B"))*3;
      else if(m.all || m.refill) continue;
      else if(m.take?.length) rank=60+m.take.filter(x=>missing.includes(x)).length*15;
      else if(m.kind==="resolve") rank=65;
    } else if(m.kind==="foe") rank=65;
    else if(m.kind==="cast") {
      if(m.from==="free") rank=95;
      else if(q?.foe && m.on) rank=s.stack.find(x=>x.id===m.on)?.foe?100:0;
      else if(m.aim && n==="An Offer You Can't Refuse") rank=85;
      else if(m.aim && !m.pay.length && s.hand.includes("An Offer You Can't Refuse")) rank=40;
      else if(q && !e.waits(q)) continue;
      else if(!setupCards.has(n)) continue;
      else if(n===B || n===L || n===W || n===V) rank=90;
      else if(n===F) rank=e.has(s,B) && !isCombo(s,L)?36:0;
      else if(n==="Chain of Vapor") rank=m.target===D || m.target===X?105:s.tapped.includes(m.target)?49:0;
      else if(n==="Rain of Filth") rank=66;
      else if(n==="Gamble" && !s.lucky && s.hand.length>1) continue;
      else if(!balanced && e.topTutors.includes(n)) continue;
      else if(e.tutors.includes(n)) rank=80;
      else if(n==="Grim Monolith" || n==="Mana Vault" || n==="Sol Ring") rank=68;
      else if(n==="Culling the Weak" || n==="Dark Ritual") rank=82;
      // Jeska's Will gets the piece a tutor put on top.
      else if(n==="Jeska's Will" && balanced && m.mode==="both" && missing.some(x=>s.top.includes(x))) rank=89;
      else if(n==="Gitaxian Probe") rank=55;
      else rank=62;
    } else if(m.kind==="led") {
      if(e.has(s,B) && s.stack.some(q=>e.tutors.includes(q.n))) rank=80;
    } else if(m.kind==="wish" || m.kind==="guide" || m.kind==="rain") rank=85;
    else if(["tap","treasure","drum","mantle","tower"].includes(m.kind)) rank=72;
    else if(m.kind==="draw" || m.kind==="star") rank=55;
    else if(m.kind==="station" && m.target===0 && m.sac!==G) rank=39;
    else if(m.kind==="equip") rank=30;
    if(rank) list.push({m,rank});
  }
  list.sort((a,b)=>b.rank-a.rank);
  const seen=new Map(), result=[];
  for(const x of list) {
    const m=x.m,k=m.kind+(m.find || m.n)+(m.target || "");
    const count=seen.get(k)||0;
    if(count>=2) continue;
    seen.set(k,count+1);
    result.push(x);
    if(result.length===(balanced?20:16)) break;
  }
  return result;
}
// A small beam keeps different ways to reach the combo. All choices and
// cutoffs here are heuristic, and this function can only return a witness.
function setup(p,lucky,deadline,key,stats,balanced=false) {
  const s=e.initial(p,lucky);
  let beam=[{s,depth:0}], best=null;
  const seen=new Set();
  for(let depth=0;depth<26 && beam.length && performance.now()<deadline;depth++) {
    const pending=[];
    for(const parent of beam) {
      if(performance.now()>=deadline) break;
      const state=parent.s;
      stats.nodes++;
      const finished=finish(parent,deadline);
      if(finished) {
        if(!best || finished.line.length<best.line.length || finished.line.at(-1).n!=="deck-out" &&
           best.line.at(-1).n==="deck-out") best=finished;
        if(finished.line.at(-1).n!=="deck-out" || finished.proof) return best;
      }
      for(const {m,rank} of options(state,balanced,stats.moves)) {
        const next=node(parent,m);
        if(next.s.lost || next.s.gaps.length>state.gaps.length) continue;
        const k=key(next.s);
        if(seen.has(k)) continue;
        seen.add(k);
        next.value=progress(next.s,balanced)+rank/9;
        pending.push(next);
      }
    }
    pending.sort((a,b)=>b.value-a.value);
    // Prevent twenty equivalent mana payments from crowding out a tutor
    // or a different route to a missing combo piece.
    const diversity=new Map();
    beam=[];
    for(const child of pending) {
      const t=child.s;
      const category=[targets.map(n=>Number(isCombo(t,n))).join(""),e.has(t,B),e.has(t,L),
        t.stack.at(-1)?.n,Math.min(t.mana.length,3),t.mana.some(c=>c.includes("B")),
        t.mana.some(c=>c.includes("R")),e.has(t,"Griselbrand")].join("/");
      const k=diversity.get(category)||0;
      if(k>=3) continue;
      diversity.set(category,k+1);beam.push(child);
      if(beam.length>=(balanced?44:32)) break;
    }
    if(best && depth>12) break;
  }
  return best;
}

// Short opening patterns for the two common tutor circuits. These are
// witness attempts only. They are keyed by cards, never by position id.
// The engine chooses and pays every cost. If a pattern stalls, the beam
// still gets the original state, including all alternate payments.
function opening(p,deadline) {
  let at={s:e.initial(p),depth:0};
  const start=at.s;
  if(!start.main || e.has(start,D) || e.has(start,X)) return null;
  const inHand=(...names)=>names.every(n=>start.hand.includes(n));
  const amber="Mox Amber",diamond="Mox Diamond",petal="Lotus Petal",tutor="Demonic Tutor";
  const intent="Diabolic Intent",mystic="Mystical Tutor";
  function move(kind,n,extra={}) {
    for(const m of e.moves(at.s,true)) {
      if(e.idle(at.s,m)) continue;
      if(m.kind!==kind || m.n!==n || !Object.entries(extra).every(([k,v])=>m[k]===v)) continue;
      at=node(at,m);
      return true;
    }
    return false;
  }
  const play=(n,find,extra)=>move("cast",n,extra) && move("resolve",n,find?{find}:{});
  const tap=n=>move("tap",n);
  const rock=n=>play(n) && tap(n);
  function imprint(n) {
    if(!move("cast",n)) return false;
    const choices=Array.from(e.moves(at.s,true)).filter(x=>x.kind==="resolve" && x.use &&
      !targets.includes(x.use) && ![W,V,"Cabal Ritual","Dark Ritual","Demonic Tutor","Diabolic Intent"].includes(x.use));
    const best=choices.find(m=>m.use==="Imperial Seal") || choices.find(m=>e.color(m.use).includes("B")) || choices[0];
    return !!best && move("resolve",n,{use:best.use}) && tap(n);
  }
  if(inHand(tutor,"Dark Ritual",diamond,"Chrome Mox","Cabal Ritual",petal) &&
     targets.every(n=>start.library.includes(n))) {
    if(imprint(diamond) && play("Dark Ritual") && play(tutor,B) && play(B) &&
      imprint("Chrome Mox") && rock(petal) && play("Cabal Ritual") && play(tutor,L) && play(tutor,F))
      return finish(at,deadline);
  }
  if(inHand(amber,intent,mystic,B,"Culling the Weak","Sol Ring","Mox Opal","Gitaxian Probe") &&
      e.has(start,S) && e.has(start,"Griselbrand")) {
    if(rock(amber) && play("Culling the Weak",null,{sac:"Griselbrand"}) && play(B) &&
      rock("Sol Ring") && rock("Mox Opal") && play(intent,L,{sac:S}) && play(mystic,F) && play("Gitaxian Probe"))
      return finish(at,deadline);
  }
  if(inHand(amber,intent,mystic,L,W,petal,diamond,"Rite of Flame") && e.has(start,"Griselbrand")) {
    if(rock(amber) && rock(petal) && play(intent,B) && imprint(diamond) &&
      play("Rite of Flame") && play(B) && play(L) && move("led",L,{c:"U"}) && play(mystic,F) && play(W))
      return finish(at,deadline);
  }
  return null;
}
module.exports={finish,oracle,slack,has,ready,node,lineOf,setup,opening};


root.NecroCombo=module.exports;})(globalThis);
