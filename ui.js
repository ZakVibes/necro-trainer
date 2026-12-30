"use strict";
const E=NecroEngine,P=NecroPlay,$=id=>document.getElementById(id);
const touch=matchMedia("(hover: none)").matches,small=matchMedia("(max-width: 820px)");
const {R,S,N,T}=E;
let board,pos,s,past,log,over,walk=null,shown=null,hints=0;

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
function ask(title,fill,foot=true){
  hideZoom();
  return new Promise(done=>{
    const d=$("dlg");d.replaceChildren(el("h2",{textContent:title}));
    const end=v=>{d.onclose=null;d.close();hideZoom();document.body.append($("zoom"));done(v);};
    d.onclose=()=>{if(!d.open)end(null);};      // the "close" event comes late: the previous dialog's must not cancel this one
    const extra=fill(d,end)||[];
    if(foot) d.append(el("div",{className:"foot"},...extra,el("button",{textContent:"Cancel",onclick:()=>end(null)})));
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
const askNumber=(title,max,start)=>ask(title,(d,end)=>{
  const r=el("input",{type:"number",min:1,max,value:start,style:"font:inherit;width:90px;padding:6px"});
  d.append(el("p",{},r," of "+max));
  return[el("button",{textContent:"OK",onclick:()=>end(Math.max(1,Math.min(max,Math.round(+r.value)||1)))})];});

// ---------- turning a click into one exact move
const who=t=>t===0?"yourself":typeof t==="number"?"opponent "+t:short(String(t));
const manaWord=c=>c==="CC"||c==="CCC"||c==="BB"?c:c.length>1?"any of "+c.split("").join("/"):c;
function costKind(m){return JSON.stringify([m.life||0,m.pitch?1:0,m.bounce||0,m.dash?1:0,m.kind==="cast"&&m.sac&&m.n==="Flare of Duplication"?1:0,m.pay?.length?1:0]);}
function costLabel(m){
  const a=[];if(m.pay?.length)a.push("pay "+m.pay.length+" mana");if(m.life)a.push("pay "+m.life+" life");
  if(m.pitch)a.push("exile a blue card from hand");if(m.bounce)a.push("return "+m.bounce+" to hand");if(m.n==="Flare of Duplication"&&m.sac)a.push("sacrifice a red creature");
  if(m.dash)a.push("dash");return (a.join(", ")||"for free").replace(/^./,x=>x.toUpperCase());}
const verb={cast:"Cast",guide:"Exile for red mana",led:"Crack for mana, discarding your hand",rain:"Sacrifice for B (Rain of Filth)",treasure:"Sacrifice for mana",star:"Sacrifice for mana, then draw",
  tap:"Tap for mana",mantle:"Tap for mana with Paradise Mantle",tower:"Sacrifice a creature for BB",drum:"Tap a creature for mana",wish:"Tutor with Wishclaw Talisman",station:"Mill three",draw:"Draw a card",
  equip:"Equip",untap:"Untap for 4",grisel:"Pay 7 life, draw seven",horn:"Discard a card, exile two to play",channel:"Channel: return a permanent",land:"Play as a land",fetch:"Crack the fetchland",
  resolve:"Resolve it",decline:"Put it into your hand"};
const FIELDS=[
  ["kind",m=>m.kind,m=>m.kind==="cast"&&m.from==="free"?"Cast it for free":verb[m.kind]||m.kind,"What do you want to do?"],
  ["n",m=>m.n,m=>"Cast "+short(m.n),"Which side?"],
  ["cost",costKind,costLabel,"How do you pay?"],
  ["c",m=>m.c,m=>"Add "+(m.kind==="led"?m.c.repeat(3):manaWord(m.c))+(m.life?" (lose "+m.life+" life)":""),"Which mana?"],
  ["mode",m=>m.mode,m=>({mana:"Add 7 red",exile:"Exile three cards to play",both:"Both"})[m.mode],"Which mode?"],
  ["target",m=>m.on!==undefined?"s"+m.on:m.ons?JSON.stringify(m.ons):m.target,m=>m.on!==undefined||m.ons?(m.aim?short(m.aim)+" (on the stack)":"Nothing"):m.target===undefined?"No":who(m.target).replace(/^./,x=>x.toUpperCase())+(typeof m.target==="number"?` (${m.target?s.ops[m.target-1]:s.library.length} cards in library)`:""),"Choose a target"],
  ["sac",m=>m.sac,m=>m.sac?"Sacrifice "+short(m.sac):"Don't sacrifice anything","Sacrifice what?"],
  ["gy",m=>!!m.gy,m=>m.gy?"Graveyard":"Command zone","Where does your commander go?"],
  ["pitch",m=>m.pitch&&m.pitch.join("|"),m=>m.pitch?.map(short).join(" + "),"Exile which blue card?",m=>m.pitch?.length===1?m.pitch[0]:null],
  ["find",m=>m.find,m=>m.find?short(m.find):"Find nothing","Find which card?",m=>m.find],
  ["name",m=>m.name,m=>"Name a card that isn't in your deck (exile everything)","Name a card",m=>m.name],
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
    const t=(list[0].n&&id!=="n"?short(list[0].n)+": ":"")+title.toLowerCase().replace("ad nauseam","keep going?");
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
  if(m.kind==="turn"){
    const k=m.keep.length,keep=k===s.hand.length?m.keep:await askSome(`Extra turn: keep ${k} cards`,s.hand.slice().sort(),k);
    if(!keep) return null;m=E.keepMove(s,keep);
  }
  return m;
}
function say(m,before,after){
  const n=short(m.n||""),yard=m.gy?" (your commander stays in the graveyard)":"";
  if(m.kind==="cast") return (m.fuel?"Escape ":"Cast ")+n+(m.aim?" on "+short(m.aim):m.target!==undefined&&m.n!==E.J&&m.n!=="Gitaxian Probe"?" at "+who(m.target):"")+(m.sac?", sacrificing "+short(m.sac):"")+yard;
  if(m.kind==="resolve"||m.kind==="adn"){
    const got=after.hand.slice();for(const x of before.hand){const i=got.indexOf(x);if(i>=0)got.splice(i,1);}
    const q=before.stack.at(-1);
    if(m.gamble){const lost=[...before.hand,m.find];for(const x of after.hand){const i=lost.indexOf(x);if(i>=0)lost.splice(i,1);}return `Gamble finds ${short(m.find||"nothing")} and discards ${lost.map(short).join(", ")||"nothing"}`;}
    if(m.all||m.name&&!after.library.length) return n+" exiles your whole library";
    if(m.copies) return `${m.copies} copies of ${n} at ${m.aim?short(m.aim):who(m.target)}`;
    return (m.kind==="adn"?(m.more?"Ad Nauseam":"Stop revealing"):"Resolve "+n+(q?.kind==="oracle"?"'s trigger":""))+(m.use?", using "+short(m.use):"")+(got.length&&got.length<8?", getting "+got.map(short).join(", "):got.length?`, drawing ${got.length} cards`:m.find?", finding "+short(m.find):"")+yard;
  }
  if(m.kind==="turn") return "Take the extra turn, keeping "+m.keep.map(short).join(", ");
  if(m.kind==="upkeep") return "Finish upkeep and draw step";
  if(m.kind==="pass") return "Pass the turn: every opponent draws from an empty library";
  if(m.kind==="led") return "Crack LED for "+m.c.repeat(3);
  if(m.c) return n+" for "+manaWord(m.c)+yard;
  return n+": "+(verb[m.kind]||m.kind).toLowerCase()+yard;
}
function commit(next,text,more={}){
  past.push({s,log:log.slice()});
  if(next.gaps.length>s.gaps.length) toast(short(s.stack.at(-1)?.n||"That card")+" isn't covered by the trainer, so it does nothing here.");
  s=next;log.push(text);
  if(s.win) won(); render();
  if(s.win&&small.matches) $("answer").scrollIntoView({block:"center"});
}
async function act(list){
  if(over||walk||busy) return; busy=true;
  try{const m=await narrow(list);if(m){const t=P.step(s,m);commit(t,say(m,s,t));}}
  catch(err){console.error(err);toast("The rules engine refused that move.");}
  finally{busy=false;}
}
let busy=false;
function resolveTop(){
  const q=s.stack.at(-1);
  if(q?.kind==="discard"){           // a pile of identical triggers: resolve them together
    let t=s,k=0;while(t.stack.at(-1)?.kind==="discard"){t=P.step(t,{kind:"resolve",n:t.stack.at(-1).n});k++;}
    commit(t,k+" Necropotence trigger"+(k>1?"s":"")+": the discarded cards are exiled");return;
  }
  act(P.moves(s).filter(m=>m.kind==="resolve"||m.kind==="decline"||m.kind==="cast"&&m.from==="free"));
}
function whyNot(n){
  if(E.omitted.includes(n)) return short(n)+" isn't covered by the trainer.";
  if(E.isLand(n)) return s.extra?"You can't play that land now.":"You've no land drop left this turn.";
  if(!E.fast(s,n)) return s.main&&s.stack.length?short(n)+" needs an empty stack (or flash).":short(n)+" needs flash right now.";
  const cost=(E.costs[n]||"").match(/\d+|[UBRG]/g)?.join(" ");
  return `Can't cast ${short(n)} (cost ${cost}): not enough mana, or no legal target.`;
}

// Breach + LED + Brain Freeze: offer the rest as one click, but only when it really wins from this exact state.
const ends=new WeakMap();
function ending(){
  if(!ends.has(s)){
    let t=null;
    try{const r=NecroCombo.finish({s,depth:0},performance.now()+300);
      if(r){t=s;for(const m of r.line){t=P.step(t,m);if(t.win||t.lost)break;}if(!t.win)t=null;}}
    catch(err){console.error(err);t=null;}
    ends.set(s,t);
  }
  return ends.get(s);
}

// ---------- drawing the table
const ROLES=[
  ["Win and engine",n=>[E.O,E.F,E.B,E.L,E.Y,"Wheel of Fortune","Windfall","Grinding Station","Griselbrand",E.I,E.A,"Final Fortune","Last Chance","Ad Nauseam",E.D,"Polymorph","Transmogrify","Reality Scramble"].includes(n)],
  ["Flash and draw",n=>[E.W,E.V,"Gitaxian Probe","Vexing Bauble","Chromatic Star"].includes(n)],
  ["Tutors",n=>E.tutors.includes(n)||n===E.C||n===E.P||n==="Praetor's Grasp"],
  ["Rituals",n=>["Dark Ritual","Cabal Ritual","Culling the Weak","Infernal Plunge","Seething Song","Pyretic Ritual","Rite of Flame","Rain of Filth",E.J,"Simian Spirit Guide"].includes(n)],
  ["Lands",E.isLand],
  ["Mana rocks",n=>E.isArtifact(n)&&!["Defense Grid","Grinding Station"].includes(n)],
  ["Interaction",()=>true]];
function fit(){                                // the hand always fits on one row of piles
  for(const id of ["hand","grave"]){const box=$(id),k=box.children.length;
    if(small.matches||!k||!box.clientWidth)box.style.removeProperty("--w");
    else box.style.setProperty("--w",Math.max(74,Math.min(150,Math.floor((box.clientWidth-10*(k-1))/k)))+"px");}
}
onresize=fit;
function piles(box,cards,from,ms){
  const g=ROLES.map(([t])=>[t,[]]);
  for(const n of cards) g[ROLES.findIndex(([,f])=>f(n))][1].push(n);
  box.replaceChildren(...g.filter(([,c])=>c.length).map(([t,c])=>el("div",{className:"pile"},el("h3",{textContent:t}),...c.sort().map(n=>{
    const list=ms.filter(m=>(m.n===n||n===E.I&&m.n===E.H)&&(m.kind==="cast"?m.from===from:from==="hand"&&["guide","channel","land"].includes(m.kind)));
    return cardEl(n,{strip:true,cls:list.length?"ok":"",onclick:()=>list.length?act(list):toast(whyNot(n))});}))));
}
const pip={U:"#3f83c4",B:"#4a4148",R:"#cc4b36",C:"#b5aca3"};
function pipEl(x){const c=/^C+$/.test(x)?["C"]:x.split("");
  return el("span",{className:"pip",title:manaWord(x),style:"background:"+(c.length>1?`conic-gradient(${c.map((k,i)=>`${pip[k]} ${i*100/c.length}% ${(i+1)*100/c.length}%`).join(",")})`:pip[c[0]])});}
function render(){
  const view=walk?walk.states[walk.i]:s,ms=walk||over?[]:P.moves(s);
  const boardKinds=["tap","mantle","tower","drum","led","rain","treasure","star","wish","draw","station","equip","untap","grisel","horn","fetch"];
  $("scene").replaceChildren(...(view.extra?[el("b",{textContent:view.upkeep?"Extra turn, upkeep. ":"Extra turn, main phase. "}),"You lose at the end of this turn."]:
    board.kind==="necro"?[el("b",{textContent:"Your end step, turn "+board.turn+". "}),"Necropotence just filled your hand. Can you win before the turn ends?"]:
    [el("b",{textContent:"Your main phase, turn "+board.turn+". "}),"Griselbrand filled your hand. Can you win from here?"]));
  const seen=[];
  $("board").replaceChildren(...count(view.board.map(n=>n+"|"+(view.tapped.includes(n)?1:0))).map(([k,c])=>{
    const [n,t]=k.split("|"),list=ms.filter(m=>m.n===n&&boardKinds.includes(m.kind));seen.push(n);
    const tag=c>1?"×"+c:n===view.mantle?"Mantle":n==="Chrome Mox"&&view.chrome?view.chrome.split("").join("/"):n==="Fellwar Stone"&&view.fellwar?view.fellwar.split("").join("/"):"";
    return cardEl(n,{cls:(+t?"tap ":"")+(list.length?"ok":""),tag,onclick:()=>list.length?act(list):toast(short(n)+(+t?" is tapped.":" has nothing to do right now."))});}),
    ...[R,S].filter(n=>!view.board.includes(n)&&!view.hand.includes(n)&&!view.grave.includes(n)&&!view.stack.some(q=>q.n===n&&q.spell)).map(n=>{
      const list=ms.filter(m=>m.n===n&&m.from==="command"),tax=2*(n===R?view.rog:view.sil);
      return el("div",{className:"cmd"},cardEl(n,{cls:list.length?"ok":"",tag:"command"+(tax?" +"+tax:""),onclick:()=>list.length?act(list):toast(whyNot(n))}));}));
  $("handname").textContent=`Hand (${view.hand.length})`;
  piles($("hand"),view.hand,"hand",ms);
  if(view.playable.length) $("hand").append(el("div",{className:"pile"},el("h3",{textContent:"Playable from exile"}),...view.playable.map(n=>{const l=ms.filter(m=>m.n===n&&m.from==="exile");return cardEl(n,{strip:true,cls:l.length?"ok":"",onclick:()=>l.length?act(l):toast(whyNot(n))});})));
  const access=E.graveAccess(view)||view.grave.includes("Reality Scramble");
  $("graveblock").hidden=!access;if(access)piles($("grave"),view.grave,"grave",ms);
  fit();
  $("zones").replaceChildren(
    el("button",{textContent:`Graveyard (${view.grave.length})`,onclick:()=>look("Graveyard",view.grave)})," ",
    el("button",{textContent:`Library (${E.size(view)})`,onclick:()=>look("Your library, in alphabetical order",view.library)}));
  $("opps").replaceChildren(...view.ops.map((k,i)=>el("div",{},el("b",{textContent:k}),"Opp. "+(i+1),el("span",{textContent:" library"}))));
  $("stats").replaceChildren(...[["Life",view.life],["Storm",view.storm],["Library",E.size(view)]].map(([t,v])=>el("div",{},el("b",{textContent:v}),t)));
  $("pool").replaceChildren("Mana: ",...(view.mana.length?view.mana.map(pipEl):["none"]));
  const st=[];for(const q of view.stack.slice().reverse()){const l=st.at(-1);if(q.kind==="discard"&&l?.q.kind==="discard")l.k++;else st.push({q,k:1});}
  $("stack").replaceChildren(...(st.length?st.map(({q,k})=>{const u=imgUrl(q.n,"art_crop");
    const text=q.kind==="discard"?`Necropotence: exile ${k===1?short(q.n):k+" discarded cards"}`:short(q.n)+(q.kind==="storm"||q.kind==="allocate"?`: ${q.count} storm copies`:q.kind==="copy"?` ×${q.copies||1} copy`:q.kind&&q.kind!=="cast"?" (ability)":"")+(q.aim?" → "+short(q.aim):q.target!==undefined&&q.n!==E.J&&q.n!=="Gitaxian Probe"?" → "+who(q.target):"");
    return el("div",{className:"it"},...(u?[el("img",{src:u,alt:""})]:[]),text);}):[el("p",{textContent:"The stack is empty."})]));
  const top=s.stack.at(-1),A=[];
  if(walk) A.push(p(`Step ${walk.i} of ${board.line.length}`+(walk.i?": "+say2(walk.i):"")),
    el("div",{className:"tools"},el("button",{textContent:"Back",disabled:!walk.i,onclick:()=>{walk.i--;render();}}),
      el("button",{textContent:"Next",disabled:walk.i>=board.line.length,onclick:()=>{walk.i++;render();}})),
    el("button",{textContent:"Leave the walkthrough",className:"plain",onclick:()=>{walk=null;render();}}));
  if(!walk&&!over){
    if(s.adn) A.push(el("button",{textContent:"Ad Nauseam: reveal another",onclick:()=>act(ms.filter(m=>m.more))}),el("button",{textContent:"Stop revealing",onclick:()=>act(ms.filter(m=>m.kind==="adn"&&!m.more))}));
    else if(top) A.push(el("button",{textContent:top.kind==="free"?"Beseech: cast or keep "+short(top.n):top.kind==="allocate"||top.kind==="storm"?"Aim the storm copies":top.kind==="discard"?"Let the exile triggers resolve":"Resolve "+short(top.n),onclick:resolveTop}));
    for(const [k,t] of [["turn","End the turn and take the extra turn"],["upkeep","Finish upkeep"],["pass","Pass the turn and deck everyone"]]){const l=ms.filter(m=>m.kind===k);if(l.length)A.push(el("button",{textContent:t,className:"plain",onclick:()=>act(l)}));}
    if(!s.lost&&!s.adn&&ending()) A.push(el("button",{textContent:"Skip to the win",onclick:()=>commit(ending(),"Breach, LED, Brain Freeze: skipped to the win")}));
    if(s.lost) A.push(el("p",{textContent:s.life<=0?"You're dead: no life left. Undo to go back.":"You lost: you had to draw from an empty library, or a delayed loss caught up. Undo to go back."}));
  }
  $("acts").replaceChildren(...A);
  $("undo").disabled=!past.length||!!walk;$("restart").disabled=!past.length&&!walk;$("giveup").disabled=!!shown||over;
  $("log").replaceChildren(...log.map(t=>el("li",{textContent:t})));
  answer();
  const st2=store.get("stats",{won:0,no:0,seen:[]});
  $("score").textContent=`Solved ${st2.won} · Seen ${st2.seen.length} of ${BOARDS.length}`;
}
const look=(t,cards)=>ask(t,(d)=>{d.append(el("div",{className:"opts"},...cards.slice().sort().map(n=>cardEl(n,{strip:true})),...(cards.length?[]:["Empty"])));});

// ---------- the answer panel
const p=(t,cls="")=>el("p",{textContent:t,className:cls});
function winText(w){return (w.startsWith("Final Fortune")||w.startsWith("Last Chance")?"on the extra turn, ":"")+(w.includes("Oracle")?"with Thassa's Oracle":w.includes("pass")||w.includes("wheel not found")?"by decking everyone and passing the turn":w.includes("immediate")?"by emptying every library and making them draw":w.includes("refill")?"off a big refill":"("+w+")");}
function won(){
  over=true;
  const st=store.get("stats",{won:0,no:0,seen:[]}),done=store.get("solved",[]);
  if(!done.includes(board.id)&&!shown){done.push(board.id);store.set("solved",done);st.won++;store.set("stats",st);}
  if(board.verdict!=="WIN"){const f=store.get("found",{});f[board.id]=log.slice();store.set("found",f);}
}
function solution(){return E.describe(board.line,pos,board.verdict==="LUCK").split(/\n\n|(?<=\.) (?=[A-Z])/).filter(Boolean);}
function answer(){
  const a=$("answer"),v=board.verdict,k=[];
  if(over){
    k.push(p("You win "+winText(s.win)+"!","big"));
    if(v==="WIN") k.push(p(shown?"Same board, your hands on it this time.":"The solver finds a win here too."));
    if(v==="LUCK") k.push(p("The solver found no guaranteed win here, so either your library was kind or you found something it missed."));
    if(v==="UNSURE") k.push(p("The solver never found a win on this one. You beat it! Your line is saved in this browser."));
    if(v==="NO") k.push(p("The solver says this board can't be won, so one of you is wrong. Your line is saved in this browser."));
    if(v!=="WIN") k.push(el("button",{textContent:"Copy my line",onclick:()=>navigator.clipboard.writeText(board.id+"\n"+log.map((t,i)=>i+1+". "+t).join("\n")).then(()=>toast("Copied."),()=>toast("Copying was blocked by the browser."))}));
    k.push(el("button",{textContent:"Next board",onclick:fresh}));
  } else if(shown){
    const has=v==="WIN"||v==="LUCK";
    k.push(p({WIN:"There is a win.",LUCK:"No guaranteed win found.",NO:"Correct, there's no win here.",UNSURE:"We couldn't find one either."}[v],"big"));
    if(v==="NO") k.push(p("The solver checked every line, even with perfect draws."));
    if(v==="UNSURE") k.push(p("It isn't proven impossible. If you find a win, it gets saved."));
    if(v==="LUCK"&&!hints) k.push(p("There is a gamble that can get there, though."));
    if(has){
      if(hints>0) k.push(p("It wins "+winText(board.reason)+"."));
      if(hints>1){const c=[...new Set(board.line.filter(m=>m.kind==="cast").map(m=>short(m.n)))];k.push(p("First spells: "+c.slice(0,3).join(", ")+"."));}
      if(v==="LUCK"&&hints>1) k.push(p("It needs luck here: "+board.random.map(x=>x.replace(" -> possible win after random refill (conditional)"," into a good refill").replace(/ -> /g," hitting ")).join("; ")+"."));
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
function startWalk(){const states=[E.initial(pos,board.verdict==="LUCK")];for(const m of board.line)states.push(E.applyMove(states.at(-1),m));walk={i:0,states};render();}

// ---------- boards
function load(b){
  board=b;pos={...b};for(const z of["hand","graveyard","library","exile"])pos[z]=b[z].map(i=>BOARD_NAMES[i]);
  shown=null;hints=0;reset();history.replaceState(null,"","#"+b.id);
  const st=store.get("stats",{won:0,no:0,seen:[]});if(!st.seen.includes(b.id)){st.seen.push(b.id);store.set("stats",st);}
  render();
}
function reset(){s=P.start(pos,(Math.random()*2**31)|0);past=[];log=[];over=false;walk=null;}
function fresh(){
  const ok=BOARDS.filter(b=>(!$("deck").value||b.deck===$("deck").value)&&(!$("kind").value||b.kind===$("kind").value)&&(!$("level").value||b.level===+$("level").value));
  if(!ok.length){toast("No boards fit that choice.");return;}
  const seen=store.get("stats",{seen:[]}).seen,left=ok.filter(b=>!seen.includes(b.id)),from=left.length?left:ok.filter(b=>b!==board);
  load(from[Math.floor(Math.random()*from.length)]);scrollTo(0,0);
}
$("new").onclick=fresh;
const picks=["deck","kind","level"],saved=store.get("picks",{});
for(const k of picks){$(k).value=saved[k]||"";$(k).onchange=()=>{store.set("picks",Object.fromEntries(picks.map(x=>[x,$(x).value])));fresh();};}
$("filters").onclick=()=>$("filters").setAttribute("aria-expanded",$("picks").classList.toggle("open"));
$("undo").onclick=()=>{const x=past.pop();if(!x)return;s=x.s;log=x.log;over=false;render();};
$("restart").onclick=()=>{reset();render();};
$("giveup").onclick=()=>{shown=true;render();};
const byHash=()=>BOARDS.find(b=>b.id===decodeURIComponent(location.hash.slice(1)));
onhashchange=()=>{const b=byHash();if(b&&b!==board)load(b);};
byHash()?load(byHash()):fresh();
