"use strict";
const mods={},done={},load=n=>{if(!done[n]){done[n]={exports:{}};mods[n](done[n],load);}return done[n].exports;};
mods["./engine"]=function(module,require){// The state contains no shuffled order. A stack entry is the spell or ability,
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
const blank = "unknown card";
// Rograkh + Silas unless the app sets up someone's own deck (see setup below). "any" = every colour that deck can use.
let any = "UBR", cmd = [R,S];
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
  "Wheel of Fortune":"2R", Windfall:"2U", "Wishclaw Talisman":"1B", [Y]:"2B",
  // Only in other decks
  "Birds of Paradise":"G", "Crop Rotation":"G", "Desperate Ritual":"1R", Dispel:"U", "Elves of Deep Shadow":"G",
  "Elvish Spirit Guide":"2G", "Enlightened Tutor":"W", "Esper Sentinel":"W", "Grand Abolisher":"WW", "Ignoble Hierarch":"G",
  "Jennifer Walters // The Sensational She-Hulk":"1W", "Lavinia, Azorius Renegade":"WU", "Lotho, Corrupt Shirriff":"WB",
  Manamorphose:"1R", Memnite:"0", "Noble Hierarch":"G", "Orim's Chant":"W", "Ranger-Captain of Eos":"1WW", "Relic of Legends":"3",
  Silence:"W", "Strike It Rich":"R", "Summoner's Pact":"0", "Tinder Wall":"G", "Veil of Summer":"G", "Voice of Victory":"1W",
  "Warrior's Oath":"RR", "Wild Cantor":"R",
  Brainstorm:"U", "Carpet of Flowers":"G", "Culling Ritual":"2BG", "Deadly Rollick":"3B", "Deathrite Shaman":"B", "Dramatic Reversal":"1U",
  Entomb:"B", "Faerie Mastermind":"1U", "Geist of Saint Thalia":"1U", "Gifts Ungiven":"3U", "Gleaming Splendor":"1W", "Hex Magic":"2R",
  "Into the Flood Maw":"U", Intuition:"2U", "Leyline of Anticipation":"2UU", "Lim-D\u00fbl's Vault":"UB", "Manifold Key":"1", Neoform:"GU",
  "Noxious Revival":"G", "Opposition Agent":"2B", "Orcish Bowmasters":"1B", "Peer into the Abyss":"4BBB", "Phyrexian Walker":"0",
  "Professional Face-Breaker":"2R", Reanimate:"B", "Redirect Lightning":"R", "Samut, Tyrant of Naktamun":"1U", "Sevinne's Reclamation":"2W",
  "Smothering Tithe":"3W", Snap:"1U", "Swords to Plowshares":"W", "Tataru Taru":"1W", "The Cabbage Merchant":"2G", Timetwister:"2U", "Voltaic Key":"1"
};
// Either cost will do, and the card is both colours.
const splendor = "Gleaming Splendor", tithe = "Smothering Tithe", tataru = "Tataru Taru", mastermind = "Faerie Mastermind", bowmasters = "Orcish Bowmasters";
const army = "Orc Army", ranger = "Ranger-Captain of Eos", sisay = "Sisay, Weatherlight Captain", sevinne = "Sevinne's Reclamation", breaker = "Professional Face-Breaker";
const samut = "Samut, Tyrant of Naktamun", geist = "Geist of Saint Thalia", leyline = "Leyline of Anticipation", shaman = "Deathrite Shaman";
const flashers = [mastermind,bowmasters,"Opposition Agent"], flashbacks = {"Strike It Rich":"2R",[sevinne]:"4W"};
// These depend on the real order of the library, so play.js resolves them. Here they only leave a gap, and the solver never casts them.
const byHand = ["Brainstorm","Gifts Ungiven","Hex Magic","Intuition","Lim-D\u00fbl's Vault","Peer into the Abyss","Timetwister"];
const hybrid = {[shaman]:["B","G"], Manamorphose:["1R","1G"], "Wild Cantor":["R","G"]};
const talismans = {Conviction:"RW", Creativity:"UR", Curiosity:"GU", Dominance:"UB", Hierarchy:"WB", Impulse:"RG", Indulgence:"BR", Progress:"WU", Resilience:"BG", Unity:"GW"};
for(const [k,c] of Object.entries(talismans)) {delete talismans[k];talismans["Talisman of "+k]=c;costs["Talisman of "+k]="2";}
const landMana = {
  "Ancient Tomb":"CC", Badlands:"BR", "Blood Crypt":"BR", "City of Brass":any,
  "City of Traitors":"CC", "Command Tower":any, "Gemstone Caverns":"C",
  "Mana Confluence":any, "Otawara, Soaring City":"U", "Phyrexian Tower":"C",
  "Starting Town":"C", "Underground Sea":"UB", "Volcanic Island":"UR", "Watery Grave":"UB",
  "Arid Mesa":any, "Bloodstained Mire":any, "Flooded Strand":any, "Marsh Flats":any,
  "Misty Rainforest":any, "Polluted Delta":any, "Scalding Tarn":any,
  "Verdant Catacombs":any, "Wooded Foothills":any,
  Island:"U", Swamp:"B", Mountain:"R", "Gemstone Mine":any, "Forbidden Orchard":any, "Exotic Orchard":any,
  Plains:"W", Forest:"G", Scrubland:"WB", Tundra:"WU", Plateau:"RW", Bayou:"BG", "Tropical Island":"GU", Savannah:"GW", Taiga:"RG",
  "Hallowed Fountain":"WU", "Godless Shrine":"WB", "Sacred Foundry":"RW", "Steam Vents":"UR", "Overgrown Tomb":"BG", "Breeding Pool":"GU",
  "Stomping Ground":"RG", "Temple Garden":"GW", "Windswept Heath":any, "Boseiju, Who Endures":"G", "Emergence Zone":"C",
  "Spire of Industry":"C", "Tarnished Citadel":"C", "Cavern of Souls":"C", Glimmervoid:any, "Undercity Sewers":"UB"
};
const rocks = {
  "Arcane Signet":any, "Fellwar Stone":"", "Grim Monolith":"CCC",
  "Mana Vault":"CCC", "Mox Diamond":any, "Sol Ring":"CC",
  "Relic of Legends":any, "Lotus Petal":any
};
for(const n in talismans) rocks[n]="C";
// Creatures that tap for mana once they are no longer summoning sick.
const dorks = {"Birds of Paradise":any, "Elves of Deep Shadow":"B", "Noble Hierarch":"GWU", "Ignoble Hierarch":"BRG"};
const creatures = [bird,R,S,I,O,V,A,"Griselbrand","Hexing Squelcher","Ragavan, Nimble Pilferer","Simian Spirit Guide",
  ...Object.keys(dorks),"Elvish Spirit Guide","Esper Sentinel","Grand Abolisher","Jennifer Walters // The Sensational She-Hulk","Lavinia, Azorius Renegade",
  "Lotho, Corrupt Shirriff","Memnite","Ranger-Captain of Eos","Tinder Wall","Voice of Victory","Wild Cantor",
  army,shaman,mastermind,bowmasters,breaker,samut,geist,tataru,"Opposition Agent","Phyrexian Walker","The Cabbage Merchant"];
const enchantments = [B,N,D,"Mystic Remora","Rhystic Study",splendor,tithe,leyline,"Carpet of Flowers"];
const artifacts = [...Object.keys(rocks),L,M,X,G,H,T,S,"Mox Amber","Mox Opal","Chrome Mox",
  "Defense Grid","Chromatic Star","Wishclaw Talisman","Springleaf Drum","Esper Sentinel","Memnite","Phyrexian Walker","Voltaic Key","Manifold Key"];
const sorceries = ["Beseech the Mirror","Demonic Counsel","Demonic Tutor","Diabolic Intent",
  "Gamble","Gitaxian Probe","Scheming Symmetry","Imperial Seal","Infernal Plunge",J,"Last Chance",
  "Mnemonic Betrayal","Polymorph","Praetor's Grasp","Rite of Flame","Reality Scramble","Transmogrify",
  "Wheel of Fortune","Windfall",Y,"Strike It Rich","Warrior's Oath",
  "Culling Ritual","Hex Magic","Neoform","Peer into the Abyss","Reanimate",sevinne,"Timetwister"];
const counters = ["An Offer You Can't Refuse","Daze","Fierce Guardianship","Flusterstorm",
  "Force of Negation","Force of Will","Mental Misstep","Mindbreak Trap","Pact of Negation",
  "Pyroblast","Red Elemental Blast","Swan Song","Dispel"];
const topTutors = ["Vampiric Tutor","Imperial Seal","Mystical Tutor","Scheming Symmetry","Enlightened Tutor"];
const tutors = [...topTutors,"Demonic Tutor","Demonic Counsel","Diabolic Intent",
  "Beseech the Mirror","Wishclaw Talisman","Gamble","Ranger-Captain of Eos","Summoner's Pact"];
const refills = ["Ad Nauseam","Wheel of Fortune","Windfall","Polymorph","Transmogrify",
  "Reality Scramble"];
const fortunes = ["Final Fortune","Last Chance","Warrior's Oath"];
const omitted = ["Mnemonic Betrayal","Praetor's Grasp"];
const isLand = n => Object.hasOwn(landMana,n);
const isCreature = n => creatures.includes(n);
const isArtifact = n => artifacts.includes(n);
const permanent = n => isArtifact(n) || isCreature(n) || enchantments.includes(n);
const instant = n => !!costs[n] && !permanent(n) && !sorceries.includes(n);
// Cards outside the engine (someone's own deck): only their colour and mana value count. Filled in by the app.
const other = {};
const symbols = n => (costs[n] || "").replace(/[0-9]/g,"");
const color = n => other[n] ? other[n].color : n === bird ? "U" : n === R ? "R" : hybrid[n] ? hybrid[n].join("").replace(/\d/g,"") : symbols(n);
const mv = n => other[n] ? other[n].mv : +(costs[n]?.match(/^\d+/)?.[0] || 0) + symbols(n).length;
const legends = [R,S,I,"Griselbrand","Ragavan, Nimble Pilferer","Jennifer Walters // The Sensational She-Hulk","Lavinia, Azorius Renegade","Lotho, Corrupt Shirriff",samut,geist,tataru,"The Cabbage Merchant"];
const legendary = n => legends.includes(n);
// Everything Sisay can find: the legendary creatures plus these.
const legendaryToo = n => legendary(n) || [D,"Mox Amber","Mox Opal","Otawara, Soaring City","Boseiju, Who Endures","Gemstone Caverns","Phyrexian Tower"].includes(n);
const power = s => 2+unique(s.board.filter(n=>n!==sisay && legendaryToo(n)).flatMap(n=>color(n).split(""))).length;
// Someone's own deck: d = {any, commanders:[{name,cost,color,creature,artifact}], other}. setup(null) = Rograkh + Silas again.
// A commander the engine doesn't know can be cast and is a legendary creature, but its abilities do nothing.
const anyCards = [landMana,rocks,dorks].flatMap(t=>Object.keys(t).filter(n=>t[n]===any).map(n=>[t,n]));
let guests = [];
function setup(d) {
  for(const n of guests) {delete costs[n];for(const list of [creatures,artifacts,legends]) if(list.includes(n)) remove(list,n);}
  guests = [];
  for(const n in other) delete other[n];
  any = d?.any || "UBR"; cmd = d ? d.commanders.map(c=>c.name) : [R,S];
  for(const [t,n] of anyCards) t[n]=any;
  if(!d) return;
  Object.assign(other,d.other);
  for(const c of d.commanders) if(!costs[c.name] && c.creature) {
    guests.push(c.name); costs[c.name]=c.cost; creatures.push(c.name); legends.push(c.name);
    if(c.artifact) artifacts.push(c.name);
  }
}
const card = n => n === H ? I : n;
const token = n => n===T || n===bird || n===army;
const unique = a => [...new Set(a)];
const has = (s,n) => s.board.includes(n);
const commander = s => cmd.some(n=>has(s,n));
const slow = s => s.main && !s.stack.length;
// Triggers of ours that can wait at the bottom while we go on: Necropotence exiling a discard, and the end step.
const waits = q => q?.kind==="discard" || q?.kind==="end";
const exile = s => s.will || has(s,D);
const remove = (a,n) => {
  const i = a.indexOf(n);
  if (i<0) throw Error("Missing " + n);
  a.splice(i,1);
};
function initial(p, lucky=false) {
  // A position met during real play (the app's before-Necropotence boards): the library order is unknown again.
  if(p.state) {
    const s=clone(p.state);
    Object.assign(s,{lucky,top:[],hidden:[],unknown:0,random:[],gaps:[],win:null,triggers:false,maybe:[],next:null,pool:null,iffy:[],exiled:false,sees:p.sees});
    // Cards face down in exile: nobody has seen them, so what is left in the library isn't known either.
    if(s.down.some(n=>n!==blank)) {s.pool=s.library.concat(s.down);s.down=s.down.map(()=>blank);s.unknown=s.library.length;s.library=[];}
    return s;
  }
  const board = (p.permanents || []).map(x=>x.name);
  const tapped = (p.permanents || []).filter(x=>x.tapped).map(x=>x.name);
  if (p.rograkh) board.push(R);
  if (p.rograkh_tapped) tapped.push(R);
  if (p.silas) board.push(S);
  board.push(...p.commanders || []);
  if (p.griselbrand && !board.includes("Griselbrand")) board.push("Griselbrand");
  if (p.kind==="necro" && !board.includes(N)) board.push(N);
  const zone = a => (a || []).filter(n=>!p.missing?.includes(n));
  const mana = [];
  for (const [k,v] of Object.entries(p.floating || {})) for(let i=0;i<v;i++) mana.push(k);
  return {lucky, main:p.kind==="gris" || p.kind==="before", poly:p.deck==="polybrand", life:p.life ?? 10,
    turn:p.turn ?? 3, future:null, extra:null, kept:[], upkeep:false, landDrop:false, debt:0, newFetch:null,
    board,tapped,sick:[], hand:zone(p.hand), grave:zone(p.graveyard), library:zone(p.library),
    unknown:0, hidden:[], top:[], playable:[], stack:[], mana:mana.sort(),
    ops:(p.opponents?.libraries || [91,91,91]).slice(), hands:(p.opponents?.hands || [7,7,7]).slice(),
    drew:[0,0,0], lent:[], loan:[], maybe:[], next:null, pool:null, iffy:[], exiled:false, down:[],
    storm:p.storm || 0, rog:p.casts?.[0] ?? (p.rograkh_casts || 0), sil:p.casts?.[1] ?? (p.silas_casts || 0), luck:!!p.caverns_luck,
    mantle:p.mantle_on_rograkh ? R : null, chrome:p.chrome_colors || "",fellwar:p.fellwar_colors || "",
    flash:false, rain:false, will:false, win:null, lost:false, random:[], gaps:[], serial:0,
    ...(p.foe?{foe:[].concat(p.foe),theirs:0}:{}),
    // Their turn, with their Oracle trigger waiting to resolve: s.race ends if that player loses first.
    ...(p.race?{race:true,away:true}:{}), ...(p.sees?{sees:p.sees}:{})};
}
const size = s => s.library.length+s.unknown;
// After an unseen draw the library is no longer known, but each card that was in it is now either still there or one of
// the unseen cards in our hand: s.maybe. A tutor to hand (or to the top, then drawn: s.next) leaves us holding it both ways;
// if it was already in hand, the tutor's card is the unseen one instead. tidy() drops this as soon as it stops being true.
// Jeska's Will exiling unseen cards (s.exiled) is the same idea: a card that was in the library is still there or we can play
// it from exile this turn. A card tutored to hand then may really be in exile (s.iffy): it can be cast, but nothing else
// may be done with it, and nothing of this lasts into an extra turn.
const mayFind = (s,n) => s.library.includes(n) || s.next===n || s.maybe.includes(n);
const mayFindAny = s => s.library.length+s.maybe.length+(s.next?1:0)>0;
const surely = [...topTutors,"Demonic Tutor","Demonic Counsel","Diabolic Intent","Beseech the Mirror","Wishclaw Talisman"];
function doubtful(s,m) {
  const x=s.iffy;
  return [m.use,m.discard,m.bounce].some(n=>x.includes(n)) || [m.pitch,m.keep].some(a=>a?.some(n=>x.includes(n))) ||
    ["guide","channel"].includes(m.kind) && x.includes(m.n) ||
    m.kind==="cast" && [sevinne,"Reanimate","Noxious Revival","Mnemonic Betrayal"].includes(m.n);
}
function tidy(was,s,m) {
  const kept=s.ok; delete s.ok;
  const blanks=a=>a.reduce((k,n)=>k+(n===blank),0);
  if(s.pact || s.exiled && m.kind==="turn" || blanks(s.hand)<blanks(was.hand) ||
    !kept && (s.unknown!==was.unknown || s.library.length!==was.library.length || s.hidden.length!==was.hidden.length)) {
    s.maybe=[]; s.next=null;
  } else if(s.next && s.next===was.next) {
    // The top card only stays put through moves that cannot touch or shuffle the library.
    const q=was.stack.at(-1);
    const calm=m.kind==="resolve" || m.kind==="decline" ? q.foe || q.spell && permanent(q.n) || q.n==="Rain of Filth" || q.n===Y ||
      counters.includes(q.n) || ["Dark Ritual","Cabal Ritual","Culling the Weak","Infernal Plunge","Pyretic Ritual","Seething Song","Rite of Flame"].includes(q.n) ||
      ["discard","end","bauble","oracle","untap","equip","key","zone","gain"].includes(q.kind) || (q.kind==="station" || q.n===F) && !!(m.target ?? q.target)
      : !["fetch","turn","upkeep","necro","foe"].includes(m.kind);
    if(!calm) {s.maybe.push(s.next);s.next=null;}
  }
}
// s.pool = exactly the cards that are now unseen: in the library, or a blank in our hand or graveyard
// or face down under Necropotence. So once the whole
// library is milled and no blank is left in hand, every blank in the graveyard gets its name back. Any doubt drops it.
function track(was,s,m) {
  const count=(a)=>a.reduce((k,n)=>k+(n===blank),0);
  let pool=was.pool;
  if(!pool) {
    if(was.unknown || !s.unknown || count(was.hand) || count(was.grave)) return;
    pool=was.library.slice();for(const n of m.take || []) if(pool.includes(n)) remove(pool,n);
  } else {
    const n=m.kind==="resolve" && was.unknown===s.unknown+1 && (was.next && !s.next && m.take?.[0]===was.next ? was.next : m.find);
    if(n && pool.includes(n)) {pool=pool.slice();remove(pool,n);}
  }
  const hand=count(s.hand)+count(s.down),grave=count(s.grave);
  s.pool=null;
  if(s.pact || exile(s) || s.library.length || pool.length!==s.unknown+hand+grave) return;
  if(s.unknown || hand) {s.pool=pool;return;}
  if(!grave) return;
  s.grave=s.grave.filter(n=>n!==blank);
  for(const n of pool) bury(s,n);
  s.hidden=[];s.maybe=[];s.next=null;
}
const devotion = s => s.board.reduce((v,n)=>v+(token(n)?0:symbols(n).split("U").length-1),0);
const decked = s => s.ops.every(x=>x===0);
const free = s => s.stack.at(-1)?.kind==="free";
const fast = (s,n) => slow(s) || s.flash || n===V || instant(n) || flashers.includes(n) || has(s,leyline) || (has(s,V) && !isCreature(n));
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
// Cavern of Souls mana is marked with * and only pays for creatures.
function payments(pool,cost,creature=false) {
  if(!creature && pool.some(x=>x.endsWith("*"))) pool=pool.filter(x=>!x.endsWith("*"));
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
  for(const n of ["Simian Spirit Guide","Elvish Spirit Guide"]) if(s.hand.includes(n)) yield {kind:"guide",n};
  if (has(s,L)) for (const c of any) yield {kind:"led",n:L,c};
  if(s.board.filter(n=>n===T).length>s.tapped.filter(n=>n===T).length) yield {kind:"treasure",n:T,c:any};
  if(has(s,H)) for(const discard of unique(s.hand)) yield {kind:"horn",n:H,discard};
  if(has(s,N) && s.life>1 && size(s)) {
    if(s.lucky && !s.top.length) yield {kind:"necro",n:N,take:[]};          // face down: usually we don't care which
    for(const take of outcomes(s.sees?{...s,sees:null}:s,1,quick,want?.take)) if(take.length || !s.lucky) yield {kind:"necro",n:N,take};
  }
  if(slow(s) && has(s,M)) for(const target of s.board.filter(isCreature)) {
    if(target!==s.mantle) for(const pay of payments(s.mana,"1")) yield {kind:"equip",n:M,target,pay};
  }
  for(const n of unique(s.board)) {
    if(s.rain && isLand(n)) yield {kind:"rain",n,c:"B"};
    if(n==="Grim Monolith" && s.tapped.includes(n))
      for(const pay of payments(s.mana,"4")) yield {kind:"untap",n,pay};
    if(n==="Griselbrand" && s.life>7 && size(s)>=7) yield {kind:"grisel",n,life:7};
    if(n===splendor) for(const pay of payments(s.mana,"2W")) for(const both of combinations([0,1,2,3],2)) yield {kind:"pour",n,both,pay};
    if(n===mastermind) for(const pay of payments(s.mana,"3U")) yield {kind:"pour",n,both:[0,1,2,3],pay};
    if(n===breaker && has(s,T) && size(s)) yield {kind:"break",n};
    if(n===sisay) for(const pay of payments(s.mana,"WUBRG")) yield {kind:"sisay",n,pay};
    if(n==="Tinder Wall") yield {kind:"wall",n,c:"RR"};
    if(n==="Wild Cantor") yield {kind:"wall",n,c:any};
    if(n==="Relic of Legends") for(const target of s.board.filter(legendary))
      if(!s.tapped.includes(target)) yield {kind:"relic",n,target,c:any};
    // With a borrowed second copy, one may be tapped and the other not.
    if(s.tapped.includes(n) && (!s.loan.length || s.tapped.filter(x=>x===n).length>=s.board.filter(x=>x===n).length)) continue;
    if(n===shaman && !s.sick.includes(n)) for(const target of unique(s.grave.filter(isLand))) yield {kind:"shaman",n,target};
    if(n==="Voltaic Key" || n==="Manifold Key") for(const pay of payments(s.mana,"1"))
      for(const target of unique(s.tapped.filter(isArtifact))) yield {kind:"key",n,target,pay};
    if(n==="Cavern of Souls") yield {kind:"tap",n,c:any+"*",life:0};
    if(n==="Emergence Zone") for(const pay of payments(s.mana,"1")) yield {kind:"zone",n,pay};
    if(n===G) for(const sac of unique(s.board.filter(isArtifact))) {
      for(let target=0;target<4;target++) if(target ? s.ops[target-1] : size(s))
        yield {kind:"station",n,sac,target};
    }
    if(n==="Chromatic Star") for(const pay of payments(s.mana,"1")) yield {kind:"star",n,pay,c:any};
    if(n==="Wishclaw Talisman" && !s.away || n===X) for(const pay of payments(s.mana,"1"))
      yield {kind:n===X?"draw":"wish",n,pay};
    if(n==="Springleaf Drum") for(const target of s.board.filter(isCreature))
      if(!s.tapped.includes(target)) yield {kind:"drum",n,target,c:any};
    if(n==="Phyrexian Tower") for(const sac of s.board.filter(isCreature))
      yield {kind:"tower",n,sac,c:"BB"};
    if(n===s.mantle && !s.sick.includes(n)) yield {kind:"mantle",n,c:any};
    let c = landMana[n] || rocks[n] || !s.sick.includes(n) && dorks[n];
    if(n==="Fellwar Stone") c=s.fellwar;
    if(n==="Gemstone Caverns" && s.luck) c=any;
    if(n==="Mox Opal" && artifactCount(s)>=3) c=any;
    if(n==="Chrome Mox") c=s.chrome;
    if(n==="Mox Amber") c=unique(s.board.filter(legendary).flatMap(x=>color(x).split(""))).sort().join("");
    if(c && s.newFetch!==n) {
      const life = +["Mana Confluence","City of Brass","Ancient Tomb"].includes(n) + +(n==="Ancient Tomb") + +(n==="Elves of Deep Shadow");
      if(s.life>life) yield {kind:"tap",n,c,life};
      const more=talismans[n] || (n==="Starting Town" || n==="Tarnished Citadel" || n==="Spire of Industry" && artifactCount(s)) && any;
      const price=n==="Tarnished Citadel"?3:1;
      if(more && s.life>price) yield {kind:"tap",n,c:more,life:price};
    }
  }
  const land="Otawara, Soaring City";
  if(s.hand.includes(land)) {
    const cost = Math.max(0,3-s.board.filter(legendary).length)+"U";
    for(const pay of payments(s.mana,cost)) for(const target of unique(s.board.filter(permanent)))
      yield {kind:"channel",n:land,target,pay};
  }
}
// ---- One opponent with known counterspells (s.foe = their names). They act when we let a spell resolve,
// by fixed rules that use public information only. See ../INTERACTION.md.
const trap="Mindbreak Trap", flusters="Flusterstorm", misstep="Mental Misstep", squelcher="Hexing Squelcher";
const plunge=["Dark Ritual","Cabal Ritual","Culling the Weak","Infernal Plunge","Pyretic Ritual","Seething Song","Rite of Flame","Rain of Filth"];
const freezes=s=>s.stack.filter(q=>q.spell && !q.foe && q.n===F);
// Our spell on the stack that is aimed at one of their counterspells.
const redirects=["Commandeer","Misdirection","Deflecting Swat","Redirect Lightning"];
// What else on the stack their counterspell x may legally be pointed at (the redirect itself comes on top of this).
const aims=(s,x)=>s.stack.filter(y=>y.spell && y.id!==x.id && y.id!==x.on && !x.ons?.includes(y.id) && !(y.foe && y.copy) &&
  (x.n===misstep?mv(y.n)===1:x.n===flusters?!permanent(y.n):x.n!=="Fierce Guardianship" || !isCreature(y.n)));
// Mental Misstep can only be pointed at another one-mana spell: theirs first, then our latest. None: a redirect does nothing.
function newAim(s,x) {
  const all=aims(s,x);
  return all.findLast(y=>y.foe) || all.at(-1);
}
// A redirect cast at Mental Misstep with nowhere to send it: legal, but the solver leaves it out.
function idle(s,m) {
  if(m.kind!=="cast" || !m.on || !redirects.includes(m.n)) return false;
  const x=s.stack.find(y=>y.id===m.on);
  return x?.n===misstep && !newAim(s,x);
}
function against(s,q) {                  // and only while losing that counterspell would matter
  return s.stack.some(x=>x.foe && (x.id===q.on || q.ons?.includes(x.id)) &&
    s.stack.some(y=>y.id===x.on || x.ons?.includes(y.id)) &&
    !(redirects.includes(q.n) && x.n===misstep && !newAim(s,x)));
}
function wants(s,q,c) {
  const n=q.n, narrow=c===flusters || c===misstep;
  if(c===misstep && mv(n)!==1 || c===flusters && permanent(n) || c==="Fierce Guardianship" && isCreature(n)) return false;
  // One counterspell does nothing against the storm copies; these two can take them all.
  if(n===F) return (c===flusters || c===trap) &&
    (graveAccess(s) || freezes(s).reduce((k,x)=>k+(x.copies || 1),0)>=10);
  if(q.copy) return false;
  if(against(s,q)) return true;                                          // with a second card they protect the first
  // Not Final Fortune or Last Chance: they wait until we have discarded to seven, maybe our counterspells too.
  if(n===O || [B,Y,D,"Ad Nauseam","Polymorph","Transmogrify","Reality Scramble"].includes(n)) return true;
  if(n==="Wheel of Fortune" || n==="Windfall") return s.ops.every(x=>x<=7);
  if(n===W || n===V) return !s.main && !s.flash && !has(s,V);
  if((n===C || n===P) && s.stack.some(x=>x.kind==="oracle")) return true;
  // Only when play.js deals real opposing decks: s.loot = cards in their graveyards.
  if(n==="Mnemonic Betrayal" && s.loot>=5) return true;
  if(n===C || n===P || n==="Praetor's Grasp" && s.loot!==undefined || tutors.includes(n) && !permanent(n)) return narrow;
  return narrow && plunge.includes(n) && s.mana.length<=1;
}
const order=[misstep,flusters,"Fierce Guardianship","Force of Will","Pact of Negation",trap];    // the card they use first
function reply(s) {
  const q=s.stack.at(-1);
  if(!s.foe?.length || !q?.spell || q.foe && !q.mine) return null;
  for(const c of order) if(s.foe.includes(c)) {const m=answerWith(s,q,c);if(m) return m;}
  return null;
}
function answerWith(s,q,c) {
  if(has(s,"Defense Grid") || c!==flusters && has(s,X)) return null;    // too expensive, or Vexing Bauble stops it
  if(c===trap ? s.storm-s.theirs<3 : has(s,squelcher) || q.n===squelcher) return null;
  if(!wants(s,q,c)) return null;
  return {kind:"foe",n:c,aim:q.n,...(q.n===F?{ons:freezes(s).map(x=>x.id)}:{on:q.id})};
}
function foeCast(s,m) {
  s.foe=s.foe.filter(c=>c!==m.n);
  s.theirs++;
  push(s,{...m,foe:true,spell:true});
  if(m.n===flusters && s.storm) push(s,{...m,foe:true,spell:true,copy:true,copies:s.storm});
  s.storm++;
}
function* foePays(s,q) {                 // their Flusterstorm: pay 1 for each copy we want to stop
  if(q.n!==flusters || s.stack.find(x=>x.id===q.on)?.foe) return;
  const k=q.copies || 1;
  const alive=(q.ons || [q.on]).map(id=>s.stack.find(x=>x.id===id)).filter(Boolean);
  if(!alive.length) return;
  const most=Math.min(k,alive.reduce((a,x)=>a+(x.copies || 1),0));
  for(let j=q.ons?1:k;j<=(q.ons?most:k) && j<=s.mana.length;j++) for(const pay of payments(s.mana,String(j))) yield {pay};
}
function foeResolve(s,q,m) {
  if(q.n===trap) {for(const id of q.ons || [q.on]) counter(s,id,true);return;}
  if(q.n!==flusters) {if(counter(s,q.on) && q.mine && q.n==="Pact of Negation") s.debt++;return;}
  const k=q.copies || 1, paid=m.pay?.length || 0;
  if(!q.ons) {if(paid<k) counter(s,q.on);return;}
  const alive=q.ons.map(id=>s.stack.find(x=>x.id===id)).filter(Boolean);
  let hits=Math.min(k,alive.reduce((a,x)=>a+(x.copies || 1),0))-paid;
  for(const x of alive) {
    const size=x.copies || 1, hit=Math.min(size,hits);
    if(hit<=0) break;
    hits-=hit;
    if(hit===size) counter(s,x.id);
    else s.stack[s.stack.indexOf(x)]={...x,copies:size-hit};
  }
}
const returns=(n,x)=>x!==blank && (n==="Noxious Revival" || (n==="Reanimate" ? isCreature(x) : (permanent(x) || isLand(x) && !fetchTypes[x]) && mv(x)<=3));
const uses=(s,n)=>unique(s.hand.filter(x=>n==="Mox Diamond"?isLand(x):n==="Chrome Mox" && !isLand(x) && !isArtifact(x) && color(x)));
// Geist of Saint Thalia
const cheaper=(s,n,cost)=>has(s,geist) && !isCreature(n) && parseInt(cost,10)>0 ? cost.replace(/^\d+/,k=>k-1) : cost;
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
  } else if(n===sevinne || n==="Reanimate" || n==="Noxious Revival") {
    for(const target of unique(s.grave)) if(returns(n,target)) yield {target};
    return;
  } else if(n==="Snap") {
    for(const target of [...unique(s.board.filter(isCreature)),"an opponent's creature"]) yield {target};
    return;
  } else if(n==="Flare of Duplication" || counters.includes(n) ||
      redirects.includes(n)) {
    for(const q of s.stack) {
      if(!q.spell) continue;
      if(q.foe && q.copy && n!==flusters) continue;                      // one counter does not stop a storm
      if(q.foe && n==="Flare of Duplication" && [flusters,trap].includes(q.n)) continue;
      if(n==="Flare of Duplication" && permanent(q.n)) continue;
      if(["An Offer You Can't Refuse","Fierce Guardianship","Force of Negation","Commandeer"].includes(n) && isCreature(q.n)) continue;
      if(n==="Flusterstorm" && permanent(q.n)) continue;
      if(n==="Swan Song" && (isCreature(q.n) || isArtifact(q.n))) continue;
      if(n==="Mental Misstep" && mv(q.n)!==1) continue;
      if(n==="Dispel" && !instant(q.n)) continue;
      if(n==="Red Elemental Blast" && !q.foe && !color(q.n).includes("U")) continue;
      if((n==="Misdirection" || n==="Redirect Lightning") && (q.target===undefined && q.on===undefined && q.ons?.length!==1 || q.ons?.length>1)) continue;
      yield {on:q.id,aim:q.n};
    }
    if(n==="Deflecting Swat") for(const q of s.stack) if(!q.spell && !["free","storm","allocate"].includes(q.kind)) yield {on:q.id,aim:q.n};
    return;
  } else {
    yield {};
    return;
  }
  if(n==="Pyroblast" || n==="Red Elemental Blast") for(const q of s.stack)
    if(q.spell && !(q.foe && q.copy) && (n==="Pyroblast" || q.foe || color(q.n).includes("U"))) yield {on:q.id,aim:q.n};
}
// Opponents' cards. s.lent = what we may cast: {n, who, from:"grasp"|"betrayal"}; Betrayal takes mana of any type.
// s.loan = the ones on our battlefield. They go to their owner's graveyard: s.returned, which play.js empties.
const borrowed=from=>from==="grasp" || from==="betrayal";
const anyType=cost=>String((parseInt(cost,10) || 0)+cost.replace(/[0-9]/g,"").length);
const giveBack=(s,n,who)=>{s.returned=[...s.returned || [],{n:card(n),who}];};
function* casts(s,n,from,quick,want) {
  if(want && (n!==want.n || from!==want.from)) return;
  if(!costs[n] || (from!=="free" && !fast(s,n))) return;

  const tax = from==="command" ? 2*(n===cmd[0]?s.rog:s.sil) : 0;
  const adjusted = tax ? (tax+(parseInt(costs[n],10) || 0))+symbols(n) : costs[n];
  const options = [];
  if(from==="free") {
    options.push({pay:[]});
    if(n==="Flare of Duplication" && !s.stack.some(q=>q.spell && !permanent(q.n))) return;
  } else {
    for(const cost of n==="Redirect Lightning" ? ["2R"] : hybrid[n] || [adjusted]) for(const pay of payments(s.mana,from==="betrayal" ? anyType(cheaper(s,n,cost)) : cheaper(s,n,cost),isCreature(n))) if(!options.some(o=>o.pay.join()===pay.join())) options.push({pay});
    if(["Gitaxian Probe","Mental Misstep"].includes(n) && s.life>2) options.push({pay:[],life:2});
    if(n==="Redirect Lightning" && s.life>5) for(const pay of payments(s.mana,"R")) options.push({pay,life:5});
    if(n==="Noxious Revival" && s.life>2) options.push({pay:[],life:2});
    if(["Fierce Guardianship","Deflecting Swat","Deadly Rollick"].includes(n) && commander(s)) options.push({pay:[]});
    if(n==="Flare of Duplication") for(const sac of s.board.filter(x=>!token(x) && redCreature(x))) options.push({pay:[],sac});
    if(n==="Ragavan, Nimble Pilferer") for(const pay of payments(s.mana,"1R")) options.push({pay,dash:true});
    if(n==="Daze") for(const bounce of s.board.filter(x=>dualTypes[x]?.includes("I")))
      options.push({pay:[],bounce});
    // Force of Negation is free only when it is NOT our turn.
    if(["Force of Will","Misdirection","Snapback","Commandeer",...s.away?["Force of Negation"]:[]].includes(n) && (n!=="Force of Will" || s.life>1)) {
      const blue = s.hand.filter(x=>color(x).includes("U") && !(from==="hand" && x===n));
      for(const pitch of combinations(blue,n==="Commandeer"?2:1)) options.push({pay:[],pitch,life:+(n==="Force of Will")});
    }
  }
  // Defense Grid: 3 more for everything we cast on their turn.
  if(s.away && has(s,"Defense Grid")) options.splice(0,options.length,...options.flatMap(o=>{
    const rest=s.mana.slice();for(const x of o.pay) remove(rest,x);
    return payments(rest,"3",isCreature(n)).map(pay=>({...o,pay:o.pay.concat(pay).sort()}));
  }));
  if(from==="grave" && flashbacks[n]) for(const target of targets(s,n)) for(const pay of payments(s.mana,cheaper(s,n,flashbacks[n]))) yield {kind:"cast",n,from,...target,pay,back:true};
  if(!options.length) return;
  const creatures = s.board.filter(isCreature);
  let sacrifices = [null];
  if(["Culling the Weak","Infernal Plunge","Diabolic Intent","Neoform"].includes(n)) sacrifices=creatures;
  if(n==="Crop Rotation") sacrifices=unique(s.board.filter(isLand));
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
  for(const x of s.lent) if(x===s.lent.find(y=>y.n===x.n && y.from===x.from)) {
    yield* casts(s,x.n,x.from,quick,want);
    if(x.n===I) yield* casts(s,H,x.from,quick,want);
  }
  if(graveAccess(s) || s.grave.includes("Reality Scramble") || s.grave.some(n=>flashbacks[n])) for(const n of unique(s.grave)) {
    yield* casts(s,n,"grave",quick,want);
    if(n===I) yield* casts(s,H,"grave",quick,want);
  }
  for(const n of cmd) if(!has(s,n) && !s.library.includes(n) && !s.playable.includes(n) && !s.hand.includes(n) && !s.grave.includes(n) &&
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
  // seen.js looks at the card: the first unseen draw is this one.
  if(left===1 && s.sees && !s.lucky && !s.unknown && s.library.includes(s.sees)) {yield fixed.concat(s.sees); return;}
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
// Two tutors only search with their ability, not when the card itself resolves.
const seeks=q=>q.n==="Wishclaw Talisman" ? q.kind==="wish" : q.n!==ranger || q.kind==="seek";
function* resolution(s,q,quick,want) {
  const n=q.n;
  const base={kind:"resolve",n};
  if(q.kind==="free") {yield {kind:"decline",n};return;}
  if(q.foe) {
    yield base;
    for(const x of foePays(s,q)) yield {...base,...x};
    return;
  }
  if(q.spell && !q.copy && redirects.includes(n)) {
    yield base;                          // pointed at this spell itself, so it fizzles (Misstep: see newAim)
    const x=s.stack.find(y=>y.id===q.on && y.foe && !y.copy);
    if(x) for(const y of aims(s,x)) if(y.id!==q.id) yield {...base,to:y.id,aim:y.n};
    return;
  }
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
  if(q.kind==="oracle" || waits(q) || q.kind==="bauble" || ["untap","zone","gain","shaman","key"].includes(q.kind)) {yield base;return;}
  if(q.kind==="pour") {
    if(q.both.includes(0)) for(const take of outcomes(s,1,quick,want?.take)) yield {...base,take};
    else yield base;
    return;
  }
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
  if(q.kind==="draw" || n===W || n==="Gitaxian Probe" || n==="Manamorphose" || q.kind==="break" || n===J && q.mode!=="mana" || q.kind==="horn") {
    const count=n===J?3:q.kind==="horn"?2:1;
    if(s.next && q.kind!=="break" && q.kind!=="horn" && n!==J) {yield {...base,take:[s.next]};return;}
    // Both cases end with the tutored card playable from exile. Not with an unseen card in hand: the card could be that one.
    if(s.next && n===J && !s.hand.includes(blank)) {yield {...base,take:[s.next]};return;}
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
  if(q.kind==="sisay" || n==="Neoform" || n==="Entomb") {
    for(const find of s.library) if(n==="Entomb" || (n==="Neoform" ? isCreature(find) && mv(find)===mv(q.sac)+1 : legendaryToo(find) && mv(find)<power(s))) yield {...base,find};
    yield base;
    return;
  }
  if(n===sevinne) {
    yield base;
    if(!s.grave.includes(q.target)) return;
    for(const use of uses(s,q.target)) yield {...base,use};
    if(q.from==="grave") for(const twin of unique(s.grave)) if(twin!==q.target && returns(n,twin)) {
      yield {...base,twin};
      for(const use of uses(s,q.target)) yield {...base,twin,use};
    }
    return;
  }
  if(n==="Snap") {
    const lands=s.tapped.filter(isLand).sort();
    for(const some of combinations(lands,Math.min(2,lands.length))) yield {...base,lands:some};
    return;
  }
  if(tutors.includes(n) && seeks(q)) {
    const types=new Set(s.grave.flatMap(x=>[isLand(x)?"land":isCreature(x)?"creature":instant(x)?"instant":
      sorceries.includes(x)?"sorcery":enchantments.includes(x)?"enchantment":"",isArtifact(x)?"artifact":""].filter(Boolean)));
    for(const find of s.library) {
      if(n==="Mystical Tutor" && !instant(find) && !sorceries.includes(find)) continue;
      if(n==="Enlightened Tutor" && !isArtifact(find) && !enchantments.includes(find)) continue;
      if(n===ranger && !(isCreature(find) && mv(find)<=1)) continue;
      if(n==="Summoner's Pact" && !(isCreature(find) && color(find).includes("G"))) continue;
      if(n==="Demonic Counsel" && types.size<4 && find!=="Griselbrand") continue;
      if(n==="Gamble") {
        if(s.lucky) for(const discard of unique([...s.hand,find])) yield {...base,find,discard};
        else if(!s.hand.length) yield {...base,find,discard:find};
      } else yield {...base,find};
    }
    if((s.maybe.length || s.next) && size(s) && !s.pact && surely.includes(n) && (n!=="Demonic Counsel" || types.size>=4 && !s.iffy.length))
      for(const find of s.next?[...s.maybe,s.next]:s.maybe) {
        if(n==="Mystical Tutor" && !instant(find) && !sorceries.includes(find)) continue;
        if(n==="Enlightened Tutor" && !isArtifact(find) && !enchantments.includes(find)) continue;
        yield {...base,find};
      }
    if(n==="Gamble" && s.hand.length) {
      if(s.lucky || s.hand.length===1) for(const discard of unique(s.hand)) yield {...base,discard};
    } else yield base;
    return;
  }
  if(n==="Crop Rotation") {              // a fetchland it finds would only be a slower dual
    for(const find of s.library.filter(x=>isLand(x) && !fetchTypes[x])) {
      if(shock(find)) {
        yield {...base,find,tapped:true};
        if(s.life>2) yield {...base,find,life:2};
      } else yield {...base,find,...(late(s,find)?{tapped:true}:{})};
    }
    yield base;
    return;
  }
  if(n==="Mox Diamond" || n==="Chrome Mox") {
    for(const use of uses(s,n))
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
      } else {
        const list=[...targets(s,original.n)];
        for(const target of list.length ? list : [{}]) yield {...base,...target};      // nothing else to point at: the copy keeps the old target
      }
    }
    else yield base;
    return;
  }
  if(n==="Daze" || n==="Flusterstorm") {
    yield base;
    if(s.stack.find(x=>x.id===q.on)?.foe) return;                        // the opponent has nothing left to pay with
    for(const pay of payments(s.mana,String(q.copies || 1))) yield {...base,pay};
    return;
  }
  if(n==="Reality Scramble" && s.lucky && has(s,q.target)) {
    for(const find of s.library) if(isCreature(q.target) && isCreature(find) ||
       isArtifact(q.target) && isArtifact(find) || isLand(q.target) && isLand(find) ||
       enchantments.includes(q.target) && enchantments.includes(find)) yield {...base,find};
    if(!zoned(q.target) && q.target!==T) yield {...base,find:card(q.target)};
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
  if(!s.future || s.extra || s.away || s.stack.length || !Array.isArray(keep)) return null;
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
  if(!s.future || s.extra || s.away || s.stack.length) return;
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
  if(s.foe) s.theirs=0;
  s.drew=s.drew.map(k=>k===gone?k:0);
  s.flash=false;
  s.will=false;
  s.rain=false;
  s.mana=[];
  s.lent=s.lent.filter(x=>x.from==="grasp");
  s.playable=(s.hex || []).filter(n=>s.playable.includes(n));  // Hex Magic lasts through this turn
}
function* upkeep(s,quick,want) {
  if(!s.upkeep || s.stack.length) return;
  const vault=s.tapped.includes("Mana Vault");
  const skip=has(s,N) || has(s,D);
  for(const untap of vault?[false,true]:[false]) {
    const owe=s.owe || 0;                // Summoner's Pact
    const price=3*s.debt+2*owe+(untap?4:0)+"UU".repeat(s.debt)+"GG".repeat(owe);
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
  if(s.owe) s.owe=0;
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
  "Arid Mesa":"MP","Bloodstained Mire":"SM","Flooded Strand":"PI","Marsh Flats":"PS","Windswept Heath":"FP",
  "Misty Rainforest":"FI","Polluted Delta":"IS","Scalding Tarn":"IM","Verdant Catacombs":"SF","Wooded Foothills":"MF"
};
const dualTypes={"Badlands":"SM","Blood Crypt":"SM","Underground Sea":"IS","Watery Grave":"IS","Volcanic Island":"IM",Island:"I",Swamp:"S",Mountain:"M","Undercity Sewers":"IS",
  Plains:"P",Forest:"F",Scrubland:"PS",Tundra:"PI",Plateau:"MP",Bayou:"SF","Tropical Island":"FI",Savannah:"FP",Taiga:"MF",
  "Hallowed Fountain":"PI","Godless Shrine":"PS","Sacred Foundry":"MP","Steam Vents":"IM","Overgrown Tomb":"SF","Breeding Pool":"FI","Stomping Ground":"MF","Temple Garden":"FP"};
const shocks=["Blood Crypt","Watery Grave","Hallowed Fountain","Godless Shrine","Sacred Foundry","Steam Vents","Overgrown Tomb","Breeding Pool","Stomping Ground","Temple Garden"];
const shock=n=>shocks.includes(n);
const late=(s,n)=>n==="Undercity Sewers" || n==="Starting Town" && s.turn>3;    // enters tapped
function* landMoves(s) {
  if(!s.extra || !s.landDrop || !slow(s)) return;
  const own=unique(s.hand.filter(isLand)).map(n=>({n}));
  const taken=unique(s.lent.filter(x=>x.from==="grasp" && isLand(x.n)).map(x=>x.n)).map(n=>({n,from:"grasp"}));    // Grasp says "play"
  for(const x of [...own,...taken]) {
    if(shock(x.n)) {
      yield {kind:"land",...x,tapped:true};
      if(s.life>2) yield {kind:"land",...x,life:2};
    } else yield {kind:"land",...x,tapped:late(s,x.n)};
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
      } else yield {kind:"fetch",n,find,life:1,...(late(s,find)?{tapped:true}:{})};
    }
  }
}
function playLand(s,m) {
  if(m.kind==="land") {
    if(m.from==="grasp") {
      const x=s.lent.find(x=>x.n===m.n && x.from==="grasp");
      s.lent=s.lent.filter(y=>y!==x);
      s.loan.push({n:m.n,who:x.who});
    } else remove(s.hand,m.n);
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
const zoned=n=>cmd.includes(n);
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
  // Samut gives our own instants and sorceries split second.
  const split=has(s,samut) && !free(s) && s.stack.some(q=>q.spell && !q.foe && !permanent(q.n));
  for(const m of plainMoves(s,quick,want)) {
    if(split && !["resolve","decline","foe","tap","led","treasure","guide","mantle","tower","drum","rain","relic","wall","star"].includes(m.kind)) continue;
    if(s.iffy?.length && doubtful(s,m)) continue;
    yield m;
    if(mayBury(s,m)) yield {...m,gy:true};
  }
}
function* plainMoves(s,quick,want) {
  if(s.lost || s.win) return;
  const answer=s.foe?.length && reply(s);
  if(answer) {if(!want || want.kind==="foe") yield answer;}
  else if(s.stack.length && (!want || want.kind==="resolve" || want.kind==="decline")) yield* resolution(s,s.stack.at(-1),quick,want);
  if(want?.kind==="resolve" || want?.kind==="decline" || want?.kind==="foe" || s.stack.at(-1)?.kind==="allocate") return;
  if(!free(s) && want?.kind!=="cast") {
    yield* abilities(s,quick,want);
    if(!want || want.kind==="turn") yield* turns(s,quick,want);
    if(!want || want.kind==="upkeep") yield* upkeep(s,quick,want);
    if(!want || want.kind==="pickup") yield* pickups(s,quick,want);
    if(!want || want.kind==="land") yield* landMoves(s);
    if(!want || want.kind==="fetch") yield* fetchMoves(s);
  }
  if(!want || want.kind==="cast") yield* casting(s,quick,want);
  if(decked(s) && !s.stack.length && !s.extra && !s.race) yield {kind:"pass",n:"deck-out"};
}
function legalMoves(s) {return Array.from(moves(s));}
function clone(s) {
  const t={...s};
  for(const k of ["board","tapped","sick","hand","grave","library","hidden","top","playable","stack","mana","ops","random","gaps","kept","drew","lent","loan","maybe"])
    t[k]=s[k].slice();
  t.down=(s.down || []).slice();
  t.iffy=(s.iffy || []).slice();
  return t;
}
function add(s,c,count=1) {
  if(!c) return;
  if(/^(.)\1+$/.test(c)) s.mana.push(...c.split(""));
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
  // A Breach that comes back is a new object: the old sacrifice trigger no longer finds it.
  if(n===B) s.stack=s.stack.map(q=>q.kind==="end" && q.n===B?{...q,pending:false}:q);
  if(s.tapped.includes(n)) remove(s.tapped,n);
  if(s.sick.includes(n)) remove(s.sick,n);
  if(s.mantle===n || n===M) s.mantle=null;
  if(n==="Chrome Mox") s.chrome="";
  if(n==="Gemstone Caverns") s.luck=false;
  if(n==="Chromatic Star" && where==="grave" && !exile(s)) push(s,{kind:"draw",n});
  // With our own copy and a borrowed one, ours goes first: that is the one that helps us.
  const loan=s.loan.length ? s.loan.filter(x=>x.n===n) : [];
  if(loan.length>s.board.filter(x=>x===n).length) {
    s.loan=s.loan.filter(x=>x!==loan[0]);
    if(where==="grave" || where==="yard") giveBack(s,n,loan[0].who);
    return true;
  }
  if(token(n) || zoned(n) && where!=="hand" && where!=="yard") return;
  if(where==="hand") s.hand.push(card(n));
  if(where==="grave" || where==="yard") bury(s,n);
}
// Main phase -> end step with Necropotence (or Necrodominance): pay k life and pick up these k cards.
// All our "beginning of the end step" triggers go on the stack in the order we like: the cards come first,
// then Breach's sacrifice, and on an extra turn the loss waits at the bottom.
// In real play (s.triggers) the cards are a trigger too, so LED can be cracked in response and its mana kept for them.
function toEnd(state,cards) {
  const s=clone(state),n=has(s,D) && !has(s,N)?D:N,pile=s.triggers?s.down.concat(cards):[];
  if(s.triggers) s.down=[];
  beginEnd(s);
  s.life-=cards.length;
  for(const c of cards) {remove(s.library,c);if(!s.triggers) s.hand.push(c);}
  s.top=s.top.slice(cards.length);
  if(pile.length) {
    push(s,{kind:"end",n,cards:pile});
    if(!s.extra) s.picked=false;
  }
  return s;
}
function beginEnd(s) {
  if(has(s,"Glimmervoid") && !artifactCount(s)) leave(s,"Glimmervoid");
  for(const x of s.lent) if(x.from==="betrayal") giveBack(s,x.n,x.who);
  s.lent=s.lent.filter(x=>x.from==="grasp");
  s.main=false; s.landDrop=false; s.mana=[]; s.stack=[];
  s.hand.push(...s.down); s.down=[];
  if(s.extra) push(s,{kind:"end",n:s.extra,pending:true}); else s.picked=true;
  if(has(s,B)) push(s,{kind:"end",n:B,pending:true});
}
// The same step for the solver, on the extra turn only (its other positions start after the pickup).
// Cards we haven't seen are blanks, as with any draw. "quick" tries: just the known top card, some more, everything we can pay.
function* pickups(s,quick,want) {
  if(!s.extra || !s.main || s.pact || s.stack.length || !s.down.length && (s.life<2 || !has(s,N) && !has(s,D))) return;
  const n=has(s,D) && !has(s,N)?D:N, max=has(s,N) || has(s,D)?Math.min(s.life-1,size(s)):0, known=s.next?1:s.top.length;
  if(!max && !s.down.length) return;
  const least=s.down.length?0:1;
  const sizes=want?[want.k]:!max?[0]:quick?unique([...least?[]:[0],Math.min(max,Math.max(1,known)),Math.min(max,known+4),max]):Array.from({length:max+1-least},(_,i)=>i+least);
  for(const k of sizes) if(Number.isInteger(k) && k>=least && k<=max) for(const take of !k?[[]]:s.next?[[s.next]]:outcomes(s,k,quick,want?.take)) yield {kind:"pickup",n,k,take};
}
function pickUp(s,m) {
  beginEnd(s);
  s.life-=m.k;
  if(!m.k) return;
  if(s.next) {
    takeCards(s,m.take,1,"draw",m.n);
    if(m.k>1) takeCards(s,[],m.k-1,"draw",m.n);
  } else takeCards(s,m.take,m.k,"draw",m.n);
}
function enter(s,n) {
  s.board.push(n);
  if(isCreature(n)) s.sick.push(n);
  // Grinding Station: a tapped one untaps at once. In real play (s.triggers) an untapped one gets its trigger on the
  // stack, so it can be used in response and again afterwards. The solver leaves that extra use out.
  if(isArtifact(n) && has(s,G)) {
    if(s.tapped.includes(G)) remove(s.tapped,G);
    else if(s.triggers) push(s,{kind:"untap",n:G});
  }
  if(s.loan.length && legendaryToo(n) && s.board.filter(x=>x===n).length>1) leave(s,n);   // legend rule: keep the new one
  if(n===O) push(s,{kind:"oracle",n});
  if(n===tataru) push(s,{kind:"draw",n});
  if(n===ranger) push(s,{kind:"seek",n});
  if(n===bowmasters) gain(s,n,{army:true});
}
function arrive(s,n,use) {
  if(n==="Mox Diamond" && !use) {bury(s,n);return;}
  if(n==="Mox Diamond") discard(s,use);
  enter(s,n);
  if(n==="Chrome Mox" && use) {remove(s.hand,use);s.chrome=unique(color(use).split("")).join("");}
}
// Triggers that make something, one entry per card however many opponents set it off.
function gain(s,n,x) {
  const i=s.stack.findIndex(q=>q.kind==="gain" && q.n===n);
  if(i<0) push(s,{kind:"gain",n,...x});
  else if(x.count && !x.tapped) s.stack[i]={...s.stack[i],count:s.stack[i].count+x.count};
}
// An opponent (0 to 2) draws k cards in our turn. They never pay for Smothering Tithe.
const gone=99;
function foeDrew(s,i,k) {
  const was=s.drew[i];
  if(was===gone || !k) return;
  if(has(s,tataru) && s.drew.every(x=>!x)) gain(s,tataru,{count:1,tapped:true});
  s.drew[i]=Math.min(gone-1,was+k);
  if(has(s,tithe)) gain(s,tithe,{count:k});
  if(was<2 && was+k>=2) {
    if(has(s,splendor)) gain(s,splendor,{count:1});
    if(has(s,mastermind)) push(s,{kind:"draw",n:mastermind});
  }
  if(has(s,bowmasters) && !has(s,army)) gain(s,bowmasters,{army:true});
}
function foeLoses(s,i) {s.drew[i]=gone;if(!i) s.race=false;}        // a player who is out takes their trigger along
function foeDraws(s,i) {
  if(!s.ops[i]) foeLoses(s,i);
  else {s.ops[i]--;s.hands[i]++;foeDrew(s,i,1);}
  if(s.drew.every(k=>k===gone)) s.win="deck-out, immediate";
}
function treasure(s,k=1) {for(let i=0;i<k;i++) enter(s,T);}
function takeCards(s,take,count,where,source) {
  const k=Math.min(size(s),count);
  const wasUnknown=s.hidden.length>0;
  const known=s.top.slice();
  if(where==="draw" && s.next) {
    if(take[0]===s.next && count===1) {s.hand.push(s.next);if(s.exiled) s.iffy.push(s.next);s.next=null;s.unknown--;s.ok=true;return;}
    s.maybe.push(s.next);s.next=null;
  }
  if(where==="play" && s.next) {
    if(source===J) s.ok=s.exiled=true;
    if(source===J && take[0]===s.next) {s.playable.push(s.next);s.next=null;s.unknown-=k;return;}
    s.maybe.push(s.next);s.next=null;
  }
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
    if((where==="draw" || where==="play" && source===J) && !s.lucky) {s.maybe.push(...s.library);s.ok=true;}
    if(where==="play" && source===J && !s.lucky) s.exiled=true;
    s.unknown+=s.library.length-rest;
    s.library=[];
    s.hidden=[];
    if(where==="draw") s.hand.push(...Array(rest).fill(blank));
    if(where==="mill" && !exile(s)) s.grave.push(...Array(rest).fill(blank));
  }
}
function cast(s,m) {
  const {n,from}=m;
  if(s.iffy.includes(n)) remove(s.iffy,n);
  if(from==="hand") remove(s.hand,card(n));
  if(from==="grave") {
    leaveGrave(s,card(n));
    for(const f of m.fuel || []) leaveGrave(s,f);
  }
  if(from==="exile") remove(s.playable,card(n));
  let who;
  if(borrowed(from)) {
    const x=s.lent.find(x=>x.n===card(n) && x.from===from);
    who=x.who; s.lent=s.lent.filter(y=>y!==x);
  }
  if(from==="free") s.stack.pop();
  if(from==="command") {if(n===cmd[0]) s.rog++; else s.sil++;}
  const triggers=s.stack.length;
  if(m.sac) leave(s,m.sac,m.gy?"yard":"grave");
  if(m.discard) discard(s,m.discard);
  if(m.bounce) leave(s,m.bounce,"hand");
  for(const x of m.pitch || []) remove(s.hand,x);
  const pending=s.stack.splice(triggers);
  const q={...m,spell:true,...(who===undefined?{}:{lent:who})};
  push(s,q);
  const id=s.serial;
  s.stack.push(...pending);
  if(has(s,I)) add(s,"R");
  if(has(s,A) && !permanent(n)) treasure(s);
  if(s.storm===1 && has(s,"Lotho, Corrupt Shirriff")) {s.life--;treasure(s);}
  if(has(s,V) && !isCreature(n)) for(const x of [V,bird]) if(s.tapped.includes(x)) remove(s.tapped,x);
  if((n===F || n==="Flusterstorm") && s.storm) push(s,{kind:"storm",n,count:s.storm,on:m.on,target:m.target});
  if(has(s,X) && !m.pay.length) push(s,{kind:"bauble",n:X,on:id});
  s.storm++;
}
function counter(s,id,force=false,toExile=force,gy=false,copies=1) {
  const i=s.stack.findIndex(x=>x.id===id);
  if(i<0) return false;
  const q=s.stack[i];
  if(q.foe) {
    if(!force && (q.copies || 1)>copies) s.stack[i]={...q,copies:q.copies-copies};
    else s.stack.splice(i,1);
    return true;
  }
  if(!force && (has(s,"Hexing Squelcher") || q.n==="Hexing Squelcher")) return true;
  s.stack.splice(i,1);
  if(q.spell && !q.copy && !toExile && q.lent!==undefined) giveBack(s,q.n,q.lent);
  else if(q.spell && !q.copy && !toExile && (gy || !zoned(q.n)) && !q.back) bury(s,q.n);
  return true;
}
function resolve(s,m) {
  const q=s.stack.pop(), n=q.n;
  if(q.foe) {foeResolve(s,q,m);return;}
  if(q.kind==="discard") {
    // Its card has a name again but we don't know which: never let a sure line go past this trigger.
    if(q.pending && n===blank && !s.grave.includes(blank)) {s.lost=true;return;}
    if(q.pending) leaveGrave(s,n);
    return;
  }
  if(q.kind==="end") {
    if(q.cards) {s.hand.push(...q.cards);if(!s.extra) s.picked=true;}
    else if(n!==B) s.lost=true;
    else if(q.pending) leave(s,B);
    return;
  }
  if(q.kind==="bauble") {counter(s,q.on,false,false,m.gy);return;}
  if(q.kind==="zone") {s.flash=true;return;}
  if(q.kind==="gain") {
    if(q.army) {if(!has(s,army)) enter(s,army);}
    else {treasure(s,q.count);if(q.tapped) s.tapped.push(T);}
    return;
  }
  if(q.kind==="shaman") {if(s.grave.includes(q.target)) {leaveGrave(s,q.target);add(s,any);} return;}
  if(q.kind==="key") {if(s.tapped.includes(q.target)) remove(s.tapped,q.target);return;}
  if(q.kind==="break") {takeCards(s,m.take,1,"play",n);return;}
  if(q.kind==="pour") {
    if(q.both.includes(0)) {
      if(!size(s) || s.pact) s.lost=true;
      else takeCards(s,m.take,1,"draw",n);
    }
    for(const t of q.both) if(t) foeDraws(s,t-1);
    return;
  }
  if(q.kind==="sisay") {
    s.top=[];
    if(m.find) {remove(s.library,m.find);enter(s,m.find);}
    return;
  }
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
  if(q.kind==="draw" || n===W || n==="Gitaxian Probe" || n==="Manamorphose") {
    if(n==="Manamorphose") add(s,any,2);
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
  } else if(tutors.includes(n) && seeks(q)) {
    s.top=[];
    if(s.next) {s.maybe.push(s.next);s.next=null;}
    if(m.find) {
      const unsure=!s.library.includes(m.find);
      if(unsure) {remove(s.maybe,m.find);s.ok=true;}
      if(topTutors.includes(n)) {if(unsure) s.next=m.find;else s.top=[m.find];}
      else {
        if(unsure) s.unknown--;else remove(s.library,m.find);
        if(n==="Beseech the Mirror" && q.sac && !unsure && costs[m.find] && mv(m.find)<=4)
          push(s,{kind:"free",n:m.find});
        else {s.hand.push(m.find);if(unsure && s.exiled) s.iffy.push(m.find);}
      }
      }
    if(n==="Gamble" && m.discard) {
      if(s.lucky && s.hand.length>1) s.random.push("Gamble discards "+m.discard);
      discard(s,m.discard);
    }
    if(q.kind==="wish" && has(s,n)) leave(s,n,"opponent");
    if(n==="Vampiric Tutor" || n==="Imperial Seal") s.life-=2;
    if(n==="Summoner's Pact") s.owe=(s.owe || 0)+1;

  } else if(q.kind==="horn" || n===J) {
    if(q.mode==="mana" || q.mode==="both") add(s,"R",s.hands[q.target-1]);
    if(q.mode!=="mana") takeCards(s,m.take,n===J?3:2,"play",n);
  } else if(n==="Dark Ritual") add(s,"B",3);
  else if(n==="Cabal Ritual") add(s,"B",s.grave.length>=7?5:3);
  else if(n==="Culling the Weak") add(s,"B",4);
  else if(n==="Infernal Plunge") add(s,"R",3);
  else if(n==="Seething Song") add(s,"R",5);
  else if(n==="Strike It Rich") treasure(s);
  else if(byHand.includes(n)) s.gaps.push(n);
  else if(n==="Dramatic Reversal") s.tapped=s.tapped.filter(isLand);
  else if(n==="Culling Ritual") {        // only our own side: what the opponents have is unknown
    const hit=s.board.filter(x=>!isLand(x) && (token(x) || mv(x)<=2));
    for(const x of hit) leave(s,x);
    add(s,"BG",hit.length);
  }
  else if(n==="Entomb") {
    s.top=[];
    if(m.find) {remove(s.library,m.find);bury(s,m.find);}
  }
  else if(n==="Neoform") {
    s.top=[];
    if(m.find) {remove(s.library,m.find);enter(s,m.find);}
  }
  else if(n==="Reanimate" || n===sevinne || n==="Noxious Revival") {
    const x=q.target;
    if(s.grave.includes(x)) {
      leaveGrave(s,x);
      if(n==="Noxious Revival") {s.library.push(x);s.top.unshift(x);}
      else if(n==="Reanimate") {s.life-=mv(x);enter(s,x);}
      else arrive(s,x,m.use);
    }
    if(m.twin) {
      push(s,{kind:"copy",n,spell:true,copy:true,target:m.twin});
      if(has(s,A)) treasure(s);
    }
  }
  else if(n==="Snap") {
    if(has(s,q.target)) leave(s,q.target,"hand");
    for(const x of m.lands || []) if(s.tapped.includes(x)) remove(s.tapped,x);
  }
  else if(n==="Crop Rotation") {
    s.top=[];
    if(m.find) {remove(s.library,m.find);s.board.push(m.find);if(m.tapped) s.tapped.push(m.find);}
  }
  else if(n==="Pyretic Ritual" || n==="Desperate Ritual") add(s,"R",3);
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
      push(s,{...original,kind:"copy",copy:true,foe:false,...(m.target!==undefined?{target:m.target}:{}),
        ...(m.on?{on:m.on,aim:m.aim}:{}),...(m.mode?{mode:m.mode}:{})});
      if(has(s,A)) treasure(s);
    }
  } else if(counters.includes(n)) {
    if(n==="Mindbreak Trap") for(const id of q.ons) counter(s,id,true);
    if(q.target && has(s,q.target) && color(q.target).includes("U")) leave(s,q.target,m.gy?"yard":"grave");
    const theirs=!!s.stack.find(x=>x.id===q.on)?.foe;
    if(q.on && !m.pay && !(n==="Pyroblast" && !theirs && !color(q.aim).includes("U"))) {
      const hit=counter(s,q.on,n==="Mindbreak Trap",["Mindbreak Trap","Force of Negation"].includes(n),m.gy,q.copies || 1);
      if(hit && !theirs && n==="An Offer You Can't Refuse") treasure(s,2);
      if(hit && !theirs && n==="Swan Song") enter(s,bird);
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
      const theirs=leave(s,target,scramble || n==="Transmogrify"?"exile":m.gy?"yard":"grave");
      if(scramble && !zoned(target) && target!==T && !theirs) s.library.push(card(target));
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
    if(q.lent!==undefined && !q.copy) {
      if(n==="Mox Diamond" && !m.use) {giveBack(s,n,q.lent);return;}
      s.loan.push({n,who:q.lent});
    }
    arrive(s,n,m.use);
    return;
  } else if(redirects.includes(n)) {
    // Our own spell keeps its targets: no effect. Their counterspell is turned away from our spell,
    // except Mental Misstep, which needs another one-mana spell to point at.
    const i=s.stack.findIndex(x=>x.id===q.on && x.foe && !x.copy);
    if(i>=0 && n==="Commandeer") s.stack[i]={...s.stack[i],mine:true};
    if(i>=0 && m.to) s.stack[i]={...s.stack[i],on:m.to,ons:undefined,aim:m.aim};
    else if(i>=0 && s.stack[i].n!==misstep) s.stack[i]={...s.stack[i],on:0,ons:undefined,aim:""};
    else if(i>=0 && s.stack[i].foe) {
      const y=newAim(s,s.stack[i]);
      if(y) s.stack[i]={...s.stack[i],on:y.id,aim:y.n};
    }
  } else if(omitted.includes(n)) s.gaps.push(n);
  if(q.spell && !q.copy && q.lent!==undefined) {if(n!=="Mnemonic Betrayal") giveBack(s,n,q.lent);}
  else if(q.spell && !q.copy && !q.back && n!=="Mnemonic Betrayal") bury(s,n);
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
    case "foe": foeCast(s,m); break;
    case "turn": beginTurn(s,m);break;
    case "upkeep": finishUpkeep(s,m);break;
    case "pickup": pickUp(s,m);break;
    case "land": case "fetch": playLand(s,m);break;
    case "decline": case "resolve": resolve(s,m); break;
    case "pass": s.win="deck-out, pass the turn"; break;
    case "guide": remove(s.hand,m.n); add(s,m.n==="Elvish Spirit Guide"?"G":"R"); break;
    case "necro": s.life--; takeCards(s,m.take,1,"exile",N); s.down.push(m.take[0] || blank); break;
    case "led":
      leave(s,L);
      for(const n of s.hand.slice()) discard(s,n);
      add(s,m.c,3); break;
    case "relic": s.tapped.push(m.target); add(s,m.c); break;
    case "pour": case "sisay": push(s,m); break;
    case "shaman": case "key": s.tapped.push(m.n); push(s,m); break;
    case "break": leave(s,T); push(s,m); break;
    case "zone": s.tapped.push(m.n); push(s,m); leave(s,m.n); break;
    case "rain": case "treasure": case "star": case "wall":
      if(m.kind==="treasure") remove(s.board,T); else leave(s,m.n);   // leave() would give up a tapped Treasure first
      add(s,m.c); break;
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
  if(s.maybe.length || s.next || s.ok) tidy(state,s,m);
  if(!s.lucky && (state.pool || s.unknown)) track(state,s,m);
  return s;
}
function name(m) {
  if(m.kind==="foe") return "opponent casts "+m.n+" (target "+m.aim+")";
  const target = m.target===0?"self":typeof m.target==="number"?"opponent "+m.target:m.target;
  const details = [];
  if(m.k) details.push("pay "+m.k+" life");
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
  if(m.twin) details.push("copy for "+m.twin);
  if(m.lands?.length) details.push("untap "+m.lands.join(", "));
  if(m.both) details.push("players "+m.both.join(", "));
  if(m.back) details.push("flashback");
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
  if(s.hand.includes("Final Fortune") && !s.away) return null;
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
      action=(m.back?"Flash back ":m.fuel?"Escape ":m.from==="free"?"Cast for free ":m.from==="command"?"Cast from the command zone ":"Cast ")+n;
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
    } else if(m.kind==="foe") {
      action="The opponent casts "+n+" on "+m.aim;
      if(!s) stack.push({n,foe:true});
    } else if(m.kind==="resolve" && q?.foe) {
      const hit=s && (q.ons || [q.on]).some(id=>s.stack.some(x=>x.id===id) && !t.stack.some(x=>x.id===id));
      action=m.pay?"Pay "+m.pay.length+" for "+n:hit?q.aim+(n===trap?" is exiled":" is countered"):"";
      if(!s) stack.pop();
    } else if(m.kind==="turn") {
      action="Take the extra turn keeping "+m.keep.join(", ");
      above=false;
    } else if(m.kind==="upkeep") {
      const payment=m.pay.length?"Pay "+m.pay.join(" ")+" at upkeep. ":"";
      action=payment+(m.untap?"Untap Mana Vault. ":"")+(m.take?"Draw "+draw(m):"Skip the draw step");
    } else if(m.kind==="pickup") action="Go to the end step and pay "+m.k+" life to "+n+(m.take?.length?", picking up "+m.take.join(", ")+(m.k>m.take.length?" and "+(m.k-m.take.length)+" more":""):"")+". Keep the end-step triggers on the stack";
    else if(m.kind==="land") action="Play "+n+(m.tapped?" tapped":"")+(m.life?" for "+m.life+" life":"");
    else if(m.kind==="fetch") action="Fetch "+m.find+" with "+n+(m.tapped?" tapped":"")+", paying "+m.life+" life";
    else if(m.kind==="resolve") {
      if(m.copies) {
        action="Aim "+m.copies+" storm copies at "+target(m.target ?? m.aim);
        if(!s) stack.push({n,kind:"copy",target:m.target,copies:m.copies});
      } else if(q?.kind==="oracle" || !s && n===O && q?.n!==O)
        action=s?"Resolve Oracle with "+size(s)+" cards left and "+devotion(s)+" blue devotion":"Resolve the Oracle trigger";
      else if(q?.kind==="discard") action="";
      else if(q?.kind==="end") action=q.pending?"Sacrifice "+n:"";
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
    else if(m.kind==="necro") action="Pay 1 life to Necropotence: exile the top card face down";
    else if(m.kind==="guide") action="Exile "+n+" for "+(n==="Elvish Spirit Guide"?"G":"R");
    else if(m.kind==="pour") action="Activate "+n+": "+m.both.map(target).join(" and ")+" draw";
    else if(m.kind==="sisay") action="Activate Sisay";
    else if(m.kind==="shaman") action="Tap Deathrite Shaman, exiling "+m.target;
    else if(m.kind==="key") action="Untap "+m.target+" with "+n;
    else if(m.kind==="break") action="Sacrifice a Treasure to Professional Face-Breaker";
    else if(m.kind==="zone") action="Pay 1 and sacrifice Emergence Zone for flash";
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
const api={waits,byHand,bury,foeDrew,foeLoses,flashbacks,other,setup,hybrid,talismans,dorks,shock,fetchTypes,dualTypes,legendary,get any(){return any;},get cmd(){return cmd;},lands:Object.keys(landMana),idle,toEnd,describe,fortunes,keepMove,manaSource,certificate,wheelImpossible,mayBury,reply,initial,legalMoves,moves,applyMove,name,replay,size,devotion,decked,has,fast,graveAccess,
  costs,mv,isLand,isArtifact,isCreature,permanent,instant,topTutors,tutors,refills,omitted,
  R,S,O,F,B,L,N,D,V,W,A,I,T,G,M,P,C,J,H,X,Y,blank,bird,color,mayFind,mayFindAny};
if(typeof module!=="undefined" && module.exports) module.exports=api;
else root.NecroEngine=api;
})(globalThis);




};
mods["./luck"]=function(module,require){"use strict";
// Which lucky choices the searches may use. The engine still allows every legal one, and replay checks the line.
// careful = a gamble has to work whatever Consultation or Pact exiles, and blind draws are duds.
// modest = blind draws (Jeska's Will, Borne, Probe) are duds, everything else may be lucky.
const e=require("./engine");
const {C,P,V,W}=e;
const keys=[e.L,e.F,e.B,e.O,C,P,W,V,e.G,e.Y,"Wheel of Fortune","Windfall","Demonic Tutor","Dark Ritual","Cabal Ritual","Lotus Petal"];
const luck={careful:false,modest:false,moves,hides,robust,tidy};
const dud=s=>s.library.find(n=>e.isLand(n) && !s.top.includes(n)) || s.library.find(n=>!keys.includes(n) && !s.top.includes(n));
const duds=(s,rest)=>{const lands=rest.filter(n=>e.isLand(n));return lands.length>5?lands:lands.concat(rest.filter(n=>!e.isLand(n) && !keys.includes(n)).slice(0,6-lands.length));};
// Consultation for Pact: name what Pact would find. Floodcaller while Borne is still there: take Borne.
function hides(s,m) {
  return m.kind==="resolve" && !!m.find && (m.n===C && m.find===P || m.find===V && s.library.includes(W));
}
function* moves(s,quick) {
  const seen=new Set();
  for(const m of e.moves(s,quick || luck.careful)) {
    if(hides(s,m)) continue;
    if(!s.lucky) {yield m;continue;}
    if(luck.modest && m.kind==="resolve" && m.n!==e.F && m.take?.some(n=>!s.top.includes(n))) {
      const known=s.top.slice(0,m.take.length),rest=s.library.filter(n=>!s.top.includes(n));
      const take=[...known,...duds(s,rest).slice(0,m.take.length-known.length)],id=take.join("|");
      if(take.length===m.take.length && !seen.has(id)) {seen.add(id);yield {...m,take};}
      continue;
    }
    const dig=m.kind==="resolve" && [C,P].includes(m.n) && m.find && !s.top.length;
    if(dig && (quick || luck.careful)) {
      const rest=s.library.filter(n=>n!==m.find);
      if(luck.careful) {
        // Every useful card is gone, but enough lands are left that an empty library is not free either.
        const keep=duds(s,rest);
        if(rest.length-keep.length>=(m.skip||[]).length) yield {...m,skip:rest.filter(n=>!keep.includes(n))};
      } else {
        // The exiled cards are unknown: don't let deck list order throw the key cards away.
        rest.sort((a,b)=>keys.includes(a)-keys.includes(b));
        yield {...m,skip:rest.slice(0,(m.skip||[]).length)};
      }
      continue;
    }
    if(luck.careful) {
      // Paying life for the last cards only works when the dig happened to go deep.
      if(m.kind==="necro" && !s.top.length) continue;
      if(m.refill || m.n==="Gamble" && m.kind==="resolve" && s.hand.length) continue;
      const blind=(m.take||[]).filter(n=>!s.top.includes(n));
      if(blind.length && m.take.length<e.size(s)) {
        if(m.take.length>1 || blind[0]!==dud(s)) continue;
      }
    }
    yield m;
  }
}
// Only digs and dud draws may be left to chance.
function robust(p,line) {
  let s=e.initial(p,true);
  for(const m of line) {
    const t=e.applyMove(s,m);
    if(t.random.length>s.random.length && !(m.kind==="resolve" && [C,P].includes(m.n) && m.find) &&
      !(m.take?.length===1 && m.take[0]===dud(s))) return false;
    s=t;
  }
  return true;
}
// The line with the usual number of exiled cards, or null unless it wins after both a short and a very long dig.
function tidy(p,line) {
  const digs=line.filter(m=>m.kind==="resolve" && [C,P].includes(m.n) && m.find);
  if(!digs.length) return line;
  const used=new Set(line.flatMap(m=>[...(m.take||[]),m.find]));
  const version=pick=>line.map(m=>digs.includes(m)?{...m,skip:pick(m)}:m);
  const short=version(m=>[...m.skip].sort((a,b)=>keys.includes(a)-keys.includes(b)).slice(0,m.n===C?6:0));
  const ok=x=>{try{return !!e.replay(p,x,true).win;}catch{return false;}};
  let left=e.initial(p,true).library;
  const all=version(m=>{const gone=left.filter(n=>n!==m.find && !used.has(n));left=left.filter(n=>n!==m.find && !gone.includes(n));return gone;});
  return ok(short) && ok(all)?short:null;
}
module.exports=luck;

};
mods["./end-step"]=function(module,require){// Pre-flash reachability. The engine is the sole source of actions and
// transitions. This file supplies an optimistic bound and an exact frontier.
"use strict";
const e=require("./engine"), luck=require("./luck");
const {W,V,B,L,F,G,C,P,I,A,H,X}=e;
const offer="An Offer You Can't Refuse";
const flare="Flare of Duplication";
const access=[W,V,"Ad Nauseam",P,C];
const ritualAmounts={"Dark Ritual":"BBB","Cabal Ritual":"BBBBB","Culling the Weak":"BBBB",
  "Pyretic Ritual":"RRR","Seething Song":"RRRRR","Rain of Filth":""};

// This closure is an overestimate, used only to prove impossibility. Keep
// all initial mana, ignore costs and conflicts, assume threshold, let every
// ritual supply its full yield, and grant a second yield for a possible
// Flare. A mana source cannot be used more than once before flash, except
// for Grim Monolith whose four-mana untap costs more than the three it adds.
// Daze and bounce cannot replay a land or rock in this interval. A Bird can
// enable Drum or Tower, so count those even without an initial creature.
function bound(s,withoutExtra=false) {
  if(s.main || s.flash || s.stack.length || s.will || s.playable.length || s.future || s.extra ||
    [B,V,I,A,H,"Griselbrand"].some(n=>e.has(s,n)) || e.decked(s)) return null;
  const units=s.mana.slice();
  const hand=s.hand;
  const add=(c,k=1)=>{for(let i=0;i<k;i++) units.push(c);};
  const can=cost=> {
    if(units.length<e.mv(cost)) return false;
    const need=e.color(cost);
    function assign(i,rest) {
      if(i===need.length) return true;
      for(const c of new Set(rest)) if(c.includes(need[i])) {
        const left=rest.slice();left.splice(left.indexOf(c),1);
        if(assign(i+1,left)) return true;
      }
      return false;
    }
    return assign(0,units);
  };
  const up=s.board.filter(n=>!s.tapped.includes(n));
  for(const n of up) {
    if(n===L) add("UBR",3);
    else if(n==="Phyrexian Tower") add("B",2);
    else if(n==="Springleaf Drum" || n===s.mantle || n==="Starting Town" || n==="Talisman of Dominance" ||
       n==="Gemstone Caverns" && s.luck || n==="Chrome Mox" && !s.chrome || n==="Fellwar Stone" && !s.fellwar ||
       n==="Mox Opal" || n===e.T) add("UBR");
    else if(n==="Mox Amber") {
      const colors=s.board.filter(x=>[e.R,e.S].includes(x)).map(e.color).join("");
      if(colors) add(colors);
    } else {
      const act=e.manaSource(s,n);
      if(act==="CC" || act==="CCC") add("C",act.length);
      else if(act) add(act);
    }
  }
  if(hand.includes("Simian Spirit Guide")) add("R");
  // A Star can replace one paid mana with any color. Its draw is also a
  // possible exit. A free Station sacrifice can draw off a Star as well.
  if(up.includes(G) && e.has(s,"Chromatic Star")) return null;
  const castable=new Set();
  const double=hand.includes(flare)?2:1;
  let changed=true;
  while(changed) {
    changed=false;
    for(const n of hand) {
      if(!Object.hasOwn(ritualAmounts,n) && n!==offer || castable.has(n) || !can(n)) continue;
      castable.add(n);changed=true;
      if(n===offer) add("UBR",2*double);
      else if(n==="Rain of Filth") add("B",s.board.filter(e.isLand).length);
      else for(const c of ritualAmounts[n]) add(c,double);
    }
  }
  // Unknown draw/search may unlock a *new* ritual, flash or a refill.
  // Stop proving here rather than assuming a particular library order.
  if(units.length && up.some(n=>[X,"Wishclaw Talisman","Chromatic Star"].includes(n))) return null;
  for(const n of access) if(hand.includes(n) && can(n)) {
    if(n===C && e.size(s)<=6 || n===P && !e.size(s)) continue;
    if(n===W && !e.size(s)) continue;
    if(n==="Ad Nauseam" && !e.size(s)) continue;
    return null;
  }
  // Without access, all cards outside the hand are inaccessible. Storm
  // cannot exceed one cast per hand card. One Flare may copy Freeze once;
  // its copy does not storm. Station can fire once, plus once per Treasure
  // from Offer (the only artifact entry before flash). This overcounts even
  // the mill available if all three opponents could be targeted at will.
  let maxMill=0;
  if(hand.includes(F) && can(F)) maxMill=3*(s.storm+hand.length+double);
  if(e.has(s,G)) maxMill+=3*((up.includes(G)?1:0)+(castable.has(offer)?2*double:0));
  if(maxMill>=s.ops.reduce((a,b)=>a+b,0)) return null;
  // The extra turn resets mana and permits sorceries. A reachable Fortune
  // must leave this proof domain, even when no other exit is reachable.
  if(!withoutExtra && !s.away && hand.includes("Final Fortune") && can("Final Fortune")) return null;
  const gaps=[];
  return {reason:"End step exhausted by mana and mill bounds",gaps,
    proof:{mana:units.join(" ")||"none",maxMill,opponents:s.ops.slice(),possibleRituals:[...castable]}};
}

function frontier(p,deadline,stats,key) {
  const initial=e.initial(p,true);
  const pending=[{s:initial,depth:0}], seen=new Set(), exits=new Map(), gaps=new Set();
  let complete=true, skipped=false, win=null, conditional=null, pass=null;
  const addGap=x=>gaps.add(x);
  while(pending.length) {
    if(performance.now()>=deadline || seen.size>=25000*(stats.scale||1)) {complete=false;break;}
    const node=pending.pop(), s=node.s;
    const k=key(s);
    // A state includes ordered stack targets, tapped and sick flags, zones,
    // known top, exact mana, storm and life. Identical states have identical
    // continuations. No depth, score, or hand-size dominance is used.
    if(seen.has(k)) continue;
    seen.add(k);stats.nodes++;
    if(s.flash || e.has(s,V) || s.future) {exits.set(k,node);continue;}
    if(s.win==="possible refill") {conditional ||= node;continue;}
    if(s.win==="deck-out, pass the turn") {pass ||= node;continue;}
    if(s.win) {win=node;break;}
    const proof=bound(s);
    if(proof) {proof.gaps.forEach(addGap);continue;}
    for(const m of luck.careful?luck.moves(s):e.moves(s)) {
      // First the clock: a hidden Consultation or Pact comes with endless lists of exiled cards.
      if(performance.now()>=deadline) {complete=false;break;}
      if(luck.hides(s,m)) {skipped=true;continue;}
      if(e.idle(s,m)) continue;
      if(m.kind==="cast" && e.omitted.includes(m.n)) addGap(m.n);
      const t=e.applyMove(s,m);
      if(t.lost) continue;
      t.gaps.forEach(addGap);
      const child={s:t,parent:node,move:m,depth:node.depth+1};
      // The flash boundary is exact even if an earlier spell or a discard
      // trigger is still on the stack. Keep separate continuations for it.
      if(t.flash || e.has(t,V) || t.future) {
        const next=key(t);
        if(!exits.has(next)) exits.set(next,child);
      } else if(t.win==="possible refill") conditional ||= child;
      else if(t.win==="deck-out, pass the turn") pass ||= child;
      else if(t.win) {win=child;break;}
      else pending.push(child);
    }
    if(win || !complete) break;
  }
  return {complete:complete && !skipped && !luck.careful,exits:[...exits.values()],win,conditional,pass,gaps:[...gaps],states:seen.size};
}
module.exports={bound,frontier};


};
mods["./combo"]=function(module,require){"use strict";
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


};
mods["./fortune"]=function(module,require){"use strict";
const e=require("./engine");
const combo=require("./combo");
const {gather}=require("./gather");
const luck=require("./luck");
const {B,F,L,V,W,O,P,C,R,S,J}=e;
const {node,lineOf}=combo;
const offer="An Offer You Can't Refuse";
const fortune="Final Fortune", chance="Last Chance";
const wheels=["Windfall","Wheel of Fortune"];
const freeCounters=["Pact of Negation","Fierce Guardianship","Deflecting Swat"];
const support=["Lotus Petal","Mox Diamond","Chrome Mox","Mox Amber","Mox Opal","Sol Ring",
  "Dark Ritual","Culling the Weak","Infernal Plunge","Rite of Flame","Cabal Ritual","Mana Vault",
  "Arcane Signet","Grim Monolith","Talisman of Dominance","Springleaf Drum","Fellwar Stone",
  "Vexing Bauble","Simian Spirit Guide","Pyretic Ritual","Seething Song","Rain of Filth"];
const tutors=["Demonic Tutor","Beseech the Mirror","Diabolic Intent","Wishclaw Talisman","Demonic Counsel"];
const duals=["Volcanic Island","Underground Sea","Command Tower","Badlands","City of Brass",
  "Mana Confluence","Gemstone Caverns","Otawara, Soaring City"];
const spendable=m=>["tap","drum","mantle","guide","tower","treasure","rain","led"].includes(m.kind);
const pick=(s,pred)=>Array.from(e.moves(s,true)).find(pred);
function keepChoices(s,ends=false) {
  const hands=new Map();
  const max=Math.min(s.hand.length,e.has(s,e.D)?5:7);
  const land=duals.find(n=>s.hand.includes(n)) || s.hand.find(e.isLand);
  const wheel=wheels.find(n=>s.hand.includes(n));
  function add(...list) {
    const keep=[];
    for(const n of list.concat(s.hand)) {
      if(keep.length===max) break;
      if(s.hand.includes(n) && !keep.includes(n)) keep.push(n);
    }
    for(const n of s.hand) if(keep.length<max && n===e.blank) keep.push(n);
    const move=e.keepMove(s,keep);
    if(move) hands.set(keep.slice().sort().join("|"),move);
  }
  const oracle=[O,C,P];
  const pieces=[B,L,F,wheel];
  const mana=[land,...support];
  const get=[...tutors,P,C];
  if(!s.poly) {
    add(...oracle,...mana);
    add(...oracle,...get,...mana);
    add(O,P,...get,...mana);
    add(C,O,...get,...mana);
  }
  add(...pieces,...mana);
  add(...pieces,...get,...mana);
  add(...pieces,...mana.slice(1),land);
  add(...pieces,...get,...mana.slice(1),land);
  add(...pieces,"Mox Diamond",land,...get,...mana);
  add(...pieces,...get,"Dark Ritual","Culling the Weak","Lotus Petal",land,...mana);
  add(...pieces,...get,"Gitaxian Probe","Mystical Tutor","Vampiric Tutor",...mana);
  // No wheel in hand: a top tutor finds one and our own Freeze mills it.
  const tops=e.topTutors.filter(n=>s.hand.includes(n)),tower="Phyrexian Tower";
  if(tops.length && wheels.some(n=>e.mayFind(s,n))) {
    add(B,L,F,tops[0],land,...mana);
    add(B,L,F,tops[0],s.hand.includes(tower) && s.board.some(n=>[R,S].includes(n))?tower:land,"Lotus Petal",...mana);
  }
  // The extra turn's end step: a card tutored to the top comes to hand through Necropotence.
  if(ends && (e.has(s,e.N) || e.has(s,e.D))) {
    const top=e.topTutors.filter(n=>s.hand.includes(n));
    if(top.length) {
      add(...pieces,...top,W,...mana);
      add(...pieces.slice(0,3),W,...top,land,...mana);
      if(!s.poly) add(...oracle,W,...top,...mana);
    }
    if(s.hand.includes(W)) add(...pieces.slice(0,3),W,...get,...mana);
  }
  return [...hands.values()];
}
// Walk legal openings until an extra turn has been scheduled. This is a
// bounded witness search. The separate proof path never uses this queue
// or its restricted list of candidate spells and hands.
function openings(p,lucky,deadline,key,stats) {
  const root={s:e.initial(p,lucky),depth:0};
  const result=[],seen=new Set();
  const todo=[root];
  const eligible=[fortune,chance,W,V,offer,...freeCounters,
    "Flare of Duplication","Pyretic Ritual","Seething Song","Rain of Filth","Dark Ritual",
    "Cabal Ritual","Culling the Weak","Snapback","Chain of Vapor"];
  while(todo.length && result.length<8 && seen.size<1400 && performance.now()<deadline) {
    const at=todo.shift(), s=at.s;
    if(s.lost || s.win || s.extra) continue;
    const k=key(s);
    if(seen.has(k)) continue;
    seen.add(k);stats.nodes++;
    if(s.future && !s.stack.length) {result.push(at);continue;}
    if(at.depth>13) continue;
    const q=s.stack.at(-1);
    for(const m of e.moves(s,true)) {
      if(e.idle(s,m)) continue;
      if(m.kind==="resolve") {
        if(m.take?.length && s.lucky && m.take[0]!==fortune && m.take[0]!==chance) continue;
      } else if(m.kind==="cast") {
        if(!eligible.includes(m.n)) continue;
        if(m.n===W && s.flash || m.n===V && e.has(s,V)) continue;
        if(q?.foe && m.on && !s.stack.find(x=>x.id===m.on)?.foe) continue;
        if(!q?.foe && freeCounters.includes(m.n) && (!s.hand.includes(offer) || m.pay.length)) continue;
        if(m.n===offer && !m.aim) continue;
        if(q && !m.aim && m.n!==offer && !e.fortunes.includes(m.n)) continue;
        if(m.n==="Chain of Vapor" || m.n==="Snapback") continue;
      } else if(m.kind!=="foe" && (!spendable(m) || m.kind==="led")) continue;
      const child=node(at,m);
      if(!child.s.lost) todo.push(child);
    }
  }
  return result;
}
function startExtra(at,keep) {
  let current=node(at,keep);
  // Pay Pact from the untapped board before the main phase, where possible.
  while(current.s.upkeep && !current.s.lost) {
    let next=pick(current.s,m=>m.kind==="upkeep" && !m.untap);
    if(!next && current.s.debt) next=pick(current.s,m=>spendable(m) && m.kind!=="led");
    if(!next) return null;
    current=node(current,next);
  }
  if(current.s.lost) return null;
  return current;
}
function search(p,lucky,deadline,key,stats,hunt,ends=false) {
  const end=Math.min(deadline,performance.now()+Math.max(30,(deadline-performance.now())*0.2));
  const starts=openings(p,lucky,end,key,stats);
  const roots=[];
  for(const at of starts) {
    for(const keep of keepChoices(at.s,ends)) {
      const root=startExtra(at,keep);
      if(root) roots.push(root);
    }
  }
  if(!roots.length) return null;
  const seen=new Set();
  const candidates=roots.filter(x=>{
    const k=key(x.s);
    if(seen.has(k)) return false;
    seen.add(k);return true;
  });
  if(!lucky && !ends) {
    const found=gather(p,performance.now()+(deadline-performance.now())*0.5,key,stats,candidates);
    if(found && found.line.at(-1).kind!=="pass") return found;
  }
  return hunt(p,lucky,deadline,stats,candidates,true,ends);
}
// Necropotence skips our draw, so a card on top of the library needs Jeska's Will (with a commander) or Probe.
const probe="Gitaxian Probe";
const reach=s=>[J,probe].filter(n=>s.hand.includes(n) && (n!==J || s.board.some(x=>e.cmd.includes(x))));
// Like openings, but only the mana, the extra turn and a tutor that puts a missing piece on top.
function stacked(p,lucky,deadline,key,stats) {
  const todo=[{s:e.initial(p,lucky),depth:0}],seen=new Set(),out=new Map();
  const mana=["Dark Ritual","Seething Song","Pyretic Ritual","Cabal Ritual"];
  while(todo.length && out.size<12 && seen.size<3000 && performance.now()<deadline) {
    const at=todo.shift(),s=at.s;
    if(s.lost || s.win || s.extra) continue;
    const k=key(s);
    if(seen.has(k)) continue;
    seen.add(k);stats.nodes++;
    if(s.future && !s.stack.length && (s.top.length || s.next)) {
      const id=[s.top[0] || s.next,s.life,s.hand.length].join("|");
      if(!out.has(id)) out.set(id,at);
      continue;
    }
    if(at.depth>13 || !reach(s).length) continue;
    const q=s.stack.at(-1);
    for(const m of e.moves(s,true)) {
      if(e.idle(s,m)) continue;
      if(m.kind==="cast") {
        if(q && !e.waits(q)) continue;
        if(e.topTutors.includes(m.n)?s.top.length || s.next:![fortune,chance].includes(m.n)?!mana.includes(m.n):s.future) continue;
      } else if(m.kind==="resolve") {
        if(q.foe || e.topTutors.includes(q.n) && ![B,L,F,...(s.poly?[]:[O])].includes(m.find) || m.find && s.hand.includes(m.find)) continue;
      } else if(!spendable(m) || m.kind==="led") continue;
      const child=node(at,m);
      if(!child.s.lost) todo.push(child);
    }
  }
  return [...out.values()];
}
function keepForTop(s) {
  const hands=new Map(),top=s.top[0] || s.next,max=Math.min(s.hand.length,e.has(s,e.D)?5:7);
  const has=n=>s.hand.includes(n),land=duals.find(has) || s.hand.find(e.isLand),wheel=wheels.find(has);
  function add(...list) {
    const keep=[];
    for(const n of list) if(keep.length<max && has(n) && !keep.includes(n)) keep.push(n);
    for(const n of s.hand) if(keep.length<max && !keep.includes(n)) keep.push(n);
    const move=e.keepMove(s,keep);
    if(move) hands.set(keep.slice().sort().join("|"),move);
  }
  const tops=top?[null]:e.topTutors.filter(has);
  for(const draw of reach(s)) for(const t of tops) {
    const pieces=[draw,t,...[B,L,F].filter(n=>n!==top)],fast=["Mox Amber","Lotus Petal","Dark Ritual"];
    add(...pieces,land,...fast,"Gamble",offer,wheel,...support);
    add(...pieces,land,"Mox Amber","Dark Ritual","Gamble",offer,...support);
    add(...pieces,wheel,land,...fast,...support);
    add(...pieces,...tutors,land,...fast,...support);
    add(...pieces,J,probe,land,...fast,"Gamble",...support);
    if(!s.poly) add(draw,t,...[O,C,P].filter(n=>n!==top),land,...fast,...support);
  }
  return [...hands.values()];
}
// The best ways to pay for Jeska's Will or Probe while the card on top is what we want: the most blue and the most mana left.
function takeTop(root,deadline,key) {
  const want=root.s.top[0],todo=[root],seen=new Set(),out=[];
  const cheap=["Mox Amber","Lotus Petal","Sol Ring","Mox Opal","Dark Ritual","Rite of Flame","Mana Vault"];
  const count=(s,c)=>s.mana.filter(x=>!c || x.includes(c)).length+s.board.filter(n=>!s.tapped.includes(n) && (c!=="U" || n!=="Badlands") && e.isLand(n)).length;
  while(todo.length && out.length<40 && seen.size<1500 && performance.now()<deadline) {
    const at=todo.shift(),s=at.s;
    for(const m of luck.moves(s,true)) {
      if(e.idle(s,m)) continue;
      if(m.kind==="cast"?s.stack.some(q=>!e.waits(q)) || !(cheap.includes(m.n) || m.n===J && m.mode==="both" || m.n===probe):
        m.kind!=="resolve" && m.kind!=="land" && (!spendable(m) || m.kind==="led")) continue;
      const child=node(at,m),t=child.s;
      if(t.lost || t.gaps.length>s.gaps.length) continue;
      if(t.hand.includes(want) || t.playable.includes(want)) {out.push(child);continue;}
      const k=key(t);
      if(!t.top.length || seen.has(k)) continue;
      seen.add(k);todo.push(child);
    }
  }
  const worth=s=>count(s,"U")*3+count(s)+s.hand.length+s.storm;
  return out.sort((a,b)=>worth(b.s)-worth(a.s)).slice(0,2);
}
// Show the usual case: Gamble discards something we can miss.
function settled(s,line,quick) {
  let at=e.initial({state:s},true);
  for(const [i,m] of line.entries()) {
    if(m.n==="Gamble" && m.kind==="resolve" && m.find) for(const discard of new Set(at.hand.filter(n=>![B,L,F].includes(n)))) {
      const move={...m,discard},t=e.applyMove(at,move),rest=!t.lost && !t.win && quick.another({state:t},300);
      if(rest && rest.line.at(-1).kind!=="pass") return [...line.slice(0,i),move,...rest.line];
    }
    at=e.applyMove(at,m);
  }
  return line;
}
// quick = {another, afterwards, chance}: short searches from solver.js.
function onTop(p,lucky,deadline,key,stats,hunt,quick) {
  const s=e.initial(p,lucky),now=performance.now();
  if(!reach(s).length || !s.hand.some(n=>e.topTutors.includes(n))) return null;
  const starts=[...stacked(p,lucky,now+(deadline-now)*0.2,key,stats),...openings(p,lucky,now+(deadline-now)*0.3,key,stats).slice(0,3)];
  const roots=new Map();
  for(const at of starts) for(const keep of keepForTop(at.s)) {
    const root=startExtra(at,keep);
    if(root && !roots.has(key(root.s))) roots.set(key(root.s),root);
  }
  const list=[...roots.values()];
  if(!list.length) return null;
  const until=performance.now()+(deadline-performance.now())*0.25,ahead=[];
  luck.modest=lucky;
  try {for(const x of list) if(x.s.top.length && performance.now()<until) ahead.push(...takeTop(x,Math.min(until,performance.now()+120),key));}
  finally {luck.modest=false;}
  if(!lucky) {
    const found=gather(p,performance.now()+(deadline-performance.now())*0.6,key,stats,[...ahead,...list]);
    if(found && found.line.at(-1).kind!=="pass") return found;
  }
  const real=x=>x && x.line.at(-1).kind!=="pass" && !(lucky && /refill/.test(e.replay(p,x.line,true).win))?x:null;
  // First the gambles that don't need a lucky card from Jeska's Will.
  if(lucky) {
    luck.modest=true;
    try {
      const end=performance.now()+(deadline-performance.now())*0.7;
      let best=null,most=0;
      for(const x of [...ahead,...list.filter(x=>x.s.top.length)]) {
        if(performance.now()>end || most>=0.7) break;
        const more=quick.another({state:x.s},400);
        if(!more || !real({line:[...lineOf(x),...more.line]})) continue;
        luck.modest=false;
        const line=settled(x.s,more.line,quick),k=quick.chance({state:x.s},line),found={line:[...lineOf(x),...line]};
        luck.modest=true;
        if(k>most) {most=k;best=found;}
      }
      if(best) return best;
    } finally {luck.modest=false;}
  }
  return real(hunt(p,lucky,deadline,stats,list,true));
}
module.exports={search,openings,keepChoices,startExtra,onTop,stacked,keepForTop,takeTop};

};
mods["./shorten"]=function(module,require){"use strict";
const e=require("./engine");
// A delete attempt can renumber spell IDs. Track the original stack entries
// so targeting the same object remains possible after an earlier deletion.
function annotate(p,line,lucky) {
  let s=e.initial(p,lucky);
  const steps=[], groups=new Map();
  for(let i=0;i<line.length;i++) {
    const m=line[i], top=s.stack.at(-1);
    const resolves=m.kind==="resolve" || m.kind==="decline";
    const step={m,top:resolves?top?.id:undefined,trigger:resolves?top?.kind:undefined,lastPacket:resolves && top?.count===m.copies,ids:[]};
    if(resolves && groups.has(top?.id)) groups.get(top.id).push(i);
    const next=e.applyMove(s,m);
    for(const q of next.stack) if(q.id>s.serial) {
      step.ids.push(q.id);
      const group=groups.get(top?.id);
      if(resolves && group && ["storm","allocate","copy","bauble","free"].includes(q.kind)) groups.set(q.id,group);
      else if(!resolves) {
        if(!groups.has(q.id)) groups.set(q.id,[i]);
      }
    }
    steps.push(step);
    s=next;
  }
  return {steps,groups:[...groups.values()]};
}
function same(a,b) {return JSON.stringify(a)===JSON.stringify(b);}
function attempt(p,steps,drop,lucky,goal,deadline) {
  let s=e.initial(p,lucky);
  const ids=new Map(), kept=[];
  for(let i=0;i<steps.length;i++) {
    if(drop.has(i)) continue;
    if(performance.now()>deadline) return null;
    const step=steps[i], m={...step.m};
    if(m.on!==undefined) {
      if(!ids.has(m.on)) return null;
      m.on=ids.get(m.on);
    }
    if(m.ons) {
      if(m.ons.some(id=>!ids.has(id))) return null;
      m.ons=m.ons.map(id=>ids.get(id));
    }
    if(step.top!==undefined && (!ids.has(step.top) || s.stack.at(-1)?.id!==ids.get(step.top))) return null;
    if(step.lastPacket && m.copies) m.copies=s.stack.at(-1).count;
    // Preserve costs and outcomes. The engine can choose the same legal
    // payment in a different order. Do not invent a different lucky draw.
    let found;
    for(const x of e.moves(s,false,m)) {
      if(same(x,m)) {found=x;break;}
    }
    if(!found && m.fuel) {
      // A deleted spell may have been incidental escape fuel. Replace it
      // only with another engine-generated payment for the same action.
      for(const x of e.moves(s,true)) if(x.fuel && same({...x,fuel:m.fuel},m)) {found=x;break;}
    }
    if(!found) return null;
    const next=e.applyMove(s,found);
    if(next.lost) return null;
    const created=next.stack.filter(q=>q.id>s.serial);
    if(created.length!==step.ids.length) return null;
    for(let j=0;j<created.length;j++) ids.set(step.ids[j],created[j].id);
    kept.push(found);
    s=next;
  }
  if(s.win!==goal) return null;
  // Use the public replay gate for every accepted deletion, including
  // passes. A changed state can invalidate the original wheel proof.
  const replay=e.replay(p,kept,lucky);
  return {line:kept,proof:goal==="deck-out, pass the turn"?e.wheelImpossible(replay.state):undefined};
}
function shorten(p,found,lucky,deadline) {
  const goal=e.replay(p,found.line,lucky).win;
  let best=found, changed=true;
  while(changed && performance.now()<deadline) {
    changed=false;
    const {steps,groups}=annotate(p,best.line,lucky);
    const ranges=[];
    // Try whole spells, abilities and their resolutions first. Include
    // consecutive runs so a spell and a mana source can disappear together.
    for(const group of groups) {
      ranges.push(group);
      const start=group[0],end=group.at(-1);
      if(end>start+1) ranges.push(Array.from({length:end-start+1},(_,i)=>start+i));
    }
    // A counter and the spell it removes may only be deletable together.
    // Include that linked pair even when its targets resolve out of order.
    for(let i=0;i<steps.length;i++) {
      const target=steps[i].m.on;
      if(target===undefined) continue;
      const source=steps.findIndex(x=>x.ids.includes(target));
      if(source<0) continue;
      const pair=groups.filter(g=>g[0]===source || g[0]===i).flat();
      if(pair.length) ranges.push([...new Set(pair)].sort((a,b)=>a-b));
    }
    for(let i=0;i<steps.length;i++) ranges.push([i]);
    const seen=new Set();
    for(const range of ranges) {
      if(performance.now()>=deadline) break;
      const k=range.join(",");
      if(seen.has(k)) continue;
      seen.add(k);
      const candidate=attempt(p,steps,new Set(range),lucky,goal,deadline);
      if(candidate && candidate.line.length<best.line.length) {
        best=candidate;changed=true;break;
      }
    }
  }
  return best;
}
function prefer(a,b) {
  if(!a || !b) return a || b;
  const quality=x=>x.line.at(-1).kind==="pass"?1:x.line.at(-1).refill?0:2;
  if(quality(a)!==quality(b)) return quality(a)>quality(b)?a:b;
  return a.line.length<=b.line.length?a:b;
}
module.exports={shorten,prefer};

};
mods["./refill"]=function(module,require){"use strict";
// A line that ends in a refill (Ad Nauseam, a wheel, Griselbrand) is only a gamble if the new cards can win.
// Deal the refill from shuffled libraries and look for a guaranteed win from there; one hit is enough.
const e=require("./engine");
const wheels=["Wheel of Fortune","Windfall"];
function shuffled(s,rnd) {
  const a=s.library.filter(n=>!s.top.includes(n));
  for(let i=a.length-1;i>0;i--) {const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return s.top.concat(a);
}
// s = just before the refill resolves, m = that move. Null: this refill kills us.
function deal(s,m,rnd) {
  const t=e.applyMove(s,m), order=shuffled(t,rnd);
  t.win=null;t.top=[];
  const draw=n=>{t.library.splice(t.library.indexOf(n),1);t.hand.push(n);};
  if(m.n==="Ad Nauseam") {
    // Stop at the last moment: the kindest play, so a refill is never thrown out unfairly.
    for(const n of order) {if(t.life-e.mv(n)<=0) break;t.life-=e.mv(n);draw(n);}
    return t;
  }
  const count=m.n==="Windfall"?Math.max(s.hand.length,...s.hands):7;
  if(count>order.length) return null;
  if(wheels.includes(m.n)) {
    const old=t.hand;t.hand=[];
    if(!t.will && !e.has(t,e.D)) for(const n of old) {
      t.grave.push(n);
      if(e.has(t,e.N)) t.stack.push({kind:"discard",n,pending:true,id:++t.serial});
    }
    t.ops=t.ops.map(k=>Math.max(0,k-count));t.hands=t.hands.map(()=>count);
    for(const i of [0,1,2]) if(s.ops[i]>=count) e.foeDrew(t,i,count);else e.foeLoses(t,i);
  }
  order.slice(0,count).forEach(draw);
  return t;
}
// search(position) -> a guaranteed line or null. Returns {wins,tries}; stops after `enough` wins.
function check(p,line,deadline,search,enough=1,tries=60) {
  let s=e.initial(p,true),seed=1;
  const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  for(const m of line.slice(0,-1)) s=e.applyMove(s,m);
  const out={wins:0,tries:0};
  while(out.tries<tries && out.wins<enough && performance.now()<deadline) {
    const t=deal(s,line.at(-1),rnd);
    out.tries++;
    if(t && !t.lost && search({state:t})) out.wins++;
  }
  return out;
}
module.exports={check,deal};

};
mods["./gather"]=function(module,require){"use strict";
// Looks for a guaranteed win in whole plays instead of single clicks: cast something, let it resolve, tap what gives mana.
// Aims at the missing pieces of Breach + LED + Brain Freeze or Oracle + Consultation/Pact. Every move comes from the engine,
// so a line it returns is legal; finding nothing says nothing about the board.
const e=require("./engine");
const combo=require("./combo");
const {node,lineOf}=combo;
const {R,S,B,L,F,O,C,P,W,V,X,Y,G,J,I,A}=e;
const offer="An Offer You Can't Refuse";
const wheels=["Wheel of Fortune","Windfall"];
const decoys=["Fierce Guardianship","Pact of Negation","Deflecting Swat"];
const rituals=["Dark Ritual","Cabal Ritual","Culling the Weak","Infernal Plunge","Pyretic Ritual","Desperate Ritual","Seething Song","Rite of Flame","Rain of Filth"];
const rocks=["Sol Ring","Mana Vault","Grim Monolith","Lotus Petal","Mox Opal","Mox Diamond","Mox Amber","Chrome Mox","Arcane Signet",
  "Fellwar Stone","Springleaf Drum","Paradise Mantle","Relic of Legends",...Object.keys(e.talismans)];
const bargain="Beseech the Mirror";
const draws=["Gitaxian Probe","Chromatic Star",X];
const playable=new Set([B,L,O,W,V,I,A,J,"Wishclaw Talisman","Simian Spirit Guide",...rituals,...rocks,...draws,...e.tutors.filter(n=>n!=="Gamble")]);
const has=(s,n)=>s.hand.includes(n) || s.playable.includes(n) || e.graveAccess(s) && s.grave.includes(n);
const canDraw=s=>has(s,J) && (e.has(s,B) || s.board.some(x=>e.cmd.includes(x))) || [W,...draws].some(n=>has(s,n)) || [X,"Chromatic Star"].some(n=>e.has(s,n));
const ready=s=>s.main || s.flash;
const colour=x=>x==="C"?0:x.length;
const quiet=s=>!s.stack.length || e.waits(s.stack.at(-1));

function missing(s) {
  const got=n=>has(s,n) || e.has(s,n);
  const a=[B,L,F].filter(n=>!got(n));
  const out=[a];
  if(got(O) || e.mayFind(s,O)) out.push([...(got(O)?[]:[O]),...(got(C) || got(P)?[]:[C])]);
  return out;
}
function value(s) {
  const pool=s.mana.length+s.board.filter(n=>!s.tapped.includes(n) && e.isLand(n)).length*0.5;
  const tutors=[...s.hand,...s.playable].filter(n=>e.tutors.includes(n) && n!=="Gamble" && (!e.topTutors.includes(n) || canDraw(s))).length+
    (e.has(s,"Wishclaw Talisman")?1:0);
  const top=s.next || s.top[0];
  const waiting=s.hand.filter(n=>rituals.includes(n)).length*1.5+s.hand.filter(n=>rocks.includes(n)).length+s.hand.filter(n=>draws.includes(n)).length*3;
  let best=-1e9;
  for(const [i,need] of missing(s).entries()) {
    const left=need.filter(n=>n!==top || !canDraw(s)).length;
    const lost=need.filter(n=>n!==top && !e.mayFind(s,n) && !(n===C && e.mayFind(s,P))).length;
    best=Math.max(best,-60*left-150*lost+15*Math.min(left,tutors)+(need.length-left)*-10+(i?6:0));
  }
  const colours=["U","B","R"].filter(c=>s.mana.some(x=>x.includes(c))).length;
  return best+(ready(s)?55:e.has(s,V)?45:0)+Math.min(12,pool)*6+colours*4+waiting+(e.has(s,B)?35:0)+Math.min(s.storm,20)+
    Math.min(s.grave.length,12)-(e.has(s,X)?6:0)-(s.life<3?4:0);
}
// What value() misses: with Breach out or about to arrive, tutors in the graveyard work again, and Jeska's Will is seven mana.
function promise(s) {
  const breach=e.has(s,B) || has(s,B) || (s.next || s.top[0])===B && canDraw(s);
  if(!breach) return 0;
  const again=s.grave.filter(n=>e.tutors.includes(n) && n!=="Gamble").length;
  return 40+15*again+(s.hand.includes(J)?30:s.grave.includes(J)?15:0);
}
// The cheapest way to pay: colourless first, then the colour we have most of.
function thrift(s,m) {
  return (m.pay || []).reduce((t,x)=>t+colour(x)*20-s.mana.filter(y=>y===x).length,0)+(m.life || 0)*15+(m.pitch || []).length*30;
}
function variants(s,moves) {
  const best=new Map();
  for(const m of moves) {
    const k=[m.n,m.from,m.sac,m.aim,m.target,m.mode,m.on].join("|"),v=thrift(s,m),old=best.get(k);
    if(!old || v<old[1]) best.set(k,[m,v]);
  }
  return [...best.values()].map(x=>x[0]);
}
// Everything that makes mana without giving up something we need.
function tap(at) {
  for(let i=0;i<30;i++) {
    let pick=null,best=-1;
    for(const m of e.moves(at.s,true)) {
      if(!["tap","mantle","drum","treasure","rain","guide"].includes(m.kind)) continue;
      if((m.life || 0) && at.s.life-m.life<4) continue;
      const v=(m.c?colour(m.c):1)*2+(m.c?.length>1 && m.c[0]===m.c[1]?6:0)-(m.life || 0)+(m.kind==="rain"?-5:0)+(m.target===R?1:0)+10;
      if(v>best) {best=v;pick=m;}
    }
    if(!pick) return at;
    at=node(at,pick);
  }
  return at;
}
function resolutions(s) {
  const q=s.stack.at(-1),list=[];
  const all=[];
  for(const m of e.moves(s,true)) {
    if(m.kind==="foe") return [m];
    if(m.kind==="resolve" || m.kind==="decline" || m.kind==="cast" && m.from==="free") all.push(m);
  }
  if(q.kind==="free") return variants(s,all.filter(m=>m.kind==="cast")).concat(all.filter(m=>m.kind==="decline"));
  if(e.tutors.includes(q.n) && all.some(m=>m.find)) {
    const need=new Set(missing(s).flat()),done=missing(s).some(x=>!x.length);
    if(need.has(C)) need.add(P);
    if(!ready(s)) need.add(W);
    if(done || need.size<2) for(const n of wheels) need.add(n);
    for(const m of all) if(need.has(m.find)) list.push(m);
    for(const n of ["Dark Ritual","Lotus Petal","Demonic Tutor",Y]) {const m=all.find(x=>x.find===n);if(m && list.length<6) list.push(m);}
    return list.slice(0,7);
  }
  if(q.n==="Mox Diamond" || q.n==="Chrome Mox") {
    const keep=new Set([B,L,F,O,C,P,W,offer,...wheels,...rituals,...e.tutors]);
    const uses=all.filter(m=>m.use).sort((a,b)=>keep.has(a.use)-keep.has(b.use) || e.color(b.use).length-e.color(a.use).length);
    const out=[];
    for(const m of uses) if(out.length<3 && !out.some(x=>q.n==="Mox Diamond" || e.color(x.use)===e.color(m.use))) out.push(m);
    return out;
  }
  return all.slice(0,1);
}
// Let the stack resolve down to `floor` entries (Necropotence's exile triggers may stay: the cards are still in the graveyard).
function settle(at,floor=0,limit=9) {
  let todo=[at];const out=[];
  for(let i=0;todo.length && i<60;i++) {
    const n=todo.shift();
    if(n.s.lost || n.s.gaps.length>at.s.gaps.length) continue;
    if(n.s.win) {out.push(n);continue;}
    if(n.s.stack.length<=floor || quiet(n.s)) {out.push(n);continue;}
    for(const m of resolutions(n.s)) if(out.length+todo.length<limit) todo.push(node(n,m));
  }
  return out;
}
function* plays(at) {
  const s=at.s,moves=[...e.moves(s,true)].filter(m=>!e.idle(s,m));
  const casts=variants(s,moves.filter(m=>m.kind==="cast" && playable.has(m.n) && !(e.tutors.includes(m.n) && !e.mayFindAny(s))));
  const free=s.board.includes(X)?[X]:[];
  // Beseech casts what it finds for free if it eats something: a rock that is already tapped costs nothing.
  const spare=s.board.find(n=>rocks.includes(n) && s.tapped.includes(n)) || [e.N,e.D].find(n=>s.board.includes(n));
  for(const m of casts) {
    if(free.length && !m.pay.length) continue;                     // our own Bauble would counter it
    if(m.sac && ![R,S].includes(m.sac) && m.sac!==e.T && !(m.n===bargain && m.sac===spare)) continue;
    if(m.n==="Rain of Filth" && s.rain || m.n===W && s.flash && !s.next && !s.top.length && !s.library.length) continue;
    const up=node(at,m);
    yield* settle(up);
    if(e.tutors.includes(m.n) && e.has(up.s,L) && m.n!=="Wishclaw Talisman")      // hold the tutor, crack LED, find the card afterwards
      for(const c of ["R","B","U"]) {const x=[...e.moves(up.s,true)].find(y=>y.kind==="led" && y.c===c);if(x) yield* settle(node(up,x));}
    // Offer on a free counterspell (or on a free spell itself) turns one blue into two Treasures.
    if(s.hand.includes(offer) && (rituals.includes(m.n) || rocks.includes(m.n) || m.n===W)) {
      const over=function*(base,aim) {
        const o=variants(base.s,[...e.moves(base.s,true)].filter(y=>y.kind==="cast" && y.n===offer && y.aim===aim))[0];
        if(o) yield* settle(node(base,o),0,3);
      };
      if(!m.pay.length) yield* over(up,m.n);
      for(const d of decoys) if(s.hand.includes(d)) {
        const y=[...e.moves(up.s,true)].find(z=>z.kind==="cast" && z.n===d && z.aim===m.n && !z.pay.length && !(z.pitch || []).length);
        if(y) {const base=node(up,y);yield* over(base,d);yield* over(tap(base),d);}
      }
    }
  }
  // Offer on our own Snapback, cast for free: two Treasures for one blue, and the creature stays.
  if(s.hand.includes(offer) && s.hand.includes("Snapback")) {
    const keep=n=>[offer,F,W,...e.tutors].includes(n);
    const back=moves.filter(m=>m.kind==="cast" && m.n==="Snapback" && m.pitch?.length===1 && !keep(m.pitch[0]))[0];
    if(back) {
      const up=node(at,back),o=variants(up.s,[...e.moves(up.s,true)].filter(y=>y.kind==="cast" && y.n===offer && y.aim==="Snapback"))[0];
      if(o) yield* settle(node(up,o),0,3);
    }
  }
  // With Breach out, LED pays for a tutor or Jeska's Will in the graveyard.
  if(e.has(s,B) && e.has(s,L)) for(const m of moves) if(m.kind==="led" && "BRU".includes(m.c)) yield node(at,m);
  for(const m of moves) {
    if(["draw","star","wish","tower"].includes(m.kind) && (!m.pay || thrift(s,m)===Math.min(...moves.filter(x=>x.kind===m.kind && x.n===m.n).map(x=>thrift(s,x)))))
      yield* settle(node(at,m));
    if(m.kind==="untap" && m.n==="Grim Monolith" && s.mana.length>5) yield* settle(node(at,m));
  }
}
function finish(at,deadline) {
  const s=at.s;
  if(!ready(s)) {if(!e.has(s,V)) return null;}
  if(e.has(s,B) && (has(s,F)) && (has(s,L) || e.has(s,L))) {
    const x=combo.finish(at,Math.min(deadline,performance.now()+400));
    if(x && (x.line.at(-1).kind!=="pass" || x.proof)) return x;
    if(x) return {...x,weak:true};
  }
  if(!e.has(s,B) && has(s,O)) {const x=combo.oracle(at,deadline);if(x) return x;}
  if(has(s,O) && (has(s,C) || has(s,P))) {
    const o=variants(s,[...e.moves(s,true)].filter(m=>m.kind==="cast" && m.n===O))[0];
    if(o) {
      let n=node(at,o);
      for(let i=0;i<4 && !n.s.lost && n.s.stack.at(-1)?.kind!=="oracle";i++) {const m=[...e.moves(n.s,true)].find(y=>y.kind==="resolve" || y.kind==="foe");if(!m)return null;n=node(n,m);}
      const c=n.s.stack.at(-1)?.kind==="oracle" && variants(n.s,[...e.moves(n.s,true)].filter(m=>m.kind==="cast" && [C,P].includes(m.n)))[0];
      if(c) {
        n=node(n,c);
        for(let i=0;i<8 && !n.s.win && !n.s.lost && n.s.stack.length;i++) {
          const ms=[...e.moves(n.s,true)].filter(y=>y.kind==="resolve" || y.kind==="foe");
          const m=ms.find(y=>y.kind==="foe") || ms.find(y=>y.all) || ms[0];if(!m) return null;n=node(n,m);
        }
        if(n.s.win && !n.s.win.includes("refill")) return {line:lineOf(n)};
      }
    }
  }
  return null;
}
function gather(p,deadline,key,stats={nodes:0},starts=null) {
  const roots=(starts || [{s:e.initial(p,false),depth:0}]).flatMap(x=>[tap(x),x]);
  let weak=null;
  for(let width=10;width<=1300 && performance.now()<deadline;width*=3) {
    const seen=new Set();
    let beam=roots.slice(),more=false;
    for(let depth=0;depth<34 && beam.length;depth++) {
      const next=[];
      for(const at of beam) {
        if(performance.now()>=deadline) return weak;
        const f=finish(at,deadline);
        if(f && !f.weak) return f;
        if(f) weak ||= f;
        stats.nodes++;
        for(const raw of plays(at)) {
          if(raw.s.lost) continue;
          if(raw.s.win) {if(!raw.s.win.includes("refill") && !raw.s.win.includes("pass")) return {line:lineOf(raw)};continue;}
          const child=tap(raw);
          if(child.s.lost) continue;
          const k=key(child.s);
          if(seen.has(k)) continue;
          seen.add(k);
          child.value=value(child.s);next.push(child);
        }
      }
      next.sort((a,b)=>b.value-a.value);
      const groups=new Map();beam=[];
      for(const x of next) {
        const s=x.s,g=[missing(s).map(a=>a.join()).join("/"),s.next || s.top[0] || "",ready(s),e.has(s,B),s.storm].join("|"),n=groups.get(g) || 0;
        if(n>=Math.max(3,width/6)) {more=true;continue;}
        groups.set(g,n+1);beam.push(x);
        if(beam.length>=width) {more=true;break;}
      }
      const kept=new Set(beam);
      const late=next.filter(x=>!kept.has(x)).map(x=>[x,promise(x.s)]).filter(x=>x[1]).sort((a,b)=>b[0].value+b[1]-a[0].value-a[1]);
      for(const [x] of late.slice(0,Math.ceil(width/3))) beam.push(x);
    }
    if(!more) break;
  }
  return weak;
}
module.exports={gather};

};
mods["./seen"]=function(module,require){"use strict";
// A win that looks at the card Borne (or Probe, or a Star) draws before going on, as a player does.
// p.sees = the card that draw turns out to be; the engine then deals exactly that one. Everything else stays guaranteed.
// The line is written for one dull draw, and every other card in the library is checked: the same line, or one of its own.
const e=require("./engine"),{gather}=require("./gather"),{shorten}=require("./shorten");
const {W,B,L,F,O,C,P,V,G,J}=e;
const draws=[W,"Gitaxian Probe","Chromatic Star"];
const busy=new Set([B,L,F,O,C,P,W,V,G,J,...e.tutors,...e.refills,"Dark Ritual","Cabal Ritual","Seething Song","Pyretic Ritual","Culling the Weak","Rain of Filth"]);
const dull=n=>busy.has(n) || e.isArtifact(n)?9:e.isLand(n)?3:e.color(n).includes("U")?2:e.isCreature(n)?1:0;
const real=x=>x && (x.line.at(-1).kind!=="pass" || x.proof)?x:null;
const wins=(p,line)=>{try{const w=e.replay(p,line,false).win;return !w.includes("refill");}catch{return false;}};
// The line for `was`, played when `is` was drawn instead. Only the draw itself and escape fuel may mention the card.
const swap=(line,was,is)=>line.map(m=>({...m,
  ...(m.take?.length===1 && m.take[0]===was?{take:[is]}:{}),
  ...(m.fuel?.includes(was)?{fuel:m.fuel.map(n=>n===was?is:n).sort()}:{})}));
function seen(p,deadline,key) {
  const s=e.initial(p);
  if(s.unknown || s.top.length || s.next || s.foe?.length || !draws.some(n=>s.hand.includes(n) || e.has(s,n))) return null;
  const cards=[...new Set(s.library)].sort((a,b)=>dull(a)-dull(b)),now=()=>performance.now(),begin=now();
  let first=null,sees=null;
  for(const n of cards.slice(0,2)) {
    first=real(gather({...p,sees:n},Math.min(deadline,now()+(deadline-begin)*0.25),key));
    if(first) {sees=n;break;}
  }
  if(!first) return null;
  first=shorten({...p,sees},first,false,Math.min(deadline,now()+500));
  if(!wins({...p,sees},first.line)) return null;
  if(wins(p,first.line)) return {line:first.line,good:cards.length,of:cards.length};         // never needed to look
  let good=1;const open=[],bad=[];
  for(const n of cards) if(n!==sees) {if(wins({...p,sees:n},swap(first.line,sees,n))) good++;else open.push(n);}
  for(const n of open) {
    const left=deadline-now();
    const x=left>0 && real(gather({...p,sees:n},now()+Math.max(300,left/3),key));
    if(x && wins({...p,sees:n},x.line)) good++;else bad.push(n);
  }
  return {line:first.line,sees,good,of:cards.length,bad,own:open.length};
}
module.exports={seen};

};
mods["./solver"]=function(module,require){"use strict";
const e=require("./engine");
const endStep=require("./end-step");
const combo=require("./combo");
const fortune=require("./fortune");
const {gather}=require("./gather");
const {seen}=require("./seen");
const {prefer,shorten}=require("./shorten");
const refill=require("./refill");
const luck=require("./luck");
const {adapted}=require("./chance");
const {R,S,O,F,B,L,N,D,V,W,A,I,T,G,P,C,J,X,Y}=e;
const offer="An Offer You Can't Refuse";
const wheels=["Wheel of Fortune","Windfall"];
const rocks=["Mox Amber","Mox Opal","Mox Diamond","Chrome Mox","Lotus Petal","Sol Ring",
  "Mana Vault","Grim Monolith","Arcane Signet","Springleaf Drum","Chromatic Star","Relic of Legends",...Object.keys(e.talismans)];
const rituals=["Dark Ritual","Cabal Ritual","Culling the Weak","Infernal Plunge","Pyretic Ritual",
  "Seething Song","Rite of Flame","Rain of Filth","Desperate Ritual","Strike It Rich","Manamorphose","Culling Ritual","Tinder Wall"];
const power=[O,C,P,W,V,B,L,F,G,J,"Dark Ritual","Cabal Ritual","Lotus Petal","Mox Opal","Mox Diamond"];
const available=(s,n)=>s.hand.includes(n) || s.playable.includes(n) || s.lent.some(x=>x.n===n) || e.graveAccess(s) && s.grave.includes(n);
const onStack=(s,n)=>s.stack.some(q=>q.spell && q.n===n);
const isDraw=n=>[W,"Gitaxian Probe",X,"Chromatic Star"].includes(n);
const sum=a=>a.reduce((x,y)=>x+y,0);
const cheap=n=>e.costs[n]==="0";
function canonical(s) {
  // The only ordering that matters is the stack and the known top cards.
  // Stack references must follow the same renumbering as the spell ids.
  const map=new Map(s.stack.map((q,i)=>[q.id,i+1]));
  const stack=s.stack.map(q=>({...q,id:map.get(q.id),on:map.get(q.on)||0,ons:q.ons?.map(x=>map.get(x)||0)}));
  const sorted=a=>a.slice().sort();
  return JSON.stringify([s.life,s.storm,s.rog,s.sil,s.flash,s.rain,s.will,s.pact,s.owe,s.drew,
    s.future,s.extra,s.main,s.landDrop,s.turn,s.upkeep,s.debt,s.newFetch,
    s.mantle,s.chrome,s.luck,s.unknown,sorted(s.maybe),s.next,sorted(s.iffy||[]),s.exiled,s.pool && sorted(s.pool),sorted(s.down),s.ops,s.mana,sorted(s.board),sorted(s.tapped),sorted(s.sick),
    sorted(s.hand),sorted(s.grave),sorted(s.library),sorted(s.hidden),s.top,sorted(s.playable),s.lent.map(x=>x.n+x.from).sort(),s.loan.map(x=>x.n).sort(),stack,s.foe,s.theirs,s.race]);
}
function lineOf(node) {
  const line=[];
  for(;node.move;node=node.parent) line.push(node.move);
  return line.reverse();
}
// A max heap of alternative continuations. Scores affect only the order and
// the bounded search. The proof path below never uses these scores.
class Queue {
  constructor(){this.a=[];}
  push(x) {
    let i=this.a.length;
    while(i>0) {
      const p=(i-1)>>1;
      if(this.a[p].score>=x.score) break;
      this.a[i]=this.a[p]; i=p;
    }
    this.a[i]=x;
  }
  pop() {
    const a=this.a, best=a[0], tail=a.pop();
    if(a.length) {
      let i=0;
      while(2*i+1<a.length) {
        let j=2*i+1;
        if(j+1<a.length && a[j+1].score>a[j].score) j++;
        if(a[j].score<=tail.score) break;
        a[i]=a[j]; i=j;
      }
      a[i]=tail;
    }
    return best;
  }
}
// The extra turn's end step is only searched in a pass of its own, so it never takes time from the older search.
let ends=false;
function context(s) {
  const ready=s.main || s.flash || e.has(s,"Leyline of Anticipation");
  const enabled=ready || e.has(s,V);
  const oracle=available(s,O) || onStack(s,O) || e.has(s,O);
  const empty=available(s,C) || available(s,P) || onStack(s,C) || onStack(s,P) ||
    luck.careful && (available(s,Y) || onStack(s,Y)) && (s.grave.includes(C) || s.grave.includes(P));   // Will casts them again
  const combo=e.has(s,B);
  const freeze=available(s,F) || onStack(s,F);
  const led=e.has(s,L) || available(s,L) || onStack(s,L);
  const blue=s.mana.filter(x=>x.includes("U")).length;
  const black=s.mana.filter(x=>x.includes("B")).length;
  const red=s.mana.filter(x=>x.includes("R")).length;
  const fuel=s.grave.length;
  const decked=e.decked(s);
  const draw=available(s,J) && s.board.some(x=>e.cmd.includes(x)) || s.hand.some(isDraw) || s.board.some(isDraw) || ends && !!s.extra && s.main && s.life>1 && (e.has(s,N) || e.has(s,D));
  return {ready,enabled,oracle,empty,combo,freeze,led,blue,black,red,fuel,decked,draw};
}
function value(s,n,c) {
  if(c.decked && wheels.includes(n)) return 130;
  if(!c.enabled && [W,V].includes(n)) return n===W?117:106;
  if(!c.ready && n===W && (c.oracle || s.library.includes(O))) return 105;
  if(n===O && (c.empty || e.size(s)<=4)) return 120;
  if([P,C].includes(n) && c.oracle) return 115;
  if(n===P && !c.oracle && s.library.includes(O)) return 63;
  if(n===B && !c.combo) return c.freeze || c.led?93:72;
  if(n===F && !c.freeze) return c.combo || c.led?92:69;
  if(n===L && !c.led) return c.combo || c.freeze?91:70;
  if(n===J && s.board.some(x=>e.cmd.includes(x))) return 84;
  if(n==="Emergence Zone" || n==="Crop Rotation") return c.enabled?0:100;
  if(n===O || n===W && !s.flash) return 67;
  if(n===G && c.combo) return 67;
  if(n===Y && !c.combo && s.grave.length>4) return 54;
  if(rituals.includes(n) || n==="Simian Spirit Guide" || n==="Elvish Spirit Guide") return 57;
  if(rocks.includes(n)) return 50;
  if(n===offer) return 51;
  if(n===I || n===A) return 55;
  if(e.tutors.includes(n)) return 49;
  if(n==="Ad Nauseam" || wheels.includes(n)) return s.lucky?39:0;
  return power.includes(n)?38:0;
}
function rank(s,m,c) {
  const n=m.n;
  if(m.kind==="pass") return 300;
  if(m.kind==="upkeep") return 200;
  if(m.kind==="land" || m.kind==="fetch") return m.tapped?8:115;
  if(m.kind==="turn") return 0;
  if(m.kind==="pickup") return ends?m.take.length?98:20:0;
  if(m.kind==="resolve") {
    const q=s.stack.at(-1);
    if(q.foe) return m.pay?120:60;
    if(m.twin) return 118+value(s,q.target,c)/20+value(s,m.twin,c)/20;
    if(n==="Snap") return 100+(m.lands||[]).length;
    if(m.find) return 92+value(s,m.find,c);
    if(m.all) return c.oracle || !s.poly?165:2;
    if(m.refill) return 95;
    if(m.use) return n==="Chrome Mox"?115+(m.use===O || power.includes(m.use)?-10:0):118;
    if(m.copies) {
      const need=c.combo && c.fuel<8 && e.size(s)>0;
      const target=m.target? s.ops[m.target-1]:e.size(s);
      return 105+(need && m.target===0?50:m.target?22:0)+Math.min(m.copies*3,target)/10;
    }
    if(m.take?.length) return 110+sum(m.take.map(x=>value(s,x,c)))/3;
    if(e.waits(q)) return q.kind==="end"?0.5:4;
    if(q.kind==="oracle") return e.size(s)<=e.devotion(s)?300:2;
    if(n==="Chain of Vapor" && m.sac) return 65;
    return 115;
  }
  if(m.kind==="foe") return 100;
  if(m.kind==="decline") return 1;
  if(m.kind==="led") {
    if(c.combo && (c.freeze || s.grave.includes(F))) return m.c==="U"?131:84;
    if(s.stack.some(x=>e.tutors.includes(x.n))) return m.c==="U"?85:64;
    return 2;
  }
  if(m.kind==="station") {
    if(m.target===0 && c.combo && c.fuel<7) return 99;
    return m.sac===G?12:47;
  }
  if(m.kind==="wish") return 97;
  if(m.kind==="zone") return c.enabled?0:150;
  if(m.kind==="sisay") return 96;
  if(m.kind==="shaman") return 62;
  if(m.kind==="pour") return c.decked?200:e.has(s,"Smothering Tithe")?40:12;
  if(m.kind==="break") return 30;
  if(m.kind==="key") return ["Mana Vault","Grim Monolith","Sol Ring"].includes(m.target)?86:0;
  if(m.kind==="wall" || m.kind==="relic") return 64;
  if(m.kind==="guide") return 65;
  if(m.kind==="rain" || m.kind==="tower" || m.kind==="treasure" || m.kind==="drum" || m.kind==="mantle" || m.kind==="tap") {
    if(m.sac===R || m.target===R) return 54;
    return 66+(m.c?.includes("U")?6:0)+(m.c?.includes("B")?3:0)+(m.c?.length>1?1:0)-(m.life||0);
  }
  if(m.kind==="draw" || m.kind==="star") return s.top.length || s.next?103:43;
  if(m.kind==="necro") {const left=e.size(s)-e.devotion(s);return s.stack.at(-1)?.kind==="oracle" && left>0 && left<s.life?305:0;}
  if(m.kind==="horn" || m.kind==="equip" || m.kind==="channel") return 0;
  if(m.from==="free") return 240;
  if(m.kind==="cast" && m.on && s.stack.find(q=>q.id===m.on)?.foe) return m.pay.length?150:158;
  if(e.fortunes.includes(n)) return 0;
  if(m.kind!=="cast") return 0;
  if(e.byHand.includes(n)) return 0;
  if(n==="Crop Rotation") return !c.enabled && s.library.includes("Emergence Zone")?152:9;
  if(n==="Sevinne's Reclamation" || n==="Reanimate") return m.target==="Griselbrand"?160:[B,L,V,I].includes(m.target)?120:rocks.includes(m.target)?70:10;
  if(n==="Noxious Revival") return c.draw && value(s,m.target,c)>90?87:7;
  if(n==="Dramatic Reversal") return s.tapped.filter(x=>rocks.includes(x)).length>1?94:4;
  if(n==="Snap") return 45;
  if(n==="Neoform" || n==="Entomb") return 40;
  if(n==="Lotho, Corrupt Shirriff") return 88;
  if(n===O) return c.empty || e.size(s)<=4 || e.has(s,N) && e.size(s)<=combo.slack(s)?210:6;
  if(n===P || n===C) return c.oracle?185:s.lucky || n===P?60:1;
  if(n===W || n===V) return !c.enabled || n===W && !c.ready?155:30;
  if(!c.enabled && s.hand.includes(offer) && !m.pay.length && n==="Snapback") return 165;
  if(n===F) {
    if(c.combo && c.fuel<8 && m.target===0) return 151;
    if(m.target===0) return c.combo && e.size(s)>0?73:3;
    return c.combo && c.led?151:55;
  }
  if(n===B) return 145;
  if(n===L) return 128;
  if(n===J) return m.mode==="both"?124:m.mode==="mana"?108:32;
  if(n===offer) return m.aim===F || cheap(m.aim) || ["Fierce Guardianship","Deflecting Swat"].includes(m.aim)?136:95;
  if(n==="Flare of Duplication") return rituals.includes(m.aim) || m.aim===F?128:35;
  if(m.aim) return m.pay.length===0 && s.hand.includes(offer)?125:18;
  if(e.tutors.includes(n)) return e.topTutors.includes(n)?c.draw?88:34:113;
  if(n==="Gitaxian Probe") return s.top.length || s.next?140:cheap(n) || m.life?90:65;
  if(n==="Wishclaw Talisman") return 91;
  if(rituals.includes(n)) return 108+(n==="Dark Ritual" || n==="Culling the Weak"?7:0);
  if(rocks.includes(n)) return cheap(n)?95:76;
  if(n===G) return c.combo?97:59;
  if(n===I || n===A) return 91;
  if(n===Y) return c.combo?0:luck.careful && c.oracle && c.empty && c.ready?150:81;
  if(n==="Chain of Vapor") return rocks.includes(m.target) && s.tapped.includes(m.target)?88:22;
  if(wheels.includes(n)) return c.decked?230:s.lucky?49:0;
  if(e.refills.includes(n)) return s.lucky?58:0;
  if(e.cmd.includes(n)) return 42;
  return 5;
}
function score(s,c,depth,moveRank) {
  const pool=s.mana.length;
  const sources=s.board.filter(n=>!s.tapped.includes(n) && (rocks.includes(n) || e.isLand(n))).length;
  const mana=Math.min(10,pool+sources+s.board.filter(n=>n===T).length);
  const board=Number(e.has(s,I))*21+Number(e.has(s,A))*20+Number(e.has(s,L))*12;
  const finish=c.oracle && c.empty && c.ready?45:0;
  const engine=c.combo?34+(c.freeze?20:0)+(c.led?17:0)+Math.min(12,c.fuel):0;
  const deck=100*(1-sum(s.ops)/273);
  const ready=c.enabled?30:0;
  const stack=s.stack.at(-1);
  let bonus=0;
  if(stack?.spell && !stack.copy) bonus=7;
  if(stack?.kind==="storm" || stack?.kind==="allocate" || stack?.copy) bonus=11;
  if(stack?.kind==="free" || stack?.kind==="oracle") bonus=40;
  if(c.decked) bonus+=100;
  if(luck.careful) bonus+=(s.flash?35:0)+(s.will && c.oracle && c.empty?45:0);
  return ready+board+engine+finish+deck+bonus+mana*5+Math.min(s.storm,15)*2+
    (c.ready?10:0)+(c.oracle?9:0)+(c.empty?6:0)+(c.blue?3:0)+(c.black?2:0)+
    Math.min(18,moveRank/8)-depth*0.85;
}
function choices(s,c) {
  const q=s.stack.at(-1);
  const choices=[];
  // This is a witness finder, not an exhaustive search. Never use an empty
  // heap, a low score, limited fuel choices or a timeout to prove NO.
  for(const m of luck.moves(s,true)) {
      if(e.idle(s,m)) continue;
    if(q && m.kind!=="resolve" && m.kind!=="decline" && m.kind!=="pass" && m.kind!=="foe") {
      const response=m.kind==="cast" && (m.aim || q.kind==="oracle" && [C,P].includes(m.n) ||
        e.waits(q) || m.from==="free");
      const mana=m.kind==="led" || m.kind==="tap" || m.kind==="treasure" ||
        m.kind==="rain" || m.kind==="guide" || m.kind==="tower" || ["drum","mantle","relic","wall"].includes(m.kind);
      if(!response && !mana && !(m.kind==="necro" && q.kind==="oracle")) continue;
    }
    let r=rank(s,m,c);
    if(m.gy && r>0) r+=c.combo || available(s,B) || available(s,Y)?1:-1;     // graveyard fuel is worth most with Breach
    // Spend colorless and red first, blue last.
    if(luck.careful && r>0 && m.pay) for(const x of m.pay) r-=x==="C"?0:x.length>1?0.4:x==="U"?0.3:x==="B"?0.2:0.1;
    if(r>0) choices.push({m,r});
  }
  choices.sort((a,b)=>b.r-a.r);
  const out=[], seen=new Map();
  for(const x of choices) {
    const {m}=x;
    const k=m.kind+(m.kind==="pickup"?m.k:"")+(m.find?" tutor":m.n)+(m.mode||"")+(m.target??"")+(m.gy?" gy":"");
    const n=seen.get(k)||0;
    if(n>=2 && m.kind!=="resolve") continue;
    if(m.find && n>=6) continue;
    seen.set(k,n+1);
    out.push(x);
    if(out.length>=14) break;
  }
  return out;
}
function hunt(p,lucky,deadline,stats,exits=[],onlyExits=false,end=false) {
  ends=end || !!p.state?.extra;
  const root=e.initial(p,lucky), queue=new Queue(), visited=new Set();
  if(!onlyExits) queue.push({s:root,score:0,depth:0});
  for(const node of exits) queue.push({...node,score:score(node.s,context(node.s),node.depth,100)});
  let pass=null, conditional=null;
  const fine=x=>!stats.accept || stats.accept(x.line);
  while(queue.a.length && performance.now()<deadline && visited.size<22000*(stats.scale||1)) {
    const node=queue.pop(), s=node.s;
    const key=canonical(s);
    if(visited.has(key)) continue;
    visited.add(key);
    stats.nodes++;
    const c=context(s);
    if(c.combo && c.freeze && c.led) {
      const line=combo.finish(node,deadline);
      if(line && (line.line.at(-1).kind!=="pass" || line.proof) && fine(line)) return line;
      if(line) pass=prefer(pass,line);
    }
    if(!c.combo && c.oracle) {const line=combo.oracle(node,deadline);if(line && fine(line)) return line;}
    if(c.decked && !s.stack.length && !s.extra && !s.race) {
      const m={kind:"pass",n:"deck-out"};
      const proof=e.wheelImpossible(s);
      pass=prefer(pass,{line:lineOf({move:m,parent:node}),proof});
      if(proof) return pass;
    }
    for(const {m,r} of choices(s,c)) {
      if(m.kind==="pass") continue;
      const next=e.applyMove(s,m);
      if(next.lost || next.gaps.length>s.gaps.length) continue;
      const child={s:next,move:m,parent:node,depth:node.depth+1};
      if(next.win) {
        if(next.win==="possible refill" || next.win.endsWith(": possible refill")) {
          if(!conditional) conditional={line:lineOf(child)};
        } else if(!stats.accept || fine({line:lineOf(child)})) return {line:lineOf(child)};
      } else {
        child.score=score(next,context(next),child.depth,r);
        queue.push(child);
      }
    }
  }
  return pass || conditional;
}
// Step by step for the careful gambles: keep the best positions of each depth, a few of every kind. Only finds witnesses.
function beam(p,deadline,stats) {
  const grade=(s,c)=>{
    const up=s.board.filter(n=>!s.tapped.includes(n) && (rocks.includes(n) || n===T || e.isLand(n))).length;
    const oracleUp=s.stack.some(q=>q.kind==="oracle"), ready=c.ready?1:0;
    return ready*60+(s.will || onStack(s,Y)?c.oracle && c.empty?110:40:0)+(c.oracle?25:0)+(c.empty?25:0)+(c.combo?40:0)+(c.combo && c.freeze?25:0)+(c.combo && c.led?20:0)+
      // Oracle on the stack is worth something only if Consultation or Pact can be cast right now.
      (oracleUp?(available(s,C) && c.black>0 || available(s,P) && c.black>0 && s.mana.length>1 || onStack(s,C) || onStack(s,P) || e.size(s)<=e.devotion(s)?150:-250):0)+Math.min(12,s.mana.length+up)*6+Math.min(2,c.blue)*5+Math.min(3,c.black)*4+
      (available(s,Y) && !s.will && !onStack(s,Y)?12:0)+Math.min(7,s.grave.length)*2+(c.combo?Math.min(s.storm,12):0);
  };
  for(const width of [60,200,600]) {
    let level=[{s:e.initial(p,true),depth:0}];
    const seen=new Set();
    for(let depth=0;depth<45 && level.length;depth++) {
      const next=[];
      for(const node of level) {
        if(performance.now()>=deadline) return null;
        stats.nodes++;
        const s=node.s, c=context(s);
        if(c.combo && c.freeze && c.led) {
          const line=combo.finish(node,deadline);
          if(line && line.line.at(-1).kind!=="pass" && stats.accept(line.line)) return line;
        }
        for(const {m} of choices(s,c)) {
          if(m.kind==="pass") continue;
          const t=e.applyMove(s,m);
          if(t.lost || t.gaps.length>s.gaps.length) continue;
          const child={s:t,move:m,parent:node,depth:depth+1};
          if(t.win) {const line=lineOf(child);if(stats.accept(line)) return {line};continue;}
          const k=canonical(t);
          if(seen.has(k)) continue;
          seen.add(k);
          const d=context(t);
          child.score=grade(t,d);
          child.type=[d.ready,t.will,d.oracle,d.empty,d.combo,t.stack.at(-1)?.n,Math.min(6,t.mana.length),Math.min(2,d.blue)].join();
          next.push(child);
        }
      }
      next.sort((a,b)=>b.score-a.score);
      const kinds=new Map();
      level=[];
      for(const x of next) {
        const k=kinds.get(x.type)||0;
        if(k>=Math.max(3,width/20)) continue;
        kinds.set(x.type,k+1);level.push(x);
        if(level.length>=width) break;
      }
    }
  }
  return null;
}
// Exact DFS for small positions. No move ranking, depth cutoff, or dominance
// pruning. A repeated canonical state has identical legal continuations.
function exhaustive(p,lucky,deadline,stats) {
  const seen=new Set(), gaps=new Set();
  let stopped=false, pass=null, conditional=null;
  function dfs(node) {
    if(performance.now()>=deadline || seen.size>=40000*(stats.scale||1) || node.depth>=500) {
      stopped=true; return null;
    }
    const s=node.s, key=canonical(s);
    if(s.future && !s.extra && s.hand.length>10) {stopped=true;return null;}
    if(seen.has(key)) return null;
    seen.add(key);
    stats.nodes++;
    for(const m of e.moves(s)) {
      if(e.idle(s,m)) continue;
      if(m.kind==="cast" && e.omitted.includes(m.n)) gaps.add(m.n);
      if(m.kind==="cast" && e.refills.includes(m.n) && !lucky) gaps.add(m.n+" refill");
      const t=e.applyMove(s,m);
      for(const x of t.gaps) gaps.add(x);
      if(t.lost) continue;
      const child={parent:node,move:m,s:t,depth:node.depth+1};
      if(t.win==="deck-out, pass the turn") {
        if(!pass) pass={line:lineOf(child)};
        continue;
      }
      if(t.win==="possible refill" || t.win?.endsWith(": possible refill")) {
        if(!conditional) conditional={line:lineOf(child)};
        continue;
      }
      if(t.win) return {line:lineOf(child)};
      const found=dfs(child);
      if(found) return found;
      if(stopped) break;
    }
    return null;
  }
  const result=dfs({s:e.initial(p,lucky),depth:0});
  if(pass && !stopped && !gaps.size) pass.proof="Exhausted all wheel continuations";
  return {result:result || pass || conditional,complete:!stopped,gaps:[...gaps]};
}
// After a refill: a quick look for a guaranteed win with the cards that came.
function afterwards(p,ms=700) {
  const start=performance.now(), stats={nodes:0,scale:1}, sure=x=>x && (x.line.at(-1).kind!=="pass" || x.proof)?x:null;
  return combo.opening(p,start+ms*0.2) || sure(combo.setup(p,false,start+ms*0.35,canonical,stats,true)) ||
    sure(gather(p,start+ms*0.65,canonical,stats)) || hunt(p,false,start+ms,stats);
}
// The same for a line that still needs luck.
function another(p,ms=700) {
  const start=performance.now(), stats={nodes:0,scale:1,moves:luck.moves};
  return combo.setup(p,true,start+ms*0.5,canonical,stats,true) || hunt(p,true,start+ms,stats);
}
const quick={afterwards,another,chance:(p,line)=>adapted(p,line,x=>afterwards(x,250),12,performance.now()+700,x=>another(x,250))};
// A gamble that works whatever Consultation exiles beats one that needs the right cards to survive or blind draws.
function solve(p,ms=3000) {
  luck.careful=false;
  // Piles met in real play: also lines that look at what Borne draws. Stored boards keep fixed lines (the tools that check those don't know p.sees).
  const look=p.state?seen(p,performance.now()+ms*0.25,canonical):null;
  const shown=v=>({id:p.id,verdict:v,reason:e.replay({...p,sees:look.sees},look.line,false).win,line:look.line,sees:look.sees,good:look.good,of:look.of,random:[]});
  if(look && look.good===look.of) return shown("WIN");
  const r=search(p,ms);
  if(look && ["LUCK","UNSURE"].includes(r.verdict) && look.good>=look.of/2) return shown("LUCK");
  return ["LUCK","UNSURE"].includes(r.verdict)?careful(p,r,ms):r;
}
function careful(p,r,ms) {
  const s=e.initial(p,true);
  if(![C,P].some(n=>s.hand.includes(n) || e.mayFind(s,n))) return r;
  const start=performance.now(), end=start+ms*0.5, stats={nodes:0,scale:Math.min(8,Math.max(1,ms/8000)),moves:luck.moves,
    accept:line=>!e.replay(p,line,true).win.includes("refill") && luck.robust(p,line) && !!luck.tidy(p,line)};
  luck.careful=true;
  try {
    let found=beam(p,start+ms*0.3,stats) || hunt(p,true,end,stats);
    if(!found || !stats.accept(found.line)) return r;
    const short=shorten(p,found,true,performance.now()+Math.min(850,ms*0.12));
    if(stats.accept(short.line)) found=short;
    const line=luck.tidy(p,found.line), replay=e.replay(p,line,true);
    return {...r,verdict:"LUCK",reason:replay.win,line,random:replay.random,notes:replay.notes,careful:true,time:r.time+Math.round(performance.now()-start)};
  } finally {luck.careful=false;}
}
function search(p,ms) {
  const start=performance.now(), end=start+ms, stats={nodes:0,scale:Math.min(8,Math.max(1,ms/8000)),moves:luck.moves};
  function done(verdict,reason,line=[],extra={}) {
    return {id:p.id,verdict,reason,line,time:Math.round(performance.now()-start),nodes:stats.nodes,...extra};
  }
  function success(found,lucky) {
    const originalLength=found.line.length;
    found=shorten(p,found,lucky,performance.now()+Math.min(850,ms*0.12));
    const replay=e.replay(p,found.line,lucky);
    if(lucky && !replay.random.length) {
      // A full mill or a forced draw can reach the same line through the
      // lucky search. Only promote it if the guaranteed engine accepts it.
      try { e.replay(p,found.line,false); lucky=false; } catch { /* still conditional */ }
    }
    const reason=replay.win==="deck-out, pass the turn" && !found.proof?"deck-out, wheel not found in budget":replay.win;
    return done(lucky?"LUCK":"WIN",reason,found.line,{originalLength,random:replay.random,notes:replay.notes,
      ...(found.proof?{wheelProof:found.proof}:{}),...(replay.state.extra?{kept:replay.kept}:{})});
  }
  const state=e.initial(p);
  // The loss proofs were written for a table that never acts.
  const proof=!p.foe && e.certificate(state);
  if(proof) return done(proof.gaps.length?"NO*":"NO",proof.reason+(proof.gaps.length?" — "+proof.gaps.join(", "):""));
  const early=!p.foe && endStep.bound(state);
  if(early) return done(early.gaps.length?"NO*":"NO",early.reason+(early.gaps.length?" — "+early.gaps.join(", "):""),[],{proof:early.proof});
  const small=state.hand.length<=10 && e.size(state)<=10 && state.grave.length<=8;
  const hasFortune=!state.away && state.hand.some(n=>e.fortunes.includes(n));
  const split=start+ms*(hasFortune?0.38:0.55);
  let direct;
  if(!small) {
    direct=combo.opening(p,split) || gather(p,start+ms*0.3,canonical,stats);
    if(direct && (direct.line.at(-1).kind!=="pass" || direct.proof)) return success(direct,false);
    const rest=performance.now()-start;
    direct=prefer(direct,combo.setup(p,false,Math.min(split,start+rest+ms*0.05),canonical,stats));
    direct=prefer(direct,combo.setup(p,false,Math.min(split,start+rest+ms*0.12),canonical,stats,true));
    // Keep a banked deck-out while searching for an immediate wheel.
    // Also try a second route for a shorter line when one has been found.
    const limit=direct?Math.min(split,performance.now()+ms*0.08):split;
    direct=prefer(direct,hunt(p,false,limit,stats));
    if(direct) return success(direct,false);
    if(hasFortune) {
      const extra=fortune.search(p,false,start+ms*0.67,canonical,stats,hunt);
      if(extra) return success(extra,false);
    }
  } else {
    const first=exhaustive(p,false,split,stats);
    if(first.result) return success(first.result,false);
  }
  let front;
  if(!small && !state.main && !p.foe) {
    front=endStep.frontier(p,start+ms*(hasFortune?0.75:0.7),stats,canonical);
    if(front.win) return success({line:lineOf(front.win)},true);
    if(front.complete && !front.exits.length && !front.pass && !front.conditional) {
      const gaps=front.gaps;
      return done(gaps.length?"NO*":"NO","Exhausted end step before flash"+(gaps.length?" — "+gaps.join(", "):""),[],{proof:{states:front.states}});
    }
  }
  const route=!small && combo.setup(p,true,Math.min(end,performance.now()+ms*0.12),canonical,stats,true);
  const second=small?exhaustive(p,true,end,stats):{result:prefer(route,hunt(p,true,route?Math.min(end,performance.now()+ms*0.06):hasFortune?start+ms*0.88:end,stats,front?.exits))};
  // A refill nobody wins from is not an answer: deal it a few times first. (Searching on after one is no proof of a loss.)
  const real=found=>{
    if(!found) return null;
    if(!e.replay(p,found.line,true).win.includes("possible refill")) return found;
    if(refill.check(p,found.line,performance.now()+Math.max(1000,ms*0.12),afterwards).wins) return found;
    second.complete=false;
    return null;
  };
  let lucky=real(second.result);
  if(!lucky && !small && hasFortune) lucky=real(fortune.search(p,true,Math.max(end,performance.now()+ms*0.06),canonical,stats,hunt));
  if(!lucky && front?.pass) lucky={line:lineOf(front.pass)};
  if(!lucky && front?.conditional) lucky=real({line:lineOf(front.conditional)});
  if(hasFortune && !small && !second.complete) {
    const late=fortune.search(p,false,performance.now()+ms*0.12,canonical,stats,hunt,true);
    if(late) return success(late,false);
    if(!lucky) lucky=real(fortune.search(p,true,performance.now()+ms*0.06,canonical,stats,hunt,true));
    // A card tutored to the top before or during the extra turn, and Jeska's Will or Probe to get it.
    const top=fortune.onTop(p,false,performance.now()+ms*0.12,canonical,stats,hunt,quick);
    if(top) return success(top,false);
    const odds=lucky?quick.chance(p,lucky.line):0;
    if(odds<0.25) {
      const found=real(fortune.onTop(p,true,performance.now()+ms*0.15,canonical,stats,hunt,quick));
      if(found && (!lucky || quick.chance(p,found.line)>odds)) lucky=found;
    }
  }
  if(lucky) return success(lucky,true);
  if(second.complete) {
    const gaps=second.gaps;
    if(state.board.includes("Fellwar Stone") && !state.fellwar) gaps.push("Fellwar Stone colors");
    if(state.board.includes("Chrome Mox") && !state.chrome) gaps.push("Chrome Mox imprint");
    if(state.hand.includes("Fellwar Stone") && !state.fellwar) gaps.push("Fellwar Stone colors");
    return done(gaps.length?"NO*":"NO","Exhausted lucky search"+(gaps.length?" — "+gaps.join(", "):""));
  }
  return done("UNSURE","Search budget exhausted without a proof");
}
module.exports={solve,seen,careful,exhaustive,canonical,afterwards,another};



};
mods["./chance"]=function(module,require){"use strict";
// How often a gamble gets there. Two counts on shuffled libraries, the better one wins:
// played exactly as written, and played up to each lucky step and then solved again with the cards that really came.
const e=require("./engine"),refill=require("./refill"),{C,P}=e;
function random(seed) {
  return ()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
}
const reveals=["Reality Scramble","Polymorph","Transmogrify"];
function mix(a,rnd) {a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// The same move with the cards that are really there, or null if it misses.
function real(s,m,order,rnd) {
  if(m.kind==="resolve" && [C,P].includes(m.n) && m.find) {
    const i=order.indexOf(m.find);
    return i<(m.n===C?6:0)?null:{...m,skip:order.slice(0,i)};
  }
  if(m.n==="Gamble" && m.kind==="resolve" && m.discard) {           // the discard is random, not the one we'd like
    if(m.find && !s.library.includes(m.find)) return null;
    const pool=s.hand.concat(m.find?[m.find]:[]);
    return {...m,discard:pool[Math.floor(rnd()*pool.length)]};
  }
  // Revealed from the top, not chosen.
  if(m.kind==="resolve" && m.n==="Ad Nauseam" && m.find) return order[0]===m.find?m:null;
  if(m.kind==="resolve" && reveals.includes(m.n) && m.find && !s.top.length) {
    const legal=new Set([...e.moves(s,true)].filter(x=>x.kind==="resolve" && x.find).map(x=>x.find)),find=order.find(n=>legal.has(n));
    return find?{...m,find}:null;
  }
  if(m.take?.length) return m.take.length>order.length?null:{...m,take:order.slice(0,m.take.length)};
  return m.find && !order.includes(m.find)?null:m;
}
const sorted=(s,order)=>s.top.concat(order.filter(n=>s.library.includes(n) && !s.top.includes(n)));
function written(p,line,tries=200,deadline=Infinity) {
  if(!line?.length || e.replay(p,line,true).win.includes("refill")) return null;
  const rnd=random(7);
  let wins=0,k=0;
  for(;k<tries && performance.now()<deadline;k++) {
    let s=e.initial(p,true),order=mix(s.library,rnd);
    const played=[];
    try {
      for(const old of line) {
        order=sorted(s,order);
        const m=real(s,old,order,rnd);
        if(!m) throw 0;
        s=e.applyMove(s,m);
        if(s.lost) throw 0;
        if(m.find && ![C,P].includes(m.n)) order=mix(order,rnd);
        played.push(m);
      }
      if(e.replay(p,played,true).win) wins++;
    } catch {}
  }
  return k?wins/k:0;
}
// enough = stop after this many wins (to know it is at least enough/tries).
// search(position) -> a guaranteed line or null; gamble(position) -> a lucky line or null, for when the first lucky step isn't the last one.
function adapted(p,line,search,tries=24,deadline=Infinity,gamble=null,deep=4,enough=Infinity) {
  const rnd=random(11),start=e.initial(p,true);
  // Play up to the next lucky step, with what really happens there.
  function next(s,line) {
    for(const m of line) {
      const t=e.applyMove(s,m);
      if(t.random.length===s.random.length && !t.win) {s=t;continue;}
      if(/refill/.test(t.win||"")) return refill.deal(s,m,rnd);
      if(m.n==="Ad Nauseam" && m.find) return refill.deal(s,{kind:"resolve",n:m.n,refill:true},rnd);
      const x=real(s,m,sorted(s,mix(s.library,rnd)),rnd);
      return x && e.applyMove(s,x);
    }
    return null;
  }
  function wins(s,line,left) {
    const t=next(s,line);
    if(!t || t.lost) return false;
    if(t.win) return true;
    if(search({state:t})) return true;
    if(!left || !gamble || performance.now()>=deadline) return false;
    const more=gamble({state:t});
    return !!more && wins(e.initial({state:t},true),more.line,left-1);
  }
  let won=0,k=0;
  for(;k<tries && performance.now()<deadline;k++) try {if(wins(start,line,deep) && ++won>=enough) return won/tries;} catch {}
  return k?won/k:0;
}
module.exports={written,adapted};

};
const {solve}=load("./solver");
onmessage=({data:{key,state,ms,deck}})=>{let r;load("./engine").setup(deck);try{r=solve({id:key,state},ms);}catch(err){r={verdict:"UNSURE",reason:String(err),line:[]};}
  // The loss proofs were written for a fresh end step: do not trust them after an unusual main phase.
  if(r.verdict.startsWith("NO")&&(r.verdict!=="NO"||state.flash||state.rain||state.will||state.debt||state.playable.length||state.future||state.down?.length)) r={...r,verdict:"UNSURE"};
  // Same measure as chance-run.js, with less time.
  let cope=false;if(r.verdict==="LUCK"&&!r.careful&&!r.sees){const c=load("./chance"),p={id:key,state},t=performance.now();cope=(c.written(p,r.line,60,t+800)||0)<0.25&&c.adapted(p,r.line,x=>load("./solver").afterwards(x,1000),12,t+14000,x=>load("./solver").another(x,1000),4,3)<0.25;}
  postMessage({key,verdict:r.verdict,reason:r.reason,line:r.line||[],random:r.random||[],cope,sees:r.sees,good:r.good,of:r.of});};
