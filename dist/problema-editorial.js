/* Movimiento de las páginas editoriales (pruebas).
   Palabras que suben, cifras que suben, grillas que se encienden, personas que se llenan,
   barra de avance y logo que cambia de color al salir de la portada. */
(function(){
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* grillas de unidades: data-n, data-lit, data-c, data-part (fracción de la última), data-ar */
[].forEach.call(document.querySelectorAll('.ug'),function(g){
 var n=+g.dataset.n,lit=+g.dataset.lit,part=+g.dataset.part||0;
 g.style.setProperty('--c',g.dataset.c||10);if(g.dataset.ar)g.style.setProperty('--ar',g.dataset.ar);
 for(var k=0;k<n;k++){var i=document.createElement('i');i.style.setProperty('--k',k);if(k<lit)i.className='l';else if(part&&k===lit)i.className='p';g.appendChild(i)}
});
/* índices para escalonar */
[].forEach.call(document.querySelectorAll('.ppl,.tiles,.tl'),function(b){[].forEach.call(b.children,function(c,n){c.style.setProperty('--i',n)})});
[].forEach.call(document.querySelectorAll('.mapv .wa'),function(p,n){p.style.setProperty('--k',n)});
/* palabras que suben */
function words(node,c){[].slice.call(node.childNodes).forEach(function(n){
 if(n.nodeType===3){var f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(' '));return}
  var o=document.createElement('span');o.className='w';o.setAttribute('aria-hidden','true');o.style.setProperty('--i',c.i++);var s=document.createElement('span');s.textContent=p;o.appendChild(s);f.appendChild(o)});n.parentNode.replaceChild(f,n)}
 else if(n.nodeType===1)words(n,c)})}
if(!rm)[].forEach.call(document.querySelectorAll('.hero h1,.sx h2'),function(h){h.setAttribute('aria-label',h.textContent.trim());words(h,{i:0})});
/* cifras que suben: [data-cnt] con texto tipo 85%, 436 mil, 7,6, ≈50%, 5.395, 8.º */
var targets=[];
[].forEach.call(document.querySelectorAll('[data-cnt]'),function(e){
 var t=e.textContent.trim(),m=t.match(/^(≈?)(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)(.*)$/);if(!m)return;
 var th=/^\d{1,3}(\.\d{3})+$/.test(m[2]),dec=!th&&m[2].indexOf(',')>-1?(m[2].split(',')[1].length):0,to=parseFloat(th?m[2].replace(/\./g,''):m[2].replace(',','.'));
 targets.push({e:e,pre:m[1],to:to,th:th,dec:dec,suf:m[3],full:t});if(!rm)e.textContent=m[1]+'0'+m[3]});
function fmt(t,v){var s=v.toFixed(t.dec);if(t.dec)s=s.replace('.',',');else if(t.th)s=s.replace(/\B(?=(\d{3})+(?!\d))/g,'.');return t.pre+s+t.suf}
function run(t){if(rm)return;var t0=null;(function f(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1600,1),k=1-Math.pow(1-p,3);t.e.textContent=p<1?fmt(t,t.to*k):t.full;if(p<1)requestAnimationFrame(f)})(performance.now())}
/* entrada de pantallas */
var secs=[].slice.call(document.querySelectorAll('.hero,.sx'));
if(!('IntersectionObserver' in window)||rm){secs.forEach(function(s){s.classList.add('in')})}
else{var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');targets.forEach(function(t){if(e.target.contains(t.e))setTimeout(function(){run(t)},400)});o.unobserve(e.target)}})},{threshold:.25});secs.forEach(function(s){o.observe(s)})}
/* barra de avance y logo */
var pr=document.getElementById('prog'),tk=false;
function fr(){tk=false;var y=window.pageYOffset,m=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(pr)pr.style.setProperty('--p',Math.min(1,y/m));document.body.classList.toggle('past',y>innerHeight*.8)}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(fr)}},{passive:true});fr();
})();
