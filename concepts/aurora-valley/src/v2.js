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
function dayp(){var r=day.getBoundingClientRect(),vh=innerHeight;var span=r.height-vh;var t=Math.min(1,Math.max(0,-r.top/span));return t*6}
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
var hfoot=$('.hfoot'),mcta=$('#mcta'),darks=$$('.end,.inq,footer'),nav=$('#nav'),hero=$('#top'),wm=$('#wm'),stage=$('#stage'),fb=$('#fb'),fbi=$('#fb img');
function frame(){var y=scrollY,vh=innerHeight;
 var dr=day.getBoundingClientRect();if(dr.top<vh&&dr.bottom>0)dayu();
 nav.classList.toggle('solid',y>vh*.82);
 var dk=false;darks.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<=36&&r.bottom>36)dk=true});
 var dr0=day.getBoundingClientRect();if(dr0.top<=36&&dr0.bottom>36&&day.style.getPropertyValue('--dfg')==='#f3eee6')dk=true;
 nav.classList.toggle('dark',dk);
 var iq=$('#inquire').getBoundingClientRect();mcta.classList.toggle('on',y>vh*.9&&iq.top>vh*.85);
 if(y<vh*1.2){if(!calm)stage.style.transform='translateY('+(y*.25).toFixed(1)+'px)';var fo2=Math.max(0,1-y/(vh*.38));wm.style.opacity=fo2.toFixed(3);hfoot.style.opacity=Math.max(0,1-y/(vh*.3)).toFixed(3)}
 var dl=$('#doily');if(dl&&!calm){var pr=dl.getBoundingClientRect();if(pr.bottom>0&&pr.top<vh)dl.style.setProperty('--rot',((pr.top-vh/2)*-.04).toFixed(2)+'deg')}
 if(!calm&&fb){var r=fb.getBoundingClientRect();if(r.bottom>0&&r.top<vh){var t=(r.top+r.height/2-vh/2)/vh;fbi.style.transform='translateY('+(t*-8).toFixed(2)+'%)'}}
 tick=false}
var tick=false;addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);frame();dayu();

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

/* inquiry */
$('#chips').innerHTML=MON.map(function(m,i){return '<label><input type="radio" name="mon" value="'+i+'"'+(i===2?' checked':'')+'><span>'+m+'</span></label>'}).join('');
$('#iq').addEventListener('submit',function(e){e.preventDefault();var em=$('#em').value.trim(),nm=$('#nm').value.trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){$('#err').textContent='Please add an email so we can reply.';$('#em').focus();return}
 var m=+(($('input[name=mon]:checked')||{}).value||2);var fl=list(inBloom(m).slice(0,3).map(function(b){return b[0].toLowerCase()}));
 $('#iqw').innerHTML='<div class="thanks" tabindex="-1"><h3>Thank you'+(nm?', '+esc(nm.split(' ')[0]):'')+'</h3><p>We will look at '+MON[m]+' and reply in one to two business days. In '+MON[m]+' we would be growing '+fl+' for you.</p><p class="note">Preview site. Nothing has been sent or stored.</p></div>';
 $('.thanks').focus({preventScroll:true})});
$('#em').addEventListener('input',function(){$('#err').textContent=''});
})();
