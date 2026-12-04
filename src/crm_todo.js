/* ============================== TO-DO LISTS (4 Dec) ==============================
   One list each, kept in the shared store (todos/sam, todos/james) so it's the same on both phones.
   Add from the To-do page, the "My to-do" panel on Today, or a prospect's card (it's then linked to them).
   You can put one on the other captain's list. Ticking one off is the fun part: the circle fills, the check draws,
   the line strikes through, a little burst, a sound that climbs if you're on a roll, and confetti when today's list is clear.
   Nothing is ever thrown away: Done keeps every finished task, by day, with your streak and the last two weeks. */
cIcon.todo='M9.5 6.5H20M9.5 12H20M9.5 17.5H20M3.8 6.4l1.4 1.4 2.4-2.6M3.8 11.9l1.4 1.4 2.4-2.6M3.8 17.4l1.4 1.4 2.4-2.6';
const TODO={docs:{},sub:null,who:null,tab:'open',due:'',dueD:'',to:null,draft:{},combo:0,comboT:0,days:21,ticking:new Set()};
function todoSub(){if(TODO.sub||!S.db)return;try{TODO.sub=S.db.collection('todos').onSnapshot(s=>{const m={};s.docs.forEach(d=>{if(d.exists)m[d.id]=d.data();});TODO.docs=m;
  if(!TODO.ticking.size&&document.documentElement.classList.contains('crmOpen'))pipeRefresh();});}catch(e){console.warn('to-do',e);}}
const todoPeople=()=>(G&&G.P)||['sam','james'];
const todoAll=p=>Object.entries((TODO.docs[p]||{}).items||{}).map(([id,v])=>v&&v.t?{id,pid:p,...v}:null).filter(Boolean);
const todoSort=(a,b)=>{const da=a.due||'9999',db=b.due||'9999';return da<db?-1:da>db?1:(a.c||0)-(b.c||0);};
const todoOpen=p=>todoAll(p).filter(x=>!x.done).sort(todoSort);
const todoDone=p=>todoAll(p).filter(x=>x.done).sort((a,b)=>b.done-a.done);
const todoDay=ts=>L(ts).date;
async function todoWrite(p,patch){const ref=S.db.doc('todos/'+p);return queue(ref.path,async()=>{try{await ref.update(patch);}
  catch(e){if(e&&e.code==='invalid_argument'){const s=await ref.get();if(s.exists)await ref.update(patch);else await ref.set(deepMerge({pid:p,items:{}},JSON.parse(JSON.stringify(patch))));}else throw e;}});}
function todoDueTxt(d){if(!d)return '';const n=cDays(d);return n<0?`${-n}d overdue`:n===0?'Today':n===1?'Tomorrow':pShortD(d);}
const todoDueCls=d=>!d?'':d<G.today?'over':d===G.today?'today':'later';
function todoToday(p){const t=G.today;const done=todoAll(p).filter(x=>x.done&&todoDay(x.done)===t).length;const left=todoOpen(p).filter(x=>x.due&&x.due<=t).length;return {done,left,tot:done+left};}
function todoStreak(p){const days=new Set(todoAll(p).filter(x=>x.done).map(x=>todoDay(x.done)));let n=0,d=days.has(G.today)?G.today:addDays(G.today,-1);while(days.has(d)){n++;d=addDays(d,-1);}
  let best=0,run=0,prev=null;[...days].sort().forEach(x=>{run=prev&&addDays(prev,1)===x?run+1:1;best=Math.max(best,run);prev=x;});return {now:n,best};}

/* ---------- pieces ---------- */
const TD_CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 12.6l3.6 3.6 7.6-8.2"/></svg>';
function todoRow(x,i,o={}){const r=x.pr&&PIPE.rows.find(y=>y.id===x.pr);const dc=todoDueCls(x.due);
  const meta=[x.due?`<span class="cTdDue ${dc}">${cSvg('clock')}${cEsc(todoDueTxt(x.due))}</span>`:'',r&&!o.noPr?`<button class="cTdPr" data-c="open" data-id="${r.id}">${cBiz(r,'xs')}${cEsc(r.business||'Unnamed')}</button>`:'',
    x.by&&x.by!==x.pid?`<span class="cTdFrom">from ${cEsc(cName(x.by))}</span>`:'',o.who?`<span class="cTdWho">${cAv(x.pid,'xs')}${cEsc(cName(x.pid))}</span>`:''].filter(Boolean).join('');
  return `<div class="cTd ${dc}" data-td="${x.id}" data-tp="${x.pid}" style="--i:${Math.min(i||0,14)}">
   <button class="cTdChk" data-c="todoTick" data-id="${x.id}" data-p="${x.pid}" aria-label="Done: ${cEsc(x.t)}">${TD_CHK}</button>
   <div class="cTdMain"><span class="cTdT">${cEsc(x.t)}</span>${meta?`<span class="cTdMeta">${meta}</span>`:''}</div>
   <button class="cTdX" data-c="todoDel" data-id="${x.id}" data-p="${x.pid}" aria-label="Delete" title="Delete">${cSvg('x')}</button></div>`;}
function todoDoneRow(x,o={}){const r=x.pr&&PIPE.rows.find(y=>y.id===x.pr);const tm=new Date(x.done).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  return `<div class="cTd isDone" data-td="${x.id}"><span class="cTdChk on" aria-hidden="true">${TD_CHK}</span><div class="cTdMain"><span class="cTdT">${cEsc(x.t)}</span><span class="cTdMeta"><span class="cTdTime">${tm}</span>${r?`<button class="cTdPr" data-c="open" data-id="${r.id}">${cBiz(r,'xs')}${cEsc(r.business||'Unnamed')}</button>`:''}${o.who?`<span class="cTdWho">${cAv(x.pid,'xs')}${cEsc(cName(x.pid))}</span>`:''}</span></div>
   <button class="cTdUndo" data-c="todoUndo" data-id="${x.id}" data-p="${x.pid}" title="Put it back on the list">Undo</button></div>`;}
function todoAddHtml(ctx,o={}){const v=TODO.draft[ctx]||'';const full=ctx==='page';const to=TODO.to||(TODO.who&&TODO.who!=='both'?TODO.who:S.me);
  return `<form class="cTdAdd ${full?'full':''}" data-ctx="${ctx}" autocomplete="off"><span class="cTdPlus">${cSvg('plus')}</span><input class="cTdIn" data-ctx="${ctx}" value="${cEsc(v)}" placeholder="${o.ph||'Add a to-do'}" maxlength="200" enterkeyhint="done" aria-label="New to-do"><button class="cTdGo" type="submit" ${v.trim()?'':'disabled'}>Add</button>
   ${full?`<div class="cTdOpts"><div class="cTdSeg" data-pill="tdDue">${[['','No date'],['today','Today'],['tomorrow','Tomorrow']].map(([k,n])=>`<button type="button" class="${TODO.due===k?'on':''}" data-c="todoDue" data-v="${k}">${n}</button>`).join('')}<label class="${TODO.due==='date'?'on':''}"><input type="date" class="cTdDate" value="${TODO.dueD}" min="${G.today}" aria-label="Pick a day"></label></div>
     <div class="cTdSeg" data-pill="tdTo"><span class="cTdSegL">For</span>${todoPeople().map(p=>`<button type="button" class="${to===p?'on':''}" data-c="todoTo" data-v="${p}">${p===S.me?'Me':cEsc(cName(p))}</button>`).join('')}</div></div>`:''}</form>`;}
function todoRing(t){const p=t.tot?t.done/t.tot:t.done?1:0;return `<span class="cTdRing ${t.tot&&!t.left?'full':''}" title="${t.done} done today"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="v" cx="18" cy="18" r="15" style="--p:${Math.round(p*100)}"/></svg><b>${t.done}</b></span>`;}

/* ---------- the Today panel ---------- */
function crmTodoPanel(i){const me=S.me;const open=todoOpen(me);const t=todoToday(me);const show=open.slice(0,5);
  return `<section ${cIn(i,'cPanel cTdPanel')}><header class="cPanelH"><div><h3>My to-do</h3><p>${t.done?`${t.done} done today${t.left?` · ${t.left} to go`:' · all clear'}`:open.length?`${open.length} on your list`:'Nothing on your list'}</p></div>${todoRing(t)}</header>
   ${todoAddHtml('dash')}<div class="cTdList">${show.map((x,j)=>todoRow(x,j)).join('')||`<p class="cTdNone">Clear. Add the next thing above.</p>`}</div>
   ${open.length>5||todoDone(me).length?`<button class="cMore" data-c="view" data-v="todo">${open.length>5?`See all ${open.length}`:'See what you\'ve done'}</button>`:''}</section>`;}

/* ---------- the To-do page ---------- */
function crmTodo(){const me=S.me;if(!TODO.who)TODO.who=me;const who=TODO.who;const ppl=who==='both'?todoPeople():[who];const multi=who==='both';
  const pick=`<div class="cTdSeg big" data-pill="tdWho">${todoPeople().map(p=>`<button class="${who===p?'on':''}" data-c="todoWho" data-v="${p}">${cAv(p,'xs')}${p===me?'Mine':cEsc(cName(p))+"'s"}<i>${todoOpen(p).length}</i></button>`).join('')}<button class="${who==='both'?'on':''}" data-c="todoWho" data-v="both">Both</button></div>`;
  const tabs=`<div class="cTabs" data-pill="tdTab"><button class="${TODO.tab==='open'?'on':''}" data-c="todoTab" data-v="open">To do<i>${ppl.reduce((a,p)=>a+todoOpen(p).length,0)}</i></button><button class="${TODO.tab==='done'?'on':''}" data-c="todoTab" data-v="done">Done<i>${ppl.reduce((a,p)=>a+todoDone(p).length,0)}</i></button></div>`;
  const tt=ppl.map(todoToday).reduce((a,b)=>({done:a.done+b.done,left:a.left+b.left,tot:a.tot+b.tot}),{done:0,left:0,tot:0});
  const head=`<div ${cIn(0,'cHello cTdHello')}><div><h1>${multi?'Our to-do':who===me?'My to-do':`${cEsc(cName(who))}'s to-do`}</h1><p>${tt.done?`${tt.done} done today`:'Nothing ticked off yet today'}${tt.left?` · ${tt.left} due`:''}</p></div>${todoRing(tt)}</div>`;
  let body='';
  if(TODO.tab==='open'){const all=ppl.flatMap(todoOpen).sort(todoSort);const t=G.today;
    const grp=[['Overdue',all.filter(x=>x.due&&x.due<t)],['Today',all.filter(x=>x.due===t)],['Coming up',all.filter(x=>x.due&&x.due>t)],['Any time',all.filter(x=>!x.due)]].filter(g=>g[1].length);let k=0;
    body=`<section ${cIn(1,'cPanel cTdPage')}>${todoAddHtml('page',{ph:who!=='both'&&who!==me?`Add one for ${cName(who)}`:'What needs doing?'})}
      ${grp.length?grp.map(([n,l])=>`<div class="cTdGrp"><h4>${n}<i>${l.length}</i></h4><div class="cTdList">${l.map(x=>todoRow(x,k++,{who:multi})).join('')}</div></div>`).join(''):`<div class="crmEmpty"><span class="cEmptyIc">${cSvg('check')}</span><b>All done.</b><span>Nothing left on ${multi?'either list':'the list'}. Enjoy it.</span></div>`}</section>`;}
  else{const done=ppl.flatMap(todoDone).sort((a,b)=>b.done-a.done);const t=G.today;const wk=addDays(t,-6);
    const byDay={};done.forEach(x=>{const d=todoDay(x.done);(byDay[d]=byDay[d]||[]).push(x);});
    const st=ppl.map(todoStreak).reduce((a,b)=>({now:Math.max(a.now,b.now),best:Math.max(a.best,b.best)}),{now:0,best:0});
    const last14=[...Array(14)].map((_,i)=>addDays(t,i-13));const mx=Math.max(1,...last14.map(d=>(byDay[d]||[]).length));
    const days=Object.keys(byDay).sort().reverse();const shown=days.slice(0,TODO.days);
    body=`<section ${cIn(1,'cPanel cTdStats')}><div class="cTdNums"><div><b>${(byDay[t]||[]).length}</b><small>Today</small></div><div><b>${done.filter(x=>todoDay(x.done)>=wk).length}</b><small>Last 7 days</small></div><div><b>${done.length}</b><small>All time</small></div><div><b>${st.now}<em>${st.now===1?' day':' days'}</em></b><small>Streak · best ${st.best}</small></div></div>
       <div class="cTdBars" aria-label="Tasks done in the last two weeks">${last14.map(d=>{const n=(byDay[d]||[]).length;return `<span class="${d===t?'now':''}" title="${cEsc(cDayName(d))}: ${n} done"><i style="--h:${Math.round(n/mx*100)}%">${n?`<em>${n}</em>`:''}</i><small>${new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'narrow',timeZone:'UTC'})}</small></span>`;}).join('')}</div></section>
     <section ${cIn(2,'cPanel cTdPage')}>${shown.length?shown.map(d=>`<div class="cTdGrp"><h4>${d===t?'Today':d===addDays(t,-1)?'Yesterday':cEsc(cDayName(d))}<i>${byDay[d].length} done</i></h4><div class="cTdList">${byDay[d].map(x=>todoDoneRow(x,{who:multi})).join('')}</div></div>`).join('')
       +(days.length>shown.length?`<button class="cMore" data-c="todoMore">Show older</button>`:''):`<div class="crmEmpty"><span class="cEmptyIc">${cSvg('todo')}</span><b>Nothing done yet.</b><span>Everything you tick off lands here, so you can look back.</span></div>`}</section>`;}
  return `<div class="cPage cTdWrap">${head}<div ${cIn(1,'cTdBar')}>${pick}${tabs}</div>${body}</div>`;}

/* ---------- on a prospect's card ---------- */
function crmTodoPr(r){const all=todoPeople().flatMap(p=>todoAll(p)).filter(x=>x.pr===r.id);const open=all.filter(x=>!x.done).sort(todoSort);const done=all.filter(x=>x.done).length;
  return `<div class="cTdList">${open.map((x,i)=>todoRow(x,i,{noPr:true,who:true})).join('')}</div>${todoAddHtml('pr:'+r.id,{ph:`Add a to-do for ${r.business||'them'}`})}${done?`<small class="cTdPrDone">${done} done already</small>`:''}`;}

/* ---------- doing things ---------- */
async function todoAdd(form){const ctx=form.dataset.ctx;const inp=form.querySelector('.cTdIn');const t=(inp.value||'').trim().slice(0,200);if(!t){inp.focus();return;}
  let to=S.me,due=null,pr=null;
  if(ctx==='page'){to=TODO.to||(TODO.who&&TODO.who!=='both'?TODO.who:S.me);due=TODO.due==='today'?G.today:TODO.due==='tomorrow'?addDays(G.today,1):TODO.due==='date'&&TODO.dueD?TODO.dueD:null;}
  else if(ctx.startsWith('pr:')){pr=ctx.slice(3);}
  const id=uid();TODO.draft[ctx]='';inp.value='';const item={t,c:Date.now(),by:S.me};if(due)item.due=due;if(pr)item.pr=pr;
  try{CSND.add();}catch(e){}
  try{await todoWrite(to,{items:{[id]:item}});if(pr&&typeof crmDrawerFill==='function'&&CRM.open===pr){const ds=document.querySelector('#crm [data-scroll=drawer]');const top=ds?ds.scrollTop:0;crmDrawerFill();const ds2=document.querySelector('#crm [data-scroll=drawer]');if(ds2)ds2.scrollTop=top;}requestAnimationFrame(()=>{const row=document.querySelector(`#crm .cTd[data-td="${id}"]`);if(row){row.classList.add('cTdNew');}const i=document.querySelector(`#crm .cTdIn[data-ctx="${ctx}"]`);if(i)i.focus();});
    if(to!==S.me)mtSnack(`Added to <b>${cEsc(cName(to))}</b>'s list`);}catch(e){writeFail(e);}}
const TD_WORDS=['Nice.','Done.','Lovely.','Sorted.','Ticked.','Smooth.'];const TD_ROLL=['On a roll','Three in a row','Unstoppable','Machine','Look at you go'];
async function todoTick(b){const id=b.dataset.id,p=b.dataset.p;const row=b.closest('.cTd');if(!row||TODO.ticking.has(id))return;const x=todoAll(p).find(y=>y.id===id);if(!x)return;TODO.ticking.add(id);
  const now=Date.now();TODO.combo=now-TODO.comboT<9000?TODO.combo+1:1;TODO.comboT=now;
  const red=matchMedia('(prefers-reduced-motion: reduce)').matches;row.classList.add('ticking');
  try{CSND.done();if(TODO.combo>1&&typeof CSND.tick==='function')setTimeout(()=>{for(let i=0;i<Math.min(TODO.combo,5)-1;i++)setTimeout(()=>CSND.tick(),i*70);},120);}catch(e){}
  if(!red){todoBurst(b);todoFloat(b,TODO.combo>=3?TD_ROLL[Math.min(TODO.combo-3,TD_ROLL.length-1)]:TD_WORDS[Math.floor(Math.random()*TD_WORDS.length)]);}
  const before=todoToday(p);
  await new Promise(r=>setTimeout(r,red?60:560));
  if(!red){const h=row.offsetHeight;row.style.height=h+'px';row.offsetHeight;row.classList.add('leaving');row.style.height='0px';await new Promise(r=>setTimeout(r,300));}
  try{await todoWrite(p,{items:{[id]:{done:Date.now(),doneBy:S.me}}});}catch(e){TODO.ticking.delete(id);row.classList.remove('ticking','leaving');row.style.height='';writeFail(e);return;}
  TODO.ticking.delete(id);pipeRefresh();if(row.closest('.crmDrawer')&&typeof crmDrawerFill==='function')crmDrawerFill();
  const after=todoToday(p);const cleared=before.left>0&&after.left===0&&x.due&&x.due<=G.today;
  if(cleared){setTimeout(()=>{try{const r=b.getBoundingClientRect();if(typeof cmConfetti==='function')cmConfetti(r.left||innerWidth/2,r.top||innerHeight/2,130);CSND.won();}catch(e){}mtSnack(`<b>Today's list is clear.</b> ${after.done} done.`);},80);}
  else mtSnack(`Done: <b>${cEsc(x.t.length>40?x.t.slice(0,40)+'…':x.t)}</b>`,'Undo',()=>todoWrite(p,{items:{[id]:{done:null,doneBy:null}}}).catch(writeFail),4200);}
function todoBurst(b){const r=b.getBoundingClientRect();const host=document.getElementById('crm');if(!host)return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
  const cols=['#DDA94D','#F2C462','#5DBE9C','#7FA2D2','#E06034'];for(let i=0;i<12;i++){const s=document.createElement('i');s.className='cTdSpark';const a=(i/12)*Math.PI*2+Math.random()*.4,d=22+Math.random()*16;
    s.style.cssText=`left:${cx}px;top:${cy}px;background:${cols[i%cols.length]}`;host.appendChild(s);
    s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:520+Math.random()*200,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>s.remove();}
  const ring=document.createElement('i');ring.className='cTdPulse';ring.style.cssText=`left:${cx}px;top:${cy}px`;host.appendChild(ring);ring.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:.7},{transform:'translate(-50%,-50%) scale(2.4)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>ring.remove();}
function todoFloat(b,txt){const r=b.getBoundingClientRect();const host=document.getElementById('crm');if(!host)return;const f=document.createElement('span');f.className='cTdFloat';f.textContent=txt;f.style.cssText=`left:${r.left+r.width+6}px;top:${r.top}px`;host.appendChild(f);
  f.animate([{transform:'translateY(4px)',opacity:0},{transform:'translateY(-6px)',opacity:1,offset:.25},{transform:'translateY(-22px)',opacity:0}],{duration:1100,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>f.remove();}

Object.assign(CRM_ACT,{
  todoTick:b=>todoTick(b),
  todoUndo:async b=>{try{await todoWrite(b.dataset.p,{items:{[b.dataset.id]:{done:null,doneBy:null}}});CSND.back();}catch(e){writeFail(e);}},
  todoDel:async b=>{const p=b.dataset.p,id=b.dataset.id;const x=todoAll(p).find(y=>y.id===id);if(!x)return;const row=b.closest('.cTd');if(row){row.classList.add('leaving');row.style.height=row.offsetHeight+'px';row.offsetHeight;row.style.height='0px';}
    try{CSND.del();}catch(e){}setTimeout(async()=>{try{await todoWrite(p,{items:{[id]:{__delete__:true}}});}catch(e){writeFail(e);}
      mtSnack('Deleted','Undo',()=>todoWrite(p,{items:{[id]:{t:x.t,c:x.c,by:x.by,...(x.due?{due:x.due}:{}),...(x.pr?{pr:x.pr}:{})}}}).catch(writeFail));},220);},
  todoWho:b=>{TODO.who=b.dataset.v;TODO.to=null;CRM.anim=true;crmRender();},
  todoTab:b=>{TODO.tab=b.dataset.v;TODO.days=21;CRM.anim=true;crmRender();},
  todoDue:b=>{TODO.due=b.dataset.v;crmRender();},
  todoTo:b=>{TODO.to=b.dataset.v;crmRender();},
  todoMore:b=>{TODO.days+=21;crmRender();}});
if(typeof CSND_MAP!=='undefined')Object.assign(CSND_MAP,{todoWho:'tap',todoTab:'tap',todoDue:'tap',todoTo:'tap',todoMore:'tap'});

// typing survives a redraw; the Add button wakes up as you type; Enter adds
document.addEventListener('input',e=>{const i=e.target;if(i&&i.classList&&i.classList.contains('cTdIn')){TODO.draft[i.dataset.ctx]=i.value;const g=i.form&&i.form.querySelector('.cTdGo');if(g)g.disabled=!i.value.trim();}
  if(i&&i.classList&&i.classList.contains('cTdDate')){TODO.dueD=i.value;TODO.due=i.value?'date':'';i.closest('label')?.classList.toggle('on',!!i.value);i.closest('.cTdSeg')?.querySelectorAll('button').forEach(b=>b.classList.remove('on'));}},true);
document.addEventListener('submit',e=>{const f=e.target;if(f&&f.classList&&f.classList.contains('cTdAdd')){e.preventDefault();e.stopPropagation();todoAdd(f);}},true);
{const _cr=crmRender;crmRender=function(){todoSub();const a=document.activeElement;const ctx=a&&a.classList&&a.classList.contains('cTdIn')?a.dataset.ctx:null;const caret=ctx?a.selectionStart:0;
  const out=_cr.apply(this,arguments);if(ctx){const i=document.querySelector(`#crm .cTdIn[data-ctx="${ctx}"]`);if(i&&document.activeElement!==i){i.focus();try{i.setSelectionRange(caret,caret);}catch(e){}}}return out;};}
