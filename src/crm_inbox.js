/* ============================== 30 Dec: the Inbox ==============================
   Instagram DMs, Facebook Page messages and Sam's email enquiries in one tab of the pipeline. The Supabase function
   "inbox" pulls them in every 2 minutes, sorts Sam's email into genuine enquiries and the rest, and links each
   conversation to its pipeline card by Instagram handle, email address or name. Replies go back out through it. */
Object.assign(cIcon,{inbox:'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z',mail:'M3 6h18v12H3zM3 7l9 6 9-6',fb:'M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z',send:'M4 12l16-8-6 16-2.5-6.5z',link:'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'});
const IX={threads:null,loading:false,msgs:{},st:null,stLoading:false,open:null,f:'all',other:false,draft:{},sending:false,picking:false,t:0,polled:0};
const IX_P={instagram:{n:'Instagram',ic:'ig',app:'https://www.instagram.com/direct/inbox/'},facebook:{n:'Facebook',ic:'fb',app:'https://business.facebook.com/latest/inbox/all'},email:{n:'Email',ic:'mail',app:'https://mail.google.com/mail/u/'}};
function ixUrl(p){const u=(window.HL_SUPABASE&&HL_SUPABASE.url)||'';return u?u.replace(/\/$/,'')+'/functions/v1/inbox/'+p:null;}
async function ixCall(p,body){const url=ixUrl(p);if(!url||!S.sb)throw new Error('The game is offline');const {data}=await S.sb.auth.getSession();const tok=data&&data.session&&data.session.access_token;if(!tok)throw new Error('Not signed in');
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok,apikey:(window.HL_SUPABASE&&HL_SUPABASE.key)||'','x-hl-user':'1'},body:JSON.stringify(body||{})});
  const j=await r.json().catch(()=>({}));if(!r.ok||j.error){const e=new Error(j.error||('Server said '+r.status));e.closed=!!j.closed;throw e;}return j;}
const ixOnline=()=>typeof PIPE!=='undefined'&&PIPE.src==='supa'&&!!S.sb;
function ixLoad(force){if(IX.loading||(IX.threads&&!force))return;if(!ixOnline()){IX.threads=IX.threads||[];return;}IX.loading=true;
  S.sb.from('hl_inbox_threads').select('*').eq('hidden',false).order('last_at',{ascending:false}).limit(400)
    .then(({data,error})=>{IX.loading=false;if(error){IX.threads=IX.threads||[];return;}IX.threads=data||[];IX.polled=Date.now();if(IX.open)ixMsgs(IX.open,true);ixRedraw();},()=>{IX.loading=false;IX.threads=IX.threads||[];});}
function ixMsgs(id,force){if(!ixOnline()||(IX.msgs[id]&&!force))return;S.sb.from('hl_inbox_messages').select('*').eq('thread_id',id).order('at',{ascending:true}).limit(500)
  .then(({data})=>{const old=IX.msgs[id];IX.msgs[id]=data||[];if(!old||old.length!==IX.msgs[id].length)ixRedraw(true);});}
function ixStatus(force){if(IX.stLoading||(IX.st&&!force)||!ixOnline())return;IX.stLoading=true;ixCall('status').then(j=>{IX.st=j;}).catch(e=>{IX.st={err:e.message};}).finally(()=>{IX.stLoading=false;ixRedraw();});}
// redraw only what's needed, and never while someone is typing a reply
function ixRedraw(scroll){if(typeof CRM==='undefined')return;const a=document.activeElement;if(a&&a.id==='ix_text'&&CRM.view==='inbox'){IX.pending=true;return;}
  if(CRM.view==='inbox'||CRM.open)crmRender();if(scroll)setTimeout(ixScroll,30);}
function ixScroll(){const b=document.querySelector('#crm .cIxMsgs');if(b)b.scrollTop=b.scrollHeight;}
setInterval(()=>{if(document.visibilityState!=='visible'||typeof CRM==='undefined'||!ixOnline())return;const on=CRM.view==='inbox'&&document.querySelector('#crm.on');if(on&&Date.now()-IX.polled>25000)ixLoad(true);},5000);

const ixList=()=>(IX.threads||[]);
const ixVisible=()=>ixList().filter(t=>(IX.other?t.kind==='other':t.kind!=='other')&&(IX.f==='all'||(IX.f==='unread'?t.unread:t.platform===IX.f)));
const ixUnread=()=>ixList().filter(t=>t.unread&&t.kind!=='other').length;
const ixCard=t=>t&&t.prospect_id&&typeof PIPE!=='undefined'?PIPE.rows.find(r=>r.id===t.prospect_id):null;
function ixWhen(iso){if(!iso)return '';const d=new Date(iso);const now=new Date();const day=x=>x.toISOString().slice(0,10);
  if(day(d)===day(now))return d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  if(now-d<6*864e5)return d.toLocaleDateString('en-GB',{weekday:'short'});return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});}
const ixName=t=>t.platform==='instagram'&&t.peer_handle?'@'+t.peer_handle:(t.peer_name||t.peer_email||'Someone');
const ixClosed=t=>t.platform!=='email'&&t.last_in_at&&Date.now()-new Date(t.last_in_at).getTime()>24*3600e3;
const ixInit=t=>{const n=(t.peer_name||t.peer_handle||t.peer_email||'?').replace(/^@/,'').trim();return cEsc((n[0]||'?').toUpperCase());};

function ixRow(t,i){const card=ixCard(t);const p=IX_P[t.platform];const yourTurn=!t.last_from_me;
  return `<button class="cIxRow ${t.unread?'unread':''} ${IX.open===t.id?'on':''}" data-c="ixOpen" data-t="${cEsc(t.id)}" style="--i:${Math.min(i,14)}">
    <span class="cIxAv p-${t.platform}">${ixInit(t)}<i>${cSvg(p.ic)}</i></span>
    <span class="cIxMid"><span class="cIxTop"><b>${cEsc(ixName(t))}</b><time>${ixWhen(t.last_at)}</time></span>
      <span class="cIxSub">${t.platform==='email'&&t.subject?`<em>${cEsc(t.subject)}</em> · `:''}${t.last_from_me?'You: ':''}${cEsc(t.snippet||'')}</span>
      <span class="cIxTags">${card?`<span class="cIxCard">${cSvg('link')}${cEsc(card.business||'Card')}</span>`:''}${yourTurn&&!t.unread?'<span class="cIxTurn">Your turn</span>':''}</span></span>
    ${t.unread?'<i class="cIxDot" aria-label="Unread"></i>':''}</button>`;}

function ixConnHtml(){const st=IX.st;if(!ixOnline())return '<p class="cSetP">The Inbox needs the online game, signed in.</p>';if(!st)return '<div class="crmLoading"><i></i><i></i><i></i></div>';if(st.err)return `<p class="cSetP"><em class="bad">${cEsc(st.err)}</em></p>`;
  const m=st.meta||{},g=st.gmail||{};
  const meta=m.connected&&m.msgs?`<span class="ok">${cSvg('check')}Connected${m.ig?` as @${cEsc(m.ig)}`:''}${m.page?` and ${cEsc(m.page)}`:''}</span>`
    :m.connected?`<span>Connected for analytics, but messages weren't allowed. Connect again in Settings → Social and tick everything.</span><button class="crmGhost sm" data-c="socSetup">Settings → Social</button>`
    :`<span>Connect the Meta app in Settings → Social. That one sign-in brings in analytics and messages.</span><button class="crmGhost sm" data-c="socSetup">Set up</button>`;
  const mail=g.connected?`<span class="ok">${cSvg('check')}Connected: ${cEsc(g.email||g.mailbox)}${g.last_error?` <em class="bad">${cEsc(g.last_error)}</em>`:''}</span>${S.me==='sam'?'<button class="crmGhost sm danger" data-c="ixGOff">Disconnect</button>':''}`
    :!g.hasClient?`<span>The Google app isn't set up yet. Save it in Settings → Calendar first, then add this as an authorised redirect URI:<code class="cSocCode">${cEsc(st.redirect||'')}</code></span>`
    :S.me==='sam'?`<span>Sign in with ${cEsc(g.mailbox)}. Only real enquiries show; newsletters, receipts and notifications stay out. Add this redirect URI to the Google app first:<code class="cSocCode">${cEsc(st.redirect||'')}</code>${g.last_error?` <em class="bad">${cEsc(g.last_error)}</em>`:''}</span><button class="crmPrimary sm" data-c="ixGmail">Connect Gmail</button>`
    :`<span>Sam connects his Gmail here, signed in as Sam.</span>`;
  return `<div class="cIxConn"><div><b>${cSvg('ig')}${cSvg('fb')}Instagram and Facebook</b>${meta}</div><div><b>${cSvg('mail')}Sam's email</b>${mail}</div></div>`;}

function ixThreadHtml(t){const p=IX_P[t.platform];const card=ixCard(t);const msgs=IX.msgs[t.id];const closed=ixClosed(t);const st=IX.st||{};
  const can=t.platform==='email'?!!(st.gmail&&st.gmail.connected):!!(st.meta&&st.meta.connected&&st.meta.msgs);
  const sub=[t.platform==='email'?t.peer_email:(t.platform==='instagram'&&t.peer_name&&t.peer_name!==t.peer_handle?t.peer_name:null),p.n].filter(Boolean).join(' · ');
  const mb=st.gmail&&(st.gmail.email||st.gmail.mailbox);const appUrl=t.platform==='email'?`${p.app}${mb?'?authuser='+encodeURIComponent(mb):'0/'}#all/${encodeURIComponent(t.id.slice(3))}`:p.app;
  let day='';const body=msgs?msgs.map(m=>{const d=new Date(m.at).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});const sep=d!==day?(day=d,`<p class="cIxDay">${d}</p>`):'';
    const att=(m.attachments||[]).map(a=>a.kind==='image'?`<a href="${cEsc(a.url)}" target="_blank" rel="noopener"><img src="${cEsc(a.url)}" alt="Photo they sent" loading="lazy"></a>`:`<a class="cIxFile" href="${cEsc(a.url)}" target="_blank" rel="noopener">${cEsc(a.name||(a.kind==='video'?'Video':'Attachment'))}</a>`).join('');
    return `${sep}<div class="cIxMsg ${m.from_me?'me':''}"><div class="cIxB">${m.sender&&!m.from_me&&t.platform==='email'&&m.sender==='Website form'?'<small>Website form</small>':''}${cEsc(m.body||'')}${att}</div><time>${new Date(m.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}${m.from_me&&m.meta&&m.meta.by?` · ${cEsc(cName(m.meta.by))}`:''}</time></div>`;}).join(''):'<div class="crmLoading"><i></i><i></i><i></i></div>';
  const pros=typeof PIPE!=='undefined'?PIPE.rows.filter(r=>r.stage!=='archived'):[];
  const linkUi=card?`<button class="cIxChip" data-c="open" data-id="${card.id}">${cSvg('link')}${cEsc(card.business||'Open card')}</button><button class="cIxIcon" data-c="ixUnlink" aria-label="Unlink from ${cEsc(card.business||'card')}" title="Unlink">${cSvg('x')}</button>`
    :IX.picking?`<label class="cIxPick"><input id="ix_pick" list="ix_pick_l" placeholder="Type a business name" autocomplete="off"><datalist id="ix_pick_l">${pros.map(r=>`<option value="${cEsc(r.business||'Unnamed')}${r.contact?' ('+cEsc(r.contact)+')':''}"></option>`).join('')}</datalist></label><button class="cIxChip" data-c="ixLinkGo">Link</button><button class="cIxIcon" data-c="ixLinkX" aria-label="Cancel">${cSvg('x')}</button>`
    :`<button class="cIxChip solid" data-c="ixLead">${cSvg('plus')}Add as lead</button><button class="cIxChip" data-c="ixLink">${cSvg('link')}Link to card</button>`;
  const kindUi=t.platform==='email'?(t.kind==='other'?`<button class="cIxChip" data-c="ixKind" data-k="enquiry">Move to enquiries</button>`:`<button class="cIxChip ghost" data-c="ixKind" data-k="other">Not an enquiry</button>`):'';
  const compose=!can?`<div class="cIxNote">${t.platform==='email'?"Connect Sam's Gmail to reply from here.":'Connect Instagram and Facebook messages in Settings → Social to reply from here.'} <a href="${appUrl}" target="_blank" rel="noopener">Open ${p.n}</a></div>`
    :closed?`<div class="cIxNote">It's been over 24 hours since their last message, so Meta only lets you reply in the app. <a href="${appUrl}" target="_blank" rel="noopener">Reply in ${p.n}</a></div>`
    :`<form class="cIxCompose" data-ix-form><textarea id="ix_text" rows="1" placeholder="${t.platform==='email'?`Reply to ${cEsc(t.peer_email||'')}`:`Message ${cEsc(ixName(t))}`}" aria-label="Your reply">${cEsc(IX.draft[t.id]||'')}</textarea><button class="cIxSend" data-c="ixSend" ${IX.sending?'disabled':''} aria-label="Send">${cSvg('send')}</button></form>`;
  return `<header class="cIxHead"><button class="cIxBack" data-c="ixBack" aria-label="Back to the inbox">${cSvg('back')}</button><span class="cIxAv p-${t.platform}">${ixInit(t)}<i>${cSvg(p.ic)}</i></span>
      <div class="cIxWho"><b>${cEsc(ixName(t))}</b><small>${cEsc(sub)}</small></div><a class="cIxIcon" href="${appUrl}" target="_blank" rel="noopener" aria-label="Open in ${p.n}" title="Open in ${p.n}">${cSvg('arrow')}</a></header>
    <div class="cIxBar">${linkUi}${kindUi}</div>
    ${t.platform==='email'&&t.subject?`<p class="cIxSubj">${cEsc(t.subject)}</p>`:''}
    <div class="cIxMsgs" data-scroll="ixmsgs">${body}</div>${compose}`;}

function crmInbox(){ixLoad();ixStatus();const all=ixList();const rows=ixVisible();const t=IX.open?all.find(x=>x.id===IX.open):null;
  const cnt=k=>all.filter(x=>x.kind!=='other'&&(k==='unread'?x.unread:x.platform===k)).length;const other=all.filter(x=>x.kind==='other').length;
  const st=IX.st||{};const allOn=st.meta&&st.meta.connected&&st.meta.msgs&&st.gmail&&st.gmail.connected;
  const chips=[['all','All'],['unread','Unread'],['instagram','Instagram'],['facebook','Facebook'],['email','Email']].map(([k,n])=>`<button class="${IX.f===k?'on':''}" data-c="ixF" data-f="${k}">${n}${k!=='all'&&cnt(k)?` <span>${cnt(k)}</span>`:''}</button>`).join('');
  const list=IX.threads==null?'<div class="crmLoading"><i></i><i></i><i></i></div>':rows.length?rows.map(ixRow).join(''):`<div class="cIxEmpty">${cSvg('inbox')}<b>${IX.other?'No filtered email':IX.f==='unread'?'All caught up':'Nothing here yet'}</b><span>${IX.other?'Newsletters, receipts and notifications from Sam\'s inbox land here.':all.length?'Try another filter.':'Messages arrive here within a couple of minutes of coming in.'}</span></div>`;
  return `<div class="cInbox ${t?'has-open':''}">
    <section ${cIn(0,'cIxList')}><header class="cIxLH"><div><h2>${IX.other?'Filtered email':'Inbox'}</h2><p>${IX.other?'Not enquiries, by the filter or by you':`${ixUnread()?`${ixUnread()} unread · `:''}Instagram, Facebook and Sam's email`}</p></div><button class="cIxIcon" data-c="ixSync" aria-label="Check for new messages" title="Check now">${cSvg('sync')}</button></header>
      ${IX.other?'':`<nav class="cIxChips">${chips}</nav>`}
      <div class="cIxRows" data-scroll="ixrows">${list}</div>
      <button class="cIxOther" data-c="ixOther">${IX.other?`${cSvg('back')}Back to enquiries`:`Filtered email${other?` (${other})`:''}`}</button></section>
    <section ${cIn(1,'cIxThread')}>${t?ixThreadHtml(t):`<div class="cIxPick0">${cSvg('inbox')}<b>${all.length?'Pick a conversation':'Your inbox'}</b><span>Every Instagram DM, Facebook message and email enquiry, linked to its card.</span></div>${allOn?'':ixConnHtml()}`}</section>
  </div>`;}

/* ---------- actions ---------- */
function ixOpen(id){IX.open=id;IX.picking=false;const t=ixList().find(x=>x.id===id);ixMsgs(id,true);
  if(t&&t.unread){t.unread=false;ixCall('read',{thread:id}).catch(()=>{});}crmRender();setTimeout(ixScroll,40);}
async function ixLinkTo(t,r){t.prospect_id=r.id;IX.picking=false;crmRender();
  const {error}=await S.sb.from('hl_inbox_threads').update({prospect_id:r.id}).eq('id',t.id);if(error){toast(`<b>Couldn't link it.</b> ${cEsc(error.message)}`,'joke');return;}
  const fill={};if(t.platform==='instagram'&&t.peer_handle&&!r.insta)fill.insta=t.peer_handle;if(t.peer_email&&!r.email)fill.email=t.peer_email;if(t.peer_name&&t.platform!=='instagram'&&!r.contact)fill.contact=t.peer_name;
  if(Object.keys(fill).length&&typeof pipePatch==='function')pipePatch(r.id,fill,'edit',{fields:Object.keys(fill),via:'Inbox'});
  toast(`<b>Linked to ${cEsc(r.business||'the card')}.</b>`,'good');}
Object.assign(CRM_ACT,{
  ixOpen:b=>ixOpen(b.dataset.t),
  ixBack:()=>{IX.open=null;IX.picking=false;crmRender();},
  ixF:b=>{IX.f=b.dataset.f;crmRender();},
  ixOther:()=>{IX.other=!IX.other;IX.f='all';IX.open=null;crmRender();},
  ixSync:b=>{b.classList.add('spin');ixCall('sync').catch(e=>toast(`<b>Couldn't check.</b> ${cEsc(e.message)}`,'joke')).finally(()=>{b.classList.remove('spin');ixLoad(true);ixStatus(true);});},
  ixSend:async(b,e)=>{if(e)e.preventDefault();const t=ixList().find(x=>x.id===IX.open);const ta=document.getElementById('ix_text');const text=((ta&&ta.value)||'').trim();if(!t||!text||IX.sending)return;
    IX.sending=true;b.disabled=true;const mine={id:'tmp'+Date.now(),thread_id:t.id,at:new Date().toISOString(),from_me:true,body:text,attachments:[],meta:{by:S.me,tmp:true}};
    (IX.msgs[t.id]=IX.msgs[t.id]||[]).push(mine);IX.draft[t.id]='';if(ta)ta.value='';if(ta)ta.blur();crmRender();setTimeout(ixScroll,30);
    try{await ixCall('send',{thread:t.id,text});t.last_from_me=true;t.last_at=mine.at;t.snippet=text.slice(0,140);toast('<b>Sent.</b>','good');}
    catch(er){IX.msgs[t.id]=IX.msgs[t.id].filter(m=>m!==mine);IX.draft[t.id]=text;toast(`<b>Not sent.</b> ${cEsc(er.message)}`,'joke',6000);}
    finally{IX.sending=false;ixMsgs(t.id,true);crmRender();}},
  ixKind:b=>{const t=ixList().find(x=>x.id===IX.open);if(!t)return;const k=b.dataset.k;t.kind=k;IX.open=null;crmRender();
    ixCall('kind',{thread:t.id,kind:k,remember:true}).then(()=>toast(k==='other'?`<b>Moved to filtered email.</b> Future email from ${cEsc(t.peer_email||'them')} goes there too.`:`<b>Moved to enquiries.</b> ${cEsc(t.peer_email||'They')} always gets through now.`,'good',5000)).catch(e=>toast(`<b>Couldn't move it.</b> ${cEsc(e.message)}`,'joke'));},
  ixLink:()=>{IX.picking=true;crmRender();setTimeout(()=>{const i=document.getElementById('ix_pick');if(i)i.focus();},40);},
  ixLinkX:()=>{IX.picking=false;crmRender();},
  ixLinkGo:()=>{const t=ixList().find(x=>x.id===IX.open);const v=((document.getElementById('ix_pick')||{}).value||'').trim();if(!t||!v)return;
    const r=PIPE.rows.find(x=>`${x.business||'Unnamed'}${x.contact?' ('+x.contact+')':''}`===v)||PIPE.rows.find(x=>(x.business||'').toLowerCase()===v.toLowerCase());
    if(!r)return toast('<b>No card by that name.</b> Pick one from the list.','joke');ixLinkTo(t,r);},
  ixUnlink:async()=>{const t=ixList().find(x=>x.id===IX.open);if(!t)return;t.prospect_id=null;crmRender();await S.sb.from('hl_inbox_threads').update({prospect_id:null}).eq('id',t.id);},
  ixLead:async()=>{const t=ixList().find(x=>x.id===IX.open);if(!t||typeof pipeInsert!=='function')return;
    const name=t.peer_name&&!/@/.test(t.peer_name)?t.peer_name:(t.peer_handle||t.peer_email||'New lead');
    const r=await pipeInsert({business:name,contact:t.platform==='instagram'?(t.peer_name&&t.peer_name!==t.peer_handle?t.peer_name:''):(t.peer_name||''),insta:t.peer_handle||'',email:t.peer_email||'',stage:'talking',owner:S.me,source:`Inbox (${IX_P[t.platform].n})`,next_action:'Reply to their message',next_due:G.today});
    if(!r)return;const row=typeof r==='object'&&r.id?r:PIPE.rows[PIPE.rows.length-1];if(row)ixLinkTo(t,row);},
  ixGo:b=>{CRM.view='inbox';CRM.open=null;CRM.anim=true;IX.other=false;IX.f='all';ixOpen(b.dataset.t);},
  ixGmail:()=>ixCall('glink',{ret:location.href.replace(/[?&]inbox=[^&#]*/,'')}).then(j=>{location.href=j.url;}).catch(e=>toast(`<b>Couldn't start the sign-in.</b> ${cEsc(e.message)}`,'joke')),
  ixGOff:()=>ixCall('gdisconnect').then(()=>{toast("<b>Gmail disconnected.</b> The messages so far stay.",'');ixStatus(true);}).catch(e=>toast(`<b>Couldn't disconnect.</b> ${cEsc(e.message)}`,'joke'))
});
if(typeof CSND_MAP!=='undefined')Object.assign(CSND_MAP,{ixOpen:'tap',ixSend:'open',ixLead:'open'});
// keep the reply as it's typed, send with Ctrl/Cmd+Enter, and grow the box
document.addEventListener('input',e=>{if(e.target&&e.target.id==='ix_text'&&IX.open){IX.draft[IX.open]=e.target.value;e.target.style.height='auto';e.target.style.height=Math.min(160,e.target.scrollHeight)+'px';}});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='ix_text'&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();const b=document.querySelector('#crm [data-c="ixSend"]');if(b)b.click();}
  if(e.target&&e.target.id==='ix_pick'&&e.key==='Enter'){e.preventDefault();const b=document.querySelector('#crm [data-c="ixLinkGo"]');if(b)b.click();}});
document.addEventListener('submit',e=>{if(e.target&&e.target.matches&&e.target.matches('[data-ix-form]'))e.preventDefault();},true);
document.addEventListener('focusout',e=>{if(e.target&&e.target.id==='ix_text'&&IX.pending){IX.pending=false;setTimeout(()=>{if(!document.activeElement||document.activeElement.id!=='ix_text')crmRender();},250);}});

// the pipeline loads the conversations once it's open, so cards can show theirs
{const _cr=crmRender;crmRender=function(){if(ixOnline()&&IX.threads==null)ixLoad();return _cr.apply(this,arguments);};}
// a card shows its conversations above its notes
{const _df=crmDrawerFill;crmDrawerFill=function(){const r=_df.apply(this,arguments);try{const d=document.querySelector('#crm .crmDrawer');const ts=ixList().filter(t=>t.prospect_id===CRM.open);
  if(d&&ts.length&&!d.querySelector('.cIxCardMsgs')){const notes=[...d.querySelectorAll('.cGroup')].find(g=>/Notes/.test((g.querySelector('h4')||{}).textContent||''));if(notes){const g=document.createElement('div');g.className='cGroup cIxCardMsgs';
    g.innerHTML=`<h4>Messages</h4>${ts.slice(0,4).map(t=>`<button class="cIxMini" data-c="ixGo" data-t="${cEsc(t.id)}"><span class="cIxAv sm p-${t.platform}">${cSvg(IX_P[t.platform].ic)}</span><span><b>${IX_P[t.platform].n}${t.unread?' · <em>new</em>':''}</b><small>${t.last_from_me?'You: ':''}${cEsc(t.snippet||'')}</small></span><time>${ixWhen(t.last_at)}</time></button>`).join('')}`;notes.parentNode.insertBefore(g,notes);}}}catch(e){}return r;};}

// back from Google's sign-in
(function(){const m=/[?&]inbox=([^&#]+)/.exec(location.search);if(!m)return;const v=decodeURIComponent(m[1]);
  try{history.replaceState(null,'',location.pathname+location.search.replace(/[?&]inbox=[^&#]*/,'').replace(/^&/,'?')+location.hash);}catch(e){}
  setTimeout(()=>{try{CRM.view='inbox';crmRender();}catch(e){}
    toast(v==='ok'?"<b>Gmail connected.</b> Enquiries from the last 30 days are coming in now.":v==='wrong'?"<b>Wrong Google account.</b> Sign in as Sam.":v==='expired'?'<b>The sign-in took too long.</b> Try again.':"<b>Gmail didn't connect.</b> Check the redirect URI in the Google app.",v==='ok'?'good':'joke',6000);},2500);})();
