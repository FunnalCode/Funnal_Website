/* ============================== 19 Dec: Quotes and Content calendar, in More > Business ==============================
   Quotes lists every private quote page with its link and password, for the two of you only. The list lives in the shared
   store (quotes/pages), which only Sam's and James's logins can read, so no link or password is in this file or the bundle.
   Quotes made with the pipeline's quote maker are added underneath by themselves.
   quotes/pages: {items:{<id>:{name,who,url,pw,pid:<prospect id>,made:'YYYY-MM-DD',until:'YYYY-MM-DD',note,accepted,extra:[{n,url}]}}} */
APP_ICONS.quotes=['#B98A5E','M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.8V8h4.2zM8 11.5v1.8h8v-1.8zm0 4v1.8h5.5v-1.8z'];
APP_ICONS.content=['#C08B8B','M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zm-2 8v9h14v-9zm2 2h3v3H7zm5 0h3v3h-3z'];
MORE_NAMES.quotes='Quotes';MORE_NAMES.content='Content calendar';
const CONTENT_URL='https://www.funnal.co.uk/funnal-calendar';
{const b=MORE_GROUPS.find(g=>g[0]==='business');if(b)b[3].push('quotes','content');}
const QH={items:{},ready:false,sub:null};
function qhStart(){if(typeof cdbStart==='function')try{cdbStart();}catch(e){}
  if(QH.sub||!S.db)return;try{QH.sub=S.db.doc('quotes/pages').onSnapshot(s=>{QH.items=(s.exists&&s.data().items)||{};QH.ready=true;if(document.documentElement.classList.contains('crmOpen'))pipeRefresh();else if(S.screen==='quotes'||S.screen==='more')render();},e=>console.warn('quotes',e));}catch(e){console.warn('quotes',e);}}
const qhSafe=u=>/^https:\/\//.test(u||'')?u:'';
// one list, newest first (open = the same quote without counting our own look as a client visit): the private pages, then whatever the quote maker has published
function qhList(){const pages=Object.entries(QH.items).map(([id,q])=>({id,...q,url:qhSafe(q&&q.url)})).filter(q=>q.url);
  const made=((typeof CDB!=='undefined'&&CDB.quo)||[]).filter(q=>q.status!=='draft').map(q=>{const r=PIPE.rows.find(x=>x.id===q.prospect_id);const d=q.data||{};
    return {id:'q_'+q.id,maker:true,qid:q.id,pid:q.prospect_id,name:(r&&r.business)||d.business||'Unnamed',who:d.greet||'',url:QUOTE_URL(q.token),open:QUOTE_URL(q.token)+'&peek=1',pw:q.has_pw?(d.pw||''):'',lost:q.has_pw&&!d.pw,made:String(q.created_at||'').slice(0,10),until:q.valid_until||'',accepted:q.status==='accepted'};});
  const by=(a,b)=>(b.made||'')<(a.made||'')?-1:1;return {pages:pages.sort(by),made:made.sort(by)};}
function qhRow(q,i){const ended=!q.accepted&&q.until&&q.until<G.today;
  const chip=q.accepted?'<span class="qhChip ok">Accepted</span>':ended?`<span class="qhChip end">${q.maker?'Ended':'Past its date'}</span>`:'';
  const go=esc(q.open||q.url);
  const sub=[q.who?esc(q.who):'',q.made?'Dated '+esc(pShortD(q.made)):'',!q.accepted&&!ended&&q.until?'valid until '+esc(pShortD(q.until)):''].filter(Boolean).join(' · ');
  return `<article class="card qhCard" style="--i:${Math.min(i,10)}"><div class="qhTop"><div class="grow"><b>${esc(q.name||'')}</b><small>${sub}</small></div>${chip}</div>
   <a class="qhLink" href="${go}" target="_blank" rel="noopener">${esc(q.url.replace(/^https:\/\/(www\.)?/,''))}</a>
   <div class="qhPw"><span>Password</span>${q.pw?`<code>${esc(q.pw)}</code><button class="btn sm ghost" data-act="qhCopy" data-id="${esc(q.id)}" data-w="pw">Copy</button>`:`<em>${q.lost?'Set, but not saved here':'None needed'}</em>`}</div>
   <div class="qhActs"><a class="btn sm primary" href="${go}" target="_blank" rel="noopener">Open quote</a><button class="btn sm" data-act="qhCopy" data-id="${esc(q.id)}" data-w="all">${q.pw?'Copy link and password':'Copy link'}</button>${(q.extra||[]).filter(x=>qhSafe(x&&x.url)).map(x=>`<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.n||'More')}</a>`).join('')}</div></article>`;}
SCREENS.quotes=()=>{pipeStart();qhStart();const {pages,made}=qhList();const ready=QH.ready;
  const sec=(t,l,o)=>l.length?`<section class="mGroup"><h3>${t}<i class="qhN">${l.length}</i></h3><div class="qhGrid">${l.map((q,i)=>qhRow(q,i+o)).join('')}</div></section>`:'';
  return `<div class="pad morePage qhPage"><a href="#more" class="qhBack">‹ More</a><h2 class="mTitle">Quotes</h2><p class="muted qhIntro">Every quote page we've made, with its password. Only you two can see this.</p>
   ${sec('Private quote pages',pages,0)}${sec('Made in the pipeline',made,pages.length)}${pages.length||made.length?'':`<div class="card"><p class="muted" style="margin:0">${ready?'No quotes yet.':'Fetching the quotes…'}</p></div>`}</div>`;};
ACT.qhCopy=async d=>{const {pages,made}=qhList();const q=pages.concat(made).find(x=>x.id===d.id);if(!q)return;
  const txt=d.w==='pw'?q.pw:q.pw?`${q.url}\nPassword: ${q.pw}`:q.url;
  try{await navigator.clipboard.writeText(txt);toast(`<b>Copied.</b> ${d.w==='pw'?'Password':q.pw?'Link and password':'Link'} for ${esc(q.name||'')}.`,'good');}catch(e){toast('<b>Couldn\'t copy.</b> Press and hold to copy it instead.','joke');}};
// live lines on the two tiles, and the calendar tile opens its own page
{const _ml=moreLive;moreLive=function(){const r=_ml.apply(this,arguments);try{qhStart();const {pages,made}=qhList();const n=pages.length+made.length;r.out.quotes=n?`${n} quotes, with passwords`:'Links and passwords';}catch(e){r.out.quotes='Links and passwords';}r.out.content='Ours, plus every client\'s';return r;};}
{const _m=SCREENS.more;SCREENS.more=function(){return _m.apply(this,arguments).replace('href="#content"',`href="${CONTENT_URL}" target="_blank" rel="noopener"`);};}
{const _pr=pipeRefresh;pipeRefresh=function(){_pr.apply(this,arguments);if(S.screen==='quotes')render();};}
HELP.push(['Quotes and content calendar','More, then Quotes, lists every quote page with its link and password, ready to copy. Quotes made in the pipeline are added on their own. Content calendar opens Funnal\'s own posting calendar, which links to each client\'s calendar.']);
{const g=GUIDE_GROUPS.find(x=>x[0]==='Pipeline and settings');if(g)g[1].push('Quotes and content calendar');}

/* ---------- the same list inside the pipeline: its own page, and on each prospect's card ---------- */
const qhCount=()=>{qhStart();const {pages,made}=qhList();return pages.length+made.length;};
function crmQuoteCard(q,i){const r=q.pid&&PIPE.rows.find(x=>x.id===q.pid);const u=q.qid?qevSum(q.qid):null;const ended=!q.accepted&&q.until&&q.until<G.today;const go=cEsc(q.open||q.url);
  const sub=[q.who,q.made?pShortD(q.made):'',q.accepted?'Accepted':ended?(q.maker?'Ended':'Past its date'):q.until?'until '+pShortD(q.until):'',u&&u.visits?`opened ${u.visits}×`:''].filter(Boolean).join(' · ');
  return `<article ${cIn(Math.min(i,10)+1,'cPanel cQC')}><header>${r?cBiz(r):`<span class="cBizAv" style="--sc:#6B6B6B">${cEsc(cIni(q.name))}</span>`}<div class="grow"><b>${cEsc(q.name)}</b><small>${cEsc(sub)}</small></div>${r?`<span class="crmStage" style="--sc:${CRM_STAGE_COL[r.stage]}"><span class="crmDot"></span>${cEsc((PIPE_BY[r.stage]||{}).name||'')}</span>`:''}</header>
   <a class="cQCL" href="${go}" target="_blank" rel="noopener">${cEsc(q.url.replace(/^https:\/\/(www\.)?/,''))}</a>
   <div class="cQCP"><span>Password</span>${q.pw?`<code>${cEsc(q.pw)}</code><button class="cIconBtn sm" data-c="qhCopy" data-id="${cEsc(q.id)}" data-w="pw" aria-label="Copy the password for ${cEsc(q.name)}" title="Copy password">${cSvg('copy')}</button>`:`<em>${q.lost?'Set, but not saved here':'None needed'}</em>`}</div>
   <footer><a class="cPillBtn dark" href="${go}" target="_blank" rel="noopener">Open quote</a><button class="cPillBtn" data-c="qhCopy" data-id="${cEsc(q.id)}" data-w="all">${cSvg('copy')}${q.pw?'Link and password':'Link'}</button>${r?`<button class="cPillBtn" data-c="open" data-id="${r.id}">Prospect</button>`:''}${(q.extra||[]).filter(x=>qhSafe(x&&x.url)).map(x=>`<a class="cPillBtn" href="${cEsc(x.url)}" target="_blank" rel="noopener">${cEsc(x.n||'More')}</a>`).join('')}</footer></article>`;}
function crmQuotesPage(){qhStart();const {pages,made}=qhList();const s=CRM.q.trim().toLowerCase();const all=pages.concat(made).sort((a,b)=>(b.made||'')<(a.made||'')?-1:1);const l=all.filter(q=>!s||[q.name,q.who,q.url].join(' ').toLowerCase().includes(s));const acc=all.filter(q=>q.accepted).length;
  return `<div class="cPage"><div ${cIn(0,'cHello')}><div><h1>Quotes</h1><p>${all.length} quote${all.length===1?'':'s'}${acc?` · ${acc} accepted`:''} · newest first</p></div></div>
   ${l.length?`<div class="cQGrid">${l.map(crmQuoteCard).join('')}</div>`:`<div class="crmEmpty"><span class="cEmptyIc">${cSvg('doc')}</span><b>${s?'No quotes match that.':QH.ready?'No quotes yet.':'Fetching the quotes…'}</b></div>`}</div>`;}
CRM_ACT.qhCopy=b=>ACT.qhCopy(b.dataset);
// private quote pages also show under Quotes on the prospect's card
{const _qh=crmQuotesHtml;crmQuotesHtml=function(r){const h=_qh.apply(this,arguments);qhStart();const mine=qhList().pages.filter(q=>q.pid===r.id);if(!mine.length)return h;
  return h.replace('<div class="cQList">','<div class="cQList">'+mine.map(q=>`<div class="cQRow"><span class="cQIc">${cSvg('doc')}</span><span><b><a href="${cEsc(q.url)}" target="_blank" rel="noopener">Private quote page</a></b><small>${cEsc([q.made?pShortD(q.made):'',q.pw?'password '+q.pw:''].filter(Boolean).join(' · '))}</small></span><button class="cQCopy" data-c="qhCopy" data-id="${cEsc(q.id)}" data-w="all" title="Copy link and password" aria-label="Copy link and password">${cSvg('copy')}</button></div>`).join(''));};}
