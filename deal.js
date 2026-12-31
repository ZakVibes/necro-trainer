// Deals a board from someone's own list: some turn where Necropotence can be cast and interaction mana stays open.
// The same deck and seed always give the same board. Used only for "Your deck"; the other boards are in boards.js.
(function(root){
"use strict";
const node=typeof module!=="undefined"&&module.exports,e=node?require("./engine.js"):root.NecroEngine;
const {R,S,N}=e,VAULTS=["Mana Vault","Grim Monolith"];
const TYPES=e.fetchTypes,DUALS=e.dualTypes,DORKS=Object.keys(e.dorks);
const mine=new Set([...Object.keys(e.costs),...e.lands]);      // before any deck's commanders are added
const known=n=>mine.has(n);
const plain=x=>x.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/\s+/g," ").trim();
const FRONT=new Map([...Object.keys(e.costs),...e.lands].filter(n=>n!==e.H).map(n=>[plain(n.split(" // ")[0]),n]));

// A pasted list or the names from a link -> the cards, or a reason it won't work.
function read(text){
  const names=[],lead=[];let section="";
  for(let line of text.split(/\r?\n/)){
    line=line.trim();
    if(!/^\d/.test(line)){
      if(/^\W*(sideboard|maybeboard|considering|tokens?)\b/i.test(line)) break;
      if(line||section==="commander"&&lead.length) section=/^\W*commanders?\b/i.test(line)?"commander":"";
      continue;
    }
    const m=line.match(/^\d+x?\s+(.+)$/i);if(!m) continue;
    const n=m[1].replace(/\s+\[.*$/,"").replace(/\s+\*[A-Z]+\*.*$/,"").replace(/\s+\([A-Za-z0-9]{2,6}\)(\s+\S+)?\s*$/,"").replace(/\s+\/\s+/," // ").trim();
    const name=FRONT.get(plain(n.split(" // ")[0]))||n;
    names.push(name);
    if(section==="commander"||/\*CMDR\*|\[Commander/i.test(line)) lead.push(name);
  }
  const cards=[...new Set(names)];
  if(cards.length<60) return {error:"That doesn't look like a full deck list."};
  if(!cards.includes(N)) return {error:"That deck doesn't play Necropotence."};
  const commanders=[...new Set(lead)].slice(0,2);
  if(!commanders.length&&cards.includes(R)&&cards.includes(S)) commanders.push(R,S);
  return {...split(cards,commanders),all:cards};
}
// No commander heading in the list: the page asks, then calls this.
function split(all,commanders){
  const cards=all.filter(n=>!commanders.includes(n));
  return {cards,commanders,unknown:cards.filter(n=>!known(n))};
}

function sources(b){                     // untapped mana: [name, colours, amount]
  const out=[];
  const artifacts=b.board.filter(e.isArtifact).length;
  for(const n of b.board){
    if(e.isCreature(n)&&!e.dorks[n]) continue;
    const c=e.talismans[n]||e.dorks[n]||(n==="Starting Town"||n==="Tarnished Citadel"||n==="Spire of Industry"&&artifacts||n==="Fellwar Stone"?e.any:
      n==="Mox Amber"?b.board.filter(e.legendary).map(e.color).join(""):n==="Chrome Mox"?b.chrome:n==="Mox Opal"?"":e.manaSource({},n)||"");
    if(c) out.push([n,c.replace(/C+/,"C"),/^CC/.test(c)?c.length:1]);
  }
  return out;
}
const pays=(src,need)=>{const units=src.flatMap(([,c,k])=>Array(k).fill(c));
  const go=(u,w)=>!w.length||u.some((c,i)=>(w[0]==="*"||c.includes(w[0]))&&go(u.filter((_,j)=>j!==i),w.slice(1)));
  return go(units,[...need].sort((a,b)=>(a==="*")-(b==="*")));};
// Borne and Final Fortune stay castable, like on the other boards. A deck with neither keeps two mana up.
const FORTUNES=["Final Fortune","Last Chance","Warrior's Oath"];
function openings(cards){const o=[];if(cards.includes(e.W))o.push("U*");if(cards.some(n=>FORTUNES.includes(n)))o.push("RR");return o.length?o:["**"];}
function castable(b,keep){
  const open=src=>keep.every(x=>pays(src,x));
  const src=sources(b),black=src.filter(x=>x[1].includes("B"));
  for(const ex of [[],["Dark Ritual"],["Lotus Petal"],["Dark Ritual","Lotus Petal"],["Culling the Weak"],["Culling the Weak","Lotus Petal"]]){
    if(ex.some(n=>!b.hand.includes(n))) continue;
    const cull=ex.includes("Culling the Weak");if(cull&&!b.board.some(e.isCreature)) continue;
    const need=(ex.length&&ex[0]!=="Lotus Petal"?1:3)-ex.includes("Lotus Petal");
    const pick=(i,k,used)=>{if(!k)return open(src.filter(x=>!used.includes(x)&&!(cull&&["Mox Amber","Springleaf Drum","Paradise Mantle",...DORKS].includes(x[0]))));
      for(;i<black.length;i++) if(pick(i+1,k-1,[...used,black[i]])) return true;return false;};
    if(pick(0,need,[])) return true;
  }
  return false;
}
const FREE=["Mox Diamond","Chrome Mox","Mox Amber","Mox Opal"],ROCKS=["Sol Ring","Mana Vault","Grim Monolith","Arcane Signet","Fellwar Stone",...Object.keys(e.talismans),"Relic of Legends"];
const KEEP=[N,"Dark Ritual","Culling the Weak",e.W,e.V,"Final Fortune","Last Chance","Warrior's Oath","Emergence Zone",e.B,e.F,e.O,e.C,e.P,e.L,e.Y,"Lotus Petal"];
const keepValue=n=>KEEP.includes(n)?3:e.tutors.includes(n)?2.5:e.isLand(n)?0.5:known(n)?1.5:0;
function attempt({cards,commanders},rnd){
  const lib=cards.slice();for(let i=lib.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[lib[i],lib[j]]=[lib[j],lib[i]];}
  const turn=[2,2,3,3,3,4,4,5][Math.floor(rnd()*8)],seen=7+turn;
  const at=lib.indexOf(N),to=Math.floor(rnd()*seen);if(at>=seen)[lib[at],lib[to]]=[lib[to],lib[at]];      // only boards that have it are of interest
  const b={hand:lib.splice(0,7),lib,board:[],yard:[],exile:[],life:40,chrome:"",casts:[0,0]};
  const out=(z,n)=>z.splice(z.indexOf(n),1);
  for(let t=1;t<=turn;t++){
    b.hand.push(b.lib.shift());
    // land: colours still missing first, then the two-mana lands
    const have=sources(b).map(x=>x[1]).join(""),worth=n=>{const c=TYPES[n]?e.any:["Starting Town","Tarnished Citadel"].includes(n)?e.any:e.manaSource({},n)||"";return [...e.any].filter(k=>c.includes(k)&&!have.includes(k)).length*2+(c==="CC"?1.5:0)+(c.length>1&&c!=="CC"?1:0);};
    const land=b.hand.filter(e.isLand).sort((x,y)=>worth(y)-worth(x))[0];
    if(land){
      out(b.hand,land);
      const need=n=>[...e.any].filter(k=>(e.manaSource({},n)||"").includes(k)&&!have.includes(k)).length-(e.shock(n)?.5:0);
      const dual=TYPES[land]&&b.lib.filter(n=>DUALS[n]&&[...DUALS[n]].some(k=>TYPES[land].includes(k))).sort((x,y)=>need(y)-need(x))[0];
      if(dual){out(b.lib,dual);b.board.push(dual);b.yard.push(land);b.life--;if(e.shock(dual))b.life-=2;}
      else if(TYPES[land]) return null;
      else {b.board.push(land);if(e.shock(land))b.life-=2;}
    }
    if(t===1&&commanders.includes(R)){b.board.push(R);b.casts[commanders.indexOf(R)]=1;}
    if(t===turn) break;                  // this turn's spells are the player's to cast
    let mana=sources(b).reduce((k,x)=>k+(VAULTS.includes(x[0])?0:x[2]),0);
    for(const n of FREE) if(b.hand.includes(n)){
      if(n==="Mox Diamond"){const l=b.hand.filter(e.isLand);if(l.length<2) continue;out(b.hand,l[0]);b.yard.push(l[0]);}
      if(n==="Chrome Mox"){const c=b.hand.filter(x=>known(x)&&!e.isArtifact(x)&&!e.isLand(x)&&e.color(x)&&keepValue(x)<2)[0];if(!c) continue;out(b.hand,c);b.exile.push(c);b.chrome=[...new Set(e.color(c))].join("");}
      out(b.hand,n);b.board.push(n);mana++;
    }
    for(const n of ROCKS) if(b.hand.includes(n)&&mana>=e.mv(n)){mana-=e.mv(n);out(b.hand,n);b.board.push(n);if(n==="Sol Ring")mana+=2;}
    const cheap=(n,used)=>mana>=e.mv(n)&&pays(sources(b).filter(x=>!used.includes(x[0])),[...e.color(n).slice(0,e.hybrid[n]?1:9)]);
    for(const n of DORKS) if(b.hand.includes(n)&&cheap(n,DORKS)){mana--;out(b.hand,n);b.board.push(n);}
    for(const [i,n] of commanders.entries()) if(e.costs[n]&&!b.board.includes(n)&&cheap(n,DORKS)){mana-=e.mv(n);b.board.push(n);b.casts[i]=1;}
    while(b.hand.length>7){const x=b.hand.slice().sort((p,q)=>keepValue(p)-keepValue(q))[0];out(b.hand,x);b.yard.push(x);}
  }
  if(!b.hand.includes(N)||b.board.filter(e.isArtifact).length<3&&b.board.includes("Mox Opal")||!castable(b,openings(cards))) return null;
  return {deck:"traditional",kind:"before",own:true,turn,life:b.life,commanders:b.board.filter(n=>commanders.includes(n)),casts:b.casts,storm:0,chrome_colors:b.chrome,fellwar_colors:e.any,
    opponents:{libraries:[92-turn,92-turn,92-turn],hands:[7,7,7]},permanents:b.board.filter(n=>!commanders.includes(n)).map(name=>({name,tapped:false})),
    hand:b.hand,graveyard:b.yard,exile:b.exile,library:b.lib.slice().sort()};
}
function deal(deck,seed){              // deck = {cards, commanders}; the engine must be set up for it
  let x=seed|0;const rnd=()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  for(let k=0;k<4000;k++){const b=attempt(deck,rnd);if(b) return {...b,id:"mine-"+seed};}
  return null;
}
const api={read,split,deal,known};
if(node) module.exports=api; else root.NecroDeal=api;
})(typeof globalThis!=="undefined"?globalThis:this);
