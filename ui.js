"use strict";
const E=NecroEngine,P=NecroPlay,$=id=>document.getElementById(id);
const touch=matchMedia("(hover: none)").matches,small=matchMedia("(max-width: 820px)");
const {R,S,N,T}=E;
let board,pos,s,seed,pile=null,past,log,over,walk=null,shown=null,hints=0;

// ---------- small helpers
const el=(tag,props={},...kids)=>{const x=Object.assign(document.createElement(tag),props);x.append(...kids);return x;};
const short=n=>n.split(" // ")[0];
const store={get(k,d){try{return JSON.parse(localStorage.getItem("necro-"+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem("necro-"+k,JSON.stringify(v));}catch{}}};
const count=a=>{const m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);return[...m];};
const imgUrl=(n,size="normal")=>{const id=CARD_IDS[n==="Harnfel, Horn of Bounty"?E.I:n];
  return id&&`https://cards.scryfall.io/${size}/${n===E.H?"back":"front"}/${id[0]}/${id[1]}/${id}.jpg`;};
function toast(t){const x=$("toast");x.textContent=t;x.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>x.hidden=true,3200);}
function cardEl(n,{onclick,cls="",tag,tip,strip}={}){
  const b=el("button",{className:"card "+cls,type:"button"},el("span",{className:"nm",textContent:short(n)}));
  b.setAttribute("aria-label",short(n)+(tag?" ("+tag+")":""));
  const u=imgUrl(n); if(u){const i=el("img",{src:u,alt:"",loading:"lazy"});i.onerror=()=>i.remove();
    // phone strips show Scryfall's own art crop; holding the card shows all of it, artist line included
    b.append(strip?el("picture",{},el("source",{media:"(max-width: 820px)",srcset:imgUrl(n,"art_crop")}),i):i);}
  if(tag) b.append(el("span",{className:"tag",textContent:tag}));
  if(tip) b.title=tip;
  let held=false,timer;
  b.onclick=()=>{hideZoom();if(held){held=false;return;}onclick?.();};
  if(u){                                       // hold a card to read it on a touch screen
    b.onpointerdown=e=>{if(e.pointerType!=="touch")return;held=false;clearTimeout(timer);timer=setTimeout(()=>{held=true;zoom(b,u);},350);};
    b.onpointerup=b.onpointercancel=b.onpointerleave=e=>{if(e.pointerType!=="touch")return;clearTimeout(timer);hideZoom();};
    b.oncontextmenu=e=>{if(held||touch)e.preventDefault();};
  }
  if(!touch&&u){b.onmouseenter=()=>zoom(b,u);b.onmouseleave=hideZoom;}
  return b;
}
function zoom(b,u){const z=$("zoom"),r=b.getBoundingClientRect(),h=300*680/488;
  z.src=u;z.hidden=false;
  if(small.matches){z.style.left=(innerWidth-300)/2+"px";z.style.top=Math.max(8,(innerHeight-h)/3)+"px";($("dlg").open?$("dlg"):document.body).append(z);return;}
  // On the table the big picture stays at the far side, so it never covers the cards next to the mouse.
  const edge=$("table").getBoundingClientRect().right-312;
  z.style.left=($("dlg").open?(r.right+312<innerWidth?r.right+12:Math.max(4,r.left-312)):edge>r.right+8?edge:Math.max(4,r.left-312))+"px";
  z.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top-40))+"px";
  ($("dlg").open?$("dlg"):document.body).append(z);}
const hideZoom=()=>$("zoom").hidden=true;

// ---------- dialogs: every prompt returns a promise; null = cancelled
function ask(title,fill,foot="Cancel"){
  hideZoom();
  return new Promise(done=>{
    const d=$("dlg");d.replaceChildren(el("h2",{textContent:title}));
    const end=v=>{d.onclose=null;d.close();hideZoom();document.body.append($("zoom"));done(v);};
    d.onclose=()=>{if(!d.open)end(null);};      // the "close" event comes late: the previous dialog's must not cancel this one
    const extra=fill(d,end)||[];
    if(foot) d.append(el("div",{className:"foot"},...extra,el("button",{textContent:foot,onclick:()=>end(null)})));
    d.showModal();
  });
}
const askList=(title,opts)=>ask(title,(d,end)=>{
  d.append(el("div",{className:"opts list"},...opts.map(o=>el("button",{textContent:o.label,onclick:()=>end(o)}))));});
const askCards=(title,opts)=>ask(title,(d,end)=>{
  const plain=opts.filter(o=>!o.card),cards=opts.filter(o=>o.card).sort((a,b)=>a.card.localeCompare(b.card));
  if(plain.length)d.append(el("div",{className:"opts"},...plain.map(o=>el("button",{textContent:o.label,onclick:()=>end(o)}))));
  d.append(el("div",{className:"opts"},...cards.map(o=>cardEl(o.card,{strip:true,onclick:()=>end(o)}))));});
const askSome=(title,cards,k,start=[])=>ask(title,(d,end)=>{
  const on=new Set(),btn=el("button",{textContent:"Done"}),els=[];
  const sync=()=>{els.forEach((x,i)=>x.classList.toggle("pick",on.has(i)));btn.disabled=on.size!==k;btn.textContent=on.size===k?"Done":`${on.size} of ${k} chosen`;};
  for(const n of start){const i=cards.findIndex((c,j)=>c===n&&!on.has(j));if(i>=0)on.add(i);}
  cards.forEach((n,i)=>els.push(cardEl(n,{strip:true,onclick:()=>{on.has(i)?on.delete(i):on.size<k&&on.add(i);sync();}})));
  d.append(el("div",{className:"opts"},...els));btn.onclick=()=>end([...on].map(i=>cards[i]));sync();return[btn];});
const askNumber=(title,max,start,least=1)=>ask(title,(d,end)=>{
  const go=()=>end(Math.max(least,Math.min(max,Math.round(+r.value)||least)));
  const r=el("input",{type:"number",min:least,max,value:start,style:"font:inherit;width:90px;padding:6px"});
  r.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();go();}};r.onfocus=()=>r.select();
  d.append(el("p",{},r," of "+max));
  return[el("button",{textContent:"OK",onclick:go})];});

// ---------- turning a click into one exact move
const usable=v=>(v.lent||[]).filter(x=>E.costs[x.n]||x.from==="grasp").map(x=>x.n);        // Betrayal only casts, so no lands
const stationTrigger=q=>q?.kind==="untap"&&q.n==="Grinding Station";
const waiting=v=>[...(v.down||[]),...v.stack.flatMap(q=>q.cards||[])];        // face down in exile
const onStack=q=>q.cards?short(q.n)+`: ${q.cards.length} card${q.cards.length>1?"s":""} to your hand`:q.kind==="end"?short(q.n)+(q.n===E.B?": sacrifice it":": you lose the game"):q.kind==="storm"||q.kind==="allocate"?short(q.n)+`: ${q.count} storm cop${q.count>1?"ies":"y"}`:short(q.n)+(q.copies>1?`, ${q.copies} copies`:q.copies||q.copy?", copy":q.kind&&q.kind!=="cast"?stationTrigger(q)||q.kind==="oracle"?" (trigger)":" (ability)":"")+(q.aim?" → "+short(q.aim):q.target!==undefined&&q.n!==E.J&&q.n!=="Gitaxian Probe"?" → "+who(q.target):"");
const pointed=id=>{const q=s.stack.find(x=>x.id===id);return q?(q.foe&&!q.mine?"Opponent's ":"")+onStack(q):"";};
const who=t=>t===0?"yourself":typeof t==="number"?"opponent "+t:short(String(t));
const manaWord=c=>c.endsWith("*")?manaWord(c.slice(0,-1))+", creatures only":c==="CC"||c==="CCC"||c==="BB"?c:c.length>1?"any of "+c.split("").join("/"):c;
function costKind(m){return JSON.stringify([m.life||0,m.pitch?1:0,m.bounce||0,m.dash||m.back?1:0,m.kind==="cast"&&m.sac&&m.n==="Flare of Duplication"?1:0,m.pay?.length?1:0]);}
function costLabel(m){
  const a=[];if(m.pay?.length)a.push("pay "+m.pay.length+" mana");if(m.life)a.push("pay "+m.life+" life");
  if(m.pitch)a.push("exile a blue card from hand");if(m.bounce)a.push("return "+m.bounce+" to hand");if(m.n==="Flare of Duplication"&&m.sac)a.push("sacrifice a red creature");
  if(m.dash)a.push("dash");if(m.back)a.push("flashback");return (a.join(", ")||"for free").replace(/^./,x=>x.toUpperCase());}
const verb={cast:"Cast",guide:"Exile from your hand for mana",wall:"Sacrifice for mana",relic:"Tap a legendary creature for mana",zone:"Pay 1 and sacrifice: cast spells as though they had flash",led:"Crack for mana, discarding your hand",rain:"Sacrifice for B (Rain of Filth)",treasure:"Sacrifice for mana",star:"Sacrifice for mana, then draw",
  tap:"Tap for mana",mantle:"Tap for mana with Paradise Mantle",tower:"Sacrifice a creature for BB",drum:"Tap a creature for mana",wish:"Tutor with Wishclaw Talisman",station:"Mill three",draw:"Draw a card",
  equip:"Equip",untap:"Untap for 4",grisel:"Pay 7 life, draw seven",necro:"Pay life: exile cards face down until your next end step",horn:"Discard a card, exile two to play",channel:"Channel: return a permanent",land:"Play as a land",fetch:"Crack the fetchland",
  pour:"Players draw a card",shaman:"Exile a land from your graveyard for mana",break:"Sacrifice a Treasure: exile a card to play",sisay:"Find a legendary permanent",key:"Untap an artifact",
  resolve:"Resolve it",decline:"Put it into your hand"};
const FIELDS=[
  ["copies",m=>m.kind==="resolve"&&s.stack.at(-1)?.foe?m.pay?.length||0:0,m=>m.pay?"Pay for "+m.pay.length:"Don't pay","Pay for how many copies?"],
  ["kind",m=>m.kind,m=>m.kind==="cast"&&m.from==="free"?"Cast it for free":verb[m.kind]||m.kind,"What do you want to do?"],
  ["n",m=>m.n,m=>"Cast "+short(m.n),"Which side?"],
  ["cost",costKind,costLabel,"How do you pay?"],
  ["c",m=>m.c,m=>"Add "+(m.kind==="led"?m.c.repeat(3):manaWord(m.c))+(m.life?" (lose "+m.life+" life)":""),"Which mana?"],
  ["mode",m=>m.mode,m=>({mana:"Add 7 red",exile:"Exile three cards to play",both:"Both"})[m.mode],"Which mode?"],
  ["target",m=>m.on!==undefined?"s"+m.on:m.ons?JSON.stringify(m.ons):m.target,m=>m.on!==undefined||m.ons?((m.ons||[m.on]).map(pointed).filter(Boolean).join(" + ")||"Nothing"):m.target===undefined?"No":who(m.target).replace(/^./,x=>x.toUpperCase())+(typeof m.target==="number"?` (${m.target?s.ops[m.target-1]:s.library.length} cards in library)`:""),"Choose a target"],
  ["to",m=>m.to||0,m=>{const q=s.stack.find(x=>x.id===m.to);return q?(q.foe&&!q.mine?"Opponent's ":"Your ")+short(q.n):short(m.n)+" (it fizzles)";},"Choose a new target"],
  ["both",m=>m.both,m=>m.both?.map(who).join(" and ").replace(/^./,x=>x.toUpperCase()),"Who draws?"],
  ["twin",m=>m.twin,m=>m.twin?"":"Don't copy it","Copy it for which card?",m=>m.twin],
  ["lands",m=>m.lands?.join("|"),m=>m.lands?.map(short).join(" + ")||"Nothing","Untap which lands?"],
  ["sac",m=>m.sac,m=>m.sac?"Sacrifice "+short(m.sac):"Don't sacrifice anything","Sacrifice what?"],
  ["gy",m=>!!m.gy,m=>m.gy?"Graveyard":"Command zone","Where does your commander go?"],
  ["pitch",m=>m.pitch&&m.pitch.join("|"),m=>m.pitch?.map(short).join(" + "),"Exile which blue card?",m=>m.pitch?.length===1?m.pitch[0]:null],
  ["whose",m=>m.whose,m=>`Opponent ${m.whose+1} (${s.opp[m.whose].name})`,"Search whose library?"],
  ["find",m=>m.find,m=>m.find?short(m.find):"Find nothing","Find which card?",m=>m.find],
  ["name",m=>m.name,m=>"Name a card that isn't in your deck (exile everything)",m=>m.kind==="dig"?"Dig for which card?":"Name a card",m=>m.name],
  ["use",m=>m.use,m=>"Nothing","Which card?",m=>m.use],
  ["discard",m=>m.discard,m=>m.discard,"Discard which card?",m=>m.discard],
  ["more",m=>m.more,m=>m.more?"Reveal the next card":"Stop","Ad Nauseam"],
  ["untap",m=>m.untap,m=>m.untap?"Untap Mana Vault for 4":"Leave Mana Vault tapped","Mana Vault"],
];
async function narrow(list){
  if(!list.length) return null;
  if(list[0].n===E.J&&list.some(m=>m.mode==="mana"||m.mode==="both")) list=list.filter(m=>m.target===undefined||m.target===1); // all hands are equal
  for(const [id,key,label,title,card] of FIELDS){
    const seen=new Map();for(const m of list){const k=JSON.stringify(key(m));if(!seen.has(k))seen.set(k,m);}
    if(seen.size<2) continue;
    const opts=[...seen].map(([k,m])=>({k,label:label(m),card:card&&card(m)}));
    const t=(list[0].n&&id!=="n"?short(list[0].n)+": ":"")+(typeof title==="function"?title(list[0]):title).toLowerCase().replace("ad nauseam","keep going?");
    const got=await (opts.some(o=>o.card)?askCards:askList)(t,opts);
    if(!got) return null;
    list=list.filter(m=>JSON.stringify(key(m))===got.k);
  }
  if(list[0].copies&&list.length>1){
    const max=Math.max(...list.map(m=>m.copies)),t=list[0].target,left=typeof t==="number"?(t?s.ops[t-1]:s.library.length):0;
    const k=await askNumber(`How many copies at ${list[0].aim?short(list[0].aim):who(t)}?`,max,left?Math.min(max,Math.ceil(left/3)):max);
    if(!k) return null; list=list.filter(m=>m.copies===k);
  }
  let m=list[0];
  if(list.length>1&&m.pay){
    const pays=P.bestPays(s.mana,[...new Map(list.map(x=>[x.pay.slice().sort().join(),x.pay])).values()]);
    if(pays.length>1){const got=await askList("Which mana do you spend on "+short(m.n)+"?",pays.map(p=>({label:p.map(manaWord).join(" + ")||"Nothing",p})));if(!got)return null;m=list.find(x=>x.pay===got.p);}
    else m=list.find(x=>x.pay===pays[0]);
  }
  if(m.fuel){
    const g=s.grave.slice();g.splice(g.indexOf(m.n===E.H?E.I:m.n),1);
    const f=await askSome("Escape "+short(m.n)+": exile three other cards",g.sort(),3,m.fuel);if(!f)return null;m={...m,fuel:f.sort()};
  }
  if(m.pick){const f=await askSome(short(m.n)+": find "+m.pick+" cards",s.library.slice().sort(),m.pick);return f?{...m,names:f}:null;}
  if(m.kind==="vault"&&!m.more){const f=await askSome("Put them on top: click the top card first",s.vault,s.vault.length);return f?{...m,names:f}:null;}
  if(m.kind==="brain"){const f=await askSome("Put back two cards: click the top card first",s.hand.slice().sort(),2);return f?{...m,names:f}:null;}
  if(m.kind==="pickup"){
    const least=s.down.length?0:1,max=E.has(s,E.N)||E.has(s,E.D)?Math.min(s.life-1,s.library.length):0;
    const k=max?await askNumber("Pay how much life?",max,Math.max(least,max-7),least):0;return k==null||k===false?null:{...m,k};
  }
  if(m.kind==="necro"){
    const max=Math.min(s.life-1,s.library.length),left=s.stack.at(-1)?.kind==="oracle"?E.size(s)-E.devotion(s):1;
    const k=await askNumber("Pay how much life?",max,Math.max(1,Math.min(max,left)));return k?{...m,k}:null;
  }
  if(m.kind==="turn"){
    const k=m.keep.length,keep=k===s.hand.length?m.keep:await askSome(`Extra turn: keep ${k} cards`,s.hand.slice().sort(),k);
    if(!keep) return null;m=E.keepMove(s,keep);
  }
  return m;
}
function say(m,before,after){
  const n=short(m.n||""),yard=m.gy?" (your commander stays in the graveyard)":"";
  if(m.kind==="cast") return (m.fuel?"Escape ":"Cast ")+n+(m.aim?" on "+short(m.aim):m.target!==undefined&&m.n!==E.J&&m.n!=="Gitaxian Probe"?" at "+who(m.target):"")+(m.sac?", sacrificing "+short(m.sac):"")+yard;
  if(m.to) return `Resolve ${n}: ${short(before.stack.at(-1).aim)} now targets ${short(m.aim)}`;
  if(m.kind==="resolve"&&before.stack.at(-1)?.foe) return "Resolve "+n+(m.pay?", paying "+m.pay.length:"");
  if(m.dig) return "Resolve Tainted Pact"+(after.dig?", exiling "+short(after.dig):"");
  if(m.kind==="resolve"||m.kind==="adn"){
    const got=after.hand.slice();for(const x of before.hand){const i=got.indexOf(x);if(i>=0)got.splice(i,1);}
    const q=before.stack.at(-1);
    if(m.whose!==undefined) return `Praetor's Grasp takes ${short(m.find)} from opponent ${m.whose+1}`;
    if(q?.n==="Mnemonic Betrayal"&&after.opp) return `Mnemonic Betrayal: you may cast ${usable(after).length-usable(before).length} of their cards`;
    if(m.gamble){const lost=[...before.hand,...(m.find?[m.find]:[])];for(const x of after.hand){const i=lost.indexOf(x);if(i>=0)lost.splice(i,1);}return `Gamble finds ${short(m.find||"nothing")} and discards ${lost.map(short).join(", ")||"nothing"}`;}
    if(m.all||m.name&&!after.library.length) return n+" exiles your whole library";
    if(m.copies) return `${m.copies} copies of ${n} at ${m.aim?short(m.aim):who(m.target)}`;
    return (m.kind==="adn"?(m.more?"Ad Nauseam":"Stop revealing"):"Resolve "+n+(q?.kind==="oracle"||q?.kind==="end"||stationTrigger(q)?"'s trigger":""))+(m.use?", using "+short(m.use):"")+(got.length&&got.length<8?", getting "+got.map(short).join(", "):got.length?`, drawing ${got.length} cards`:m.find?", finding "+short(m.find):"")+yard;
  }
  if(m.kind==="vault") return m.more?"Lim-D\u00fbl's Vault: pay 1 life for the next five":"Lim-D\u00fbl's Vault: "+after.top.slice(0,before.vault.length).map(short).join(", ")+" on top";
  if(m.kind==="brain") return "Put "+after.top.slice(0,2).map(short).join(", ")+" back on top";
  if(m.kind==="dig") return m.take?"Tainted Pact: keep "+short(before.dig):m.all?"Tainted Pact exiles your whole library":after.dig?"Tainted Pact exiles "+(before.library.length-after.library.length>1?before.library.length-after.library.length+" cards, down to ":"")+short(after.dig):"Tainted Pact exiles your whole library";
  if(m.kind==="foe") return `Opponent casts ${n} on ${short(m.aim)}`;
  if(m.kind==="pickup") return `Go to the end step and pay ${before.life-after.life} life for ${after.hand.length-before.hand.length+waiting(after).length} cards`;
  if(m.kind==="necro") return `Necropotence: pay ${before.life-after.life} life`;
  if(m.kind==="turn") return "Take the extra turn, keeping "+m.keep.map(short).join(", ");
  if(m.kind==="upkeep") return "Finish upkeep and draw step";
  if(m.kind==="theirs") return "Their Oracle trigger resolves";
  if(m.kind==="pass") return "Pass the turn: every opponent draws from an empty library";
  if(m.kind==="led") return "Crack LED for "+m.c.repeat(3);
  if(m.c) return n+" for "+manaWord(m.c)+yard;
  if(m.kind==="wish") return "Activate "+n;
  if(m.kind==="channel") return "Channel "+n+" at "+who(m.target);
  if(m.kind==="station") return n+": sacrifice "+short(m.sac)+", mill three at "+who(m.target);
  if(m.kind==="equip") return "Equip "+n+" to "+short(m.target);
  if(m.kind==="fetch") return "Crack "+n+(m.find?" for "+short(m.find):"");
  if(m.kind==="land") return "Play "+n+(m.tapped?" tapped":"")+(m.life?", paying "+m.life+" life":"");
  if(m.kind==="horn") return n+": discard "+short(m.discard)+", exile two to play";
  if(m.kind==="key") return n+": untap "+short(m.target);
  return n+": "+(verb[m.kind]||m.kind).replace(/^./,x=>x.toLowerCase())+yard;
}
function commit(next,text,more={}){
  past.push({s,log:log.slice()});
  if(next.gaps.length>s.gaps.length) toast(short(s.stack.at(-1)?.n||"That card")+" isn't covered by the trainer, so it does nothing here.");
  s=next;log.push(text);
  if(s.picked&&!past.at(-1).s.picked) {pile={s,log:log.slice(),past:past.slice()};check();}
  if(s.win) won(); render();
  if(usable(s).length>usable(past.at(-1).s).length&&$("lentblock").getBoundingClientRect().top>innerHeight*.6) $("lentblock").scrollIntoView({block:"center"});
  if(s.win&&small.matches) $("answer").scrollIntoView({block:"center"});
}
async function act(list){
  if(over||walk||busy) return; busy=true;
  try{const m=await early(list)&&await narrow(list);if(m){const t=P.step(s,m);if(await deadly(m,t))commit(t,say(m,s,t));}}
  catch(err){console.error(err);toast("The rules engine refused that move.");}
  finally{busy=false;}
}
let busy=false;
// Casting above our own trigger or spell is often a slip: ask, once per thing on the stack.
let warned=new Set();
async function early(list){
  const q=s.stack.at(-1),m=list[0];
  if(!q||q.foe||stationTrigger(q)||E.waits(q)||q.kind==="free"||warned.has(q.id)||!list.every(x=>x.kind==="cast"&&x.on===undefined&&!x.ons)) return true;
  if(q.kind==="oracle"&&[E.C,E.P].includes(m.n)) return true;
  const what=short(q.n)+(q.kind==="storm"||q.kind==="allocate"?"'s storm trigger":q.kind&&q.kind!=="cast"&&!q.spell?q.kind==="oracle"||q.kind==="bauble"?"'s trigger":"'s ability":"");
  const go=await askList(what+" hasn't resolved yet",[{label:"Cast "+short(m.n)+" first",go:true}]);
  if(go?.go) warned.add(q.id);
  return !!go?.go;
}
// Ask before a move that loses the game, also when it is the spell just cast that will do it. Ad Nauseam's next card stays a surprise.
async function deadly(m,t){
  const q=s.stack.at(-1),top=t.stack.at(-1);
  if(m.kind==="theirs"||m.kind==="adn"||m.n==="Ad Nauseam"||m.kind==="resolve"&&warned.has("lose"+q?.id)) return true;
  let end=t;
  if(!t.lost&&m.kind==="cast"&&top?.spell&&top.n===m.n){
    const next=P.moves(t).find(x=>x.kind==="resolve");
    if(next) try{end=P.step(t,next);}catch{return true;}
  }
  if(!end.lost||end.win) return true;
  const go=await askList(short(m.n)+(end.life<=0?" would kill you":" would lose you the game"),[{label:"Do it anyway",go:true}]);
  if(go?.go&&end!==t) warned.add("lose"+top.id);
  return !!go?.go;
}
function resolveTop(){
  const q=s.stack.at(-1),reply=P.moves(s).find(m=>m.kind==="foe");
  if(reply){const t=P.step(s,reply);commit(t,say(reply,s,t));return;}
  if(q?.kind==="discard"){           // a pile of identical triggers: resolve them together
    let t=s,k=0;while(t.stack.at(-1)?.kind==="discard"){t=P.step(t,{kind:"resolve",n:t.stack.at(-1).n});k++;}
    commit(t,k+" Necropotence trigger"+(k>1?"s":"")+": the discarded card"+(k>1?"s are":" is")+" exiled");return;
  }
  act(P.moves(s).filter(m=>m.kind==="resolve"||m.kind==="decline"||m.kind==="cast"&&m.from==="free"));
}
function whyNot(n){
  if(E.other[n]||!E.costs[n]&&!E.isLand(n)) return short(n)+" isn't covered by the trainer.";
  if(E.isLand(n)) return s.extra?"You can't play that land now.":"You've no land drop left this turn.";
  if(!E.fast(s,n)) return s.main&&s.stack.length?short(n)+" needs an empty stack (or flash).":short(n)+" needs flash right now.";
  const cost=(E.hybrid[n]||[E.costs[n]||""]).map(x=>x.match(/\d+|[WUBRG]/g)?.join(" ")).join(" or ");
  return `Can't cast ${short(n)} (cost ${cost}): not enough mana, or no legal target.`;
}

// Breach + LED + Brain Freeze: offer the rest as one click, but only when it really wins from this exact state.
const ends=new WeakMap();
function ending(){
  if(!ends.has(s)){
    let t=null;
    const from={...s,triggers:false,stack:s.stack.filter(q=>!stationTrigger(q))};      // its triggers are optional
    try{const r=NecroCombo.finish({s:from,depth:0},performance.now()+300);
      if(r){t=from;for(const m of r.line){t=P.step(t,m);if(t.win||t.lost)break;}if(!t.win)t=null;}}
    catch(err){console.error(err);t=null;}
    ends.set(s,t);
  }
  return ends.get(s);
}

// ---------- drawing the table
const ROLES=[
  ["Combo",n=>[E.O,E.F,E.B,E.L,E.Y,"Grinding Station"].includes(n)],
  ["Flash and turns",n=>[E.W,E.V,...E.fortunes,"Emergence Zone","Leyline of Anticipation"].includes(n)],
  ["Card draw",n=>["Timetwister","Brainstorm","Hex Magic","Peer into the Abyss","Faerie Mastermind","Tataru Taru","Wheel of Fortune","Windfall","Ad Nauseam",E.N,E.D,"Griselbrand","Polymorph","Transmogrify","Reality Scramble","Gitaxian Probe","Vexing Bauble","Chromatic Star"].includes(n)],
  ["Tutors",n=>E.tutors.includes(n)||n===E.C||n===E.P||["Praetor's Grasp","Mnemonic Betrayal"].includes(n)||["Crop Rotation","Intuition","Gifts Ungiven","Entomb","Neoform","Reanimate","Sevinne's Reclamation","Noxious Revival"].includes(n)||n.startsWith("Lim-D")],
  ["Rituals",n=>["Dark Ritual","Cabal Ritual","Culling the Weak","Infernal Plunge","Seething Song","Pyretic Ritual","Rite of Flame","Rain of Filth",E.J,E.I,E.A,"Simian Spirit Guide","Elvish Spirit Guide","Tinder Wall","Wild Cantor","Manamorphose","Desperate Ritual","Strike It Rich","Lotho, Corrupt Shirriff","Smothering Tithe","Gleaming Splendor","Culling Ritual","Dramatic Reversal","Snap","Deathrite Shaman","Professional Face-Breaker",...Object.keys(E.dorks)].includes(n)],
  ["Lands",E.isLand],
  ["Mana rocks",n=>E.isArtifact(n)&&!["Defense Grid","Grinding Station","Esper Sentinel","Memnite","Phyrexian Walker"].includes(n)],
  ["Not covered",n=>!!E.other[n]||!E.costs[n]],
  ["Creatures",n=>E.isCreature(n)&&n!=="Hexing Squelcher"],
  ["Interaction",()=>true]];
function fit(){                                // the hand always fits on one row of piles
  for(const id of ["hand","grave","lent"]){const box=$(id),k=box.children.length;
    if(small.matches||!k||!box.clientWidth)box.style.removeProperty("--w");
    else box.style.setProperty("--w",Math.max(74,Math.min(150,Math.floor((box.clientWidth-10*(k-1))/k)))+"px");}
}
onresize=fit;
function piles(box,cards,from,ms){
  const g=ROLES.map(([t])=>[t,[]]);
  for(const n of cards) g[ROLES.findIndex(([,f])=>f(n))][1].push(n);
  box.replaceChildren(...g.filter(([,c])=>c.length).map(([t,c])=>el("div",{className:"pile"},el("h3",{textContent:t}),...c.sort().map(n=>{
    const list=ms.filter(m=>(m.n===n||n===E.I&&m.n===E.H)&&(["grasp","betrayal"].includes(m.from)?from==="lent":m.kind==="cast"?m.from===from:from==="hand"&&["guide","channel","land"].includes(m.kind)));
    return cardEl(n,{strip:true,cls:list.length?"ok":"",onclick:()=>list.length?act(list):toast(whyNot(n))});}))));
}
const pip={"*":"#b5aca3",W:"#e9e2c0",G:"#4e8a54",U:"#3f83c4",B:"#4a4148",R:"#cc4b36",C:"#b5aca3"};
function pipEl(x){const c=/^C+$/.test(x)?["C"]:x.split("");
  if(c.at(-1)==="*")c.pop();
  return el("span",{className:"pip",title:manaWord(x),style:"background:"+(c.length>1?`conic-gradient(${c.map((k,i)=>`${pip[k]} ${i*100/c.length}% ${(i+1)*100/c.length}%`).join(",")})`:pip[c[0]])});}
const deckName=b=>b.own?mine.commanders.map(n=>n.split(/,| \/\//)[0]).join(" + "):b.deck==="polybrand"?"Polybrand":"Traditional Rog/Si";
function render(){
  const view=walk?walk.states[walk.i]:s,ms=walk||over?[]:P.moves(s);
  const boardKinds=["pour","shaman","break","sisay","key","wall","relic","zone","tap","mantle","tower","drum","led","rain","treasure","star","wish","draw","station","equip","untap","grisel","horn","fetch","necro"];
  $("scene").replaceChildren(el("span",{className:"deck",textContent:deckName(board)}),...(view.extra?[el("b",{textContent:view.upkeep?"Extra turn, upkeep. ":view.main?"Extra turn, main phase. ":"Extra turn, end step. "}),"You lose at the end of this turn."]:
    board.kind==="before"&&!view.picked&&!view.main?[el("b",{textContent:"Your end step, turn "+board.turn+". "})]:
    board.kind==="before"&&!view.picked?[el("b",{textContent:"Your main phase, turn "+board.turn+". "}),"You have Necropotence. Set up, then pick up your pile."]:
    board.kind==="naus"?[el("b",{textContent:"Opponent 1's turn. "}),view.race?"Thassa's Oracle's trigger is on the stack and their library is empty. "+(view.picked?"Can you win first?":"You have Ad Nauseam."):"They drew from an empty library and are out."]:
    board.kind!=="gris"?[el("b",{textContent:"Your end step, turn "+board.turn+". "}),"Necropotence just filled your hand. Can you win before the turn ends?"]:
    [el("b",{textContent:"Your main phase, turn "+board.turn+". "}),"Griselbrand filled your hand. Can you win from here?"]));
  const seen=[];
  $("board").replaceChildren(...count(view.board.map((n,i,a)=>n+"|"+(a.slice(0,i+1).filter(x=>x===n).length<=view.tapped.filter(x=>x===n).length?1:0))).map(([k,c])=>{
    const [n,t]=k.split("|"),list=ms.filter(m=>m.n===n&&boardKinds.includes(m.kind));seen.push(n);
    const tag=c>1?"×"+c:n===view.mantle?"Mantle":n==="Chrome Mox"&&view.chrome?view.chrome.split("").join("/"):n==="Fellwar Stone"&&view.fellwar?view.fellwar.split("").join("/"):"";
    return cardEl(n,{cls:(+t?"tap ":"")+(list.length?"ok":""),tag,onclick:()=>list.length?act(list):toast(short(n)+(+t?" is tapped.":" has nothing to do right now."))});}),
    ...E.cmd.filter(n=>!view.board.includes(n)&&!view.library.includes(n)&&!view.playable.includes(n)&&!view.hand.includes(n)&&!view.grave.includes(n)&&!view.stack.some(q=>q.n===n&&q.spell)).map(n=>{
      const list=ms.filter(m=>m.n===n&&m.from==="command"),tax=2*(n===E.cmd[0]?view.rog:view.sil);
      return el("div",{className:"cmd"},cardEl(n,{cls:list.length?"ok":"",tag:"command"+(tax?" +"+tax:""),onclick:()=>list.length?act(list):toast(whyNot(n))}));}));
  $("handname").textContent=`Hand (${view.hand.length})`;
  piles($("hand"),view.hand,"hand",ms);
  if(view.playable.length) $("hand").append(el("div",{className:"pile"},el("h3",{textContent:"Playable from exile"}),...view.playable.map(n=>{const l=ms.filter(m=>m.n===n&&m.from==="exile");return cardEl(n,{strip:true,cls:l.length?"ok":"",onclick:()=>l.length?act(l):toast(whyNot(n))});})));
  const access=E.graveAccess(view)||view.grave.some(n=>n==="Reality Scramble"||E.flashbacks[n]);
  $("graveblock").hidden=!access;piles($("grave"),access?view.grave:[],"grave",ms);
  const lent=usable(view);
  $("lentblock").hidden=!lent.length;piles($("lent"),lent,"lent",ms);
  fit();
  $("zones").replaceChildren(
    el("button",{textContent:`Graveyard (${view.grave.length})`,onclick:()=>look("Graveyard",view.grave)})," ",
    el("button",{textContent:`Library (${E.size(view)})`,onclick:()=>look(waiting(view).length?"Your library and the face-down cards, in alphabetical order":"Your library, in alphabetical order",[...view.library,...waiting(view)])}),
    ...(waiting(view).length?[` Face down (${waiting(view).length})`]:[]));
  $("opps").replaceChildren(...view.ops.map((k,i)=>el(view.opp?"button":"div",view.opp?{title:view.opp[i].name,onclick:()=>look(`${view.opp[i].name}: graveyard`,view.opp[i].grave)}:{},el("b",{textContent:k}),"Opp. "+(i+1),el("span",{textContent:" library"}))));
  $("foe").hidden=!view.foe?.length;$("foe").replaceChildren(...(view.foe?.length?[el("h3",{textContent:"Opponent"}),el("div",{},...view.foe.map(n=>cardEl(n,{strip:true})))]:[]));
  $("goldfish").hidden=!!board.foe||board.kind==="naus";
  $("stats").replaceChildren(...[["Life",view.life],["Storm",view.storm],["Library",E.size(view)]].map(([t,v])=>el("div",{},el("b",{textContent:v}),t)));
  $("pool").replaceChildren("Mana: ",...(view.mana.length?view.mana.map(pipEl):["none"]));
  const st=[];for(const q of view.stack.slice().reverse()){const l=st.at(-1);if(q.kind==="discard"&&l?.q.kind==="discard")l.k++;else st.push({q,k:1});}
  if(view.race) st.push({q:{kind:"oracle",n:"Thassa's Oracle",foe:true},k:1});
  $("stack").replaceChildren(...(st.length?st.map(({q,k})=>{const u=imgUrl(q.n,"art_crop");
    const text=q.kind==="discard"?`Necropotence: exile ${k===1?short(q.n):k+" discarded cards"}`:onStack(q);
    const theirs=q.foe&&!q.mine;
    return el("div",{className:theirs?"it foe":"it"},...(u?[el("img",{src:u,alt:""})]:[]),el("span",{textContent:text}),...(board.foe||board.race?[el("b",{className:"own",textContent:theirs?"Opponent":"You"})]:[]));}):[el("p",{textContent:"The stack is empty."})]));
  const top=s.stack.at(-1),A=[];
  if(walk) A.push(p(`Step ${walk.i} of ${board.line.length}`+(walk.i?": "+say2(walk.i):"")),
    el("div",{className:"tools"},el("button",{textContent:"Back",disabled:!walk.i,onclick:()=>{walk.i--;render();}}),
      el("button",{textContent:"Next",disabled:walk.i>=board.line.length,onclick:()=>{walk.i++;render();}})),
    el("button",{textContent:"Leave the walkthrough",className:"plain",onclick:()=>{walk=null;render();}}));
  if(!walk&&!over){
    if(s.dig){
      const one=f=>()=>act(ms.filter(f));
      A.push(el("div",{className:"pile"},cardEl(s.dig,{strip:true})),
        el("div",{className:"tools"},el("button",{textContent:"Keep it",onclick:one(m=>m.take)}),el("button",{textContent:"Next card",onclick:one(m=>!m.take&&!m.all&&!m.name)})),
        el("div",{className:"tools"},el("button",{textContent:"Dig for a card",className:"plain",disabled:!s.library.length,onclick:one(m=>m.name)}),el("button",{textContent:"Exile everything",className:"plain",onclick:one(m=>m.all)})));
    } else if(s.vault) A.push(el("div",{className:"pile"},...s.vault.map(n=>cardEl(n,{strip:true}))),
        el("div",{className:"tools"},el("button",{textContent:"Take these",onclick:()=>act(ms.filter(m=>!m.more))}),el("button",{textContent:"Pay 1 life, next five",disabled:s.life<2,onclick:()=>act(ms.filter(m=>m.more))})));
    else if(s.brain) A.push(el("button",{textContent:"Brainstorm: put back two",onclick:()=>act(ms)}));
    else if(s.adn) A.push(el("button",{textContent:"Ad Nauseam: reveal another",onclick:()=>act(ms.filter(m=>m.more))}),el("button",{textContent:"Stop revealing",onclick:()=>act(ms.filter(m=>m.kind==="adn"&&!m.more))}));
    else if(top) A.push(el("button",{textContent:top.kind==="free"?"Beseech: cast or keep "+short(top.n):top.kind==="allocate"||top.kind==="storm"?"Aim the storm copies":top.kind==="discard"?"Let the exile triggers resolve":"Resolve "+short(top.n),onclick:resolveTop}));
    for(const [k,t] of [["theirs","Let their Oracle trigger resolve"],["pickup","Go to your end step"],["turn","End the turn and take the extra turn"],["upkeep","Finish upkeep"],["pass","Pass the turn and deck everyone"]]){const l=ms.filter(m=>m.kind===k);if(l.length)A.push(el("button",{textContent:t,className:"plain",onclick:()=>act(l)}));}
    if(!s.lost&&!s.adn&&!s.dig&&!s.vault&&!s.brain&&ending()) A.push(el("button",{textContent:"Skip to the win",className:"plain",onclick:()=>{skipped=true;commit(ending(),"Breach, LED, Brain Freeze: skipped to the win");}}));
    if(s.lost) A.push(el("p",{textContent:s.life<=0?"Lost: out of life.":s.race&&!s.stack.length&&s.theirs===true?"Lost: their Oracle trigger resolved.":"Lost: empty library draw or delayed loss trigger."}));
  }
  $("acts").replaceChildren(...A);
  $("undo").disabled=!past.length||!!walk;$("restart").disabled=!past.length&&!walk;$("giveup").disabled=!!shown||over||s.picked===false;
  $("log").replaceChildren(...log.map(t=>el("li",{textContent:t})));
  answer();
  const st2=store.get("stats",{won:0,no:0,seen:[]});
  $("score").textContent=`Solved ${st2.won} · Played out ${played().length}${board.own?"":` · Seen ${pool().filter(b=>st2.seen.includes(b.id)).length} of ${pool().length}`}`;
}
const look=(t,cards)=>ask(t,(d)=>{d.append(el("div",{className:"opts"},...cards.slice().sort().map(n=>cardEl(n,{strip:true})),...(cards.length?[]:["Empty"])));},"Close");

// ---------- the answer panel
const p=(t,cls="")=>el("p",{textContent:t,className:cls});
function winText(w){return (w.startsWith("Final Fortune")||w.startsWith("Last Chance")?"on the extra turn, ":"")+(w.includes("Oracle")?"with Thassa's Oracle":w.includes("pass")||w.includes("wheel not found")?"by decking everyone and passing the turn":w.includes("immediate")?"by emptying every library and making them draw":w.includes("refill")?"off a big refill":"("+w+")");}
let skipped=false;
function won(){
  over=true;
  if(!skipped&&!shown){const pl=played();if(!pl.includes(board.id)){pl.push(board.id);store.set("played",pl);}}
  const st=store.get("stats",{won:0,no:0,seen:[]}),done=store.get("solved",[]);
  if(!done.includes(board.id)&&!shown){done.push(board.id);store.set("solved",done);st.won++;store.set("stats",st);}
  if(!["WIN","WAIT"].includes(board.verdict)){const f=store.get("found",{});f[board.id]=log.slice();store.set("found",f);}
}
const played=()=>store.get("played",[]);
if(!store.get("played",null)) store.set("played",store.get("solved",[]));      // wins from before this count existed
// A line that looks at its first draw (board.sees) is exact once that card is fixed, so it needs no luck mode.
const lucky=()=>board.verdict==="LUCK"&&!board.sees,seat0=()=>board.sees?{...pos,sees:board.sees}:pos;
function solution(){return E.describe(board.line,seat0(),lucky()).split(/\n\n|(?<=\.) (?=[A-Z])/).filter(Boolean);}
function answer(){
  const a=$("answer"),v=board.verdict,k=[];
  if(over){
    k.push(p("You win "+winText(s.win)+".","big"));
    if(v==="WIN"&&!shown) k.push(p("The solver finds a win here too."));
    if(v==="LUCK") k.push(p("Solver found no guaranteed win. Lucky draws or a line it missed."));
    if(v==="UNSURE") k.push(p("Solver didn't find a win here. Line saved in this browser."));
    if(v==="NO") k.push(p("Solver marked this unwinnable. Line saved in this browser."));
    if(v!=="WIN"&&v!=="WAIT") k.push(el("button",{textContent:"Copy my line",onclick:()=>navigator.clipboard.writeText(board.id+"\n"+log.map((t,i)=>i+1+". "+t).join("\n")).then(()=>toast("Copied."),()=>toast("Copying was blocked by the browser."))}));
    if(skipped) k.push(el("button",{textContent:"Play it out",onclick:()=>$("undo").onclick()})," ");
    k.push(el("button",{textContent:"Next board",onclick:fresh}));
  } else if(shown){
    const has=v==="WIN"||v==="LUCK";
    k.push(p({WIN:"There is a win.",LUCK:"No guaranteed win found.",NO:"No win here.",UNSURE:"Solver didn't find a win.",WAIT:"Checking your pile…"}[v],"big"));
    if(v==="NO") k.push(p("The solver checked every line, even with perfect draws."));
    if(v==="UNSURE") k.push(p("It isn't proven impossible. If you find a win, it gets saved."));
    if(v==="LUCK"&&!hints) k.push(p(board.cope?"There is a line, but it's pure cope.":"There is a realistic gamble, though."));
    if(has){
      if(hints>0) k.push(p((v!=="LUCK"?"It wins ":board.cope?"If everything goes right, it wins ":"With luck, it wins ")+winText(board.reason)+"."));
      if(hints>1){const c=[...new Set(board.line.filter(m=>m.kind==="cast").map(m=>short(m.n)))];k.push(p("First spells: "+c.slice(0,3).join(", ")+"."));}
      if(board.sees&&hints>1) k.push(p(`This line draws ${short(board.sees)}. ${board.good===board.of?"Every other draw wins too.":`${board.good} of ${board.of} draws win.`}`));
      else if(v==="LUCK"&&hints>1) k.push(p("It needs luck here: "+board.random.map(x=>x.replace(" -> possible win after random refill (conditional)"," into a good refill").replace(/ -> /g," hitting ")).join("; ")+"."));
      if(hints<2) k.push(el("button",{textContent:hints?"Another hint":"Give me a hint",onclick:()=>{hints++;render();}}));
      if(hints<3) k.push(el("button",{textContent:v==="WIN"?"Show the line":"Show the gamble",onclick:()=>{hints=3;render();}}));
      else {
        k.push(el("ol",{},...solution().map(t=>el("li",{textContent:t}))));
        if(!walk) k.push(el("button",{textContent:"Walk through it on the table",onclick:startWalk}));
      }
    }
    if(!walk) k.push(el("button",{textContent:"Next board",onclick:fresh}));
  }
  a.replaceChildren(...k);
}
const say2=i=>say(board.line[i-1],walk.states[i-1],walk.states[i]);
function startWalk(){const states=[E.initial(seat0(),lucky())];for(const m of board.line)states.push(E.applyMove(states.at(-1),m));walk={i:0,states};render();}

// ---------- before Necropotence: the pile is really random, so the solver looks at it here, in the background
let worker=null;
function check(){
  stop();
  const key=String(Math.random()),{seed,adn,opp,loot,...state}=s;
  Object.assign(board,{verdict:"WAIT",reason:"",line:[],random:[],sees:undefined});pos={id:board.id,state};shown=null;hints=0;
  // "no win" is only proven for the trainer's own two decks, and without the opponents' cards.
  const own=board.own||[...s.hand,...s.library].some(n=>E.omitted.includes(n));
  const end=r=>{stop();Object.assign(board,own&&r.verdict==="NO"?{...r,verdict:"UNSURE"}:r);render();};
  try{worker=new Worker($("solver").href);}catch{return end({verdict:"UNSURE"});}
  worker.onmessage=({data})=>data.key===key&&end(data);
  worker.onerror=()=>end({verdict:"UNSURE"});
  worker.postMessage({key,state,ms:20000,deck:board.own?mine.setup:null});
}
function stop(){worker?.terminate();worker=null;}

// ---------- your own deck
const HELPER="https://moxfield-converter.zakvibes.workers.dev/api/deck?id=";
const FINE=[R,S,"Tymna the Weaver","Kraum, Ludevic's Opus","Sisay, Weatherlight Captain"];       // commanders whose abilities never matter here
let mine=null;                           // {cards, commanders: [names], unknown, ids: {name: Scryfall id}, setup: for the engine}
function useDeck(d){
  mine=d;Object.assign(CARD_IDS,d.ids);
  for(const n of [...d.cards,...d.commanders]) if(!BOARD_NAMES.includes(n)) BOARD_NAMES.push(n);
}
if(store.get("deck",null)?.setup) useDeck(store.get("deck"));
async function lookUp(names){            // Scryfall's entry for each name
  const got=new Map(),key=n=>n.split(" // ")[0].toLowerCase();
  try{
    for(let i=0;i<names.length;i+=75){
      const r=await (await fetch("https://api.scryfall.com/cards/collection",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({identifiers:names.slice(i,i+75).map(n=>({name:n.split(" // ")[0]}))})})).json();
      for(const c of r.data||[]){const n=names.find(n=>key(n)===key(c.name));if(n) got.set(n,c);}
    }
  }catch(err){console.warn("card details",err);}
  return got;
}
const colours=c=>(c.colors||c.card_faces?.[0].colors||[]).join("");
function leader(n,c){                    // a commander, the way the engine wants it
  const cost=(c.mana_cost??c.card_faces?.[0].mana_cost??"").match(/[^{}]+/g)||[],type=c.type_line.split(" // ")[0];
  return {name:n,cost:cost.reduce((k,x)=>k+(+x||0),0)+cost.map(x=>x.match(/[WUBRG]/)?.[0]||"").join(""),color:colours(c),creature:/Creature/.test(type),artifact:/Artifact/.test(type)};
}
const canLead=c=>/Legendary/.test(c.type_line)&&/Creature|Vehicle|Spacecraft|Background/.test(c.type_line.split(" // ")[0])||/can be your commander/.test(c.oracle_text||"");
async function readDeck(text){
  const id=text.trim().match(/^(?:https?:\/\/)?(?:www\.)?moxfield\.com\/decks\/([\w-]+)/i)?.[1];
  if(id){
    let r=null;try{r=await (await fetch(HELPER+encodeURIComponent(id))).json();}catch{}
    if(!r?.cards) return {error:r?.message||"Couldn't read that link. Try pasting the list instead."};
    text=["Commander",...r.commanders.map(n=>"1 "+n),"","Deck",...r.cards.map(n=>"1 "+n)].join("\n");
  }
  const d=NecroDeal.read(text);if(d.error) return d;
  const base=d.commanders.join()===[R,S].join();
  const info=await lookUp(d.commanders.length?[...d.commanders,...d.cards].filter(n=>d.unknown.includes(n)||!CARD_IDS[n]||!base&&d.commanders.includes(n)):d.all);
  if(!info.size&&!base) return {error:"Couldn't look up those cards. Try again in a moment."};
  if(!d.commanders.length) return {...d,info,pick:d.all.filter(n=>info.has(n)&&canLead(info.get(n)))};
  return finishDeck(d,info);
}
function finishDeck(d,info){
  const base=d.commanders.join()===[R,S].join();
  if(!base&&d.commanders.some(n=>!info.has(n))) return {error:"Couldn't look up that commander."};
  const other={},ids={},who=base?[]:d.commanders.map(n=>info.get(n));
  for(const [n,c] of info) ids[n]=c.id;
  for(const n of d.unknown){const c=info.get(n);other[n]={mv:c?.cmc||0,color:c?colours(c):""};}
  const any=base?"UBR":[..."WUBRG"].filter(k=>who.some(c=>c.color_identity.includes(k))).join("");
  const commanders=base?[R,S].map(n=>({name:n})):d.commanders.map((n,i)=>leader(n,who[i]));
  for(const c of commanders) if(!base&&!c.creature) other[c.name]={mv:0,color:c.color};
  return {cards:d.cards,commanders:d.commanders,unknown:d.unknown,ids,setup:{any,commanders,other}};
}
const askLeader=cards=>ask("Which is your commander?",(d,end)=>{
  const on=new Set(),btn=el("button",{textContent:"Done",disabled:true}),els=cards.map(n=>cardEl(n,{strip:true,onclick:()=>{
    on.has(n)?on.delete(n):on.size<2&&on.add(n);els.forEach((x,i)=>x.classList.toggle("pick",on.has(cards[i])));btn.disabled=!on.size;}}));
  d.append(el("div",{className:"opts"},...els));btn.onclick=()=>end([...on]);return[btn];});
async function askDeck(){
  let d=await ask("Your deck",(d,end)=>{
    const t=el("textarea",{placeholder:"Moxfield link or deck list"}),msg=el("p",{}),go=el("button",{textContent:"Use this deck"});
    go.onclick=async()=>{go.disabled=true;msg.textContent="Reading\u2026";const r=await readDeck(t.value);go.disabled=false;if(r.error)msg.textContent=r.error;else end(r);};
    d.append(t,msg);return[go];
  });
  if(d?.pick){
    for(const [n,c] of d.info) CARD_IDS[n]??=c.id;
    const who=await askLeader(d.pick);if(!who) return false;
    d=finishDeck(NecroDeal.split(d.all,who),d.info);
    if(d.error){toast(d.error);return false;}
  }
  if(!d) return false;
  store.set("deck",d);useDeck(d);
  const gaps=[...d.commanders.filter(n=>!FINE.includes(n)&&!NecroDeal.known(n)),...d.unknown];
  if(gaps.length) await ask(gaps.length===1?"1 card isn't covered":`${gaps.length} cards aren't covered`,(x,end)=>{x.append(el("div",{className:"opts"},...gaps.map(n=>cardEl(n,{strip:true}))),el("div",{className:"foot"},el("button",{textContent:"OK",onclick:()=>end(true)})));},false);
  return true;
}
function dealt(seed){
  E.setup(mine.setup);
  const b=NecroDeal.deal(mine,seed);if(!b){E.setup(board?.own?mine.setup:null);return null;}
  for(const z of["hand","graveyard","library","exile"]) b[z]=b[z].map(n=>BOARD_NAMES.indexOf(n));
  return b;
}
$("mine").onclick=async()=>{if(await askDeck()) fresh();};

// ---------- boards
const BEFORE=BOARDS.filter(b=>b.before).map(b=>P.rewind(b,BOARD_NAMES));
// The same boards against one to three opposing counterspells, with their own answers.
const base=new Map(BOARDS.map(b=>[b.id,b])),FOES=FOE_BOARDS.map(f=>({...base.get(f.id),...f,id:f.id+"+"+f.foe.join("+").toLowerCase().replace(/ /g,"-")}));
const LATER=["before","naus"];            // these start before the cards come: no opposing counterspell, no difficulty
const pool=()=>$("kind").value==="before"?BEFORE:$("kind").value==="naus"?NAUS_BOARDS:$("foes").value?FOES.filter(b=>b.foe.length===+$("foes").value):BOARDS;
// Three different decks sit at every board, always the same ones. The one with the counterspells plays them.
for(const [n,id] of Object.entries(NecroRivals.ids)) CARD_IDS[n]??=id;
function seats(b){
  let h=7;for(const c of b.id) h=(h*31+c.charCodeAt(0))>>>0;
  const all=NecroRivals.decks,has=d=>(b.race?["Thassa's Oracle",E.C]:b.foe||[]).filter(f=>d.cards.some(c=>c[0]===f)).length,out=[],most=Math.max(...all.map(has));
  for(let k=0;out.length<3;k++){const d=all[(h+k*7)%all.length];if((out.length||has(d)===most)&&!out.some(x=>x.commanders.join()===d.commanders.join())) out.push(d);}
  return out;
}
function load(b){
  stop();E.setup(b.own?mine.setup:null);board=b;pos={...b};for(const z of["hand","graveyard","library","exile"])pos[z]=b[z].map(i=>BOARD_NAMES[i]);
  shown=null;hints=0;reset();history.replaceState(null,"","#"+b.id);
  const st=store.get("stats",{won:0,no:0,seen:[]});if(!b.own&&!st.seen.includes(b.id)){st.seen.push(b.id);store.set("stats",st);}
  if(b.own) $("deck").value="own";else if($("deck").value&&$("deck").value!==b.deck) $("deck").value=b.deck;
  $("mine").hidden=!b.own;
  $("foes").value=b.foe?.length||"";if(LATER.includes(b.kind))$("kind").value=b.kind;else if(LATER.includes($("kind").value))$("kind").value="";
  render();
}
function reset(cards){stop();seed=cards??board.seed??(Math.random()*2**31|0);pile=null;if(LATER.includes(board.kind)){pos={...board};for(const z of["hand","graveyard","library","exile"])pos[z]=board[z].map(i=>BOARD_NAMES[i]);shown=null;hints=0;}warned=new Set();s=P.start(pos,seed,seats(board));past=[];log=[];over=skipped=false;walk=null;}
function fresh(){
  if($("deck").value==="own"&&mine){const b=dealt(Math.floor(Math.random()*1e9));if(b){load(b);scrollTo(0,0);return;}toast("Couldn't deal a board from that deck.");$("deck").value="polybrand";}
  const ok=pool().filter(b=>(!$("deck").value||b.deck===$("deck").value)&&(!$("kind").value||b.kind===$("kind").value)&&(!$("level").value||!b.level||b.level===+$("level").value));
  if(!ok.length){toast("No boards fit that choice.");return;}
  const seen=store.get("stats",{seen:[]}).seen,left=ok.filter(b=>!seen.includes(b.id)),from=left.length?left:ok.filter(b=>b!==board);
  load(from[Math.floor(Math.random()*from.length)]);scrollTo(0,0);
}
$("new").onclick=fresh;
const picks=["deck","kind","foes","level"],saved=store.get("picks",{});
if(!saved.v) saved.deck||="polybrand";         // "Both" used to be the default
for(const k of picks){$(k).value=saved[k]||"";$(k).onchange=async()=>{
  if(k==="deck"&&$("deck").value==="own"&&!mine&&!await askDeck()) $("deck").value=board.own?"own":board.deck;
  if(k!=="deck"&&$("deck").value==="own"&&$(k).value&&$(k).value!=="before") $("deck").value="polybrand";
  if(k==="foes"&&$("foes").value&&LATER.includes($("kind").value))$("kind").value="";store.set("picks",{v:2,...Object.fromEntries(picks.map(x=>[x,$(x).value]))});fresh();};}
$("filters").onclick=()=>$("filters").setAttribute("aria-expanded",$("picks").classList.toggle("open"));
$("undo").onclick=()=>{const x=past.pop();if(!x)return;s=x.s;log=x.log;over=skipped=false;if(s.picked===false){stop();shown=null;}render();};
// Before Necropotence: replay the same pile, or the whole turn with the same or a new shuffle.
$("restart").onclick=async()=>{
  if(!LATER.includes(board.kind)||board.seed!==undefined&&!(s.picked&&pile)){reset();render();return;}
  const got=await askList("Restart",[...(s.picked&&pile?[{label:"Same pile",k:"pile"}]:[]),...(board.seed!==undefined?[{label:"Before Ad Nauseam",k:"same"}]:[{label:"Main phase, same shuffle",k:"same"},{label:"Main phase, new shuffle",k:"new"}])]);
  if(!got) return;
  if(got.k==="pile"){s=pile.s;log=pile.log.slice();past=pile.past.slice();warned=new Set();over=skipped=false;walk=null;}
  else reset(got.k==="same"?seed:undefined);
  render();
};
$("giveup").onclick=()=>{shown=true;render();};
const byHash=()=>mine&&/^#mine-\d+$/.test(location.hash)?(board?.own&&board.id===location.hash.slice(1)?board:dealt(+location.hash.slice(6))):[...BOARDS,...FOES,...BEFORE,...NAUS_BOARDS].find(b=>b.id===decodeURIComponent(location.hash.slice(1)));
onhashchange=()=>{const b=byHash();if(b&&b!==board)load(b);};
byHash()?load(byHash()):fresh();
