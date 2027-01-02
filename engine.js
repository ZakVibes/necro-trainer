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



