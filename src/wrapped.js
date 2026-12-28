/* ============================== 28 Dec 2026: 2026 Wrapped ==============================
   A tap-through story of the crew's first voyage (13 Nov to 31 Dec), worked out live from the game's own data,
   with a pipeline slide when the pipeline is loaded. Opens from a card on the Harbour (28 Dec to 10 Jan) or ?wrapped=1.
   Tap the right side for next, the left side for back, hold to pause. */
const WR={el:null,i:0,n:0,t0:0,raf:0,paused:false,hold:0,st:null,slides:[],done:{},art:0};
const WR_END='2026-12-31';
const wrFmt=n=>n==null||isNaN(n)?'–':Math.round(n).toLocaleString('en-GB');
const wrName=pid=>((G.cfg.players||{})[pid]||{}).name||(pid?pid[0].toUpperCase()+pid.slice(1):'');
const wrDay=d=>{const x=new Date(d+'T12:00:00Z');return x.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});};
const wrShort=d=>{const x=new Date(d+'T12:00:00Z');return x.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});};
const wrClock=m=>{m=Math.round(m);const h=Math.floor(m/60)%24,mm=m%60;return `${h%12||12}:${String(mm).padStart(2,'0')}${h<12?'am':'pm'}`;};
const wrDays=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5)+1;

function wrStats(){
  const ids=(G.cfg.playerIds&&G.cfg.playerIds.length?G.cfg.playerIds:Object.keys(G.players)).filter(p=>G.players[p]);
  const me=ids.includes(S.me)?S.me:ids[0];const mate=ids.find(p=>p!==me)||me;
  const hol=new Set(G.cfg.holidays||[]);
  const days=Object.values(G.days).filter(d=>d&&d.date&&d.date<=WR_END).sort((a,b)=>a.date<b.date?-1:1);
  const first=days.length?days[0].date:G.today;const last=G.today<WR_END?G.today:WR_END;
  const evs=(G.evs||[]).filter(e=>e.date&&e.date<=WR_END);
  const P={};
  ids.forEach(pid=>{const pl=G.players[pid];const m=pl.m||{};const c=pl.counts||{};
    let best={n:0,date:null};const series=[];
    days.forEach(d=>{const n=(d.p&&d.p[pid]&&d.p[pid].d)||0;series.push({date:d.date,n});if(n>best.n)best={n,date:d.date};});
    const mine=evs.filter(e=>e.pid===pid&&e.k==='d');
    const hours=Array(24).fill(0);const wk=Array(7).fill(0);const firstByDay={};
    mine.forEach(e=>{const mn=typeof e.min==='number'?e.min:(new Date(e.t).getHours()*60+new Date(e.t).getMinutes());hours[Math.floor(mn/60)%24]++;wk[new Date(e.date+'T12:00:00Z').getUTCDay()]++;if(firstByDay[e.date]==null||mn<firstByDay[e.date])firstByDay[e.date]=mn;});
    const peak=hours.indexOf(Math.max(...hours));const fav=wk.indexOf(Math.max(...wk));
    const starts=Object.values(firstByDay).sort((a,b)=>a-b);const medStart=starts.length?starts[Math.floor(starts.length/2)]:null;
    P[pid]={pid,name:wrName(pid),dms:c.d||0,fu:c.f||0,r:c.r||0,v:c.v||0,mt:c.m||0,cl:c.c||0,best,series,hours,peak,fav,medStart,
      streak:pl.bestStreak||m.bestStreak||0,blows:days.filter(d=>d.hit&&d.blow===pid).length,
      fish:m.fishTotal||0,species:m.fishSpecies||0,legend:m.fishLegend||0,mythic:m.fishMythic||0,giants:m.fishGiants||0,
      sessions:m.sessions||(pl.sessions||[]).length,lockMin:m.lockMin||0,bestSession:m.bestSession||0,
      earned:pl.earned||0,spent:pl.spent||0,lent:m.lent||0,given:pl.given||0,level:(pl.li&&pl.li.level)||m.level||1,
      ach:Object.keys(pl.unlocked||{}).length,pets:Object.keys(pl.pets||{}).length,cosmetics:m.cosmetics||0,quests:m.questsClaimed||0,
      comebacks:m.comebacks||0,overtakes:m.overtakes||0,activeDays:m.activeDays||series.filter(x=>x.n>0).length};});
  const T={dms:ids.reduce((t,p)=>t+P[p].dms,0),fu:ids.reduce((t,p)=>t+P[p].fu,0),r:0,v:0,mt:0,cl:0};
  ['r','v','mt','cl'].forEach(k=>T[k]=ids.reduce((t,p)=>t+P[p][k],0));
  const work=days.filter(d=>!hol.has(d.date)&&days.some(x=>x.date===d.date)&&ids.some(p=>(d.p&&d.p[p]&&d.p[p].d)>0));
  T.workDays=work.length;T.perDay=work.length?T.dms/work.length:0;
  // bosses: holidays and today (still being fought) don't count as escapes
  const fought=days.filter(d=>d.boss&&!hol.has(d.date)&&(d.hit||d.date<G.today));
  const beaten=fought.filter(d=>d.hit);const esc_={};fought.filter(d=>!d.hit).forEach(d=>{const k=d.boss.name;(esc_[k]=esc_[k]||{n:0,b:d.boss}).n++;});
  const escTop=Object.values(esc_).sort((a,b)=>b.n-a.n)[0]||null;
  const fast=beaten.filter(d=>typeof d.hitMin==='number').sort((a,b)=>a.hitMin-b.hitMin)[0]||null;
  const lastBeat=beaten[beaten.length-1]||null;
  const firstDm=evs.filter(e=>e.k==='d').sort((a,b)=>a.t-b.t)[0]||null;
  const B={fought:fought.length,beaten:beaten.length,escTop,fast,lastBeat,bossFor:pid=>P[pid].blows};
  // pipeline, when it's loaded from the server
  let pipe=null;
  try{if(typeof PIPE!=='undefined'&&PIPE.ready&&PIPE.src==='supa'&&PIPE.rows.length){const rows=PIPE.rows.filter(r=>!r.created_at||String(r.created_at).slice(0,10)<=WR_END);
    const by={};ids.forEach(p=>by[p]=rows.filter(r=>r.owner===p).length);
    const clients=rows.filter(r=>r.stage==='client');
    const quoted=rows.filter(r=>r.quote_url||['quote_sent','client'].includes(r.stage)).length;
    const met=rows.filter(r=>r.meeting_at||['meeting','quote_sent','client'].includes(r.stage)).length;
    const talking=rows.filter(r=>['talking','meeting','quote_sent','client'].includes(r.stage)).length;
    pipe={n:rows.length,by,clients:clients.map(r=>r.business).filter(Boolean),quoted,met,talking};}}catch(e){}
  return {me,mate,ids,P,T,B,first,last,daysAtSea:wrDays(first,last),firstDm,pipe};}

/* ---------- little pieces ---------- */
const WR_WEEK=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function wrPersona(h){return h<10?['Dawn Raider','Out on deck before the gulls are up.']:h<12?['Morning Broadside','Fires the cannons with the first coffee.']:h<14?['Lunchtime Looter','Raids the inbox between sandwiches.']:h<17?['Afternoon Gunner','Saves the heavy fire for after lunch.']:['Night Watch','Still lighting the fuses when the lanterns come on.'];}
const wrN=(n,cls='')=>{const v=Math.round(n||0);const L=wrFmt(v).length;return `<b class="wrNum ${cls} ${L>=7?'xl':L>=6?'lg':''}" data-count="${v}">0</b>`;};
const wrIn=(d,html,cls='')=>`<div class="wrIn ${cls}" style="--d:${d}ms">${html}</div>`;
const wrCap=(pid,sz=120)=>`<canvas class="wrCap" data-wrcap="${pid}" width="${sz*2}" height="${sz*2}" style="width:${sz}px;height:${sz}px"></canvas>`;
const wrBoss=(i,sz=140)=>`<canvas class="wrBossC" data-wrboss="${i}" width="${sz*2}" height="${Math.round(sz*1.6)}" style="width:${sz}px;height:${Math.round(sz*.8)}px"></canvas>`;
const wrSea=()=>`<svg class="wrSea" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d="M0 40 Q50 25 100 40 T200 40 T300 40 T400 40 V80 H0Z"/><path class="w2" d="M0 50 Q50 38 100 50 T200 50 T300 50 T400 50 V80 H0Z"/></svg>`;
const wrDots=n=>`<div class="wrFloat" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="--x:${(i*37)%100}%;--s:${.5+((i*13)%10)/10};--t:${6+(i%5)}s;--dl:${-(i*1.3)%7}s"></i>`).join('')}</div>`;

function wrSlides(st){const {P,T,B,me,mate}=st;const a=P[me],b=P[mate];const two=me!==mate;const S_=[];
  const add=(cls,bg,body,dur=7000,deco='')=>S_.push({cls,bg,body,dur,deco});
  // 1. cover
  add('cover','linear-gradient(170deg,#0E2A47 0%,#1C4E7A 55%,#E8A45A 100%)',`
    ${wrIn(100,'<p class="wrKick">Hundred Cannons</p>')}
    ${wrIn(350,'<h1 class="wrTitle"><span>2026</span><span>Wrapped</span></h1>')}
    ${wrIn(900,`<p class="wrLead">${wrFmt(st.daysAtSea)} days since the crew set sail on ${wrShort(st.first)}. Here's how the first voyage went, ${esc(a.name)}.</p>`)}
    ${wrIn(1500,'<p class="wrHint">Tap to start</p>','pulse')}`,8000,`<div class="wrSun"></div>${wrDots(18)}<div class="wrShip" aria-hidden="true"><svg viewBox="0 0 120 90"><path d="M12 62h96l-12 18H26z" fill="#2B1B10"/><path d="M58 8v54" stroke="#2B1B10" stroke-width="3"/><path d="M60 12c22 10 26 30 26 44H60z" fill="#F5EBDC"/><path d="M56 18c-16 8-20 24-20 38h20z" fill="#EADBC4"/><path d="M58 6l16 5-16 5z" fill="#C2405A"/></svg></div>${wrSea()}`);
  // 2. first shot
  if(st.firstDm)add('first','linear-gradient(160deg,#2B1B3D,#5B2C5E 60%,#B0485C)',`
    ${wrIn(100,'<p class="wrKick">Where it all began</p>')}
    ${wrIn(400,`<h2 class="wrH">The first cannon fired at <em>${wrClock(st.firstDm.min!=null?st.firstDm.min:0)}</em> on ${wrDay(st.firstDm.date)}.</h2>`)}
    ${wrIn(1100,`<div class="wrBadge">${wrCap(st.firstDm.pid,92)}<span><small>Fired by</small><b>${esc(wrName(st.firstDm.pid))}</b></span></div>`)}
    ${wrIn(1700,`<p class="wrLead">${wrFmt(Math.max(0,T.dms-1))} more followed.</p>`)}`,6500,`<div class="wrBoom" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>`);
  // 3. the crew's total
  add('total','linear-gradient(165deg,#062A30,#0B5563 55%,#2FA39A)',`
    ${wrIn(100,'<p class="wrKick">Together, the crew sent</p>')}
    ${wrIn(300,`<div class="wrGiant">${wrN(T.dms)}<span>DMs</span></div>`)}
    ${wrIn(1600,`<div class="wrRow3"><div><b>${wrFmt(T.perDay)}</b><small>a working day</small></div><div><b>${wrFmt(T.workDays)}</b><small>days at the guns</small></div><div><b>${wrFmt(T.fu)}</b><small>follow-ups on top</small></div></div>`)}
    ${wrIn(2300,`<p class="wrQuote">“That's a lot of knocking on doors. Most of 'em even answered.” <span>Bill</span></p>`)}`,7500,wrDots(26));
  // 4. head to head
  if(two){const tot=Math.max(1,a.dms+b.dms);const lead=a.dms>=b.dms?a:b;
    add('h2h','linear-gradient(165deg,#1A1F3A,#2D3A74 60%,#5A6FC4)',`
      ${wrIn(100,'<p class="wrKick">Captain against captain</p>')}
      ${wrIn(300,'<h2 class="wrH">Who fired the most?</h2>')}
      <div class="wrVs">${[a,b].map((p,i)=>wrIn(600+i*250,`<div class="wrVsP ${p===lead?'lead':''}">${wrCap(p.pid,104)}<b>${esc(p.name)}</b>${wrN(p.dms)}<small>DMs</small><div class="wrBar"><i data-w="${(p.dms/tot).toFixed(3)}"></i></div></div>`)).join('')}</div>
      ${wrIn(2200,`<p class="wrLead"><b>${esc(lead.name)}</b> took the crown with ${Math.round(lead.dms/tot*100)}% of the fire.</p>`)}`,8000);}
  // 5. best day
  {const ser=a.series.filter(x=>x.date<=WR_END);const mx=Math.max(1,...ser.map(x=>x.n));
    add('best','linear-gradient(165deg,#3B1408,#7A2E12 55%,#E07A2F)',`
      ${wrIn(100,'<p class="wrKick">Your biggest day</p>')}
      ${wrIn(300,`<div class="wrGiant sm">${wrN(a.best.n)}<span>DMs</span></div>`)}
      ${wrIn(900,`<p class="wrLead">on ${a.best.date?wrDay(a.best.date):'–'}</p>`)}
      ${wrIn(1200,`<div class="wrChart" role="img" aria-label="Your DMs each day">${ser.map((x,i)=>`<i class="${x.date===a.best.date?'top':''}" style="--h:${(x.n/mx*100).toFixed(1)}%;--k:${i}" title="${wrShort(x.date)}: ${x.n}"></i>`).join('')}</div><div class="wrAxis"><span>${wrShort(st.first)}</span><span>${wrShort(st.last)}</span></div>`)}
      ${two&&b.best.n?wrIn(2400,`<p class="wrSmall">${esc(b.name)}'s best was ${wrFmt(b.best.n)} on ${wrShort(b.best.date)}.</p>`):''}`,8000);}
  // 6. your hour
  {const [title,line]=wrPersona(a.peak);const mx=Math.max(1,...a.hours);const R=88,r0=34;
    const bars=a.hours.map((n,h)=>{const ang=(h/24)*Math.PI*2-Math.PI/2;const len=r0+(n/mx)*(R-r0);const x1=110+Math.cos(ang)*r0,y1=110+Math.sin(ang)*r0,x2=110+Math.cos(ang)*len,y2=110+Math.sin(ang)*len;
      return `<line class="${h===a.peak?'pk':''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" style="--k:${h}"/>`;}).join('');
    add('hour','linear-gradient(170deg,#0B1026,#1D2456 60%,#7B4FA8)',`
      ${wrIn(100,'<p class="wrKick">Your sailing hours</p>')}
      ${wrIn(300,`<svg class="wrClockS" viewBox="0 0 220 220" role="img" aria-label="DMs by hour of the day, busiest at ${a.peak}:00"><circle cx="110" cy="110" r="30" class="face"/>${bars}<text x="110" y="106" class="tl">${wrClock(a.peak*60).replace(':00','')}</text><text x="110" y="122" class="ts">peak</text></svg>`)}
      ${wrIn(1500,`<h2 class="wrH">You're a <em>${title}</em>.</h2>`)}
      ${wrIn(1900,`<p class="wrLead">${line} Your favourite day to fire was ${WR_WEEK[a.fav]}${a.medStart!=null?`, and you usually started around ${wrClock(a.medStart)}`:''}.</p>`)}`,8500,wrDots(30));}
  // 7. follow-ups
  if(T.fu>0){const king=two&&b.fu>a.fu?b:a;
    add('fu','linear-gradient(165deg,#12301B,#1F5C33 60%,#7BBE5C)',`
      ${wrIn(100,'<p class="wrKick">The follow-up files</p>')}
      ${wrIn(300,`<div class="wrGiant">${wrN(T.fu)}<span>follow-ups</span></div>`)}
      ${wrIn(1300,`<div class="wrBadge">${wrCap(king.pid,92)}<span><small>Follow-up machine</small><b>${esc(king.name)}</b><em>${wrFmt(king.fu)} of them</em></span></div>`)}
      ${wrIn(2000,`<p class="wrQuote">“Nobody gets left on read on this ship.” <span>Gary</span></p>`)}`,7000);}
  // 8. the funnel
  {const tiers=[['DMs sent',T.dms],['Replies',T.r],['Videos made',T.v],['Meetings',T.mt],['Clients won',T.cl]];const mx=Math.max(1,T.dms);
    add('funnel','linear-gradient(165deg,#2A1A05,#5E4210 55%,#D8A63C)',`
      ${wrIn(100,'<p class="wrKick">From cannon fire to treasure</p>')}
      <div class="wrFunnel">${tiers.map(([l,n],i)=>wrIn(400+i*320,`<div class="wrTier" style="--w:${Math.max(18,Math.sqrt(n/mx)*100).toFixed(1)}%"><span>${l}</span>${wrN(n)}</div>`)).join('')}</div>
      ${wrIn(2300,`<p class="wrLead">${T.dms?`1 reply for every ${Math.max(1,Math.round(T.dms/Math.max(1,T.r)))} DMs, and ${wrFmt(T.cl)} new client${T.cl===1?'':'s'} through the door.`:''}</p>`)}`,8500,'<div class="wrCoins" aria-hidden="true">'+Array.from({length:14},(_,i)=>`<i style="--x:${(i*29)%100}%;--dl:${(i*.37).toFixed(2)}s"></i>`).join('')+'</div>');}
  // 9. bosses
  {const bossArt=[];const lb=B.lastBeat&&B.lastBeat.boss;if(lb)bossArt.push(lb);if(B.escTop)bossArt.push(B.escTop.b);WR.bosses=bossArt;
    add('boss','linear-gradient(165deg,#1B0C0C,#4A1414 55%,#A33A2A)',`
      ${wrIn(100,'<p class="wrKick">Sea monsters</p>')}
      ${wrIn(300,`<div class="wrGiant">${wrN(B.beaten)}<span>bosses sunk</span></div>`)}
      ${wrIn(900,`<p class="wrLead">out of ${wrFmt(B.fought)} that came for the ship. You landed the final blow ${wrFmt(a.blows)} time${a.blows===1?'':'s'}${two?`, ${esc(b.name)} ${wrFmt(b.blows)}`:''}.</p>`)}
      <div class="wrBossRow">${lb?wrIn(1500,`<div class="wrBossCard">${wrBoss(0)}<small>Last one sunk</small><b>${esc(lb.name)}</b></div>`):''}${B.escTop?wrIn(1800,`<div class="wrBossCard esc">${wrBoss(lb?1:0)}<small>Got away ${B.escTop.n} time${B.escTop.n===1?'':'s'}</small><b>${esc(B.escTop.b.name)}</b></div>`):''}</div>
      ${B.fast?wrIn(2400,`<p class="wrSmall">Fastest sinking: ${esc(B.fast.boss.name)}, done by ${wrClock(B.fast.hitMin)} on ${wrShort(B.fast.date)}.</p>`):''}`,9000);}
  // 10. streaks & comebacks
  add('streak','linear-gradient(165deg,#0D2235,#18466B 60%,#3E8FC9)',`
    ${wrIn(100,'<p class="wrKick">Staying power</p>')}
    ${wrIn(300,`<div class="wrGiant">${wrN(a.streak)}<span>day streak</span></div>`)}
    ${wrIn(900,'<p class="wrLead">Your longest run of target days in a row.</p>')}
    ${wrIn(1400,`<div class="wrRow3"><div><b>${wrFmt(a.activeDays)}</b><small>days you fired</small></div><div><b>${wrFmt(a.comebacks)}</b><small>comebacks</small></div><div><b>${wrFmt(a.overtakes)}</b><small>times you overtook</small></div></div>`)}`,7000,wrDots(16));
  // 11. fishing
  if(a.fish||b.fish)add('fish','linear-gradient(180deg,#05324A,#06506E 50%,#0A7A8F)',`
    ${wrIn(100,'<p class="wrKick">Gone fishing</p>')}
    ${wrIn(300,`<div class="wrGiant">${wrN(a.fish)}<span>fish landed</span></div>`)}
    ${wrIn(1100,`<div class="wrRow3"><div><b>${wrFmt(a.species)}</b><small>species</small></div><div><b>${wrFmt(a.legend)}</b><small>legendary</small></div><div><b>${wrFmt(a.giants)}</b><small>giants</small></div></div>`)}
    ${a.mythic?wrIn(1700,`<p class="wrLead">Including ${wrFmt(a.mythic)} mythic catch${a.mythic===1?'':'es'}. The fishmonger has questions.</p>`):''}
    ${two?wrIn(2200,`<p class="wrSmall">${esc(b.name)} landed ${wrFmt(b.fish)}.</p>`):''}`,7500,'<div class="wrBubbles" aria-hidden="true">'+Array.from({length:22},(_,i)=>`<i style="--x:${(i*41)%100}%;--s:${.4+((i*7)%9)/10};--t:${4+(i%6)}s;--dl:${-(i*.9)%6}s"></i>`).join('')+'</div>');
  // 12. lock-ins
  if(a.sessions)add('lock','linear-gradient(165deg,#24122E,#4B2160 60%,#9C4FB0)',`
    ${wrIn(100,'<p class="wrKick">Locked in</p>')}
    ${wrIn(300,`<div class="wrGiant">${wrN(a.lockMin/60)}<span>hours of voyages</span></div>`)}
    ${wrIn(1100,`<p class="wrLead">Across ${wrFmt(a.sessions)} lock-in sessions. Your best one fired ${wrFmt(a.bestSession)} DMs without stopping for breath.</p>`)}`,6500,'<div class="wrGlass" aria-hidden="true"><i></i></div>');
  // 13. treasure
  add('gold','linear-gradient(165deg,#2C1E04,#6B4A0C 55%,#E9B949)',`
    ${wrIn(100,'<p class="wrKick">The treasure chest</p>')}
    ${wrIn(300,`<div class="wrGiant">${wrN(a.earned)}<span>doubloons earned</span></div>`)}
    ${wrIn(1100,`<div class="wrRow3"><div><b>${wrFmt(a.spent)}</b><small>spent</small></div><div><b>${wrFmt(a.cosmetics)}</b><small>bits of kit</small></div><div><b>${wrFmt(a.pets)}</b><small>pets aboard</small></div></div>`)}
    ${wrIn(1800,`<p class="wrQuote">“${a.spent>a.earned*.9?'Spent it nearly as fast as you earned it. My kind of customer.':'Sitting on a tidy pile. I can hear it jingling from the bar.'}” <span>Bill</span></p>`)}`,7500,'<div class="wrCoins rain" aria-hidden="true">'+Array.from({length:22},(_,i)=>`<i style="--x:${(i*23)%100}%;--dl:${((i*.41)%3).toFixed(2)}s"></i>`).join('')+'</div>');
  // 14. pipeline
  if(st.pipe){const pp=st.pipe;
    add('pipe','linear-gradient(165deg,#0F2620,#1D4A3E 55%,#3FA07F)',`
      ${wrIn(100,'<p class="wrKick">The pipeline</p>')}
      ${wrIn(300,`<div class="wrGiant">${wrN(pp.n)}<span>businesses on the board</span></div>`)}
      ${wrIn(1000,`<div class="wrRow3"><div><b>${wrFmt(pp.talking)}</b><small>got talking</small></div><div><b>${wrFmt(pp.met)}</b><small>meetings</small></div><div><b>${wrFmt(pp.quoted)}</b><small>quotes sent</small></div></div>`)}
      ${pp.clients.length?wrIn(1700,`<div class="wrClients"><small>Signed</small>${pp.clients.slice(0,6).map((n,i)=>`<span style="--k:${i}">${esc(n)}</span>`).join('')}</div>`):''}`,8000,wrDots(14));}
  // 15. awards
  if(two){const aw=[];const pick=(label,desc,fn)=>{const w=fn(a)===fn(b)?null:(fn(a)>fn(b)?a:b);if(w)aw.push({label,desc,w});};
    pick('Top Gun','most DMs',p=>p.dms);pick('Finisher','most final blows',p=>p.blows);pick('Follow-up Machine','most follow-ups',p=>p.fu);
    pick('Master Angler','most fish',p=>p.fish);pick('Big Spender','most doubloons spent',p=>p.spent);pick('Iron Will','longest streak',p=>p.streak);
    if(a.medStart!=null&&b.medStart!=null&&a.medStart!==b.medStart){const w=a.medStart<b.medStart?a:b;aw.push({label:'Early Bird',desc:'first on deck each day',w});}
    add('awards','linear-gradient(165deg,#1E1408,#3E2A10 55%,#8A6524)',`
      ${wrIn(100,'<p class="wrKick">The crew awards</p>')}
      <div class="wrAwards">${aw.slice(0,6).map((x,i)=>wrIn(400+i*260,`<div class="wrAward">${wrCap(x.w.pid,56)}<span><b>${x.label}</b><small>${esc(x.w.name)} · ${x.desc}</small></span></div>`,'flip')).join('')}</div>`,9500,wrDots(12));}
  // 16. finale
  add('final','linear-gradient(170deg,#0E2A47,#173B63 50%,#C2405A)',`
    ${wrIn(100,'<p class="wrKick">Your 2026 at sea</p>')}
    ${wrIn(300,`<div class="wrCard"><header>${wrCap(me,64)}<div><b>${esc(a.name)}</b><small>Level ${wrFmt(a.level)} · ${wrPersona(a.peak)[0]}</small></div></header>
      <div class="wrGrid"><div><b>${wrFmt(a.dms)}</b><small>DMs</small></div><div><b>${wrFmt(a.best.n)}</b><small>best day</small></div><div><b>${wrFmt(a.blows)}</b><small>final blows</small></div><div><b>${wrFmt(a.fish)}</b><small>fish</small></div><div><b>${wrFmt(a.streak)}</b><small>day streak</small></div><div><b>${wrFmt(a.ach)}</b><small>achievements</small></div></div>
      <footer><span>Crew total</span><b>${wrFmt(T.dms)} DMs · ${wrFmt(B.beaten)} bosses · ${wrFmt(T.cl)} client${T.cl===1?'':'s'}</b></footer></div>`)}
    ${wrIn(1200,`<p class="wrLead">Storm Season hits on 4 January. Batten down the hatches.</p>`)}
    ${wrIn(1600,`<div class="wrEnd"><button class="wrBtn" data-wr="again">Watch again</button><button class="wrBtn solid" data-wr="close">Back to the harbour</button></div>`)}`,0,wrDots(20));
  return S_;}

/* ---------- player ---------- */
function wrHtml(){return `<div class="wr" role="dialog" aria-modal="true" aria-label="2026 Wrapped">
  <div class="wrStage"><div class="wrBars">${WR.slides.map(()=>'<i><b></b></i>').join('')}</div>
  <button class="wrX" data-wr="close" aria-label="Close">${'<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'}</button>${WR.slides.map((s,i)=>`<section class="wrS wr-${s.cls}" data-i="${i}" style="background:${s.bg}" aria-hidden="true"><div class="wrDeco">${s.deco||''}</div><div class="wrBody">${s.body}</div></section>`).join('')}
  <p class="wrPaused" aria-hidden="true">Paused</p></div></div>`;}
const wrReduce=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
function wrCount(el){const end=+el.dataset.count||0;if(wrReduce()||end===0){el.textContent=wrFmt(end);return;}const dur=Math.min(1800,600+Math.log10(end+1)*450);const t0=performance.now();
  const go=t=>{const k=Math.min(1,(t-t0)/dur);const e=1-Math.pow(1-k,4);el.textContent=wrFmt(end*e);if(k<1&&el.isConnected&&!el.__stop)requestAnimationFrame(go);};
  const delay=parseInt((el.closest('.wrIn')||{style:{}}).style.getPropertyValue('--d'))||0;setTimeout(()=>requestAnimationFrame(go),delay+150);}
function wrShow(i){const el=WR.el;if(!el)return;i=Math.max(0,Math.min(WR.n-1,i));WR.i=i;WR.t0=performance.now();WR.paused=false;el.classList.remove('paused');
  el.querySelectorAll('.wrS').forEach((s,k)=>{const on=k===i;s.classList.toggle('on',on);s.classList.toggle('past',k<i);s.setAttribute('aria-hidden',on?'false':'true');
    if(on){s.querySelectorAll('[data-count]').forEach(n=>{n.__stop=false;n.textContent='0';wrCount(n);});s.querySelectorAll('[data-w]').forEach(n=>{n.style.width='0';setTimeout(()=>n.style.width=(+n.dataset.w*100)+'%',900);});}
    else s.querySelectorAll('[data-count]').forEach(n=>n.__stop=true);});
  el.querySelectorAll('.wrBars i').forEach((b,k)=>{b.classList.toggle('done',k<i);b.classList.toggle('now',k===i);const f=b.querySelector('b');if(f)f.style.width=k<i?'100%':'0%';});
  try{if(typeof SND!=='undefined'&&S.sound!==false&&SND.pop&&i>0)SND.pop();}catch(e){}}
function wrTick(){if(!WR.el)return;const s=WR.slides[WR.i];const bar=WR.el.querySelector('.wrBars i.now b');
  if(s&&s.dur&&!WR.paused){const k=(performance.now()-WR.t0)/s.dur;if(bar)bar.style.width=Math.min(100,k*100)+'%';if(k>=1){if(WR.i<WR.n-1)wrShow(WR.i+1);}}
  wrPaint();WR.raf=requestAnimationFrame(wrTick);}
function wrPaint(){const s=WR.el&&WR.el.querySelector('.wrS.on');if(!s)return;const t=performance.now();
  s.querySelectorAll('canvas[data-wrcap]').forEach(cv=>{try{const c=cv.getContext('2d');const k=cv.width/40;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(k,0,0,k,0,0);
    const pid=cv.dataset.wrcap;lvBust(c,20,22+Math.sin(t/700+(pid===WR.st.me?0:1.5))*.35,30,pid,S.players[pid]||{},t,{});}catch(e){}});
  s.querySelectorAll('canvas[data-wrboss]').forEach(cv=>{try{const b=(WR.bosses||[])[+cv.dataset.wrboss];if(!b)return;const c=cv.getContext('2d');const k=cv.width/80;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(k,0,0,k,0,0);
    const esc_=cv.closest('.esc');drawBoss(c,b,40,30+Math.sin(t/600)*1.2,15,esc_?1:.05,t,false,b.kit&&b.kit.floats?null:46);}catch(e){}});}
function wrClose(){if(!WR.el)return;cancelAnimationFrame(WR.raf);const el=WR.el;WR.el=null;el.classList.add('out');setTimeout(()=>el.remove(),350);document.removeEventListener('keydown',wrKey);try{document.documentElement.classList.remove('wrOpen');}catch(e){}}
function wrKey(e){if(!WR.el)return;if(e.key==='Escape')wrClose();else if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();wrShow(WR.i+1);}else if(e.key==='ArrowLeft')wrShow(WR.i-1);}
async function wrOpen(){if(WR.el||!G)return;
  try{if(typeof PIPE!=='undefined'&&!PIPE.src&&typeof pipeStart==='function'&&S.sb)pipeStart();}catch(e){}
  for(let k=0;k<12&&typeof PIPE!=='undefined'&&PIPE.src==='supa'&&!PIPE.ready;k++)await new Promise(r=>setTimeout(r,200));
  let st;try{st=wrStats();WR.st=st;WR.slides=wrSlides(st);}catch(e){console.warn('wrapped',e);toast('<b>The logbook got wet.</b> Try again in a moment.','joke');return;}
  WR.n=WR.slides.length;const host=document.createElement('div');host.innerHTML=wrHtml();const el=host.firstElementChild;document.body.appendChild(el);WR.el=el;
  try{document.documentElement.classList.add('wrOpen');localStorage.setItem('hl_wr26_'+S.me,'1');}catch(e){}
  // tap right for next, left for back, hold anywhere to pause
  let down=0,moved=false,sx=0,sy=0;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;down=performance.now();moved=false;sx=e.clientX;sy=e.clientY;WR.hold=setTimeout(()=>{WR.paused=true;WR.pausedAt=performance.now();el.classList.add('paused');},220);});
  el.addEventListener('pointermove',e=>{if(down&&(Math.abs(e.clientX-sx)>12||Math.abs(e.clientY-sy)>12))moved=true;});
  const up=e=>{if(!down)return;clearTimeout(WR.hold);const held=performance.now()-down;down=0;
    if(WR.paused){WR.paused=false;el.classList.remove('paused');WR.t0+=performance.now()-(WR.pausedAt||performance.now());if(held>220)return;}
    if(moved){const dx=e.clientX-sx,dy=e.clientY-sy;if(dy>90&&Math.abs(dy)>Math.abs(dx))return wrClose();if(Math.abs(dx)>50)return wrShow(WR.i+(dx<0?1:-1));return;}
    const btn=e.target.closest('[data-wr]');const w=btn&&btn.dataset.wr;
    if(w==='close')return wrClose();if(w==='again')return wrShow(0);
    if(e.target.closest('button'))return;
    const left=e.clientX<el.clientWidth*.3;wrShow(WR.i+(left?-1:1));};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>{down=0;clearTimeout(WR.hold);});
  el.addEventListener('click',e=>{const btn=e.target.closest('button[data-wr]');if(!btn)return;e.stopPropagation();const w=btn.dataset.wr;if(w==='close')wrClose();else if(w==='again')wrShow(0);});
  document.addEventListener('keydown',wrKey);
  requestAnimationFrame(()=>{el.classList.add('in');wrShow(0);WR.raf=requestAnimationFrame(wrTick);});}

/* ---------- way in: a card on the Harbour, 28 Dec to 10 Jan ---------- */
function wrCardHtml(){if(!G||G.today<'2026-12-28'||G.today>'2027-01-10')return '';const seen=(()=>{try{return localStorage.getItem('hl_wr26_'+S.me);}catch(e){return null;}})();
  return `<div class="card wrPromo ${seen?'seen':''}"><div class="wrPromoArt" aria-hidden="true"><b>2026</b><span>Wrapped</span></div><div class="grow"><h3>${seen?'Your 2026 Wrapped':'Your 2026 Wrapped is ready'}</h3><p>Every DM, boss, fish and doubloon from the first voyage, in one story.</p></div><button class="btn primary" data-act="wrOpen">${seen?'Watch again':'Watch'}</button></div>`;}
{const _hW=SCREENS.harbour;SCREENS.harbour=function(){const h=_hW.apply(this,arguments);try{const c=wrCardHtml();if(!c)return h;const k='<div class="card today">';return h.includes(k)?h.replace(k,c+k):c+h;}catch(e){return h;}};}
ACT.wrOpen=()=>wrOpen();
if(/[?&]wrapped=1/.test(location.search))setTimeout(()=>{const go=()=>{if(typeof G!=='undefined'&&G&&S.me)wrOpen();else setTimeout(go,500);};go();},1800);
