/* ============================== 26 Dec: social analytics ==============================
   Instagram, Facebook and TikTok on the Analytics page. The Supabase function "social" holds the sign-ins and
   pulls the numbers in every morning into hl_social_daily; this page only reads them. Setup lives in
   Settings → Social: save each developer app's details once, then connect. */
const SOC={rows:null,loading:false,st:null,stLoading:false,busy:false};
const SOC_P=[['instagram','Instagram','meta'],['facebook','Facebook','meta'],['tiktok','TikTok','tiktok']];
const SOC_APP={meta:'Instagram and Facebook',tiktok:'TikTok'};
// colour follows the platform: Facebook blue, TikTok amber, Instagram rose (the Analytics chart palette)
const socCol=pl=>AN_COL[anDark()?'dark':'light'][{facebook:0,tiktok:1,instagram:2}[pl]];
function socUrl(p){const u=(window.HL_SUPABASE&&HL_SUPABASE.url)||'';return u?u.replace(/\/$/,'')+'/functions/v1/social/'+p:null;}
async function socCall(p,body){const url=socUrl(p);if(!url||!S.sb)throw new Error('The game is offline');const {data}=await S.sb.auth.getSession();const tok=data&&data.session&&data.session.access_token;if(!tok)throw new Error('Not signed in');
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok,apikey:(window.HL_SUPABASE&&HL_SUPABASE.key)||'','x-hl-user':'1'},body:JSON.stringify(body||{})});
  const j=await r.json().catch(()=>({}));if(!r.ok||j.error)throw new Error(j.error||('Server said '+r.status));return j;}
function socLoad(force){if((SOC.rows&&!force)||SOC.loading)return;
  if(typeof PIPE==='undefined'||PIPE.src!=='supa'||!S.sb){SOC.rows=SOC.rows||[];return;}
  SOC.loading=true;S.sb.from('hl_social_daily').select('platform,day,m').gte('day',addDays(G.today,-800)).order('day',{ascending:true}).limit(5000)
    .then(({data})=>{SOC.rows=data||[];SOC.loading=false;crmRender();},()=>{SOC.rows=SOC.rows||[];SOC.loading=false;});}
function socStatus(force){if(SOC.stLoading||(SOC.st&&!force)||typeof PIPE==='undefined'||PIPE.src!=='supa')return;SOC.stLoading=true;
  socCall('status').then(j=>{SOC.st=j;}).catch(e=>{SOC.st={err:e.message};}).finally(()=>{SOC.stLoading=false;if(CRM.sheet&&CRM.sheet.tab==='social')CRM.sheet.key='set'+Date.now();crmRender();});}
const socOn=k=>!!(SOC.st&&SOC.st[k]&&SOC.st[k].connected);
const socRows=pl=>(SOC.rows||[]).filter(x=>x.platform===pl);

// what one platform did over a date range
function socStats(pl,r){const rows=socRows(pl);const inr=rows.filter(x=>x.day>=r[0]&&x.day<=r[1]);
  const sum=(...ks)=>{let t=0,any=false;inr.forEach(x=>ks.forEach(k=>{const v=x.m&&x.m[k];if(typeof v==='number'){t+=v;any=true;}}));return any?t:null;};
  // a running total read at the end of the range, minus the same total just before it
  const snap=k=>{const has=rows.filter(x=>x.m&&typeof x.m[k]==='number');const end=has.filter(x=>x.day<=r[1]).pop();if(!end)return {v:null,d:null};
    const before=has.filter(x=>x.day<r[0]).pop()||has.find(x=>x.day>=r[0]&&x.day<end.day);return {v:end.m[k],d:before?end.m[k]-before.m[k]:null};};
  const f=snap('followers');const o={followers:f.v,gained:f.d,days:inr.length};
  if(pl==='instagram'){o.reach=sum('reach');o.views=sum('views');o.eng=sum('total_interactions');if(o.eng==null)o.eng=sum('likes','comments','shares','saves');o.visits=sum('profile_views');o.taps=sum('profile_links_taps','website_clicks');}
  else if(pl==='facebook'){o.reach=sum('reach');o.views=sum('views');o.eng=sum('engagement');o.visits=sum('visits');o.taps=null;}
  else{const v=snap('v_views'),l=snap('v_likes'),c=snap('v_comments'),s=snap('v_shares');const pos=x=>x==null?null:Math.max(0,x);
    o.views=pos(v.d);o.eng=[l.d,c.d,s.d].some(x=>x!=null)?pos(l.d||0)+pos(c.d||0)+pos(s.d||0):null;o.reach=null;o.visits=null;o.taps=null;o.likesTotal=snap('likes_total').v;o.videos=snap('videos').v;}
  o.rate=o.views&&o.eng!=null?o.eng/o.views:null;return o;}
// views on one day (TikTok's come from the change in its running total)
function socDayViews(pl,d){const rows=socRows(pl);
  if(pl!=='tiktok'){const x=rows.find(y=>y.day===d);return x&&x.m&&typeof x.m.views==='number'?x.m.views:0;}
  const i=rows.findIndex(y=>y.day===d);if(i<1)return 0;const a=rows[i-1].m||{},b=rows[i].m||{};return typeof a.v_views==='number'&&typeof b.v_views==='number'?Math.max(0,b.v_views-a.v_views):0;}

const socN=v=>v==null?'–':typeof fmtN==='function'?fmtN(Math.round(v)):String(Math.round(v));
function socCard(pl,name,app,r,pr,i){const on=socOn(app);const st=(SOC.st&&SOC.st[app])||{};const acc=st.account||{};
  const handle=pl==='instagram'?(acc.ig_user?'@'+acc.ig_user:''):pl==='facebook'?(acc.page_name||''):(acc.name||'');
  const head=`<div class="cSocHead"><i class="cSocDot" style="--c:${socCol(pl)}"></i><b>${name}</b>${handle?`<small>${cEsc(handle)}</small>`:''}</div>`;
  if(!on||(pl==='instagram'&&on&&!acc.ig_id&&SOC.st)){const why=!on?(st.hasApp?'Ready to connect.':'Not set up yet.'):'No Instagram business account is linked to the Facebook Page.';
    return `<div class="cSocCard off" style="--i:${i}">${head}<p class="cSetP">${why}</p><button class="crmGhost" data-c="socSetup">${cSvg(on?'cog':'plus')}${on?'Check setup':'Connect'}</button></div>`;}
  const s=socStats(pl,r),p=pr?socStats(pl,pr):null;
  if(!s.days&&s.followers==null)return `<div class="cSocCard" style="--i:${i}">${head}<p class="cSetP">Connected. The first numbers arrive tomorrow morning.</p></div>`;
  const gain=s.gained==null?'':`<span class="cDelta ${s.gained>0?'up':s.gained<0?'down':''}">${s.gained>0?'+':''}${socN(s.gained)}</span> in this period`;
  const row=(lab,v,sub,d)=>`<div><small>${lab}</small><b>${v}</b>${sub||d?`<em>${d||''}${d&&sub?' · ':''}${sub||''}</em>`:''}</div>`;
  const dl=k=>p&&s[k]!=null&&p[k]!=null?anDelta(s[k],p[k]):'';
  const rows=[row('Views',socN(s.views),'',dl('views')),
    row('Reach',s.reach==null?'–':socN(s.reach),pl==='tiktok'?'TikTok doesn’t share this':'accounts, day by day','' ),
    row('Engagement',socN(s.eng),s.rate!=null?(s.rate*100).toFixed(1)+'% of views':'',dl('eng')),
    pl==='tiktok'?row('Likes, all time',socN(s.likesTotal),s.videos!=null?socN(s.videos)+' videos':'',''):row(pl==='facebook'?'Page visits':'Profile visits',socN(s.visits),pl==='instagram'&&s.taps!=null?socN(s.taps)+' link taps':'',dl('visits'))];
  return `<div class="cSocCard" style="--i:${i}">${head}<div class="cSocBig"><b>${socN(s.followers)}</b><span>followers</span></div><p class="cSocGain">${gain||'&nbsp;'}</p><div class="cKV cSocKV">${rows.join('')}</div></div>`;}

function socSection(p){socLoad();socStatus();const r=anRange(p),pr=anPrev(p);const C=AN_COL[anDark()?'dark':'light'];
  const any=SOC_P.some(([pl,,app])=>socOn(app));const loading=SOC.rows==null||(SOC.st==null&&PIPE.src==='supa');
  const st=SOC.st||{};const last=[st.meta&&st.meta.last_sync,st.tiktok&&st.tiktok.last_sync].filter(Boolean).sort().pop();
  const errs=['meta','tiktok'].filter(k=>st[k]&&st[k].connected&&st[k].last_error).map(k=>`<p class="cSocErr">${SOC_APP[k]}: ${cEsc(st[k].last_error)}</p>`).join('');
  let chart='';
  if(any&&(SOC.rows||[]).length){const bk=anDmBuckets(p);const sumB=(pl,b)=>{let t=0;for(let d=b.a,i=0;d<=b.b&&i<400;d=addDays(d,1),i++)t+=socDayViews(pl,d);return t;};
    const series=SOC_P.filter(([pl,,app])=>socOn(app)).map(([pl,name])=>({n:name,c:socCol(pl),v:bk.map(b=>sumB(pl,b))}));
    if(series.some(s=>s.v.some(Boolean)))chart=`<header class="cPanelH cSubP"><div><h3>Views</h3><p>All three together · ${p==='30'?'day by day':p==='90'?'week by week':'month by month'}</p></div></header>`+anBars('soc',bk.map(b=>({...b,tip:b.tip||`${p==='90'?'Week of ':''}${b.lab}`})),series,{legend:true});}
  return `<section ${cIn(10,'cPanel cAnWide cSocial')}><header class="cPanelH"><div><h3>Social</h3><p>${any?`Instagram, Facebook and TikTok · updated every morning${last?`, last ${cAgo(new Date(last).getTime())}`:''}`:'Connect Instagram, Facebook and TikTok to see followers, views and engagement here'}</p></div><button class="crmGhost sm" data-c="socSetup">${cSvg('cog')}<span>${any?'Manage':'Set up'}</span></button></header>
    ${errs}${loading?'<div class="crmLoading"><i></i><i></i><i></i></div>':`<div class="cSocGrid">${SOC_P.map(([pl,name,app],i)=>socCard(pl,name,app,r,pr,i)).join('')}</div>${chart}`}</section>`;}

{const _an=crmAnalytics;crmAnalytics=function(){const h=_an.apply(this,arguments);try{const k='<section class="cIn cPanel cAnWide" style="--i:10">';return h.includes(k)?h.replace(k,socSection(CRM.an.p)+k):h;}catch(e){console.warn('social',e);return h;}};}

// ---------- Settings → Social ----------
function socSetHtml(){const st=SOC.st||{};if(PIPE.src!=='supa')return '<div class="cSetGroup"><p class="cSetP">Social analytics needs the online game, signed in.</p></div>';
  if(!SOC.st)return '<div class="crmLoading"><i></i><i></i><i></i></div>';if(st.err)return `<div class="cSetGroup"><p class="cSetP"><em class="bad">${cEsc(st.err)}</em></p><button class="crmGhost" data-c="socRe">${cSvg('sync')}Try again</button></div>`;
  const redirect=st.redirect||'';
  const grp=(k)=>{const a=st[k]||{};const acc=a.account||{};const meta=k==='meta';
    if(a.connected){const who=meta?[acc.ig_user?'@'+acc.ig_user:'(no Instagram account linked)',acc.page_name].filter(Boolean).join(' and the Page '):(acc.name||'your TikTok');
      const miss=!meta&&acc.missing&&acc.missing.length?` <em class="bad">TikTok didn't allow: ${cEsc(acc.missing.join(', '))}. Connect again and tick everything.</em>`:'';
      return `<div class="cSetGroup"><h4>${SOC_APP[k]}</h4><p class="cSetP">Connected: ${cEsc(who)}${a.by?`, by ${cName(a.by)}`:''}. Numbers last pulled ${cAgo(a.last_sync?new Date(a.last_sync).getTime():0)}.${a.last_error?` <em class="bad">${cEsc(a.last_error)}</em>`:''}${miss}</p>
        <div class="cRowBtns"><button class="crmGhost" data-c="socSync" ${SOC.busy?'disabled':''}>${cSvg('sync')}${SOC.busy?'Pulling…':'Pull numbers now'}</button><button class="crmGhost" data-c="socGo" data-p="${k}">Connect again</button><button class="crmGhost danger" data-c="socOff" data-p="${k}"><span>Disconnect</span></button></div></div>`;}
    const steps=meta?`<ol class="cSocSteps"><li>At <b>developers.facebook.com</b>, create an app (type <b>Business</b>) and add the product <b>Facebook Login for Business</b>.</li><li>In its settings, add this as a <b>Valid OAuth Redirect URI</b>:<br><code class="cSocCode">${cEsc(redirect)}</code></li><li>Your Instagram must be a <b>business or creator account</b> linked to the Funnal Facebook Page.</li><li>From <b>App settings → Basic</b>, copy the <b>App ID</b> and <b>App secret</b> into the boxes below.</li></ol>`
      :`<ol class="cSocSteps"><li>At <b>developers.tiktok.com</b>, create an app and add <b>Login Kit</b> and the scopes <b>user.info.basic</b>, <b>user.info.stats</b> and <b>video.list</b>.</li><li>Add this as the <b>Redirect URI</b> for web:<br><code class="cSocCode">${cEsc(redirect)}</code></li><li>Submit the app for review. While it waits, add your TikTok account under <b>Sandbox → Target users</b> to try it.</li><li>Copy the <b>Client key</b> and <b>Client secret</b> into the boxes below.</li></ol>`;
    const form=`<div class="cSocForm"><label class="cF"><span>${meta?'App ID':'Client key'}</span><input id="soc_id_${k}" autocomplete="off" spellcheck="false" value="${cEsc(a.appId||'')}"></label><label class="cF"><span>${meta?'App secret':'Client secret'}</span><input id="soc_sec_${k}" type="password" autocomplete="new-password" spellcheck="false" placeholder="${a.hasApp?'Saved. Paste again to change it':''}"></label><button class="crmGhost" data-c="socSave" data-p="${k}">${cSvg('check')}Save</button></div>`;
    return `<div class="cSetGroup"><h4>${SOC_APP[k]}</h4>${a.hasApp?`<p class="cSetP">App saved. Sign in once and both of you get the numbers.${a.last_error?` <em class="bad">${cEsc(a.last_error)}</em>`:''}</p><button class="crmPrimary" data-c="socGo" data-p="${k}">Connect ${SOC_APP[k]}</button><details class="cSocMore"><summary>Change the app details</summary>${steps}${form}</details>`:`<p class="cSetP">One-off setup, about 10 minutes. The secret goes straight to the server and never comes back to the browser.</p>${steps}${form}`}</div>`;};
  return `<p class="cSetP cSocIntro">Followers, views, engagement and profile visits, pulled in every morning. Shared by both of you.</p>${grp('meta')}${grp('tiktok')}`;}
{const _cs=crmSettingsHtml;crmSettingsHtml=function(){let h=_cs.apply(this,arguments);const t=CRM.sheet&&CRM.sheet.tab;
  h=h.replace(/(<button class="[^"]*" data-c="setTab" data-t="google">Calendar<\/button>)/,`$1<button class="${t==='social'?'on':''}" data-c="setTab" data-t="social">Social</button>`);
  if(t==='social'){socStatus();const i=h.indexOf('<div class="cSetBody" data-scroll="settings">');if(i>=0)h=h.slice(0,i)+`<div class="cSetBody" data-scroll="settings">${socSetHtml()}</div></div>`;}
  return h;};}

Object.assign(CRM_ACT,{
  socSetup:()=>{CRM.sheet={type:'settings',key:'set'+Date.now(),tab:'social'};socStatus(true);crmRender();},
  socRe:()=>{SOC.st=null;socStatus(true);},
  socSave:b=>{const k=b.dataset.p;const id=(document.getElementById('soc_id_'+k)||{}).value||'';const sec=(document.getElementById('soc_sec_'+k)||{}).value||'';
    if(!sec.trim())return toast('<b>Paste the secret too.</b> It only goes to the server.','joke');
    socCall('app',{p:k,id,secret:sec}).then(()=>{toast(`<b>Saved.</b> Now connect ${SOC_APP[k]}.`,'good');socStatus(true);if(CRM.sheet)CRM.sheet.key='set'+Date.now();}).catch(e=>toast(`<b>Couldn't save.</b> ${cEsc(e.message)}`,'joke'));},
  socGo:b=>{const k=b.dataset.p;socCall('link',{p:k,ret:location.href.replace(/[?&]social=[^&#]*/,'')}).then(j=>{location.href=j.url;}).catch(e=>toast(`<b>Couldn't start the sign-in.</b> ${cEsc(e.message)}`,'joke'));},
  socSync:()=>{if(SOC.busy)return;SOC.busy=true;if(CRM.sheet)CRM.sheet.key='set'+Date.now();crmRender();
    socCall('sync').then(j=>{const bad=['meta','tiktok'].map(k=>j[k]&&j[k].error).filter(Boolean);bad.length?toast(`<b>Some numbers didn't come through.</b> ${cEsc(bad[0])}`,'joke',5000):toast('<b>Numbers pulled.</b>','good');})
      .catch(e=>toast(`<b>Couldn't pull the numbers.</b> ${cEsc(e.message)}`,'joke')).finally(()=>{SOC.busy=false;socLoad(true);socStatus(true);if(CRM.sheet)CRM.sheet.key='set'+Date.now();});},
  socOff:b=>{const k=b.dataset.p;socCall('disconnect',{p:k}).then(()=>{toast(`<b>${SOC_APP[k]} disconnected.</b> The numbers so far stay.`,'');socStatus(true);if(CRM.sheet)CRM.sheet.key='set'+Date.now();}).catch(e=>toast(`<b>Couldn't disconnect.</b> ${cEsc(e.message)}`,'joke'));}
});
if(typeof CSND_MAP!=='undefined')Object.assign(CSND_MAP,{socSetup:'tap'});

// back from Facebook or TikTok's sign-in
(function(){const m=/[?&]social=([^&#]+)/.exec(location.search);if(!m)return;const v=decodeURIComponent(m[1]);
  try{history.replaceState(null,'',location.pathname+location.search.replace(/[?&]social=[^&#]*/,'').replace(/^&/,'?')+location.hash);}catch(e){}
  const k=v.split('_')[0],res=v.slice(k.length+1);const n=SOC_APP[k]||'That account';
  setTimeout(()=>{try{if(typeof CRM!=='undefined'){CRM.view='analytics';if(typeof crmRender==='function')crmRender();}}catch(e){}
    if(res==='ok')toast(`<b>${n} connected.</b> Numbers are coming in now${k==='meta'?', with the last four weeks':''}.`,'good',5000);
    else toast(`<b>${n} didn't connect.</b> ${v==='expired'?'The sign-in took too long. Try again.':/denied|cancel/i.test(res)?'Access was not allowed.':'Check the steps in Settings → Social.'}`,'joke',5000);},2500);})();
