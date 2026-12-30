// The state contains no shuffled order. A stack entry is the spell or ability,
// including the choices made when putting it on the stack. Top is last.
(function (root) {
"use strict";
const R = "Rograkh, Son of Rohgahh", S = "Silas Renn, Seeker Adept";
const O = "Thassa's Oracle", F = "Brain Freeze", B = "Underworld Breach";
const L = "Lion's Eye Diamond", N = "Necropotence", D = "Necrodominance";
const V = "Valley Floodcaller", W = "Borne Upon a Wind", A = "Storm-Kiln Artist";
const I = "Birgi, God of Storytelling // Harnfel, Horn of Bounty";
const bird = "Bird", T = "Treasure", G = "Grinding Station", M = "Paradise Mantle";
const P = "Tainted Pact", C = "Demonic Consultation", J = "Jeska's Will";
const H = "Harnfel, Horn of Bounty", X = "Vexing Bauble", Y = "Yawgmoth's Will";
const blank = "unknown card", any = "UBR";
const costs = {
  "Ad Nauseam":"3BB", "An Offer You Can't Refuse":"U", "Arcane Signet":"2",
  "Beseech the Mirror":"1BBB", [I]:"2R", [H]:"4R", [W]:"1U", [F]:"1U",
  "Cabal Ritual":"1B", "Chain of Vapor":"U", "Chromatic Star":"1",
  "Chrome Mox":"0", Commandeer:"5UU", "Culling the Weak":"B", "Dark Ritual":"B",
  Daze:"1U", "Defense Grid":"2", "Deflecting Swat":"2R", [C]:"B",
  "Demonic Counsel":"1B", "Demonic Tutor":"1B", "Diabolic Intent":"1B",
  "Reality Scramble":"2RR", "Fellwar Stone":"2", "Fierce Guardianship":"2U",
  "Final Fortune":"RR", "Flare of Duplication":"1RR", Flusterstorm:"U",
  "Force of Negation":"1UU", "Force of Will":"3UU", Gamble:"R",
  "Gitaxian Probe":"U", "Grim Monolith":"2", "Scheming Symmetry":"B", [G]:"2",
  Griselbrand:"4BBBB", "Hexing Squelcher":"1R", "Imperial Seal":"B",
  "Infernal Plunge":"R", [J]:"2R", "Last Chance":"RR", "Seething Song":"2R",
  [L]:"0", "Lotus Petal":"0", "Mana Vault":"1", "Mental Misstep":"U",
  "Mindbreak Trap":"2UU", Misdirection:"3UU", "Mnemonic Betrayal":"1UB",
  "Mox Amber":"0", "Mox Diamond":"0", "Mox Opal":"0", "Mystic Remora":"U",
  "Mystical Tutor":"U", [D]:"BBB", [N]:"BBB", "Pact of Negation":"0", [M]:"0",
  Polymorph:"3U", "Praetor's Grasp":"1BB", "Pyretic Ritual":"1R", Pyroblast:"R",
  "Ragavan, Nimble Pilferer":"R", "Rain of Filth":"B", "Red Elemental Blast":"R",
  "Rhystic Study":"2U", "Rite of Flame":"R", [R]:"0", [S]:"1UB",
  "Simian Spirit Guide":"2R", Snapback:"1U", "Sol Ring":"1", "Springleaf Drum":"1",
  [A]:"3R", "Swan Song":"U", [P]:"1B", "Talisman of Dominance":"2", [O]:"UU",
  Transmogrify:"3R", [B]:"1R", [V]:"2U", "Vampiric Tutor":"B", [X]:"1",
  "Wheel of Fortune":"2R", Windfall:"2U", "Wishclaw Talisman":"1B", [Y]:"2B"
};
const landMana = {
  "Ancient Tomb":"CC", Badlands:"BR", "Blood Crypt":"BR", "City of Brass":any,
  "City of Traitors":"CC", "Command Tower":any, "Gemstone Caverns":"C",
  "Mana Confluence":any, "Otawara, Soaring City":"U", "Phyrexian Tower":"C",
  "Starting Town":"C", "Underground Sea":"UB", "Volcanic Island":"UR", "Watery Grave":"UB",
  "Arid Mesa":any, "Bloodstained Mire":any, "Flooded Strand":any, "Marsh Flats":any,
  "Misty Rainforest":any, "Polluted Delta":any, "Scalding Tarn":any,
  "Verdant Catacombs":any, "Wooded Foothills":any
};
const rocks = {
  "Arcane Signet":any, "Fellwar Stone":"", "Grim Monolith":"CCC",
  "Mana Vault":"CCC", "Mox Diamond":any, "Sol Ring":"CC",
  "Talisman of Dominance":"C", "Lotus Petal":any
};
const creatures = [bird,R,S,I,O,V,A,"Griselbrand","Hexing Squelcher","Ragavan, Nimble Pilferer","Simian Spirit Guide"];
const enchantments = [B,N,D,"Mystic Remora","Rhystic Study"];
const artifacts = [...Object.keys(rocks),L,M,X,G,H,T,S,"Mox Amber","Mox Opal","Chrome Mox",
  "Defense Grid","Chromatic Star","Wishclaw Talisman","Springleaf Drum"];
const sorceries = ["Beseech the Mirror","Demonic Counsel","Demonic Tutor","Diabolic Intent",
  "Gamble","Gitaxian Probe","Scheming Symmetry","Imperial Seal","Infernal Plunge",J,"Last Chance",
  "Mnemonic Betrayal","Polymorph","Praetor's Grasp","Rite of Flame","Reality Scramble","Transmogrify",
  "Wheel of Fortune","Windfall",Y];
const counters = ["An Offer You Can't Refuse","Daze","Fierce Guardianship","Flusterstorm",
  "Force of Negation","Force of Will","Mental Misstep","Mindbreak Trap","Pact of Negation",
  "Pyroblast","Red Elemental Blast","Swan Song"];
const topTutors = ["Vampiric Tutor","Imperial Seal","Mystical Tutor","Scheming Symmetry"];
const tutors = [...topTutors,"Demonic Tutor","Demonic Counsel","Diabolic Intent",
  "Beseech the Mirror","Wishclaw Talisman","Gamble"];
const refills = ["Ad Nauseam","Wheel of Fortune","Windfall","Polymorph","Transmogrify",
  "Reality Scramble"];
const fortunes = ["Final Fortune","Last Chance"];
const omitted = ["Mnemonic Betrayal","Praetor's Grasp"];
const isLand = n => Object.hasOwn(landMana,n);
const isCreature = n => creatures.includes(n);
const isArtifact = n => artifacts.includes(n);
const permanent = n => isArtifact(n) || isCreature(n) || enchantments.includes(n);
const instant = n => !!costs[n] && !permanent(n) && !sorceries.includes(n);
const color = n => n === bird ? "U" : n === R ? "R" : (costs[n] || "").replace(/[0-9]/g,"");
const mv = n => +(costs[n]?.match(/^\d+/)?.[0] || 0) + color(n).length - (n===R ? 1 : 0);
const legendary = n => [R,S,I,"Griselbrand","Ragavan, Nimble Pilferer"].includes(n);
const card = n => n === H ? I : n;
const token = n => n===T || n===bird;
const unique = a => [...new Set(a)];
const has = (s,n) => s.board.includes(n);
const commander = s => has(s,R) || has(s,S);
const slow = s => s.main && !s.stack.length;
const exile = s => s.will || has(s,D);
const remove = (a,n) => {
  const i = a.indexOf(n);
  if (i<0) throw Error("Missing " + n);
  a.splice(i,1);
};
function initial(p, lucky=false) {
  const board = (p.permanents || []).map(x=>x.name);
  const tapped = (p.permanents || []).filter(x=>x.tapped).map(x=>x.name);
  if (p.rograkh) board.push(R);
  if (p.rograkh_tapped) tapped.push(R);
  if (p.silas) board.push(S);
  if (p.griselbrand && !board.includes("Griselbrand")) board.push("Griselbrand");
  if (p.kind==="necro" && !board.includes(N)) board.push(N);
  const zone = a => (a || []).filter(n=>!p.missing?.includes(n));
  const mana = [];
  for (const [k,v] of Object.entries(p.floating || {})) for(let i=0;i<v;i++) mana.push(k);
  return {lucky, main:p.kind==="gris", poly:p.deck==="polybrand", life:p.life ?? 10,
    turn:p.turn ?? 3, future:null, extra:null, kept:[], upkeep:false, landDrop:false, debt:0, newFetch:null,
    board,tapped,sick:[], hand:zone(p.hand), grave:zone(p.graveyard), library:zone(p.library),
    unknown:0, hidden:[], top:[], playable:[], stack:[], mana:mana.sort(),
    ops:(p.opponents?.libraries || [91,91,91]).slice(), hands:(p.opponents?.hands || [7,7,7]).slice(),
    storm:p.storm || 0, rog:p.rograkh_casts || 0, sil:p.silas_casts || 0, luck:!!p.caverns_luck,
    mantle:p.mantle_on_rograkh ? R : null, chrome:p.chrome_colors || "",fellwar:p.fellwar_colors || "",
    flash:false, rain:false, will:false, win:null, lost:false, random:[], gaps:[], serial:0};
}
const size = s => s.library.length+s.unknown;
const devotion = s => s.board.reduce((v,n)=>v+(token(n)?0:color(n).split("U").length-1),0);
const decked = s => s.ops.every(x=>x===0);
const free = s => s.stack.at(-1)?.kind==="free";
const fast = (s,n) => slow(s) || s.flash || n===V || instant(n) || (has(s,V) && !isCreature(n));
const graveAccess = s => s.will || has(s,B);
const redCreature = n => isCreature(n) && color(n).includes("R");
const artifactCount = s => s.board.filter(isArtifact).length;
function* combinations(a,k,i=0,chosen=[]) {
  if (!k) {yield chosen; return;}
  for(let j=i;j<=a.length-k;j++) {
    if (j>i && a[j]===a[j-1]) continue;
    yield* combinations(a,k-1,j+1,[...chosen,a[j]]);
  }
}
// Keep flexible mana unassigned until spent. The remainder determines all
// future payments, so identical remainders after a payment are equivalent.
function payments(pool,cost) {
  const need = cost.replace(/[0-9]/g,"").split("");
  const generic = parseInt(cost,10) || 0;
  if (pool.length<generic+need.length) return [];
  const results = new Map();
  function recurse(rest,paid,i) {
    if(i===need.length) {
      for(const extra of combinations(rest,generic)) {
        const left = rest.slice();
        for(const x of extra) remove(left,x);
        results.set(left.join("/"),paid.concat(extra));
      }
      return;
    }
    for(const x of unique(rest)) if(x.includes(need[i])) {
      const left = rest.slice();
      remove(left,x);
      recurse(left,[...paid,x],i+1);
    }
  }
  recurse(pool,[],0);
  return [...results.values()];
}
function* abilities(s,quick=false,want=null) {
  if (s.hand.includes("Simian Spirit Guide")) yield {kind:"guide",n:"Simian Spirit Guide"};
  if (has(s,L)) for (const c of any) yield {kind:"led",n:L,c};
  if(has(s,T)) yield {kind:"treasure",n:T,c:any};
  if(has(s,H)) for(const discard of unique(s.hand)) yield {kind:"horn",n:H,discard};
  if(has(s,N) && s.life>1 && size(s)) {
    for(const take of outcomes(s,1,quick,want?.take)) yield {kind:"necro",n:N,take};
  }
  if(slow(s) && has(s,M)) for(const target of s.board.filter(isCreature)) {
    if(target!==s.mantle) for(const pay of payments(s.mana,"1")) yield {kind:"equip",n:M,target,pay};
  }
  for(const n of unique(s.board)) {
    if(s.rain && isLand(n)) yield {kind:"rain",n,c:"B"};
    if(n==="Grim Monolith" && s.tapped.includes(n))
      for(const pay of payments(s.mana,"4")) yield {kind:"untap",n,pay};
    if(n==="Griselbrand" && s.life>7 && size(s)>=7) yield {kind:"grisel",n,life:7};
    if(s.tapped.includes(n)) continue;
    if(n===G) for(const sac of unique(s.board.filter(isArtifact))) {
      for(let target=0;target<4;target++) if(target ? s.ops[target-1] : size(s))
        yield {kind:"station",n,sac,target};
    }
    if(n==="Chromatic Star") for(const pay of payments(s.mana,"1")) yield {kind:"star",n,pay,c:any};
    if(n==="Wishclaw Talisman" || n===X) for(const pay of payments(s.mana,"1"))
      yield {kind:n===X?"draw":"wish",n,pay};
    if(n==="Springleaf Drum") for(const target of s.board.filter(isCreature))
      if(!s.tapped.includes(target)) yield {kind:"drum",n,target,c:any};
    if(n==="Phyrexian Tower") for(const sac of s.board.filter(isCreature))
      yield {kind:"tower",n,sac,c:"BB"};
    if(n===s.mantle && !s.sick.includes(n)) yield {kind:"mantle",n,c:any};
    let c = landMana[n] || rocks[n];
    if(n==="Fellwar Stone") c=s.fellwar;
    if(n==="Gemstone Caverns" && s.luck) c=any;
    if(n==="Mox Opal" && artifactCount(s)>=3) c=any;
    if(n==="Chrome Mox") c=s.chrome;
    if(n==="Mox Amber") c=unique(s.board.filter(legendary).flatMap(x=>color(x).split(""))).sort().join("");
    if(c && s.newFetch!==n) {
      const life = +["Mana Confluence","City of Brass","Ancient Tomb"].includes(n) + +(n==="Ancient Tomb");
      if(s.life>life) yield {kind:"tap",n,c,life};
      if(s.life>1 && ["Starting Town","Talisman of Dominance"].includes(n))
        yield {kind:"tap",n,c:n==="Starting Town"?any:"UB",life:1};
    }
  }
  const land="Otawara, Soaring City";
  if(s.hand.includes(land)) {
    const cost = Math.max(0,3-s.board.filter(legendary).length)+"U";
    for(const pay of payments(s.mana,cost)) for(const target of unique(s.board.filter(permanent)))
      yield {kind:"channel",n:land,target,pay};
  }
}
function* targets(s,n) {
  if(n==="Mindbreak Trap") {
    const spells=s.stack.filter(q=>q.spell);
    for(let k=0;k<=spells.length;k++) for(const group of combinations(spells,k))
      yield {ons:group.map(q=>q.id),aim:group.map(q=>q.n).join(", ")};
  } else if(n===F) {
    for(let target=0;target<4;target++) yield {target};
  } else if(n==="Chain of Vapor" || n==="Snapback" || n==="Pyroblast" || n==="Red Elemental Blast") {
    for(const target of unique(s.board.filter(permanent))) {
      if(n==="Snapback" && !isCreature(target)) continue;
      if(n==="Red Elemental Blast" && !color(target).includes("U")) continue;
      yield {target};
    }
    if(n==="Chain of Vapor" || n==="Snapback") return;
  } else if(["Polymorph","Transmogrify"].includes(n)) {
    for(const target of s.board.filter(isCreature)) yield {target};
    return;
  } else if(n==="Reality Scramble") {
    for(const target of unique(s.board)) yield {target};
    return;
  } else if(n===J) {
    for(let target=1;target<=3;target++) yield {target,mode:"mana"};
    yield {mode:"exile"};
    if(commander(s)) for(let target=1;target<=3;target++) yield {target,mode:"both"};
    return;
  } else if(n==="Gitaxian Probe") {
    yield {target:1}; return;
  } else if(n==="Flare of Duplication" || counters.includes(n) ||
      ["Deflecting Swat","Commandeer","Misdirection"].includes(n)) {
    for(const q of s.stack) {
      if(!q.spell) continue;
      if(n==="Flare of Duplication" && permanent(q.n)) continue;
      if(["An Offer You Can't Refuse","Fierce Guardianship","Force of Negation","Commandeer"].includes(n) && isCreature(q.n)) continue;
      if(n==="Flusterstorm" && permanent(q.n)) continue;
      if(n==="Swan Song" && (isCreature(q.n) || isArtifact(q.n))) continue;
      if(n==="Mental Misstep" && mv(q.n)!==1) continue;
      if(n==="Red Elemental Blast" && !color(q.n).includes("U")) continue;
      if(n==="Misdirection" && (q.target===undefined && q.on===undefined && q.ons?.length!==1 || q.ons?.length>1)) continue;
      yield {on:q.id,aim:q.n};
    }
    if(n==="Deflecting Swat") for(const q of s.stack) if(!q.spell && q.kind!=="free") yield {on:q.id,aim:q.n};
    return;
  } else {
    yield {};
    return;
  }
  if(n==="Pyroblast" || n==="Red Elemental Blast") for(const q of s.stack)
    if(q.spell && (n==="Pyroblast" || color(q.n).includes("U"))) yield {on:q.id,aim:q.n};
}
function* casts(s,n,from,quick,want) {
  if(want && (n!==want.n || from!==want.from)) return;
  if(!costs[n] || (from!=="free" && !fast(s,n))) return;

  const tax = from==="command" ? 2*(n===R?s.rog:s.sil) : 0;
  const adjusted = tax ? (tax+(n===S?1:0))+(n===S?"UB":"") : costs[n];
  const options = [];
  if(from==="free") {
    options.push({pay:[]});
    if(n==="Flare of Duplication" && !s.stack.some(q=>q.spell && !permanent(q.n))) return;
  } else {
    for(const pay of payments(s.mana,adjusted)) options.push({pay});
    if(["Gitaxian Probe","Mental Misstep"].includes(n) && s.life>2) options.push({pay:[],life:2});
    if(["Fierce Guardianship","Deflecting Swat"].includes(n) && commander(s)) options.push({pay:[]});
    if(n==="Flare of Duplication") for(const sac of s.board.filter(x=>!token(x) && redCreature(x))) options.push({pay:[],sac});
    if(n==="Ragavan, Nimble Pilferer") for(const pay of payments(s.mana,"1R")) options.push({pay,dash:true});
    if(n==="Daze") for(const bounce of s.board.filter(x=>["Underground Sea","Volcanic Island","Watery Grave"].includes(x)))
      options.push({pay:[],bounce});
    // Force of Negation is free only when it is NOT our turn, and this trainer is always our turn.
    if(["Force of Will","Misdirection","Snapback","Commandeer"].includes(n) && (n!=="Force of Will" || s.life>1)) {
      const blue = s.hand.filter(x=>color(x).includes("U") && !(from==="hand" && x===n));
      for(const pitch of combinations(blue,n==="Commandeer"?2:1)) options.push({pay:[],pitch,life:+(n==="Force of Will")});
    }
  }
  if(!options.length) return;
  const creatures = s.board.filter(isCreature);
  let sacrifices = [null];
  if(["Culling the Weak","Infernal Plunge","Diabolic Intent"].includes(n)) sacrifices=creatures;
  if(n==="Beseech the Mirror") sacrifices=[...unique(s.board.filter(x=>isArtifact(x)||enchantments.includes(x))),null];
  const escape = from==="grave" && has(s,B);
  if(from==="grave" && n==="Reality Scramble" && !s.will) {
    for(const target of targets(s,n)) for(const option of options)
      for(const discard of unique(s.hand.filter(isLand))) yield {kind:"cast",n,from,...target,...option,discard};
  }
  if(from==="grave" && !escape && !s.will) return;
  const fuel = escape ? s.grave.filter(x=>x!==card(n)).sort() : [];
  if(escape && fuel.length<3) return;
  for(const target of targets(s,n)) for(const option of options) for(const sacrifice of sacrifices) {
    const sac = sacrifice || option.sac;
    const base = {kind:"cast",n,from,...target,...option};
    if(sac) base.sac=sac;
    if(!escape || s.will) yield base;
    if(escape) {
      if(want?.fuel) {
        const left=fuel.slice();
        if(want.fuel.length===3 && want.fuel.every(x=>{if(!left.includes(x)) return false; remove(left,x); return true;}))
          yield {...base,fuel:want.fuel};
      } else if(quick) {
        const value = x => x===blank || isLand(x) ? 0 : zoned(x) ? 1 : [F,L,O,C,P,W,B,G,"Dark Ritual","Cabal Ritual","Demonic Tutor","Demonic Counsel","Diabolic Intent","Beseech the Mirror","Windfall","Wheel of Fortune"].includes(x) ? 10 : 2;
        yield {...base,fuel:fuel.slice().sort((a,b)=>value(a)-value(b)).slice(0,3).sort()};
      } else for(const f of combinations(fuel,3)) yield {...base,fuel:f};
    }
  }
}
function* casting(s,quick,want) {
  if(free(s)) {
    const n=s.stack.at(-1).n;
    yield* casts(s,n,"free",quick,want);
    return;
  }
  for(const n of unique(s.hand)) {
    yield* casts(s,n,"hand",quick,want);
    if(n===I) yield* casts(s,H,"hand",quick,want);
  }
  for(const n of s.playable) {
    yield* casts(s,n,"exile",quick,want);
    if(n===I) yield* casts(s,H,"exile",quick,want);
  }
  if(graveAccess(s) || s.grave.includes("Reality Scramble")) for(const n of unique(s.grave)) {
    yield* casts(s,n,"grave",quick,want);
    if(n===I) yield* casts(s,H,"grave",quick,want);
  }
  for(const n of [R,S]) if(!has(s,n) && !s.hand.includes(n) && !s.grave.includes(n) &&
      !s.stack.some(q=>q.n===n && q.spell)) yield* casts(s,n,"command",quick,want);
}

// A hidden partial mill is represented by a count and the original candidate
// set. Only a complete mill with no intervening unknown losses reveals it all.
function* outcomes(s,count,quick,want) {
  const k=Math.min(count,size(s));
  const fixed=s.top.slice(0,k);
  const left=k-fixed.length;
  if(!s.lucky && !s.unknown && k===size(s)) {
    yield fixed.concat(s.library.filter(n=>!fixed.includes(n)));
    return;
  }
  if(!left || !s.lucky) {yield fixed; return;}
  const pool=s.library.filter(n=>!fixed.includes(n));
  if(left===pool.length) {yield fixed.concat(pool);return;}
  if(want) {
    // Check the proposed subset against the same known prefix and candidate
    // pool as the full generator. This avoids enumerating C(90, 30) hands.
    if(want.length!==k || fixed.some((n,i)=>want[i]!==n)) return;
    const rest=want.slice(fixed.length);
    if(unique(rest).length===left && rest.every(n=>pool.includes(n))) yield want;
  } else if(quick && left>1) {
    const value=n=>[L,F,B,O,C,P,W,G,"Dark Ritual","Cabal Ritual","Lotus Petal","Sol Ring","Mox Opal"].includes(n)?1:0;
    yield fixed.concat(pool.sort((a,b)=>value(b)-value(a)).slice(0,left));
  } else for(const x of combinations(pool,left)) yield fixed.concat(x);
}
function* resolution(s,q,quick,want) {
  const n=q.n;
  const base={kind:"resolve",n};
  if(q.kind==="free") {yield {kind:"decline",n};return;}
  if(q.kind==="storm" || q.kind==="allocate") {
    if(n==="Flusterstorm") {
      for(const spell of s.stack.filter(x=>x.spell && !permanent(x.n))) {
        const counts=quick?[q.count]:Array.from({length:q.count},(_,i)=>i+1);
        for(const copies of counts) yield {...base,on:spell.id,aim:spell.n,copies};
      }
      if(!s.stack.some(x=>x.spell && !permanent(x.n))) yield {...base,copies:q.count};
      return;
    }
    const choices = [0,1,2,3];
    for(const target of choices) {
      const count=target ? s.ops[target-1] : size(s);
      if(quick && n===F && !count && choices.some(t=>t?s.ops[t-1]:size(s))) continue;
      const batches=quick?unique([Math.min(q.count,Math.max(1,Math.ceil(count/3))),1,q.count]):Array.from({length:q.count},(_,i)=>i+1);
      for(const copies of batches)
        yield {...base,target,copies};
    }
    return;
  }
  if(q.kind==="oracle" || q.kind==="discard" || q.kind==="bauble" || q.kind==="untap") {yield base;return;}
  if(q.kind==="grisel") {
    if(s.lucky) yield {...base,refill:true};
    else yield base;
    return;
  }
  if(q.kind==="station" || n===F && q.spell) {
    if(q.target===0) for(const take of outcomes(s,3*(q.copies || 1),quick,want?.take)) yield {...base,take};
    else yield base;
    return;
  }
  if(q.kind==="draw" || n===W || n==="Gitaxian Probe" || n===J && q.mode!=="mana" || q.kind==="horn") {
    const count=n===J?3:q.kind==="horn"?2:1;
    for(const take of outcomes(s,count,quick,want?.take)) yield {...base,take};
    return;
  }
  if(n===C || n===P) {
    yield {...base,all:true};
    if(!s.lucky && n===P) {
      for(const find of s.library) {
        const i=s.top.indexOf(find);
        if(i>=0) yield {...base,find,skip:s.top.slice(0,i)};
        else yield {...base,find,uncertain:true};
      }
    }
    if(!s.lucky && n===C && s.top.length>6) yield {...base,find:s.top[6],skip:s.top.slice(0,6)};
    if(s.lucky && size(s)>(n===C?6:0)) {
      for(const find of s.library) {
        const skip=n===C?6:0;
        const pre=s.top.slice(0,skip);
        if(pre.includes(find) || quick && s.top[skip] && s.top[skip]!==find) continue;
        const candidates=s.library.filter(x=>x!==find && !pre.includes(x));
        if(want) {
          const removed=want.skip || [];
          if(want.find===find && removed.length>=skip && unique(removed).length===removed.length &&
            removed.every((x,i)=>x!==find && s.library.includes(x) && (!s.top[i] || s.top[i]===x)) &&
            (!s.top[removed.length] || s.top[removed.length]===find)) yield {...base,find,skip:removed};
        } else if(quick) yield {...base,find,skip:pre.concat(candidates.slice(0,skip-pre.length))};
        else {
          // Every possible prefix, including longer exiles. A prefix with
          // the same cards is equivalent because it is entirely exiled.
          for(let k=skip;k<s.library.length;k++) {
            const fixed=s.top.slice(0,k);
            if(fixed.includes(find) || s.top[k] && s.top[k]!==find) continue;
            const rest=s.library.filter(x=>x!==find && !fixed.includes(x));
            for(const tail of combinations(rest,k-fixed.length)) yield {...base,find,skip:fixed.concat(tail)};
          }
        }
      }
    }
    return;
  }
  if(tutors.includes(n) && (n!=="Wishclaw Talisman" || q.kind==="wish")) {
    const types=new Set(s.grave.flatMap(x=>[isLand(x)?"land":isCreature(x)?"creature":instant(x)?"instant":
      sorceries.includes(x)?"sorcery":enchantments.includes(x)?"enchantment":"",isArtifact(x)?"artifact":""].filter(Boolean)));
    for(const find of s.library) {
      if(n==="Mystical Tutor" && !instant(find) && !sorceries.includes(find)) continue;
      if(n==="Demonic Counsel" && types.size<4 && find!=="Griselbrand") continue;
      if(n==="Gamble") {
        if(s.lucky) for(const discard of unique([...s.hand,find])) yield {...base,find,discard};
        else if(!s.hand.length) yield {...base,find,discard:find};
      } else yield {...base,find};
    }
    if(n==="Gamble" && s.hand.length) {
      if(s.lucky || s.hand.length===1) for(const discard of unique(s.hand)) yield {...base,discard};
    } else yield base;
    return;
  }
  if(n==="Mox Diamond" || n==="Chrome Mox") {
    for(const use of unique(s.hand.filter(x=>n==="Mox Diamond"?isLand(x):!isLand(x)&&!isArtifact(x)&&color(x))))
      yield {...base,use};
    yield base;
    return;
  }
  if(n==="Chain of Vapor" || q.kind==="chain") {
    yield base;
    for(const sac of s.board.filter(isLand)) for(const target of unique(s.board.filter(permanent)))
      if(target!==q.target || target===T && s.board.filter(x=>x===T).length>1) yield {...base,sac,target};
    return;
  }
  if(n==="Flare of Duplication") {
    const original=s.stack.find(x=>x.id===q.on);
    if(original) {
      // A copy inherits modes, costs and the original targeting choices.
      // Only the targets can change, even if the commander has left play.
      if(original.n===J) {
        if(original.mode==="exile") yield base;
        else for(let target=1;target<=3;target++) yield {...base,target};
      } else for(const target of targets(s,original.n)) yield {...base,...target};
    }
    else yield base;
    return;
  }
  if(n==="Daze" || n==="Flusterstorm") {
    yield base;
    for(const pay of payments(s.mana,String(q.copies || 1))) yield {...base,pay};
    return;
  }
  if(n==="Reality Scramble" && s.lucky && has(s,q.target)) {
    for(const find of s.library) if(isCreature(q.target) && isCreature(find) ||
       isArtifact(q.target) && isArtifact(find) || isLand(q.target) && isLand(find) ||
       enchantments.includes(q.target) && enchantments.includes(find)) yield {...base,find};
    if(![R,S,T].includes(q.target)) yield {...base,find:card(q.target)};
    yield base;
    return;
  }
  if(n==="Ad Nauseam" && s.lucky && size(s)) {
    yield {...base,refill:true};
    for(const find of s.library) if(mv(find)<s.life && (!s.top.length || s.top[0]===find)) yield {...base,find};
    return;
  }
  yield base;
}
// The first extra turn is the only one that can be played. A second
// Fortune effect cannot advance past the first turn's delayed loss.
function keepMove(s,keep) {
  if(!s.future || s.extra || s.stack.length || !Array.isArray(keep)) return null;
  const max=has(s,D)?5:7;
  if(keep.length!==Math.min(max,s.hand.length)) return null;
  const rest=s.hand.slice();
  for(const n of keep) {
    if(!rest.includes(n)) return null;
    remove(rest,n);
  }
  return {kind:"turn",n:s.future,keep:keep.slice()};
}
function* turns(s,quick,want) {
  if(!s.future || s.extra || s.stack.length) return;
  const k=Math.min(has(s,D)?5:7,s.hand.length);
  if(want) {
    const move=keepMove(s,want.keep);
    if(move) yield move;
  } else if(quick) yield keepMove(s,s.hand.slice(0,k));
  else for(const keep of combinations(s.hand.slice().sort(),k)) yield keepMove(s,keep);
}
function beginTurn(s,m) {
  const keep=m.keep.slice();
  const rest=s.hand.slice();
  for(const n of keep) remove(rest,n);
  // A Breach already on the battlefield in a main phase still has an
  // end-step sacrifice this turn. A Breach cast after that point survives.
  if(s.main && has(s,B)) leave(s,B);
  for(const n of rest) if(!has(s,N)) bury(s,n);
  s.hand=keep;
  s.kept=keep.slice();
  s.extra=s.future;
  s.future=null;
  s.turn++;
  s.main=false;
  s.upkeep=true;
  s.landDrop=true;
  s.tapped=s.tapped.filter(n=>n==="Mana Vault" || n==="Grim Monolith");
  s.sick=[];
  s.storm=0;
  s.flash=false;
  s.will=false;
  s.rain=false;
  s.mana=[];
  s.playable=[];
}
function* upkeep(s,quick,want) {
  if(!s.upkeep || s.stack.length) return;
  const vault=s.tapped.includes("Mana Vault");
  const skip=has(s,N) || has(s,D);
  for(const untap of vault?[false,true]:[false]) {
    const cost=5*s.debt+(untap?4:0);
    const price=s.debt?(cost-2*s.debt)+"UU".repeat(s.debt):String(cost);
    for(const pay of payments(s.mana,price)) {
      const move={kind:"upkeep",n:s.extra,pay,untap};
      if(skip) yield move;
      else for(const take of outcomes(s,1,quick,want?.take)) yield {...move,take};
    }
  }
}
function finishUpkeep(s,m) {
  if(m.untap) remove(s.tapped,"Mana Vault");
  s.debt=0;
  s.mana=[];
  s.upkeep=false;
  s.main=true;
  // Skipping the draw step also skips Mana Vault's draw-step trigger.
  if(has(s,N) || has(s,D)) return;
  if(!size(s) || s.pact) {s.lost=true;return;}
  takeCards(s,m.take,1,"draw","draw step");
  if(s.tapped.includes("Mana Vault")) s.life--;
}
const fetchTypes={
  "Arid Mesa":"M","Bloodstained Mire":"SM","Flooded Strand":"I","Marsh Flats":"S",
  "Misty Rainforest":"I","Polluted Delta":"IS","Scalding Tarn":"IM","Verdant Catacombs":"S","Wooded Foothills":"M"
};
const dualTypes={"Badlands":"SM","Blood Crypt":"SM","Underground Sea":"IS","Watery Grave":"IS","Volcanic Island":"IM"};
const shock=n=>n==="Blood Crypt" || n==="Watery Grave";
function* landMoves(s) {
  if(!s.extra || !s.landDrop || !slow(s)) return;
  for(const n of unique(s.hand.filter(isLand))) {
    if(shock(n)) {
      yield {kind:"land",n,tapped:true};
      if(s.life>2) yield {kind:"land",n,life:2};
    } else yield {kind:"land",n,tapped:n==="Starting Town" && s.turn>3};
  }
}
// A fetchland already on the initial battlefield stands for the dual it
// fetched. A new land drop is still a fetchland and needs a legal target.
function* fetchMoves(s) {
  if(!s.extra || s.life<2) return;
  for(const n of s.board) if(fetchTypes[n] && !s.tapped.includes(n) && s.newFetch===n) {
    for(const find of s.library) if(dualTypes[find] && [...dualTypes[find]].some(t=>fetchTypes[n].includes(t))) {
      if(shock(find)) {
        yield {kind:"fetch",n,find,life:1,tapped:true};
        if(s.life>3) yield {kind:"fetch",n,find,life:3};
      } else yield {kind:"fetch",n,find,life:1};
    }
  }
}
function playLand(s,m) {
  if(m.kind==="land") {
    remove(s.hand,m.n);
    s.landDrop=false;
    if(has(s,"City of Traitors")) leave(s,"City of Traitors");
    if(fetchTypes[m.n]) s.newFetch=m.n;
    if(m.n==="Gemstone Caverns") s.luck=false;
    s.board.push(m.n);
    if(m.tapped) s.tapped.push(m.n);
  } else {
    leave(s,m.n);
    s.newFetch=null;
    remove(s.library,m.find);
    s.top=[];
    s.board.push(m.find);
    if(m.tapped) s.tapped.push(m.find);
  }
}
// A commander that dies may stay in the graveyard (fuel or an escape for
// Breach) instead of returning to the command zone. Every such move has a
// second version with gy:true.
const zoned=n=>n===R || n===S;
function mayBury(s,m) {
  if(exile(s)) return false;
  if(zoned(m.sac)) return true;
  if(m.kind!=="resolve") return false;
  const q=s.stack.at(-1);
  if(!q || q.kind==="free") return false;
  const hit=zoned(s.stack.find(x=>x.id===q.on && x.spell && !x.copy)?.n);
  if(q.kind==="bauble") return hit && !has(s,"Hexing Squelcher");
  if(!q.spell) return false;
  if(q.n==="Polymorph") return zoned(q.target) && has(s,q.target);
  if(!counters.includes(q.n)) return false;
  if(q.target) return zoned(q.target) && has(s,q.target) && color(q.target).includes("U");
  return hit && !m.pay && !["Mindbreak Trap","Force of Negation"].includes(q.n) && !has(s,"Hexing Squelcher") &&
    !(q.n==="Pyroblast" && !color(q.aim).includes("U"));
}
function* moves(s,quick=false,want=null) {
  for(const m of plainMoves(s,quick,want)) {
    yield m;
    if(mayBury(s,m)) yield {...m,gy:true};
  }
}
function* plainMoves(s,quick,want) {
  if(s.lost || s.win) return;
  if(s.stack.length && (!want || want.kind==="resolve" || want.kind==="decline")) yield* resolution(s,s.stack.at(-1),quick,want);
  if(want?.kind==="resolve" || want?.kind==="decline" || s.stack.at(-1)?.kind==="allocate") return;
  if(!free(s) && want?.kind!=="cast") {
    yield* abilities(s,quick,want);
    if(!want || want.kind==="turn") yield* turns(s,quick,want);
    if(!want || want.kind==="upkeep") yield* upkeep(s,quick,want);
    if(!want || want.kind==="land") yield* landMoves(s);
    if(!want || want.kind==="fetch") yield* fetchMoves(s);
  }
  if(!want || want.kind==="cast") yield* casting(s,quick,want);
  if(decked(s) && !s.stack.length && !s.extra) yield {kind:"pass",n:"deck-out"};
}
function legalMoves(s) {return Array.from(moves(s));}
function clone(s) {
  const t={...s};
  for(const k of ["board","tapped","sick","hand","grave","library","hidden","top","playable","stack","mana","ops","random","gaps","kept"])
    t[k]=s[k].slice();
  return t;
}
function add(s,c,count=1) {
  if(!c) return;
  if(c==="CC" || c==="CCC" || c==="BB") s.mana.push(...c.split(""));
  else for(let i=0;i<count;i++) s.mana.push(c);
  s.mana.sort();
}
function push(s,q) {s.stack.push({...q,id:++s.serial});}
function leaveGrave(s,n) {
  remove(s.grave,n);
  if(n===blank) s.hidden=[];
  // A discarded card that leaves and later returns is a new object.
  for(let i=s.stack.length-1;i>=0;i--) {
    const q=s.stack[i];
    if(q.kind==="discard" && q.pending && q.n===n) {
      s.stack[i]={...q,pending:false}; break;
    }
  }
}
function bury(s,n) {
  if(!exile(s) && !token(n)) s.grave.push(card(n));
}
function discard(s,n) {
  remove(s.hand,n);
  bury(s,n);
  if(has(s,N) && !exile(s)) push(s,{kind:"discard",n,pending:true});
}
function leave(s,n,where="grave") {
  remove(s.board,n);
  if(s.tapped.includes(n)) remove(s.tapped,n);
  if(s.sick.includes(n)) remove(s.sick,n);
  if(s.mantle===n || n===M) s.mantle=null;
  if(n==="Chrome Mox") s.chrome="";
  if(n==="Gemstone Caverns") s.luck=false;
  if(n==="Chromatic Star" && where==="grave" && !exile(s)) push(s,{kind:"draw",n});
  if(token(n) || zoned(n) && where!=="hand" && where!=="yard") return;
  if(where==="hand") s.hand.push(card(n));
  if(where==="grave" || where==="yard") bury(s,n);
}
function enter(s,n) {
  s.board.push(n);
  if(isCreature(n)) s.sick.push(n);
  if(isArtifact(n) && s.tapped.includes(G)) remove(s.tapped,G);
  if(n===O) push(s,{kind:"oracle",n});
}
function treasure(s,k=1) {for(let i=0;i<k;i++) enter(s,T);}
function takeCards(s,take,count,where,source) {
  const k=Math.min(size(s),count);
  const wasUnknown=s.hidden.length>0;
  const known=s.top.slice();
  for(const n of take) {
    remove(s.library,n);
    if(s.top[0]===n) s.top.shift();
    if(where==="mill") bury(s,n);
    if(where==="draw") s.hand.push(n);
    if(where==="play") s.playable.push(n);
  }
  if(s.lucky && take.length && take.some(n=>!known.includes(n)) && k<size(s)+take.length) {
    s.random.push(source+" -> "+take.join(", "));
  }
  const rest=k-take.length;
  if(!rest) return;
  if(where==="mill" && !exile(s) && !s.unknown && k===take.length+s.library.length) {
    for(const n of s.library) bury(s,n);
    s.library=[]; return;
  }
  if(where==="mill" && !exile(s) && (!s.unknown || wasUnknown)) {
    if(wasUnknown) {
      const already=s.hidden.length-s.unknown;
      if(s.grave.filter(x=>x===blank).length<already) throw Error("Lost mill tracking");
      else for(let i=0;i<already;i++) remove(s.grave,blank);
    }
    s.hidden.push(...s.library);
    s.unknown+=s.library.length-rest;
    s.library=[];
    if(!s.unknown) {
      for(const n of s.hidden) bury(s,n);
      s.hidden=[];
    } else s.grave.push(...Array(s.hidden.length-s.unknown).fill(blank));
  } else {
    s.unknown+=s.library.length-rest;
    s.library=[];
    s.hidden=[];
    if(where==="draw") s.hand.push(...Array(rest).fill(blank));
    if(where==="mill" && !exile(s)) s.grave.push(...Array(rest).fill(blank));
  }
}
function cast(s,m) {
  const {n,from}=m;
  if(from==="hand") remove(s.hand,card(n));
  if(from==="grave") {
    leaveGrave(s,card(n));
    for(const f of m.fuel || []) leaveGrave(s,f);
  }
  if(from==="exile") remove(s.playable,card(n));
  if(from==="free") s.stack.pop();
  if(from==="command") {if(n===R) s.rog++; else s.sil++;}
  const triggers=s.stack.length;
  if(m.sac) leave(s,m.sac,m.gy?"yard":"grave");
  if(m.discard) discard(s,m.discard);
  if(m.bounce) leave(s,m.bounce,"hand");
  for(const x of m.pitch || []) remove(s.hand,x);
  const pending=s.stack.splice(triggers);
  const q={...m,spell:true};
  push(s,q);
  const id=s.serial;
  s.stack.push(...pending);
  if(has(s,I)) add(s,"R");
  if(has(s,A) && !permanent(n)) treasure(s);
  if(has(s,V) && !isCreature(n)) for(const x of [V,bird]) if(s.tapped.includes(x)) remove(s.tapped,x);
  if((n===F || n==="Flusterstorm") && s.storm) push(s,{kind:"storm",n,count:s.storm,on:m.on,target:m.target});
  if(has(s,X) && !m.pay.length) push(s,{kind:"bauble",n:X,on:id});
  s.storm++;
}
function counter(s,id,force=false,toExile=force,gy=false) {
  const i=s.stack.findIndex(x=>x.id===id);
  if(i<0) return false;
  const q=s.stack[i];
  if(!force && (has(s,"Hexing Squelcher") || q.n==="Hexing Squelcher")) return true;
  s.stack.splice(i,1);
  if(q.spell && !q.copy && !toExile && (gy || !zoned(q.n))) bury(s,q.n);
  return true;
}
function resolve(s,m) {
  const q=s.stack.pop(), n=q.n;
  if(q.kind==="discard") {
    if(q.pending) leaveGrave(s,n);
    return;
  }
  if(q.kind==="bauble") {counter(s,q.on,false,false,m.gy);return;}
  if(q.kind==="untap") {if(s.tapped.includes(n)) remove(s.tapped,n);return;}
  if(q.kind==="grisel") {if(s.lucky) refill(s,n); else s.gaps.push(n+" refill");return;}
  if(q.kind==="oracle") {
    if(size(s)<=devotion(s)) s.win="Thassa's Oracle";
    return;
  }
  if(q.kind==="storm" || q.kind==="allocate") {
    // All targets are locked in before any copy resolves. No priority is
    // given between the allocation choices. Put the last group on top.
    if(q.kind==="storm" && has(s,A)) treasure(s,q.count);
    push(s,{kind:"copy",n,spell:true,copy:true,copies:m.copies,target:m.target,on:m.on || q.on,aim:m.aim});
    if(q.count>m.copies) push(s,{...q,kind:"allocate",count:q.count-m.copies});
    return;
  }
  if(q.kind==="free") {s.hand.push(n);return;}
  if(q.kind==="equip") {
    if(has(s,M) && has(s,q.target)) s.mantle=q.target;
    return;
  }
  if(q.kind==="channel") {
    if(has(s,q.target)) leave(s,q.target,"hand");
    return;
  }
  if(q.kind==="draw" || n===W || n==="Gitaxian Probe") {
    if(n===W) s.flash=true;
    if(!size(s) || s.pact) s.lost=true;
    else takeCards(s,m.take,1,"draw",n);
  } else if(q.kind==="station" || n===F) {
    const count=3*(q.copies || 1);
    if(q.target) s.ops[q.target-1]=Math.max(0,s.ops[q.target-1]-count);
    // After Tainted Pact dug to an unknown depth, no card is sure to be left to mill.
    else if(!s.pact) takeCards(s,m.take,count,"mill",n);
  } else if(n===C || n===P) {
    if(m.all) {
      s.library=[]; s.top=[]; s.hidden=[]; s.unknown=0; s.pact=false;
    } else {
      if(m.uncertain) {
        remove(s.library,m.find);
        s.unknown=s.library.length;
        s.library=[]; s.top=[]; s.hidden=[];
        s.pact=true;
        s.hand.push(m.find);
      } else {
      for(const x of m.skip) remove(s.library,x);
      remove(s.library,m.find);
      const known=s.top.includes(m.find);
      s.top=s.top.filter(x=>x!==m.find && !m.skip.includes(x));
      s.hand.push(m.find);
      if(s.lucky && !known) s.random.push(n+" finds "+m.find);
      }
    }
  } else if(tutors.includes(n) && (n!=="Wishclaw Talisman" || q.kind==="wish")) {
    s.top=[];
    if(m.find) {
      if(topTutors.includes(n)) s.top=[m.find];
      else {
        remove(s.library,m.find);
        if(n==="Beseech the Mirror" && q.sac && costs[m.find] && mv(m.find)<=4)
          push(s,{kind:"free",n:m.find});
        else s.hand.push(m.find);
      }
      }
    if(n==="Gamble" && m.discard) {
      if(s.lucky && s.hand.length>1) s.random.push("Gamble discards "+m.discard);
      discard(s,m.discard);
    }
    if(q.kind==="wish" && has(s,n)) leave(s,n,"opponent");
    if(n==="Vampiric Tutor" || n==="Imperial Seal") s.life-=2;

  } else if(q.kind==="horn" || n===J) {
    if(q.mode==="mana" || q.mode==="both") add(s,"R",s.hands[q.target-1]);
    if(q.mode!=="mana") takeCards(s,m.take,n===J?3:2,"play",n);
  } else if(n==="Dark Ritual") add(s,"B",3);
  else if(n==="Cabal Ritual") add(s,"B",s.grave.length>=7?5:3);
  else if(n==="Culling the Weak") add(s,"B",4);
  else if(n==="Infernal Plunge") add(s,"R",3);
  else if(n==="Seething Song") add(s,"R",5);
  else if(n==="Pyretic Ritual") add(s,"R",3);
  else if(n==="Rite of Flame") add(s,"R",2+s.grave.filter(x=>x===n).length);
  else if(n==="Rain of Filth") s.rain=true;
  else if(n===Y) s.will=true;
  else if(fortunes.includes(n)) s.future=n;
  else if(n==="Chain of Vapor" || q.kind==="chain" || n==="Snapback") {
    if(has(s,q.target)) {
      leave(s,q.target,"hand");
      if(m.sac) {
        leave(s,m.sac);
        push(s,{kind:"chain",n,spell:true,copy:true,target:m.target});
        if(has(s,A)) treasure(s);
      }
    }
  } else if(n==="Flare of Duplication") {
    const original=s.stack.find(x=>x.id===q.on);
    if(original) {
      push(s,{...original,kind:"copy",copy:true,...(m.target!==undefined?{target:m.target}:{}),
        ...(m.on?{on:m.on,aim:m.aim}:{}),...(m.mode?{mode:m.mode}:{})});
      if(has(s,A)) treasure(s);
    }
  } else if(counters.includes(n)) {
    if(n==="Mindbreak Trap") for(const id of q.ons) counter(s,id,true);
    if(q.target && has(s,q.target) && color(q.target).includes("U")) leave(s,q.target,m.gy?"yard":"grave");
    if(q.on && !m.pay && !(n==="Pyroblast" && !color(q.aim).includes("U"))) {
      const hit=counter(s,q.on,n==="Mindbreak Trap",["Mindbreak Trap","Force of Negation"].includes(n),m.gy);
      if(hit && n==="An Offer You Can't Refuse") treasure(s,2);
      if(hit && n==="Swan Song") enter(s,bird);
      if(hit && n==="Pact of Negation") s.debt++;
    }
  } else if(n==="Wheel of Fortune" || n==="Windfall") {
    const count=n==="Windfall"?Math.max(s.hand.length,...s.hands):7;
    if(size(s)<count || s.pact) s.lost=true;
    else if(decked(s) && count>0) s.win="deck-out, immediate";
    else if(s.lucky) refill(s,n);
    else s.gaps.push(n+" refill");
  } else if(refills.includes(n)) {
    if(n==="Ad Nauseam" && m.refill) refill(s,n);
    else if(n==="Ad Nauseam" && m.find) {
      remove(s.library,m.find); s.hand.push(m.find); s.life-=mv(m.find);
      if(s.top[0]===m.find) s.top.shift();
      s.random.push(n+" reveals "+m.find);
     } else if(n!=="Ad Nauseam" && has(s,q.target)) {
      const scramble=n==="Reality Scramble";
      const target=q.target;
      leave(s,target,scramble || n==="Transmogrify"?"exile":m.gy?"yard":"grave");
      if(scramble && ![R,S,T].includes(target)) s.library.push(card(target));
      const candidates=s.library.filter(x=>isCreature(target) && isCreature(x) ||
        scramble && (isArtifact(target) && isArtifact(x) || isLand(target) && isLand(x) ||
          enchantments.includes(target) && enchantments.includes(x)));
      const next=m.find || (candidates.length===1 && !s.unknown ? candidates[0] : null);
      if(next && candidates.includes(next)) {
        remove(s.library,next);
        enter(s,next);
        if(candidates.length>1) s.random.push(n+" finds "+next);
        // Griselbrand needs a separate activation and a survivable draw.
      } else if(candidates.length || s.unknown) s.gaps.push(n+" random permanent");
      s.top=[];
    } else s.gaps.push(n+" refill");
  } else if(permanent(n)) {
    if(n==="Mox Diamond" && !m.use) bury(s,n);
    else {
      if(n==="Mox Diamond") discard(s,m.use);
      enter(s,n);
      if(n==="Chrome Mox" && m.use) {remove(s.hand,m.use);s.chrome=unique(color(m.use).split("")).join("");}
    }
    return;
  } else if(["Commandeer","Misdirection","Deflecting Swat"].includes(n)) { /* our own spell, same targets: no effect */
  } else if(omitted.includes(n)) s.gaps.push(n);
  if(q.spell && !q.copy && n!=="Mnemonic Betrayal") bury(s,n);
}
function refill(s,n) {
  s.win="possible refill";
  s.random.push(n+" -> possible win after random refill (conditional)");
}
function applyMove(state,m) {
  const s=clone(state);
  for(const x of m.pay || []) remove(s.mana,x);
  s.life-=m.life || 0;
  switch(m.kind) {
    case "cast": cast(s,m); break;
    case "turn": beginTurn(s,m);break;
    case "upkeep": finishUpkeep(s,m);break;
    case "land": case "fetch": playLand(s,m);break;
    case "decline": case "resolve": resolve(s,m); break;
    case "pass": s.win="deck-out, pass the turn"; break;
    case "guide": remove(s.hand,m.n); add(s,"R"); break;
    case "necro": s.life--; takeCards(s,m.take,1,"exile",N); break;
    case "led":
      leave(s,L);
      for(const n of s.hand.slice()) discard(s,n);
      add(s,m.c,3); break;
    case "rain": case "treasure": case "star": leave(s,m.n); add(s,m.c); break;
    case "tap": case "mantle": case "tower": case "drum":
      s.tapped.push(m.n);
      if(m.n==="Lotus Petal") leave(s,m.n);
      if(m.kind==="tower") leave(s,m.sac,m.gy?"yard":"grave");
      if(m.kind==="drum") s.tapped.push(m.target);
      add(s,m.c); break;
    case "wish": case "station": case "draw":
      s.tapped.push(m.n);

      push(s,m);
      if(m.kind==="station") leave(s,m.sac,m.gy?"yard":"grave");
      if(m.kind==="draw") leave(s,m.n);
      break;
    case "horn": case "channel": push(s,m); discard(s,m.discard || m.n);break;
    case "equip": case "untap": case "grisel": push(s,m);break;
    default: throw Error("Bad move "+m.kind);
  }
  if(s.life<=0) s.lost=true;
  if(s.win && s.extra) s.win=s.extra+": "+s.win;
  return s;
}
function name(m) {
  const target = m.target===0?"self":typeof m.target==="number"?"opponent "+m.target:m.target;
  const details = [];
  if(m.keep) details.push("keep "+m.keep.join(", "));
  if(m.untap) details.push("untap Mana Vault");
  if(m.from && m.from!=="hand") details.push(m.fuel?"escape":m.from);
  if(m.pay?.length) details.push("pay "+m.pay.join(" "));
  if(m.life) details.push("pay "+m.life+" life");
  if(m.c) details.push("add "+(m.kind==="led"?m.c.repeat(3):m.c));
  if(m.sac) details.push("sacrifice "+m.sac);
  if(m.gy) details.push("commander stays in the graveyard");
  if(m.bounce) details.push("return "+m.bounce);
  if(m.pitch) details.push("exile "+m.pitch.join(", "));
  if(m.fuel) details.push("exile "+m.fuel.join(", "));
  if(m.dash) details.push("dash");
  if(m.aim || target) details.push("target "+(m.aim || target));
  if(m.copies) details.push(m.copies+" copies");
  if(m.mode) details.push(m.mode);
  if(m.find) details.push("find "+m.find);
  if(m.refill) details.push("possible refill");
  if(m.skip?.length) details.push("exile first "+m.skip.join(", "));
  if(m.all) details.push("exile library");
  if(m.use) details.push("use "+m.use);
  if(m.discard) details.push("discard "+m.discard);
  if(m.take?.length) details.push(m.take.join(", "));
  return m.kind+" "+m.n+(details.length?" ("+details.join("; ")+")":"");
}
function replay(p,line,lucky=false) {
  let s=initial(p,lucky);
  const notes=[];
  for(const m of line) {
    const key=JSON.stringify(m);
    let legal=false;
    for(const x of moves(s,false,m)) if(JSON.stringify(x)===key) {legal=true;break;}
    if(!legal) throw Error("Illegal: "+name(m));
    if(m.kind==="cast" && s.stack.some(q=>q.kind==="discard" && q.pending))
      notes.push("Cast "+m.n+" above Necropotence discard triggers");
    s=applyMove(s,m);
    if(s.lost) throw Error("Lost after "+name(m));
  }
  if(!s.win) throw Error("Line did not win");
  return {win:s.win,random:s.random,notes,kept:s.kept,state:s};
}

// This is an overestimate of available resources. It can prove a loss only
// when even the overestimate cannot start a winning line. No beam or time
// cutoff participates in these certificates.
function certificate(s) {
  if(s.stack.length || decked(s) || s.future || s.extra) return null;
  const gaps=new Set();
  const noMana=()=>{
    if(s.mana.length || has(s,I) || has(s,A) || has(s,B) || s.will || has(s,H) || has(s,"Griselbrand") && s.life>7) return false;
    // Without a first mana, free instants can only counter, copy or redirect
    // spells. No free instant draws, refunds mana or grants flash. In a main
    // phase or with flash we must also allow zero-cost rocks and Probe.
    const open=slow(s) || has(s,V) || s.flash;
    if(open && (has(s,"Mox Amber") || has(s,"Mox Opal") || has(s,V) && s.mantle===V)) return false;
    if(open && s.hand.some(n=>["Lotus Petal","Mox Diamond","Mox Amber","Mox Opal","Chrome Mox",L,
      "Gitaxian Probe"].includes(n))) return false;
    for(const m of abilities(s)) {
      if(m.c || m.kind==="guide" || m.kind==="led") return false;
      if(m.kind==="station" && (has(s,B) || s.will)) return false;
    }
    if(has(s,"Fellwar Stone") && !s.tapped.includes("Fellwar Stone") && !s.fellwar) return false;
    if(has(s,"Chrome Mox") && !s.tapped.includes("Chrome Mox") && !s.chrome) return false;
    return true;
  };
  if(noMana()) {
    // With no first mana, free Snapback can only remove a creature. It
    // cannot recast Rograkh without flash, or turn on a mana source.
    // Free counters and redirections also require a target and cannot
    // supply a first mana. No omitted spell has a zero-cost mode here.
    return {reason:"No first mana or free route to a mana source",gaps:[...gaps]};
  }
  if(s.main || has(s,V) || s.flash || has(s,B) || s.will || has(s,I) || has(s,A) || has(s,H) || has(s,"Griselbrand")) return null;
  // Before the first spell, mana abilities can only consume the available
  // sources. Give each its maximum output, ignoring sacrifices, life costs
  // and color restrictions for unspecified imprints and opposing lands.
  // If even that pool cannot start any spell or paid ability, no ordering
  // of those sources can help. Necropotence only removes library cards.
  if(!has(s,L) && !has(s,G) && !has(s,"Chromatic Star")) {
    const expanded=clone(s);
    for(const n of unique(s.board)) {
      if(s.tapped.includes(n)) continue;
      if(n==="Fellwar Stone" && !s.fellwar || n==="Chrome Mox" && !s.chrome) add(expanded,any);
      else if(n==="Phyrexian Tower" && s.board.some(isCreature)) add(expanded,"BB");
      else if(n===s.mantle || n==="Springleaf Drum" && s.board.some(isCreature)) add(expanded,any);
      else if(n==="Starting Town" || n==="Talisman of Dominance") add(expanded,any);
      else if(n==="Mox Amber" || n==="Mox Opal" || n==="Gemstone Caverns" && s.luck) add(expanded,any);
      else add(expanded,landMana[n] || rocks[n] || (n==="Chrome Mox"?s.chrome:n==="Fellwar Stone"?s.fellwar:""));
    }
    if(s.hand.includes("Simian Spirit Guide")) add(expanded,"R");
    const active=Array.from(abilities(expanded)).some(m=>["draw","wish","channel"].includes(m.kind));
    const start=casting(expanded,true).next().value;
    if(!active && !start) return {reason:"No legal first spell or paid ability even with all available mana",gaps:[]};
  }
  // Before flash, a new card can only come from these instants or an
  // activated ability. Rituals and copying cannot add another spell.
  const access=[W,V,C,P,"Vampiric Tutor","Mystical Tutor","Ad Nauseam"];
  if(s.hand.some(n=>access.includes(n)) || has(s,L) || has(s,G) || has(s,X) ||
    has(s,"Wishclaw Talisman") || has(s,"Chromatic Star")) return null;
  if(s.hand.includes("Brain Freeze") || s.hand.includes("An Offer You Can't Refuse")) return null;
  // Final Fortune is the only omitted instant. Leave its affordability
  // to the resource bound, which also accounts for red rituals and Flare.
  if(s.hand.includes("Final Fortune")) return null;
  return {reason:"End step with no reachable flash, draw, tutor or mill",gaps:[...gaps]};
}
function wheelImpossible(s) {
  const all=[...s.board,...s.hand,...s.grave,...s.library,...s.playable,...s.hidden,...s.stack.map(q=>q.n)];
  // Neither wheel can be recovered from the missing/exiled zone. With fewer
  // than seven cards the only way to grow this library is Reality Scramble.
  if(!s.unknown && !all.includes(blank) && !all.some(n=>n==="Windfall" || n==="Wheel of Fortune")) return "Both wheels unavailable";
  if(size(s)<7 && !all.includes("Reality Scramble") && s.hands.every(n=>n>=7))
    return "Fewer than seven cards left to draw and no Reality Scramble";
  return null;
}
const manaSource=(s,n)=>n==="Chrome Mox"?s.chrome:n==="Fellwar Stone"?s.fellwar:landMana[n] || rocks[n];
// The app can supply a position for exact life, devotion, storm and mill
// counts. With only a line, never guess missing opening information.
function describe(line,position=null,lucky=false) {
  let s=position?initial(position,lucky):null;
  const out=[], stack=[];
  let above=false;
  const target=x=>x===0?"ourselves":typeof x==="number"?"opponent "+x:x;
  const draw=m=>m.take?.length?m.take.join(", "):"a blank";
  const addText=x=>{if(x) out.push(x.replace(/[.]$/,"")+".");};
  const last=()=>out.at(-1)?.replace(/[.]$/,"");
  function append(x) {
    if(!x) return;
    if(out.length) out[out.length-1]=last()+", "+x+".";
    else addText(x);
  }
  for(const m of line) {
    const n=m.n, q=s?.stack.at(-1) || stack.at(-1);
    const t=s?applyMove(s,m):null;
    let action="",detail="";
    if(m.kind==="cast") {
      const pending=s?.stack.some(x=>x.kind==="discard" && x.pending);
      if(pending && !above) addText("Hold priority above the Necropotence discard triggers");
      above=!!pending;
      action=(m.fuel?"Escape ":m.from==="free"?"Cast for free ":m.from==="command"?"Cast from the command zone ":"Cast ")+n;
      if(m.aim) action+=" targeting "+m.aim;
      if(m.target!==undefined) action+=" targeting "+target(m.target);
      if(m.mode) action+=" ("+m.mode+")";
      if(m.sac) action+=", sacrificing "+m.sac;
      if(m.pitch) action+=", exiling "+m.pitch.join(" and ");
      if(m.bounce) action+=", returning "+m.bounce;
      if(m.discard) action+=", discarding "+m.discard;
      if(m.life) action+=", paying "+m.life+" life";
      if(m.fuel) action+=", exiling "+(m.fuel.every(x=>x===blank)?"three milled blanks":m.fuel.join(", "));
      if(m.pay?.length) action+=" [pay "+m.pay.join(" ")+"]";
      if(n===F && s) action+=" with storm "+s.storm;
      if(!s) stack.push(m);
    } else if(m.kind==="turn") {
      action="Take the extra turn keeping "+m.keep.join(", ");
      above=false;
    } else if(m.kind==="upkeep") {
      const payment=m.pay.length?"Pay "+m.pay.join(" ")+" at upkeep. ":"";
      action=payment+(m.untap?"Untap Mana Vault. ":"")+(m.take?"Draw "+draw(m):"Skip the draw step");
    } else if(m.kind==="land") action="Play "+n+(m.tapped?" tapped":"")+(m.life?" for "+m.life+" life":"");
    else if(m.kind==="fetch") action="Fetch "+m.find+" with "+n+(m.tapped?" tapped":"")+", paying "+m.life+" life";
    else if(m.kind==="resolve") {
      if(m.copies) {
        action="Aim "+m.copies+" storm copies at "+target(m.target ?? m.aim);
        if(!s) stack.push({n,kind:"copy",target:m.target,copies:m.copies});
      } else if(q?.kind==="oracle" || !s && n===O && q?.n!==O)
        action=s?"Resolve Oracle with "+size(s)+" cards left and "+devotion(s)+" blue devotion":"Resolve the Oracle trigger";
      else if(q?.kind==="discard") action="";
      else if(q?.kind==="bauble") action="Resolve the Bauble trigger";
      else if(m.all) detail="exiling the whole library";
      else if(m.find) {
        detail=(topTutors.includes(n)?"putting ":"finding ")+m.find+(topTutors.includes(n)?" on top":"");
        if(m.skip?.length) detail+=" after exiling "+m.skip.join(", ");
        if(m.discard) detail+=", discarding "+m.discard;
      } else if(m.use) detail=(n==="Chrome Mox"?"imprinting ":"discarding ")+m.use;
      else if(n===F || q?.kind==="station") {
        const player=q?.target;
        if(s) {
          const count=player?s.ops[player-1]-t.ops[player-1]:size(s)-size(t);
          action="Mill "+count+(player?" from "+target(player):" from our library");
          if(!player && m.take?.length && lucky && t.library.length) action+=" ("+m.take.join(", ")+")";
          if(!player && !size(t)) action+=", leaving it empty";
        } else if(player!==undefined) action="Mill up to "+3*(q.copies||1)+" from "+target(player);
      } else if(n===W || n==="Gitaxian Probe" || q?.kind==="draw" || m.take && (n===X || n==="Chromatic Star")) {
        detail="drawing "+draw(m)+(n===W?" and gaining flash":"");
      } else if(n===J || q?.kind==="horn") {
        if(s && t.mana.length>s.mana.length) detail="adding "+(t.mana.length-s.mana.length)+" red";
        if(m.take?.length) detail+=(detail?" and ":"")+"exiling "+m.take.join(", ");
      } else if(n==="Wheel of Fortune" || n==="Windfall") {
        detail=s?"resolving with "+size(s)+" cards left in our library":"resolving the draw";
      } else if(n===Y) detail="exiling subsequent graveyard moves";
      else if(["Cabal Ritual","Dark Ritual","Culling the Weak","Seething Song","Rite of Flame","Infernal Plunge","Pyretic Ritual"].includes(n)) {
        const amount=s?t.mana.length-s.mana.length:({"Dark Ritual":3,"Culling the Weak":4,"Seething Song":5,"Infernal Plunge":3,"Pyretic Ritual":3})[n];
        if(amount) detail="adding "+amount+" "+(["Cabal Ritual","Dark Ritual","Culling the Weak"].includes(n)?"black":"red");
      } else if(n==="An Offer You Can't Refuse") {
        if(!s || t.board.filter(x=>x===T).length>s.board.filter(x=>x===T).length)
          detail="making two Treasures";
      } else if(n==="Swan Song") detail="making a Bird";
      else if(q?.kind==="untap") detail="untapping "+n;
      else if(m.sac) detail="sacrificing "+m.sac+" to copy "+n+" targeting "+m.target;
      else if(n==="Flare of Duplication" && q?.aim) detail="copying "+q.aim;
      else if(m.refill) detail="reaching a possible refill";
      if(!s && !m.copies && q?.n===n) stack.pop();
    } else if(m.kind==="led") action="Crack LED for "+m.c.repeat(3)+", discarding the hand";
    else if(m.kind==="pass") action="All three libraries are empty. Pass the turn";
    else if(m.kind==="guide") action="Exile Simian Spirit Guide for R";
    else if(m.kind==="wish") action="Pay 1 and activate Wishclaw Talisman";
    else if(m.kind==="station") action="Activate Grinding Station, sacrificing "+m.sac;
    else if(m.c) action=(m.kind==="tap" && n!=="Lotus Petal"?"Tap ":"Use ")+n+
      (m.target?" with "+m.target:"")+(m.sac?", sacrificing "+m.sac:"")+" for "+m.c+(m.life?" (pay "+m.life+" life)":"");
    else action=name(m);
    if(!s && ["wish","station","draw","equip","untap","horn","channel","grisel"].includes(m.kind)) stack.push(m);
    if(m.gy) action=action?action+" (the commander stays in the graveyard)":"The commander stays in the graveyard";
    if(detail) {
      if(out.length && last().includes(n)) append(detail);
      else addText("Resolve "+n+", "+detail);
    }
    addText(action);
    s=t;
  }
  const paragraphs=[];
  for(let i=0;i<out.length;i+=4) paragraphs.push(out.slice(i,i+4).join(" "));
  return paragraphs.join("\n\n");
}
const api={describe,fortunes,keepMove,manaSource,certificate,wheelImpossible,mayBury,initial,legalMoves,moves,applyMove,name,replay,size,devotion,decked,has,fast,graveAccess,
  costs,mv,isLand,isArtifact,isCreature,permanent,instant,topTutors,tutors,refills,omitted,
  R,S,O,F,B,L,N,D,V,W,A,I,T,G,M,P,C,J,H,X,Y,blank,bird,color};
if(typeof module!=="undefined" && module.exports) module.exports=api;
else root.NecroEngine=api;
})(globalThis);



