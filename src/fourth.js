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
const fthOn=()=>!!(G&&G.today>=FTH.from&&G.today<=FTH.to);
const fthLeft=()=>Math.max(0,Math.round((new Date(FTH.day+'T12:00:00Z')-new Date(G.today+'T12:00:00Z'))/864e5));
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
function fthCard(){if(!fthOn())return '';const t=G.today,me=G.players[S.me],m=L().min,c=fthCount();const left=fthLeft();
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
  if(t===FTH.day){const gk='fth27_survive';const mine=(G.evs||[]).filter(e=>e.pid===S.me&&L(e.t).date===t).length;
    return `<div class="card fthCard storm"><canvas class="fthCv" data-mode="storm" aria-hidden="true"></canvas><div class="fthIn"><small>Monday 4 January 2027</small><h3 class="fthBig">IT IS HERE</h3>
     <div class="fthTally"><span><b>${c.fu}</b> follow-ups</span><span><b>${c.q}</b> quote${c.q===1?'':'s'}</span><span><b>${c.m}</b> meeting${c.m===1?'':'s'}</span></div>
     ${say(tvPick(['hobbs','bill','pike','fergus']),tvPick(["Helmets on. Tea made. Follow-ups out. That's the whole procedure.","I've opened early. Not for drinks. For moral support. And drinks.","Begin. Neat handwriting. No talking.","Fish for luck by the door, captain. Take two."]))}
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
      if(md==='storm'){const fl=(Math.sin(s*1.7)+Math.sin(s*3.1))>1.85;if(fl){c.fillStyle='rgba(255,255,240,.25)';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,250,210,.9)';c.lineWidth=2;c.beginPath();
        let x=w*.7,y=0;c.moveTo(x,y);for(let k=0;k<5;k++){x+=(k%2?12:-10);y+=h/7;c.lineTo(x,y);}c.stroke();}
        c.strokeStyle='rgba(200,210,235,.35)';c.lineWidth=1;for(let i=0;i<40;i++){const x=(i*53+s*80)%w,y=(i*37+s*260)%h;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+9);c.stroke();}}}
    if(md==='snow'||md==='stars'){for(let i=0;i<50;i++){const x=(i*71.3)%w,y=md==='snow'?((i*43+s*(18+i%5*6))%(h+10))-5:(i*29.7)%h;
      c.fillStyle=md==='snow'?'rgba(255,255,255,.55)':`rgba(255,250,220,${.3+.5*Math.abs(Math.sin(s*1.3+i))})`;c.beginPath();c.arc(x+(md==='snow'?Math.sin(s+i)*4:0),y,md==='snow'?1.6+(i%3)*.6:1.1,0,7);c.fill();}}
    if(md==='fire'){if(t-last>650){last=t;const x=w*(.15+Math.random()*.7),y=h*(.2+Math.random()*.35),col=['#F2C462','#E8604C','#7FD1C7','#C59BEA','#FFFFFF'][Math.floor(Math.random()*5)];
        for(let k=0;k<34;k++){const a=k/34*Math.PI*2,v=40+Math.random()*50;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0:t,col});}if(P.length>400)P.splice(0,P.length-400);}
      for(const p of P){const age=(t-p.t0)/1000;if(age>1.6)continue;const x=p.x+p.vx*age,y=p.y+p.vy*age+30*age*age;c.globalAlpha=Math.max(0,1-age/1.6);c.fillStyle=p.col;c.beginPath();c.arc(x,y,1.8,0,7);c.fill();}c.globalAlpha=1;}});
  document.querySelectorAll('.fthCount').forEach(el=>{const ms=+el.dataset.to-Date.now();if(ms<=0){el.textContent='00:00:00';if(!el.dataset.done){el.dataset.done=1;setTimeout(()=>render(),1200);}return;}
    const z=n=>String(n).padStart(2,'0');el.textContent=`${z(Math.floor(ms/3.6e6))}:${z(Math.floor(ms/6e4)%60)}:${z(Math.floor(ms/1e3)%60)}`;});
  requestAnimationFrame(run);};requestAnimationFrame(run);})();

/* ---------- the daily word, once per captain per day ---------- */
function fthNotice(){if(!fthOn()||!S.me)return;const t=G.today;const k='fth_seen_'+S.me+'_'+t;try{if(localStorage.getItem(k))return;}catch(e){return;}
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
const FTH_BILL=["Big day coming. The Fourth. I've put the good glasses away.","Nell says it's forty quotes. Nell said that about the Kraken. It was a carrier bag.",
 "I've named a cocktail after the Fourth. It's grog. It's just very strong grog.","Someone ordered a Forbidden Elegance. I gave them grog in a nicer glass and didn't ask questions.",
 "The photographer? Forbidden Elegance? I've no idea. I've decided to have no idea. It's lovely.","Whatever happens on the Fourth, the Anchor's open. Unless it floods. Hobbs says it might flood."];
{const _nlF=tvNextLine;tvNextLine=function(){try{if(fthOn()&&G.today!==FTH.xmas&&Math.random()<.35)return tvPick(FTH_BILL);}catch(e){}return _nlF.apply(this,arguments);};}

/* ---------- what the captains wear: paper crowns at Christmas, party hats at New Year, saucepans on the Fourth ---------- */
{const _dkFTH=drawKeeper;drawKeeper=function(c,x,y,pid,pl,t,opts={}){const r=_dkFTH.apply(this,arguments);try{if(!G||opts.chicken)return r;const d=G.today;
  if(d===FTH.xmas||d==='2026-12-26'){const col=pid===G.P[0]?'#E8604C':'#3FA34D';poly(c,[[x+.6,y+1.4],[x+1.4,y-1.6],[x+2.7,y+.2],[x+4,y-2],[x+5.3,y+.2],[x+6.6,y-1.6],[x+7.4,y+1.4]],col);R(c,x+.6,y+.9,6.8,.7,col);}
  else if(d===FTH.nye||d===FTH.ny){const col=pid===G.P[0]?'#C59BEA':'#F2C462';poly(c,[[x+1.6,y+1.4],[x+4,y-6.4],[x+6.4,y+1.4]],col);for(let i=0;i<3;i++)disc(c,x+2.6+i*1.1,y-1.2-i*1.6,.35,'#fff');disc(c,x+4,y-6.6,.8,'#E8604C');}
  else if(d===FTH.day){rr(c,x+.4,y-1.6,7.2,3.2,1.2,'#9AA5B1');R(c,x+.2,y+1,7.6,.8,'#7C8794');R(c,x+7.4,y-.6,2.6,.7,'#5A6470');disc(c,x+2,y-.8,.35,'rgba(255,255,255,.7)');}
  }catch(e){}return r;};}
