/* ============================== SETUP FEE (4 Dec) ==============================
   A one-off setup fee on any prospect or client, next to the quote and the deal, with the day it was paid. */
function crmSetupHtml(r){const fee=r.setup_fee!=null&&r.setup_fee!==''?+r.setup_fee:null;
  return `<label class="cF"><span>Setup fee (£)</span><input data-f="setup_fee" type="number" inputmode="decimal" step="any" value="${fee??''}" placeholder="One-off"></label>
   <div class="cF cSetupPaid"><span>Setup fee paid</span><div class="cSetupRow"><input data-f="setup_paid" type="date" value="${r.setup_paid||''}" aria-label="Setup fee paid on">${r.setup_paid?`<span class="cSetupOk">${cSvg('check')}Paid</span>`:fee?`<button type="button" class="cPillBtn" data-c="setupPaid" data-id="${r.id}">Paid today</button>`:''}</div></div>`;}
CRM_ACT.setupPaid=async b=>{const r=PIPE.rows.find(x=>x.id===b.dataset.id);if(!r)return;await crmSet(r.id,{setup_paid:G.today});try{CSND.paid();}catch(e){}
  toast(`<b>${cEsc(r.business||'Setup fee')}</b> paid the ${r.setup_fee?pMoney(+r.setup_fee)+' ':''}setup fee.`,'good');};
// unpaid setup fees on clients show with the payments on Today
{const _pp=crmPayPanel;crmPayPanel=function(rows,i){let h=_pp.apply(this,arguments);const owe=(rows||PIPE.rows).filter(r=>r.stage==='client'&&+r.setup_fee>0&&!r.setup_paid);if(!owe.length)return h;
  const it=r=>`<div class="cPayIt">${cBiz(r)}<div><b>${cEsc(r.business)}</b><small>Setup fee · ${pMoney(+r.setup_fee)}</small></div><button class="cPillBtn dark" data-c="setupPaid" data-id="${r.id}">${cSvg('check')}Paid</button></div>`;
  if(!h)return `<section ${cIn(i,'cPanel cPays2')}><header class="cPanelH"><div><h3>Payments</h3><p>Setup fees still to come in.</p></div></header>${owe.map(it).join('')}</section>`;
  return h.replace(/<\/section>\s*$/,`<div class="cSetupOwe"><small>Setup fees</small>${owe.map(it).join('')}</div></section>`);};}
