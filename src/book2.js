/* ============================== ACHIEVEMENTS, EASIER TO FIND (19 Dec) ==============================
   One page: a short summary, a search box, filters by state (to earn, almost there, earned, secret),
   a row of collections to jump to, and every achievement in a clear list grouped by collection.
   Filtering happens on the page itself, so the list never jumps while you type or tap a filter.
   The Trophy Room moves to the bottom, folded, so it no longer pushes the achievements off screen. */
const BK_ST=[['all','All'],['todo','To earn'],['near','Almost there'],['got','Earned'],['secret','Secret']];
// each collection gets a white symbol on a round badge in its colour, like the game's own app and action buttons
const bkC=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
const BK_GLYPH={
 Outreach:`<path d="M2.5 11.2 21.5 3 14.6 21l-3.4-7.3z"/>`,
 Responses:`<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8.5L6 21v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>`,
 Videos:`<path fill-rule="evenodd" d="M5 4h14a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 19 20H5a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 5 4zm5 4.5v7l6-3.5z"/>`,
 Meetings:`<path fill-rule="evenodd" d="M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zM5 9v10h14V9zm2 2h4v4H7z"/>`,
 Clients:`<path d="M12 2.3l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.1l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/>`,
 Daily:`<circle cx="12" cy="12" r="4.6"/><g stroke="#fff" stroke-width="2.3" stroke-linecap="round"><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/></g>`,
 Consistency:`<path d="M12 2c.8 3.6 6 5.6 6 11.2a6 6 0 0 1-12 0c0-2.6 1.3-4.3 2.7-5.4-.1 2 .7 3.5 2 4C10.4 8.6 10.8 5.2 12 2z"/>`,
 Team:`<path d="${bkC(8.5,7.5,3.2)}${bkC(16,8.5,2.8)}M2 20.5a6.5 6.5 0 0 1 13 0zM14.5 20.5c0-2.3-.8-4.4-2.1-5.9A5.5 5.5 0 0 1 22 18.5v2z"/>`,
 Focus:`<path d="M6 2h12v2.5c0 2.9-2 5.1-4.2 7.5C16 14.4 18 16.6 18 19.5V22H6v-2.5c0-2.9 2-5.1 4.2-7.5C8 9.6 6 7.4 6 4.5z"/>`,
 Treasure:`<path fill-rule="evenodd" d="M7.5 4h9A4.5 4.5 0 0 1 21 8.5V11H3V8.5A4.5 4.5 0 0 1 7.5 4zM3 12.5h18V19a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19zm7.5-.5v4h3v-4z"/>`,
 Battles:`<g stroke="#fff" stroke-linecap="round"><path stroke-width="2.2" d="M4.5 4.5l11 11M19.5 4.5l-11 11"/><path stroke-width="2.6" d="M13 18.5l5.5-5.5M5.5 13l5.5 5.5M16.6 16.6l2.9 2.9M7.4 16.6l-2.9 2.9"/></g>`,
 Rivalry:`<path d="M5 2h2.2v20H5zM8.5 3H20l-2.8 4.2L20 11.5H8.5z"/>`,
 Progress:`<path d="M3 14h4.5v7H3zM9.75 9h4.5v12h-4.5zM16.5 3H21v18h-4.5z"/>`,
 World:`<path fill-rule="evenodd" d="${bkC(12,12,10)}${bkC(12,12,7.6)}"/><path d="M12 5.5l2.4 6.5-2.4 6.5-2.4-6.5z"/>`,
 Companion:`<path d="M12 21s-8.5-5.3-8.5-11.2A4.6 4.6 0 0 1 12 7.1a4.6 4.6 0 0 1 8.5 2.7C20.5 15.7 12 21 12 21z"/>`,
 Forfeits:`<path fill-rule="evenodd" d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z${bkC(8,8,1.7)}${bkC(16,8,1.7)}${bkC(12,12,1.7)}${bkC(8,16,1.7)}${bkC(16,16,1.7)}"/>`,
 Quests:`<path fill-rule="evenodd" d="M7 3h11a3 3 0 0 1 3 3v2h-3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2h3V6a3 3 0 0 1 1-3zm2 5v1.8h6.5V8zm0 4v1.8h6.5V12z"/>`,
 Secret:`<path d="${bkC(12,8.5,4.3)}M9.8 11.5h4.4L16 21H8z"/>`,
 Style:`<path d="M7 11c.8-3.3 2.6-5 5-5s4.2 1.7 5 5c-1.7.7-3.4.9-5 .4-1.6.5-3.3.3-5-.4zM1.5 9.8c3 1.9 6.3 2.4 10.5 1.1 4.2 1.3 7.5.8 10.5-1.1-.9 4.7-4 8-10.5 9.4C5.5 17.8 2.4 14.5 1.5 9.8z"/>`,
 Pets:`<path d="${bkC(6,9,2.1)}${bkC(10,5.5,2.1)}${bkC(14,5.5,2.1)}${bkC(18,9,2.1)}M12 10.5c3.5 0 6.5 4.2 6.5 7a2.8 2.8 0 0 1-3.5 2.7c-1.1-.3-2-.7-3-.7s-1.9.4-3 .7a2.8 2.8 0 0 1-3.5-2.7c0-2.8 3-7 6.5-7z"/>`,
 Fishing:`<path fill-rule="evenodd" d="M2 12c2.6-3.9 6.6-6 10.6-6 4.2 0 7 3 9.4 6-2.4 3-5.2 6-9.4 6-4 0-8-2.1-10.6-6zM1 7.5 4.6 12 1 16.5z${bkC(16.5,10.8,1.3)}"/>`,
 Voyages:`<path d="M11 2v12H4.5zM12.5 4l6.5 10h-6.5zM2.5 15.5h19L18 21H6z"/>`,
 'Follow-ups':`<path d="M10.5 3.5 3.5 10l7 6.5v-4.2h4.5a3.6 3.6 0 0 1 0 7.2H12v2.3h3a5.9 5.9 0 0 0 0-11.8h-4.5z"/>`,
};
const bkBadge=(c,cls='')=>`<span class="bkBadge ${cls}" style="--bc:${CAT_COL[c]||'#7F8A95'}" aria-hidden="true"><svg viewBox="0 0 24 24">${BK_GLYPH[c]||`<text x="12" y="17" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${esc((c||'?')[0])}</text>`}</svg></span>`;
Object.assign(CAT_COL,{Fishing:CAT_COL.Fishing||'#2E9BB5',Voyages:CAT_COL.Voyages||'#2F6A93','Follow-ups':CAT_COL['Follow-ups']||'#C2793A'});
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
    return `<section class="bkGroup" data-cat="${esc(c)}"><div class="bkGH" role="heading" aria-level="3">${bkBadge(c)}<span class="bkGT"><b>${esc(c)}</b><span class="bkGBar" style="--bc:${CAT_COL[c]||'#7F8A95'}"><i style="width:${Math.round(u/l.length*100)}%"></i></span></span><span class="bkGN num">${u}<small>/${l.length}</small></span></div>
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
      return `<button class="chip ${cat===c?'on':''}" data-act="bkCat" data-v="${esc(c)}">${bkBadge(c,'sm')}${esc(c)} <small class="num">${u}/${l.length}</small></button>`;}).join('')}</div>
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

/* ============================== THE SHOWCASE SHELF (19 Dec) ==============================
   Three medals on a wooden shelf, each glowing in its rarity colour. Tap one for its story. Empty spaces invite a pick. */
function showcaseHtml(show,me,pid,mine){
  const picked=((S.players[pid]||{}).showcase||[]).length>0;const ids=show.slice(0,3);const slots=[...ids,...Array(Math.max(0,3-ids.length)).fill(null)];
  const slot=id=>{if(!id)return mine?`<button class="scSlot empty" data-act="scEdit" aria-label="Choose an achievement for this space"><span class="scPlus">+</span><b>Add one</b><small class="rtag">&nbsp;</small></button>`:'<span class="scSlot blank"></span>';
    const a=ACH_BY_ID[id];if(!a)return '<span class="scSlot blank"></span>';
    return `<button class="scSlot r-${a.rar}" data-act="scInfo" data-id="${a.id}" data-p="${pid}" aria-label="${esc(a.name)}, ${a.rar}"><span class="scGlow"></span><canvas class="medalArt scMedal" width="168" height="168" data-ach="${a.id}" data-un="1" data-sec="0"></canvas><b>${esc(a.name)}</b><small class="rtag">${a.rar}</small></button>`;};
  return `<div class="card scCard"><div class="row between scHead"><h3>Showcase</h3>${mine?`<button class="btn sm ghost" data-act="scEdit">${picked?'Change':'Choose'}</button>`:''}</div>
    ${!ids.length&&!mine?'<p class="muted tiny">Nothing on the shelf yet.</p>':`<div class="scShelf">${slots.map(slot).join('')}</div><div class="scPlank" aria-hidden="true"></div>`}
    ${mine&&!picked&&ids.length?'<p class="tiny muted scNote">Showing your rarest for now. Tap Choose to pick your own three.</p>':''}</div>`;}
Object.assign(ACT,{
  scInfo(d){const a=ACH_BY_ID[d.id];const pid=d.p||S.me;const me=G.players[pid];if(!a||!me)return;const mine=pid===S.me;
    const when=(S.players[pid]?.ach||{})[a.id];const sc=(S.players[S.me]?.showcase)||[];const ofCat=ACHIEVEMENTS.filter(x=>x.cat===a.cat);const got=ofCat.filter(x=>me.unlocked[x.id]).length;
    openModal(`<div class="scInfo r-${a.rar}"><div class="scInfoArt"><span class="scGlow big"></span><canvas class="medalArt big" width="240" height="240" data-ach="${a.id}" data-un="1" data-sec="0"></canvas></div>
      <span class="rtag">${a.rar}${a.tier?' · '+a.tier:''}</span><h2>${esc(a.name)}</h2><p>${esc(a.secret?(a.reveal||a.desc):a.desc)}</p>
      <div class="scFacts"><div><small>Earned</small><b>${when?new Date(when).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'Yes'}</b></div>
       <div><small>Reward</small><b>${RARITY_GLOW[a.rar]||0} doubloons</b></div><div><small>${esc(a.cat)}</small><b>${got} of ${ofCat.length}</b></div></div></div>
      <div class="row">${mine?`<button class="btn" data-act="toggleShow" data-id="${a.id}">${sc.includes(a.id)?'Take off the shelf':'Put on the shelf'}</button>`:''}<button class="btn ghost" data-act="scAll" data-p="${pid}">All achievements</button><button class="btn ghost" data-act="closeModal">Close</button></div>`);
    try{paintAch($('#modal'));}catch(e){}},
  scEdit(){closeModal();S.view.bookP=S.me;S.view.bkSt='got';S.view.bkCat='';S.view.bkQ='';location.hash='#book';
    setTimeout(()=>toast('<b>Pick your showcase.</b> Tap any earned achievement, then <b>Add to showcase</b>. Up to three.','',4200),400);},
  scAll(d){closeModal();S.view.bookP=d.p||S.me;location.hash='#book';},
});
