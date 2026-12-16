/* ============================== FAIR PLAY (16 Dec) ==============================
   1. Darts can't be farmed any more. The aim drifts faster and less predictably, the hand shakes more, and Bill has
      sobered up: he goes for treble 20 every time and usually gets close. Games against Bill are capped at a
      250 stake (no all-in) and 5 a day. Over many games Bill comes out ahead, as a pub should.
   2. James's forfeit for the darts business, 16 to 19 Dec, then it all disappears by itself:
      - The Stocks: a card on both Harbours. Sam can pelt him with tomatoes (free); James can plead (it never works).
      - The Dartboard Fund: 1,000 a day comes out of his doubloons on 17, 18 and 19 Dec, to pay for Bill's new board.
      - Barred from the tables: no stakes at the tavern, Bill won't take his money.
      - The Cheat's Cap: a paper dunce cap on his captain, wherever he appears.
      - The locals: a morning notice from the Cove Court, Bill and Gary in the tavern, and the Herald's front page. */

/* ---------- 1. darts, harder ---------- */
const DARTS_MAX_STAKE=250,DARTS_BILL_PER_DAY=5;
dartAim=function(t){const s=t/1000*1.9;return [DB.cx+Math.sin(s*1.3)*30+Math.sin(s*3.1+1)*14+Math.sin(s*5.3+2)*3,DB.cy+Math.sin(s*1.7+.6)*28+Math.cos(s*2.5)*13+Math.cos(s*4.7)*3];};
dtRelease=function(){const [ax,ay]=dartAim(performance.now());return [ax+gauss()*7,ay+gauss()*7];};
const dtBillGamesToday=()=>tvSpends(S.me).filter(x=>x.item==='tv_bet'&&x.game==='darts'&&x.date===G.today).length;
ACT.dtBillStart=async()=>{if(ffOn(S.me))return ffBarred();
  if(dtBillGamesToday()>=DARTS_BILL_PER_DAY)return toast(`<b>Bill's had enough.</b> ${DARTS_BILL_PER_DAY} games of darts a day. "My arm's going, and so's my patience."`,'joke');
  const st=await tvStakePay('darts',Math.min(tvStakeNow(),DARTS_MAX_STAKE));if(!st)return;
  Object.assign(DT,{mode:'bill',darts:[],fly:null,busy:false,done:false,st,turn:'me',mine:[],bills:[],msg:`Three darts each. Highest total takes the pot. (Stakes top out at ${DARTS_MAX_STAKE} at this board.)`});dtShowBill();dtStartLoop();};
dtBillTurn=async function(){DT.turn='bill';DT.msg=tvPick(['Bill rolls his shoulders. He has stopped drinking during games.','Bill lines one up. He looks worryingly sober.','Bill: "I\'ve been practising."']);dtShowBill();
  for(let i=0;i<3;i++){await new Promise(r=>setTimeout(r,650));const x=DB.cx+gauss()*6,y=DB.cy-30+gauss()*6;await dtFlyTo(x,y,'them');const s=dartAt(x,y);DT.bills.push(s);DT.msg=`Bill: ${s.l}${s.v?` (${s.v})`:''}.`;dtShowBill();}
  await new Promise(r=>setTimeout(r,500));const me=dtSum(DT.mine),bi=dtSum(DT.bills);DT.done=true;
  if(me>bi){DT.msg=`You win ${me} to ${bi}: +${fmtN(DT.st)} ${CN}. Bill checks the board for loose wires.`;await tvPayout('darts',DT.st*2,'win');}
  else if(me===bi){DT.msg=`${me} each. A draw: stake back.`;await tvPayout('darts',DT.st,'push');}
  else{DT.msg=`Bill wins ${bi} to ${me}. "New board, new rules," he says, pocketing it.`;SND.err();}dtShowBill();};

/* ---------- 2. the forfeit ---------- */
const FF={p:'james',from:'2026-12-16',to:'2026-12-19',titheFrom:'2026-12-17',tithe:1000};
function ffOn(p,d){d=d||(G&&G.today);return !!(d&&p===FF.p&&d>=FF.from&&d<=FF.to);}
const ffLive=()=>!!(G&&G.today>=FF.from&&G.today<=FF.to);
const ffName=()=>pnameRaw(FF.p)||'James';
function ffTitheDays(today){let n=0,d=FF.titheFrom;while(d<=FF.to&&d<=today){n++;d=addDays(d,1);}return n;}
// the Dartboard Fund comes out of his doubloons on each forfeit day, no writes needed
{const _dFF=derive;derive=function(){const g=_dFF.apply(this,arguments);try{const pl=g.players[FF.p];if(pl&&g.today>=FF.titheFrom){const t=ffTitheDays(g.today)*FF.tithe;if(t){pl.spent+=t;pl.balance-=t;pl.ffTithe=t;}}}catch(e){}return g;};}
// barred from the tables
function ffBarred(){const l=tvPick(['"Not a chance. Not after what you did to my dartboard."','"Your money\'s no good here till Saturday. Mostly because it was MY money."','"Barred. I\'ve put your name on the wall. Spelt it wrong on purpose."']);
  toast(`<b>Barred from the tables until Saturday night.</b> Bill: ${l}`,'joke');try{VOX.say('bill',l);}catch(e){}return 0;}
{const _sp=tvStakePay;tvStakePay=async function(){if(ffOn(S.me))return ffBarred();return _sp.apply(this,arguments);};}
if(typeof ACT.h2hInvite==='function'){const _hi=ACT.h2hInvite;ACT.h2hInvite=function(){if(ffOn(S.me))return ffBarred();return _hi.apply(this,arguments);};}
// the Cheat's Cap
{const _dkF=drawKeeper;drawKeeper=function(c,x,y,pid,pl,t,opts={}){const r=_dkF.apply(this,arguments);try{if(pid===FF.p&&ffLive()&&!opts.chicken){
  c.save();poly(c,[[x+.8,y+1.6],[x+4,y-8.2],[x+7.2,y+1.6]],'#F6F1E4');c.strokeStyle='#3F3A30';c.lineWidth=.35;c.beginPath();c.moveTo(x+.8,y+1.6);c.lineTo(x+4,y-8.2);c.lineTo(x+7.2,y+1.6);c.closePath();c.stroke();
  R(c,x+.5,y-.6,7,2.2,'#C8102E');c.fillStyle='#FFF';c.font='800 1.55px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CHEAT',x+4,y+.5);c.restore();}}catch(e){}return r;};}

// the locals have their say
const FF_LINES={
 court:[['bill','The Cove Court finds James guilty of making a mockery of my dartboard. Three days in the stocks, 1,000 a day to the Dartboard Fund, and barred from my tables till Saturday night.'],
  ['gary','Day two of James in the stocks. I\'ve started charging for tomatoes. Not to Sam. Sam gets them free. I\'m not a monster.'],
  ['crumb','Last day in the stocks, love. I\'ve made you a sandwich. Gary ate it. Tomorrow you\'re a free man.'],
  ['oldtom','I cheated at darts once, in 1803. Look where it got me. Learn from Tom.']],
 james:['"I\'ve put your picture behind the bar. Facing the wall." Bill','"Doubloons in, doubloons out. Mostly out." Gary','"Bill wants his board back the way you found it. Honest." Mrs Crumb','"Plead all you like, matey. The stocks don\'t have ears. I do, but I\'m dead." Old Tom'],
 sam:['"Tomatoes are free for you. Aim for the hat." Gary','"Keep your eye on your purse while he\'s about." Bill','"Poor lamb. Throw a soft one." Mrs Crumb'],
 plead:['The stocks creak. Nobody moves.','Gary laughs so hard he falls off the post.','Bill: "Write it down. I\'ll read it on Sunday."','A gull lands on your head. That\'s a no.','Mrs Crumb pats your hand and walks away.','Old Tom: "I pleaded in 1803. Still here."']};
function ffDayIdx(){return Math.max(0,Math.min(3,Math.round((new Date(G.today+'T12:00:00Z')-new Date(FF.from+'T12:00:00Z'))/864e5)));}
function ffTomatoes(){const t=(C().forfeit||{}).tom||{};return Object.values(t).filter(x=>x&&x.ts&&x.d>=FF.from).length;}
const ffTomToday=p=>Object.values(((C().forfeit||{}).tom)||{}).filter(x=>x&&x.by===p&&x.d===G.today).length;
ACT.ffTomato=async()=>{if(!ffLive()||S.me===FF.p)return;if(ffTomToday(S.me)>=20)return toast('<b>Out of tomatoes.</b> Gary ate the rest. Back tomorrow.','joke');
  try{await writeConfig({forfeit:{tom:{[uid()]:{by:S.me,d:G.today,ts:Date.now()}}}});}catch(e){return writeFail(e);}FF.splat=Date.now();try{SND.pop();}catch(e){}
  toast(tvPick(['<b>Splat.</b> Right on the hat.','<b>Splat.</b> Gary applauds.','<b>Splat.</b> A gull takes the leftovers.','<b>Splat.</b> Bill writes it on the chalkboard.']),'joke');render();};
ACT.ffPlead=()=>{toast(`<b>You plead for mercy.</b> ${tvPick(FF_LINES.plead)}`,'joke');};
function ffCardHtml(){const n=ffTomatoes();const me=S.me===FF.p;const paid=(G.players[FF.p]||{}).ffTithe||0;const left=3*FF.tithe-paid;const nm=esc(ffName());
  const line=me?FF_LINES.james[ffDayIdx()%FF_LINES.james.length]:FF_LINES.sam[ffDayIdx()%FF_LINES.sam.length];
  return `<div class="card ffCard"><canvas class="ffCv" width="360" height="200" aria-hidden="true"></canvas><div class="ffTxt"><small>The Cove Court</small>
   <h3>${me?'You\'re in the stocks':`${nm} is in the stocks`}</h3><p>${me?'For the darts business. Until Saturday night: barred from the tables, 1,000 a day to Bill\'s Dartboard Fund, and the cap stays on.':'For the darts business. Until Saturday night: barred from the tables, 1,000 a day to Bill\'s Dartboard Fund, and the cap stays on.'}</p>
   <p class="ffQuote">${esc(line)}</p><div class="ffStats"><span><b>${fmtN(n)}</b> tomato${n===1?'':'es'}</span><span><b>${fmtN(paid)}</b> paid to the Fund${left>0?` · ${fmtN(left)} to go`:''}</span></div>
   <div class="row">${me?'<button class="btn" data-act="ffPlead">Plead for mercy</button>':'<button class="btn primary" data-act="ffTomato">Throw a tomato</button>'}</div></div></div>`;}
{const _hFF=SCREENS.harbour;SCREENS.harbour=function(){const h=_hFF.apply(this,arguments);try{if(!ffLive())return h;const k='<div class="card today">';return h.includes(k)?h.replace(k,ffCardHtml()+k):ffCardHtml()+h;}catch(e){return h;}};}
(function ffLoop(){const run=()=>{document.querySelectorAll('canvas.ffCv').forEach(cv=>{const c=cv.getContext('2d');const t=performance.now();c.setTransform(cv.width/90,0,0,cv.width/90,0,0);c.clearRect(0,0,90,50);
    const sky=c.createLinearGradient(0,0,0,50);sky.addColorStop(0,'#F7E7C4');sky.addColorStop(1,'#E9CFA0');c.fillStyle=sky;c.fillRect(0,0,90,50);R(c,0,40,90,10,'#B98A56');R(c,0,40,90,.8,'#8E6438');
    // the stocks
    R(c,30,24,1.6,17,'#6B4A2E');R(c,58,24,1.6,17,'#6B4A2E');rr(c,26,22.4,38,4.6,1,'#8A5E38');R(c,26,24.4,38,.5,'#6B4A2E');
    const pl=G.players[FF.p]||{};try{c.save();c.translate(45,30);c.scale(1.6,1.6);drawKeeper(c,-4,-14,FF.p,pl,t);c.restore();}catch(e){}
    rr(c,26,22.4,38,4.6,1,'rgba(138,94,56,.96)');disc(c,38,24.7,1.4,'#E8B98E');disc(c,52,24.7,1.4,'#E8B98E');
    // splats, one per tomato (up to 40 drawn)
    const n=Math.min(40,ffTomatoes());for(let i=0;i<n;i++){const r=h32('ff'+i)>>>0;const x=28+(r%34),y=8+((r>>>6)%30);disc(c,x,y,.9+((r>>>3)%3)*.3,'rgba(200,30,40,.85)');disc(c,x+.6,y-.4,.4,'rgba(255,120,120,.8)');}
    // a fresh tomato in flight
    if(FF.splat&&t-FF.splat<700){const u=(t-FF.splat)/700;disc(c,90-u*45,30-Math.sin(u*Math.PI)*18,1.3,'#D7263D');}
    // Gary on the post, delighted
    try{c.save();c.translate(60.5,17+Math.abs(Math.sin(t/300))*-.8);c.scale(.9,.9);drawGull(c,-5,-4,t);c.restore();}catch(e){}
    c.fillStyle='#5A3A26';c.font='700 3.6px Nunito,sans-serif';c.textAlign='center';c.fillText('THE STOCKS',45,47.4);});requestAnimationFrame(run);};requestAnimationFrame(run);})();
// once a day, the Cove Court sends word
function ffNotice(){if(!ffLive()||!G||!S.me)return;const k='ff_seen_'+S.me+'_'+G.today;try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1');}catch(e){return;}
  const [who,line]=FF_LINES.court[ffDayIdx()];const nm={bill:'Barnacle Bill',gary:'Gary',crumb:'Mrs Crumb',oldtom:'Old Tom'}[who];
  setTimeout(()=>{if(!$('#modal').hidden)return setTimeout(()=>{try{localStorage.removeItem(k);}catch(e){}ffNotice();},4000);openModal(`<div class="ffNote"><small>Notice from the Cove Court</small><h2>${S.me===FF.p?'You\'re in the stocks':`${esc(ffName())} is in the stocks`}</h2><p class="ffSay"><b>${nm}:</b> "${esc(line)}"</p>
    <p class="tiny muted">Until Saturday 19 December, end of day. Then the cap comes off and all is forgiven. Mostly.</p><button class="btn primary" data-act="closeModal">${S.me===FF.p?'Fair enough':'Ha'}</button></div>`);try{VOX.say(who,line);}catch(e){}},1600);}
{const _rFF=render;let ffDone=false;render=function(){const r=_rFF.apply(this,arguments);if(!ffDone&&G&&S.me){ffDone=true;ffNotice();}return r;};}
// the tavern knows
{const _tFF=SCREENS.tavern;SCREENS.tavern=function(){let h=_tFF.apply(this,arguments);try{if(!ffLive())return h;const k='<div class="card tvGames">';const me=S.me===FF.p;
  const card=`<div class="card ffBar"><b>${me?'You\'re barred from the tables':`${esc(ffName())} is barred from the tables`}</b><small>${me?'Until Saturday night. Bill: "Drinks, yes. Darts, cards, dice, anything with money in it: no."':'Until Saturday night, for the darts business. Bill has stuck his picture behind the bar, facing the wall.'}</small></div>`;
  h=h.includes(k)?h.replace(k,card+k):h;}catch(e){}return h;};}
// the Herald runs the story
const FF_HEADS={'2026-12-16':'DARTS SCANDAL: BILL\'S BOARD RIGGED, CAPTAIN JAMES IN THE STOCKS','2026-12-17':'DAY TWO IN THE STOCKS: TOMATO PRICES SOAR','2026-12-18':'FINAL DAY OF SHAME. BILL INSTALLS NEW DARTBOARD, \"CHEAT-PROOF\"'};
{const _hdF=herald;herald=function(date){const h=_hdF.apply(this,arguments);try{if(FF_HEADS[date])h.head=FF_HEADS[date].replace('CAPTAIN JAMES',(ffName()||'JAMES').toUpperCase());}catch(e){}return h;};}
