/* ============================== THE RUSTY ANCHOR: DARTS, PROPERLY (1 Dec) ==============================
   A real board (numbers, trebles, doubles, bulls) and an aim that drifts over it: tap the board or Throw to let go,
   and you score exactly where the dart lands.
   - Free throw: one a day, pays what you score (a bullseye pays 50).
   - vs Bill: three darts each for your stake, highest total takes both stakes, a tie gives it back.
   - vs the other captain: the same board; your own phone throws and the host just adds it up. */
const DART_ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const DB={cx:120,cy:90,r:52,dbl:46.5,tre0:27.5,tre1:32.5,ob:7,bull:3.4};
function dartAt(x,y){const dx=x-DB.cx,dy=y-DB.cy,r=Math.hypot(dx,dy);if(r<=DB.bull)return{v:50,l:'Bullseye'};if(r<=DB.ob)return{v:25,l:'Outer bull'};if(r>DB.r)return{v:0,l:'Missed the board'};
  let a=Math.atan2(dy,dx)+Math.PI/2;a=((a%TAU)+TAU)%TAU;const n=DART_ORDER[Math.floor((a+Math.PI/20)/(Math.PI/10))%20];
  if(r>=DB.dbl)return{v:n*2,l:'Double '+n};if(r>=DB.tre0&&r<=DB.tre1)return{v:n*3,l:'Treble '+n};return{v:n,l:String(n)};}
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v);};
// the aim wanders on a smooth, never-repeating path over the middle of the board
function dartAim(t){const s=t/1000*1.05;return [DB.cx+Math.sin(s*1.3)*26+Math.sin(s*2.9+1)*12,DB.cy+Math.sin(s*1.7+.6)*24+Math.cos(s*2.3)*11];}

/* ---------- drawing ---------- */
function drawBoard(c,t,darts,aim,fly){c.fillStyle='#5A3A26';c.fillRect(0,0,240,180);c.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<8;i++)c.fillRect(0,i*24,240,1);
  const {cx,cy}=DB;disc(c,cx+1.5,cy+2.5,63,'rgba(0,0,0,.25)');disc(c,cx,cy,63,'#1E1A16');
  for(let k=0;k<20;k++){const a0=-Math.PI/2+k*Math.PI/10-Math.PI/20,a1=a0+Math.PI/10,dark=k%2===0;
    const seg=(r0,r1,col)=>{c.fillStyle=col;c.beginPath();c.arc(cx,cy,r1,a0,a1);c.arc(cx,cy,r0,a1,a0,true);c.closePath();c.fill();};
    seg(0,DB.r,dark?'#22201C':'#F2E6C8');seg(DB.dbl,DB.r,dark?'#C8102E':'#2F8F4E');seg(DB.tre0,DB.tre1,dark?'#C8102E':'#2F8F4E');
    const am=a0+Math.PI/20;c.fillStyle='#F4EFE4';c.font='600 6.2px Nunito,Inter,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(DART_ORDER[k],cx+Math.cos(am)*57.6,cy+Math.sin(am)*57.6);}
  c.strokeStyle='rgba(200,200,200,.5)';c.lineWidth=.3;[DB.r,DB.dbl,DB.tre1,DB.tre0].forEach(r=>{c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();});
  disc(c,cx,cy,DB.ob,'#2F8F4E');disc(c,cx,cy,DB.bull,'#C8102E');
  // darts already thrown: gold flights are yours, blue are theirs
  (darts||[]).forEach(d=>{if(d.who==='ghost'){const a=.55+.25*Math.sin(t/240+d.x);c.save();c.globalCompositeOperation='lighter';glowAt(c,d.x,d.y,6,'150,220,255',.6*a);c.restore();disc(c,d.x,d.y,1.3,`rgba(200,240,255,${a})`);}else dartSprite(c,d.x,d.y,d.who==='them'?'#4A7EC2':'#E0A030',1);});
  if(fly&&fly.who!=='ghost'){const u=fly.u,x=fly.x+(1-u)*120,y=fly.y-(1-u)*30-Math.sin(u*Math.PI)*22;dartSprite(c,x,y,fly.who==='them'?'#4A7EC2':'#E0A030',1);}
  if(aim){const [x,y]=aim;c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=.9;c.beginPath();c.arc(x,y,5,0,TAU);c.stroke();
    c.beginPath();c.moveTo(x-8,y);c.lineTo(x-2.5,y);c.moveTo(x+2.5,y);c.lineTo(x+8,y);c.moveTo(x,y-8);c.lineTo(x,y-2.5);c.moveTo(x,y+2.5);c.lineTo(x,y+8);c.stroke();disc(c,x,y,.8,'#FFFFFF');}}
// the tip sits exactly on the point that scored
function dartSprite(c,x,y,flight,a){c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(-.5);disc(c,0,0,1,'rgba(0,0,0,.35)');R(c,5,-1,12,2,'#C9CDD4');R(c,8,-1.2,3,2.4,'#8A9099');
  poly(c,[[15,-1],[22,-4.2],[22,4.2],[15,1]],flight);poly(c,[[5,-1.4],[0,0],[5,1.4]],'#8A9099');c.restore();}

/* ---------- one game at a time ---------- */
const DT={mode:null,darts:[],fly:null,busy:false,raf:0};
function dtLoop(){const cv=document.getElementById('dartCv');if(!cv||!DT.mode){DT.raf=0;return;}const c=cv.getContext('2d');c.setTransform(cv.width/240,0,0,cv.width/240,0,0);
  const now=performance.now();if(DT.fly){DT.fly.u=Math.min(1,(now-DT.fly.t0)/380);}
  drawBoard(c,now,DT.darts,dtCanAim()?dartAim(now):null,DT.fly);DT.raf=requestAnimationFrame(dtLoop);}
function dtStartLoop(){if(!DT.raf)DT.raf=requestAnimationFrame(dtLoop);}
function dtCanAim(){if(DT.busy||DT.fly)return false;if(DT.mode==='free')return !DT.done;if(DT.mode==='bill'||DT.mode==='tom')return !DT.done&&DT.turn==='me';if(DT.mode==='h2h'){const g=H2H.g;if(!g||g.done)return false;const n=g.throws[S.me].length;return n<3&&!(DT.wait>n);}return false;}
// throw where the aim is right now, with a little shake of the hand
function dtRelease(){const [ax,ay]=dartAim(performance.now());return [ax+gauss()*2.6,ay+gauss()*2.6];}
function dtFlyTo(x,y,who){return new Promise(res=>{DT.fly={x,y,u:0,t0:performance.now(),who};setTimeout(()=>{DT.fly=null;DT.darts.push({x,y,who});SND.pop();res();},400);});}
const dtSum=l=>l.reduce((s,d)=>s+d.v,0);
const dtCanvas=()=>`<canvas id="dartCv" class="dartCv" width="720" height="540" data-act="dtThrow" aria-label="Dartboard. Tap to throw."></canvas>`;

/* ---------- free throw: one a day, pays what you score ---------- */
ACT.tvDarts=()=>{const key='tv_dart_'+G.today;if(G.players[S.me].claimed.has(key))return toast('<b>One free throw a day.</b> Bill has hidden the darts. Play him for doubloons instead.','joke');
  Object.assign(DT,{mode:'free',darts:[],fly:null,busy:false,done:false,res:null});dtShowFree();dtStartLoop();};
function dtShowFree(){const D=TV().darts||{};const r=DT.res;
  openModal(`<div class="tvGame darts"><h2>Darts</h2>${dtCanvas()}<p id="dartMsg" class="${r?'gameMsg':'tiny muted'}">${r?`<b>${r.v?`You hit ${/^\d/.test(r.l)?'a '+esc(r.l):esc(r.l.charAt(0).toLowerCase()+r.l.slice(1))}: +${r.v} ${CN}`:esc(r.l)}.</b> ${esc(r.v>=50?(D.bull||''):r.v>=20?(D.ring||''):r.v?'Every little helps.':tvPick(D.miss)||'')}`:'One free throw a day. Watch the aim drift, then tap the board or Throw. You win what you score.'}</p>
   <div class="row">${DT.done?`<button class="btn primary" data-act="dtBillStart">Play Bill for ${fmtN(tvStakeNow())}</button><button class="btn ghost" data-act="closeModal">Done</button>`:`<button class="btn primary" data-act="dtThrow">Throw</button><button class="btn ghost" data-act="closeModal">Not today</button>`}</div></div>`);dtStartLoop();}

/* ---------- vs Bill: three darts each for your stake ---------- */
ACT.dtBillStart=async()=>{const st=await tvStakePay('darts');if(!st)return;Object.assign(DT,{mode:'bill',darts:[],fly:null,busy:false,done:false,st,turn:'me',mine:[],bills:[],msg:'Three darts each. Highest total takes the pot.'});dtShowBill();dtStartLoop();};
function dtShowBill(){const row=(n,l,who)=>`<div class="li"><span class="grow"><b>${n}</b><br><small>${l.map(d=>esc(d.l)).join(' · ')||'No darts yet'}</small></span><b class="dtTot ${who}">${dtSum(l)}</b></div>`;
  openModal(`<div class="tvGame darts"><h2>Darts with Bill</h2><p class="tiny muted">Stake ${fmtN(DT.st)} · three darts each</p>${dtCanvas()}
   <div class="list dtScores">${row('You',DT.mine,'me')}${row('Bill',DT.bills,'them')}</div><p class="gameMsg">${DT.msg}</p>
   <div class="row">${DT.done?`<button class="btn primary" data-act="dtBillStart">Play again (${fmtN(tvStakeNow())})</button><button class="btn ghost" data-act="closeModal">Leave the table</button>`:DT.turn==='me'?`<button class="btn primary" data-act="dtThrow">Throw (${3-DT.mine.length} left)</button>`:'<p class="tiny muted">Bill is throwing...</p>'}</div></div>`);dtStartLoop();}
async function dtBillTurn(){DT.turn='bill';DT.msg='Bill squints, sways, and lines one up.';dtShowBill();
  for(let i=0;i<3;i++){await new Promise(r=>setTimeout(r,650));const aimT=Math.random()<.65;// Bill goes for treble 20, mostly, after a pint or three
    const tx=aimT?DB.cx:DB.cx,ty=aimT?DB.cy-30:DB.cy;const x=tx+gauss()*12,y=ty+gauss()*12;await dtFlyTo(x,y,'them');const s=dartAt(x,y);DT.bills.push(s);DT.msg=`Bill: ${s.l}${s.v?` (${s.v})`:''}.`;dtShowBill();}
  await new Promise(r=>setTimeout(r,500));const me=dtSum(DT.mine),bi=dtSum(DT.bills);DT.done=true;const T=TV();
  if(me>bi){DT.msg=`You win ${me} to ${bi}: +${fmtN(DT.st)} ${CN}. Bill blames the light.`;await tvPayout('darts',DT.st*2,'win');}
  else if(me===bi){DT.msg=`${me} each. A draw: stake back. Bill demands a rematch.`;await tvPayout('darts',DT.st,'push');}
  else{DT.msg=`Bill wins ${bi} to ${me}. ${esc(T.lose21||'He does a little dance. Nobody asked for the dance.')}`;SND.err();}dtShowBill();}

/* ---------- the throw button and tapping the board ---------- */
ACT.dtThrow=async()=>{if(!dtCanAim())return;const [x,y]=dtRelease();const s=dartAt(x,y);
  if(DT.mode==='free'){const key='tv_dart_'+G.today;if(G.players[S.me].claimed.has(key))return;DT.busy=true;
    try{await writeDay(S.me,G.today,{bonus:{[key]:{xp:0,g:s.v,ts:Date.now(),darts:s.l}}});}catch(e){DT.busy=false;return writeFail(e);}
    await dtFlyTo(x,y,'me');DT.busy=false;DT.done=true;DT.res=s;if(s.v)SND.coin();dtShowFree();return;}
  if(DT.mode==='bill'){DT.busy=true;await dtFlyTo(x,y,'me');DT.busy=false;DT.mine.push(s);DT.msg=`You: ${s.l}${s.v?` (${s.v})`:''}.`;if(DT.mine.length>=3){dtBillTurn();return;}dtShowBill();return;}
  if(DT.mode==='tom'){DT.busy=true;await dtFlyTo(x,y,'me');DT.busy=false;DT.mine.push(s);DT.msg=`You: ${s.l}${s.v?` (${s.v})`:''}.`;if(DT.mine.length>=3){tomDartsTurn();return;}tomDartsShow();return;}
  if(DT.mode==='h2h'){const g=H2H.g;if(!g)return;DT.busy=true;await dtFlyTo(x,y,'me');DT.busy=false;DT.wait=g.throws[S.me].length+1;h2hAct({k:'throw',x:Math.round(x*10)/10,y:Math.round(y*10)/10});}};

/* ---------- vs the other captain: the same board, scored from where each dart really lands ---------- */
{const _ap=h2hApply;h2hApply=function(g,who,a){if(g.game!=='darts'||a.k!=='throw'||a.x==null)return _ap.apply(this,arguments);
  if(g.throws[who].length>=3)return;const x=+a.x,y=+a.y;if(!isFinite(x)||!isFinite(y))return;const d={...dartAt(x,y),x,y};g.throws[who].push(d);const nm=p=>pnameRaw(p);g.msg=`${nm(who)}: ${d.l}${d.v?` (${d.v})`:''}.`;
  if(g.throws[g.host].length===3&&g.throws[g.guest].length===3){const th=dtSum(g.throws[g.host]),tg=dtSum(g.throws[g.guest]);g.done=true;g.winner=th>tg?g.host:tg>th?g.guest:'draw';
    g.msg=g.winner==='draw'?`${th} each. A draw: stakes back.`:`${nm(g.winner)} wins ${Math.max(th,tg)} to ${Math.min(th,tg)}: ${fmtN(g.stake*2)} doubloons.`;}};}
{const _hs=h2hShow;h2hShow=function(){const g=H2H.g;if(!g||g.game!=='darts')return _hs.apply(this,arguments);const me=S.me,o=g.P.find(p=>p!==me);const nm=p=>esc(pnameRaw(p));
  if(DT.mode!=='h2h'||DT.gid!==g.id)Object.assign(DT,{mode:'h2h',gid:g.id,fly:null,busy:false});
  DT.darts=[...g.throws[me].filter(d=>d.x!=null).map(d=>({x:d.x,y:d.y,who:'me'})),...g.throws[o].filter(d=>d.x!=null).map(d=>({x:d.x,y:d.y,who:'them'}))];
  const row=(p,who)=>{const l=g.throws[p];return `<div class="li"><span class="grow"><b>${p===me?'You':nm(p)}</b><br><small>${l.map(x=>esc(x.l)).join(' · ')||'No darts yet'}</small></span><b class="dtTot ${who}">${dtSum(l)}</b></div>`;};
  const left=3-g.throws[me].length;const res=g.done?(g.winner===me?'win':g.winner==='draw'?'draw':'lose'):'';
  openModal(`<div class="tvGame darts h2h ${res}"><h2>Darts duel <small class="muted">vs ${nm(o)}</small></h2><p class="tiny muted">${fmtN(g.stake)} ${CN} each · winner takes ${fmtN(g.stake*2)}</p>${dtCanvas()}
   <div class="list dtScores">${row(me,'me')}${row(o,'them')}</div><p class="gameMsg">${esc(g.msg||'')}</p>
   <div class="row">${g.done?`<button class="btn primary" data-act="h2hInvite" data-g="darts">Rematch</button><button class="btn ghost" data-act="h2hClose">Leave the table</button>`:left?`<button class="btn primary" data-act="dtThrow">Throw (${left} left)</button><button class="btn ghost sm" data-act="h2hLeave">Abandon (stakes back)</button>`:`<p class="tiny muted">Waiting for ${nm(o)}...</p>`}</div></div>`);dtStartLoop();};}

// a game ends when its window closes
{const _cm=closeModal;closeModal=function(){DT.mode=null;return _cm.apply(this,arguments);};}
// the tile: free throw, or play Bill once it's used
{const i=TV_GAME_TILES.findIndex(g=>g.id==='darts');if(i>=0)TV_GAME_TILES[i]={...TV_GAME_TILES[i],desc:'A real board. Aim, throw, and score where it lands. One free throw a day, or play Bill for your stake.'};}
