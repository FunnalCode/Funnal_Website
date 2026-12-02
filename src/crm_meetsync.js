/* ============================== MEETINGS STAY IN STEP WITH GOOGLE (2 Dec) ==============================
   1. A meeting made straight in Google Calendar ("The Wild Flower Co x Funnal") links itself to its pipeline card when
      the title names the business (or its Instagram handle) and only one card fits. It becomes a pipeline meeting.
   2. A card's meeting date follows its calendar meeting: move it in Google (or in the calendar here) and the card
      moves too, so it stops asking "did it happen?" for a meeting that hasn't happened yet. A lead still at Talking
      or earlier moves to Meeting when one is booked.
   Held meetings are never touched. Runs whenever the calendar or the pipeline changes, for whoever has the app open. */
const MS_STOP=new Set(['the','co','company','ltd','limited','x','funnal','meeting','call','with','and','chat','intro','introduction','catch','up','zoom','teams','meet','video','discovery','consult','consultation','re','for','of','a','uk']);
function msTokens(s){return String(s||'').toLowerCase().replace(/&/g,' and ').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w&&!MS_STOP.has(w)).map(w=>w.length>3&&w.endsWith('s')?w.slice(0,-1):w);}
const msCompact=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function msMatch(e){const tt=msTokens(e.title);if(!tt.length)return null;const T=new Set(tt);const tc=msCompact(e.title);
  const hits=PIPE.rows.filter(r=>r.stage!=='archived'&&r.business).map(r=>{const B=[...new Set(msTokens(r.business))];
    let score=0;if(B.length&&B.every(w=>T.has(w)))score=B.length*10+(B.join('').length);
    const h=msCompact(String(r.insta||'').replace(/^@/,''));if(h.length>=5&&tc.includes(h))score=Math.max(score,100);
    return {r,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  if(!hits.length)return null;if(hits.length>1&&hits[1].score===hits[0].score)return null;// two cards fit equally: leave it to a person
  return hits[0].r;}
const MS_BEFORE_MEETING=['video_needed','messaged','followed_up','talking'];
let MS_BUSY=false,MS_T=0;const MS_DONE=new Set();
async function meetSync(){if(MS_BUSY||!CDB.ready||!PIPE.ready||!S.me||window.HL_DEMO_RO)return;MS_BUSY=true;
  try{const now=Date.now(),lo=now-14*864e5,hi=now+180*864e5;
    // 1. link Google meetings to their cards
    for(const e of evLive()){if(e.prospect_id||e.kind!=='google'||e.all_day||MS_DONE.has('l'+e.id))continue;const t=+new Date(e.starts_at);if(t<lo||t>hi)continue;MS_DONE.add('l'+e.id);
      const r=msMatch(e);if(!r)continue;await cdbUpdate('ev',e.id,{prospect_id:r.id,kind:'meeting',updated_by:S.me,updated_at:new Date().toISOString()});
      try{pipeLog(r.id,'edit',{fields:['meeting_at'],via:'Google Calendar',linked:e.title});}catch(er){}}
    // 2. each card's meeting date follows its meeting
    for(const r of PIPE.rows){if(r.meeting_held||r.stage==='archived'||r.stage==='client')continue;
      const ev=evLive().filter(e=>e.prospect_id===r.id&&(e.kind==='meeting'||e.kind==='google')).sort((a,b)=>a.starts_at<b.starts_at?-1:1);if(!ev.length)continue;
      const up=ev.find(e=>+new Date(e.ends_at||e.starts_at)>=now-3*3600e3);const pick=up||ev[ev.length-1];const day=evDay(pick);
      const patch={};if(r.meeting_at!==day&&(up||(r.stage==='meeting'&&(!r.meeting_at||r.meeting_at<day))))patch.meeting_at=day;
      if(up&&MS_BEFORE_MEETING.includes(r.stage))patch.stage='meeting';
      if(patch.meeting_at&&r.next_due&&r.next_due<day&&(r.stage==='meeting'||patch.stage))patch.next_due=day;
      const sig=r.id+JSON.stringify(patch);if(!Object.keys(patch).length||MS_DONE.has(sig))continue;MS_DONE.add(sig);
      await pipePatch(r.id,patch,patch.stage?'stage':'edit',patch.stage?{from:r.stage,to:'meeting',via:'Google Calendar'}:{fields:Object.keys(patch),via:'Google Calendar'});}
  }catch(e){console.warn('meeting sync',e);}finally{MS_BUSY=false;}}
const meetSyncSoon=()=>{clearTimeout(MS_T);MS_T=setTimeout(meetSync,900);};
{const _cc=cdbChanged;cdbChanged=function(){const r=_cc.apply(this,arguments);meetSyncSoon();return r;};}
{const _pr=pipeRefresh;pipeRefresh=function(){const r=_pr.apply(this,arguments);meetSyncSoon();return r;};}
setInterval(meetSyncSoon,5*60000);
