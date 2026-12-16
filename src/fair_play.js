/* ============================== FAIR PLAY (16 Dec) ==============================
   1. Darts can't be farmed any more. The aim drifts faster and less predictably, the hand shakes more, and Bill has
      sobered up: he goes for treble 20 every time and usually gets close. Games against Bill are capped at a
      250 stake (no all-in) and 5 a day. Over many games Bill comes out ahead, as a pub should.
   2. James's forfeit for the darts business, 16 to 19 Dec, then it all disappears by itself. No money is taken:
      - The Stocks: a card on both Harbours. Sam can pelt him with tomatoes (free); James can plead (it never works).
      - Bill is in a mood: he grumbles about the scam whenever either of you is in the tavern.
      - The Cheat's Cap: a paper dunce cap on his captain, wherever he appears.
      - The locals: a morning notice from the Cove Court, Bill and Gary in the tavern, and the Herald's front page.
   3. Bill never really forgets. After the forfeit he brings the darts business up now and then. */

/* ---------- 1. darts, harder ---------- */
const DARTS_MAX_STAKE=250,DARTS_BILL_PER_DAY=5;
dartAim=function(t){const s=t/1000*1.9;return [DB.cx+Math.sin(s*1.3)*30+Math.sin(s*3.1+1)*14+Math.sin(s*5.3+2)*3,DB.cy+Math.sin(s*1.7+.6)*28+Math.cos(s*2.5)*13+Math.cos(s*4.7)*3];};
dtRelease=function(){const [ax,ay]=dartAim(performance.now());return [ax+gauss()*7,ay+gauss()*7];};
const dtBillGamesToday=()=>tvSpends(S.me).filter(x=>x.item==='tv_bet'&&x.game==='darts'&&x.date===G.today).length;
ACT.dtBillStart=async()=>{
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
const FF={p:'james',from:'2026-12-16',to:'2026-12-19'};
function ffOn(p,d){d=d||(G&&G.today);return !!(d&&p===FF.p&&d>=FF.from&&d<=FF.to);}
const ffLive=()=>!!(G&&G.today>=FF.from&&G.today<=FF.to);
const ffName=()=>pnameRaw(FF.p)||'James';
// the Cheat's Cap
{const _dkF=drawKeeper;drawKeeper=function(c,x,y,pid,pl,t,opts={}){const r=_dkF.apply(this,arguments);try{if(pid===FF.p&&ffLive()&&!opts.chicken){
  c.save();poly(c,[[x+.8,y+1.6],[x+4,y-8.2],[x+7.2,y+1.6]],'#F6F1E4');c.strokeStyle='#3F3A30';c.lineWidth=.35;c.beginPath();c.moveTo(x+.8,y+1.6);c.lineTo(x+4,y-8.2);c.lineTo(x+7.2,y+1.6);c.closePath();c.stroke();
  R(c,x+.5,y-.6,7,2.2,'#C8102E');c.fillStyle='#FFF';c.font='800 1.55px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CHEAT',x+4,y+.5);c.restore();}}catch(e){}return r;};}

// the locals have their say
const FF_LINES={
 court:[['bill','The Cove Court finds James guilty of making a mockery of my dartboard. Three days in the stocks and a cap that says what he is. And I\'m not happy. Not happy at all.'],
  ['gary','Day two of James in the stocks. I\'ve started charging for tomatoes. Not to Sam. Sam gets them free. I\'m not a monster.'],
  ['crumb','Last day in the stocks, love. I\'ve made you a sandwich. Gary ate it. Tomorrow you\'re a free man.'],
  ['oldtom','I cheated at darts once, in 1803. Look where it got me. Learn from Tom.']],
 james:['"I\'ve put your picture behind the bar. Facing the wall." Bill','"Doubloons in, doubloons out. Mostly out." Gary','"Bill wants his board back the way you found it. Honest." Mrs Crumb','"Plead all you like, matey. The stocks don\'t have ears. I do, but I\'m dead." Old Tom'],
 sam:['"Tomatoes are free for you. Aim for the hat." Gary','"Keep your eye on your purse while he\'s about." Bill','"Poor lamb. Throw a soft one." Mrs Crumb'],
 plead:['The stocks creak. Nobody moves.','Gary laughs so hard he falls off the post.','Bill: "Write it down. I\'ll read it on Sunday."','A gull lands on your head. That\'s a no.','Mrs Crumb pats your hand and walks away.','Old Tom: "I pleaded in 1803. Still here."']};
function ffDayIdx(){return Math.max(0,Math.min(3,Math.round((new Date(G.today+'T12:00:00Z')-new Date(FF.from+'T12:00:00Z'))/864e5)));}
function ffTomatoes(){const t=(C().forfeit||{}).tom||{};return Object.values(t).filter(x=>x&&x.ts&&x.d>=FF.from).length;}
const ffTomToday=p=>Object.values(((C().forfeit||{}).tom)||{}).filter(x=>x&&x.by===p&&x.d===G.today).length;
ACT.ffTomato=async()=>{if(!ffLive()||S.me===FF.p)return;if(FF.anim&&performance.now()-FF.anim.t0<FF_FLY)return;if(ffTomToday(S.me)>=20)return toast('<b>Out of tomatoes.</b> Gary ate the rest. Back tomorrow.','joke');
  ffThrow();try{SND.pop();setTimeout(()=>{try{SND.splash();}catch(e){}},FF_FLY);}catch(e){}
  try{await writeConfig({forfeit:{tom:{[uid()]:{by:S.me,d:G.today,ts:Date.now()}}}});}catch(e){FF.anim=null;return writeFail(e);}
  toast(tvPick(['<b>Splat.</b> Right on the hat.','<b>Splat.</b> Gary applauds.','<b>Splat.</b> A gull takes the leftovers.','<b>Splat.</b> Bill writes it on the chalkboard.']),'joke');render();};
ACT.ffPlead=()=>{toast(`<b>You plead for mercy.</b> ${tvPick(FF_LINES.plead)}`,'joke');};
function ffCardHtml(){const n=ffTomatoes();const me=S.me===FF.p;const nm=esc(ffName());
  const line=me?FF_LINES.james[ffDayIdx()%FF_LINES.james.length]:FF_LINES.sam[ffDayIdx()%FF_LINES.sam.length];
  return `<div class="card ffCard"><canvas class="ffCv" width="360" height="200" aria-hidden="true"></canvas><div class="ffTxt"><small>The Cove Court</small>
   <h3>${me?'You\'re in the stocks':`${nm} is in the stocks`}</h3><p>For the darts business. Until Saturday night the cap stays on, Bill is in a mood, and ${me?'Sam has':'you have'} a basket of tomatoes.</p>
   <p class="ffQuote">${esc(line)}</p><div class="ffStats"><span><b>${fmtN(n)}</b> tomato${n===1?'':'es'}</span><span>Released <b>Sunday</b></span></div>
   <div class="row">${me?'<button class="btn" data-act="ffPlead">Plead for mercy</button>':'<button class="btn primary" data-act="ffTomato">Throw a tomato</button>'}</div></div></div>`;}
{const _hFF=SCREENS.harbour;SCREENS.harbour=function(){const h=_hFF.apply(this,arguments);try{if(!ffLive())return h;const k='<div class="card today">';return h.includes(k)?h.replace(k,ffCardHtml()+k):ffCardHtml()+h;}catch(e){return h;}};}
// the stocks scene: drawn at the screen's real pixel density so it stays sharp
const FF_FLY=520,FF_HIT=900;
function ffThrow(base){const r=Math.random();FF.anim={base:base==null?ffTomatoes():base,t0:performance.now(),sx:96,sy:44+r*4,tx:44.2+Math.random()*2.4,ty:18+Math.random()*2.5,spin:(r<.5?-1:1)*(10+r*6),drops:Array.from({length:11},(_,k)=>{const a=-Math.PI*(.05+.9*k/10),v=9+Math.random()*14;return {vx:Math.cos(a)*v*(Math.random()<.5?1:-1),vy:Math.sin(a)*v,r:.35+Math.random()*.5};})};}
function ffTomatoDraw(c,x,y,rot,sc){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);
  const g=c.createRadialGradient(-.5,-.6,.2,0,0,2);g.addColorStop(0,'#FF6B5E');g.addColorStop(.6,'#E0283A');g.addColorStop(1,'#A8141F');c.fillStyle=g;c.beginPath();c.ellipse(0,0,2,1.8,0,0,TAU);c.fill();
  c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-.75,-.7,.5,.32,-.5,0,TAU);c.fill();
  c.fillStyle='#3E8E3A';for(let k=0;k<5;k++){c.save();c.rotate(k*TAU/5);c.beginPath();c.ellipse(0,-1.75,.28,.7,0,0,TAU);c.fill();c.restore();}disc(c,0,-1.75,.3,'#2E6B2B');c.restore();}
function ffSplatDraw(c,x,y,sz,seed,a){c.save();c.globalAlpha=a;const r0=h32('sp'+seed)>>>0;c.fillStyle='#C81E2E';c.beginPath();
  for(let k=0;k<=14;k++){const an=k/14*TAU,rr=sz*(.75+((r0>>>(k%24))&7)/16);c[k?'lineTo':'moveTo'](x+Math.cos(an)*rr,y+Math.sin(an)*rr*.85);}c.closePath();c.fill();
  for(let k=0;k<4;k++){const an=((r0>>>(k*5))&31)/32*TAU,d=sz*1.5;disc(c,x+Math.cos(an)*d,y+Math.sin(an)*d*.85,sz*.28,'#C81E2E');}
  disc(c,x-sz*.3,y-sz*.25,sz*.3,'rgba(255,140,140,.75)');disc(c,x+sz*.2,y+sz*.1,sz*.18,'#F3D36B');c.restore();}
(function ffLoop(){const run=()=>{const t=performance.now();const cvs=document.querySelectorAll('canvas.ffCv');
  if(cvs.length){const n=ffTomatoes();if(FF.lastN!=null&&n>FF.lastN&&!(FF.anim&&t-FF.anim.t0<FF_FLY+FF_HIT+400)){ffThrow(FF.lastN);try{setTimeout(()=>SND.splash(),FF_FLY);}catch(e){}}FF.lastN=n;}
  cvs.forEach(cv=>{const dpr=Math.min(3,window.devicePixelRatio||1),cw=cv.clientWidth||360,W=Math.round(cw*dpr),H=Math.round(W*50/90);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    const c=cv.getContext('2d');const k=W/90;c.setTransform(k,0,0,k,0,0);c.imageSmoothingEnabled=true;c.clearRect(0,0,90,50);
    const A=FF.anim,at=A?t-A.t0:1e9;const hit=at>=FF_FLY&&at<FF_FLY+FF_HIT,hu=hit?(at-FF_FLY)/FF_HIT:0;
    const shake=hit?Math.sin(hu*40)*(1-hu)*1.6:0,squash=hit?1-Math.sin(Math.min(1,hu*3)*Math.PI)*.12:1;
    const sky=c.createLinearGradient(0,0,0,50);sky.addColorStop(0,'#F7E7C4');sky.addColorStop(1,'#E9CFA0');c.fillStyle=sky;c.fillRect(0,0,90,50);R(c,0,40,90,10,'#B98A56');R(c,0,40,90,.8,'#8E6438');
    R(c,30,27,1.6,14,'#6B4A2E');R(c,58,27,1.6,14,'#6B4A2E');rr(c,26,25.4,38,4.6,1,'#8A5E38');R(c,26,27.4,38,.5,'#6B4A2E');
    const pl=G.players[FF.p]||{};try{c.save();c.translate(45+shake,34);c.scale(1.45,1.45*squash);drawKeeper(c,-4,-14,FF.p,pl,t);c.restore();}catch(e){}
    rr(c,26,25.4,38,4.6,1,'rgba(138,94,56,.97)');disc(c,38+shake*.4,27.7,1.4,'#E8B98E');disc(c,52+shake*.4,27.7,1.4,'#E8B98E');
    // old splats stuck to him and the stocks (the newest one is drawn by the animation while it plays)
    const n=Math.min(30,A&&at<FF_FLY+FF_HIT?Math.min(ffTomatoes(),A.base):ffTomatoes());for(let i=0;i<n;i++){const r=h32('ff'+i)>>>0;const onFace=i%3===0;
      const x=onFace?41.5+(r%8):28+(r%34),y=onFace?16+((r>>>6)%6):24+((r>>>6)%6);ffSplatDraw(c,x,y,.9+((r>>>3)%3)*.25,i,.9);}
    // Gary on the post, laughing when one lands
    const gb=hit?Math.abs(Math.sin(hu*30))*1.6*(1-hu):Math.abs(Math.sin(t/300))*.8;try{c.save();c.translate(60.5,20-gb);c.scale(.9,.9);drawGull(c,-5,-4,t);c.restore();}catch(e){}
    if(A&&at<FF_FLY){// the throw: a spinning tomato on an arc, with a little shadow on the ground
      const u=at/FF_FLY,x=A.sx+(A.tx-A.sx)*u,y=A.sy+(A.ty-A.sy)*u-Math.sin(u*Math.PI)*14;c.fillStyle='rgba(60,30,10,.18)';c.beginPath();c.ellipse(x,41,1.8*(1-u*.4),.5,0,0,TAU);c.fill();
      ffTomatoDraw(c,x,y,A.spin*u,1-u*.15);}
    else if(hit){// splat: it squashes, juice flies, then it sticks
      const sq=Math.min(1,hu*6);ffSplatDraw(c,A.tx,A.ty,1.6+sq*.9,'new'+Math.round(A.t0),1);
      if(hu<.55){const dt=hu*FF_HIT/1000;A.drops.forEach(d=>disc(c,A.tx+d.vx*dt,A.ty+d.vy*dt+30*dt*dt,d.r*(1-hu),'#D7263D'));}
      if(hu<.22){c.strokeStyle='rgba(255,255,255,'+(1-hu/.22)+')';c.lineWidth=.35;c.beginPath();c.arc(A.tx,A.ty,2+hu*24,0,TAU);c.stroke();}
      if(hu>.08&&hu<.85){c.save();c.globalAlpha=Math.min(1,(hu-.08)*8)*(hu>.7?(.85-hu)/.15:1);rr(c,63.5,9.5,9,4.2,1.6,'#FFFFFF');poly(c,[[65.5,13.4],[64.4,15.2],[67.2,13.4]],'#FFFFFF');
        c.fillStyle='#5A3A26';c.font='800 2.6px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HA!',68,11.7);c.restore();}}
    c.fillStyle='#5A3A26';c.font='700 3.6px Nunito,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillText('THE STOCKS',45,47.4);});
  requestAnimationFrame(run);};requestAnimationFrame(run);})();
// once a day, the Cove Court sends word
function ffNotice(){if(!ffLive()||!G||!S.me)return;const k='ff_seen_'+S.me+'_'+G.today;try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1');}catch(e){return;}
  const [who,line]=FF_LINES.court[ffDayIdx()];const nm={bill:'Barnacle Bill',gary:'Gary',crumb:'Mrs Crumb',oldtom:'Old Tom'}[who];
  setTimeout(()=>{if(!$('#modal').hidden)return setTimeout(()=>{try{localStorage.removeItem(k);}catch(e){}ffNotice();},4000);openModal(`<div class="ffNote"><small>Notice from the Cove Court</small><h2>${S.me===FF.p?'You\'re in the stocks':`${esc(ffName())} is in the stocks`}</h2><p class="ffSay"><b>${nm}:</b> "${esc(line)}"</p>
    <p class="tiny muted">Until Saturday 19 December, end of day. Then the cap comes off and all is forgiven. Mostly.</p><button class="btn primary" data-act="closeModal">${S.me===FF.p?'Fair enough':'Ha'}</button></div>`);try{VOX.say(who,line);}catch(e){}},1600);}
{const _rFF=render;let ffDone=false;render=function(){const r=_rFF.apply(this,arguments);if(!ffDone&&G&&S.me){ffDone=true;ffNotice();}return r;};}
// Bill is not happy (for the three days), and never quite forgets
const FF_BILL={
 james:['Oh. It\'s you. Board\'s been fixed, by the way. Fixed properly.','I\'ve counted the darts. All of them. Twice.','You can drink here. You can sit there. You can stop looking at my dartboard.','Grog, is it? Paid for with WHOSE money?','I had that board thirty years. Thirty years! Never once did it pay out like a fruit machine.','I\'m not talking to you. ...Grog? Fine. But I\'m not talking to you.','Mind the hat. Gary\'s been aiming for it all day.','The parrot saw everything. The parrot is a witness.'],
 sam:['Has he been in? James? If he comes in, I\'m busy. I\'m always busy.','Four hundred thousand. Off MY board. I\'ve had to sell a barrel.','Throw a tomato for me, would you? My arm\'s not what it was.','New rule: nobody touches the dartboard who has the word "James" in their name.','I trusted that man with a dart. Never again.','He wants his hull back, I hear. He can want.']};
const FF_LATER={
 james:['Board\'s behaving, in case you were wondering. Unlike some.','Remember the darts? I do. Every night.','Fancy a game? Joking. I\'m joking. Mostly.','Gary still talks about the stocks. Well, squawks.','I\'ve still got a tomato stain on the wall with your name on it.'],
 sam:['Your mate behaving himself? I\'m keeping one eye on the dartboard, just in case.','Never forget, that\'s my motto. Specifically about darts.','I\'ve framed the Herald from that week. Front page. Behind the bar.','Still finding tomato in the floorboards.']};
const ffMood=()=>ffLive()&&G&&G.today<=FF.to;
const ffLater=()=>G&&G.today>FF.to;
{const _nl=tvNextLine;tvNextLine=function(){try{const who=S.me===FF.p?'james':'sam';
  if(ffMood()&&Math.random()<.6)return tvPick(FF_BILL[who]);
  if(ffLater()&&Math.random()<.07)return tvPick(FF_LATER[who]);}catch(e){}return _nl.apply(this,arguments);};}
{const _te=tvEnter;tvEnter=function(){const r=_te.apply(this,arguments);try{if(ffMood()&&tvOpenNow())tvSetLine(S.me===FF.p?tvPick(['Oh. It\'s you.','Look what the tide dragged in. Hat suits you.','We\'re closed. ...We\'re not closed. I just wish we were.']):tvPick(['Sam! Thank goodness. Has HE been in?','Close the door, quick. In case he follows you.']),'');}catch(e){}return r;};}
{const _tFF=SCREENS.tavern;SCREENS.tavern=function(){let h=_tFF.apply(this,arguments);try{if(!ffMood())return h;const k='<div class="card tvGames">';const me=S.me===FF.p;
  const card=`<div class="card ffBar"><b>Bill is not happy</b><small>${me?'Not since the darts business. He\'ll serve you, but he won\'t smile about it. Until Saturday, at least.':`Not since ${esc(ffName())}'s darts business. He's put ${esc(ffName())}'s picture behind the bar, facing the wall.`}</small></div>`;
  h=h.includes(k)?h.replace(k,card+k):h;}catch(e){}return h;};}
// the Herald runs the story
const FF_HEADS={'2026-12-16':'DARTS SCANDAL: BILL\'S BOARD RIGGED, CAPTAIN JAMES IN THE STOCKS','2026-12-17':'DAY TWO IN THE STOCKS: TOMATO PRICES SOAR','2026-12-18':'FINAL DAY OF SHAME. BILL INSTALLS NEW DARTBOARD, \"CHEAT-PROOF\"'};
{const _hdF=herald;herald=function(date){const h=_hdF.apply(this,arguments);try{if(FF_HEADS[date])h.head=FF_HEADS[date].replace('CAPTAIN JAMES',(ffName()||'JAMES').toUpperCase());}catch(e){}return h;};}
