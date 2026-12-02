/* ============================== THE RUSTY ANCHOR: EXTRAS (2 Dec) ==============================
   1. Bill's round: hit your DM target and your next drink is on the house.
   2. A new client means a party: bunting, a banner, the regulars, a fiddler and a free celebration drink for both
      captains, until midnight the next day. The toast is just for fun.
   3. Old Tom's ghost: after 9pm, about one night in three (and every stormy night), he waits by the fire with one game.
      Win and he gives you a piece of the Haunted Set. Every third win is a piece you don't have; duplicates pay 150.
   4. Higher or Lower with Gary: grow the pot a card at a time, cash out before it goes wrong. A chain version vs the other captain.
   5. Message in a bottle: a note and a few doubloons for the other captain, washing up on their Harbour the next day.
      It pays out and disappears once read. */

// spends with no cost don't change the cache key, so start fresh whenever the screen redraws
{const _rdX=render;render=function(){try{if(tvSpends._c)tvSpends._c={};}catch(e){}return _rdX.apply(this,arguments);};}
const tvSaid=(line)=>{try{if(typeof VOX!=='undefined')VOX.say(...line);}catch(e){}};

/* ============================== 1. Bill's round ============================== */
function tvTargetHit(p){const D=G&&G.days[G.today];return !!(D&&D.target&&D.team>=D.target&&D.p&&D.p[p]&&D.p[p].d>0);}
const tvDayHas=(p,fn)=>tvSpends(p).some(fn);
function billRoundDue(){return !!(G&&S.me&&tvTargetHit(S.me)&&!tvDayHas(S.me,x=>x.date===G.today&&x.onhouse==='target'));}
{const _dr=ACT.tvDrink;ACT.tvDrink=async d=>{const dr=DRINK_BY[d.id];if(!dr||!billRoundDue()||dr.xmas&&!xmasNowSafe())return _dr(d);
  try{await writeDay(S.me,G.today,{spend:{[uid()]:{item:'tv_'+dr.id,cost:0,onhouse:'target',ts:Date.now()}}});tvSpends._c={};SND.coin();
    tvSetLine(tvPick([`One ${dr.name}, on the house. You hit your target. Don't get used to it.`,`On me, captain. Target sunk, drink poured. That's the law. My law.`,`Free ${dr.name}. If anyone asks, you paid. I have a reputation.`]),'');TVS.next=Date.now()+20000;TVS.cheerT=Date.now();render();}catch(e){writeFail(e);}};}

/* ============================== 2. The new-client party ============================== */
DRINKS.push({id:'dk_party',name:'The Signing Sour',kind:'party',price:0,glass:'coupe',col:'#F2C462',desc:'Poured for a new client. Gold, fizzy, gone in a minute.'});DRINK_BY.dk_party=DRINKS[DRINKS.length-1];
// a client logged with the Client button on the game bar throws the party too (named from the pipeline if the handle matches)
function partyName(h){h=String(h||'').replace(/^@/,'').trim();const r=(typeof PIPE!=='undefined'&&PIPE.rows||[]).find(x=>x.insta&&String(x.insta).replace(/^@/,'').toLowerCase()===h.toLowerCase());return (r&&r.business)||h||'a new client';}
function partyNow(){const now=Date.now();let best=null;const ps=(C().parties)||{};for(const id in ps){const x=ps[id];if(x&&x.until>now&&x.at<=now+60000&&(!best||x.at>best.at))best={id,...x};}
  try{(G&&G.evs||[]).forEach(e=>{if(e.k!=='c'||!e.date)return;const until=londonTs(addDays(e.date,1),1439)+60000;if(until<=now)return;const nm=partyName(e.pr).slice(0,40);if(Object.values(ps).some(x=>x&&x.until>now&&String(x.name).toLowerCase()===nm.toLowerCase()))return;const at=e.t||now;if(!best||at>best.at)best={id:'ev_'+e.id,name:nm,by:e.pid,at,until};});}catch(e){}return best;}
const partyDrinkName=pt=>`${String(pt.name||'New Client').replace(/^the\s+/i,'')} Sour`;
function partyDrinkTaken(pt,p){return tvDayHas(p||S.me,x=>x.onhouse==='party_'+pt.id);}
async function tvThrowParty(r){if(!r||!G)return;const until=londonTs(addDays(G.today,1),1439)+60000;
  try{await writeConfig({parties:{[r.id]:{name:String(r.business||'a new client').slice(0,40),by:S.me,at:Date.now(),until}}});}catch(e){}}
// moving a prospect to Client throws the party (whoever does it writes it once; both captains see it)
if(typeof pipePatch==='function'){const _pp=pipePatch;pipePatch=async function(id,patch){const r=(typeof PIPE!=='undefined'&&PIPE.rows||[]).find(x=>x.id===id);const was=r&&r.stage;const out=await _pp.apply(this,arguments);
  try{if(patch&&patch.stage==='client'&&was&&was!=='client')tvThrowParty(r);}catch(e){}return out;};}
ACT.partyDrink=async()=>{const pt=partyNow();if(!pt||partyDrinkTaken(pt))return;try{await writeDay(S.me,G.today,{spend:{[uid()]:{item:'tv_dk_party',cost:0,onhouse:'party_'+pt.id,ts:Date.now()}}});tvSpends._c={};SND.coin();
  tvSetLine(`One ${partyDrinkName(pt)}, on the house. To ${pt.name}! May they pay on time and never ask for "one more small change".`,'');TVS.next=Date.now()+25000;TVS.cheerT=Date.now();render();}catch(e){writeFail(e);}};
ACT.partyToast=()=>{try{ACT.tvCheers();}catch(e){}const pt=partyNow();tvSetLine(pt?`To ${pt.name}! *glasses clink* Somebody stop the fiddler.`:'Cheers!','');};
let TV_PARTY_JIG=null;
function partyCardHtml(pt){const taken=partyDrinkTaken(pt);const who=pt.by===S.me?'you':pnameRaw(pt.by);
  return `<div class="card tvParty"><div class="tvPartyHead"><small>Party at the Rusty Anchor</small><h3>To ${esc(pt.name)}!</h3><p>A new client, signed by ${esc(who)}. Bill has hung the bunting, the regulars are in and the fiddler won't stop. On until midnight tomorrow.</p></div>
   <div class="row">${taken?`<span class="okTag">You're holding a ${esc(partyDrinkName(pt))}</span>`:`<button class="btn primary" data-act="partyDrink">Have a ${esc(partyDrinkName(pt))}, on Bill</button>`}<button class="btn" data-act="partyToast">Raise a glass</button></div></div>`;}
function tvDrawParty(c,t,pt){const cols=['#E0453B','#F2C462','#3E8DDB','#5DBE9C','#E85D9E','#FFFFFF'];
  // bunting, two swags across the ceiling
  [[0,160],[160,320]].forEach(([a,b],k)=>{const sag=9,n=12;c.strokeStyle='#E9D9C0';c.lineWidth=.4;c.beginPath();for(let i=0;i<=24;i++){const u=i/24;const x=a+(b-a)*u,y=11+Math.sin(u*Math.PI)*sag;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
    for(let i=1;i<n;i++){const u=i/n,x=a+(b-a)*u,y=11+Math.sin(u*Math.PI)*sag;const sw=Math.sin(t/500+i+k)*.8;poly(c,[[x-3,y],[x+3,y],[x+sw,y+6]],cols[(i+k*3)%cols.length]);}});
  // the banner over the window and the dartboard
  const name=('TO '+String(pt.name||'').toUpperCase()+'!');c.save();c.font='700 6px Fredoka, Nunito, sans-serif';let fs=6;while(c.measureText(name).width>98&&fs>3.4){fs-=.2;c.font=`700 ${fs}px Fredoka, Nunito, sans-serif`;}
  const w=Math.min(110,c.measureText(name).width+14),bx=145-w/2,by=20+Math.sin(t/700)*.6;line(c,bx+3,11,bx+3,by,'#C9B48A',.4);line(c,bx+w-3,11,bx+w-3,by,'#C9B48A',.4);
  rr(c,bx,by,w,11,1.6,'#FFF4DC');R(c,bx,by,w,1.4,'#C8102E');R(c,bx,by+9.6,w,1.4,'#C8102E');c.fillStyle='#3A2416';c.textAlign='center';c.textBaseline='middle';c.fillText(name,bx+w/2,by+5.8);c.restore();tvHit(bx,by,w,11,'party','Party');
  // the fiddler by the jukebox
  const fx=160,fy=150,bob=Math.abs(Math.sin(t/260))*1.6;R(c,fx-2.4,fy-12,1.8,12,'#3A2A20');R(c,fx+.6,fy-12,1.8,12-bob*.4,'#3A2A20');rr(c,fx-3.6,fy-26-bob,7.2,15,2,'#2F7A52');disc(c,fx,fy-30-bob,3.4,'#E8B98E');
  poly(c,[[fx-4.2,fy-32-bob],[fx,fy-37-bob],[fx+4.2,fy-32-bob]],'#3A2416');R(c,fx-4.6,fy-32.6-bob,9.2,1.2,'#3A2416');
  c.save();c.translate(fx+3,fy-24-bob);c.rotate(-.5);ell(c,0,0,4.2,2,'#9A4E22');ell(c,-1.6,0,1.6,1.4,'#7A3A18');R(c,2,-.4,5,.8,'#2A1A10');c.restore();
  const bw=Math.sin(t/120)*4;line(c,fx-3+bw,fy-30-bob,fx+9+bw,fy-20-bob,'#E9D9C0',.5);
  for(let i=0;i<3;i++){const q=((t/1400)+i/3)%1;c.globalAlpha=1-q;txt(c,i%2?'♪':'♫',fx+6+q*10+Math.sin(q*6+i)*2,fy-34-q*18,'#FFE7A0',4.4,'center');}c.globalAlpha=1;
  // the regulars dancing in front of the fire
  const dancer=(x,col,hat,k)=>{const j=Math.max(0,Math.sin(t/240+k*1.7))*2.4;R(c,x-2,150-10-j,1.6,10,'#2E2420');R(c,x+.4,150-10-j,1.6,10,'#2E2420');rr(c,x-3,150-23-j,6,13,2,col);disc(c,x,150-26.6-j,3,'#E8B98E');
    const arm=Math.sin(t/200+k)*.7;line(c,x-3,150-21-j,x-6,150-27-j+arm*3,col,1.2);line(c,x+3,150-21-j,x+6,150-27-j-arm*3,col,1.2);if(hat)hat(x,150-29.6-j);};
  dancer(70,'#4A6A9A',(x,y)=>{R(c,x-3.6,y,7.2,1.2,'#5A4630');R(c,x-2.2,y-2.4,4.4,2.6,'#5A4630');},0);// Old Pete
  dancer(84,'#B0413E',(x,y)=>{disc(c,x+1.2,y+3,.8,'#1E1A16');R(c,x-3,y+1,6,1,'#C8102E');},1);// One-Eyed Sal
  dancer(132,'#E9D9C0',(x,y)=>{rr(c,x-3,y-2.6,6,3,1.4,'#FFFFFF');},2);// Mrs Crumb, still in her apron
  // confetti
  for(let i=0;i<46;i++){const r=h32('pc'+i)>>>0;const p=((t/(5200+(r%3000)))+(r%1000)/1000)%1;const x=((r>>>8)%320)+Math.sin(t/600+i)*4,y=-4+p*186;c.save();c.translate(x,y);c.rotate(t/300+i);R(c,-1,-.5,2,1,cols[i%cols.length]);c.restore();}}

/* ============================== 3. Old Tom's ghost and the Haunted Set ============================== */
const HAUNT=[
 {id:'hx_hat',name:'Spectral Tricorn',cat:'hat',st:'tricorn',col:'#BFE3EE'},
 {id:'hx_coat',name:'Moth-Eaten Greatcoat',cat:'coat',st:'cloak',col:'#7F97A6',col2:'#DCEFF5'},
 {id:'hx_face',name:'Ghostly Pallor',cat:'face',st:'warpaint',col:'#BFEFF7'},
 {id:'hx_acc',name:"Will-o'-the-Wisp Amulet",cat:'acc',st:'amulet',col:'#7FE0F0'},
 {id:'hx_sail',name:'Phantom Sails',cat:'sail',col:'#D6E6EC',col2:'#9FB8C4',pat:'tattered'},
 {id:'hx_hull',name:'Drowned Oak Hull',cat:'hull',col:'#4E5E5C',col2:'#33413F',pat:'planks'},
 {id:'hx_trail',name:'Ghost Mist Wake',cat:'trail',st:'hxmist'},
 {id:'hx_flag',name:"Old Tom's Flag",cat:'flag',col:'#2A3340',sym:'skull',sc:'#BFE3EE'}];
HAUNT.forEach(i=>{i.tavern=true;i.haunted=true;i.lvl=1;i.price=0;i.desc='From Old Tom, the ghost by the fire. Not for sale.';if(!ALL_ITEMS[i.id]){ITEMS.push(i);ALL_ITEMS[i.id]=i;}});
if(typeof LVX!=='undefined')LVX.ttl_ghost={id:'ttl_ghost',kind:'title',name:'Ghost of the Rusty Anchor',shop:true};
const derTom=derive;derive=function(){const g=derTom.apply(this,arguments);try{g.P.forEach(p=>{const pl=g.players[p];if(!pl)return;pl.claimed.forEach(k=>{if(k.startsWith('tom_w_')){const id=k.split('_').slice(3).join('_');if(ALL_ITEMS[id])pl.owned[id]=1;}});
  if(HAUNT.every(i=>pl.owned[i.id]))pl.owned.ttl_ghost=1;});}catch(e){}return g;};
// the mist wake
{const _dw=drawWake;drawWake=function(c,x,y,st,t,s=1){if(st!=='hxmist')return _dw.apply(this,arguments);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<8;i++){const p=((t/2600)+i/8)%1;const wx=x-p*34*s,wy=y+Math.sin(t/700+i)*1.2*s;const r=(2+p*6)*s;const g=c.createRadialGradient(wx,wy,0,wx,wy,r);g.addColorStop(0,`rgba(200,235,250,${.32*(1-p)})`);g.addColorStop(1,'rgba(200,235,250,0)');c.fillStyle=g;c.fillRect(wx-r,wy-r,r*2,r*2);}c.restore();};}
// the full captain set glows, the full ship set trails mist round the hull
{const _dk=drawKeeper;drawKeeper=function(c,x,y,pid,pl,t,opts={}){const r=_dk.apply(this,arguments);try{if(pl&&pl.hat==='hx_hat'&&pl.coat==='hx_coat'&&pl.face==='hx_face'&&pl.acc==='hx_acc'){c.save();c.globalCompositeOperation='lighter';glowAt(c,x+4,y+6,9,'150,220,255',.28+.08*Math.sin(t/300));
  for(let i=0;i<2;i++){const a=t/900+i*Math.PI;disc(c,x+4+Math.cos(a)*6,y+5+Math.sin(a)*3,.5,'rgba(200,240,255,.8)');}c.restore();}}catch(e){}return r;};}
{const _ds=drawShip;drawShip=function(c,x,y,s,pl,t,opts={}){const r=_ds.apply(this,arguments);try{if(pl&&pl.hull==='hx_hull'&&pl.sail==='hx_sail'&&pl.flag==='hx_flag'&&pl.trail==='hx_trail'){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const q=((t/3000)+i/5)%1;const g=c.createRadialGradient(x-16*s+q*32*s,y+4*s,0,x-16*s+q*32*s,y+4*s,9*s);g.addColorStop(0,`rgba(190,230,245,${.16*Math.sin(q*Math.PI)})`);g.addColorStop(1,'rgba(190,230,245,0)');c.fillStyle=g;c.fillRect(x-30*s,y-6*s,60*s,20*s);}c.restore();}}catch(e){}return r;};}

function tomHere(){if(!G)return false;try{const m=L().min;if(m<21*60)return false;}catch(e){return false;}return THEME.weather==='storm'||h32(G.today+'oldtom')%3===0;}
const tomTried=()=>G.players[S.me].claimed.has('tom_try_'+G.today);
const TOM_GAMES={'21':{n:'21',d:"He can't bust. Go over and he just fades a little and carries on. Beat his total."},darts:{n:'Darts',d:'Three darts each. His are invisible: you only see where they land.'},dice:{n:"Liar's Dice",d:'He can see through the cups. He lies anyway. Catch him.'}};
const tomGame=()=>['21','darts','dice'][h32(G.today+'tomgame')%3];
function tomWins(){const me=G.players[S.me];return [...me.claimed].filter(k=>k.startsWith('tom_w_')||k.startsWith('tom_d_')).length;}
function tomSetHtml(){const me=G.players[S.me];return `<div class="tomSet">${HAUNT.map(i=>`<span class="${me.owned[i.id]?'own':''}" title="${esc(i.name)}">${me.owned[i.id]?'✓ ':''}${esc(i.name)}</span>`).join('')}</div>`;}
ACT.tomOpen=()=>{if(!tomHere())return;const g=TOM_GAMES[tomGame()];const me=G.players[S.me];const n=HAUNT.filter(i=>me.owned[i.id]).length;
  tvSaid(['oldtom',"Evening. Fancy a game, for old times' sake?"]);
  openModal(`<div class="tvGame tomGame"><h2>Old Tom</h2><p class="tomSay">${tomTried()?`"Again? You've had your game tonight, matey. Come back when the fire's low on another night."`:`"Evening. I've a sea chest full of things I don't need, being dead. Beat me at ${g.n} and something in it is yours."`}</p>
   <p class="tiny muted">Tonight: <b>${g.n}</b>. ${g.d} One game a night. No doubloons on the table.</p>
   <p class="tiny"><b>The Haunted Set</b> · ${n} of ${HAUNT.length}${n===HAUNT.length?' · complete: "Ghost of the Rusty Anchor" is in your titles':''}</p>${tomSetHtml()}
   <div class="row">${tomTried()?'':`<button class="btn primary" data-act="tomPlay">Play ${g.n}</button>`}<button class="btn ghost" data-act="closeModal">${tomTried()?'Goodnight, Tom':'Not tonight'}</button></div></div>`);};
ACT.tomPlay=async()=>{if(!tomHere()||tomTried())return;try{await writeDay(S.me,G.today,{bonus:{['tom_try_'+G.today]:{xp:0,g:0,ts:Date.now()}}});}catch(e){return writeFail(e);}
  const k=tomGame();if(k==='21')tom21Start();else if(k==='darts')tomDartsStart();else tomDiceStart();};
async function tomAward(){const me=G.players[S.me];const missing=HAUNT.filter(i=>!me.owned[i.id]);const pity=(tomWins()+1)%3===0;
  const pool=pity&&missing.length?missing:HAUNT;const pick=pool[Math.floor(Math.random()*pool.length)];
  try{if(me.owned[pick.id]){await writeDay(S.me,G.today,{bonus:{['tom_d_'+G.today]:{xp:0,g:150,ts:Date.now()}}});return `He rummages in the chest and finds another ${pick.name}. You've got one. He gives you 150 ${CN} instead, from a purse that's been empty since 1803.`;}
    await writeDay(S.me,G.today,{bonus:{[`tom_w_${G.today}_${pick.id}`]:{xp:0,g:0,ts:Date.now(),item:pick.id}}});SFX.ach();banner('NEW '+pick.name.toUpperCase(),'From Old Tom');
    const done=missing.length===1;return `He hands you the <b>${esc(pick.name)}</b>. It's cold to the touch.${done?' That\'s the whole set. Tom smiles, says his tab is finally paid, and fades into the fire. (He\'ll be back. He always forgets.)':''}`;}catch(e){writeFail(e);return '';}}
const tomWinLine=()=>tvPick(['"Well played. I always did lose to the living."','"Bah. The fire was in my eyes. I haven\'t got eyes, but still."','"You\'re as lucky as I was, before the barrel incident."']);
const tomLoseLine=()=>tvPick(['"Ha! Two hundred years of practice, matey."','"Don\'t be glum. I\'ve been losing since 1803. You get used to it."','"I\'ll borrow your drink, if it\'s all the same. I can\'t drink it. I just like holding things."']);

// ---- Tom's 21: he never busts; a card that would bust him fades away
const TB={};
function tom21Start(){Object.assign(TB,{deck:newDeck(),p:[],d:[],faded:[],done:false,msg:'Hit or stand. Remember: he can\'t bust.'});TB.p.push(TB.deck.pop(),TB.deck.pop());TB.d.push(TB.deck.pop(),TB.deck.pop());tom21Show();}
function tom21Show(){openModal(`<div class="tvGame tomGame"><h2>21 with Old Tom</h2><p class="tiny muted">He can't bust · five cards without busting wins</p>
  <div class="hand"><small>Old Tom${TB.done?` · ${bjVal(TB.d)}`:''}</small><div>${TB.d.map((c,i)=>cardHtml(c,!TB.done&&i===1)).join('')}${TB.faded.map(c=>cardHtml(c).replace('class="pc','class="pc faded')).join('')}</div></div>
  <div class="hand"><small>You · ${bjVal(TB.p)}</small><div>${TB.p.map(c=>cardHtml(c)).join('')}</div></div><p class="gameMsg">${TB.msg}</p>
  <div class="row">${TB.done?'<button class="btn" data-act="closeModal">Goodnight, Tom</button>':'<button class="btn primary" data-act="tomHit">Hit</button><button class="btn" data-act="tomStand">Stand</button>'}</div></div>`);}
ACT.tomHit=async()=>{if(TB.done||TB.p.length>=5)return;TB.p.push(TB.deck.pop());const v=bjVal(TB.p);
  if(v>21){TB.done=true;TB.msg=`Bust. ${tomLoseLine()}`;SND.err();tom21Show();return;}
  if(TB.p.length===5){TB.done=true;TB.msg=`Five-card trick! ${tomWinLine()} `+await tomAward();tom21Show();return;}tom21Show();};
ACT.tomStand=async()=>{if(TB.done)return;while(bjVal(TB.d)<17){const c=TB.deck.pop();if(bjVal([...TB.d,c])>21){TB.faded.push(c);break;}TB.d.push(c);}TB.done=true;const pv=bjVal(TB.p),tv=bjVal(TB.d);
  const fade=TB.faded.length?'A card drifts out of his hand and fades into the smoke. ':'';
  if(pv>tv){TB.msg=`${fade}You ${pv}, Tom ${tv}. ${tomWinLine()} `+await tomAward();}else if(pv===tv){TB.msg=`${fade}${pv} each. Tom shrugs: "No winner tonight. Try me another night."`;}else{TB.msg=`${fade}Tom ${tv}, you ${pv}. ${tomLoseLine()}`;SND.err();}tom21Show();};

// ---- Tom's darts: three each, his darts are invisible until they land
function tomDartsStart(){Object.assign(DT,{mode:'tom',darts:[],fly:null,busy:false,done:false,turn:'me',mine:[],bills:[],msg:'Three darts each. Watch the board when he throws: his darts are invisible.'});tomDartsShow();dtStartLoop();}
function tomDartsShow(){const row=(n,l,who)=>`<div class="li"><span class="grow"><b>${n}</b><br><small>${l.map(d=>esc(d.l)).join(' · ')||'No darts yet'}</small></span><b class="dtTot ${who}">${dtSum(l)}</b></div>`;
  openModal(`<div class="tvGame darts tomGame"><h2>Darts with Old Tom</h2><p class="tiny muted">Three darts each · his are invisible</p>${dtCanvas()}
   <div class="list dtScores">${row('You',DT.mine,'me')}${row('Old Tom',DT.bills,'them')}</div><p class="gameMsg">${DT.msg}</p>
   <div class="row">${DT.done?'<button class="btn" data-act="closeModal">Goodnight, Tom</button>':DT.turn==='me'?`<button class="btn primary" data-act="dtThrow">Throw (${3-DT.mine.length} left)</button>`:'<p class="tiny muted">Something whistles past your ear...</p>'}</div></div>`);dtStartLoop();}
async function tomDartsTurn(){DT.turn='tom';DT.msg='Old Tom raises an arm you can see through.';tomDartsShow();
  for(let i=0;i<3;i++){await new Promise(r=>setTimeout(r,900));const x=DB.cx+gauss()*13,y=DB.cy-8+gauss()*13;DT.darts.push({x,y,who:'ghost'});SND.pop();const s=dartAt(x,y);DT.bills.push(s);DT.msg=`Thunk. Tom: ${s.l}${s.v?` (${s.v})`:''}.`;tomDartsShow();}
  await new Promise(r=>setTimeout(r,500));const me=dtSum(DT.mine),tm=dtSum(DT.bills);DT.done=true;
  if(me>tm)DT.msg=`You win ${me} to ${tm}. ${tomWinLine()} `+await tomAward();else if(me===tm)DT.msg=`${me} each. Tom shrugs: "No winner tonight. Try me another night."`;else{DT.msg=`Tom wins ${tm} to ${me}. ${tomLoseLine()}`;SND.err();}tomDartsShow();}

// ---- Tom's Liar's Dice: he knows every die on the table, and lies on purpose
const TD={};
function tomDiceStart(){Object.assign(TD,{me:roll5(),tom:roll5(),bid:null,by:null,q:2,f:3,done:false,msg:'Your bid first. He already knows what\'s under your cup.'});tomDiceShow();}
const tdTrue=b=>[...TD.me,...TD.tom].filter(d=>d===b.f).length>=b.q;
const tdValid=(q,f)=>!TD.bid||q>TD.bid.q||(q===TD.bid.q&&f>TD.bid.f);
function tomDiceShow(){openModal(`<div class="tvGame tomGame"><h2>Liar's Dice with Old Tom</h2><p class="tiny muted">10 dice, no wilds · he can see through the cups</p>
  <div class="hand"><small>Old Tom's cup</small><div class="dice">${TD.done?TD.tom.map(d=>dieHtml(d)).join(''):'<span class="cup ghostCup"></span>'}</div></div>
  <div class="hand"><small>Your dice</small><div class="dice">${TD.me.map(d=>dieHtml(d,'mine')).join('')}</div></div>
  ${TD.bid?`<p class="ldBid">Current bid: <b>${TD.bid.q} × ${pips[TD.bid.f]}</b> (${TD.by==='tom'?'Tom':'you'})</p>`:''}<p class="gameMsg">${TD.msg}</p>
  ${TD.done?'<div class="row"><button class="btn" data-act="closeModal">Goodnight, Tom</button></div>':`<div class="row ldPick"><span class="tiny">Bid</span><button class="chip" data-act="tdQ" data-v="-1">−</button><b>${TD.q}</b><button class="chip" data-act="tdQ" data-v="1">+</button><span class="tiny">of</span>${[1,2,3,4,5,6].map(f=>`<button class="chip ${TD.f===f?'on':''}" data-act="tdF" data-v="${f}">${pips[f]}</button>`).join('')}</div>
   <div class="row"><button class="btn primary" data-act="tdBid" ${tdValid(TD.q,TD.f)&&TD.q<=10?'':'disabled'}>Bid ${TD.q} × ${pips[TD.f]}</button>${TD.by==='tom'?'<button class="btn" data-act="tdCall">Liar!</button>':''}</div>`}</div>`);}
ACT.tdQ=d=>{TD.q=clamp(TD.q+(+d.v),1,10);tomDiceShow();};ACT.tdF=d=>{TD.f=+d.v;tomDiceShow();};
ACT.tdBid=()=>{if(TD.done||!tdValid(TD.q,TD.f))return;TD.bid={q:TD.q,f:TD.f};TD.by='me';setTimeout(tomDiceTurn,500);TD.msg='Tom stares at your cup. Straight through it.';tomDiceShow();};
async function tomDiceTurn(){const b=TD.bid;
  if(!tdTrue(b)&&Math.random()<.8){TD.msg='"Liar," he whispers. Your candle goes out.';return tdReveal('tom');}
  // his raise: honest a bit over half the time, a deliberate lie otherwise
  const next=[];for(let q=b.q;q<=10;q++)for(let f=1;f<=6;f++)if(q>b.q||(q===b.q&&f>b.f))next.push({q,f});next.sort((x,y)=>x.q-y.q||x.f-y.f);
  const honest=next.filter(tdTrue),lies=next.filter(x=>!tdTrue(x));let nb=null;if(honest.length&&(Math.random()<.55||!lies.length))nb=honest[0];else if(lies.length)nb=lies[Math.floor(Math.random()*Math.min(3,lies.length))];
  if(!nb){TD.msg='"Liar," he whispers.';return tdReveal('tom');}TD.bid=nb;TD.by='tom';if(nb.f<6){TD.q=nb.q;TD.f=nb.f+1;}else{TD.q=Math.min(10,nb.q+1);TD.f=nb.f;}
  TD.msg=`Tom bids <b>${nb.q} × ${pips[nb.f]}</b>. ${tvPick(['He smiles. You can see the fire through his teeth.','His lantern flickers. Is that a tell?','"Trust me," he says. Nobody ever has.'])} Raise, or call him a liar.`;tomDiceShow();}
ACT.tdCall=()=>{if(TD.by!=='tom'||TD.done)return;TD.msg='You call him a liar.';tdReveal('me');};
async function tdReveal(caller){TD.done=true;const b=TD.bid;const total=[...TD.me,...TD.tom].filter(d=>d===b.f).length;const bidTrue=total>=b.q;const win=caller==='me'?!bidTrue:bidTrue;
  TD.msg+=` There ${total===1?'is':'are'} <b>${total} × ${pips[b.f]}</b>. `+(win?`${tomWinLine()} `+await tomAward():tomLoseLine());if(!win)SND.err();tomDiceShow();}

function tvDrawTom(c,t){const x=30,y=150,f=Math.sin(t/900)*2,a=.5+.12*Math.sin(t/170)+.06*Math.sin(t/53);c.save();c.globalCompositeOperation='lighter';glowAt(c,x,y-22+f,26,'140,210,255',.32);c.restore();
  c.save();c.globalAlpha=a;const body='rgba(190,225,245,.85)';c.fillStyle=body;c.beginPath();c.moveTo(x-7,y-34+f);c.quadraticCurveTo(x-9,y-14+f,x-8,y-4+f);
  for(let i=0;i<5;i++){const wx=x-8+i*4+2,wy=y-4+f+Math.sin(t/220+i)*1.6;c.quadraticCurveTo(wx-1,wy+3,wx+2,y-4+f);}c.quadraticCurveTo(x+9,y-14+f,x+7,y-34+f);c.closePath();c.fill();
  disc(c,x,y-38+f,5,'rgba(215,235,250,.9)');poly(c,[[x-6.6,y-41+f],[x,y-48+f],[x+6.6,y-41+f],[x,y-42+f]],'rgba(120,160,190,.9)');
  poly(c,[[x-4,y-36+f],[x,y-26+f+Math.sin(t/400)],[x+4,y-36+f]],'rgba(240,250,255,.95)');disc(c,x-1.8,y-39+f,.8,'#9FF2FF');disc(c,x+1.8,y-39+f,.8,'#9FF2FF');
  rr(c,x+6,y-24+f,3.4,4.2,.8,'rgba(170,200,220,.8)');c.restore();
  if(!tomTried()){const q=(t%2400)/2400;c.globalAlpha=1-q;txt(c,'?',x+9,y-48-q*6,'#BFEFFF',5,'center');c.globalAlpha=1;}tvHit(x-12,y-52,26,54,'tom','Old Tom');}

/* ============================== 4. Higher or Lower with Gary ============================== */
const HL={};const GARY_HL={
 hi:['Higher? From a {c}? Fine. Waste your money.','Up, he says. Up! Like my rent.','Higher. Of course. Optimist.'],
 lo:['Lower? Bold. Stupid, but bold.','Down we go. Like my opinion of you.','Lower. I\'d have said higher. I\'d also have said "give me a chip".'],
 risky:['That\'s the long shot. I respect it. I don\'t like it.','Oh, you\'re brave. Brave is French for "about to lose".','Even the crab wouldn\'t take that one.'],
 streak3:['Three in a row. I\'m getting a funny feeling. Might be hunger.','Stop. Stop now. Think of the chips.'],
 streak5:['FIVE? Are you cheating? Are you the fence? I\'m the fence. Allegedly.','If you cash out I\'ll tell everyone you\'re scared. You are scared.'],
 streak6:['One more for the golden chip. My heart. Do gulls have hearts? Mine\'s going.','I can\'t look. I\'m looking.'],
 cash:['Coward. Rich coward.','Taking it? Fine. Leave a chip for the staff.','Sensible. Boring, but sensible. Like a pigeon.'],
 lose:['HA! I knew it. I didn\'t know it. But HA!','Lost the lot. The deck giveth, Gary taketh.','Oof. That\'s going in the Herald.'],
 tie:['Same card! House rules: I eat it. Delicious.','A tie? That\'s a loss, mate. I make the rules. I made them just now.'],
 gold:['THE GOLDEN CHIP. I need a lie down. On a chip.']};
const hlSay=(k,c)=>{const l=fill(tvPick(GARY_HL[k]),{c:c?rk(c.r):''});HL.gary=l;tvSaid(['gary',l]);return l;};
function hlOdds(){const cur=HL.cur.r,n=HL.deck.length;const hi=HL.deck.filter(c=>c.r>cur).length,lo=HL.deck.filter(c=>c.r<cur).length;const m=p=>p>0?Math.min(25,Math.max(1.01,Math.floor(.95/p*100)/100)):null;return {hi:m(hi/n),lo:m(lo/n),phi:hi/n,plo:lo/n};}
ACT.hlStart=async()=>{const st=await tvStakePay('hilo');if(!st)return;const deck=newDeck();Object.assign(HL,{deck,cur:deck.pop(),run:[],st,pot:st,n:0,done:false,msg:'',gary:'Right. Higher or lower. And no peeking at my feathers.'});tvSaid(['gary',HL.gary]);hlShow();hlLoop();};
function hlShow(){const o=HL.done?null:hlOdds();const fmt=x=>x?`×${x.toFixed(2).replace(/\.00$/,'')}`:'';
  openModal(`<div class="tvGame hilo"><h2>Higher or Lower</h2><p class="tiny muted">Stake ${fmtN(HL.st)} · tie loses · seven right wins the golden chip (+${fmtN(HL.st*10)})</p>
   <canvas id="hlGary" class="hlGary" width="300" height="120" aria-hidden="true"></canvas><p class="garySay">${esc(HL.gary||'')}</p>
   <div class="hlRow">${HL.run.slice(-5).map(c=>cardHtml(c).replace('class="pc','class="pc small')).join('')}<span class="hlCur">${cardHtml(HL.cur)}</span></div>
   <div class="hlPot"><span>${HL.done?'Final':'Pot'}</span><b>${fmtN(HL.pot)}</b><small>${HL.n} right${HL.n?'':' so far'}${HL.n>=1&&!HL.done?` · ${7-HL.n} to the golden chip`:''}</small></div>
   ${HL.msg?`<p class="gameMsg">${HL.msg}</p>`:''}
   <div class="row">${HL.done?`<button class="btn primary" data-act="hlStart">Play again (${fmtN(tvStakeNow())})</button><button class="btn ghost" data-act="closeModal">Leave the table</button>`:
    `<button class="btn primary" data-act="hlGo" data-v="hi" ${o.hi?'':'disabled'}>Higher ${fmt(o.hi)}</button><button class="btn primary" data-act="hlGo" data-v="lo" ${o.lo?'':'disabled'}>Lower ${fmt(o.lo)}</button>${HL.n?`<button class="btn" data-act="hlCash">Cash out ${fmtN(HL.pot)}</button>`:''}`}</div></div>`);}
ACT.hlGo=async d=>{if(HL.done)return;const o=hlOdds();const dir=d.v;const m=dir==='hi'?o.hi:o.lo;if(!m)return;const p=dir==='hi'?o.phi:o.plo;
  if(p<.35)hlSay('risky');else hlSay(dir,HL.cur);const next=HL.deck.pop();HL.run.push(HL.cur);const was=HL.cur;HL.cur=next;
  if(next.r===was.r){HL.done=true;HL.msg=`A ${rk(next.r)} again. You lose the pot.`;hlSay('tie');SND.err();HL.pot=0;hlShow();return;}
  const right=dir==='hi'?next.r>was.r:next.r<was.r;
  if(!right){HL.done=true;HL.msg=`It's a ${rk(next.r)}. The pot goes to Gary.`;HL.pot=0;hlSay('lose');SND.err();hlShow();return;}
  HL.n++;HL.pot=Math.floor(HL.pot*m);SND.pop();
  if(HL.n>=7){HL.done=true;const g=HL.pot+HL.st*10;HL.msg=`Seven in a row! The golden chip: +${fmtN(g-HL.st)} ${CN}.`;HL.pot=g;hlSay('gold');await tvPayout('hilo',g,'gold');hlShow();return;}
  if(HL.n===6)hlSay('streak6');else if(HL.n===5)hlSay('streak5');else if(HL.n===3)hlSay('streak3');HL.msg='';hlShow();};
ACT.hlCash=async()=>{if(HL.done||!HL.n)return;HL.done=true;HL.msg=`Cashed out: +${fmtN(HL.pot-HL.st)} ${CN}.`;hlSay('cash');await tvPayout('hilo',HL.pot,'cash');hlShow();};
function hlLoop(){const cv=document.getElementById('hlGary');if(!cv){HL.raf=0;return;}const c=cv.getContext('2d');c.setTransform(cv.width/100,0,0,cv.width/100,0,0);c.clearRect(0,0,100,40);const t=performance.now();
  const puff=1+Math.min(.6,(HL.n||0)*.09);const sad=HL.done&&HL.pot>0,glee=HL.done&&!HL.pot;c.save();c.translate(50,24+(glee?-Math.abs(Math.sin(t/150))*3:0));c.scale(2.4*puff,2.4*puff);
  try{drawGull(c,-5,-4,t);}catch(e){disc(c,0,0,4,'#FFF');}c.restore();if(HL.n>=3&&!HL.done){for(let i=0;i<3;i++){const q=((t/700)+i/3)%1;disc(c,64+i*4,10-q*8,.8,`rgba(150,200,255,${1-q})`);}}
  HL.raf=requestAnimationFrame(hlLoop);}
{const _hs0=hlShow;hlShow=function(){_hs0.apply(this,arguments);if(!HL.raf)HL.raf=requestAnimationFrame(hlLoop);};}

// the chain version against the other captain: take turns on one run; break the chain and you pay the other
H2H_GAMES.push({id:'hilo',name:'Higher or Lower',desc:'One run of cards, turns about. Guess right and pass it on; break the chain and you lose.'});
{const _hn=h2hNew;h2hNew=function(sv,host,guest){const g=_hn.apply(this,arguments);if(g.game==='hilo'){g.deck=newDeck();g.cur=g.deck.pop();g.run=[];g.turn=host;g.streak=0;g.msg=`${pnameRaw(host)} guesses first.`;}return g;};}
{const _ha=h2hApply;h2hApply=function(g,who,a){if(g.game!=='hilo')return _ha.apply(this,arguments);if(a.k!=='guess'||g.turn!==who||g.done)return;const o=g.P.find(p=>p!==who);const next=g.deck.pop();const was=g.cur;g.run.push(was);g.cur=next;
  const ok=a.dir==='hi'?next.r>was.r:next.r<was.r;const nm=p=>pnameRaw(p);
  if(!ok){g.done=true;g.winner=o;g.msg=`${nm(who)} said ${a.dir==='hi'?'higher':'lower'} and it's a ${rk(next.r)}. ${nm(o)} wins ${fmtN(g.stake*2)} doubloons after a chain of ${g.streak}.`;return;}
  g.streak++;g.turn=o;g.msg=`${nm(who)}: ${a.dir==='hi'?'higher':'lower'}, a ${rk(next.r)}. Chain of ${g.streak}. ${nm(o)}'s turn.`;if(!g.deck.length){g.done=true;g.winner='draw';g.msg='Out of cards. A draw: stakes back.';}};}
{const _hs=h2hShow;h2hShow=function(){const g=H2H.g;if(!g||g.game!=='hilo')return _hs.apply(this,arguments);const me=S.me,o=g.P.find(p=>p!==me);const nm=p=>esc(pnameRaw(p));const mine=!g.done&&g.turn===me;
  const res=g.done?(g.winner===me?'win':g.winner==='draw'?'draw':'lose'):'';const hi=g.deck.filter(c=>c.r>g.cur.r).length,lo=g.deck.filter(c=>c.r<g.cur.r).length,n=g.deck.length||1;
  openModal(`<div class="tvGame hilo h2h ${res}"><h2>Higher or Lower <small class="muted">vs ${nm(o)}</small></h2><p class="tiny muted">${fmtN(g.stake)} ${CN} each · break the chain and you lose</p>
   <div class="hlRow">${g.run.slice(-5).map(c=>cardHtml(c).replace('class="pc','class="pc small')).join('')}<span class="hlCur">${cardHtml(g.cur)}</span></div>
   <div class="hlPot"><span>Chain</span><b>${g.streak}</b><small>${g.done?'':mine?'Your guess':`${nm(o)} is guessing...`}</small></div><p class="gameMsg">${esc(g.msg||'')}</p>
   <div class="row">${g.done?`<button class="btn primary" data-act="h2hInvite" data-g="hilo">Rematch</button><button class="btn ghost" data-act="h2hClose">Leave the table</button>`:mine?`<button class="btn primary" data-act="h2hHiLo" data-v="hi">Higher (${Math.round(hi/n*100)}%)</button><button class="btn primary" data-act="h2hHiLo" data-v="lo">Lower (${Math.round(lo/n*100)}%)</button>`:''}${g.done?'':'<button class="btn ghost sm" data-act="h2hLeave">Abandon (stakes back)</button>'}</div></div>`);};}
ACT.h2hHiLo=d=>{SND.pop();h2hAct({k:'guess',dir:d.v});};
TV_GAME_TILES.push({id:'hilo',name:'Higher or Lower',desc:'Gary deals. Guess the next card, grow the pot, cash out before it goes wrong.',house:'hlStart',houseLbl:'vs Gary',h2h:'hilo'});
{const _gi=drawGameIco;drawGameIco=function(cv,t){_gi.apply(this,arguments);if(cv.dataset.game!=='hilo')return;const c=cv.getContext('2d');c.setTransform(cv.width/100,0,0,cv.width/100,0,0);
  const card=(x,y,r,rank,red,face)=>{c.save();c.translate(x,y);c.rotate(r);rr(c,-8,-11,16,22,2,'#FFFDF6');c.strokeStyle='#CFC3A6';c.lineWidth=.5;c.strokeRect(-8,-11,16,22);if(face){txt(c,rank,0,1,red?'#C8102E':'#2A2730',9,'center');}else{R(c,-6.5,-9.5,13,19,'#8E4C2C');}c.restore();};
  card(36,36,-.18,'7',false,true);const flip=Math.abs(Math.sin(t/900));c.save();c.translate(60,34);c.scale(flip,1);card(0,0,.15,'Q',true,flip>.05&&Math.sin(t/900)>0);c.restore();
  try{c.save();c.translate(70,10+Math.sin(t/300)*1);c.scale(1.6,1.6);drawGull(c,-5,-4,t);c.restore();}catch(e){}};}

/* ============================== 5. Message in a bottle ============================== */
const BOTTLE_PRICE=15;
const bottlesFor=p=>G.P.filter(x=>x!==p).flatMap(x=>tvSpends(x)).filter(x=>x.item==='tv_bottle'&&x.to===p);
function bottlesWaiting(){if(!G||!S.me)return [];const me=G.players[S.me];return bottlesFor(S.me).filter(x=>x.date<G.today&&!me.claimed.has('btl_'+x.id));}
function bottleCardHtml(){const o=other(S.me);const mine=tvSpends(S.me).filter(x=>x.item==='tv_bottle').slice(-3).reverse();const op=G.players[o];const draft=S.btlDraft||{note:'',gift:10};
  return `<div class="card tvBottle"><h3>Message in a bottle</h3><p class="tiny muted">Write ${esc(pnameRaw(o))} a note and tuck some doubloons in. It washes up on their Harbour tomorrow morning and vanishes once it's read. The bottle costs ${BOTTLE_PRICE}.</p>
   <label class="sr" for="btlNote">Your note</label><textarea id="btlNote" maxlength="200" rows="3" placeholder="Ahoy. Great call yesterday. Here's a few doubloons for the tavern.">${esc(draft.note)}</textarea>
   <div class="row btlRow"><span class="tiny">Tuck in</span>${[0,10,50,100].map(v=>`<button class="chip ${draft.gift===v?'on':''}" data-act="btlGift" data-v="${v}">${v?fmtN(v):'Nothing'}</button>`).join('')}</div>
   <div class="row"><button class="btn primary" data-act="btlSend">Throw it in the sea (${fmtN(BOTTLE_PRICE+draft.gift)} ${CN})</button></div>
   ${mine.length?`<div class="btlSent">${mine.map(x=>`<small>${esc(String(x.note||'').slice(0,40))}${String(x.note||'').length>40?'...':''} · ${op&&op.claimed.has('btl_'+x.id)?'read':x.date<G.today?'washed up, not read yet':'drifting'}</small>`).join('')}</div>`:''}</div>`;}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='btlNote'){S.btlDraft={...(S.btlDraft||{gift:10}),note:e.target.value};}});
ACT.btlGift=d=>{const n=document.getElementById('btlNote');S.btlDraft={note:n?n.value:'',gift:+d.v};render();};
ACT.btlSend=async()=>{const n=document.getElementById('btlNote');const note=(n?n.value:'').trim().slice(0,200);const gift=(S.btlDraft&&S.btlDraft.gift!=null)?S.btlDraft.gift:10;const me=G.players[S.me];
  if(!note)return toast('<b>Write something first.</b> An empty bottle is just littering.','joke');if(me.balance<BOTTLE_PRICE+gift)return toast('<b>Not enough doubloons.</b>','joke');
  try{await writeDay(S.me,G.today,{spend:{[uid()]:{item:'tv_bottle',cost:BOTTLE_PRICE+gift,to:other(S.me),note,gift,ts:Date.now()}}});S.btlDraft={note:'',gift:10};SND.coin();toast(`<b>Corked and thrown.</b> It'll wash up on ${esc(pnameRaw(other(S.me)))}'s Harbour tomorrow.`);
    tvSetLine(tvPick(['Into the sea it goes. Gary will try to open it. He can\'t. No thumbs.','Lovely. Very romantic. Is it romantic? Don\'t tell me.']),'');render();}catch(e){writeFail(e);}};
ACT.btlOpen=async d=>{const b=bottlesWaiting().find(x=>x.id===d.id);if(!b)return;try{await writeDay(S.me,G.today,{bonus:{['btl_'+b.id]:{xp:0,g:+b.gift||0,ts:Date.now()}}});}catch(e){return writeFail(e);}if(b.gift)SND.coin();
  openModal(`<div class="btlNote"><small>A message in a bottle from ${esc(pnameRaw(b.p))}</small><p>${esc(b.note)}</p>${b.gift?`<p class="btlGift">+${fmtN(b.gift)} ${CN} tucked inside</p>`:''}<p class="tiny muted">The paper crumbles to salt as you finish reading.</p><button class="btn primary" data-act="closeModal">Lovely</button></div>`);};
{const _hBt=SCREENS.harbour;SCREENS.harbour=function(){const h=_hBt.apply(this,arguments);try{const w=bottlesWaiting();if(!w.length)return h;const b=w[0];
  const card=`<div class="card btlCard"><canvas class="btlIco" width="120" height="80" aria-hidden="true"></canvas><div class="grow"><b>A bottle washed up</b><small>From ${esc(pnameRaw(b.p))}${w.length>1?`, and ${w.length-1} more`:''}. Something's rolled up inside.</small></div><button class="btn primary sm" data-act="btlOpen" data-id="${b.id}">Open it</button></div>`;
  const k='<div class="card today">';return h.includes(k)?h.replace(k,card+k):card+h;}catch(e){return h;}};}
(function btlLoop(){const run=()=>{document.querySelectorAll('canvas.btlIco').forEach(cv=>{const c=cv.getContext('2d');const t=performance.now();c.setTransform(cv.width/60,0,0,cv.width/60,0,0);c.clearRect(0,0,60,40);
  const sea=c.createLinearGradient(0,22,0,40);sea.addColorStop(0,'#7FB8E0');sea.addColorStop(1,'#3E6E9A');c.fillStyle=sea;c.fillRect(0,24,60,16);c.fillStyle='#E9D2A2';c.beginPath();c.moveTo(0,40);c.quadraticCurveTo(30,30,60,40);c.fill();
  const bob=Math.sin(t/500)*1.2,rot=Math.sin(t/700)*.18;c.save();c.translate(30,27+bob);c.rotate(rot-.3);rr(c,-9,-3.4,15,6.8,3,'rgba(120,190,170,.85)');rr(c,5,-1.8,5,3.6,1,'rgba(120,190,170,.85)');R(c,9.4,-1.6,2.2,3.2,'#9A6A3A');rr(c,-6,-2,8,4,1,'#F4E6C8');c.restore();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.5;for(let i=0;i<3;i++){c.beginPath();c.arc(16+i*12+Math.sin(t/600+i)*2,25,3,Math.PI*1.1,Math.PI*1.9);c.stroke();}});hlRAF(run);};hlRAF(run);})();

/* ============================== putting it in the tavern ============================== */
{const _tvS=SCREENS.tavern;SCREENS.tavern=function(){let h=_tvS.apply(this,arguments);try{
  const pt=partyNow();if(pt){const k='<div class="card tvGames">';h=h.includes(k)?h.replace(k,partyCardHtml(pt)+k):h;if(TV_PARTY_JIG!==pt.id){TV_PARTY_JIG=pt.id;setTimeout(()=>{try{if(typeof jukeOnce==='function')jukeOnce('drunken');}catch(e){}},900);}}
  if(billRoundDue()){const k='<div class="card tvMenu">';const i=h.indexOf(k);if(i>=0){const j=h.indexOf('</div>',h.indexOf('<p class="mFoot">',i));let menu=h.slice(i,j);menu=menu.replace(k,'<div class="card tvMenu onHouse">').replace(/(<i><\/i>)<b>([^<]*)<\/b>/g,'$1<b class="was">$2</b><b class="free">Free</b>').replace(/(data-act="tvDrink" data-id="[^"]*") disabled/g,'$1');
    h=h.slice(0,i)+`<div class="card tvRound"><small>Bill's round</small><h3>One on the house</h3><p>You hit your target today, so Bill's buying. Pick anything from tonight's menu.</p></div>`+menu+h.slice(j);}}
  const k2=h.includes('<div class="card tvRound">')?'<div class="card tvRound">':'<div class="card tvMenu';const i2=h.indexOf(k2);if(i2>=0)h=h.slice(0,i2)+bottleCardHtml()+h.slice(i2);
  if(tomHere()&&!tomTried()){const k3='<div class="card tvGames">';h=h.replace(k3,`<div class="card tomCard"><b>Old Tom is by the fire</b><small>A ghost who never paid his tab. One game a night for a piece of the Haunted Set.</small><button class="btn sm" data-act="tomOpen">Sit with him</button></div>`+k3);}
}catch(e){console.warn('tavern extras',e);}return h;};}
{const _dt=drawTavern;drawTavern=function(cv,t){_dt.apply(this,arguments);try{const c=cv.getContext('2d');c.setTransform(TVXF.s,0,0,TVXF.s,TVXF.ox,TVXF.oy);const pt=partyNow();if(pt)tvDrawParty(c,t,pt);if(tomHere())tvDrawTom(c,t);}catch(e){}};}
{const _tt=tvTap;tvTap=function(a){if(a==='tom')return ACT.tomOpen();if(a==='party'){document.querySelector('.tvParty')?.scrollIntoView({behavior:'smooth',block:'center'});return;}return _tt.apply(this,arguments);};}
HELP.push(['Tavern extras','Bill buys your first drink on a day you hit your target. A new client means a party until midnight the next day, with a free celebration drink for both captains. After 9pm, about one night in three (and on stormy nights), Old Tom waits by the fire with one game: win for a piece of the Haunted Set (every third win is a piece you don\'t have, a duplicate pays 150). Higher or Lower with Gary: grow the pot a card at a time and cash out, seven right wins the golden chip. A message in a bottle washes up on the other captain\'s Harbour the next day.']);
