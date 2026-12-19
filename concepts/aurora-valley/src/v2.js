(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};

/* ---------- content ---------- */
var LED=[['Sailcloth tent','45 by 65 ft, 20 ft peaks'],['Solid wood tables','20, plus one for two'],['Arch-back chairs','Up to 150 guests'],['Checkered dance floor','Laid on the grass'],['Hanging lights','500 ft'],['Custom white bar','With arched backdrop'],['Gold flatware and glassware','Every place set'],['Getting-ready loft','Mirrors, coffee bar and AC'],['Paper parasols and clear umbrellas','40 of each'],['Rehearsal','The day before']];
$('#led').innerHTML=LED.map(function(r){return '<li><b style="font-weight:400">'+r[0]+'</b><span>'+r[1]+'</span></li>'}).join('');

var SP=[
 ['The field','Tall grass and rolling hills','Up to 150 guests','Exchange vows among the tall grasses, with golden hills and the river valley behind you. Time it right and the field will be freshly cut.','ceremony-wide'],
 ['The flower field','A courtyard ringed with hydrangeas','Best in July','A 50 by 50 ft courtyard in the middle of a working flower farm, with a pergola and young grapevines. Guests love to wander the rows at cocktail hour.','pergola'],
 ['The courtyard','Cocktails on the lawn','Cocktail hour, or dinner under the stars','A manicured lawn that flows from the glass doors of the barn, with lounge furniture, lawn games and white umbrellas. Heaters keep it going late.','cocktails'],
 ['The tent','Sailcloth, tall peaks, open sides','45 by 65 ft, with 20 ft peaks','We never loved tent weddings, so we found the one that feels like a grand open-air room. It has held a living forest and a candlelit dinner for a few.','tent-tree'],
 ['The forest','A ceremony among the trees','Up to 80 guests','New, and just steps from the main venue. Tucked away for a ceremony, easy to move on from, and lovely for lounge seating or a second dance floor.','forest-kiss'],
 ['The bar','White arches, warm sconces','Moves between courtyard and tent','Built for us, with arched shelves for flowers, bottles and table signs, and hidden storage so it always looks finished.','bar-shelf'],
 ['The loft','Getting ready in natural light','Yours from first light','Mirrors, seating, a coffee bar and a change room, with natural light for hair and makeup. Then a staircase made for the photograph before you walk out.','stairs-party']];
var gv=$('#gv'),gl=$('#gl');
gv.innerHTML=SP.map(function(s,i){return '<img src="img/'+s[4]+'.webp" alt="'+esc(s[0])+'"'+(i?' loading="lazy"':'')+(i?'':' class="on"')+'>'}).join('');
gl.innerHTML=SP.map(function(s,i){var n=('0'+(i+1)).slice(-2);return '<li'+(i?'':' class="on"')+'><button type="button" data-g="'+i+'" aria-expanded="'+(i?'false':'true')+'"><span class="n">'+n+'</span><span class="nm">'+s[0]+'</span><span class="c">'+s[1]+'</span><span class="more"><span><b>'+s[2]+'</b>'+s[3]+'</span></span></button><img src="img/'+s[4]+'.webp" loading="lazy" alt="'+esc(s[0]+', '+s[1])+'"></li>'}).join('');
var gi=0;function gset(i){if(i===gi)return;gi=i;$$('img',gv).forEach(function(im,k){im.classList.toggle('on',k===i)});$$('li',gl).forEach(function(li,k){li.classList.toggle('on',k===i);li.firstChild.setAttribute('aria-expanded',k===i?'true':'false')})}
var wide=matchMedia('(min-width: 821px)');
gl.addEventListener('mouseover',function(e){var b=e.target.closest('[data-g]');if(b&&wide.matches)gset(+b.dataset.g)});
gl.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(b&&wide.matches)gset(+b.dataset.g)});
gl.addEventListener('focusin',function(e){var b=e.target.closest('[data-g]');if(b&&wide.matches)gset(+b.dataset.g)});


/* faq */
var FAQ=[['How many guests can we have?','We have chairs and tables for up to 150. The forest is best for ceremonies of up to 80.'],
['What happens if it rains?','The sailcloth tent is yours either way, and there are 40 clear umbrellas that look lovely in photographs.'],
['Does our family need to set anything up?','No. Our team sets up and puts away everything we provide. If you are bringing a lot of extra decor, we plan it ahead and there may be a labour charge.'],
['What is not included?','Catering, and clearing plates during dinner, stay with your caterer. We are not full planners, though we do offer day-of coordination.'],
['Can we take engagement photos on the farm?','Yes please. Our couples are welcome to use the grounds for their engagement shoot.'],
['Is there parking?','There is room for up to 50 vehicles.']];
$('#fq').innerHTML=FAQ.map(function(f){return '<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'}).join('');

/* ---------- bloom ---------- */
var MON=['May','June','July','August','September'];
var BL=[['Daffodils',0,.8,'#e6d58a'],['Tulips',.2,1.3,'#e2aca4'],['Alliums',.8,1.9,'#b3a2c9'],['Peonies',1.4,2.6,'#e8b9c4'],['Poppies',1.5,3.2,'#e08d72'],['Hydrangeas',2,4,'#b9c79f'],['Snapdragons',2.2,4.6,'#efc6a8'],['Cosmos',2.6,4.7,'#d993b5'],['Zinnias',2.7,4.6,'#d9826a'],['Dahlias',3,4.8,'#bf5a48']];
var inBloom=function(m){return BL.filter(function(b){return b[1]<m+.85&&b[2]>m+.15})};
var list=function(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]};
var bm=2;
$('#mons').innerHTML=MON.map(function(m,i){return '<button type="button" data-m="'+i+'" aria-pressed="false">'+m+'</button>'}).join('');
$('#blm').innerHTML=BL.map(function(b){return '<div><span>'+b[0]+'</span><i><b style="left:'+b[1]*20+'%;width:'+(b[2]-b[1])*20+'%;--k:'+b[3]+'"></b></i></div>'}).join('')+'<em class="mk2" id="mk2"></em>';
function bloom(){var on=inBloom(bm).map(function(b){return b[0]});
 $$('#mons button').forEach(function(b,i){b.setAttribute('aria-pressed',i===bm?'true':'false')});
 $$('#blm div').forEach(function(d,i){d.classList.toggle('off',on.indexOf(BL[i][0])<0)});
 var w=$('#blm div i');var off=w?w.offsetLeft:118;$('#mk2').style.left='calc('+off+'px + (100% - '+off+'px) * '+((bm+.5)/5)+')';
 $('#bhint').textContent='In '+MON[bm]+' you could have '+list(on.slice(0,4).map(function(s){return s.toLowerCase()}))+'.';}
$('#mons').addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(b){bm=+b.dataset.m;bloom()}});
bloom();addEventListener('resize',bloom);

/* ---------- the day ---------- */
var DAY=[[4,'First light','Makeup has started before four here. When we say you get the whole day, we mean it.','stairs-party','#eee4df'],
 [13,'The aisle','Every chair is set, and set straight, by our team. Your family only has to arrive.','aisle','#f3eee6'],
 [14.5,'The courtyard','Cocktails at the white bar, lawn games, and parasols for the sun.','cocktails','#ecede2'],
 [17.5,'Long tables','Solid wood, gold flatware, and a sailcloth tent with twenty foot peaks.','tent-couple','#eee3cf'],
 [20,'First dance','A checkered floor on the grass, with the evening sun still up.','first-dance','#dcc5b6'],
 [21.8,'Sundown','In June the sun sets close to ten here. Then 500 feet of string lights take over.','dusk-dance','#6a4f56'],
 [24,'Last call','No packing up. Leave it all where it is and come back in the morning.','night','#2b2628']];
var day=$('#day'),dim=$('#dim'),clk=$('#clk'),say=$('#dsay'),dst=$('#dst'),dbar=$('#dbar');
dim.innerHTML=DAY.map(function(d,i){return '<img src="img/'+d[3]+'.webp" alt="'+esc(d[1])+'"'+(i?' loading="lazy"':' class="on"')+'>'}).join('');
dst.innerHTML=DAY.map(function(d,i){return '<li><button type="button" data-d="'+i+'"'+(i?'':' aria-current="true"')+'>'+d[1]+'</button></li>'}).join('');
var hex=function(h){return [1,3,5].map(function(i){return parseInt(h.slice(i,i+2),16)})};
var mix=function(a,b,t){a=hex(a);b=hex(b);return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'};
var lum=function(h){var c=hex(h);return (.299*c[0]+.587*c[1]+.114*c[2])/255};
var ds=-1;
function fmt(h){var m=Math.round(h*60/5)*5;var hh=Math.floor(m/60)%24,mm=m%60;var ap=hh<12?'am':'pm';var h12=hh%12||12;return h12+':'+('0'+mm).slice(-2)+'<small>'+ap+'</small>'}
var L={};function dayp(){var span=L.dayH-L.vh;var t=span>0?Math.min(1,Math.max(0,(scrollY-L.day)/span)):0;return t*6}
function dayu(){var p=dayp();var i=Math.min(5,Math.floor(p)),f=p-i;
 var h=DAY[i][0]+(DAY[i+1][0]-DAY[i][0])*f;clk.innerHTML=fmt(h);
 var bg=mix(DAY[i][4],DAY[i+1][4],f);day.style.setProperty('--dbg',bg);
 var L=lum(DAY[i][4])*(1-f)+lum(DAY[i+1][4])*f;day.style.setProperty('--dfg',L<.5?'#f3eee6':'#2d2527');
 dbar.style.setProperty('--dp',(p/6).toFixed(4));
 var n=Math.round(p);if(n!==ds){ds=n;
  $$('img',dim).forEach(function(im,k){im.classList.toggle('on',k===n)});
  $$('button',dst).forEach(function(b,k){if(k===n)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  say.classList.add('sw');setTimeout(function(){say.innerHTML='<h3>'+DAY[n][1]+'</h3><p>'+DAY[n][2]+'</p>';say.classList.remove('sw')},calm?0:220);
  if(n+1<DAY.length){var nx=dim.children[n+1];if(nx)nx.loading='eager'}}}
dst.addEventListener('click',function(e){var b=e.target.closest('[data-d]');if(!b)return;var top=day.getBoundingClientRect().top+scrollY;var span=day.offsetHeight-innerHeight;scrollTo({top:top+span*(+b.dataset.d)/6+2,behavior:calm?'auto':'smooth'})});

/* ---------- hero, nav, parallax ---------- */
var hfoot=$('.hfoot'),mcta=$('#mcta'),darks=$$('.end,footer'),nav=$('#nav'),hero=$('#top'),wm=$('#wm'),stage=$('#stage'),fb=$('#fb'),fbi=$('#fb img');
/* one layout read per resize, none per scroll frame: keeps scrolling smooth on phones */
var still=calm||(window.matchMedia&&matchMedia('(pointer: coarse)').matches);
var dl=$('#doily'),iqs=$('#inquire');
function top0(el){var r=el.getBoundingClientRect();return r.top+scrollY}
function measure(){var sy=scrollY;stage.style.transform='';hfoot.style.transform='';
 L.vh=innerHeight;L.day=top0(day);L.dayH=day.offsetHeight;L.wm=wm.getBoundingClientRect().top+sy;L.iq=top0(iqs);
 L.darks=darks.map(function(el){var t=top0(el);return [t,t+el.offsetHeight]});
 L.dl=dl?[top0(dl),dl.offsetHeight]:null;L.fb=fb?[top0(fb),fb.offsetHeight]:null;tick=false;frame()}
var lastSolid=null,lastDark=null,lastCta=null;
function frame(){var y=scrollY,vh=L.vh||innerHeight,k=still?0:.45;
 if(y<vh*1.3){if(!still){stage.style.transform='translate3d(0,'+(y*k).toFixed(1)+'px,0)';hfoot.style.transform='translate3d(0,'+(y*.2).toFixed(1)+'px,0)'}hfoot.style.opacity=Math.max(0,1-y/(vh*.4)).toFixed(3)}
 if(y+vh>L.day&&y<L.day+L.dayH)dayu();
 var wt=L.wm-y+y*k,solid=y>vh*.82||(y>10&&wt<(innerWidth<900?84:96));
 var dk=false;(L.darks||[]).forEach(function(r){if(y+36>=r[0]&&y+36<r[1])dk=true});
 if(y+36>=L.day&&y+36<L.day+L.dayH&&day.style.getPropertyValue('--dfg')==='#f3eee6')dk=true;
 var cta=y>vh*.9&&L.iq-y>vh*.85;
 if(solid!==lastSolid){nav.classList.toggle('solid',solid);lastSolid=solid}
 if(dk!==lastDark){nav.classList.toggle('dark',dk);lastDark=dk}
 if(cta!==lastCta){mcta.classList.toggle('on',cta);lastCta=cta}
 if(!still&&L.dl){var pt=L.dl[0]-y;if(pt<vh&&pt+L.dl[1]>0)dl.style.setProperty('--rot',((pt-vh/2)*-.04).toFixed(2)+'deg')}
 if(!still&&L.fb){var ft=L.fb[0]-y;if(ft<vh&&ft+L.fb[1]>0){var t=(ft+L.fb[1]/2-vh/2)/vh;fbi.style.transform='translate3d(0,'+(t*-8).toFixed(2)+'%,0)'}}
 tick=false}
var tick=false;addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(measure,120)});
if(window.ResizeObserver)new ResizeObserver(function(){clearTimeout(rz);rz=setTimeout(measure,120)}).observe(document.body);
measure();dayu();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);addEventListener('load',measure);

/* menu */
var sheet=$('#sheet'),mn=$('#mn');
function menu(o,quiet){sheet.classList.toggle('on',o);nav.classList.toggle('open',o);mn.setAttribute('aria-expanded',o?'true':'false');mn.setAttribute('aria-label',o?'Close the menu':'Open the menu');document.body.style.overflow=o?'hidden':'';if(!quiet)mn.focus({preventScroll:true})}
mn.onclick=function(){menu(!sheet.classList.contains('on'))};
$$('a',sheet).forEach(function(a){a.addEventListener('click',function(){menu(false,true)})});
addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.classList.contains('on'))menu(false)});

/* reveal + count */
/* numbers spin like an odometer when they come into view */
var odos=$$('.facts [data-n]');
odos.forEach(function(el){var t=el.textContent;el.setAttribute('aria-label',t);el.innerHTML=t.split('').map(function(ch){if(!/\d/.test(ch))return '<span aria-hidden="true">'+ch+'</span>';var r='';for(var k=0;k<30;k++)r+='<i>'+(k%10)+'</i>';return '<span class="od" aria-hidden="true" data-d="'+ch+'"><span class="odr">'+r+'</span></span>'}).join('')});
function odoSize(){odos.forEach(function(el){$$('.od',el).forEach(function(o){var m=document.createElement('em');m.textContent=o.dataset.d;m.style.cssText='visibility:hidden;position:absolute;display:inline-block;font-style:normal;white-space:nowrap';el.appendChild(m);o.style.width=m.getBoundingClientRect().width+'px';el.removeChild(m)})})}
function spin(){odos.forEach(function(el,c){$$('.od',el).forEach(function(o,k){var r=o.firstChild;r.style.transitionDelay=(c*.14+k*.1)+'s';r.style.transform='translateY(-'+(20+(+o.dataset.d))+'em)'})})}
odoSize();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(odoSize);
if('IntersectionObserver' in window){var fo=new IntersectionObserver(function(es){if(es[0].isIntersecting){spin();fo.disconnect()}},{threshold:.35});fo.observe($('.facts ul'))}else spin();
function count(el){var n=+el.dataset.n;if(calm||!n){return}var t0=performance.now(),d=1400;(function st(t){var k=Math.min(1,(t-t0)/d);k=1-Math.pow(1-k,3);el.textContent=Math.round(n*k);if(k<1)requestAnimationFrame(st)})(t0)}
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
 $$('.rv').forEach(function(el){io.observe(el)});
 var go=new IntersectionObserver(function(es){if(!wide.matches)return;es.forEach(function(e){if(e.isIntersecting)gset($$('li',gl).indexOf(e.target))})},{rootMargin:'-45% 0px -45% 0px'});
 $$('li',gl).forEach(function(li){go.observe(li)});
}else $$('.rv').forEach(function(el){el.classList.add('in')});

/* inquiry quiz, as in the first concept */
var img=function(n){return '<img src="img/'+n+'.webp" alt="" loading="lazy">'};
var Q={s:0,a:'',b:'',year:'',month:'',guests:90,where:'',feel:[],fl:'',extra:[],email:'',phone:'',msg:'',done:false};
var WH=[['In the field','walk','Up to 150 guests'],['Among the flowers','pergola','Best in July'],['In the courtyard','long-table','Closest to the tent'],['In the forest','forest-kiss','Up to 80 guests']],
FE=[['Soft and romantic','drapery'],['Bright garden colour','colour'],['Golden and candlelit','tent-evening'],['Clean and modern','building']],
FL=[['Buckets to arrange ourselves','lilies'],['A bouquet and the tables','centrepiece'],['Flowers everywhere','tent-arch'],['Help us decide','cosmos']];
var N=7,qs=$('#qs'),qz=$('#qz'),inv=$('#inv');
var inc=function(a,v){return a.indexOf(v)>=0};
var pics=function(a,sel,k){return '<div class="pics">'+a.map(function(x){var t=x[0],i=x[1],s=x[2];var off=k==='where'&&i==='forest-kiss'&&Q.guests>80;return '<button type="button" class="pic" data-k="'+k+'" data-v="'+t+'" aria-pressed="'+inc(sel,t)+'"'+(off?' disabled':'')+'><span class="ph">'+img(i)+'</span>'+t+(s?'<small>'+s+'</small>':'')+'</button>'}).join('')+'</div>'};
var chips=function(a,sel,k){return '<div class="chips">'+a.map(function(t){return '<button type="button" class="chip" data-k="'+k+'" data-v="'+t+'" aria-pressed="'+inc(sel,t)+'">'+t+'</button>'}).join('')+'</div>'};
var bloomHint=function(m){return inc(MON,m)?'In '+m+' you could have '+list(inBloom(MON.indexOf(m)).slice(0,4).map(function(b){return b[0].toLowerCase()}))+'.':'&nbsp;'};
function gh(){return Q.guests<=80?'Small enough for the forest, if you would like a ceremony among the trees.':Q.guests>=150?'A full house. We have 150 chairs, and a big field.':'Plenty of room in the field, the courtyard or among the flowers.'}
var STEP=[
function(){return ['Who is getting married?','We will write your invitation as you go.','<div class="fl"><label>Your first name<input id="q-a" data-f="a" autocomplete="given-name" maxlength="24" value="'+esc(Q.a)+'"></label><label>Your partner\'s first name<input id="q-b" data-f="b" maxlength="24" autocomplete="off" value="'+esc(Q.b)+'"></label></div>']},
function(){return ['When do you picture it?','A rough idea is fine.',chips(['2027','2028','Still deciding'],[Q.year],'year')+chips(MON.concat(['Any month']),[Q.month],'month')+'<p id="hint">'+bloomHint(Q.month)+'</p>']},
function(){return ['How many people will be there?','Your best guess is enough for now.','<div class="gst"><span id="gn">'+Q.guests+'</span><small>guests</small></div><input class="rng" id="q-g" type="range" min="10" max="150" step="5" value="'+Q.guests+'" aria-label="Guests"><p id="hint">'+gh()+'</p>']},
function(){return ['Where would you say it?',Q.guests>80?'With more than 80 guests the forest gets a little snug, so we have set it aside.':'You can walk all four before you decide.',pics(WH,[Q.where],'where')+'<p style="margin-top:20px"><button type="button" class="txt" data-k="where" data-v="Wherever we suggest">We would love your advice</button></p>']},
function(){return ['How should it feel?','Choose up to two.',pics(FE,Q.feel,'feel')]},
function(){return ['And the flowers?','All grown and designed on the farm.',pics(FL,[Q.fl],'fl')]},
function(){return ['Where should we write back?','We reply in one to two business days.','<div class="fl"><label>Email<input id="q-e" data-f="email" type="email" autocomplete="email" value="'+esc(Q.email)+'"></label><label>Phone, if you like<input id="q-p" data-f="phone" type="tel" autocomplete="tel" value="'+esc(Q.phone)+'"></label><label class="full">The part you keep daydreaming about<textarea id="q-m" data-f="msg" rows="2">'+esc(Q.msg)+'</textarea></label></div><p style="margin:26px 0 12px">We could also help with</p>'+chips(['Day-of coordination','Decor rentals','Engagement photos here'],Q.extra,'extra')]}];
function lines(){var w=Q.year||Q.month?(inc(MON,Q.month)?Q.month+(/^\d/.test(Q.year)?' '+Q.year:''):/^\d/.test(Q.year)?'Sometime in '+Q.year:'One day soon'):'';
 return [w,Q.where&&(Q.where.indexOf('Wherever')===0?'somewhere on the farm':Q.where.toLowerCase()),Q.s>2||Q.done?'with '+Q.guests+' guests':'',Q.feel.length&&Q.feel.join(', ').toLowerCase(),Q.fl&&(Q.fl.indexOf('Help')===0?'with flowers to be decided':Q.fl.toLowerCase())]}
var prev=[];function card2(){var L=lines();inv.innerHTML='<div class="lace" aria-hidden="true"></div><p class="ivl">A wedding at Aurora Valley for</p><p class="nm'+(Q.a||Q.b?'':' ghost')+'">'+(Q.a||Q.b?esc([Q.a.trim(),Q.b.trim()].filter(Boolean).join(' &\u00a0')):'You two')+'</p>'+L.map(function(t,i){return t?'<p class="ivl'+(prev[i]!==t?' new':'')+'">'+esc(t)+'</p>':''}).join('')+'<img class="sl" src="img/seal.webp" alt="">';prev=L;inv.classList.toggle('done',Q.done)}
function toQuiz(){var t=$('#inquire').getBoundingClientRect().top;if(t<-10||t>innerHeight*.5)scrollTo({top:scrollY+t-(innerWidth<900?62:70),behavior:calm?'auto':'smooth'})}
function quiz(focus){qz.classList.toggle('fin',Q.done);if(Q.done){fin();return}var st=STEP[Q.s](),dots='';for(var i=0;i<N;i++)dots+='<i class="'+(i<=Q.s?'on':'')+'"></i>';
 qs.innerHTML='<div class="prog" role="img" aria-label="Step '+(Q.s+1)+' of '+N+'">'+dots+'</div><h2 tabindex="-1">'+st[0]+'</h2><p class="sub">'+st[1]+'</p>'+st[2]+'<p class="err" id="qe" role="alert"></p><div class="qn"><button type="button" class="btn" id="qnx"><span>'+(Q.s===N-1?'Seal and send':'Continue')+'</span></button>'+(Q.s?'<button type="button" class="txt" id="qbk">Back</button>':'')+'</div>';
 if(focus){$('h2',qs).focus({preventScroll:true});toQuiz()}card2()}
function ok(){var e={0:!Q.a.trim()&&'Add your first name so we know who to write to.',1:!Q.year&&!Q.month&&'Pick a year or a month. Still deciding is fine too.',3:!Q.where&&'Pick a place, or ask for our advice.',4:!Q.feel.length&&'Choose at least one.',5:!Q.fl&&'Pick one, or ask us to help you decide.',6:!/^\S+@\S+\.\S{2,}$/.test(Q.email.trim())&&'Check your email address. It should look like name@email.com.'}[Q.s];if(e){$('#qe').textContent=e;return false}return true}
function next(){if(!ok())return;if(Q.s<N-1){Q.s++;quiz(1)}else{Q.done=true;quiz();toQuiz()}}
function fin(){var hit=inc(MON,Q.month)?'In '+Q.month+' we would look at '+list(inBloom(MON.indexOf(Q.month)).slice(0,3).map(function(b){return b[0].toLowerCase()}))+'.':'Once you have a month, we can tell you what will be in bloom.';
 qs.innerHTML='<h2 tabindex="-1">It sounds beautiful, '+esc(Q.a.trim())+'</h2><p class="sub">Here is what happens next.</p><ul class="nxt"><li>We check your date and write back in one to two business days.</li><li>We set up a call to talk it all through.</li><li>You come and walk the farm.</li></ul><p>Weddings start at $11,000, with everything on your list set up by our team. '+hit+'</p><div class="qn"><a class="btn" href="#grounds"><span>See the grounds</span></a><button type="button" class="txt" id="qed">Change an answer</button></div><p class="note">Preview site. This inquiry has not been sent.</p>';card2();$('h2',qs).focus({preventScroll:true})}
qs.addEventListener('input',function(e){var t=e.target;if($('#qe'))$('#qe').textContent='';if(t.dataset.f){Q[t.dataset.f]=t.value;if(Q.s===0)card2()}if(t.id==='q-g'){Q.guests=+t.value;$('#gn').textContent=Q.guests;$('#hint').textContent=gh();if(Q.guests>80&&Q.where==='In the forest')Q.where='';card2()}});
qs.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches('input:not([type=range])')){e.preventDefault();next()}});
qs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.id==='qnx')return next();if(b.id==='qbk'){Q.s--;return quiz(1)}if(b.id==='qed'){Q.done=false;Q.s=0;return quiz(1)}
 var k=b.dataset.k,v=b.dataset.v;if(!k)return;if(Array.isArray(Q[k])){var i=Q[k].indexOf(v);i>=0?Q[k].splice(i,1):Q[k].push(v);if(k==='feel'&&Q.feel.length>2)Q.feel.shift()}else Q[k]=v;
 $$('[data-k="'+k+'"]',qs).forEach(function(x){x.setAttribute('aria-pressed',Array.isArray(Q[k])?inc(Q[k],x.dataset.v):Q[k]===x.dataset.v)});$('#qe').textContent='';
 if(k==='month')$('#hint').innerHTML=bloomHint(v);card2();
 if(k==='where'||k==='fl')setTimeout(function(){if(STEP[Q.s]&&!Q.done&&Q[k]===v&&(Q.s===3||Q.s===5))next()},620)});
quiz(0);
})();
