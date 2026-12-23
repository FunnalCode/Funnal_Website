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
const FTH_PREV=/[?&]fourth=preview\b/.test(location.search);const fthT=()=>FTH_PREV?FTH.day:(G&&G.today);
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
function fthCard(){if(!fthOn())return '';const t=fthT(),me=G.players[S.me],m=L().min,c=fthCount();const left=fthLeft();
  const say=(who,line)=>`<p class="fthSay"><b>${FTH_WHO[who]||who}:</b> "${esc(fthFill(line))}"</p>`;
  if(t===FTH.xmas){const n=fthCrackers(),gk='xm26_town',got=me.claimed.has(gk);
    return `<div class="card fthCard xmas"><canvas class="fthCv" data-mode="snow" aria-hidden="true"></canvas><div class="fthIn"><small>The Rusty Anchor · Christmas Day</small><h3>Merry Christmas, captain</h3>
     ${say('bill',"The whole town's here. Fish pie for everyone. Gary's had three. Nobody's to mention the Fourth till Boxing Day.")}
     <div class="row"><button class="btn primary" data-act="fthCracker" ${n>=3?'disabled':''}>Pull a cracker${n<3?` (${3-n} left)`:''}</button>${got?'<span class="fthGot">Present opened</span>':`<button class="btn" data-act="fthGift" data-k="${gk}" data-g="250" data-note="From the whole town. Gary signed it twice.">Open the town's present</button>`}</div></div></div>`;}
  if(t===FTH.nye){const after=m>=1440;const gk='ny27_res';
    return `<div class="card fthCard ${after?'nyfire':'nye'}"><canvas class="fthCv" data-mode="${after?'fire':'stars'}" aria-hidden="true"></canvas><div class="fthIn"><small>New Year's Eve at the Rusty Anchor</small>
     ${after?`<h3>Happy New Year!</h3>${say('gary',"2027. Same gull. Bigger nest. Three days till the Fourth. I've told no one. I've told everyone.")}${me.claimed.has(gk)?`<p class="fthGot">Resolution: ${esc((()=>{try{return localStorage.getItem('fth_res_'+S.me)||'made';}catch(e){return 'made';}})())}</p>`:'<button class="btn primary" data-act="fthResPick">Make a resolution</button>'}`
       :`<h3 class="fthBig"><span class="fthCount" data-to="${londonTs(t,1440)}">--:--:--</span></h3><p class="fthSub">until midnight</p>${say('bill',"Big party tonight. Fireworks at midnight. Then four days of everyone looking at the calendar.")}`}</div></div>`;}
  if(t===FTH.ny){const gk='ny27_gift',rk='ny27_res';const r=FTH_RES[(h32(S.me+t)>>>0)%FTH_RES.length];
    return `<div class="card fthCard nyfire"><canvas class="fthCv" data-mode="fire" aria-hidden="true"></canvas><div class="fthIn"><small>1 January 2027 · ${left} days until the Fourth</small><h3>Happy New Year</h3>
     ${say(r[0],'My resolution: '+r[1])}
     <div class="row">${me.claimed.has(gk)?'<span class="fthGot">New Year bun eaten</span>':`<button class="btn" data-act="fthGift" data-k="${gk}" data-g="200" data-note="Mrs Crumb's New Year bun. It had doubloons baked in. Health and safety are concerned.">Mrs Crumb's New Year bun</button>`}
     ${me.claimed.has(rk)?'':'<button class="btn primary" data-act="fthResPick">Make a resolution</button>'}</div></div></div>`;}
  if(t===FTH.day){const gk='fth27_survive';const mine=(G.evs||[]).filter(e=>e.pid===S.me&&L(e.t).date===(FTH_PREV?G.today:t)).length;
    return `<div class="card fthCard storm"><canvas class="fthCv" data-mode="storm" aria-hidden="true"></canvas><div class="fthIn"><small>Monday 4 January 2027</small><h3 class="fthBig">IT IS HERE</h3>
     <div class="fthTally"><span><b>${c.fu}</b> follow-ups</span><span><b>${c.q}</b> quote${c.q===1?'':'s'}</span><span><b>${c.m}</b> meeting${c.m===1?'':'s'}</span></div>
     ${say('bill',((a)=>a[Math.abs((h32(fthT()+S.me)|0)+Math.floor(Date.now()/90000))%a.length])(["Batten down the hatches. And the trousers. Forbidden Elegance has been seen in town.","I've opened early. Not for drinks. For moral support. And drinks. Mostly drinks.","Thirty follow-ups and a quote. I've had rougher Mondays. Not many. One involved a mermaid. Don't ask.","If you hear screaming, it's Hobbs. Or the follow-ups. Or Forbidden Elegance's photo shoot in my cellar. Probably Hobbs."]))}
     <div class="row fthMusic"><button class="btn" data-act="fthMusic">${FTHA.on?'Stop the storm music':'Storm music on'}</button><button class="btn" data-act="fthSpot">${document.getElementById('fthSpot')?'Hide the jukebox':'Play Master of Puppets'}</button></div>
     ${me.claimed.has(gk)?'<span class="fthGot">Survivor\'s rations claimed</span>':mine?`<button class="btn primary" data-act="fthGift" data-k="${gk}" data-g="300" data-note="Survivor's rations: a biscuit, a pen, and 300 doubloons. Pell wants the pen back.">Claim survivor's rations</button>`:'<p class="tiny muted">Log your first follow-up or DM to earn survivor\'s rations.</p>'}</div></div>`;}
  if(t===FTH.to)return `<div class="card fthCard calm"><div class="fthIn"><small>5 January · the morning after</small><h3>We survived the Fourth</h3>
     ${say('nell',"I've told everyone you survived. I've told them you were magnificent. I've added a bit.")}${say('hobbs',"Sandbags can come down. Procedure complete. I'll write a report. Nobody will read it.")}</div></div>`;
  // the build-up
  const panic=Math.min(10,Math.max(1,11-Math.ceil(left*0.8)));const q=FTH_SAY[(h32(t+S.me)>>>0)%FTH_SAY.length];
  return `<div class="card fthCard build"><canvas class="fthCv" data-mode="${left<=3?'storm':'clouds'}" aria-hidden="true"></canvas><div class="fthIn"><small>Monday 4 January · first day back</small>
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
      if(md==='storm'){fthRain(c,w,h,s,fthT()===FTH.day?90:40,.38);if(fthT()===FTH.day)fthBolt(c,w,h,t,1);else{const fl=(Math.sin(s*1.7)+Math.sin(s*3.1))>1.85;if(fl){c.fillStyle='rgba(255,255,240,.25)';c.fillRect(0,0,w,h);}}}}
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
{const _nlF=tvNextLine;tvNextLine=function(){try{if(fthOn()&&fthT()!==FTH.xmas&&Math.random()<.45)return tvPick(Math.random()<.55?FTH_BILL_RUDE:FTH_BILL);}catch(e){}return _nlF.apply(this,arguments);};}

/* ---------- what the captains wear: paper crowns at Christmas, party hats at New Year, saucepans on the Fourth ---------- */
{const _dkFTH=drawKeeper;drawKeeper=function(c,x,y,pid,pl,t,opts={}){const r=_dkFTH.apply(this,arguments);try{if(!G||opts.chicken)return r;const d=fthT();
  if(d===FTH.xmas||d==='2026-12-26'){const col=pid===G.P[0]?'#E8604C':'#3FA34D';poly(c,[[x+.6,y+1.4],[x+1.4,y-1.6],[x+2.7,y+.2],[x+4,y-2],[x+5.3,y+.2],[x+6.6,y-1.6],[x+7.4,y+1.4]],col);R(c,x+.6,y+.9,6.8,.7,col);}
  else if(d===FTH.nye||d===FTH.ny){const col=pid===G.P[0]?'#C59BEA':'#F2C462';poly(c,[[x+1.6,y+1.4],[x+4,y-6.4],[x+6.4,y+1.4]],col);for(let i=0;i<3;i++)disc(c,x+2.6+i*1.1,y-1.2-i*1.6,.35,'#fff');disc(c,x+4,y-6.6,.8,'#E8604C');}
  else if(d===FTH.day){rr(c,x+.4,y-1.6,7.2,3.2,1.2,'#9AA5B1');R(c,x+.2,y+1,7.6,.8,'#7C8794');R(c,x+7.4,y-.6,2.6,.7,'#5A6470');disc(c,x+2,y-.8,.35,'rgba(255,255,255,.7)');}
  }catch(e){}return r;};}

/* ---------- the storm on the Fourth: lightning across the whole Harbour, rain, thunder ---------- */
const FTHS={strikes:[],next:0};const fthCalm=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
function fthRain(c,w,h,s,n,a){c.strokeStyle=`rgba(205,215,240,${a})`;c.lineWidth=1.1;c.beginPath();for(let i=0;i<n;i++){const x=((i*53.7+s*140)%(w+40))-20,y=((i*37.3+s*520+i*i)%(h+20))-10;c.moveTo(x,y);c.lineTo(x-5,y+14);}c.stroke();}
function fthStrikeTick(t){if(fthT()!==FTH.day)return;if(!FTHS.next)FTHS.next=t+1200;if(t<FTHS.next)return;
  const seed=Math.random(),x=.15+Math.random()*.7,big=Math.random()<.45;FTHS.strikes.push({t0:t,seed,x,big});if(FTHS.strikes.length>6)FTHS.strikes.shift();
  if(Math.random()<.35)FTHS.strikes.push({t0:t+170,seed:seed+.37,x:x+(Math.random()-.5)*.2,big:false});
  FTHS.next=t+(big?2400:1300)+Math.random()*3200;if(FTHA.on||S.sound)setTimeout(()=>fthThunder(big),250+Math.random()*900);
  if(big&&!fthCalm()){document.querySelectorAll('.fthCard.storm').forEach(el=>{el.classList.remove('fthShake');void el.offsetWidth;el.classList.add('fthShake');});}}
function fthBolt(c,w,h,t,scale){for(const k of FTHS.strikes){const age=t-k.t0;if(age<0||age>420)continue;const fade=1-age/420;
    if(!fthCalm()){c.fillStyle=`rgba(235,240,255,${(k.big?.55:.3)*fade*fade})`;c.fillRect(0,0,w,h);}
    let r=k.seed;const rnd=()=>{r=(r*9301+49297)%233280/233280;return r;};
    const path=(x,y,len,ang,steps)=>{const pts=[[x,y]];let px=x,py=y;for(let i=0;i<steps;i++){px+=Math.cos(ang)*len/steps+(rnd()-.5)*len*.32;py+=Math.sin(ang)*len/steps+(rnd()-.3)*len*.04;pts.push([px,py]);}return pts;};
    const stroke=(pts,width)=>{c.lineCap='round';c.lineJoin='miter';[[width*4.5,`rgba(170,190,255,${.22*fade})`],[width*2,`rgba(220,230,255,${.55*fade})`],[width,`rgba(255,255,250,${fade})`]].forEach(([lw,col])=>{
      c.lineWidth=lw;c.strokeStyle=col;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();});};
    const main=path(w*k.x,-6,h*(k.big?.92:.55),Math.PI/2+(rnd()-.5)*.3,k.big?12:8);stroke(main,(k.big?2.6:1.6)*scale);
    const forks=k.big?2:1;for(let f=0;f<forks;f++){const at=main[2+Math.floor(rnd()*(main.length-4))];const dir=rnd()<.5?-1:1;
      stroke(path(at[0],at[1],h*(.12+rnd()*.14),Math.PI/2+dir*(.55+rnd()*.5),5),(k.big?1.3:.9)*scale);}
  }}
// the whole Harbour gets the storm on the Fourth
let FTH_LAYER=null;
(function fthStormLoop(){const run=t=>{try{const on=G&&fthT()===FTH.day&&S.screen==='harbour'&&!document.hidden;
  if(on){if(!FTH_LAYER){FTH_LAYER=document.createElement('canvas');FTH_LAYER.id='fthStorm';FTH_LAYER.setAttribute('aria-hidden','true');document.body.appendChild(FTH_LAYER);}
    fthStrikeTick(t);const dpr=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight,W=Math.round(w*dpr),H=Math.round(h*dpr);if(FTH_LAYER.width!==W||FTH_LAYER.height!==H){FTH_LAYER.width=W;FTH_LAYER.height=H;}
    const c=FTH_LAYER.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.fillStyle='rgba(14,18,34,.10)';c.fillRect(0,0,w,h);fthRain(c,w,h,t/1000,fthCalm()?40:120,.22);fthBolt(c,w,h,t,1.4);FTH_LAYER.hidden=false;}
  else if(FTH_LAYER)FTH_LAYER.hidden=true;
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
ACT.fthMusic=()=>{if(FTHA.on)fthMusicStop();else fthMusicStart();render();};

/* ---------- Bill's jukebox: Metallica's official YouTube video, docked so re-renders don't stop it ---------- */
const FTH_YT='6xjJ2XIbGRk',FTH_SPOTIFY='https://open.spotify.com/track/6NwbeybX6TDtXlpXvnUOZC';
function fthYT(func,args){const f=document.querySelector('#fthSpot iframe');if(!f)return;try{f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'*');}catch(e){}}
function fthSpotClose(user){const d=document.getElementById('fthSpot');if(d)d.remove();if(user)try{sessionStorage.setItem('fth_jb_closed','1');}catch(e){}}
function fthSpotOpen(auto){if(document.getElementById('fthSpot'))return;if(FTHA.on)fthMusicStop();
  const d=document.createElement('div');d.id='fthSpot';if(auto)d.classList.add('muted');
  const q=`playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`+(auto?'&autoplay=1&mute=1':'');
  d.innerHTML=`<div class="fthSpotTop"><b>Barnacle Bill's jukebox</b><em class="fthTapHint">Tap anywhere for sound</em><span><button type="button" class="fthMini" aria-label="Shrink the jukebox">–</button><button type="button" class="fthX" aria-label="Close the jukebox">×</button></span></div>
   <div class="fthVid"><iframe title="Metallica: Master of Puppets (official video)" src="https://www.youtube-nocookie.com/embed/${FTH_YT}?${q}" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
   <a class="fthSpotLink" href="${FTH_SPOTIFY}" target="_blank" rel="noopener">Or open it in Spotify</a>`;
  d.querySelector('.fthX').onclick=e=>{e.stopPropagation();fthSpotClose(true);render();};
  d.querySelector('.fthMini').onclick=e=>{const m=d.classList.toggle('mini');e.currentTarget.textContent=m?'+':'–';e.currentTarget.setAttribute('aria-label',m?'Show the jukebox':'Shrink the jukebox');};
  const f=d.querySelector('iframe');f.addEventListener('load',()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:'fthjb'}),'*');}catch(e){}});
  document.body.appendChild(d);
  if(auto){const wake=()=>{if(!document.getElementById('fthSpot'))return done();fthYT('seekTo',[0,true]);fthYT('unMute');fthYT('setVolume',[85]);fthYT('playVideo');d.classList.remove('muted');done();};
    const done=()=>{removeEventListener('pointerdown',wake,true);removeEventListener('keydown',wake,true);};
    addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);}
  try{render();}catch(e){}}
ACT.fthSpot=()=>{if(document.getElementById('fthSpot')){fthSpotClose(true);render();return;}fthSpotOpen(false);};
// on the Fourth the jukebox opens by itself when the game loads (once per visit, not if closed, not if sound is off)
(function fthAutoJukebox(){let n=0;const iv=setInterval(()=>{n++;try{if(!G||!S.me){if(n>60)clearInterval(iv);return;}clearInterval(iv);
  if(fthT()!==FTH.day||S.sound===false)return;let closed=false;try{closed=sessionStorage.getItem('fth_jb_closed')==='1';}catch(e){}if(closed)return;fthSpotOpen(true);}catch(e){clearInterval(iv);}},1000);})();
// off the Fourth, the jukebox packs itself away
setInterval(()=>{try{if(G&&fthT()!==FTH.day)fthSpotClose();}catch(e){}},5000);

/* ---------- preview mode (?fourth=preview): shows 4 Jan today, pays nothing, saves nothing ---------- */
if(FTH_PREV){['fthGift','fthCracker','fthResolve'].forEach(k=>{const f=ACT[k];if(f)ACT[k]=function(){toast('Preview of the Fourth: no doubloons in a preview. The real ones arrive on 4 January.');};});
  {const _c=fthCard;fthCard=function(){const h=_c.apply(this,arguments);return h?`<div class="fthPrevBar">Preview of Monday 4 January. Nothing here is saved.</div>`+h:h;};}}
