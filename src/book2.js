/* ============================== ACHIEVEMENTS, EASIER TO FIND (19 Dec) ==============================
   One page: a short summary, a search box, filters by state (to earn, almost there, earned, secret),
   a row of collections to jump to, and every achievement in a clear list grouped by collection.
   Filtering happens on the page itself, so the list never jumps while you type or tap a filter.
   The Trophy Room moves to the bottom, folded, so it no longer pushes the achievements off screen. */
const BK_ST=[['all','All'],['todo','To earn'],['near','Almost there'],['got','Earned'],['secret','Secret']];
const BK_ICON={Outreach:'✉️',Responses:'💬',Videos:'🎬',Meetings:'📅',Clients:'⭐',Daily:'☀️',Consistency:'🔁',Team:'🤝',Focus:'⏱️',Treasure:'💰',Battles:'⚔️',Rivalry:'🏴‍☠️',
  Progress:'📈',World:'🧭',Companion:'🦜',Forfeits:'🎲',Quests:'📜',Secret:'❔',Style:'🎩',Pets:'🐾',Fishing:'🎣',Voyages:'⛵','Follow-ups':'↩️'};
const bkFmt=n=>(+n||0).toLocaleString('en-GB');
function bkState(a,me){const un=!!me.unlocked[a.id];const prog=Math.min(me.m[a.metric]||0,a.target);const pc=a.target>0?prog/a.target:0;
  if(un)return {st:'got',pc:1,prog};if(a.secret)return {st:'secret',pc:0,prog:0};return {st:pc>=0.5?'near':'todo',pc,prog};}
function bkRow(a,me,pid){const s=bkState(a,me);const secret=s.st==='secret';const ach=S.players[pid]?.ach||{};
  const when=s.st==='got'&&ach[a.id]?new Date(ach[a.id]).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'';
  const q=secret?'secret hidden':(a.name+' '+(a.desc||'')+' '+a.cat+' '+a.rar).toLowerCase();
  const meta=s.st==='got'?`<span class="bkGot">✓ Earned${when?' '+when:''}</span>`:secret?'<span class="muted">Keep playing to discover it</span>'
    :`<span class="miniBar bkBar"><i style="width:${Math.round(s.pc*100)}%"></i></span><span class="num bkNum">${bkFmt(s.prog)} / ${bkFmt(a.target)}</span>`;
  return `<button class="bkRow r-${a.rar} ${s.st}" data-act="achInfo" data-id="${a.id}" data-q="${esc(q)}" data-st="${s.st}" data-cat="${esc(a.cat)}" data-pc="${s.pc}">
    <canvas class="bkMedal" width="88" height="88" data-ach="${a.id}" data-un="${s.st==='got'?1:0}" data-sec="${secret?1:0}" aria-hidden="true"></canvas>
    <span class="bkTxt"><span class="bkTop"><b>${secret?'Hidden achievement':esc(a.name)}</b><small class="rtag">${a.rar}</small></span>
    ${secret?'':`<small class="bkDesc">${esc(a.desc||'')}</small>`}<span class="bkMeta">${meta}</span></span></button>`;}
SCREENS.book=()=>{
  const pid=S.view.bookP||S.me;const me=G.players[pid];if(!me)return '<div class="pad"></div>';
  const st=S.view.bkSt||'all',cat=S.view.bkCat||'',q=S.view.bkQ||'',sort=S.view.bkSort||'close';
  const cats=[...new Set(ACHIEVEMENTS.map(a=>a.cat))];const total=ACHIEVEMENTS.length,got=ACHIEVEMENTS.filter(a=>me.unlocked[a.id]).length;
  const near=ACHIEVEMENTS.filter(a=>bkState(a,me).st==='near').length;const R=30,Cc=2*Math.PI*R,pc=got/total;
  const order=(l)=>sort==='az'?l.sort((a,b)=>a.name.localeCompare(b.name))
    :sort==='rar'?l.sort((a,b)=>RARITIES.indexOf(b.rar)-RARITIES.indexOf(a.rar)||a.name.localeCompare(b.name))
    :l.sort((a,b)=>{const x=bkState(a,me),y=bkState(b,me);const rk=s=>s.st==='got'?2:s.st==='secret'?1:0;return rk(x)-rk(y)||y.pc-x.pc||a.target-b.target;});
  const groups=cats.map(c=>{const l=order(ACHIEVEMENTS.filter(a=>a.cat===c));const u=l.filter(a=>me.unlocked[a.id]).length;
    return `<section class="bkGroup" data-cat="${esc(c)}"><h3 class="bkGH"><span class="bkIc" style="background:${CAT_COL[c]||'#7F8A95'}">${BK_ICON[c]||esc(c[0])}</span>${esc(c)}<small class="num">${u}/${l.length}</small></h3>
      <div class="bkList">${l.map(a=>bkRow(a,me,pid)).join('')}</div></section>`;}).join('');
  return `<div class="pad bookPage">
   <div class="row between"><h2>Achievements</h2><div class="seg mini">${G.P.map(p=>`<button class="${p===pid?'on':''}" data-act="bookP" data-p="${p}">${pname(p)}</button>`).join('')}</div></div>
   <div class="card bkSum"><svg viewBox="0 0 72 72" class="ring2" aria-hidden="true"><circle cx="36" cy="36" r="${R}" class="t"/><circle cx="36" cy="36" r="${R}" class="p" style="stroke-dasharray:${Cc};stroke-dashoffset:${Cc*(1-pc)}"/></svg>
    <div class="bkSumT"><b class="num">${got} of ${total}</b><small>earned${pid!==S.me?` by ${esc(pnameRaw(pid))}`:''}</small>
     <button class="bkNear" data-act="bkSt" data-v="near">${near} almost there ›</button></div></div>
   <div class="bkTools">
    <label class="bkSearch"><span aria-hidden="true">🔍</span><input type="search" id="bkQ" placeholder="Search ${total} achievements" value="${esc(q)}" autocomplete="off" enterkeyhint="search" aria-label="Search achievements"><button class="bkClear" data-act="bkClear" aria-label="Clear search" ${q?'':'hidden'}>✕</button></label>
    <div class="chips bkSt">${BK_ST.map(([v,l])=>`<button class="chip ${st===v?'on':''}" data-act="bkSt" data-v="${v}">${l}</button>`).join('')}</div>
   </div>
   <div class="bkTools2">
    <div class="chips bkCats"><button class="chip ${!cat?'on':''}" data-act="bkCat" data-v="">All collections</button>${cats.map(c=>{const l=ACHIEVEMENTS.filter(a=>a.cat===c);const u=l.filter(a=>me.unlocked[a.id]).length;
      return `<button class="chip ${cat===c?'on':''}" data-act="bkCat" data-v="${esc(c)}"><span aria-hidden="true">${BK_ICON[c]||''}</span> ${esc(c)} <small class="num">${u}/${l.length}</small></button>`;}).join('')}</div>
    <div class="row between bkBar2"><small class="muted" id="bkCount"></small><label class="bkSort">Sort <select id="bkSort" aria-label="Sort achievements"><option value="close" ${sort==='close'?'selected':''}>Closest to done</option><option value="rar" ${sort==='rar'?'selected':''}>Rarest first</option><option value="az" ${sort==='az'?'selected':''}>A to Z</option></select></label></div>
   </div>
   <div id="bkGroups">${groups}</div>
   <div class="card bkEmpty" id="bkEmpty" hidden><b>No achievements match.</b><p class="muted">Try another word, or tap All.</p><button class="btn sm" data-act="bkReset">Show everything</button></div>
   ${typeof trophyRoomHtml==='function'&&pid===S.me?`<details class="bkTrophy"><summary>🏆 Trophy Room <small class="muted">bosses you've helped sink</small></summary>${trophyRoomHtml()}</details>`:''}
  </div>`;
};
// show and hide rows on the page itself: no redraw, so the list stays where it is
// after a tap, put the first result right under the pinned search bar (else you are left at the end of a shorter list)
function bkTop(){const sc=document.querySelector('#screen'),g=document.querySelector('#bkGroups'),t=document.querySelector('.bkTools');if(!sc||!g||!t)return;
  const t2=document.querySelector('.bkTools2')||g;const y=t2.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-t.offsetHeight-2;if(sc.scrollTop>y)sc.scrollTop=Math.max(0,y);}
function bkApply(){const root=document.querySelector('.bookPage');if(!root)return;const q=(S.view.bkQ||'').trim().toLowerCase(),st=S.view.bkSt||'all',cat=S.view.bkCat||'';
  const words=q.split(/\s+/).filter(Boolean);let shown=0;
  root.querySelectorAll('.bkGroup').forEach(g=>{let n=0;const inCat=!cat||g.dataset.cat===cat;
    g.querySelectorAll('.bkRow').forEach(r=>{const ok=inCat&&(st==='all'||r.dataset.st===st)&&words.every(w=>r.dataset.q.includes(w));r.hidden=!ok;if(ok)n++;});
    g.hidden=!n;shown+=n;});
  const c=root.querySelector('#bkCount');if(c){const lab=(BK_ST.find(x=>x[0]===st)||[])[1];const on=[q?`"${S.view.bkQ.trim()}"`:'',cat,st!=='all'?lab:''].filter(Boolean);
    c.innerHTML=`Showing ${shown} achievement${shown===1?'':'s'}${on.length?` · ${esc(on.join(', '))} <button class="bkClr" data-act="bkReset">Clear filters</button>`:''}`;}
  const e=root.querySelector('#bkEmpty');if(e)e.hidden=shown>0;
  const x=root.querySelector('.bkClear');if(x)x.hidden=!q;
  root.querySelectorAll('.bkSt .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===st));
  root.querySelectorAll('.bkCats .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===cat));
  const on=root.querySelector('.bkCats .chip.on'),row=root.querySelector('.bkCats');if(on&&row){const l=on.offsetLeft-row.offsetLeft;if(l<row.scrollLeft||l+on.offsetWidth>row.scrollLeft+row.clientWidth)row.scrollLeft=Math.max(0,l-16);}
  bkPaint();}
// medals are drawn as they scroll into view, not all 263 at once
let BK_IO=null;
function bkPaint(){if(typeof drawAchArt!=='function')return;const sc=document.querySelector('#screen');
  if(!BK_IO&&'IntersectionObserver' in window)BK_IO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const cv=e.target;BK_IO.unobserve(cv);
    try{drawAchArt(cv,ACH_BY_ID[cv.dataset.ach]||ACHIEVEMENTS.find(x=>x.id===cv.dataset.ach),cv.dataset.un==='1',cv.dataset.sec==='1');}catch(err){}cv.dataset.done=1;}),{root:sc,rootMargin:'300px 0px'});
  document.querySelectorAll('.bookPage canvas.bkMedal:not([data-done])').forEach(cv=>{if(cv.closest('[hidden]'))return;if(BK_IO)BK_IO.observe(cv);else{try{drawAchArt(cv,ACH_BY_ID[cv.dataset.ach],cv.dataset.un==='1',cv.dataset.sec==='1');}catch(e){}cv.dataset.done=1;}});}
Object.assign(ACT,{
  bkSt(d){S.view.bkSt=d.v||'all';bkApply();bkTop();},
  bkCat(d){S.view.bkCat=d.v||'';bkApply();bkTop();},
  bkClear(){S.view.bkQ='';const i=document.querySelector('#bkQ');if(i){i.value='';i.focus();}bkApply();bkTop();},
  bkReset(){S.view.bkQ='';S.view.bkSt='all';S.view.bkCat='';const i=document.querySelector('#bkQ');if(i){i.value='';i.blur();}bkApply();bkTop();},
});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='bkQ'){S.view.bkQ=e.target.value;bkApply();bkTop();}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='bkSort'){S.view.bkSort=e.target.value;e.target.blur();render();bkTop();}});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='bkQ'&&e.key==='Enter'){e.preventDefault();e.target.blur();}});
{const _rBK=render;render=function(){const r=_rBK.apply(this,arguments);try{if(S.screen==='book'&&document.querySelector('.bookPage'))bkApply();}catch(e){}return r;};}

{const _bp=ACT.bookP;ACT.bookP=function(d){const a=document.activeElement;if(a&&a.id==='bkQ')a.blur();return _bp.apply(this,arguments);};}
