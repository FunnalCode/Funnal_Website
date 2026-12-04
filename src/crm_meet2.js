/* ============================== MEETINGS: HELD OR RESCHEDULED (4 Dec) ==============================
   - A meeting that hasn't happened yet can't be marked held by mistake: its button is Reschedule.
   - On the day or after it: Held, or Rescheduled. Rescheduling picks a new day (and time), moves the card, and moves
     the calendar meeting too, which then moves in Google.
   - A meeting with nothing in the calendar on its day still sits on that day (in the calendar, dashed), and the pipeline
     reminds you to confirm it: the day before, and on the day. */
function mtEvents(r){return (typeof evLive==='function'?evLive():[]).filter(e=>e.prospect_id===r.id&&(e.kind==='meeting'||e.kind==='google'||e.kind==='call')).sort((a,b)=>a.starts_at<b.starts_at?-1:1);}
function mtOnDay(r){return r.meeting_at?mtEvents(r).find(e=>evDay(e)===r.meeting_at):null;}
function mtUnconf(r){return !!(r&&r.stage==='meeting'&&r.meeting_at&&!r.meeting_held&&!mtOnDay(r));}
const mtLong=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});

{const _ps=pSchedItems;pSchedItems=function(rows){const out=_ps.apply(this,arguments);const t=G.today,t1=addDays(t,1);
  out.forEach(x=>{const r=x.r;if(r.stage!=='meeting'||!r.meeting_at||r.meeting_held)return;const unc=mtUnconf(r);x.meet=true;x.unc=unc;
    if(x.d>t){x.fut=true;x.done='Reschedule';x.what=unc?(x.d===t1?"Tomorrow's meeting isn't in the calendar: confirm it":'Meeting · not in the calendar yet'):'Meeting';if(unc&&x.d===t1)x.cls='today';}
    else if(x.d===t){x.done='Held';x.what=unc?'Meeting today · not in the calendar: confirm the time':'Meeting today';}
    else{x.done='Held';x.what='Meeting: did it happen?';}});
  return out;};}

// "Held" on a meeting that hasn't happened yet opens Reschedule instead (covers every Held button, in the game too)
{const _pd=ACT.pDone;ACT.pDone=async(d,el)=>{const r=PIPE.rows.find(x=>x.id===d.id);if(r&&r.stage==='meeting'&&r.meeting_at&&!r.meeting_held&&r.meeting_at>G.today)return mtResched(r.id);return _pd.apply(this,arguments);};}
ACT.pResched=d=>mtResched(d.id);
CRM_ACT.resched=b=>mtResched(b.dataset.id);
if(typeof CSND_MAP!=='undefined'){CSND_MAP.resched='open';}

// the activity feed
{const _pa=pActText;pActText=function(e){if(e.kind==='resched'){const r=PIPE.rows.find(x=>x.id===e.prospect_id);return `moved the meeting with <b>${esc(r?r.business:'a prospect')}</b> to ${esc(mtLong((e.detail||{}).to||G.today))}`;}return _pa.apply(this,arguments);};}
{const _pe=pEvText;pEvText=function(e){if(e.kind==='resched')return `moved the meeting to ${mtLong((e.detail||{}).to||G.today)}`;return _pe.apply(this,arguments);};}

// the calendar: meetings with nothing booked still show on their day
{const _ci=calItems;calItems=function(from,to,rows){const out=_ci.apply(this,arguments);const ow=CRM.calOwner||'all';
  (rows||PIPE.rows).forEach(r=>{if(!mtUnconf(r))return;const d=r.meeting_at;if(d<from||d>to)return;if(ow!=='all'&&r.owner&&r.owner!==ow)return;
    out.push({t:'unc',allDay:true,d,id:r.id,sort:'00:03',time:'To confirm',title:`Meeting: ${r.business||'Unnamed'}`,sub:'Not in the calendar · confirm the time',col:'#C9A227',kind:'Meeting'});});
  return out.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.sort<b.sort?-1:1);};}

/* ---------- the Reschedule picker ---------- */
function mtResched(id){const r=PIPE.rows.find(x=>x.id===id);if(!r)return;document.querySelector('.mtWrap')?.remove();
  const ev=mtOnDay(r)||mtEvents(r).filter(e=>evDay(e)>=G.today)[0]||null;const time=ev&&!ev.all_day?new Date(ev.starts_at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';
  const base=r.meeting_at&&r.meeting_at>G.today?r.meeting_at:G.today;const nextMon=(()=>{let d=addDays(G.today,1);while(new Date(d+'T12:00:00Z').getUTCDay()!==1)d=addDays(d,1);return d;})();
  const chips=[['Tomorrow',addDays(G.today,1)],['In 2 days',addDays(G.today,2)],['Next Monday',nextMon],['A week later',addDays(base,7)]];
  const host=document.getElementById('crm')&&document.documentElement.classList.contains('crmOpen')?document.getElementById('crm'):document.body;
  host.insertAdjacentHTML('beforeend',`<div class="mtWrap" role="dialog" aria-modal="true" aria-labelledby="mtH"><div class="mtCard">
    <div class="mtHead"><span class="mtIco">${typeof cSvg==='function'?cSvg('clock'):''}</span><div><h3 id="mtH">Move the meeting</h3><p>${esc(r.business||'Unnamed')}${r.meeting_at?` · was ${esc(mtLong(r.meeting_at))}`:''}</p></div></div>
    <div class="mtChips">${chips.map(([n,d])=>`<button type="button" data-mtd="${d}"><b>${n}</b><small>${esc(mtLong(d))}</small></button>`).join('')}</div>
    <div class="mtRow"><label><span>New date</span><input type="date" id="mtD" value="${chips[0][1]}" min="${G.today}"></label><label><span>Time</span><input type="time" id="mtT" value="${time}"></label></div>
    <p class="mtNote ${ev?'':'warn'}">${ev?`It moves in the calendar${ev.gcal_id?' and in Google':''} too.`:`It isn't in the calendar. It goes on the new day, and you'll be reminded to confirm it.`}</p>
    <div class="mtBtns">${!ev&&host.id==='crm'?'<button type="button" class="mtGhost" data-mt="book">Add to calendar</button>':''}<span class="mtGrow"></span><button type="button" class="mtGhost" data-mt="x">Cancel</button><button type="button" class="mtGo" data-mt="go">Move it</button></div></div></div>`);
  const w=host.querySelector(':scope>.mtWrap');const dI=w.querySelector('#mtD'),tI=w.querySelector('#mtT');
  const pick=d=>{dI.value=d;w.querySelectorAll('[data-mtd]').forEach(b=>b.classList.toggle('on',b.dataset.mtd===d));};pick(chips[0][1]);
  dI.addEventListener('input',()=>pick(dI.value));
  const close=()=>{w.classList.add('out');setTimeout(()=>w.remove(),200);document.removeEventListener('keydown',esc_);};
  const esc_=e=>{if(e.key==='Escape')close();};document.addEventListener('keydown',esc_);
  w.addEventListener('click',async e=>{if(e.target===w)return close();const c=e.target.closest('[data-mtd]');if(c){pick(c.dataset.mtd);try{CSND.tap();}catch(er){}return;}
    const b=e.target.closest('[data-mt]');if(!b)return;const k=b.dataset.mt;if(k==='x')return close();
    const d=dI.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){dI.focus();return;}b.disabled=true;
    const ok=await mtMove(r,d,tI.value,ev);close();
    if(ok&&k==='book'&&typeof crmEvNew==='function')crmEvNew({d,t:tI.value||'10:00',pid:r.id});});
  setTimeout(()=>w.querySelector('.mtGo')?.focus(),60);try{CSND.open();}catch(e){}}
async function mtMove(r,d,time,ev){const from=r.meeting_at||null;
  try{if(ev){const s=new Date(ev.starts_at),en=ev.ends_at?new Date(ev.ends_at):new Date(s.getTime()+3600e3);const dur=en-s;
      const t=time||(ev.all_day?'':s.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}));
      const patch=ev.all_day&&!time?{starts_at:localISO(d,'00:00'),ends_at:localISO(addDays(d,1),'00:00')}:{starts_at:localISO(d,t),ends_at:new Date(+new Date(localISO(d,t))+(ev.all_day?3600e3:dur)).toISOString(),all_day:false};
      await cdbUpdate('ev',ev.id,{...patch,updated_by:S.me,updated_at:new Date().toISOString()});if(typeof gcalSoon==='function')gcalSoon();}
    await pipePatch(r.id,{meeting_at:d,meeting_held:false,next_due:d},'resched',{from,to:d,cal:!!ev});
    try{CSND.move();}catch(e){}mtSnack(`Moved to <b>${esc(mtLong(d))}</b>${ev?'':'. It isn\'t in the calendar yet, so confirm it'}`);return true;}
  catch(e){console.warn(e);mtSnack('Couldn\'t move it. Try again.');return false;}}

/* a small message at the bottom, with an optional button (used by the to-do list too) */
function mtSnack(html,btn,fn,ms=3600){document.querySelector('.mtSnack')?.remove();const host=document.documentElement.classList.contains('crmOpen')&&document.getElementById('crm')||document.body;
  host.insertAdjacentHTML('beforeend',`<div class="mtSnack" role="status"><span>${html}</span>${btn?`<button type="button">${btn}</button>`:''}</div>`);const s=host.querySelector(':scope>.mtSnack');
  const t=setTimeout(()=>{s.classList.add('out');setTimeout(()=>s.remove(),250);},ms);
  if(btn)s.querySelector('button').addEventListener('click',()=>{clearTimeout(t);s.remove();fn&&fn();});return s;}
