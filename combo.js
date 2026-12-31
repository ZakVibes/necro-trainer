(function(root){const module={exports:{}},require=()=>root.NecroEngine;
"use strict";
const e=require("./engine");
const {L,F,B,W,V,X,D,G,R,S}=e;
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
    tops.some(n=>has(s,n)) && (has(s,W) || has(s,"Gitaxian Probe"));
  const goal=s=>wheel.find(n=>has(s,n)) || (canTutor(s)?wheel.find(n=>e.mayFind(s,n)):null);
  // If a wheel is still in the library, fetch it before a partial self-mill
  // hides its location. Keep the spell on the stack while cracking LED if
  // necessary. All changes are on a temporary branch until the tutor works.
  function fetchWheel() {
    const s=current.s, wanted=goal(s);
    if(!wanted || has(s,wanted) || !e.mayFind(s,wanted) || e.size(s)<8) return false;
    const start=current;
    for(const tutor of [...tutors,"Wishclaw Talisman",...tops]) {
      current=start;
      if(tutor==="Wishclaw Talisman") {
        if(!play(is("wish",tutor))) continue;
      } else {
        if(!has(s,tutor) || tutor==="Gamble" && s.hand.length && !s.lucky) continue;
        if(tops.includes(tutor) && !has(s,W) && !has(s,"Gitaxian Probe")) continue;
        if(!cast(tutor)) {
          if(!e.has(current.s,L) && !cast(L)) continue;
          if(current.s.stack.at(-1)?.kind==="cast" && !resolve()) continue;
          if(!led(tutor==="Mystical Tutor"?"U":"B") || !cast(tutor)) continue;
        }
      }
      if(!play(m=>m.kind==="resolve" && m.find===wanted)) continue;
      if(has(current.s,wanted)) return true;
      if(tops.includes(tutor)) {
        if(cast("Gitaxian Probe") && resolve() && has(current.s,wanted)) return true;
        if(!has(current.s,W)) continue;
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
    if(q?.kind==="discard") return true;
    if(q?.kind==="storm" || q?.kind==="allocate") return false;
    return !q || resolve();
  }
  const s=root.s;
  if(!ready(s) || !e.has(s,B) || e.has(s,D) || s.will || e.has(s,X) ||
     !has(s,F) || !(has(s,L) || e.has(s,L)) ||
     s.stack.some(q=>q.kind!=="discard")) return null;
  for(let i=0;i<160 && performance.now()<deadline;i++) {
    const t=current.s;
    if(t.win) return {line:lineOf(current)};
    const q=t.stack.at(-1);
    if(q && q.kind!=="discard") {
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
  const future=(s.top.some(n=>targets.includes(n)) || targets.includes(s.next)) && cards.some(n=>[W,"Gitaxian Probe",X,"Chromatic Star"].includes(n));
  const shortage=targets.some(n=>!isCombo(s,n) && !e.mayFind(s,n));
  const manaHalf=pool.some(c=>c.includes("R"))+pool.some(c=>c.includes("B"))+pool.some(c=>c.includes("U"));
  const keyMana=Number(pool.some(c=>c.includes("B")) && search>0)*6+Number(pool.some(c=>c.includes("R")) && !active)*5;
  const lock=e.has(s,D)?1:0;
  return castable*48+potential*40+Number(active)*44+Number(e.has(s,L))*18+Number(wheelReady)*9+Math.min(10,mana+sources.length)*6+
    manaHalf*2+keyMana+Number(tutorsOnStack)*49+Math.min(2,search)*5+Math.min(10,s.grave.length)*1.5+
    Math.min(s.storm,12)*1.5+Number(e.has(s,"Wishclaw Talisman"))*17+Number(e.has(s,G))*4-
    lock*55-Number(e.has(s,X))*18-(stack?.kind==="discard"?0:s.stack.length*2)+(balanced?Number(future)*36-Number(shortage)*85:0);
}
function options(s,balanced) {
  const q=s.stack.at(-1), missing=targets.filter(n=>!isCombo(s,n));
  const list=[];
  for(const m of e.moves(s,true)) {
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
      else if(q && q.kind!=="discard") continue;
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
      for(const {m,rank} of options(state,balanced)) {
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
module.exports={finish,has,ready,node,lineOf,setup,opening};


root.NecroCombo=module.exports;})(globalThis);
