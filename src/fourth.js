/* ============================== THE FOURTH (23 Dec 2026 to 5 Jan 2027) ==============================
   The whole pipeline lands on Monday 4 January, the first day back. The town treats it like the end of the world.
   - A Harbour card counts down to the Fourth, with a panic meter and "Ask around" for the town's opinions.
   - Every day a different character sends word (Hobbs's official notices, Nell's gossip, Gary's insurance scheme...).
   - Christmas Day: dinner at the Rusty Anchor, crackers to pull, paper crowns, and a present from the town.
   - New Year's Eve: a countdown to midnight, then fireworks over the harbour and a resolution to make.
   - The Fourth itself: storm warning, saucepan helmets, the real count of what's due, and survivor's rations.
   - 5 January: the aftermath.
   - A running joke, never explained: the photographer from Forbidden Elegance who enquired, and what the town
     imagines it is she photographs. Kind, never crude.
   Everything switches itself off after 5 January. */
const FTH={day:'2027-01-04',from:'2026-12-23',to:'2027-01-05',xmas:'2026-12-25',nye:'2026-12-31',ny:'2027-01-01'};
const FTH_PV=(location.search.match(/[?&]fourth=(preview|\d{4}-\d\d-\d\d)\b/)||[])[1]||null;const FTH_PREV=!!FTH_PV;const FTH_PDAY=FTH_PV==='preview'?'2027-01-04':FTH_PV;const FTH_PAT=(location.search.match(/[?&]at=(\d{1,2}):(\d\d)\b/)||null);const FTH_PMIN0=FTH_PAT?(+FTH_PAT[1])*60+(+FTH_PAT[2]):null;const FTH_PSTART=Date.now();
const fthMin=()=>{try{return FTH_PREV&&FTH_PMIN0!=null?FTH_PMIN0+Math.floor((Date.now()-FTH_PSTART)/60000):L().min;}catch(e){return 0;}};const fthT=()=>FTH_PREV?FTH_PDAY:(G&&G.today);
function fthSzn(){try{const d=fthT();return !!d&&d>='2027-01-04'&&d<='2027-01-31';}catch(e){return false;}}
const FTH_PBROKE=/[?&]broken=1\b/.test(location.search);
function fthWday(){try{return new Date(fthT()+'T12:00:00Z').getUTCDay();}catch(e){return -1;}}
// Eye of the Storm: Wednesdays 1pm to 2pm the storm stops (and the Golden Tide becomes that hour)
function fthEye(){try{if(!fthSzn()||fthWday()!==3)return false;const m=fthMin();return m>=780&&m<840;}catch(e){return false;}}
// 31 January, once the Thunder Serpent is sunk: the storm breaks
function fthBroken(){try{if(fthT()!=='2027-01-31')return false;if(FTH_PREV&&FTH_PBROKE)return true;const D=G&&G.days[G.today];return !!(D&&D.target>0&&D.team>=D.target);}catch(e){return false;}}
function fthWild(){return fthSzn()&&!fthEye()&&!fthBroken();}
function fthIsDay(){try{return fthT()===FTH.day;}catch(e){return false;}}
const fthOn=()=>!!(G&&fthT()>=FTH.from&&fthT()<=FTH.to);
const fthLeft=()=>Math.max(0,Math.round((new Date(FTH.day+'T12:00:00Z')-new Date(fthT()+'T12:00:00Z'))/864e5));
const FTH_WHO={bill:'Barnacle Bill',gary:'Gary',crumb:'Mrs Crumb',hobbs:'Hobbs',nell:'Nell',lenny:'Lenny',fergus:'Fergus',pike:'Miss Pike',oldtom:'Old Tom',crab:'Crab',pell:'Pell',fence:'The fence'};
// what is really waiting on the 4th, from the pipeline
function fthCount(){const out={n:0,fu:0,q:0,m:0};try{(PIPE.rows||[]).forEach(r=>{const d=pDueDate(r);if(!d||d>FTH.day)return;
  out.n++;if(r.stage==='quote_sent')out.q++;else if(r.stage==='meeting')out.m++;else out.fu++;});}catch(e){}return out;}
function fthFill(s){const c=fthCount(),l=fthLeft();const n=c.n||'about thirty';
  return s.replace(/\{n\}/g,n).replace(/\{fu\}/g,c.fu||'two dozen').replace(/\{q\}/g,c.q||'a couple of').replace(/\{m\}/g,c.m||'a').replace(/\{d\}/g,l).replace(/\{ds\}/g,l===1?'':'s')
    .replace(/\{big\}/g,'four hundred');}
// the town's opinions (Ask around). Forbidden Elegance turns up now and then.
const FTH_SAY=[
 ['hobbs',"By order of the harbourmaster: on 4 January the follow-ups return. Captains to report at nine. Bring a pencil."],
 ['hobbs',"I've sandbagged the harbour. I don't know what against. It felt right."],
 ['hobbs',"I've drawn up a procedure for the Fourth. Step one is panic. Step two is also panic. I'm still on step two."],
 ['nell',"I heard there's {n} things due on the Fourth. I told Fergus it was {big}. He's told the whole pier."],
 ['nell',"Apparently there's {q} quotes waiting. QUOTES. On a MONDAY. I had to sit down."],
 ['gary',"For the record, I predicted the Fourth. In the Herald. In a headline I haven't written yet."],
 ['gary',"Fourth insurance. Two doubloons a day. Covers nothing. Very popular."],
 ['gary',"I'll be supervising the Fourth from the nest. Someone has to. It won't be me, but someone has to."],
 ['bill',"Last time a Fourth like this came round, I lost a leg. Well. A sock. Well. I put it somewhere."],
 ['bill',"I'm stocking the bar for the Fourth. Extra grog. Extra pies. The pies are fish."],
 ['crumb',"I'm baking emergency loaves for the Fourth. Nobody will buy them. But they'll be there. Like me."],
 ['crumb',"I've iced 'GOOD LUCK' on a sponge for the 4th. I ran out of room, so it says 'GOOD LU'."],
 ['lenny',"Lighthouse goes to full beam on the Fourth. Gary has asked if he can still sleep. He can't pay rent, so no."],
 ['fergus',"The Fourth? Should be a whale of a day. Big catch. Mostly follow-ups. Some quotes. One meeting. I've labelled them."],
 ['fergus',"I've laid out the fish in order of follow-up. The cod's overdue."],
 ['pike',"I've written a revision timetable for the Fourth. {fu} follow-ups. I expect neat handwriting."],
 ['pike',"Homework over Christmas: read your follow-ups. There will be a test. It is on the 4th. It is the 4th."],
 ['oldtom',"The last 4th of January took me. 1803. Seventeen follow-ups and a man called Edwin. Never again."],
 ['oldtom',"I'll haunt the Fourth. Lightly. For moral support."],
 ['crab',"{d} day{ds} until the Fourth. Also a long time since Gary borrowed a chip. Both are coming."],
 ['pell',"Pell has Fourth survival kits. A biscuit and a pen. Limited edition. Pell has two."],
 ['fence',"I won't be around on the Fourth. I'll be in Doncaster. Ask anyone in Doncaster."],
 ['nell',"I heard the photographer from Forbidden Elegance wants a website. I asked what she photographs. Everyone went quiet."],
 ['gary',"Forbidden Elegance wanted a portfolio. I offered to model. Wings out. They said they'd be in touch. They won't."],
 ['crumb',"Someone asked if I do a Forbidden Elegance cake. I did a Victoria sponge with a little veil on. Tasteful."],
 ['hobbs',"There is no harbour regulation covering whatever Forbidden Elegance is. I've checked twice. I've stopped checking."],
 ['pike',"I've marked the Forbidden Elegance enquiry. Very unexpected. Full marks for confidence."],
 ['oldtom',"In my day, a wedding photo was a man, a woman and a lot of standing very still. Fully clothed. Mostly."],
 ['pell',"Pell has a frame for Forbidden Elegance. Pell won't say how big. Pell is blushing."],
];
FTH_SAY.push(['bill',"Forbidden Elegance came in asking about a website. I said we've only got the one website, love, and it's for pirates. She winked. I've gone a funny colour."],
 ['bill',"I've hidden the good tablecloths in case Forbidden Elegance wants to do a shoot here. Not because of the shoot. Because of the tablecloths."],
 ['bill',"Survive the Fourth and I'll pour you a Forbidden Elegance. It's grog. In a nicer glass. With a wink."]);
const FTH_DAILY={ // the first time each day you open the game, someone sends word
 '2026-12-23':['hobbs',"OFFICIAL NOTICE. Monday 4 January: everything comes back at once. {n} things are due. The harbour is to remain calm. I am not calm."],
 '2026-12-24':['nell',"Have you HEARD? The Fourth. {n} things due. Quotes! Meetings! Fergus says it's {big}. Merry Christmas, by the way."],
 '2026-12-26':['gary',"Boxing Day. Fourth insurance is now on sale. Two doubloons a day. I'll take cash, chips or a fish finger."],
 '2026-12-27':['pike',"Revision timetable for the Fourth. Day one: read follow-ups. Day two: read them again. Day three: Forbidden Elegance. Do not ask."],
 '2026-12-28':['lenny',"I'm testing the lighthouse at full beam for the Fourth. Gary says it's keeping him up. Good."],
 '2026-12-29':['pell',"Pell's Fourth survival kits. A biscuit, a pen, and a picture of a calm sea. Pell sold one to Pell."],
 '2026-12-30':['oldtom',"Gather round. The 4th of January, 1803. Seventeen follow-ups. A quote for rope. I didn't make it to lunch. Don't be me."],
 '2027-01-02':['crab',"Two days. I've written the Fourth on my calendar. My calendar is a rock. The rock is full."],
 '2027-01-03':['fergus',"Eve of the Fourth! Early night, big breakfast, and a fish for luck. I've got one going spare. It's the cod."],
};
const FTH_HEAD={ // the Herald on each day (the paper is dated the day before)
 '2026-12-23':'THE FOURTH IS COMING, SAYS GULL WHO CANNOT COUNT TO FOUR',
 '2026-12-24':'HARBOURMASTER ISSUES SANDBAG GUIDANCE FOR 4 JANUARY',
 '2026-12-25':'PEACE ON EARTH. UNTIL THE FOURTH.',
 '2026-12-26':'BOXING DAY: TOWN BOXES UP FOLLOW-UPS, HIDES THEM IN SHED',
 '2026-12-27':'FORBIDDEN ELEGANCE ENQUIRY: TOWN STILL NOT SURE WHERE TO LOOK',
 '2026-12-28':'NELL: "IT\'S FORTY QUOTES." NELL HAS HEARD MANY THINGS',
 '2026-12-29':'PELL SELLS OUT OF FOURTH SURVIVAL KITS. PELL HAD TWO',
 '2026-12-30':'OLD TOM: "THE LAST 4TH OF JANUARY TOOK ME IN 1803"',
 '2026-12-31':'LAST NIGHT OF THE YEAR. FIREWORKS, THEN FOUR DAYS OF QUIET DREAD',
 '2027-01-01':'HAPPY NEW YEAR. THREE DAYS TO GO.',
 '2027-01-02':'GULL OFFERS TO "MODEL" FOR WEDDING PHOTOGRAPHER. PHOTOGRAPHER DECLINES',
 '2027-01-03':'EVE OF THE FOURTH: CAPTAINS ADVISED TO SLEEP, STRETCH AND HYDRATE',
 '2027-01-04':'IT IS HERE.',
 '2027-01-05':'WE SURVIVED THE FOURTH',
};
{const _hdF=herald;herald=function(date){const h=_hdF.apply(this,arguments);try{const show=addDays(date,1);if(FTH_HEAD[show])h.head=FTH_HEAD[show];}catch(e){}return h;};}

/* ---------- Christmas ---------- */
const FTH_CRACKERS=[
 "What do sea monsters eat on Christmas Day? Fish and ships.",
 "Why did the follow-up cross the road? It was due on the 4th.",
 "What's Gary's favourite carol? Away in a Nest.",
 "Why don't crabs give presents? They're shellfish. Crab says this is slander.",
 "What did the sea say to the beach at Christmas? Nothing. It just waved.",
 "What's Bill's Christmas cocktail? Grog. With tinsel in.",
 "How does Mrs Crumb's sponge stay calm about the Fourth? It's well-rested. Unlike the bread.",
 "What's under Forbidden Elegance's tree? Nobody knows. Nobody asked. Hobbs has checked the regulations.",
 "Why was the pipeline cold on Christmas? Too many leads left out in the snow.",
 "What do you call a pirate on holiday? Arrr and R.",
];
const FTH_PRIZE=[10,15,20,25,5,30];
const fthCrackers=()=>{try{return +localStorage.getItem('fth_cr_'+S.me+'_'+G.today)||0;}catch(e){return 0;}};
ACT.fthCracker=async()=>{const n=fthCrackers();if(n>=3)return toast('<b>No crackers left.</b> Bill pulled the rest with Admiral the cat. Admiral won.','joke');
  const j=FTH_CRACKERS[(h32(S.me+G.today+n)>>>0)%FTH_CRACKERS.length],g=FTH_PRIZE[(h32(G.today+S.me+'p'+n)>>>0)%FTH_PRIZE.length];
  try{await writeDay(S.me,G.today,{bonus:{['xm26_cr_'+n]:{xp:0,g,ts:Date.now()}}});}catch(e){return writeFail(e);}
  try{localStorage.setItem('fth_cr_'+S.me+'_'+G.today,n+1);}catch(e){}try{SND.pop();setTimeout(()=>SND.coin(),220);}catch(e){}
  openModal(`<div class="fthPop"><div class="fthBang" aria-hidden="true">BANG!</div><p class="fthJoke">${esc(j)}</p><p class="muted">Inside: a paper crown and <b>${g} doubloons</b>.</p><button class="btn primary" data-act="closeModal">Put the crown on</button></div>`);render();};
ACT.fthGift=async(d)=>{const k=d.k;const me=G.players[S.me];if(me.claimed.has(k))return;const amt=+d.g||0;
  try{await writeDay(S.me,G.today,{bonus:{[k]:{xp:0,g:amt,ts:Date.now()}}});}catch(e){return writeFail(e);}try{SND.chest();}catch(e){}
  toast(`<b>+${amt} doubloons.</b> ${esc(d.note||'')}`,'',4200);render();};

/* ---------- New Year ---------- */
const FTH_RES=[['gary',"Pay Crab back. (I won't.)"],['bill',"Clear the tab. (Big Steve won't.)"],['crumb',"Sell one loaf. Just one."],['hobbs',"Fewer notices. Starting after this notice."],
 ['nell',"Keep a secret. (Ask me how that's going.)"],['pike',"Mark everything twice."],['crab',"Get the chip back. Same as last year."],['oldtom',"Stay dead. Going well."],['pell',"Pell resolves to sell more. Pell resolves this every year."]];
const FTH_MYRES=["Follow up on the 4th like a cannon","Reply faster than Nell gossips","Finally pay Bill back (he owes you, actually)","Never mention Forbidden Elegance again","Hit 100 before lunch"];
ACT.fthResolve=async(d)=>{const k='ny27_res';const me=G.players[S.me];if(me.claimed.has(k))return;
  try{await writeDay(S.me,G.today,{bonus:{[k]:{xp:0,g:100,ts:Date.now(),note:FTH_MYRES[+d.i]||''}}});}catch(e){return writeFail(e);}try{SND.level();}catch(e){}
  try{localStorage.setItem('fth_res_'+S.me,FTH_MYRES[+d.i]||'');}catch(e){}closeModal();
  toast(`<b>Resolution made:</b> ${esc(FTH_MYRES[+d.i]||'')}. +100 doubloons. Gary has written it down. He'll lose it.`,'',5000);render();};
ACT.fthResPick=()=>openModal(`<div class="fthPop"><h2>Your resolution for 2027</h2><p class="muted">Pick one. The town will hold you to it. The town forgets things.</p>
  <div class="fthResList">${FTH_MYRES.map((r,i)=>`<button class="btn" data-act="fthResolve" data-i="${i}">${esc(r)}</button>`).join('')}</div></div>`);

/* ---------- the Harbour card ---------- */
function fthCard(){if(!fthOn())return '';const t=fthT(),me=G.players[S.me],m=fthMin(),c=fthCount();const left=fthLeft();
  const say=(who,line)=>`<p class="fthSay"><b>${FTH_WHO[who]||who}:</b> "${esc(fthFill(line))}"</p>`;
  if(t===FTH.xmas){const n=fthCrackers(),gk='xm26_town',got=me.claimed.has(gk);
    return `<div class="card fthCard xmas"><canvas class="fthCv" data-mode="snow" aria-hidden="true"></canvas><div class="fthIn"><small>The Rusty Anchor · Christmas Day</small><h3>Merry Christmas, captain</h3>
     ${say('bill',"The whole town's here. Fish pie for everyone. Gary's had three. Nobody's to mention the Fourth till Boxing Day.")}
     <div class="row"><button class="btn primary" data-act="fthCracker" ${n>=3?'disabled':''}>Pull a cracker${n<3?` (${3-n} left)`:''}</button><button class="btn" data-act="fthCards">Open your Christmas cards</button>${got?'<span class="fthGot">Present opened</span>':`<button class="btn" data-act="fthGift" data-k="${gk}" data-g="250" data-note="From the whole town. Gary signed it twice.">Open the town's present</button>`}</div></div></div>`;}
  if(t===FTH.nye){const after=m>=1440;const gk='ny27_res';
    return `<div class="card fthCard ${after?'nyfire':'nye'}"><canvas class="fthCv" data-mode="${after?'fire':'stars'}" aria-hidden="true"></canvas><div class="fthIn"><small>New Year's Eve at the Rusty Anchor</small>
     ${after?`<h3>Happy New Year!</h3>${say('gary',"2027. Same gull. Bigger nest. Three days till the Fourth. I've told no one. I've told everyone.")}${me.claimed.has(gk)?`<p class="fthGot">Resolution: ${esc((()=>{try{return localStorage.getItem('fth_res_'+S.me)||'made';}catch(e){return 'made';}})())}</p>`:'<button class="btn primary" data-act="fthResPick">Make a resolution</button>'}`
       :`<h3 class="fthBig"><span class="fthCount" data-to="${FTH_PREV?Date.now()+(1440-m)*60000:londonTs(t,1440)}">--:--:--</span></h3><p class="fthSub">until midnight</p>${say('bill',"Big party tonight. Fireworks at midnight. Then four days of everyone looking at the calendar.")}`}<button class="btn" data-act="fthParty">Talk to the party</button></div></div>`;}
  if(t===FTH.ny){const gk='ny27_gift',rk='ny27_res';const r=FTH_RES[(h32(S.me+t)>>>0)%FTH_RES.length];
    return `<div class="card fthCard nyfire"><canvas class="fthCv" data-mode="fire" aria-hidden="true"></canvas><div class="fthIn"><small>1 January 2027 · ${left} days until the Fourth</small><h3>Happy New Year</h3>
     ${say(r[0],'My resolution: '+r[1])}
     <div class="row">${me.claimed.has(gk)?'<span class="fthGot">New Year bun eaten</span>':`<button class="btn" data-act="fthGift" data-k="${gk}" data-g="200" data-note="Mrs Crumb's New Year bun. It had doubloons baked in. Health and safety are concerned.">Mrs Crumb's New Year bun</button>`}
     ${me.claimed.has(rk)?'':'<button class="btn primary" data-act="fthResPick">Make a resolution</button>'}</div></div></div>`;}
  if(t===FTH.day){const gk='fth27_survive';const mine=(G.evs||[]).filter(e=>e.pid===S.me&&L(e.t).date===(FTH_PREV?G.today:t)).length;
    return `<div class="card fthCard storm"><canvas class="fthCv" data-mode="storm" aria-hidden="true"></canvas><div class="fthIn"><small>Monday 4 January 2027</small><h3 class="fthBig">IT IS HERE</h3>
     <div class="fthTally"><span><b>${c.fu}</b> follow-ups</span><span><b>${c.q}</b> quote${c.q===1?'':'s'}</span><span><b>${c.m}</b> meeting${c.m===1?'':'s'}</span></div>
     ${say('bill',((a)=>a[Math.abs((h32(fthT()+S.me)|0)+Math.floor(Date.now()/90000))%a.length])(["Batten down the hatches. And the trousers. Forbidden Elegance has been seen in town.","I've opened early. Not for drinks. For moral support. And drinks. Mostly drinks.","Thirty follow-ups and a quote. I've had rougher Mondays. Not many. One involved a mermaid. Don't ask.","If you hear screaming, it's Hobbs. Or the follow-ups. Or Forbidden Elegance's photo shoot in my cellar. Probably Hobbs."]))}
     <div class="row fthMusic"><button class="btn" data-act="fthSpot">${document.getElementById('fthSpot')?'Hide the jukebox':'Open the jukebox'}</button></div>
     ${me.claimed.has(gk)?'<span class="fthGot">Survivor\'s rations claimed</span>':mine?`<button class="btn primary" data-act="fthGift" data-k="${gk}" data-g="300" data-note="Survivor's rations: a biscuit, a pen, and 300 doubloons. Pell wants the pen back.">Claim survivor's rations</button>`:'<p class="tiny muted">Log your first follow-up or DM to earn survivor\'s rations.</p>'}</div></div>`;}
  if(t===FTH.to)return `<div class="card fthCard calm"><div class="fthIn"><small>5 January · the morning after</small><h3>We survived the Fourth</h3>
     ${say('nell',"I've told everyone you survived. I've told them you were magnificent. I've added a bit.")}${say('hobbs',"Sandbags can come down. Procedure complete. I'll write a report. Nobody will read it.")}</div></div>`;
  // the build-up
  const panic=Math.min(10,Math.max(1,11-Math.ceil(left*0.8)));const q=FTH_SAY[(h32(t+S.me)>>>0)%FTH_SAY.length];
  return `<div class="card fthCard build"><canvas class="fthCv" data-mode="${left<=1&&m>=1080?'storm':left<=3?'snow':'clouds'}" aria-hidden="true"></canvas><div class="fthIn"><small>Monday 4 January · first day back</small>
    <div class="fthHead"><div><b class="fthDays">${left}</b><span>day${left===1?'':'s'} until<br>THE FOURTH</span></div><div class="fthPanic" aria-label="Town panic level ${panic} of 10"><small>Town panic</small><span class="fthMeter"><i style="width:${panic*10}%"></i></span><b>${panic}/10</b></div></div>
    <p class="fthReal">Waiting on the day: <b>${c.n}</b> things (${c.fu} follow-ups, ${c.q} quote${c.q===1?'':'s'}, ${c.m} meeting${c.m===1?'':'s'}).</p>
    ${say(q[0],q[1])}<button class="btn" data-act="fthAsk">Ask around the harbour</button></div></div>`;}
ACT.fthAsk=()=>{const pool=FTH_SAY.slice().sort(()=>Math.random()-.5).slice(0,3);
  openModal(`<div class="fthPop"><h2>What the harbour thinks about the Fourth</h2>${pool.map(([w,l])=>`<p class="fthSay"><b>${FTH_WHO[w]}:</b> "${esc(fthFill(l))}"</p>`).join('')}
   <div class="row"><button class="btn" data-act="fthAsk">Ask someone else</button><button class="btn primary" data-act="closeModal">Back to work</button></div></div>`);
  try{VOX.say(pool[0][0],fthFill(pool[0][1]));}catch(e){}};
{const _hFTH=SCREENS.harbour;SCREENS.harbour=function(){const h=_hFTH.apply(this,arguments);try{const card=fthCard();if(!card)return h;const k='<div class="card today">';return h.includes(k)?h.replace(k,card+k):card+h;}catch(e){return h;}};}

/* ---------- the sky in the card: clouds, storm, snow, stars and fireworks ---------- */
(function fthLoop(){const P=[];let last=0;const run=t=>{const cvs=document.querySelectorAll('canvas.fthCv');
  cvs.forEach(cv=>{const dpr=Math.min(3,devicePixelRatio||1),w=cv.clientWidth||300,h=cv.clientHeight||150,W=Math.round(w*dpr),H=Math.round(h*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);const md=cv.dataset.mode;const s=t/1000;
    if(md==='clouds'||md==='storm'){for(let i=0;i<6;i++){const x=((i*97+s*(md==='storm'?14:6))%(w+160))-80,y=12+(i%3)*18;c.fillStyle=md==='storm'?'rgba(30,34,52,.35)':'rgba(255,255,255,.12)';
        c.beginPath();c.ellipse(x,y,60,16,0,0,7);c.ellipse(x+34,y-6,40,14,0,0,7);c.fill();}
      if(md==='storm'){fthRain(c,w,h,s,fthT()===FTH.day?170:40,.42);if(fthT()===FTH.day)fthBolt(c,w,h,t,1);else{const fl=(Math.sin(s*1.7)+Math.sin(s*3.1))>1.85;if(fl){c.fillStyle='rgba(255,255,240,.25)';c.fillRect(0,0,w,h);}}}}
    if(md==='snow'||md==='stars'){for(let i=0;i<50;i++){const x=(i*71.3)%w,y=md==='snow'?((i*43+s*(18+i%5*6))%(h+10))-5:(i*29.7)%h;
      c.fillStyle=md==='snow'?'rgba(255,255,255,.55)':`rgba(255,250,220,${.3+.5*Math.abs(Math.sin(s*1.3+i))})`;c.beginPath();c.arc(x+(md==='snow'?Math.sin(s+i)*4:0),y,md==='snow'?1.6+(i%3)*.6:1.1,0,7);c.fill();}}
    if(md==='fire'){if(t-last>650){last=t;const x=w*(.15+Math.random()*.7),y=h*(.2+Math.random()*.35),col=['#F2C462','#E8604C','#7FD1C7','#C59BEA','#FFFFFF'][Math.floor(Math.random()*5)];
        for(let k=0;k<34;k++){const a=k/34*Math.PI*2,v=40+Math.random()*50;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0:t,col});}if(P.length>400)P.splice(0,P.length-400);}
      for(const p of P){const age=(t-p.t0)/1000;if(age>1.6)continue;const x=p.x+p.vx*age,y=p.y+p.vy*age+30*age*age;c.globalAlpha=Math.max(0,1-age/1.6);c.fillStyle=p.col;c.beginPath();c.arc(x,y,1.8,0,7);c.fill();}c.globalAlpha=1;}});
  document.querySelectorAll('.fthCount').forEach(el=>{const ms=+el.dataset.to-Date.now();if(ms<=0){el.textContent='00:00:00';if(!el.dataset.done){el.dataset.done=1;setTimeout(()=>render(),1200);}return;}
    const z=n=>String(n).padStart(2,'0');el.textContent=`${z(Math.floor(ms/3.6e6))}:${z(Math.floor(ms/6e4)%60)}:${z(Math.floor(ms/1e3)%60)}`;});
  requestAnimationFrame(run);};requestAnimationFrame(run);})();

/* ---------- the daily word, once per captain per day ---------- */
function fthNotice(){if(!fthOn()||!S.me)return;const t=fthT();const k='fth_seen_'+S.me+'_'+t+(FTH_PREV?'_prev':'');try{if(localStorage.getItem(k))return;}catch(e){return;}
  let who,line,title='Word from the harbour';
  if(t===FTH.xmas){who='bill';line="Merry Christmas! Come to the Anchor. Crackers on the Harbour. Presents from the town. And not one word about the Fourth.";title='Christmas Day';}
  else if(t===FTH.nye){who='bill';line="Last night of the year! Party at the Anchor. Fireworks at midnight. Then we all lie down until the Fourth.";title="New Year's Eve";}
  else if(t===FTH.ny){who='crumb';line="Happy New Year, love! I've baked a bun with doubloons in. Don't tell Hobbs. Three days till the Fourth.";title='Happy New Year';}
  else if(t===FTH.day){who='hobbs';line=`It is the Fourth. ${fthCount().n||'Everything'} things are due. Saucepan helmets are on. This is not a drill. It is a Monday.`;title='IT IS HERE';}
  else if(t===FTH.to){who='nell';line="You did it! The whole pier's talking. I've made it sound very dramatic. You're welcome.";title='The morning after';}
  else if(FTH_DAILY[t]){[who,line]=FTH_DAILY[t];line=fthFill(line);}
  if(!who)return;
  let tries=0;const show=()=>{tries++;const pipeReady=typeof PIPE!=='undefined'&&PIPE.rows&&PIPE.rows.length;
    if((!$('#modal').hidden||(!pipeReady&&tries<6))&&tries<40)return setTimeout(show,2500);try{localStorage.setItem(k,'1');}catch(e){}
    if(FTH_DAILY[t])line=fthFill(FTH_DAILY[t][1]);else if(t===FTH.day)line=`It is the Fourth. ${fthCount().n||'Everything'} things are due. Saucepan helmets are on. This is not a drill. It is a Monday.`;
    openModal(`<div class="fthPop"><small class="fthKick">${esc(title)}</small><h2>${esc(FTH_WHO[who])}</h2><p class="fthSay big">"${esc(line)}"</p><button class="btn primary" data-act="closeModal">${t===FTH.day?'Helmet on':'Noted'}</button></div>`);
    try{VOX.say(who,line);}catch(e){}};setTimeout(show,2200);}
{const _rFTH=render;let done='';render=function(){const r=_rFTH.apply(this,arguments);try{if(G&&S.me&&done!==G.today){done=G.today;fthNotice();}}catch(e){}return r;};}

/* ---------- Bill talks about it too ---------- */
const FTH_BILL_RUDE=["Forbidden Elegance? I had a look at the portfolio. I've had to have a sit down. And a grog. And another sit down.",
 "She asked if the Anchor does 'tasteful'. I said love, I've got a tankard shaped like a mermaid. That's as tasteful as we get.",
 "Forbidden Elegance does weddings. Mostly the bit after the speeches, from what I hear. I've stopped hearing.",
 "If the Fourth goes badly I'm booking Forbidden Elegance. Always wanted my portrait done. In a towel. A small towel.",
 "The wife asked what Forbidden Elegance is. I said it's a type of fish. She's ordered two pounds of it.",
 "Thirty things due on the Fourth? Forbidden Elegance gets more enquiries than that before breakfast. Allegedly. Nell told me. Nell knows things.",
 "I offered Forbidden Elegance a booth in the back for a shoot. She said the lighting was 'too honest'. I've never been so flattered."];
const FTH_BILL=["Big day coming. The Fourth. I've put the good glasses away.","Nell says it's forty quotes. Nell said that about the Kraken. It was a carrier bag.",
 "I've named a cocktail after the Fourth. It's grog. It's just very strong grog.","Someone ordered a Forbidden Elegance. I gave them grog in a nicer glass and didn't ask questions.",
 "The photographer? Forbidden Elegance? I've no idea. I've decided to have no idea. It's lovely.","Whatever happens on the Fourth, the Anchor's open. Unless it floods. Hobbs says it might flood."];
{const _nlF=tvNextLine;tvNextLine=function(){try{if(fthOn()&&fthT()<=FTH.day&&fthT()!==FTH.xmas&&Math.random()<.45)return tvPick(Math.random()<.55?FTH_BILL_RUDE:FTH_BILL);}catch(e){}return _nlF.apply(this,arguments);};}

/* ---------- what the captains wear: paper crowns at Christmas, party hats at New Year, saucepans on the Fourth ---------- */
{const _dkFTH=drawKeeper;drawKeeper=function(c,x,y,pid,pl,t,opts={}){const r=_dkFTH.apply(this,arguments);try{if(!G||opts.chicken)return r;const d=fthT();
  if(d===FTH.xmas||d==='2026-12-26'){const col=pid===G.P[0]?'#E8604C':'#3FA34D';poly(c,[[x+.6,y+1.4],[x+1.4,y-1.6],[x+2.7,y+.2],[x+4,y-2],[x+5.3,y+.2],[x+6.6,y-1.6],[x+7.4,y+1.4]],col);R(c,x+.6,y+.9,6.8,.7,col);}
  else if(d===FTH.nye||d===FTH.ny){const col=pid===G.P[0]?'#C59BEA':'#F2C462';poly(c,[[x+1.6,y+1.4],[x+4,y-6.4],[x+6.4,y+1.4]],col);for(let i=0;i<3;i++)disc(c,x+2.6+i*1.1,y-1.2-i*1.6,.35,'#fff');disc(c,x+4,y-6.6,.8,'#E8604C');}
  else if(d===FTH.day){rr(c,x+.4,y-1.6,7.2,3.2,1.2,'#9AA5B1');R(c,x+.2,y+1,7.6,.8,'#7C8794');R(c,x+7.4,y-.6,2.6,.7,'#5A6470');disc(c,x+2,y-.8,.35,'rgba(255,255,255,.7)');}
  }catch(e){}return r;};}

/* ---------- the storm on the Fourth: lightning across the whole Harbour, rain, thunder ---------- */
const FTHS={strikes:[],next:0};const fthCalm=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
function fthRain(c,w,h,s,n,a){c.strokeStyle=`rgba(205,215,240,${a})`;c.lineWidth=1.1;c.beginPath();for(let i=0;i<n;i++){const x=((i*53.7+s*140)%(w+40))-20,y=((i*37.3+s*520+i*i)%(h+20))-10;c.moveTo(x,y);c.lineTo(x-5,y+14);}c.stroke();}
function fthStrikeTick(t){if(!fthWild())return;if(!FTHS.next)FTHS.next=t+600;if(t<FTHS.next)return;
  const seed=Math.random(),x=.08+Math.random()*.84,big=Math.random()<.55;FTHS.strikes.push({t0:t,seed,x,big});
  const echoes=big?(Math.random()<.6?2:1):(Math.random()<.4?1:0);for(let e=1;e<=echoes;e++)FTHS.strikes.push({t0:t+90*e+Math.random()*80,seed:seed+.13*e,x:x+(Math.random()-.5)*.08,big:false,echo:true});
  if(Math.random()<.25)FTHS.strikes.push({t0:t+250+Math.random()*400,seed:Math.random(),x:.1+Math.random()*.8,big:false});
  while(FTHS.strikes.length>10)FTHS.strikes.shift();
  FTHS.next=t+((big?1300:650)+Math.random()*(big?2200:1400));
  if((FTHA.on||S.sound)&&(big||Math.random()<.4))setTimeout(()=>fthThunder(big),120+Math.random()*700);
  if(big&&!fthCalm()){document.querySelectorAll('.fthCard.storm,#scene,#tvCv').forEach(el=>{el.classList.remove('fthShake');void el.offsetWidth;el.classList.add('fthShake');});}}
function fthBolt(c,w,h,t,scale){for(const k of FTHS.strikes){const age=t-k.t0;if(age<0||age>460)continue;const fade=(1-age/460)*(age<60||age>110?1:.35);
    if(!fthCalm()){if(!k.echo||age<50){c.fillStyle=`rgba(235,240,255,${(k.big?.62:.32)*fade*fade})`;c.fillRect(0,0,w,h);}}
    let r=Math.floor(k.seed*233280)%233280;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280;};
    const path=(x,y,len,ang,steps)=>{const pts=[[x,y]];let px=x,py=y;for(let i=0;i<steps;i++){px+=Math.cos(ang)*len/steps+(rnd()-.5)*len*.32;py+=Math.sin(ang)*len/steps+(rnd()-.3)*len*.04;pts.push([px,py]);}return pts;};
    const stroke=(pts,width)=>{c.lineCap='round';c.lineJoin='miter';[[width*4.5,`rgba(170,190,255,${.22*fade})`],[width*2,`rgba(220,230,255,${.55*fade})`],[width,`rgba(255,255,250,${fade})`]].forEach(([lw,col])=>{
      c.lineWidth=lw;c.strokeStyle=col;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();});};
    const inScene=scale<1;const bx=inScene&&k.sx!=null?k.sx:k.x,bl=inScene&&k.sy!=null?k.sy:(k.big?.92:.55);const main=path(w*bx,-6,h*bl,Math.PI/2+(rnd()-.5)*(k.aim?.12:.3),k.big?12:8);stroke(main,(k.big?2.6:1.6)*scale);
    const forks=k.big?3:1;for(let f=0;f<forks;f++){const at=main[2+Math.floor(rnd()*(main.length-4))];const dir=rnd()<.5?-1:1;
      stroke(path(at[0],at[1],h*(.12+rnd()*.14),Math.PI/2+dir*(.55+rnd()*.5),5),(k.big?1.3:.9)*scale);}
  }}
// the whole Harbour gets the storm on the Fourth
let FTH_LAYER=null;
(function fthStormLoop(){const run=t=>{try{const on=G&&fthWild()&&S.screen==='harbour'&&!document.hidden;
  if(on){if(!FTH_LAYER){FTH_LAYER=document.createElement('canvas');FTH_LAYER.id='fthStorm';FTH_LAYER.setAttribute('aria-hidden','true');document.body.appendChild(FTH_LAYER);}
    fthStrikeTick(t);const dpr=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight,W=Math.round(w*dpr),H=Math.round(h*dpr);if(FTH_LAYER.width!==W||FTH_LAYER.height!==H){FTH_LAYER.width=W;FTH_LAYER.height=H;}
    const c=FTH_LAYER.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);const gl=.13+.04*Math.sin(t/900)+.03*Math.sin(t/230);c.fillStyle=`rgba(12,15,30,${gl})`;c.fillRect(0,0,w,h);const tg=c.createLinearGradient(0,0,0,h*.35);tg.addColorStop(0,'rgba(8,10,22,.32)');tg.addColorStop(1,'rgba(8,10,22,0)');c.fillStyle=tg;c.fillRect(0,0,w,h*.35);fthGale(c,w,h,t,fthCalm()?50:260);fthBolt(c,w,h,t,1.4);FTH_LAYER.hidden=false;}
  else{if(FTH_LAYER)FTH_LAYER.hidden=true;if(G&&fthSzn()&&!document.hidden&&(S.screen==='tavern'||((S.screen==='lockin'||S.focus)&&typeof VOY!=='undefined'&&VOY.lk&&performance.now()-VOY.last<1000)))fthStrikeTick(t);}
  if(FTHA.on&&G&&fthT()!==FTH.day)fthMusicStop();}catch(e){}requestAnimationFrame(run);};requestAnimationFrame(run);})();
/* ---------- sound: thunder, and an original storm track (switched on with the button) ---------- */
const FTHA={on:false,timer:null,next:0,step:0,master:null};
function fthAC(){try{return getAC();}catch(e){return null;}}
function fthNoise(ac,secs){const b=ac.createBuffer(1,Math.floor(ac.sampleRate*secs),ac.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.5+w*.15;}return b;}
function fthThunder(big){const ac=fthAC();if(!ac)return;const now=ac.currentTime;const src=ac.createBufferSource();src.buffer=fthNoise(ac,big?4.5:3);
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(big?900:500,now);lp.frequency.exponentialRampToValueAtTime(120,now+(big?3.5:2.4));
  const g=ac.createGain();g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(big?.9:.55,now+.04);g.gain.exponentialRampToValueAtTime(.25,now+.6);g.gain.exponentialRampToValueAtTime(.001,now+(big?4.4:2.9));
  src.connect(lp);lp.connect(g);g.connect(ac.destination);src.start(now);src.stop(now+(big?4.5:3));}
// an original fast palm-muted riff in E, with kick and snare: not any real song
const FTH_RIFF=[[0,1],[0,1],[0,1],[0,1],[3,0],[0,1],[0,1],[5,0],[0,1],[0,1],[0,1],[0,1],[6,0],[5,0],[3,0],[0,1],
                [0,1],[0,1],[0,1],[0,1],[3,0],[0,1],[7,0],[0,1],[0,1],[0,1],[8,0],[7,0],[5,0],[3,0],[0,1],[0,1]];
function fthDist(ac){const ws=ac.createWaveShaper(),n=1024,cur=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cur[i]=Math.tanh(x*7);}ws.curve=cur;ws.oversample='2x';return ws;}
function fthNote(ac,out,t,semi,muted){const f=82.41*Math.pow(2,semi/12),len=muted?.085:.16;[1,1.4983].forEach((m,i)=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f*m;o.detune.value=i?6:-4;
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(muted?.18:.24,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02);});}
function fthDrum(ac,out,t,kind){if(kind==='k'){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(out);o.start(t);o.stop(t+.18);}
  else{const s=ac.createBufferSource();s.buffer=fthNoise(ac,.2);const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=1400;const g=ac.createGain();g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);s.connect(hp);hp.connect(g);g.connect(out);s.start(t);s.stop(t+.2);}}
function fthMusicStart(){const ac=fthAC();if(!ac)return;FTHA.on=true;FTHA.master=ac.createGain();FTHA.master.gain.value=.32;const comp=ac.createDynamicsCompressor();FTHA.master.connect(comp);comp.connect(ac.destination);
  const gtr=ac.createGain();gtr.gain.value=.5;const ds=fthDist(ac);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;gtr.connect(ds);ds.connect(lp);lp.connect(FTHA.master);FTHA.gtr=gtr;
  FTHA.next=ac.currentTime+.1;FTHA.step=0;const sx=60/196/4;
  FTHA.timer=setInterval(()=>{while(FTHA.next<ac.currentTime+.25){const st=FTHA.step%32,[semi,mute]=FTH_RIFF[st];fthNote(ac,FTHA.gtr,FTHA.next,semi,mute);
      if(st%4===0)fthDrum(ac,FTHA.master,FTHA.next,'k');if(st%8===4)fthDrum(ac,FTHA.master,FTHA.next,'s');if(st%2===1&&Math.random()<.35)fthDrum(ac,FTHA.master,FTHA.next,'k');
      FTHA.next+=sx;FTHA.step++;}},60);fthThunder(true);}
function fthMusicStop(){FTHA.on=false;clearInterval(FTHA.timer);FTHA.timer=null;try{const ac=fthAC();FTHA.master&&FTHA.master.gain.setTargetAtTime(0,ac.currentTime,.15);}catch(e){}}
ACT.fthMusic=()=>{if(FTHA.on)fthMusicStop();render();}; // the synth storm track is retired: the jukebox is the music now

/* ---------- Bill's jukebox: Metallica's official YouTube video, docked so re-renders don't stop it ---------- */
const FTH_TRACKS={'2027-01-04':{t:"Master of Puppets",a:"Metallica",yt:'6xjJ2XIbGRk'},'2027-01-05':{t:"Rasputin (Funk Overload)",a:"Vladimir Putin · Love the Way You Move",yt:'PuQD1jgG9oQ'},'2027-01-06':{t:"The Trooper",a:"Iron Maiden",yt:'X4bgXH3sJ2Q'},'2027-01-07':{t:"At Doom's Gate",a:"Mick Gordon",yt:'Lp-TdtDYGAA'},'2027-01-08':{t:"Through the Fire and Flames",a:"DragonForce",yt:'XkFz_hi2tWY'},'2027-01-09':{t:"It's Raining Men",a:"The Weather Girls",yt:'l5aZJBLAu1E'},'2027-01-10':{t:"Layla (Live at the Royal Albert Hall, 1991)",a:"Eric Clapton",yt:'-KG2O5PSCSs'},'2027-01-11':{t:"Tornado of Souls",a:"Megadeth",yt:'L8HhOMNrulE'},'2027-01-12':{t:"Sharp Dressed Man",a:"ZZ Top",yt:'7wRHBLwpASw'},'2027-01-13':{t:"The Kids Aren't Alright",a:"The Offspring",yt:'-uQi0vJK9lk'},'2027-01-14':{t:"Gangsta's Paradise",a:"Coolio feat. L.V.",yt:'7DXlY8LhWnI'},'2027-01-15':{t:"Kick Start My Heart",a:"Great White",yt:'5liB1cj4N1c'},'2027-01-16':{t:"Heartbreaker",a:"Pat Benatar",yt:'nsSx6nXpBMg'},'2027-01-17':{t:"Pirates of the Caribbean Medley (Live)",a:"Hans Zimmer",yt:'NZWkUajiE5Q',st:150},'2027-01-18':{t:"Holding Out for a Hero",a:"Bonnie Tyler",yt:'bWcASV2sey0'},'2027-01-19':{t:"For Whom the Bell Tolls",a:"Metallica",yt:'B_HSa1dEL9s'},'2027-01-20':{t:"Money for Nothing",a:"Dire Straits",yt:'_gBNB8nzFIg'},'2027-01-21':{t:"No Rules!",a:"Windows95man",yt:'PxDMW-wHwSw'},'2027-01-22':{t:"Sultans of Swing (Alchemy Live)",a:"Dire Straits",yt:'_6DWKHLwOSA'},'2027-01-23':{t:"Paranoid",a:"Black Sabbath",yt:'m7nwbJLO9qo'},'2027-01-24':{t:"Flower in a Hurricane",a:"Justice",yt:'vUw0fWWWP1Y'},'2027-01-25':{t:"Natural Born Killer",a:"Avenged Sevenfold",yt:'hwy3W6Hf5rc'},'2027-01-26':{t:"Green Grass and High Tides",a:"The Outlaws",yt:'cz2CAtExXgQ'},'2027-01-27':{t:"Purple Rain (Live in Syracuse)",a:"Prince and The Revolution",yt:'XKihtVbZmds'},'2027-01-28':{t:"Fortunate Son",a:"Creedence Clearwater Revival",yt:'ZWijx_AgPiA'},'2027-01-29':{t:"Free Bird",a:"Lynyrd Skynyrd",yt:'CqnU_sJ8V-E'},'2027-01-30':{t:"Gimme Shelter",a:"The Rolling Stones",yt:'RbmS3tQJ7Os'},'2027-01-31':{t:"Stairway to Heaven",a:"Led Zeppelin",yt:'iXQUu5Dti4g'}};function fthTrack(){if(FTH_PREV&&FTH_JBI!=null)return FTH_JBL[FTH_JBI].tr;return FTH_TRACKS[fthT()]||FTH_TRACKS['2027-01-04'];}
/* preview only: step through every song on the Storm Season list (each song once, with the days it plays) */
const FTH_JBL=(()=>{const m=new Map();Object.keys(FTH_TRACKS).sort().forEach(d=>{const tr=FTH_TRACKS[d];if(!m.has(tr.yt))m.set(tr.yt,{tr,days:[]});m.get(tr.yt).days.push(d);});return [...m.values()];})();
let FTH_JBI=null;
function fthJbDays(e){const f=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});return e.days.length>2?e.days.length+' days from '+f(e.days[0]):e.days.map(f).join(', ');}
function fthJbNavHtml(){if(!FTH_PREV)return '';const i=FTH_JBI??Math.max(0,FTH_JBL.findIndex(e=>e.tr.yt===fthTrack().yt));const e=FTH_JBL[i];
  return `<div class="fthJbNav"><button type="button" class="fthJbP" aria-label="Previous song">‹</button><span><b>${i+1}/${FTH_JBL.length}</b> ${esc(e.tr.a)}<br><small>${esc(fthJbDays(e))}</small></span><button type="button" class="fthJbN" aria-label="Next song">›</button></div>`;}
function fthJbStep(d,el){const cur=FTH_JBI??Math.max(0,FTH_JBL.findIndex(e=>e.tr.yt===fthTrack().yt));FTH_JBI=(cur+d+FTH_JBL.length)%FTH_JBL.length;const tr=FTH_JBL[FTH_JBI].tr;
  const t=el.querySelector('.fthTrack');if(t)t.textContent=tr.t;const f=el.querySelector('iframe');if(f)f.title=tr.a+': '+tr.t;
  fthYT('loadVideoById',[tr.yt,tr.st||0]);fthYT('unMute');fthYT('setVolume',[fthJbVol()]);el.classList.remove('muted');
  const n=el.querySelector('.fthJbNav');if(n){n.outerHTML=fthJbNavHtml();fthJbNavWire(el);}}
function fthJbNavWire(el){const n=el.querySelector('.fthJbNav');if(!n)return;n.addEventListener('pointerdown',e=>e.stopPropagation());
  n.querySelector('.fthJbP').onclick=e=>{e.stopPropagation();fthJbStep(-1,el);};n.querySelector('.fthJbN').onclick=e=>{e.stopPropagation();fthJbStep(1,el);};}
const FTH_YT='6xjJ2XIbGRk',FTH_SPOTIFY='https://open.spotify.com/track/6NwbeybX6TDtXlpXvnUOZC';
function fthYT(func,args){const f=document.querySelector('#fthSpot iframe');if(!f)return;try{f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'*');}catch(e){}}
function fthSpotClose(user){const d=document.getElementById('fthSpot');if(d)d.remove();if(user)try{sessionStorage.setItem('fth_jb_closed','1');}catch(e){}fthJbBtn();}
function fthJbVol(){try{const v=parseInt(localStorage.getItem('fth_jb_vol'),10);return isNaN(v)?85:Math.max(0,Math.min(100,v));}catch(e){return 85;}}
// the jukebox's own volume slider and mute button (YouTube's slider is too fiddly in a small player)
function fthJbVolWire(d){const v=d.querySelector('.fthVol');if(!v)return;const r=v.querySelector('input'),b=v.querySelector('.fthMute');
  ['pointerdown','touchstart','mousedown'].forEach(k=>v.addEventListener(k,e=>e.stopPropagation()));
  const paint=()=>{const n=+r.value;r.style.setProperty('--v',n+'%');v.classList.toggle('off',n===0||FTH_YTM===true);};
  r.addEventListener('input',()=>{const n=+r.value;try{localStorage.setItem('fth_jb_vol',String(n));}catch(e){}fthYT('setVolume',[n]);if(n>0){fthYT('unMute');FTH_YTM=false;d.classList.remove('muted');}paint();});
  b.addEventListener('click',e=>{e.stopPropagation();if(FTH_YTM===true||+r.value===0){if(+r.value===0){r.value=50;try{localStorage.setItem('fth_jb_vol','50');}catch(x){}}fthYT('unMute');fthYT('setVolume',[+r.value]);FTH_YTM=false;d.classList.remove('muted');}else{fthYT('mute');FTH_YTM=true;}paint();});
  paint();}
let FTH_YTS=null,FTH_YTM=null; // what the jukebox's YouTube player last reported: 1 = playing; muted or not
addEventListener('message',e=>{try{if(!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname))return;const m=typeof e.data==='string'?JSON.parse(e.data):e.data;if(!m)return;
  if(m.event==='onStateChange')FTH_YTS=m.info;if(m.event==='infoDelivery'&&m.info){if(m.info.playerState!=null)FTH_YTS=m.info.playerState;if(m.info.muted!=null)FTH_YTM=m.info.muted;}}catch(err){}});
function fthSpotOpen(auto){if(document.getElementById('fthSpot'))return;if(FTHA.on)fthMusicStop();
  const d=document.createElement('div');d.id='fthSpot';FTH_YTS=null;FTH_YTM=null;
  const q=`playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`+(auto?'&autoplay=1':'');
  d.innerHTML=`<div class="fthSpotTop"><b>Bill's jukebox</b><small class="fthTrack">${esc(fthTrack().t)}</small><em class="fthTapHint">Tap for sound</em><span><button type="button" class="fthX" aria-label="Close the jukebox">×</button></span></div>
   <div class="fthVid"><iframe title="${esc(fthTrack().a+': '+fthTrack().t)}" src="https://www.youtube-nocookie.com/embed/${fthTrack().yt}?${q}${fthTrack().st?'&start='+fthTrack().st:''}" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
   <div class="fthVol"><button type="button" class="fthMute" aria-label="Mute or unmute the jukebox"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="x" d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><input type="range" min="0" max="100" step="1" value="${fthJbVol()}" aria-label="Jukebox volume"></div>
   ${fthJbNavHtml()}`;
  d.querySelector('.fthX').onclick=e=>{e.stopPropagation();fthSpotClose(true);render();};
  const f=d.querySelector('iframe');f.addEventListener('load',()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:'fthjb'}),'*');}catch(e){}});
  document.body.appendChild(d);fthJbDrag(d);fthJbNavWire(d);fthJbVolWire(d);
  if(auto){// try with sound first; if the browser blocks that, play muted and turn the sound on at the first tap
    const wake=()=>{if(!document.getElementById('fthSpot'))return done();fthYT('seekTo',[fthTrack().st||0,true]);fthYT('unMute');fthYT('setVolume',[fthJbVol()]);fthYT('playVideo');d.classList.remove('muted');done();};
    const done=()=>{['pointerdown','touchstart','keydown'].forEach(k=>removeEventListener(k,wake,true));};
    const arm=()=>{if(d.classList.contains('muted'))return;d.classList.add('muted');['pointerdown','touchstart','keydown'].forEach(k=>addEventListener(k,wake,true));};
    setTimeout(()=>{if(!document.getElementById('fthSpot'))return;if(FTH_YTS===1&&FTH_YTM!==true){fthYT('setVolume',[fthJbVol()]);return;}fthYT('mute');fthYT('playVideo');arm();},2200);
    setTimeout(()=>{if(document.getElementById('fthSpot')&&FTH_YTS!==1&&!d.classList.contains('muted')){fthYT('mute');fthYT('playVideo');arm();}},4500);}
  try{render();}catch(e){}}
ACT.fthSpot=()=>{if(document.getElementById('fthSpot')){fthSpotClose(true);render();return;}fthSpotOpen(false);};
// all Storm Season the jukebox opens by itself when the game loads (once per visit, unless you've closed it this visit)
(function fthAutoJukebox(){let n=0;const iv=setInterval(()=>{n++;try{if(!G||!S.me){if(n>60)clearInterval(iv);return;}clearInterval(iv);
  if(!fthSzn())return;let closed=false;try{closed=sessionStorage.getItem('fth_jb_closed')==='1';}catch(e){}if(closed)return;fthSpotOpen(true);}catch(e){clearInterval(iv);}},1000);})();
// off the Fourth, the jukebox packs itself away
setInterval(()=>{try{if(G&&!fthSzn())fthSpotClose();}catch(e){}},5000);

/* ---------- preview mode (?fourth=preview): shows 4 Jan today, pays nothing, saves nothing ---------- */
if(FTH_PREV){['fthGift','fthCracker','fthResolve'].forEach(k=>{const f=ACT[k];if(f)ACT[k]=function(){toast('Preview of the Fourth: no doubloons in a preview. The real ones arrive on 4 January.');};});
  {const _c=fthCard;fthCard=function(){const h=_c.apply(this,arguments);return h?`<div class="fthPrevBar">Preview of ${esc(new Date(FTH_PDAY+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}))}. Your DMs still count as normal; no event rewards are paid.</div>`+h:h;};}}

/* ---------- the gale: wind-driven rain in three depths, gusts that lean it hard, spray streaks ---------- */
function fthGale(c,w,h,t,n){const gust=.55+Math.sin(t/1700)*.35+Math.sin(t/430)*.12;const s=t/1000;
  [[.5,9,.8,.18],[.35,16,1.1,.26],[.15,26,1.6,.36]].forEach(([k,len,lw,a],L)=>{const cnt=Math.round(n*k);c.strokeStyle=`rgba(210,222,245,${a})`;c.lineWidth=lw;c.beginPath();
    for(let i=0;i<cnt;i++){const r=(h32('g'+L+'_'+i)>>>0);const sp=(900+(r%600))*(1+L*.35);const p=((s*sp/h)+(r%1000)/1000)%1;const y=p*(h+60)-30;const x=(((r>>>10)%1000)/1000*(w+200)+p*h*gust)%(w+200)-100;
      c.moveTo(x,y);c.lineTo(x-len*gust*.9,y-len);}c.stroke();});
  if(!fthCalm()){c.strokeStyle='rgba(225,232,250,.12)';c.lineWidth=1;c.beginPath();for(let i=0;i<14;i++){const r=h32('sp'+i)>>>0;const p=((s*(1.4+(r%10)/10))+(r%997)/997)%1;const y=((r>>>8)%1000)/1000*h;const x=p*(w+300)-150;c.moveTo(x,y);c.lineTo(x-60-(r%60),y+6);}c.stroke();}}
/* ---------- the Harbour scene itself turns to storm on the Fourth: dark sky, lit windows, rain, and lightning in the scene ---------- */
{const _tn=themeNow;themeNow=function(){const r=_tn.apply(this,arguments);try{if(G&&fthWild())THEME.weather='storm';}catch(e){}return r;};
  setInterval(()=>{try{if(G&&fthWild()&&THEME.weather!=='storm')THEME.weather='storm';else if(G&&fthSzn()&&!fthWild()&&THEME.weather==='storm')THEME.weather='clear';}catch(e){}},1000);}
addLayer('overlay','fthSceneBolt',(c,t)=>{const now=performance.now();const w=(typeof W!=='undefined'?W:300),h=(typeof H!=='undefined'?H:200);
  const ext=(typeof VIEW_EXT!=='undefined')?VIEW_EXT:{top:0,bot:0,side:0};c.translate(-ext.side,-ext.top);fthBolt(c,w+ext.side*2,h+ext.top+ext.bot,now,.5);},
  {z:40,scenes:['harbour','ship','islet','focus','voyage'],when:()=>{try{return G&&fthWild();}catch(e){return false;}}});

/* ---------- dark all day on the Fourth ---------- */
{const _sp=skyPhase;skyPhase=function(){try{if(G&&fthT()===FTH.day)return 'night';}catch(e){}return _sp.apply(this,arguments);};}
/* ---------- every DM (and anything else you log) on the Fourth calls down lightning on the boss ---------- */
function fthStrikeNow(power){try{const now=performance.now();let sx=.5,sy=.6,vx=.5;
  const ext=(typeof VIEW_EXT!=='undefined')?VIEW_EXT:{top:0,bot:0,side:0};
  if(S.target&&typeof W!=='undefined'){sx=(S.target.x+ext.side)/(W+ext.side*2);sy=Math.min(.95,(S.target.y+ext.top)/(H+ext.top+ext.bot));
    const cv=document.getElementById('scene');if(cv){const rc=cv.getBoundingClientRect();if(rc.width)vx=Math.max(.05,Math.min(.95,(rc.left+rc.width*(S.target.x/W))/innerWidth));}}
  for(let i=0;i<power;i++)FTHS.strikes.push({t0:now+i*160,seed:Math.random(),x:vx+(i?(Math.random()-.5)*.3:0),sx:sx+(i?(Math.random()-.5)*.25:0),sy:i?sy*.8:sy,big:true,aim:!i});
  FTHS.strikes.push({t0:now+90,seed:Math.random(),x:vx,sx,sy,big:false,echo:true,aim:true});
  while(FTHS.strikes.length>12)FTHS.strikes.shift();FTHS.next=Math.max(FTHS.next,now+900);
  if(FTHA.on||S.sound)setTimeout(()=>fthThunder(true),140);
  if(!fthCalm())document.querySelectorAll('.fthCard.storm,#scene,#tvCv').forEach(el=>{el.classList.remove('fthShake');void el.offsetWidth;el.classList.add('fthShake');});}catch(e){}}
{const _wdF=writeDay;writeDay=function(pid,date,patch){const r=_wdF.apply(this,arguments);try{if(G&&pid===S.me&&fthWild()&&patch&&patch.ev){
  const evs=Object.values(patch.ev).filter(e=>e&&e.k&&!e.u&&!e.x);if(evs.length){const big=evs.some(e=>e.k!=='d');setTimeout(()=>fthStrikeNow(big?3:1),60);}}}catch(e){}return r;};}
/* ---------- the boss of the Fourth: the Follow-Upocalypse ---------- */
if(typeof BK_ACC!=='undefined'){BK_ACC.bolts=(c,a)=>{const n=4;for(let i=0;i<n;i++){const on=Math.sin(a.t/90+i*2.1)+Math.sin(a.t/37+i)>1.1;if(!on)continue;
    const ang=-Math.PI/2+(i-(n-1)/2)*.75+Math.sin(a.t/500+i)*.1;let x=a.bx+Math.cos(ang)*a.r*.8,y=a.by+Math.sin(ang)*a.r*.7;c.strokeStyle='rgba(255,246,190,.95)';c.lineWidth=Math.max(.6,a.r*.06);c.lineJoin='miter';
    c.shadowColor='rgba(255,240,150,.9)';c.shadowBlur=a.r*.4;c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++){x+=Math.cos(ang)*a.r*.18+(k%2?-1:1)*a.r*.12;y+=Math.sin(ang)*a.r*.18;c.lineTo(x,y);}c.stroke();c.shadowBlur=0;}};
  BK_ACC.raincurtain=(c,a)=>{c.strokeStyle='rgba(190,205,235,.55)';c.lineWidth=Math.max(.35,a.r*.03);c.beginPath();for(let i=0;i<9;i++){const x=a.bx-a.r*.8+i*a.r*.2,q=((a.t/260)+i*.37)%1;const y=a.by+a.r*.5+q*a.r*.7;c.moveTo(x,y);c.lineTo(x-a.r*.06,y+a.r*.18);}c.stroke();};
  if(typeof BK_BEHIND!=='undefined')BK_BEHIND.raincurtain=1;}
const FTH_BOSS={id:'followupocalypse',name:'The Follow-Upocalypse',title:'Bringer of the First Day Back',type:'storm',col:'#3B4266',eye:'#3F3A30',
  kit:{body:'jelly',col:'#3B4266',col2:'#6B74A0',eyes:3,eyeStyle:'angry',mouth:'fangs',acc:['raincurtain','horns','bolts'],mood:'smug',floats:true},
  bio:"Forms over the harbour every first Monday back. Made of unanswered follow-ups, one meeting and a quote nobody's chased. Barnacle Bill claims he once saw it blush at a wedding photographer.",
  lines:{start:"I am the Fourth. Thirty follow-ups. Two quotes. One meeting. NO MERCY.",p75:"That follow-up was supposed to stay OVERDUE!",p50:"Stop replying to people! That's how they become clients!",
    p25:"Fine! Take your meeting! See if I care. (I care.)",dead:"Curse you, crew... I'll be back. Next first Monday back..."}};
try{if(typeof ALL_BOSSES!=='undefined')ALL_BOSSES[FTH_BOSS.id]=FTH_BOSS;}catch(e){}
{const _bfF=bossFor;bossFor=function(date){try{if(date===FTH.day||(FTH_PREV&&FTH_PDAY===FTH.day&&date===L().date))return FTH_BOSS;}catch(e){}return _bfF.apply(this,arguments);};}

/* ---------- the whole game goes dark on the Fourth (your saved light/dark choice is left alone and comes back on the 5th) ---------- */
if(typeof hcTheme==='function'&&typeof hcApply==='function'){const _hcT=hcTheme;const isF=()=>{try{return G&&fthSzn()&&!fthBroken();}catch(e){return false;}};
  hcTheme=function(){return isF()?'dark':_hcT.apply(this,arguments);};
  setInterval(()=>{try{const want=hcTheme();if(document.documentElement.getAttribute('data-hc-theme')!==want)hcApply(want);}catch(e){}},1000);}

/* ---------- the Rusty Anchor in the storm: lightning in the window, the room lit cold white, flickering lamps, a leak into a bucket ---------- */
if(typeof drawTavern==='function'){const _dtF=drawTavern;drawTavern=function(cv,t){_dtF.apply(this,arguments);try{if(!G||!fthWild())return;const c=cv.getContext('2d');
    c.save();c.setTransform(TVXF.s,0,0,TVXF.s,TVXF.ox,TVXF.oy);const now=performance.now();const wx=108,wy=28,ww=42,wh=56;
    // gloom, and the lamps fighting it
    const fl=(Math.sin(now/53)+Math.sin(now/131)+Math.sin(now/17))>2.2?.22:0;c.fillStyle=`rgba(8,8,22,${.22+fl})`;c.fillRect(0,0,TVW,TVH);
    // the leak: drips from the beam into Bill's bucket
    const bx=185,by=178;rr(c,bx-7,by-9,14,10,2,'#6E7A84');rr(c,bx-7,by-10,14,2.4,1,'#8C98A2');ell(c,bx,by-8.4,5.6,1.2,'rgba(150,180,210,.8)');
    for(let i=0;i<3;i++){const q=((now/900)+i/3)%1;const y=14+q*(by-24);disc(c,bx,y,.9,'rgba(170,200,235,.9)');}const sp=((now/900)%1);if(sp<.15){const u=sp/.15;for(let k=-1;k<=1;k+=2)disc(c,bx+k*u*4,by-10-Math.sin(u*Math.PI)*3,.6,'rgba(190,215,240,.9)');}
    // lightning: the window goes white, a bolt crosses it, cold light falls across the room
    let flash=0,bolt=null;for(const k of FTHS.strikes){const age=now-k.t0;if(age<0||age>460)continue;const f=(1-age/460)*(age<60||age>110?1:.35)*(k.big?1:.6);if(f>flash){flash=f;bolt=k;}}
    if(flash>0){c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();c.fillStyle=`rgba(235,240,255,${.85*flash})`;c.fillRect(wx,wy,ww,wh);
      let r=Math.floor(bolt.seed*233280)%233280;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280;};let x=wx+ww*(.2+rnd()*.6),y=wy-2;c.strokeStyle=`rgba(255,255,255,${flash})`;c.lineWidth=1.1;c.shadowColor='rgba(180,200,255,.9)';c.shadowBlur=4;c.beginPath();c.moveTo(x,y);
      for(let i=0;i<7;i++){x+=(rnd()-.5)*10;y+=wh/7;c.lineTo(x,y);}c.stroke();c.restore();
      c.save();c.globalCompositeOperation='lighter';const sh=c.createLinearGradient(wx,wy,wx-30,TVH);sh.addColorStop(0,`rgba(200,215,255,${.35*flash})`);sh.addColorStop(1,'rgba(200,215,255,0)');c.fillStyle=sh;
      c.beginPath();c.moveTo(wx,wy+wh);c.lineTo(wx+ww,wy+wh);c.lineTo(wx+ww+40,TVH);c.lineTo(wx-60,TVH);c.closePath();c.fill();c.fillStyle=`rgba(210,220,255,${.22*flash})`;c.fillRect(0,0,TVW,TVH);c.restore();}
    c.restore();}catch(e){}};}

/* ---------- a small jukebox button brings it back after you close it (storm days only) ---------- */
function fthJbBtn(){try{const want=G&&fthSzn()&&!document.getElementById('fthSpot')&&(S.screen==='harbour'||S.screen==='tavern');let b=document.getElementById('fthJbBtn');
  if(!want){if(b)b.remove();return;}if(b)return;b=document.createElement('button');b.id='fthJbBtn';b.type='button';b.setAttribute('aria-label','Open the jukebox');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>';
  b.onclick=()=>{try{sessionStorage.removeItem('fth_jb_closed');}catch(e){}b.remove();fthSpotOpen(false);};document.body.appendChild(b);}catch(e){}}
setInterval(fthJbBtn,1000);

/* ============================== STAGE 1: CHRISTMAS AND THE HOLIDAY (25 Dec to 3 Jan) ============================== */
const FTH_HOL={from:'2026-12-25',to:'2027-01-03'};
const fthOnHol=()=>{try{const d=fthT();return d>=FTH_HOL.from&&d<=FTH_HOL.to&&(FTH_PREV||!isWork(G.today));}catch(e){return false;}};
// the Harbour card says you're away
{const _cH=fthCard;fthCard=function(){const h=_cH.apply(this,arguments);try{if(h&&fthOnHol())return h.replace('<div class="fthIn">','<div class="fthIn"><p class="fthHol">Crew on holiday · back Monday 4 January</p>');}catch(e){}return h;};}
// a Christmas card from every character
const FTH_CARDS=[
 ['bill',"To my two best customers. Merry Christmas. Your tab is frozen until the New Year, out of respect. Then it thaws. Violently."],
 ['nell',"Dearest captains, I've wrapped your presents in the newspaper about you. It's the nicest thing I've printed. Love, Nell. P.S. It's mostly about Gary."],
 ['gary',"MERRY CHRISTMAS. I ate the mince pies you left out for Santa. Santa understands. Santa is a gull now."],
 ['hobbs',"Season's greetings. The harbour is closed until 4 January. Rest. Hydrate. Do not look at the pipeline. I've covered it with a tarp."],
 ['crumb',"Mrs Crumb's Christmas pudding. There's a doubloon in it somewhere. Possibly two. Possibly a tooth. Enjoy, my loves."],
 ['pike',"Merry Christmas. Your holiday homework is to do nothing at all. I will be checking. Neatly."],
 ['oldtom',"I've seen sixty Christmases at sea. This is my favourite one on land. Keep the fire in, lads. A storm's coming. Not yet. Soon."],
 ['lenny',"Got you a present. It's a rope. It's the same rope. Merry Christmas."],
 ['fergus',"Merry Christmas from the lighthouse. I've put the light on festive mode. It's the same light. I've told everyone it's festive."],
 ['crab',"From under the jetty: Merry Christmas. My cousin the lobster sends nothing. As usual."],
 ['pell',"I've lent the town 300 pens for Christmas cards. I want them all back by the 4th. All of them."],
 ['fence',"Merry Christmas. No questions about where the tree came from. It's a lovely tree. Let's leave it there."],
 ['bill',"Forbidden Elegance sent the Anchor a Christmas card. I've put it behind the bar. Face down. For everyone's safety."]];
ACT.fthCards=()=>{const nm=w=>FTH_WHO[w]||w;openModal(`<h2>Your Christmas cards</h2><p class="muted">From everyone in the harbour.</p><div class="fthCards">${FTH_CARDS.map(([w,l],i)=>`<div class="fthXCard" style="--r:${(i%2?1:-1)*(.6+(i%3)*.4)}deg"><b>${esc(nm(w))}</b><p>${esc(l)}</p></div>`).join('')}</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" data-act="closeModal">Merry Christmas</button></div>`);try{SND.pop();}catch(e){}};
if(!ACT.closeModal)ACT.closeModal=()=>closeModal();
// gentle snow between the years: decorations come down after the 26th, the snow stays till the storm
{const _tnS=themeNow;themeNow=function(){const r=_tnS.apply(this,arguments);try{const d=(G&&fthT())||THEME.date;if(d>='2026-12-27'&&d<='2027-01-03')THEME.snow=true;}catch(e){}return r;};
  setInterval(()=>{try{const d=G&&fthT();if(d>='2026-12-27'&&d<='2027-01-03'&&!THEME.snow)THEME.snow=true;}catch(e){}},2000);}
// a Christmas tree with presents on the quay, 25 and 26 December
addLayer('world','fthXmasTree',(c,t)=>{const x=30,y=104;c.save();c.translate(x,y);c.scale(.62,.62);
  try{drawTreeSmall(c,0,0,t);}catch(e){}c.restore();
  const box=(bx,by,w,h,col,rib)=>{rr(c,bx,by-h,w,h,.6,col);R(c,bx+w/2-.5,by-h,1,h,rib);R(c,bx,by-h/2-.5,w,1,rib);disc(c,bx+w/2-.9,by-h-.6,.9,rib);disc(c,bx+w/2+.9,by-h-.6,.9,rib);};
  box(x-13,y,6,4.5,'#D9485F','#F2C462');box(x+6,y,5,4,'#3F7CC9','#F4EFE4');box(x-6,y+1,4.5,3.5,'#3FA34D','#D9485F');box(x+1,y+1.2,5.5,3,'#C59BEA','#F2C462');
  const tw=(Math.sin(t/300)+1)/2;disc(c,x,y-16,1.2,`rgba(255,226,120,${.6+.4*tw})`);},
  {z:6,scenes:['harbour'],when:()=>{try{const d=fthT();return G&&(d==='2026-12-25'||d==='2026-12-26');}catch(e){return false;}}});
// Christmas dinner at the Rusty Anchor
if(typeof drawTavern==='function'){const _dtX=drawTavern;drawTavern=function(cv,t){_dtX.apply(this,arguments);try{if(!G||fthT()!==FTH.xmas)return;const c=cv.getContext('2d');c.save();c.setTransform(TVXF.s,0,0,TVXF.s,TVXF.ox,TVXF.oy);
    const now=performance.now();R(c,62,170,2.4,10,'#4A2E1C');R(c,150,170,2.4,10,'#4A2E1C');rr(c,56,163,100,8,2,'#7A4E30');rr(c,54,161,104,4,2,'#F4EFE4');R(c,54,164,104,1.2,'#D9485F');
    ell(c,86,158,11,5.2,'#C9803A');ell(c,86,156.4,8.6,3.6,'#E0A055');ell(c,77,160,3,1.6,'#B26A2A');disc(c,74.6,159.2,1.2,'#F4EFE4');disc(c,97.6,159.2,1.2,'#F4EFE4');ell(c,86,162.4,14,1.6,'#E8E2D4');
    disc(c,120,157.2,5,'#5A2E1C');ell(c,120,154,4.4,1.6,'#F4EFE4');disc(c,119,152.4,.9,'#2F7A52');disc(c,121,152.4,.9,'#2F7A52');disc(c,120,152,.7,'#D9485F');
    const f=.6+.4*Math.sin(now/90);c.fillStyle=`rgba(120,170,255,${.5*f})`;c.beginPath();c.moveTo(116,154);c.quadraticCurveTo(120,146-2*f,124,154);c.fill();
    [[104,160,'#D9485F'],[136,160,'#3F7CC9'],[146,160,'#3FA34D']].forEach(([x,y,col])=>{rr(c,x-4,y-1.4,8,2.8,1.2,col);R(c,x-1.6,y-1.4,.6,2.8,'#F2C462');R(c,x+1,y-1.4,.6,2.8,'#F2C462');});
    [[66,155],[142,155]].forEach(([x,y])=>{rr(c,x-.8,y,1.6,5,.4,'#F4EFE4');const fl=.7+.3*Math.sin(now/70+x);ell(c,x,y-1.2,.8,1.6*fl,'#FFD27A');});
    txt(c,'Christmas Dinner',106,142,'#FFE7A0',5,'center');c.restore();}catch(e){}};}
/* previews follow the preview date for Christmas decorations and snow too */
if(FTH_PREV){if(typeof festiveFor==='function'){const _ff=festiveFor;festiveFor=function(){return _ff.call(this,FTH_PDAY);};}
  if(typeof xmasNowSafe==='function'){xmasNowSafe=function(){try{return inXmas(FTH_PDAY);}catch(e){return false;}};}
  {const _tnP=themeNow;themeNow=function(){const r=_tnP.apply(this,arguments);try{THEME.festive=festiveFor(FTH_PDAY);THEME.snow=THEME.festive==='christmas'||(FTH_PDAY>='2026-12-27'&&FTH_PDAY<='2027-01-03');if(fthSzn())THEME.weather='storm';}catch(e){}return r;};}
  try{themeNow();}catch(e){}}

/* ---------- drag the jukebox by its title bar; it snaps to the nearest side and remembers where you left it ---------- */
function fthJbPlace(d,x,y){const w=d.offsetWidth,h=d.offsetHeight;x=Math.max(6,Math.min(innerWidth-w-6,x));y=Math.max(56,Math.min(innerHeight-h-80,y));d.style.left=x+'px';d.style.top=y+'px';d.style.right='auto';d.style.bottom='auto';}
function fthJbDrag(d){try{const sv=JSON.parse(localStorage.getItem('fth_jb_pos')||'null');if(sv)requestAnimationFrame(()=>fthJbPlace(d,sv.side==='l'?6:innerWidth-d.offsetWidth-6,sv.y));}catch(e){}
  const bar=d.querySelector('.fthSpotTop');if(!bar)return;let st=null;
  bar.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=d.getBoundingClientRect();st={dx:e.clientX-r.left,dy:e.clientY-r.top,id:e.pointerId};bar.setPointerCapture(e.pointerId);d.classList.add('dragging');e.preventDefault();});
  bar.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.id)return;fthJbPlace(d,e.clientX-st.dx,e.clientY-st.dy);});
  const end=e=>{if(!st)return;st=null;d.classList.remove('dragging');const r=d.getBoundingClientRect();const side=(r.left+r.width/2)<innerWidth/2?'l':'r';
    fthJbPlace(d,side==='l'?6:innerWidth-r.width-6,r.top);try{localStorage.setItem('fth_jb_pos',JSON.stringify({side,y:Math.round(d.getBoundingClientRect().top)}));}catch(x){}};
  bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  addEventListener('pointermove',e=>{if(st&&e.pointerId===st.id)fthJbPlace(d,e.clientX-st.dx,e.clientY-st.dy);},true);}
/* ============================== GARY, STORM SEASON (4 to 31 January): hardcore, every day ============================== */
const FTH_SS={from:'2027-01-04',to:'2027-01-31'};const fthStormSeason=()=>{try{const d=fthT();return !!d&&d>=FTH_SS.from&&d<=FTH_SS.to;}catch(e){return false;}};
const FTH_GARY_STORM=[
 "The storm doesn't care how you feel. Neither do I. Send the DM.",
 "Lightning never strikes the same place twice. You should. Follow up.",
 "Rain's sideways. Morale's sideways. DMs go forwards. Move.",
 "Pain is just the inbox leaving the body.",
 "Every 'no' is thunder. Every DM is lightning. Be the lightning, {me}.",
 "{boss} wants you to stop. That's how you know to keep going.",
 "I didn't fly through a gale this morning to watch you scroll. Send something.",
 "Comfort is a calm sea. We don't do calm seas in January.",
 "Hydrate. Then annihilate. The inbox, I mean. Mostly the inbox.",
 "One more DM. Then one more. That's the whole secret. I usually charge for that.",
 "The storm is loud. Be louder. Politely. In a DM.",
 "Legends aren't made in good weather. Neither is the pipeline.",
 "Feel the fear. Send it anyway. Then tell me, so I can take the credit.",
 "Nobody remembers the captain who stayed in port. Bill does, but Bill remembers everything.",
 "Somewhere a prospect is waiting for the follow-up that changes their year. Don't make them wait till February.",
 "Thunder's just the sky clapping for your last DM. Give it an encore.",
 "Grind now. Blossom later. I've read the forecast.",
 "Your excuses are soaked. Wring them out and hang them up. They're not coming with us.",
 "Don't count the DMs. Make the DMs count. Then count them, because Nell needs the number.",
 "Lightning hit the lighthouse. Fergus kept the light on. FERGUS. Be more Fergus.",
 "I'm not saying you're the storm. But {boss} looks nervous.",
 "Quotes don't chase themselves. I've asked them. Rude.",
 "The water's freezing, the wind's horrible and I've never felt more alive. Send a DM. Feel alive.",
 "If it's raining, DM. If it's not raining, check again. It's raining. DM.",
 "Every follow-up you skip, a seagull loses a chip. Think about that. Think about me.",
 "Heavy weather. Heavy metal. Heavy pipeline. Lift it.",
 "Bill's put the music on. Headbang, then send. Or both at once. I believe in you.",
 "A ship in harbour is safe. That's not what ships are for. That's not what you're for, {me}.",
 "One DM won't change your life. A hundred might. I'm a gull, not a mathematician, but that feels right.",
 "Tired? Good. That means it's working. Rest when the sun comes out. It won't. Not till February.",
 "You didn't come this far to only come this far. I read that on Bill's mug. He threw it at me.",
 "The storm's testing you. Show it your homework, {me}.",
 "Some captains wait for calm water. Some captains build a client list. Pick one.",
 "Your competition's in bed listening to the rain. Lovely for them. Overtake them.",
 "Fear is a liar. So is {boss}. Mostly fog and attitude.",
 "Wind's too strong to fly. I'm walking. Uphill. Into the gale. Send a DM.",
 "Every message is a cannonball. Aim. Fire. Don't apologise.",
 "The ink's wet, the paper's wet, I'm extremely wet. The follow-ups are still due.",
 "Discipline is sending the DM when the gull isn't watching. The gull is always watching.",
 "Got a 'no'? Beautiful. That's one closer to a 'yes'. That's science. Or vibes. One of those.",
 "Storms end. Retainers don't. Go get one.",
 "Twenty-eight days of thunder, then cherry blossom. Earn the blossom.",
 "I don't need motivation. I need you to send forty-two more. Thanks.",
 "Forbidden Elegance is still booking shoots in this weather. If she can stay busy, so can you.",
 "The harbour's flooding. The pipeline isn't. Fill it.",
 "Winners DM in the rain. Losers wait for the forecast. I am the forecast. Send it.",
 "You're not behind. You're about to catch up. Loudly.",
 "Bill says pace yourself. Bill is a barman. Send the DM.",
 "Strike while the iron's hot. Strike while the sky's on fire. Just strike.",
 "I've seen captains crumble in weather like this. I ate their sandwiches. Don't make me eat yours.",
 "Nobody ever sank {boss} by thinking about it.",
 "That rumble? That's yesterday's follow-up coming back as a reply.",
 "Head down. DMs up. Beak forward.",
 "We ride at dawn. Well. Nine. Gulls don't do dawn in January.",
 "The sky's throwing everything it's got. Throw it back, {me}.",
 "Easy days make soft captains. This is not an easy day. Congratulations.",
 "Stop refreshing. Start sending. The refresh button never closed a client.",
 "You're one DM away from a better story. Go write it. I'll edit. Badly."
,
 "You're not tired. You're out of excuses. Refill and fire.",
 "Your comfort zone just sank. I sank it. Swim, {me}.",
 "Every unsent DM is a coward hiding in your drafts. Free them.",
 "I've seen seagulls with more hunger than you. I AM the seagull. Feed the inbox.",
 "Doubt is a leak. Plug it with output.",
 "Thunder is the sky clapping for people who send DMs. Earn the applause.",
 "You want a break? The storm doesn't take breaks. The storm IS the break. Of your excuses.",
 "I don't want your best. I want your next. Go.",
 "{boss} has been grinding since dawn. You've been grinding since never. Fix it.",
 "Pain fades. A full pipeline is forever. Well, until February.",
 "Warm tea is for captains who've hit target. Cold rain is for you.",
 "The inbox smells fear. Mostly it smells chips. But also fear.",
 "Stop polishing the message. Fire it. Polish is for boots.",
 "Champions are made at quarter to four on a wet Tuesday. It's always quarter to four somewhere.",
 "Get angry at the target. Destroy it. Then be nice to everyone. In that order.",
 "The weak wait for sunshine. We brought our own lightning.",
 "Your excuses have been logged, reviewed and thrown in the sea.",
 "I've eaten chips out of a bin in a hurricane. You can send one message.",
 "There is no plan B. Plan B drowned. Execute plan A.",
 "Today's forecast: a hundred percent chance of you not quitting.",
 "Every 'seen' with no reply is fuel. Burn it.",
 "The sea doesn't hand out participation medals. Neither do I. I hand out stares.",
 "Lean into the wind. If you fall, fall forwards. Into the inbox.",
 "Somebody out there needs a website and doesn't know it yet. Go and ruin their ignorance.",
 "Hit the target. Then hit it again so it remembers you.",
 "Rest is earned. You've earned about four seconds. Use them wisely.",
 "I'm not shouting. The storm's shouting. I'm SCREAMING.",
 "The Thunder Serpent did push-ups this morning. In the sea. With no arms. What's your excuse?",
 "Doubloons don't fall from the sky. Only rain does. And me. Get to work.",
 "You were built for this weather. Badly built, maybe, but built.",
 "Stop asking if it's a good time to message. There's no good time. There's only now.",
 "Grind now. Gloat later. I'll do the gloating. I'm better at it.",
 "Mercy is for February. January gets nothing.",
 "If your thumb isn't sore by lunch, you've been on holiday. You're not on holiday. Not any more.",
 "The storm is hunting weak captains. Don't be on the menu.",
 "Ten DMs before your coffee. Ten more before it goes cold. That's the rule. I just made it.",
 "Winners don't check the weather. Winners ARE the weather.",
 "You think this is hard? I fly into this. Face first. Every day. Send the DM.",
 "Quiet inbox? Make it loud. Loud inbox? Make it louder.",
 "No retreat. No surrender. No 'I'll do it after lunch'."
];
// the harder lines (the last 40) are mixed in with the first ones, so every day's batch has plenty of them
(function(){const old=FTH_GARY_STORM.slice(0,58).map((l,i)=>[(i+.5)/58,l]),nw=FTH_GARY_STORM.slice(58).map((l,i)=>[(i+.2)/40,l]);const out=old.concat(nw).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);FTH_GARY_STORM.splice(0,FTH_GARY_STORM.length,...out);})();
{const _glS=garyLine;const OK=new Set(['morning','fast','slow','hit','miss','boss','poke','any','storm','weekend','fish']);
  garyLine=function(cat,seed,extra){try{if(fthStormSeason()&&OK.has(cat)&&(h32(String(seed)+'stg')>>>0)%10<7){const d=fthT();const di=Math.round((new Date(d+'T12:00:00Z')-new Date(FTH_SS.from+'T12:00:00Z'))/864e5);
      const n=FTH_GARY_STORM.length,start=(di*9)%n;const today=Array.from({length:12},(_,i)=>FTH_GARY_STORM[(start+i)%n]);return fill(today[(h32(String(seed)+d)>>>0)%today.length],garyVars(extra));}}catch(e){}return _glS.apply(this,arguments);};}
// Gary's speech box on the Harbour: storm lines most of the time (urgent reminders and pokes still win)
{const _remF=reminder;reminder=function(){const base=_remF.apply(this,arguments);try{if(!fthStormSeason()||!G||!S.me)return base;if(S.garyPoke&&Date.now()<S.garyPoke.until)return base;
    if(typeof garyUrgent==='function'&&garyUrgent()&&base)return base;const seed=fthT()+'r'+(S.reminderIdx||0)+'_'+Math.floor(L().min/20);if((S.reminderIdx||0)%4===3&&base)return base;
    return fthGaryToday((S.reminderIdx||0)+Math.floor(L().min/20));}catch(e){}return base;};}
function fthGaryToday(k){const d=fthT();const di=Math.round((new Date(d+'T12:00:00Z')-new Date(FTH_SS.from+'T12:00:00Z'))/864e5);const n=FTH_GARY_STORM.length,start=(di*9)%n;return fill(FTH_GARY_STORM[(start+(((k%12)+12)%12))%n],garyVars());}

/* ============================== STAGE 2: BETWEEN THE YEARS, NEW YEAR'S EVE, THE CALM BEFORE THE STORM ============================== */
const FTH_GARY_HOL=[
 "Holiday mode. I've been in the same spot for six hours. It's warm. It's mine. Go away. Lovingly.",
 "Leftover turkey for breakfast. Leftover turkey for lunch. I am turkey now.",
 "No targets, no bosses, no DMs. I don't know who I am. I'm thriving.",
 "Bill's doing a stocktake. He's counted the same barrel four times. It's a big barrel.",
 "I've been told not to mention the Fourth. I'm not mentioning it. I'm just thinking it. Loudly.",
 "Snowing again. I made a snow gull. It was better looking than me. I pushed it in the sea.",
 "Hammock weather. Indoors. By the fire. With someone else's mince pie.",
 "Pell lent me a pen for my thank-you notes. I wrote one. It says 'thanks'. He wants the pen back.",
 "Rest up, {me}. You'll need it. That's all I'm saying. I've said too much.",
 "The harbour's so quiet I can hear Fergus thinking. He's thinking about soup.",
 "Day off. Feathers fluffed. Maximum fluff. Do not disturb the fluff.",
 "Nell's printing a holiday edition. It's just a photo of me asleep. Sold out."];
const FTH_GARY_NYE=[
 "Tonight I party. Tomorrow I regret. Monday I fight. That's the plan.",
 "Bill says no gulls on the bar tonight. Bill can't count gulls. I'll be three gulls.",
 "I've got a party hat. It's also a cone. It's a party cone.",
 "Fireworks at midnight. I've been asked to stand well back. I've been asked that my whole life.",
 "Last day of the year. I achieved everything I set out to. I set out to eat a chip.",
 "New year, new gull. Same gull. Slightly louder."];
const FTH_GARY_CALM=[
 "...",
 "Shh. Listen. Hear that? No? Neither do I. That's the problem.",
 "The sea's gone flat. Flat sea's never a good sign. Ask any gull.",
 "Not talking much today. Saving my voice. For screaming. On Monday.",
 "Barometer's dropping. I tapped it. It dropped more. I've stopped tapping it.",
 "Hobbs is filling sandbags. I offered to help. I sat in one.",
 "Very calm. Very still. Very suspicious.",
 "Enjoy the quiet, {me}. Bank it. Every bit of it.",
 "Even the crab's gone quiet. The crab is never quiet.",
 "Clouds on the horizon. Just a few. Big ones. Angry ones. It's fine. It's fine."];
const FTH_BILL_HOL=[
 "Stocktake. One barrel of grog, two barrels of 'grog', and a barrel I don't open. We don't talk about that barrel.",
 "Leftovers special: turkey pie, turkey soup, turkey grog. Don't ask about the grog.",
 "Quiet week. I've polished the same glass since Boxing Day. It's never been cleaner. It's lost weight.",
 "You're on holiday? Lovely. Your tab isn't. Your tab never rests.",
 "Forbidden Elegance sent a New Year card early. It's laminated. Why is it laminated."];
const FTH_BILL_CALM=[
 "Batten everything down. Then batten the battens. I've ordered extra battens.",
 "I'm hiding the good glasses in the cellar. Next to the other thing in the cellar.",
 "Quiet in here. Too quiet. Somebody say something crude. ...Fine. Forbidden Elegance. There. Better.",
 "Last calm days. Drink your grog slowly. From Monday you'll be drinking it fast."];
const FTH_PARTY=[
 ['bill',"Bar's open till the year ends. Then it's open again, because it's a new year. Loophole."],
 ['nell',"I'm writing the first headline of 2027 now. It's about Gary falling off the bar. He hasn't yet. He will."],
 ['gary',"Three gulls tonight. All of them me. One's wearing a hat."],
 ['hobbs',"Fireworks permit: approved. Fire safety officer: me. Lighting the fireworks: also me. I'm very tired."],
 ['crumb',"I've baked a cake shaped like the harbour. Gary's already eaten the lighthouse."],
 ['pike',"Resolutions on my desk by midnight, please. Neatly. In ink."],
 ['oldtom',"Sixty New Years, and every one I open the door at midnight to let the old year out. It's cold. It's tradition."],
 ['lenny',"Brought my rope. It's a party rope tonight. Same rope."],
 ['fergus',"I'll be up the lighthouse at midnight, flashing it. Festively. It's the same flash."],
 ['crab',"Out from under the jetty. One night only. Don't get used to it."],
 ['pell',"I've lent out forty party poppers. I want them all back. Popped or not."],
 ['fence',"The fizz is on me. Don't ask where it's from. It's from France. Probably."],
 ['bill',"Somebody's invited Forbidden Elegance. If she brings a camera, I'm hiding under the bar. With Gary."]];
ACT.fthParty=()=>{const nm=w=>FTH_WHO[w]||w;openModal(`<h2>The New Year's Eve party</h2><p class="muted">Everyone's at the Rusty Anchor.</p><div class="fthCards">${FTH_PARTY.map(([w,l],i)=>`<div class="fthXCard fthPartyCard" style="--r:${(i%2?1:-1)*(.5+(i%3)*.4)}deg"><b>${esc(nm(w))}</b><p>${esc(l)}</p></div>`).join('')}</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" data-act="closeModal">Happy New Year</button></div>`);try{SND.pop();}catch(e){}};
// which era is it?
const fthEra=()=>{const d=fthT();if(!d)return null;if(d>='2026-12-27'&&d<='2026-12-30')return 'hol';if(d==='2026-12-31')return 'nye';if(d>='2027-01-01'&&d<='2027-01-03')return 'calm';return null;};
{const _remE=reminder;reminder=function(){const base=_remE.apply(this,arguments);try{const era=fthEra();if(!era||!G||!S.me)return base;if(S.garyPoke&&Date.now()<S.garyPoke.until)return base;if((S.reminderIdx||0)%4===3&&base)return base;
    const pool=era==='hol'?FTH_GARY_HOL:era==='nye'?FTH_GARY_NYE:FTH_GARY_CALM;const k=(S.reminderIdx||0)+Math.floor(fthMin()/20)+(h32(fthT())>>>0)%pool.length;return fill(pool[k%pool.length],garyVars());}catch(e){}return base;};}
{const _nlE=tvNextLine;tvNextLine=function(){try{const era=fthEra();if((era==='hol'||era==='calm')&&Math.random()<.4)return tvPick(era==='hol'?FTH_BILL_HOL:FTH_BILL_CALM);}catch(e){}return _nlE.apply(this,arguments);};}
// the barometer on the card, 1 to 3 January: falling
function fthBaroHtml(){const d=fthT();const m=fthMin();const v=Math.min(.98,d==='2027-01-01'?.18:d==='2027-01-02'?.45:.66+.3*Math.min(1,m/1440));const th=Math.PI*(1-v);const nx=50-Math.cos(th)*34,ny=50-Math.sin(th)*34;
  return `<div class="fthBaro" aria-label="Barometer falling"><svg viewBox="0 0 100 58" aria-hidden="true"><path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="6" stroke-linecap="round"/><path d="M10 50 A40 40 0 0 1 30 15.4" fill="none" stroke="#E8604C" stroke-width="6" stroke-linecap="round"/><path d="M70 15.4 A40 40 0 0 1 90 50" fill="none" stroke="#7FD1C7" stroke-width="6" stroke-linecap="round"/><line x1="50" y1="50" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#F6F0E1" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#F2C462"/></svg><div><b>Barometer: falling</b><span>Stormy · Change · Fair</span></div></div>`;}
{const _cB=fthCard;fthCard=function(){const h=_cB.apply(this,arguments);try{if(h&&fthEra()==='calm'){const i=h.lastIndexOf('</div></div>');return h.slice(0,i)+fthBaroHtml()+h.slice(i);}}catch(e){}return h;};}
// New Year's Eve in the harbour: bunting and lanterns along the quay, fireworks at midnight
const FTH_FW=[];let FTH_FWT=0,FTH_FWL=0;
addLayer('world','fthNyeBunting',(c,t)=>{const cols=['#E8604C','#F2C462','#7FD1C7','#C59BEA','#3FA34D'];const y0=88,sag=6;
  c.strokeStyle='rgba(60,40,30,.7)';c.lineWidth=.4;for(let seg=0;seg<3;seg++){const xa=14+seg*100,xb=xa+96;c.beginPath();for(let k=0;k<=24;k++){const u=k/24,x=xa+(xb-xa)*u,y=y0+Math.sin(u*Math.PI)*sag;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
    for(let k=1;k<12;k++){const u=k/12,x=xa+(xb-xa)*u,y=y0+Math.sin(u*Math.PI)*sag;poly(c,[[x-2,y],[x+2,y],[x,y+3.6]],cols[(k+seg)%cols.length]);}}
  const tw=(Math.sin(t/400)+1)/2;for(let k=0;k<7;k++){const x=30+k*42,y=y0-6;disc(c,x,y,1.3,`rgba(255,214,120,${.55+.45*((k%2?tw:1-tw))})`);}},
  {z:7,scenes:['harbour'],when:()=>{try{return G&&fthT()===FTH.nye;}catch(e){return false;}}});
addLayer('fx','fthFireworks',(c,t)=>{const m=fthMin();const midnight=m>=1440,early=m>=1260&&!midnight;const dt=Math.min(60,t-(FTH_FWL||t));FTH_FWL=t;
  const gap=midnight?(fthCalm()?1400:520):4200;if((midnight||early)&&t-FTH_FWT>gap*(0.6+Math.random()*.8)){FTH_FWT=t;const x=40+Math.random()*240,y=14+Math.random()*44,col=['#F2C462','#E8604C','#7FD1C7','#C59BEA','#FFFFFF','#8FE36A'][Math.floor(Math.random()*6)];
    const n=midnight?52:28;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,sp=.026+Math.random()*.03;FTH_FW.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,col,big:1});}for(let i=0;i<10;i++)FTH_FW.push({x:x+(Math.random()-.5)*2,y:y+20+i*3,vx:0,vy:-.002,life:.35-i*.03,col:'#FFE7A0'});if(FTH_FW.length>600)FTH_FW.splice(0,FTH_FW.length-600);}
  c.save();c.globalCompositeOperation='lighter';for(let i=FTH_FW.length-1;i>=0;i--){const p=FTH_FW[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.000035*dt;p.life-=dt/1500;if(p.life<=0){FTH_FW.splice(i,1);continue;}c.globalAlpha=Math.max(0,p.life);disc(c,p.x,p.y,p.big?(1+p.life*.9):.6,p.col);if(p.big&&p.life>.5){c.globalAlpha=(p.life-.5)*.5;disc(c,p.x,p.y,3.2,p.col);}}c.restore();c.globalAlpha=1;},
  {z:25,scenes:['harbour','ship'],when:()=>{try{return G&&fthT()===FTH.nye;}catch(e){return false;}}});
// the calm: a pale still haze 1 to 3 January, then clouds roll in on the evening of the 3rd
addLayer('overlay','fthCalmSky',(c,t)=>{const d=fthT(),m=fthMin();const ext=(typeof VIEW_EXT!=='undefined')?VIEW_EXT:{top:0,bot:0,side:0};const x0=-ext.side,y0=-ext.top,w=W+ext.side*2;
  c.fillStyle='rgba(225,232,245,.10)';c.fillRect(x0,y0,w,H+ext.top+ext.bot);
  if(d==='2027-01-03'&&m>=900){const k=Math.min(1,(m-900)/480);const g=c.createLinearGradient(0,y0,0,90);g.addColorStop(0,`rgba(20,22,40,${.65*k})`);g.addColorStop(1,'rgba(20,22,40,0)');c.fillStyle=g;c.fillRect(x0,y0,w,90-y0);
    for(let i=0;i<8;i++){const cx=((i*61+t/900*(1+i%3))%(w+80))+x0-40,cy=8+(i%3)*9;for(let j=0;j<4;j++){const px=cx+(j-1.5)*11,py=cy+(j%2?-3:2),r=9+((i+j)%3)*3;const g=c.createRadialGradient(px,py,1,px,py,r);g.addColorStop(0,`rgba(44,48,72,${.7*k})`);g.addColorStop(1,'rgba(44,48,72,0)');c.fillStyle=g;c.fillRect(px-r,py-r,r*2,r*2);}}
    if(m>=1260&&Math.sin(t/170)+Math.sin(t/73)>1.85){c.fillStyle='rgba(220,228,255,.12)';c.fillRect(x0,y0,w,60);}}},
  {z:30,scenes:['harbour','ship'],when:()=>{try{return G&&fthEra()==='calm';}catch(e){return false;}}});
// the Rusty Anchor's New Year's Eve party
if(typeof drawTavern==='function'){const _dtN=drawTavern;drawTavern=function(cv,t){_dtN.apply(this,arguments);try{if(!G||fthT()!==FTH.nye)return;const c=cv.getContext('2d');c.save();c.setTransform(TVXF.s,0,0,TVXF.s,TVXF.ox,TVXF.oy);const now=performance.now(),m=fthMin(),after=m>=1440;
    const cols=['#E8604C','#F2C462','#7FD1C7','#C59BEA','#3FA34D'];c.strokeStyle='rgba(40,24,16,.8)';c.lineWidth=.4;
    [[4,100],[110,210],[216,318]].forEach(([xa,xb],si)=>{c.beginPath();for(let k=0;k<=20;k++){const u=k/20;const x=xa+(xb-xa)*u,y=16+Math.sin(u*Math.PI)*7;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();for(let k=1;k<10;k++){const u=k/10,x=xa+(xb-xa)*u,y=16+Math.sin(u*Math.PI)*7;poly(c,[[x-2.2,y],[x+2.2,y],[x,y+4]],cols[(k+si)%5]);}});
    [[16,40,'#E8604C'],[24,46,'#C59BEA'],[300,38,'#7FD1C7'],[292,46,'#F2C462']].forEach(([x,y,col],i)=>{const b=Math.sin(now/700+i)*1.4;line(c,x,y+b+6,x+(i%2?2:-2),y+30,'rgba(240,230,210,.6)',.3);ell(c,x,y+b,4.6,5.6,col);disc(c,x-1.4,y+b-2,1.1,'rgba(255,255,255,.55)');});
    R(c,186,26,96,12,'#2E1C12');R(c,187,27,94,10,'#4A2E1E');txt(c,after?'HAPPY NEW YEAR!':"NEW YEAR'S EVE",234,34.5,after?'#FFE7A0':'#F2C462',6.4,'center');
    c.save();c.globalCompositeOperation='lighter';const hue=(now/30)%360;c.fillStyle=`hsla(${hue},80%,60%,.07)`;c.fillRect(0,0,TVW,TVH);c.restore();
    if(after){for(let i=0;i<60;i++){const r=h32('cf'+i)>>>0;const q=((now/(3200+(r%1800)))+(r%1000)/1000)%1;const x=(r>>>8)%TVW+Math.sin(now/400+i)*4,y=q*TVH;R(c,x,y,1.6,1,cols[i%5]);}}
    c.restore();}catch(e){}};}

// previews with a time (&at=HH:MM) light the sky for that time too
if(FTH_PREV&&FTH_PMIN0!=null&&typeof skyPhase==='function'){const _spP=skyPhase;skyPhase=function(){try{if(G&&fthT()===FTH.day)return _spP.apply(this,arguments);const m=fthMin(),s=sunTimes();return m<s.rise-35||m>=s.set+40?'night':m<s.rise+55?'dawn':m<s.set-55?'day':'sunset';}catch(e){return _spP.apply(this,arguments);}};}
/* ============================== STAGE 3: STORM SEASON CORE (4 to 31 January) ============================== */
// the season runs 4 to 31 January; Cherry Blossom follows on 1 February
try{const se=GSEASONS.find(x=>x.id==='storm');if(se){se.start='2027-01-04';se.end='2027-01-31';se.log=true;se.name='Storm Season';se.blurb="Dark skies, lightning, heavy metal and the big grind. Beat each day's boss to unlock that day's tile in the Storm Log.";}
  const bl=GSEASONS.find(x=>x.id==='blossom');if(bl){bl.start='2027-02-01';bl.name='Cherry Blossom';bl.blurb='The storm clears. Blossom on the water and a pastel sky.';}}catch(e){}
// the storm cosmetics, won through the Storm Log
const SLOG_FROM='2027-01-04',SLOG_DAYS=28;
const slogDate=i=>{const d=new Date(SLOG_FROM+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+i);return d.toISOString().slice(0,10);};
const slogIdx=d=>Math.round((new Date(d+'T12:00:00Z')-new Date(SLOG_FROM+'T12:00:00Z'))/864e5);
const SLOG_ITEMS=[
 {id:'flag_skullbolt',name:'The Thunderbolt Flag',cat:'flag',col:'#16171D',sym:'bolt',sc:'#F2C462',day:'2027-01-04',blurb:'Ragged black, one gold thunderbolt, no apologies. For surviving the Fourth.'},
 {id:'sail_thunderhead',name:'Thunderhead Sails',cat:'sail',col:'#3A3F52',col2:'#F2C462',pat:'thunder',day:'2027-01-10',blurb:'Thundercloud canvas, torn by the wind, with a lightning bolt that flickers. The end of week one.'},
 {id:'coat_battlejacket',name:'The Battle Jacket',cat:'coat',st:'vest',col:'#1A1B20',col2:'#5E6372',day:'2027-01-14',blurb:'Sleeveless, black and covered in patches. Headbanging recommended.'},
 {id:'fig_stormcrow',name:'Storm Crow',cat:'figure',st:'stormcrow',day:'2027-01-17',blurb:'A black crow with lightning in its eyes. The end of week two.'},
 {id:'hat_lightningrod',name:'Lightning-Rod Tricorn',cat:'hat',st:'tricorn',col:'#1E2028',day:'2027-01-21',blurb:'A black tricorn. Do not stand on the bowsprit in it.'},
 {id:'fx_stormcloud',name:'Personal Storm Cloud',cat:'effect',day:'2027-01-24',blurb:'Your own little thundercloud over your ship. The end of week three.'},
 {id:'hull_stormbreaker',name:'The Stormbreaker',cat:'hull',col:'#23262F',col2:'#3A3F52',storm:true,day:'2027-01-31',blurb:'Black timbers with lightning crackling along the rail. For riding out the storm.'}];
SLOG_ITEMS.forEach(i=>{i.desc=i.blurb;i.season=2;i.earn=['slog',1,`Beat the boss on ${fmtDateLong(i.day)} to unlock it in the Storm Log`,'tile'];if(!ALL_ITEMS[i.id]){ITEMS.push(i);ALL_ITEMS[i.id]=i;}});
const SLOG_ITEM_BY_DAY=Object.fromEntries(SLOG_ITEMS.map(i=>[i.day,i]));
function slogReward(d){const i=slogIdx(d),it=SLOG_ITEM_BY_DAY[d];const sun=i%7===6;return{g:d==='2027-01-31'?1000:sun?200:60+i*5,xp:sun?300:100,item:it?it.id:null};}
const slogKey=d=>'sl27_'+d.slice(5).replace('-','');
function slogState(d){const D=G&&G.days[d];const unl=!!(D&&D.hit);const me=G.players[S.me];const today=(FTH_PREV?fthT():G.today);
  if(unl)return me&&me.claimed.has(slogKey(d))?'claimed':'ready';if(d<today)return 'lost';if(d===today)return 'today';return 'future';}
// storm cosmetics are yours once their day's boss is sunk
{const _dSL=derive;derive=function(){const g=_dSL.apply(this,arguments);try{SLOG_ITEMS.forEach(i=>{const D=g.days[i.day];const won=!!(D&&D.hit);g.P.forEach(p=>{const pl=g.players[p];if(!pl)return;if(pl.earnP)pl.earnP[i.id]=won?1:0;if(won)pl.owned[i.id]=pl.owned[i.id]||1;});});}catch(e){console.warn('slog derive',e);}return g;};}
// the Storm Log
function slogHtml(inModal){const me=G.players[S.me];let unl=0,ready=0;const tiles=[];
  for(let i=0;i<SLOG_DAYS;i++){const d=slogDate(i),st=slogState(d),rw=slogReward(d);if(st==='ready'||st==='claimed')unl++;if(st==='ready')ready++;
    const dt=new Date(d+'T12:00:00Z');const wd=dt.toLocaleDateString('en-GB',{weekday:'short'});
    const inner=rw.item?`<canvas class="icon" data-id="${rw.item}"></canvas>`:`<b>${rw.g}</b><small>${CN}</small>`;
    const boss=G.days[d]&&G.days[d].boss?G.days[d].boss.name:'';
    tiles.push(`<button type="button" class="slT ${st} ${rw.item?'cos':''} ${d==='2027-01-31'?'final':''}" data-act="slogTile" data-d="${d}" aria-label="${esc(wd+' '+dt.getUTCDate()+' January: '+({ready:'unlocked, tap to claim',claimed:'claimed',lost:'lost to the storm',today:'beat today\'s boss to unlock',future:'not yet'}[st]))}"><em>${wd} ${dt.getUTCDate()}</em>${inner}${st==='lost'?'<i class="slX" aria-hidden="true"></i>':''}${st==='claimed'?'<i class="slTick" aria-hidden="true">✓</i>':''}</button>`);}
  return `<div class="${inModal?'':'pad'}"><div class="card slog"><small class="slKick">Storm Season · 4 to 31 January</small><h2>The Storm Log</h2>
    <p class="slLead">Sink each day's boss to unlock that day's tile. Miss a day and the storm takes it.</p>
    <div class="slStat"><b>${unl}</b><span>of ${SLOG_DAYS} unlocked</span>${ready?`<button class="btn primary" data-act="slogClaimAll">Claim ${ready}</button>`:''}</div>
    <div class="slGrid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<span class="slWd">${w}</span>`).join('')}${tiles.join('')}</div>
    <p class="tiny muted slFoot">Storm cosmetics land on the 4th, 10th, 14th, 17th, 21st and 24th. The Stormbreaker hull and 1,000 doubloons are on the 31st, for riding out the storm.</p></div></div>`;}
async function slogClaim(ds){const me=G.players[S.me];const bonus={};let g=0,xp=0;ds.forEach(d=>{if(slogState(d)!=='ready')return;const rw=slogReward(d);bonus[slogKey(d)]={xp:rw.xp,g:rw.g,ts:Date.now()};g+=rw.g;xp+=rw.xp;});
  if(!Object.keys(bonus).length)return;if(FTH_PREV){toast('Preview: Storm Log rewards are only paid on the real days.');return;}
  try{await writeDay(S.me,G.today,{bonus});}catch(e){return writeFail(e);}try{SND.chest();}catch(e){}toast(`<b>Storm Log:</b> +${g} doubloons, +${xp} XP.`,'',4000);render();if(!document.getElementById('modal').hidden)ACT.slogOpen();}
ACT.slogClaimAll=()=>{const ds=[];for(let i=0;i<SLOG_DAYS;i++)ds.push(slogDate(i));slogClaim(ds);};
ACT.slogTile=d=>{const st=slogState(d.d),rw=slogReward(d.d);if(st==='ready')return slogClaim([d.d]);const it=rw.item?ALL_ITEMS[rw.item]:null;const boss=G.days[d.d]&&G.days[d.d].boss?G.days[d.d].boss.name:'that day\'s boss';
  toast(`<b>${esc(fmtDateLong(d.d))}</b> · ${it?esc(it.name)+' + ':''}${rw.g} doubloons, ${rw.xp} XP. ${st==='claimed'?'Claimed.':st==='lost'?'Lost to the storm.':st==='today'?'Sink '+esc(boss)+' today to unlock it.':'Not yet.'}`,'',4200);};
ACT.slogOpen=()=>{openModal(slogHtml(true)+`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-act="closeModal">Close</button></div>`);setTimeout(()=>document.querySelectorAll('#modal canvas.icon').forEach(cv=>{try{drawItemIcon(cv,cv.dataset.id);}catch(e){}}),0);};
// Quests: the Storm Season tab shows the Storm Log instead of a 40-tier pass
{const _stH=seasonTabHtml;seasonTabHtml=function(){try{const se=seasonAt(FTH_PREV?fthT():G.today);if(se&&se.log)return slogHtml(false);}catch(e){}return _stH.apply(this,arguments);};}
{const _unT=unclaimedTiers;unclaimedTiers=function(p,st){try{if(st&&st.se&&st.se.log)return [];}catch(e){}return _unT.apply(this,arguments);};}
// the Harbour: a Storm Season card from 5 to 31 January, and the Log on the Fourth's card
function slogCardHtml(){const d=fthT();const i=slogIdx(d);const rw=slogReward(d);const it=rw.item?ALL_ITEMS[rw.item]:null;const st=slogState(d);const boss=G.days[G.today]&&G.days[G.today].boss?G.days[G.today].boss.name:"today's boss";
  return `<div class="card slCard"><div class="slCardIn"><small class="slKick">Storm Season · day ${i+1} of ${SLOG_DAYS}</small>
    <div class="slToday">${rw.item?`<canvas class="icon" data-id="${rw.item}"></canvas>`:`<b class="slCoin">${rw.g}</b>`}<div><b>Today's tile: ${it?esc(it.name)+' + ':''}${rw.g} doubloons</b><span>${st==='ready'?'Unlocked. Claim it in the Storm Log.':st==='claimed'?'Claimed. Nice work.':'Sink '+esc(boss)+' to unlock it.'}</span></div></div>
    <button class="btn" data-act="slogOpen">Open the Storm Log</button></div></div>`;}
{const _hSL=SCREENS.harbour;SCREENS.harbour=function(){const h=_hSL.apply(this,arguments);try{const d=fthT();if(!fthSzn()||d===FTH.day)return h;const k='<div class="card today">';return h.includes(k)?h.replace(k,slogCardHtml()+k):h;}catch(e){return h;}};}
{const _cSL=fthCard;fthCard=function(){const h=_cSL.apply(this,arguments);try{if(h&&fthIsDay()){const st=slogState(FTH.day);const line=st==='ready'?'<button class="btn primary" data-act="slogOpen">Storm Log: tile 1 unlocked</button>':st==='claimed'?'<p class="fthGot">Storm Log tile 1 claimed</p>':'<p class="tiny fthLogHint">Storm Log: sink the Follow-Upocalypse to unlock tile 1, the Thunderbolt Flag.</p>';const i=h.lastIndexOf('</div></div>');return h.slice(0,i)+line+h.slice(i);}}catch(e){}return h;};}
// art: the Thunderbolt Flag, the Storm Crow, the Stormbreaker's lightning rail, a personal storm cloud
{const _dsB=drawSymbol;drawSymbol=function(c,sym,cx,cy,s,col){if(sym!=='bolt')return _dsB.apply(this,arguments);
  c.save();c.translate(cx,cy);c.scale(s*.88,s*.88);c.fillStyle=col;c.beginPath();c.moveTo(.9,-3.6);c.lineTo(-1.9,.5);c.lineTo(-.2,.5);c.lineTo(-1.3,3.8);c.lineTo(1.9,-.7);c.lineTo(.2,-.7);c.lineTo(1.6,-3.6);c.closePath();c.fill();c.restore();};}
{const _dfSC=drawFigure;drawFigure=function(c,x,y,fid){const f=it(fid);if(!f||f.st!=='stormcrow')return _dfSC.apply(this,arguments);
  ell(c,x+2,y-2.6,2.7,3,'#2A2C36');disc(c,x+3,y-4.4,2.1,'#3A3D4C');poly(c,[[x+4.6,y-4.9],[x+7.4,y-4.1],[x+4.6,y-3.3]],'#C9A23A');const on=Math.sin(performance.now()/180)>.2;disc(c,x+3.7,y-4.9,.55,on?'#FFE27A':'#C9A23A');poly(c,[[x,y-3],[x-2.8,y-6.8],[x+1.4,y-4.6]],'#2A2C36');line(c,x-2.2,y-6.4,x-.8,y-5,'#F2C462',.35);};}
{const _dsH=drawShip;drawShip=function(c,x,y,s,pl,t,opts={}){const r=_dsH.apply(this,arguments);try{const h=pl&&pl.hull&&it(pl.hull);if(!h||!h.storm)return r;const tt=performance.now();
  c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=`rgba(255,226,120,${.55+.45*Math.max(0,Math.sin(tt/120))})`;c.lineWidth=.7;c.shadowColor='rgba(255,220,120,.9)';c.shadowBlur=3;c.beginPath();
  let px=-27,py=-10.5;c.moveTo(px,py);for(let k=0;k<11;k++){px+=5;py=-10.5+((k+Math.floor(tt/140))%2?-1.3:1.1);c.lineTo(px,py);}c.stroke();c.restore();}catch(e){}return r;};}
addLayer('fx','fthStormFx',(c,t,ctx)=>{try{const pid=(ctx&&ctx.args&&ctx.args[0])||S.me;const pl=Object.assign({},(G&&G.players[pid])||{},(S.players&&S.players[pid])||{});if(pl.effect!=='fx_stormcloud')return;const x=140+Math.sin(t/2600)*8,y=24;
  c.strokeStyle='rgba(190,205,235,.55)';c.lineWidth=.6;c.beginPath();for(let i=0;i<34;i++){const q=((t/380)+i*.29)%1;const rx=x-34+(i*2.05),ry=y+10+q*110;c.moveTo(rx,ry);c.lineTo(rx-1.4,ry+5);}c.stroke();
  [[-26,4,12],[-12,-2,16],[4,-5,17],[20,0,14],[32,5,10],[-20,9,11],[14,9,12]].forEach(([dx,dy,r])=>{const g=c.createRadialGradient(x+dx,y+dy-r*.3,1,x+dx,y+dy,r);g.addColorStop(0,'#575D74');g.addColorStop(1,'#2B2F40');c.fillStyle=g;c.beginPath();c.arc(x+dx,y+dy,r,0,Math.PI*2);c.fill();});
  const z=Math.sin(t/240)+Math.sin(t/91);if(z>1.45){const k=(z-1.45)/.55;c.save();c.globalAlpha=.25*k;c.fillStyle='#E8EEFF';c.beginPath();c.arc(x,y+2,30,0,Math.PI*2);c.fill();c.restore();
    c.save();c.shadowColor='rgba(255,236,160,.95)';c.shadowBlur=6;c.strokeStyle='#FFF4C0';c.lineWidth=1.3;c.beginPath();let bx=x+((Math.floor(t/400)*7)%20)-10,by=y+12;c.moveTo(bx,by);for(let j=0;j<6;j++){bx+=(j%2?5:-5);by+=19;c.lineTo(bx,by);}c.stroke();c.restore();
    c.save();c.globalAlpha=.35*k;c.fillStyle='#FFF4C0';c.beginPath();c.ellipse(bx,by+2,10,2.4,0,0,Math.PI*2);c.fill();c.restore();}}catch(e){}},{z:18,scenes:['ship']});
{const _diSC=drawItemIcon;drawItemIcon=function(cv,id){if(id!=='fx_stormcloud')return _diSC.apply(this,arguments);cv.width=120;cv.height=120;const c=cv.getContext('2d');c.setTransform(3,0,0,3,0,0);
  const g=c.createLinearGradient(0,0,0,40);g.addColorStop(0,'#1B1E2C');g.addColorStop(1,'#2E3346');c.fillStyle=g;c.fillRect(0,0,40,40);
  [[12,15,7],[20,12,8],[28,15,6]].forEach(([x,y,r])=>disc(c,x,y,r,'#4A4F63'));c.strokeStyle='#FFE27A';c.lineWidth=1.4;c.beginPath();c.moveTo(21,18);c.lineTo(17,26);c.lineTo(22,26);c.lineTo(18,35);c.stroke();
  c.strokeStyle='rgba(190,205,235,.7)';c.lineWidth=.6;for(let i=0;i<6;i++){c.beginPath();c.moveTo(9+i*4,22);c.lineTo(8+i*4,26);c.stroke();}};}
/* ---------- the storm cosmetics, made properly cool ---------- */
// The Thunderbolt Flag: a ragged black flag, torn at the fly, with a glowing gold bolt
{const _dFB=drawFlag;drawFlag=function(c,x,y,fid,t,w=12,h=8){if(fid!=='flag_skullbolt')return _dFB.apply(this,arguments);try{
  const n=8,wd=(typeof wind==='function'?wind(t):1);const wv=i=>Math.sin(t/200-i*.85)*(.3+i/n*1.1)*wd+(i/n)*(1.2-wd)*1.6;c.save();
  c.beginPath();c.moveTo(x,y);for(let i=1;i<=n;i++)c.lineTo(x+w*i/n,y+wv(i));const ex=x+w,ey=y+wv(n);
  [[-.2,0],[-1.6,h*.14],[-.3,h*.28],[-2.2,h*.44],[-.6,h*.58],[-1.9,h*.74],[-.4,h*.88],[-1.2,h]].forEach(([dx,dy])=>c.lineTo(ex+dx,ey+dy));
  for(let i=n;i>=0;i--)c.lineTo(x+w*i/n,y+h+wv(i));c.closePath();const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#2A2C35');g.addColorStop(1,'#0F1015');c.fillStyle=g;c.fill();
  c.strokeStyle='rgba(242,196,98,.55)';c.lineWidth=Math.max(.25,h*.04);c.beginPath();c.moveTo(x,y+h*.08);for(let i=1;i<=n;i++)c.lineTo(x+w*i/n-(i===n?1.2:0),y+h*.08+wv(i));c.stroke();
  disc(c,x+w*.78,y+h*.78+wv(6),h*.07,'rgba(0,0,0,.6)');
  const fl=Math.max(.35,Math.sin(t/90))*(Math.sin(t/700)>-.3?1:.5);c.shadowColor=`rgba(255,214,90,${fl})`;c.shadowBlur=h*.5*fl;
  drawSymbol(c,'bolt',x+w*.46,y+h*.5+wv(n/2),h/7.4,fl>.8?'#FFE27A':'#F2C462');c.restore();}catch(e){c.restore();}};}
// Thunderhead Sails: storm cloud canvas, torn, with a flickering bolt
if(typeof SAIL_PATS!=='undefined')SAIL_PATS.thunder=(c,s,x,y,w,h,t,mark,billow)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#252937');g.addColorStop(.55,'#3A3F52');g.addColorStop(1,'#4B5168');c.fillStyle=g;c.fillRect(x-4,y-2,w+8,h+4);
  for(let i=0;i<6;i++){const px=x+(i+.3)*w/5.4,py=y+h*.08+(i%2)*h*.05;const r=w*.16;const rg=c.createRadialGradient(px,py,0,px,py,r);rg.addColorStop(0,'rgba(20,22,32,.75)');rg.addColorStop(1,'rgba(20,22,32,0)');c.fillStyle=rg;c.fillRect(px-r,py-r,r*2,r*2);}
  c.strokeStyle='rgba(15,16,22,.85)';c.lineWidth=Math.max(.4,w*.018);[[.18,.78,.1],[.7,.86,.08],[.42,.92,.06]].forEach(([u,v,l])=>{c.beginPath();c.moveTo(x+w*u,y+h*v);c.lineTo(x+w*(u+l*.4),y+h*(v-l));c.lineTo(x+w*(u+l*.8),y+h*(v-l*.3));c.stroke();});
  const fl=Math.max(.3,Math.sin(t/110+x))*(Math.sin(t/900+x)>-.4?1:.45);const cx=x+w/2+(billow||0)*.3,cy=y+h*.52;c.save();c.shadowColor=`rgba(255,214,90,${fl})`;c.shadowBlur=Math.min(w,h)*.18*fl;
  const sc=Math.min(w,h)/(mark?7.5:11);c.fillStyle=fl>.8?'#FFE27A':(s.col2||'#F2C462');c.beginPath();c.moveTo(cx+1.2*sc,cy-3.6*sc);c.lineTo(cx-1.8*sc,cy+.6*sc);c.lineTo(cx-.1*sc,cy+.6*sc);c.lineTo(cx-1.4*sc,cy+4*sc);c.lineTo(cx+2.1*sc,cy-.7*sc);c.lineTo(cx+.3*sc,cy-.7*sc);c.lineTo(cx+1.9*sc,cy-3.6*sc);c.closePath();c.fill();c.restore();};
// The Battle Jacket: studs, patches and a skull on the tee
if(typeof CP_COAT!=='undefined'&&CP_COAT.vest){const _cv=CP_COAT.vest;CP_COAT.vest=function(c,o,L){_cv.apply(this,arguments);if(!o||o.id!=='coat_battlejacket')return;try{cpClipT(c,()=>{
  drawSymbol(c,'skull',0,-23,1.15,'#D8D2C4');
  for(let i=0;i<5;i++){disc(c,-13.6+i*2.3,-31.4,.75,'#C9D2DC');disc(c,13.6-i*2.3,-31.4,.75,'#C9D2DC');disc(c,-13.8+i*2.3,-31.6,.3,'#FFFFFF');disc(c,13.4-i*2.3,-31.6,.3,'#FFFFFF');}
  R(c,-13.4,-26.4,7.4,5.6,'#B33A3A');R(c,-12.8,-25.8,6.2,4.4,'#D9485F');line(c,-12.2,-24.8,-7.4,-22.4,'#F4EFE4',.6);line(c,-12.2,-22.4,-7.4,-24.8,'#F4EFE4',.6);
  R(c,6.4,-27.6,7,7,'#1E1F25');c.fillStyle='#F2C462';c.beginPath();c.moveTo(10.6,-27);c.lineTo(7.8,-23.2);c.lineTo(9.6,-23.2);c.lineTo(8.4,-21.2);c.lineTo(11.6,-24.8);c.lineTo(9.9,-24.8);c.lineTo(11.4,-27);c.closePath();c.fill();
  disc(c,-10,-15,2.6,'#E8E2D4');disc(c,-10,-15,1.5,'#1E1F25');disc(c,9.4,-14.6,2.4,'#7A56A8');disc(c,9.4,-14.6,1.1,'#C59BEA');
  for(let i=0;i<6;i++){line(c,-3.2+(i%2)*.4,-30+i*3.6,-2.2+(i%2)*.4,-30+i*3.6,'#C9D2DC',.5);line(c,3.2-(i%2)*.4,-30+i*3.6,2.2-(i%2)*.4,-30+i*3.6,'#C9D2DC',.5);}});}catch(e){}};}
// Lightning-Rod Tricorn: a crackling rod on top
if(typeof CP_HAT!=='undefined'&&CP_HAT.tricorn){const _ct=CP_HAT.tricorn;CP_HAT.tricorn=function(c,h,t){_ct.apply(this,arguments);if(!h||h.id!=='hat_lightningrod')return;try{t=t||performance.now();
  c.beginPath();c.moveTo(-28,-51);c.quadraticCurveTo(0,-58.2,28,-51);c.strokeStyle='#F2C462';c.lineWidth=1.6;c.stroke();
  R(c,-1.1,-92,2.2,20,'#8A95A3');R(c,-.4,-92,.8,20,'#C9D2DC');disc(c,0,-93.5,3,'#C9D2DC');disc(c,-.9,-94.4,1,'#FFFFFF');
  const on=Math.sin(t/70)+Math.sin(t/190)>.6;if(on){c.save();c.shadowColor='rgba(255,226,120,.9)';c.shadowBlur=6;c.strokeStyle='#FFE27A';c.lineWidth=1.1;
    for(let k=0;k<3;k++){const a=-Math.PI/2+(k-1)*1.1+Math.sin(t/60+k)*.3;let px=Math.cos(a)*3,py=-93.5+Math.sin(a)*3;c.beginPath();c.moveTo(px,py);for(let j=0;j<3;j++){px+=Math.cos(a)*3+(j%2?2:-2);py+=Math.sin(a)*3;c.lineTo(px,py);}c.stroke();}c.restore();}}catch(e){}};}
// Storm Crow: wings spread, eyes glowing, sparks
{const _dfSC2=drawFigure;drawFigure=function(c,x,y,fid){const f=it(fid);if(!f||f.st!=='stormcrow')return _dfSC2.apply(this,arguments);const t=performance.now();
  const fl=Math.sin(t/600)*.4;poly(c,[[x+.6,y-3.6],[x-3.6,y-9.4+fl],[x-1.6,y-8.8+fl],[x-4.6,y-7.4+fl],[x-1.2,y-6.4],[x-3.4,y-5],[x+.4,y-4.6]],'#1E2028');
  ell(c,x+2,y-2.6,2.8,3.1,'#2A2C36');disc(c,x+3.2,y-4.6,2.2,'#343746');poly(c,[[x+5,y-5.2],[x+8.2,y-4.4],[x+5,y-3.4]],'#C9A23A');
  poly(c,[[x+2.6,y-2.4],[x-1,y-7.6+fl*.6],[x+.6,y-7.2+fl*.6],[x-1.6,y-5.8+fl*.6],[x+1.8,y-4]],'#262833');
  const on=Math.sin(t/160)>.1;disc(c,x+4,y-5.1,.7,on?'#FFE27A':'#C9A23A');if(on){c.save();c.globalAlpha=.5;disc(c,x+4,y-5.1,1.6,'#FFE27A');c.restore();}
  if(Math.sin(t/120)+Math.sin(t/53)>1.6){line(c,x+4.6,y-5.4,x+6.2,y-7.2,'#FFE27A',.4);line(c,x+6.2,y-7.2,x+5.6,y-8.4,'#FFE27A',.4);}};}
// Stormbreaker: arcs of lightning jump along the rail
{const _dsH2=drawShip;drawShip=function(c,x,y,s,pl,t,opts={}){const r=_dsH2.apply(this,arguments);try{const h=pl&&pl.hull&&it(pl.hull);if(!h||!h.storm)return r;const tt=performance.now();const ph=Math.floor(tt/260);
  if((ph%3)!==2){c.save();c.translate(x,y);c.scale(s,s);c.shadowColor='rgba(255,226,120,.95)';c.shadowBlur=4;c.strokeStyle='#FFF2B0';c.lineWidth=.6;
    const a=-24+((ph*37)%34),b=a+8+((ph*13)%10);c.beginPath();c.moveTo(a,-11);const steps=5;for(let k=1;k<=steps;k++){const u=k/steps;c.lineTo(a+(b-a)*u,-11-Math.sin(u*Math.PI)*5+((k+ph)%2?1.2:-1.2));}c.stroke();
    disc(c,a,-11,.9,'#FFE27A');disc(c,b,-11,.9,'#FFE27A');c.restore();}}catch(e){}return r;};}
// the small captain: the lightning rod and the jacket's studs show up there too
{const _dkSL=drawKeeper;drawKeeper=function(c,x,y,pid,pl,t,opts={}){const r=_dkSL.apply(this,arguments);try{if(opts.chicken||!pl)return r;const tt=performance.now();
  if(pl.hat==='hat_lightningrod'){R(c,x+3.7,y-4.6,.6,3,'#8A95A3');disc(c,x+4,y-5,.8,'#C9D2DC');R(c,x-.8,y+1.9,9.6,.45,'#F2C462');
    if(Math.sin(tt/70)+Math.sin(tt/190)>.6){line(c,x+4.6,y-5.2,x+5.8,y-6.1,'#FFE27A',.32);line(c,x+3.4,y-5.2,x+2.3,y-6.1,'#FFE27A',.32);}}
  if(pl.coat==='coat_battlejacket'){[[x+1.1,y+6.4],[x+1.6,y+6.1],[x+6.4,y+6.1],[x+6.9,y+6.4]].forEach(([sx,sy])=>disc(c,sx,sy,.28,'#C9D2DC'));R(c,x+.9,y+8.9,.9,.9,'#D9485F');R(c,x+6.3,y+8.9,.9,.9,'#F2C462');}}catch(e){}return r;};}

/* ---------- THERE IS NO LIGHT: light mode is refused all Storm Season, with escalating heckles ---------- */
const FTH_NOLIGHT=[
 ['gary',"THERE IS NO LIGHT. THERE IS ONLY THE GRIND."],
 ['bill',"Light mode? The storm ate the sun. I watched. It didn't even chew."],
 ['hobbs',"Harbour regulation thirteen: no light until the target's sunk. I wrote it this morning."],
 ['nell',"I mend nets in the dark. You can type in the dark. Stop whining."],
 ['lenny',"I control the only light in Funnal Cove. I've switched it off. On purpose. For you."],
 ['fergus',"Fish don't need light. Fish just bite. Be the fish. Bite the inbox."],
 ['crumb',"I've turned the bakery lights off. Out of solidarity. And spite."],
 ['pike',"Detention. Dark detention. Write 'I will not ask for light' a hundred times. In DMs."],
 ['oldtom',"I died in a storm like this. Didn't ask for light then either."],
 ['crab',"(snaps the light switch clean in half)"],
 ['pell',"Light mode's sold out. Had one. Somebody bought it in 1987."],
 ['fence',"Light's contraband this month. I'm not even dealing it. Too hot to handle."],
 ['gary',"The sun didn't set. I took it out. With my bare wings."],
 ['bill',"You want light? Set fire to your excuses. That'll glow for days."],
 ['hobbs',"Every press of that button costs a sandbag. I'm out of sandbags. I'll use you."],
 ['nell',"The light's gone. Like my patience. Like my cardigan."],
 ['lenny',"Lighthouse is dark. Captains don't need it. Captains ARE the light."],
 ['fergus',"No light. No mercy. No refunds."],
 ['crumb',"No light means the ovens glow brighter. So should your work rate."],
 ['pike',"Light is a privilege. Earn it back one DM at a time."],
 ['oldtom',"The dark is where the deals are. Ask any ghost."],
 ['crab',"(clicks in the dark. Menacingly.)"],
 ['pell',"I can do you a candle. Forty doubloons. It's already gone out."],
 ['fence',"I can get you light. Stolen. From the sun. It wants it back."],
 ['gary',"Light mode is surrender. We do not surrender. Back to the inbox."],
 ['bill',"Press that again and I'm switching your grog to milk. Warm milk."]];
const FTH_NOLIGHT_MAD=["STOP. TOUCHING. THE SUN BUTTON.","You woke the storm. Hope you're happy.","THE STORM DOES NOT NEGOTIATE.","I WILL PERSONALLY EAT THAT BUTTON.","Fine. Here's your light. (It's lightning.)"];
let FTH_NL=0,FTH_NLT=0,FTH_NLI=Math.floor(Math.random()*26);
function fthNoLight(){const now=Date.now();if(now-FTH_NLT>60000)FTH_NL=0;FTH_NLT=now;FTH_NL++;
  let who,line;if(FTH_NL>=3){who='gary';line=FTH_NOLIGHT_MAD[Math.min(FTH_NOLIGHT_MAD.length-1,FTH_NL-3)];}else{const q=FTH_NOLIGHT[(FTH_NLI++)%FTH_NOLIGHT.length];who=q[0];line=q[1];}
  toast(`<b>${esc(FTH_WHO[who]||who)}:</b> ${esc(line)}`,'joke',4200);try{VOX.say(who,line);}catch(e){}
  const b=document.getElementById('themeBtn');if(b){b.classList.remove('fthNo');void b.offsetWidth;b.classList.add('fthNo');}
  if(FTH_NL>=3)try{fthStrikeNow(FTH_NL>=5?3:1);}catch(e){}}
if(typeof hcSwitch==='function'){const _hcS=hcSwitch;hcSwitch=function(){try{if(G&&fthSzn()&&!fthBroken())return fthNoLight();}catch(e){}return _hcS.apply(this,arguments);};}
{const _hcSet=ACT.hcSet;if(_hcSet)ACT.hcSet=d=>{try{if(G&&fthSzn()&&!fthBroken()&&d&&d.v==='light')return fthNoLight();}catch(e){}return _hcSet(d);};}

/* ============================== STAGE 4: storm bosses through January ==============================
   Mon the Inbox Hydra, Tue Lord Ghosting, Wed Lady Drizzle, Thu the Gatekeeper Gale, Fri the Riff Leviathan,
   Sat Grumblesquall, Sun the Widow's Fog, and the Thunder Serpent on Sunday 31 January. A rare whale or kraken day still breaks through. */
let FTH_BKR=1; // hit points left (0-1) for the boss being drawn, so the Hydra can grow heads
{const _dbk=drawBossKit;drawBossKit=function(c,boss,bx,by,r,ratio){FTH_BKR=(ratio==null||isNaN(ratio))?1:Math.max(0,Math.min(1,ratio));return _dbk.apply(this,arguments);};}
if(typeof BK_ACC!=='undefined'){
  // the Hydra: two heads to start, two more each time a third of it goes
  BK_ACC.hydraheads=(c,a)=>{const n=2+2*Math.min(2,Math.floor((1-FTH_BKR)*3));for(let i=0;i<n;i++){const q=n===1?.5:i/(n-1);const ang=Math.PI*(1.12+q*.76);const sw=Math.sin(a.t/380+i*1.7)*a.r*.08;
      const sx=a.bx+Math.cos(ang)*a.r*.45,sy=a.by+Math.sin(ang)*a.r*.25,hx=a.bx+Math.cos(ang)*a.r*(1.25+(i%2)*.15)+sw,hy=a.by+Math.sin(ang)*a.r*(1.05+(i%2)*.12);
      c.strokeStyle=bkShade(a.col,-.12);c.lineWidth=a.r*.2;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo((sx+hx)/2+sw,(sy+hy)/2-a.r*.15,hx,hy);c.stroke();
      const hr=a.r*.24;ell(c,hx,hy,hr*1.1,hr*.9,a.col);ell(c,hx,hy+hr*.35,hr*.7,hr*.3,bkShade(a.col,.3));
      [-1,1].forEach(s=>{disc(c,hx+s*hr*.42,hy-hr*.18,hr*.24,'#FFFFFF');disc(c,hx+s*hr*.38,hy-hr*.12,hr*.12,'#2A2530');c.strokeStyle='#2A2530';c.lineWidth=hr*.12;c.beginPath();c.moveTo(hx+s*hr*.7,hy-hr*.55);c.lineTo(hx+s*hr*.15,hy-hr*.4);c.stroke();});
      ell(c,hx,hy+hr*.42,hr*.42,hr*.2,'#2A2530');
      if(i%2===0){const ew=hr*.9,eh=hr*.6,ex=hx-ew/2,ey=hy+hr*.35;c.fillStyle='#FBF7EC';c.fillRect(ex,ey,ew,eh);c.strokeStyle='#B5761F';c.lineWidth=hr*.08;c.strokeRect(ex,ey,ew,eh);c.beginPath();c.moveTo(ex,ey);c.lineTo(hx,ey+eh*.55);c.lineTo(ex+ew,ey);c.stroke();}}};
  // an unread badge that keeps counting
  BK_ACC.unread=(c,a)=>{const x=a.bx+a.r*.72,y=a.by-a.r*.58,rr0=a.r*.24;disc(c,x,y,rr0,'#D9363E');c.strokeStyle='#FFFFFF';c.lineWidth=a.r*.04;c.beginPath();c.arc(x,y,rr0,0,TAU);c.stroke();
    const n=FTH_BKR>.66?'12':FTH_BKR>.33?'48':'99+';c.fillStyle='#FFFFFF';c.font=`700 ${a.r*(n.length>2?.17:.22)}px system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(n,x,y+a.r*.01);};
  // Lord Ghosting: a top hat, two blue ticks, and "typing..." that never sends
  BK_ACC.tophat=(c,a)=>{const x=a.hx+a.hr*.08,y=a.hy+a.hr*.1;c.save();c.translate(x,y);c.rotate(.12);ell(c,0,0,a.hr*.62,a.hr*.14,'#24222C');c.fillStyle='#24222C';c.fillRect(-a.hr*.38,-a.hr*.85,a.hr*.76,a.hr*.85);c.fillStyle='#7A4FB0';c.fillRect(-a.hr*.38,-a.hr*.28,a.hr*.76,a.hr*.15);c.restore();};
  BK_ACC.seenticks=(c,a)=>{const x=a.bx+a.r*1.05,y=a.by-a.r*.95;const ph=(a.t%5200)/5200;
    c.strokeStyle='#4FB3F0';c.lineWidth=a.r*.07;c.lineCap='round';c.lineJoin='round';[0,a.r*.16].forEach(dx=>{c.beginPath();c.moveTo(x+dx-a.r*.14,y);c.lineTo(x+dx-a.r*.05,y+a.r*.1);c.lineTo(x+dx+a.r*.12,y-a.r*.12);c.stroke();});
    if(ph>.35&&ph<.75){const bx=x-a.r*.05,by=y+a.r*.38;rr(c,bx-a.r*.3,by-a.r*.13,a.r*.6,a.r*.26,a.r*.13,'rgba(240,242,248,.92)');for(let i=0;i<3;i++)disc(c,bx-a.r*.15+i*a.r*.15,by-Math.max(0,Math.sin(a.t/150-i))*a.r*.05,a.r*.045,'#6A6F80');}};
  // the Gatekeeper Gale: a headset, and gusts that blow you back out of reception
  BK_ACC.headset=(c,a)=>{c.strokeStyle='#2A2C36';c.lineWidth=a.fr*.12;c.lineCap='round';c.beginPath();c.arc(a.fx,a.fy-a.fr*.05,a.fr*.98,Math.PI*1.08,Math.PI*1.92);c.stroke();
    [-1,1].forEach(s=>ell(c,a.fx+s*a.fr*.95,a.fy-a.fr*.02,a.fr*.18,a.fr*.26,'#2A2C36'));c.lineWidth=a.fr*.07;c.beginPath();c.moveTo(a.fx+a.fr*.95,a.fy+a.fr*.15);c.quadraticCurveTo(a.fx+a.fr*.85,a.fy+a.fr*.65,a.fx+a.fr*.3,a.fy+a.fr*.62);c.stroke();disc(c,a.fx+a.fr*.27,a.fy+a.fr*.62,a.fr*.1,'#D9363E');};
  BK_ACC.gusts=(c,a)=>{c.strokeStyle='rgba(225,236,252,.8)';c.lineWidth=a.r*.07;c.lineCap='round';for(let i=0;i<4;i++){const ang=a.t/650+i*1.57;const d=a.r*(1.12+.08*Math.sin(a.t/300+i));const x=a.bx+Math.cos(ang)*d,y=a.by+Math.sin(ang)*d*.7;c.beginPath();c.arc(x,y,a.r*.16,ang,ang+4.2);c.stroke();}};
  // the Riff Leviathan: headbangs in time, a Flying V, notes everywhere
  BK_ACC.headbang=(c,a)=>{const ph=(a.t/430)%1;const ang=ph<.22?ph/.22*.24:.24*(1-(ph-.22)/.78);const px=a.bx,py=a.by+a.r*.7;c.translate(px,py);c.rotate(ang);c.translate(-px,-py);};
  BK_ACC.flyingv=(c,a)=>{c.save();c.translate(a.fx-a.r*.75,a.fy+a.r*.7);c.rotate(-.4);const s=a.r*1.05;
    c.fillStyle='#F4EEDC';c.beginPath();c.moveTo(-s*.15,0);c.lineTo(-s*.85,-s*.32);c.lineTo(-s*.78,-s*.12);c.lineTo(-s*.35,0);c.lineTo(-s*.78,s*.12);c.lineTo(-s*.85,s*.32);c.closePath();c.fill();
    c.strokeStyle='#C8323A';c.lineWidth=s*.04;c.stroke();c.fillStyle='#3A2A22';c.fillRect(-s*.2,-s*.045,s*1.05,s*.09);poly(c,[[s*.85,-s*.07],[s*1.05,-s*.1],[s*1.05,s*.1],[s*.85,s*.07]],'#24222C');
    c.strokeStyle='rgba(240,230,200,.8)';c.lineWidth=s*.008;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(-s*.6,k*s*.025);c.lineTo(s*.9,k*s*.025);c.stroke();}c.restore();};
  BK_ACC.notes=(c,a)=>{for(let i=0;i<3;i++){const q=((a.t/1600)+i/3)%1;const x=a.bx+a.r*(.6+q*.7)+Math.sin(q*9+i)*a.r*.1,y=a.by-a.r*(.4+q*1.1);c.globalAlpha=1-q;c.fillStyle='#F2C462';c.strokeStyle='#F2C462';c.lineWidth=a.r*.035;
    ell(c,x,y,a.r*.07,a.r*.05,'#F2C462',-.4);c.beginPath();c.moveTo(x+a.r*.06,y);c.lineTo(x+a.r*.06,y-a.r*.26);c.lineTo(x+a.r*.16,y-a.r*.2);c.stroke();c.globalAlpha=1;}};
  Object.assign(BK_BEHIND,{hydraheads:1,gusts:1,headbang:1});Object.assign(BK_HEAD,{tophat:1,headset:1});}
const FTH_SB=(id,name,title,weak,type,kit,lines,bio)=>({id,name,title,fam:'season',weak,type,col:kit.col,eye:'#3F3A30',kit,lines,sig:[lines.start,lines.p50,lines.dead],bio,stormSeason:true});
const FTH_STORM_BOSSES=[
  FTH_SB('inboxhydra','The Inbox Hydra','Every Reply Grows Two More','resp','serpent',{body:'blob',col:'#4E6A8A',col2:'#9DB6D3',pat:'scales',eyes:2,eyeStyle:'angry',mouth:'fangs',acc:['hydraheads','unread'],mood:'angry'},
    {start:"Reply to one of us and two more turn up. That's just how inboxes work, sweetheart.",p75:"You answered one! Now there's THREE of us asking 'any update?'",p50:"Stop clearing us! We're UNREAD for a REASON!",p25:"Mark us as read... please... just mark us as read...",dead:"Inbox... zero... I'd heard of it... never thought I'd see it..."},
    'Enjoys: "just circling back", reply-all, copying in everyone. Dislikes: filters, the archive button, inbox zero. Last seen: growing a head called "Re: Re: Fwd: Quick question".'),
  FTH_SB('lordghosting','Lord Ghosting','Reads Everything, Replies Never','chaser','storm',{body:'jelly',col:'#D9DEEA',col2:'#F4F6FA',eyes:2,eyeStyle:'sleepy',mouth:'smirk',acc:['chains','seenticks','tophat'],mood:'smug',floats:true},
    {start:"Seen. Seen. Seen. I've read every message you've ever sent, darling. Lovely work. No.",p75:"A follow-up? How... persistent. I'll read it later. Then not reply.",p50:"Stop chasing me! I was going to get back to you! Eventually! Never!",p25:"Fine, I'm typing... I'm typing... ...I've stopped typing.",dead:"Very well. Consider yourself... replied to. (He vanishes without saying goodbye.)"},
    "Enjoys: two blue ticks, 'typing...' then nothing, reading on the lock screen so it doesn't count. Dislikes: follow-ups, being chased. Last seen: online. Not replying."),
  FTH_SB('gatekeepergale','The Gatekeeper Gale','Will Not Put You Through','early','storm',{body:'blob',col:'#7C8CA8',col2:'#B9C6DA',eyes:2,eyeStyle:'specs',mouth:'pout',acc:['gusts','headset'],mood:'smug',floats:true},
    {start:"Good morning, Gatekeeper Gale speaking. What's it regarding? Hold, please. Forever.",p75:"She's in a meeting. She's always in a meeting. The meeting is me.",p50:"Can you send it over in an email? To an inbox I'll delete? Lovely.",p25:"Fine! I'll put you through! (Transfers you to the hold music.)",dead:"Putting you through now... to the decision maker... I hate this job..."},
    "Enjoys: hold music, 'what's it regarding?', blowing calendars sideways. Dislikes: people who ring before ten, people who know the boss's first name. Last seen: telling a lighthouse it had the wrong number."),
  FTH_SB('riffleviathan','The Riff Leviathan','Headbangs The Tide','team','serpent',{body:'eel',col:'#5A4A78',col2:'#D23B44',eyes:2,eyeStyle:'angry',mouth:'fangs',acc:['headbang','flyingv','notes','spikes'],mood:'angry'},
    {start:"ARE YOU READY TO ROCK, HARBOUR?! I SAID ARE YOU READY TO... (headbangs a fishing boat in half)",p75:"THAT WAS OUT OF TIME! From the top! ONE, TWO, THREE, FOUR!",p50:"You broke a string! Do you know how hard it is to find a bass string at sea?!",p25:"One more song... one more song... the encore... THE ENCORE...",dead:"Thank you, Funnal Cove, you've been... (feedback squeal) ...goodnight..."},
    "Enjoys: double kick drums, Flying Vs, headbanging the tide in and out. Dislikes: ballads, turning it down, Lady Drizzle's acoustic set. Last seen: crowd-surfing on a pod of very confused dolphins."),
  FTH_SB('thunderserpent','The Thunder Serpent','Heart Of The Storm','stub','serpent',{body:'eel',col:'#3A5688',col2:'#F2C462',eyes:3,eyeStyle:'angry',mouth:'fangs',acc:['raincurtain','bolts','spikes','crown'],mood:'angry'},
    {start:"I am the storm. I have been the storm all month. Did you think it would just... stop?",p75:"Every DM you fire is a sandbag on my lightning. STOP SANDBAGGING ME.",p50:"The clouds are... thinning? NO. Not the sun. Anything but the sun.",p25:"Is that... blossom? Who ordered BLOSSOM? It's still JANUARY.",dead:"The storm... breaks... Tell the cherry trees... they win this one..."},
    "Enjoys: lightning, the whole of January, being worse than the Fourth. Dislikes: February, blossom, sunshine, Hobbs's sandbags. Last seen: coiled round the lighthouse, sulking at Lenny."),
];
try{if(typeof ALL_BOSSES!=='undefined')FTH_STORM_BOSSES.forEach(b=>ALL_BOSSES[b.id]=b);}catch(e){}
const FTH_STORM_DOW=['mondaymist','inboxhydra','lordghosting','drizzle','gatekeepergale','riffleviathan','grumble']; // Sunday first
function fthStormBoss(date){if(!date||date<'2027-01-05'||date>'2027-01-31')return null;if(date==='2027-01-31')return ALL_BOSSES.thunderserpent;
  const id=FTH_STORM_DOW[new Date(date+'T12:00:00Z').getUTCDay()];return ALL_BOSSES[id]||null;}
{const _bfS=bossFor;bossFor=function(date){try{let d=date;if(FTH_PREV&&FTH_PDAY>FTH.day&&date===L().date)d=FTH_PDAY;
  const sb=fthStormBoss(d);if(sb){const base=_bfS.call(this,d);if(base&&base.rare&&d!=='2027-01-31')return base;return sb;}}catch(e){}return _bfS.apply(this,arguments);};}

/* ============================== STAGE 4: a month of storm dialogue ============================== */
// Bill in the Anchor, all Storm Season (still crude, Forbidden Elegance still cropping up)
const FTH_BILL_STORM=["Jukebox is on eleven. I don't know how. The dial only goes to six.","Storm took the pub sign. It's on the church now. Church is called the Rusty Anchor. Vicar's thrilled.",
 "Headbanged to the jukebox earlier. Put my back out. Worth it.","Forbidden Elegance left us a review. Five stars. 'Very thorough.' I don't know what Gary did and I'm not asking.",
 "Grog's watered down tonight. Not by me. By the roof.","If you're going to cry about the storm, cry into the grog. Saves me topping it up.",
 "Someone asked for a cocktail. Gave them rain in a glass with a little umbrella. Six doubloons.","Gary's been in the bin again. Not hiding. Storm-proofing himself. Smells worse than the storm.",
 "Forbidden Elegance asked about our 'after-dark rates'. I said love, after dark it's the same price, you just can't see Gary.","Heavy metal and a hurricane. Best month this pub's had since the Kraken's stag do.",
 "My chest hair's standing up. That's either the lightning or the curry.","The storm's loud, but have you heard Hobbs snore? That's the real weather warning.",
 "Somebody DM'd the Inbox Hydra. Now it's in my cellar asking for an update. Wants to 'circle back'.","Lord Ghosting sat in the corner all night. Read the whole menu. Ordered nothing. Classic.",
 "Lost my eyebrows to a lightning bolt. Grew back a different colour. Distinguished, I'd call it.","The Gatekeeper Gale came in and wouldn't let anyone through to the toilets. Worst Thursday of my life.",
 "The Riff Leviathan tipped a pint over the amp. Lights went out. Best gig I've ever heard.","I'm not saying I'm drunk. I'm saying the floor's doing the storm too.",
 "Stormy nights I lock the till and open the rum. That's the business plan.","Forbidden Elegance sent a photographer round to 'capture the pub's character'. He captured Gary. Gary's still not right.","Grog's free for anyone who sinks the boss before noon. War rations.","I've barricaded the bar with kegs. Nobody gets through. Except customers. And the storm. Mostly the storm.","Sharpened the bottle opener. Don't ask why. It's January.","Battle stations: me at the taps, Gary on the roof, Hobbs crying in the cellar.","This pub's survived nine storms, two fires and a hen do. It'll survive January.","Anyone who taps out before five buys a round. War tax.","Forbidden Elegance asked if we've got a 'war room'. I said love, we've got a back room, and it smells of war.","Painted my face for battle. It's mostly beetroot. Still terrifying.","The storm wants the harbour. It'll have to get through me first, and I've had six pints.","Put a cannon behind the bar. Not for the storm. For the next person who orders a mocktail.","Raise your tankards. Tonight we drink. Tomorrow we DM. Then we drink again."];
{const _nlS=tvNextLine;tvNextLine=function(){try{if(G&&fthSzn()&&fthT()>FTH.day&&Math.random()<.5)return tvPick(FTH_BILL_STORM);}catch(e){}return _nlS.apply(this,arguments);};}
// Funnal Cove: word on the street turns stormy
const FTH_TOWN_STORM={
 crumb:["Bread won't rise in this weather. Neither will Bill. Not before noon, anyway.","Storm loaves. Heavy enough to anchor a dinghy. Delicious, mind.","I baked a cake shaped like the Thunder Serpent. It's in the bin. The real one looked at it funny.","Two buns: one for you and one for the gull that's about to take it.","Keep your strength up, captains. Extra butter in everything this month. For morale.","War bread. Dense enough to stop a cannonball. I've tested it on Bill.","A hundred buns for the troops. Ninety-nine for the captains, one for Gary, who'll steal the other ninety-nine.","Flour on my face like war paint. Let the storm come.","Rolling pin's by the door. Anything with tentacles gets it."],
 hobbs:["Harbour's closed. Harbour's open. Harbour's closed. Make your mind up, sea.","I tied everything down. Then I tied myself down. Then I needed the loo.","Sandbag count this morning: four hundred and twelve. Sandbag count after lunch: Gary's sat on one.","Small craft warning. Large craft warning. Medium craft, you're on your own.","The tide came in sideways today. I've written it in the log. Nobody believes the log.","Harbour's on a war footing. Sandbags up, flags down, kettle on.","I've drawn a battle plan of the harbour. It's mostly arrows pointing at the Anchor.","Every rope tied twice. Every captain fed. We hold the line.","If the Thunder Serpent wants this harbour, it can book an appointment like everyone else."],
 nell:["These nets are more hole than net now. Like my patience.","Caught a lightning bolt in a net once. Never again. Hair stood up for a week.","The wind took my washing to the next cove. Somebody's wearing my cardigan. I want it back.","I told Lord Ghosting he could keep his letters. He read that and didn't reply. Of course.","Mending nets in a storm is like answering emails in January. There's always one more hole.","Nets doubled. Hooks sharpened. If the Hydra comes close, it's getting mended. Permanently.","I've stitched NO SURRENDER into every net in the harbour.","My needle's seen more battles than the navy. Bring it on.","Knit one, purl one, fight everything."],
 lenny:["Light's on. Wind's on. My nerves are on.","Saw something huge with a guitar out by the rocks. Told myself it was a whale. A rocking whale.","I talk to the lamp in storms. It doesn't answer. Best listener in Funnal Cove.","Three hundred steps up, three hundred down, every hour. Best legs in the county.","If the light goes out, ring the bell. If the bell's gone, shout. If you're gone, I'll write it in the log.","Light's on full beam. If it's a monster, it's getting blinded. If it's a ship, sorry.","Three hundred steps, and I run them now. Training for war.","Foghorn's set to 'battle'. It's just louder. Much louder.","The lighthouse is a watchtower now. I see everything. I fear nothing. Mostly."],
 fergus:["Fresh fish! Some of it's still flying.","Storm cod, captain. Angrier than regular cod. Same price.","Haddock's off. Not bad, just off. Blew off the stall ten minutes ago.","Sold a mackerel to the Inbox Hydra. Every head wanted one. Best morning I've had.","The sea's giving everything back in this weather. I've had three boots and a bicycle.","Every fish on this stall went down fighting. Respect them. Buy them.","Gutting knife's sharp, captain. For the fish. Mostly for the fish.","Haddock for the troops! Free for anyone who's sunk a boss today.","I've armoured the stall. It's mostly crab shells. Crab's furious."],
 pike:["Class is cancelled. The class is in Norway. The wind took the classroom.","Lesson of the day: thunder is the sky disagreeing with itself.","Homework this month: survive January. Extra credit for doing it in style.","Someone's written METAL on the blackboard in lightning. I'll be having words.","Today we're learning about storms by standing in one. It's called fieldwork.","Today's lesson: war. Homework: win it.","Spelling's cancelled. We're doing battle formations instead.","Sit up straight. Eyes forward. Send the DM. Dismissed.","The class has drawn up a war plan. It's in crayon, but it's thorough."],
 oldtom:["Storm like this, the dead get chatty. Sit down, I've got stories.","Last storm this big we lost a mast, three hats and a man called Derek. Derek turned up in Cornwall.","I don't feel the cold. Perks of being dead. I do feel the damp. That's just Funnal Cove.","When the serpent comes on the last day, aim for the eyes. All three of them.","Dead two hundred years and still ready for a scrap.","Sharpen your cutlass, wet your whistle, send your DMs. That's how we did it in my day. Minus the DMs.","Ghosts don't flinch. Neither should you.","I've told the other ghosts. They're coming too."],
 crab:["(clacks at the rain)","(hides under a bucket, then decides the bucket is the enemy)","(holds up a tiny sign: NO)","(goes sideways, at speed, away from the thunder)","(raises both claws. Ready.)","(has painted a skull on its shell)","(marches sideways, straight at the storm)","(snaps twice. That means war.)"]};
const FTH_PIER_STORM=["Is it me or is the sea louder this year?","I swear that cloud just headbanged.","Someone's left the jukebox on at the Anchor. You can hear it in the next town.","My umbrella's in the lighthouse. I am not.","They say the storm breaks on the last day of January. They say a lot of things.","Was that thunder or Bill laughing?","Is it me, or is the whole town armed?","Someone's turned the bandstand into a cannon battery.","Mrs Crumb's got a rolling pin out and she isn't baking."];
const FTH_TOWN_WHO={crumb:'Mrs Crumb, the baker',hobbs:'Hobbs, the harbourmaster',nell:'Nell, who mends the nets',lenny:'Lenny, the lighthouse keeper',fergus:'Fergus, the fishmonger',pike:'Miss Pike, the schoolteacher',oldtom:"Old Tom's ghost",crab:'Crab'};
{const _thS=townHtml;townHtml=function(){try{if(G&&fthSzn()){const d=fthT();const day=dlDay(d);const keys=Object.keys(FTH_TOWN_STORM);const who=dlPerm(keys.length,'fthtown'+day).slice(0,3).map(i=>keys[i]);
  const quotes=[{n:'Overheard by the pier',q:dlPick(FTH_PIER_STORM,'fthpier',0,1,d)}].concat(who.map((k,i)=>({n:FTH_TOWN_WHO[k],q:dlPick(FTH_TOWN_STORM[k],'fthtown.'+k,i,1,d)})));
  return `<div class="card townTalk"><h3>Word on the street <small class="fthTownTag">Storm Season</small></h3>${quotes.map((x,i)=>`<div class="ttRow" style="--d:${i*80}ms"><p>"${esc(x.q)}"</p><small>${esc(x.n)}</small></div>`).join('')}</div>`;}}catch(e){}return _thS.apply(this,arguments);};}
// the fence at the Black Market
const FTH_FENCE_STORM=["Stolen lightning, captain. Bottled it myself. Don't shake it.","Storm's good for business. Nobody can see what I'm carrying.","Waterproof map. Only slightly soggy. Shows the way to the Thunder Serpent. Or to Wales.","Got a Flying V off a very angry sea serpent. No refunds. It might want it back.","Keep your voice down. The Gatekeeper Gale's listening, and it doesn't put anyone through.","Battle-grade lightning rods. Ex-navy. Ex-very-angry-navy.","Cutlasses, half price. A bit bendy. Like your excuses.","War's good for business. Pick a side. Pick mine."];
{const _bmS=bmSay;bmSay=function(salt){try{if(G&&fthSzn()&&S.bmSalt&&h32(String(salt)+'fth')%2===0)return FTH_FENCE_STORM[h32(String(salt))%FTH_FENCE_STORM.length];}catch(e){}return _bmS.apply(this,arguments);};}
// one special line a day on the Harbour's Storm Season card, from whoever's turn it is
const FTH_STORM_DAY={
 '2027-01-10':["oldtom","Sunday. In my day we rested on Sundays, then went to war on Mondays. Sharpen up."],
 '2027-01-11':["gary","The Inbox Hydra's back. I bit a head off. Two grew back. I'll bite those too. I'll bite them ALL."],
 '2027-01-12':["pike","Today's spelling test: W-A-R. You'll be marked on how many DMs you send while spelling it."],
 '2027-01-13':["fergus","Fish of the day: whatever I caught with my bare hands this morning. It put up a fight. So should you."],
 '2027-01-14':["bill","Halfway through the week. I'm toasting it with a war cry. And a grog."],
 '2027-01-15':["pell","Battle armour, captain. Made it from an old kettle. Stops nearly anything."],
 '2027-01-16':["crab","(has sharpened both claws on the harbour wall. Crab is ready.)"],
 '2027-01-17':["fence","Crate of lightning rods, ex-navy. Point them at the sky and dare it."],
 '2027-01-18':["hobbs","Third Monday of the storm. The barometer's broken. I'm not. Hold the line."],
 '2027-01-19':["nell","Lord Ghosting read my letter and didn't reply. So I'm going round. With my knitting needles."],
 '2027-01-20':["crumb","The ovens are the front line. Nobody goes hungry in this war."],
 '2027-01-21':["lenny","The lighthouse has swayed towards France. France has been warned."],
 '2027-01-22':["bill","Forbidden Elegance rang asking if we do 'discreet'. I said love, there's a war on, nothing's discreet any more. Ask Hobbs."],
 '2027-01-23':["oldtom","Saturday storms are the fiercest. Good. I've been bored for two hundred years."],
 '2027-01-24':["fergus","Week four. The fish have joined our side. They're furious too."],
 '2027-01-25':["gary","Final week. Smell that? That's victory. Or chips. Either way, we're having it."],
 '2027-01-26':["pike","The class wrote war poems. Every one ends 'and then we sent the DM'. Correct."],
 '2027-01-27':["crab","(holds up a tiny flag with a skull on it. Crab has chosen war.)"],
 '2027-01-28':["hobbs","The barometer says the end is near. The barometer's a coward. We fight to the last day."],
 '2027-01-29':["pell","Last-chance war sale! Everything must go. Mostly to the front line."],
 '2027-01-30':["bill","Thunder Serpent tomorrow. Biggest fight this harbour's ever seen. Good grog's on ice for after."],
 '2027-01-31':["lenny","It's coiled round my lighthouse. All hands. Sink it, and the sun comes back."],
 '2027-01-05':["bill","Day two of the war. Bar's barricaded, grog's rationed, I've never been happier."],
 '2027-01-06':["hobbs","The sandbags are late. Doesn't matter. I'll hold the harbour wall myself if I have to."],
 '2027-01-07':["nell","Forty nets mended. Every one's a weapon now. Let the Hydra try us."],
 '2027-01-08':["lenny","The Riff Leviathan's out there. I've aimed the lighthouse at it. Full beam. Let's see it headbang through that."],
 '2027-01-09':["crumb","War buns, half price. Hard enough to sink a dinghy. Fuel for the fight."]};
{const _slC=slogCardHtml;slogCardHtml=function(){const h=_slC.apply(this,arguments);try{const x=FTH_STORM_DAY[fthT()];if(!x)return h;const k='<div class="slToday">';
  const line=`<p class="fthSay slSay"><b>${esc(FTH_WHO[x[0]]||x[0])}:</b> ${x[1].startsWith('(')?esc(x[1]):'"'+esc(x[1])+'"'}</p>`;return h.replace(k,line+k);}catch(e){return h;}};}

/* ============================== STAGE 4: the Salty Herald, a storm headline every day ============================== */
Object.assign(FTH_HEAD,{
 '2027-01-06':'STORM SEASON, DAY THREE: GULLS NOW FLYING BACKWARDS ON PURPOSE',
 '2027-01-07':'LORD GHOSTING READ OUR LAST EDITION. HAS NOT REPLIED',
 '2027-01-08':'HOBBS RUNS OUT OF SANDBAGS, STARTS SANDBAGGING THE SANDBAGS',
 '2027-01-09':'RIFF LEVIATHAN PLAYS THE HARBOUR. NOISE COMPLAINTS RECEIVED FROM THE SEA',
 '2027-01-10':'WEEKEND FORECAST: WET, WILD, THEN WETTER',
 '2027-01-11':'WEEK TWO OF THE STORM: TOWN STOPS SAYING "IT CAN\'T LAST"',
 '2027-01-12':'INBOX HYDRA NOW HAS MORE HEADS THAN THE TOWN COUNCIL',
 '2027-01-13':'MRS CRUMB\'S BUNS DECLARED STRUCTURAL. USED TO HOLD DOWN ROOF',
 '2027-01-14':'LENNY THE LIGHTHOUSE KEEPER: "I HAVE SEEN THINGS. MOSTLY RAIN"',
 '2027-01-15':'GATEKEEPER GALE BLOWS CALENDARS INTO THE NEXT PARISH',
 '2027-01-16':'HALFWAY THROUGH THE STORM. HALFWAY THROUGH THE GROG',
 '2027-01-17':'FORBIDDEN ELEGANCE ENQUIRY RETURNS. BILL ASKED TO LEAVE THE ROOM',
 '2027-01-18':'MONDAY. STORM. HYDRA. IN THAT ORDER',
 '2027-01-19':'FERGUS SELLS FISH THAT FLEW IN THROUGH THE WINDOW. "FRESHEST YET"',
 '2027-01-20':'MISS PIKE CANCELS GEOGRAPHY: "THE MAP KEEPS BLOWING AWAY"',
 '2027-01-21':'MIDWEEK LULL LASTS FOUR MINUTES. TOWN ENJOYS ALL FOUR',
 '2027-01-22':'OLD TOM\'S GHOST: "WORST STORM SINCE 1803. I SHOULD KNOW"',
 '2027-01-23':'CRAB FILES COMPLAINT ABOUT BEING USED AS A PAPERWEIGHT',
 '2027-01-24':'NELL\'S NETS CATCH TWO FISH, A DECKCHAIR AND A FOLLOW-UP',
 '2027-01-25':'ONE WEEK OF STORM LEFT, SAYS BAROMETER. BAROMETER LIES',
 '2027-01-26':'PELL OFFERS STORM INSURANCE ON A NAPKIN. NAPKIN BLOWS AWAY',
 '2027-01-27':'GARY TRIES TO FLY TO WORK. ARRIVES ON THURSDAY',
 '2027-01-28':'TODAY\'S HEADLINE BLEW AWAY BEFORE PRINTING. THIS IS A SPARE',
 '2027-01-29':'THUNDER SERPENT SPOTTED COILED ROUND THE LIGHTHOUSE. LENNY "FINE"',
 '2027-01-30':'LAST WEEKEND OF THE STORM: TOWN BRACES FOR THE BIG ONE',
 '2027-01-31':'FINAL DAY OF THE STORM. THE SERPENT IS HERE. HOLD ON TO YOUR HATS'});

/* ---------- every voyage sails through the storm in Storm Season: Lock In voyages and monster hunts both go to the Thunder Coast ---------- */
if(typeof envNow==='function'){const _enS=envNow;envNow=function(){const r=_enS.apply(this,arguments);try{if(r&&G&&fthWild()&&ENV_BY.storm){ENVST.a=ENV_BY.storm;ENVST.b=ENV_BY.storm;ENVST.fade=0;
  if(ENVST.shownId!=='storm'){ENVST.shownId='storm';ENVST.shownAt=performance.now();ENVST.rareNote=false;}}}catch(e){}return r;};}

/* ---------- Storm Season ambience: soft rain and a slow, gusting wind under everything (game sound on; quieter while the jukebox plays) ---------- */
const FTHAMB={on:false,g:null,nodes:[],stopAt:0};
function fthAmbLevel(){const jb=document.getElementById('fthSpot');const jbOn=jb&&!jb.classList.contains('muted')&&FTH_YTM!==true;return jbOn?.07:.14;}
function fthAmbStart(){const ac=fthAC();if(!ac||FTHAMB.on||ac.state!=='running')return;FTHAMB.on=true;
  const master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
  const len=Math.floor(ac.sampleRate*6),wb=ac.createBuffer(1,len,ac.sampleRate),wd=wb.getChannelData(0);for(let i=0;i<len;i++)wd[i]=Math.random()*2-1;
  // rain: white noise, the harsh top and the boomy bottom taken out, with a slow wobble so it isn't a flat hiss
  const rain=ac.createBufferSource();rain.buffer=wb;rain.loop=true;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=1100;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;
  const rg=ac.createGain();rg.gain.value=.42;const rl=ac.createOscillator();rl.frequency.value=.05;const rlg=ac.createGain();rlg.gain.value=.12;rl.connect(rlg);rlg.connect(rg.gain);
  rain.connect(hp);hp.connect(lp);lp.connect(rg);rg.connect(master);
  // wind: the same noise slowed right down through a narrow band that drifts, with gusts
  const wind=ac.createBufferSource();wind.buffer=wb;wind.loop=true;wind.playbackRate.value=.35;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=1.1;
  const wg=ac.createGain();wg.gain.value=.9;const l1=ac.createOscillator();l1.frequency.value=.061;const l1g=ac.createGain();l1g.gain.value=170;l1.connect(l1g);l1g.connect(bp.frequency);
  const l2=ac.createOscillator();l2.frequency.value=.097;const l2g=ac.createGain();l2g.gain.value=.5;l2.connect(l2g);l2g.connect(wg.gain);
  wind.connect(bp);bp.connect(wg);wg.connect(master);
  const t0=ac.currentTime;rain.start(t0);wind.start(t0,2.1);rl.start(t0);l1.start(t0);l2.start(t0);
  FTHAMB.g=master;FTHAMB.nodes=[rain,wind,rl,l1,l2];master.gain.setTargetAtTime(fthAmbLevel(),t0,2.5);}
function fthAmbStop(){if(!FTHAMB.on)return;FTHAMB.on=false;const ac=fthAC();const g=FTHAMB.g,nodes=FTHAMB.nodes;FTHAMB.g=null;FTHAMB.nodes=[];
  try{g.gain.setTargetAtTime(0,ac.currentTime,.6);}catch(e){}setTimeout(()=>{nodes.forEach(n=>{try{n.stop();}catch(e){}});try{g.disconnect();}catch(e){}},3500);}
setInterval(()=>{try{const want=G&&S.me&&fthWild()&&S.sound!==false&&!document.hidden;
  if(want&&!FTHAMB.on)fthAmbStart();else if(!want&&FTHAMB.on)fthAmbStop();
  else if(FTHAMB.on&&FTHAMB.g){const ac=fthAC();FTHAMB.g.gain.setTargetAtTime(fthAmbLevel(),ac.currentTime,1.2);}}catch(e){}},1000);
// browsers keep sound locked until the first tap; wake the audio then so the rain can start
['pointerdown','keydown','touchstart'].forEach(k=>addEventListener(k,()=>{try{if(G&&fthSzn()&&S.sound!==false)fthAC();}catch(e){}},{capture:true,passive:true}));

/* ============================== STAGE 5: weekly events and riding out the storm ============================== */
/* ---------- the weekly storm boss: one for each week of Storm Season ---------- */
const FTH_WEEKLY={'2027-01-04':{id:'blackgale',name:'The Black Gale'},'2027-01-11':{id:'hailarmada',name:'The Hailstorm Armada'},'2027-01-18':{id:'maelstrom',name:'The Maelstrom'},'2027-01-25':{id:'eyewall',name:'The Eye Wall'}};
{const _dWk=derive;derive=function(){const g=_dWk.apply(this,arguments);try{const W=g&&g.weeks;if(W){for(const k in W)if(FTH_WEEKLY[k])W[k].boss=FTH_WEEKLY[k];
  if(FTH_PREV&&fthSzn()){const real=W[weekStart(g.today||G.today)];const pk=weekStart(FTH_PDAY);if(real&&FTH_WEEKLY[pk])real.boss=FTH_WEEKLY[pk];}}}catch(e){}return g;};}

/* ---------- Eye of the Storm Wednesday: 1pm to 2pm the storm stops, and that hour is the Golden Tide (double XP and doubloons) ---------- */
{const _gF=goldenFor;goldenFor=function(date){try{if(date>='2027-01-05'&&date<='2027-01-31'&&new Date(date+'T12:00:00Z').getUTCDay()===3)return {start:780,end:840,eye:true};}catch(e){}return _gF.apply(this,arguments);};}
let FTH_EYE_SHOWN=null;
// the game's own Golden Tide banner becomes the Eye's on those Wednesdays; previews show it themselves
{const _bnE=banner;banner=function(title,sub){try{if(title==='GOLDEN TIDE'&&fthSzn()&&fthWday()===3){title='EYE OF THE STORM';sub='One calm hour. Double XP and doubloons until 2pm.';}}catch(e){}return _bnE.call(this,title,sub);};}
setInterval(()=>{try{if(!G||!S.me||!FTH_PREV)return;if(fthEye()){const k=fthT();if(FTH_EYE_SHOWN!==k){FTH_EYE_SHOWN=k;banner('EYE OF THE STORM','One calm hour. Double XP and doubloons until 2pm.');try{SND.horn&&SND.horn();}catch(e){}}}}catch(e){}},1000);
// on Eye days, the Harbour calls the Golden Tide by its storm name
{const _hEye=SCREENS.harbour;SCREENS.harbour=function(){let h=_hEye.apply(this,arguments);try{if(fthSzn()&&fthWday()===3)h=h.replace(/A surprise 25 minutes of double XP and doubloons\.\s*/g,'One calm hour of double XP and doubloons, 1pm to 2pm. ').replace(/Time revealed at \d\d:\d\d\.?/g,'').replace(/GOLDEN TIDE: everything scores double!/g,'EYE OF THE STORM: everything scores double!').replace(/Golden [Tt]ide/g,'Eye of the Storm').replace(/Tide passed/g,'Eye passed');}catch(e){}return h;};}

/* ---------- Thrash Friday: from 5pm on Fridays the Anchor turns metal ---------- */
function fthThrash(){try{return fthSzn()&&fthWday()===5&&fthMin()>=1020&&!fthBroken();}catch(e){return false;}}
if(typeof DRINKS!=='undefined'&&!DRINK_BY.dk_stormgrog){DRINKS.push({id:'dk_stormgrog',name:'Storm Grog',kind:'party',price:0,glass:'mug',col:'#3E4F72',desc:'Poured on Thrash Friday. Black rum, rainwater and a bad decision. On the house.'});DRINK_BY.dk_stormgrog=DRINKS[DRINKS.length-1];}
const fthGrogTaken=()=>{try{return tvDayHas(S.me,x=>x.onhouse==='thrash_'+fthT());}catch(e){return false;}};
ACT.fthGrog=async()=>{if(!fthThrash()||fthGrogTaken())return;if(FTH_PREV){toast('Preview of Thrash Friday: the real Storm Grog is poured on Friday nights in January.','',3800);tvSetLine("One Storm Grog. Pretend. It's a preview.",'');return;}
  try{await writeDay(S.me,G.today,{spend:{[uid()]:{item:'tv_dk_stormgrog',cost:0,onhouse:'thrash_'+fthT(),ts:Date.now()}}});tvSpends._c={};SND.coin();
    tvSetLine(tvPick(["One Storm Grog, on the house. Drink it before it drinks you.","Storm Grog! Black rum, rainwater and a bad decision. Cheers, captain.","On me. Thrash Friday rules. Don't spill it on the cat."]),'');TVS.next=Date.now()+20000;TVS.cheerT=Date.now();render();}catch(e){writeFail(e);}};
ACT.fthThrashJb=()=>{if(!document.getElementById('fthSpot'))fthSpotOpen(false);setTimeout(()=>{fthYT('seekTo',[fthTrack().st||0,true]);fthYT('unMute');fthYT('setVolume',[Math.max(70,fthJbVol())]);fthYT('playVideo');const d=document.getElementById('fthSpot');if(d)d.classList.remove('muted');FTH_YTM=false;},400);
  tvSetLine(tvPick(["LOUDER!","That's it! Crank it! Somebody hold Hobbs's hat!","Now THAT'S a Friday."]),'');};
function fthThrashCard(){const tr=fthTrack();if(!fthThrash()){if(!(fthSzn()&&fthWday()===5&&!fthBroken()))return '';
    return `<div class="card fthThrash soon"><small>Tonight at the Anchor</small><h3>Thrash Friday, from 5pm</h3><p>The Anchor turns metal tonight. ${esc(tr.t)} on the jukebox, everyone headbanging and one Storm Grog on the house.</p></div>`;}
  return `<div class="card fthThrash"><small>Tonight at the Anchor</small><h3>THRASH FRIDAY</h3><p>The Anchor's turned metal. Tonight's track is ${esc(tr.t)} by ${esc(tr.a)}. Everyone's headbanging. Even the cat.</p>
   <div class="row">${fthGrogTaken()?`<span class="okTag">You're holding a Storm Grog</span>`:`<button class="btn primary" data-act="fthGrog">Pour my free Storm Grog</button>`}<button class="btn" data-act="fthThrashJb">Crank the jukebox</button></div></div>`;}
{const _tvT=SCREENS.tavern;SCREENS.tavern=function(){let h=_tvT.apply(this,arguments);try{const c=fthThrashCard();if(c){const k='<div class="card tvGames">';h=h.includes(k)?h.replace(k,c+k):h;}}catch(e){}return h;};}
// everyone headbangs: Bill, the captains, the cat
let FTH_TVDRAW=false;
const fthBang=t=>{const ph=(t/420)%1;return ph<.2?ph/.2:1-(ph-.2)/.8;};
{const _dtT=drawTavern;drawTavern=function(cv,t){FTH_TVDRAW=true;try{_dtT.apply(this,arguments);}finally{FTH_TVDRAW=false;}
  try{if(!G||!fthThrash()||typeof TVXF==='undefined')return;const c=cv.getContext('2d');c.save();c.setTransform(TVXF.s,0,0,TVXF.s,TVXF.ox,TVXF.oy);c.globalCompositeOperation='lighter';
    // stage lights sweeping from the ceiling, and a strobe on the beat
    [['255,60,70',60],['140,90,255',160],['255,200,80',260]].forEach(([col,x0],i)=>{const a=Math.sin(t/(900+i*230)+i*2)*.6;const g=c.createLinearGradient(x0,0,x0+Math.sin(a)*140,170);g.addColorStop(0,`rgba(${col},.32)`);g.addColorStop(1,`rgba(${col},0)`);
      c.fillStyle=g;c.beginPath();c.moveTo(x0-3,0);c.lineTo(x0+3,0);c.lineTo(x0+Math.sin(a)*150+30,175);c.lineTo(x0+Math.sin(a)*150-30,175);c.closePath();c.fill();});
    const b=fthBang(t);if(b>.92&&!fthCalm()){c.fillStyle='rgba(255,255,255,.07)';c.fillRect(0,0,320,180);}c.restore();}catch(e){}};}
const fthBangWrap=(fn,pivotY)=>function(c,x,y,...rest){if(!FTH_TVDRAW||!fthThrash()||fthCalm())return fn.apply(this,arguments);const t=performance.now();const a=fthBang(t)*.22;
  c.save();c.translate(x,y+pivotY);c.rotate(a);c.translate(-x,-(y+pivotY));try{return fn.apply(this,arguments);}finally{c.restore();}};
if(typeof drawBill==='function')drawBill=fthBangWrap(drawBill,40);
if(typeof drawCat==='function')drawCat=fthBangWrap(drawCat,0);
if(typeof drawKeeper==='function')drawKeeper=fthBangWrap(drawKeeper,0);
const FTH_BILL_THRASH=["THRASH FRIDAY! If your neck doesn't hurt tomorrow, you did it wrong.","I've taken the darts down. Too dangerous with all the headbanging. Hobbs nearly lost an ear.","No requests. The jukebox plays what the storm wants.","Storm Grog's on me. Your hearing's on you.","Forbidden Elegance rang to book a table for Thrash Friday. I said love, we don't do tables, we do mosh pits.","The cat's been headbanging since five. Somebody check on the cat.","Gary's crowd-surfing. Nobody's catching him. He's fine. He's a bird."];
{const _nlT=tvNextLine;tvNextLine=function(){try{if(G&&fthThrash()&&Math.random()<.6)return tvPick(FTH_BILL_THRASH);}catch(e){}return _nlT.apply(this,arguments);};}

/* ---------- the Harbour's Storm Season card says what this week has in store ---------- */
{const _slW=slogCardHtml;slogCardHtml=function(){let h=_slW.apply(this,arguments);try{const wd=fthWday(),m=fthMin();let x='';
  if(wd===3)x=fthEye()?'<b>The eye is overhead.</b> Double XP and doubloons until 2pm. Make it count.':m<780?'<b>Eye of the Storm today, 1pm to 2pm:</b> one calm hour of double XP and doubloons.':'The eye has passed. The storm is back.';
  else if(wd===5)x=fthThrash()?'<b>Thrash Friday is on at the Anchor.</b> Free Storm Grog.':'<b>Thrash Friday tonight</b> at the Anchor from 5pm. Free Storm Grog.';
  const W=G.weeks&&G.weeks[weekStart(G.today)];if(W&&W.boss&&FTH_WEEKLY[weekStart(fthT())])x+=(x?'<br>':'')+`This week's storm boss: <b>${esc(W.boss.name)}</b>${W.done?', sunk.':`, ${fmtN(Math.max(0,W.hp-W.dmg))} HP to go.`}`;
  if(x){const k='<button class="btn" data-act="slogOpen">';h=h.replace(k,`<p class="slWeek">${x}</p>`+k);}}catch(e){}return h;};}

/* ---------- 31 January: sink the Thunder Serpent and the storm breaks ---------- */
const FTH_GARY_BROKE=["We did it. We rode out the storm. I'm not crying, it's rain. There's no rain. I'm crying.","The sun's out. I'd forgotten what it looked like. It's very bright. I don't like it. I love it.","Blossom? In January? We earned that blossom.","Thunder Serpent: sunk. Storm: broken. Gary: emotional.","Thirty days of war, and we're still here. Now. February. Same again, but prettier."];
{const _glB=garyLine;garyLine=function(cat,seed,extra){try{if(G&&fthBroken())return fill(FTH_GARY_BROKE[(h32(String(seed))>>>0)%FTH_GARY_BROKE.length],garyVars(extra));}catch(e){}return _glB.apply(this,arguments);};}
{const _rmB=reminder;reminder=function(){const base=_rmB.apply(this,arguments);try{if(G&&S.me&&fthBroken()&&!(S.garyPoke&&Date.now()<S.garyPoke.until))return FTH_GARY_BROKE[((S.reminderIdx||0)+Math.floor(L().min/20))%FTH_GARY_BROKE.length];}catch(e){}return base;};}
// cherry blossom drifting over the harbour once the storm breaks
addLayer('overlay','fthBlossom',(c,t)=>{const w=(typeof W!=='undefined'?W:300),h=(typeof H!=='undefined'?H:200);const ext=(typeof VIEW_EXT!=='undefined')?VIEW_EXT:{top:0,bot:0,side:0};
  const n=fthCalm()?10:34;for(let i=0;i<n;i++){const r=h32('bl'+i)>>>0;const sp=.012+(r%100)/9000;const q=((t*sp/100)+(r%1000)/1000)%1;const x=((r>>>8)%1000)/1000*(w+ext.side*2)-ext.side+Math.sin(t/900+i)*12+q*40;const y=q*(h+ext.top+ext.bot)-ext.top;
    c.save();c.translate(x,y);c.rotate(t/700+i);c.globalAlpha=.85;ell(c,0,0,2.2,1.3,i%3?'#F7B6CF':'#FFD6E4');c.restore();}},
  {z:41,scenes:['harbour','ship','islet','focus','voyage'],when:()=>{try{return G&&fthBroken();}catch(e){return false;}}});
function fthStormRecapHtml(){const from='2027-01-04',to='2027-01-31';const ds=[];for(let d=from;d<=to&&d<=G.today;d=addDays(d,1))if(G.days[d])ds.push(G.days[d]);
  const team=ds.reduce((a,D)=>a+(D.team||0),0),sunk=ds.filter(D=>D.target>0&&D.team>=D.target).length;const kinds=k=>(G.evs||[]).filter(e=>e.k===k&&e.date>=from&&e.date<=to).length;
  let tiles=0;try{for(let d=from;d<=to;d=addDays(d,1))if(slogState(d)==='claimed')tiles++;}catch(e){}
  let kit=0;try{const pl=G.players[S.me];kit=SLOG_ITEMS.filter(i=>pl&&pl.owned&&pl.owned[i.id]).length;}catch(e){}
  const per=G.P.map(p=>{const dm=ds.reduce((a,D)=>a+(D.p[p]?.d||0),0);const best=ds.reduce((a,D)=>Math.max(a,D.p[p]?.d||0),0);return{p,dm,best};});
  return `<div class="fthRecap"><small class="slKick">Storm Season · 4 to 31 January</small><h2>You rode out the storm</h2><p class="muted">The Thunder Serpent is sunk, the clouds have broken and there's blossom on the wind. February is Cherry Blossom.</p>
   <div class="recapGrid"><div><b class="num">${fmtN(team)}</b><small>crew DMs</small></div><div><b class="num">${sunk}</b><small>storm bosses sunk</small></div><div><b class="num">${tiles}/28</b><small>Storm Log tiles</small></div><div><b class="num">${kinds('r')}</b><small>responses</small></div><div><b class="num">${kinds('m')}</b><small>meetings</small></div><div><b class="num">${kinds('c')}</b><small>clients</small></div></div>
   <div class="recapPlayers">${per.map(x=>`<div><b>${esc(pname(x.p))}</b><small>${fmtN(x.dm)} DMs · best day ${x.best}</small></div>`).join('')}</div>
   <p class="tiny muted">${kit} of ${SLOG_ITEMS.length} storm cosmetics in your locker.${FTH_PREV?' (Preview: these are your real numbers so far, not January\'s.)':''}</p>
   <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" data-act="closeModal">Onwards to the blossom</button></div></div>`;}
ACT.fthRecap=()=>openModal(fthStormRecapHtml());
let FTH_BROKE_SHOWN=false;
setInterval(()=>{try{if(!G||!S.me||!fthBroken()||FTH_BROKE_SHOWN)return;const k='fth_broke_'+S.me+(FTH_PREV?'_prev':'');FTH_BROKE_SHOWN=true;if(!FTH_PREV&&localStorage.getItem(k))return;
  try{localStorage.setItem(k,'1');if(!FTH_PREV)localStorage.setItem('hl_recap_storm','1');}catch(e){}
  banner('THE STORM BREAKS','The Thunder Serpent is sunk. Blossom on the wind.');try{fthAmbStop();}catch(e){}setTimeout(()=>{try{if(!$('#modal')||$('#modal').hidden)openModal(fthStormRecapHtml());}catch(e){}},3200);}catch(e){}},1500);
// once it's broken, the Storm Season card becomes the recap card
{const _slB=slogCardHtml;slogCardHtml=function(){const h=_slB.apply(this,arguments);try{if(!fthBroken())return h;
  return `<div class="card slCard broken"><div class="slCardIn"><small class="slKick">Storm Season · over</small><p class="fthSay slSay"><b>Lenny:</b> "Kettle's on. You did it."</p><h3>The storm has broken</h3><p>The Thunder Serpent is sunk. Cherry Blossom starts tomorrow.</p><div class="row"><button class="btn primary" data-act="fthRecap">See the Storm Season recap</button><button class="btn" data-act="slogOpen">Open the Storm Log</button></div></div></div>`;}catch(e){return h;}};}
Object.assign(FTH_HEAD,{'2027-02-01':'THE STORM IS OVER. BLOSSOM SPOTTED ON THE PIER. GARY "NOT CRYING"'});

/* ============================== The Sunday Storm Report: the Herald's Sunday special in Storm Season ============================== */
const FTH_REVIEW=["{L} sent {N} fewer DMs than {W} this week. I've seen more effort from the cat, and the cat's been asleep since Tuesday.",
 "One star for {L}. Turned up, sat down, sent the odd DM, ordered a lemonade. Would not recommend.",
 "{L}: all hat, no cannon. {N} DMs behind. Next round's on you, and I'm watering it down.",
 "I've reviewed {L}'s week. It was short, mostly blank and smelled faintly of excuses. Like Gary's diary.",
 "{L} lost to {W} by {N}. In this pub we call that a sinking. At sea we call it lunch.",
 "{L}, love. {N} behind. Forbidden Elegance has sent more messages than you this week, and they're a photographer.",
 "Barnacle Bill's verdict on {L}: sharpen up, wake up, DM up. Two stars, and one of those is for turning up."];
function fthStormReport(){const day=fthT();if(!fthSzn()||fthWday()!==0||day===FTH.day)return '';
  // the week Monday to Saturday (a preview shows this week so far, from the real logs)
  const from=FTH_PREV?weekStart(G.today):weekStart(addDays(day,-1)),to=FTH_PREV?G.today:addDays(day,-1);const dates=[];for(let d=from;d<=to;d=addDays(d,1))dates.push(d);
  const per=G.P.map(p=>({p,n:dates.reduce((a,d)=>a+((G.days[d]&&G.days[d].p[p]&&G.days[d].p[p].d)||0),0)})).sort((a,b)=>b.n-a.n);
  const team=dates.reduce((a,d)=>a+((G.days[d]&&G.days[d].team)||0),0),hit=dates.filter(d=>{const D=G.days[d];return D&&D.target>0&&D.team>=D.target;}).length;
  let best=null;dates.forEach(d=>{const D=G.days[d];if(D&&D.team&&(!best||D.team>best.n))best={d,n:D.team};});
  const W=G.weeks&&G.weeks[from];const wb=FTH_WEEKLY[weekStart(addDays(day,-1))]||(W&&W.boss);
  let rev;if(!per.length||per[0].n===0)rev="Nobody sent a thing all week. I've given the Storm Report to the cat to review. The cat gave it no stars and sat on it.";
  else if(per.length>1&&per[0].n===per[per.length-1].n)rev="Dead heat. Exactly the same, both of you. I'm reviewing you together: one star each, for being boring.";
  else{const L=per[per.length-1],Wn=per[0];rev=FTH_REVIEW[(h32(from+'rev')>>>0)%FTH_REVIEW.length].replace(/\{L\}/g,pname(L.p)).replace(/\{W\}/g,pname(Wn.p)).replace(/\{N\}/g,fmtN(Wn.n-L.n));}
  const wkNo=Math.round((Date.parse(weekStart(addDays(day,-1))+'T12:00:00Z')-Date.parse('2027-01-04T12:00:00Z'))/6048e5)+1;
  return `<section class="hStorm"><div class="hStormHead"><small>Special edition · Week ${wkNo} of Storm Season</small><h2>THE SUNDAY STORM REPORT</h2></div>
   <div class="hStormNums"><div><b>${fmtN(team)}</b><small>crew DMs</small></div><div><b>${hit}/${dates.length}</b><small>targets hit</small></div><div><b>${best?fmtN(best.n):'0'}</b><small>best day${best?' ('+esc(new Date(best.d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long'}))+')':''}</small></div></div>
   <div class="hStormTable">${per.map((x,i)=>`<div><span>${i===0&&x.n>0&&(per.length<2||x.n>per[1].n)?'⚡ ':''}${esc(pname(x.p))}</span><b>${fmtN(x.n)}</b></div>`).join('')}</div>
   ${wb?`<p class="hStormBoss">Weekly storm boss: <b>${esc(wb.name)}</b>${W?(W.done?', sunk.':`, ${fmtN(Math.max(0,W.hp-W.dmg))} HP left standing.`):''}</p>`:''}
   <blockquote class="hStormRev"><p>"${esc(rev)}"</p><small>Barnacle Bill, landlord, the Rusty Anchor</small></blockquote>${FTH_PREV?'<p class="tiny hStormNote">Preview: these are this week\'s real numbers so far.</p>':''}</section>`;}
{const _hrS=SCREENS.herald;SCREENS.herald=function(){const h=_hrS.apply(this,arguments);try{const r=fthStormReport();if(!r)return h;const k='<div class="cols">';return h.includes(k)?h.replace(k,r+k):h;}catch(e){return h;}};}

/* ---------- a screen left open over midnight moves on to the new day by itself ---------- */
setInterval(()=>{try{if(G&&S.me&&L(Date.now()).date!==G.today)refresh();}catch(e){}},20000);
