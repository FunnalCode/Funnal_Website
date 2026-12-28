import {execFileSync} from 'child_process'; import {handle,letter,changed} from './pl.mjs'; import fs from 'fs';
const sql=q=>execFileSync('su',['postgres','-c','psql -qtA -d pt2 -v ON_ERROR_STOP=1'],{input:q,stdio:['pipe','pipe','pipe']}).toString().trim();
const lit=v=>v===null?'null':"'"+String(v).replace(/'/g,"''")+"'";
sql("delete from cp_codes;delete from cp_sessions;delete from cp_devices;");
const ids=Object.fromEntries(['amy@x.co','sam@x.co','stranger@x.co'].map(e=>[e,sql(`update auth.users set email='${e}' where email in ('${e}','${e.replace('.co','')}') returning id`)]));
sql("update cc_members set email=email||'.co' where email not like '%.co'");
const pws={'amy@x.co':'old-password'}, mails=[]; const E={SUPABASE_URL:'https://db',SUPABASE_SERVICE_ROLE_KEY:'svc'};
const J=(o,s=200)=>new Response(o===undefined?'':JSON.stringify(o),{status:s});
const call=async(u,o={})=>{const m=o.method||'GET',b=o.body?JSON.parse(o.body):null;const p=new URL(u);
 if(p.host==='api.resend.com'){mails.push(b);return J({id:1})}
 if(p.pathname==='/auth/v1/user'){const c=JSON.parse(atob(o.headers.Authorization.slice(7).split('.')[1]));return c.good?J({id:c.sub,email:c.email}):J({},401)}
 if(p.pathname==='/auth/v1/token')return pws[b.email]===b.password?J({}):J({},400);
 if(p.pathname.startsWith('/auth/v1/admin/users/')){const e=Object.keys(ids).find(k=>ids[k]===p.pathname.split('/').pop());pws[e]=b.password;return J({})}
 if(p.pathname.startsWith('/rest/v1/rpc/')){const r=sql(`set role service_role; select to_json(${p.pathname.split('/').pop()}(${Object.entries(b).map(([k,v])=>k+'=>'+lit(v)).join(',')}))`);return J(r?JSON.parse(r):null)}
 const t=p.pathname.split('/').pop(); if(t==='hl_private')return J([{k:'resend_key',v:'k'},{k:'mail_from',v:'Hundred Cannons <crew@funnal.co.uk>'}]);
 if(m==='POST'){sql(`set role service_role; insert into ${t}(${Object.keys(b)}) values (${Object.values(b).map(lit)}) on conflict do nothing`);return J(undefined,201)}
 const w=[...p.searchParams].filter(([k])=>k!=='select').map(([k,v])=>k+({eq:'=',gt:'>'})[v.split('.')[0]]+lit(v.slice(v.indexOf('.')+1))).join(' and ');return J(JSON.parse(sql(`set role service_role; select coalesce(json_agg(x),'[]') from (select ${p.searchParams.get('select')} from ${t} where ${w}) x`)))};
const jobs=[]; const S={a1:crypto.randomUUID(),a2:crypto.randomUUID()};
const jwt=(e,sid,good=true)=>'h.'+btoa(JSON.stringify({sub:ids[e],email:e,session_id:sid,good}))+'.s';
const go=async(body,tok,origin='https://www.funnal.co.uk')=>{const r=await handle(new Request('https://f',{method:'POST',headers:{origin,...(tok?{authorization:'Bearer '+tok}:{})},body:JSON.stringify(body)}),k=>E[k],call,p=>jobs.push(p));await Promise.all(jobs.splice(0));return{s:r.status,cors:r.headers.get('access-control-allow-origin'),...await r.json()}};
const ok=(n,v,x)=>console.log(v?'ok ':'BAD',n,v?'':JSON.stringify(x)); const last=()=>mails[mails.length-1].subject.slice(0,6); const old=()=>sql("update cp_codes set created_at=created_at-interval '31 seconds'"); const no=c=>c==='111111'?'222222':'111111'; let r,A=jwt('amy@x.co',S.a1),A2=jwt('amy@x.co',S.a2);
r=await go({do:'send'},A,'https://evil.com');ok('other sites refused',r.s===403&&!r.cors,r);
r=await go({do:'send'});ok('no login refused',r.s===401,r); r=await go({do:'send'},jwt('amy@x.co',S.a1,false));ok('fake login refused',r.s===401,r); r=await go({do:'send'},jwt('stranger@x.co',crypto.randomUUID()));ok('non-member refused',r.s===401,r);
r=await go({do:'send'},A);ok('code sent',r.ok&&mails.length===1&&/^\d{6}$/.test(last())&&mails[0].from==='Funnal <crew@funnal.co.uk>'&&mails[0].to[0]==='amy@x.co',r); const c1=last();
ok('code not stored plainly',!sql('select hash from cp_codes').includes(c1));
r=await go({do:'send'},A);ok('asks to wait',r.wait>0&&mails.length===1,r);
r=await go({do:'check',code:no(c1)},A);ok('wrong code',r.error==='wrong',r); r=await go({do:'check',code:c1},A2);ok('code from another session refused',r.error==='expired',r);
r=await go({do:'change',current:'old-password',password:'a-new-password'},A);ok('no password change before the code',r.s===401,r);
r=await go({do:'check',code:c1,remember:true},A);ok('right code',r.ok&&/^[0-9a-f]{64}$/.test(r.device),r); const dev=r.device; r=await go({do:'check',code:c1},A);ok('works once',r.error==='expired',r);
r=await go({do:'send',device:dev},A2);ok('trusted device skips',r.done&&mails.length===1,r); r=await go({do:'send',device:dev},jwt('sam@x.co',crypto.randomUUID()));ok('not for someone else',!r.done,r);
old(); const A3=jwt('amy@x.co',crypto.randomUUID()); await go({do:'send'},A3); const c3=last(); for(let i=0;i<5;i++)r=await go({do:'check',code:no(c3)},A3); ok('locks after five',r.error==='locked',r); r=await go({do:'check',code:c3},A3);ok('stays locked',r.error==='locked',r);
for(let i=0;i<6;i++){old();r=await go({do:'send'},A3)} ok('five codes in 15 minutes at most',r.wait===900,r);
sql("update cp_codes set created_at=now()-interval '20 minutes'"); await go({do:'send'},A3); sql("update cp_codes set expires_at=now()-interval '1 second'"); r=await go({do:'check',code:last()},A3);ok('runs out',r.error==='expired',r);
let n=mails.length; r=await go({do:'forgot',email:'nobody@x.co'});ok('stranger: same answer, no email',r.ok&&mails.length===n,r); r=await go({do:'forgot',email:'stranger@x.co'});ok('non-member: no email',r.ok&&mails.length===n,r); r=await go({do:'forgot',email:'Amy@x.co '});ok('forgot sends',r.ok&&mails.length===n+1,r); const f=last();
r=await go({do:'forgot-check',email:'amy@x.co',code:no(f)});ok('wrong reset code',r.error==='wrong',r); r=await go({do:'forgot-check',email:'nobody@x.co',code:f});ok('stranger looks the same',r.error==='wrong',r); r=await go({do:'check',code:f},A3);ok('reset code is no login code',!!r.error,r);
r=await go({do:'forgot-check',email:'amy@x.co',code:f});ok('reset code',r.ok&&r.ticket,r); const tk=r.ticket;
r=await go({do:'forgot-set',email:'amy@x.co',ticket:tk,password:'short'});ok('short password',r.error==='short',r); r=await go({do:'forgot-set',email:'sam@x.co',ticket:tk,password:'long-enough-pw'});ok('ticket only for them',r.error==='expired',r);
sql(`insert into auth.sessions values ('${S.a1}','${ids['amy@x.co']}'),('${S.a2}','${ids['amy@x.co']}')`);
r=await go({do:'forgot-set',email:'amy@x.co',ticket:tk,password:'long-enough-pw'});ok('password set, all logged out',r.ok&&pws['amy@x.co']==='long-enough-pw'&&sql('select count(*) from auth.sessions')==='0'&&sql(`select count(*) from cp_sessions where user_id='${ids['amy@x.co']}'`)==='0'&&/changed/.test(mails[mails.length-1].subject),r); const d2=r.device;
r=await go({do:'forgot-set',email:'amy@x.co',ticket:tk,password:'long-enough-pw2'});ok('ticket works once',r.error==='expired',r); r=await go({do:'send',device:dev},A3);ok('old trusted device forgotten',!r.done,r);
const s4=crypto.randomUUID(),A4=jwt('amy@x.co',s4); r=await go({do:'send',device:d2},A4);ok('straight in after reset',r.done,r); sql(`insert into auth.sessions values ('${s4}','${ids['amy@x.co']}'),('${S.a2}','${ids['amy@x.co']}')`);
r=await go({do:'change',current:'nope',password:'another-password'},A4);ok('needs current password',r.error==='current',r); r=await go({do:'change',current:'long-enough-pw',password:'another-password'},A4);ok('change keeps this device only',r.ok&&sql('select id from auth.sessions')===s4&&sql(`select count(*) from cp_sessions where session_id='${s4}'`)==='1',r);
fs.writeFileSync('web/mail.html',letter('482913',false).html); fs.writeFileSync('web/mail2.html',letter('482913',true).html+changed().html);
