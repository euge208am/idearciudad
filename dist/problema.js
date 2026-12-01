/* Plantilla de página de problema: gráficos y recorrido por pantallas.
   Cada gráfico se declara en el HTML con data-chart y data-items (JSON).
   Tipos: hb (barras horizontales), vb (columnas), pict (personas),
          stack (barra apilada), line (líneas), map (mapa de San Martín). */
(function(){
var NS='http://www.w3.org/2000/svg';
var fmt=function(v,d){return Number(v).toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d})};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function sv(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

/* prueba de tipografías: ?tipo=serif o ?tipo=condensada */
try{var tp=new URLSearchParams(location.search).get('tipo');
if(tp==='serif'||tp==='condensada'){document.documentElement.classList.add(tp==='serif'?'t-serif':'t-cond');
var l=document.createElement('link');l.rel='stylesheet';
l.href=tp==='serif'?'https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300;6..72,400&display=swap':'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500&display=swap';
document.head.appendChild(l)}}catch(e){}

var els=[].slice.call(document.querySelectorAll('[data-chart]'));
els.forEach(function(box){
 var type=box.dataset.chart,d=+(box.dataset.dec||0),unit=box.dataset.unit||'',max=+box.dataset.max||0;
 var items=box.dataset.items?JSON.parse(box.dataset.items):[];

 if(type==='hb'){
  items.forEach(function(i){if(i[1]>max)max=i[1]});
  var w=el('div','hb');w.setAttribute('role','list');
  items.forEach(function(i){
   var r=el('div','r'+(i[2]?' hi':''));r.setAttribute('role','listitem');
   var t=el('div','t'),f=el('i','f');f.style.setProperty('--w',(i[1]/max*100)+'%');t.appendChild(f);
   r.appendChild(el('span',null,i[0]));r.appendChild(t);r.appendChild(el('b',null,fmt(i[1],d)+unit));w.appendChild(r)});
  box.appendChild(w);
 }

 if(type==='vb'){
  var names=JSON.parse(box.dataset.series||'[]');
  items.forEach(function(g){g[1].forEach(function(v){if(v>max)max=v})});
  var w=el('div','vb'),lab=el('div','vb-l');w.setAttribute('role','list');
  items.forEach(function(g){
   var gr=el('div','g'),bs=el('div','bars');gr.setAttribute('role','listitem');
   g[1].forEach(function(v,k){
    var c=el('div','c s'+k),n=el('em',null,fmt(v,d)),i=el('i');
    i.style.setProperty('--h',(v/max*100*.8)+'%');
    c.appendChild(n);c.appendChild(i);bs.appendChild(c)});
   gr.appendChild(bs);w.appendChild(gr);lab.appendChild(el('span',null,g[0]))});
  box.appendChild(w);box.appendChild(lab);
  if(names.length>1){var lg=el('p','legend');names.forEach(function(n,k){lg.appendChild(el('span','s'+k,n))});box.appendChild(lg)}
 }

 if(type==='pict'){
  var tot=+box.dataset.total,on=+box.dataset.on,w=el('div','pict');
  w.setAttribute('role','img');w.setAttribute('aria-label',on+' de '+tot);
  for(var i=0;i<tot;i++){
   var s=sv('svg',{viewBox:'0 0 20 40','class':i<on?'on':'off'});
   if(i<on)s.style.transitionDelay=(i*45)+'ms';
   var u=sv('use',{},s);u.setAttribute('href','#per');w.appendChild(s)}
  box.appendChild(w);
 }

 if(type==='stack'){
  var total=0;items.forEach(function(i){total+=i[1]});
  var w=el('div','stk'),ul=el('ul','stk-l');w.setAttribute('role','list');
  items.forEach(function(i,k){
   var s=el('i','k'+Math.min(k,2));s.style.setProperty('--w',(i[1]/total*100)+'%');s.setAttribute('role','listitem');s.title=i[0]+': '+i[1];w.appendChild(s);
   ul.appendChild(el('li','k'+Math.min(k,2),i[0]+' · '+i[1]))});
  box.appendChild(w);box.appendChild(ul);
 }

 if(type==='line'){
  /* data-items: [{n:"nombre",v:[...],hi:1}], data-x: ["2019",...], data-ymax */
  var xs=JSON.parse(box.dataset.x),ymax=+box.dataset.ymax||10,W=640,H=330,pl=34,pr=150,pt=14,pb=30;
  var svg=sv('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':box.dataset.label||'Gráfico de líneas'});
  var X=function(i){return pl+(W-pl-pr)*i/(xs.length-1)},Y=function(v){return pt+(H-pt-pb)*(1-v/ymax)};
  for(var g=0;g<=ymax;g+=ymax/2){sv('line',{x1:pl,x2:W-pr,y1:Y(g),y2:Y(g),'class':'gl'},svg);var t=sv('text',{x:pl-6,y:Y(g)+4,'class':'ax','text-anchor':'end'},svg);t.textContent=g}
  xs.forEach(function(x,i){var t=sv('text',{x:X(i),y:H-8,'class':'ax','text-anchor':'middle'},svg);t.textContent=x});
  items.slice().sort(function(a,b){return (a.hi?1:0)-(b.hi?1:0)}).forEach(function(s){
   var dd=s.v.map(function(v,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join('');
   sv('path',{d:dd,pathLength:1,'class':'ln'+(s.hi?' hi':'')},svg);
   var last=s.v.length-1,lb=sv('text',{x:X(last)+8,y:Y(s.v[last])+4,'class':'lb'+(s.hi?' hi':'')},svg);
   lb.textContent=s.n+' '+fmt(s.v[last],2)});
  box.appendChild(svg);
 }

 if(type==='map' && window.MAP){
  var M=window.MAP,svg=sv('svg',{viewBox:'-20 -20 '+(M.w+40)+' '+(M.h+40),role:'img','aria-label':box.dataset.label||'Mapa de San Martín'});
  sv('path',{d:M.outline,'class':'o'},svg);
  M.a.forEach(function(p){sv('path',{d:p,'class':'a'},svg)});
  M.wa.forEach(function(p){sv('path',{d:p,'class':'w'},svg)});
  items.forEach(function(b,k){
   var r=9*Math.sqrt(b[1])+4,c=sv('circle',{cx:b[2],cy:b[3],r:r,'class':'bb'},svg);
   c.style.transitionDelay=(k*90)+'ms';
   var side=b[4]==='l'?-1:1,t=sv('text',{x:b[2]+side*(r+14),y:b[3]+7,'text-anchor':side<0?'end':'start'},svg);
   var nm=sv('tspan',{},t);nm.textContent=b[0]+' ';var n=sv('tspan',{'font-weight':'700'},t);n.textContent=b[1];
  });
  box.appendChild(svg);
 }
});

/* cifras que suben al aparecer */
var counts=[].slice.call(document.querySelectorAll('[data-count]'));
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function run(e){var to=+e.dataset.count,d=+(e.dataset.dec||0);if(rm){e.textContent=fmt(to,d);return}
 var t0=null;(function f(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1300,1),k=1-Math.pow(1-p,3);e.textContent=fmt(to*k,d);if(p<1)requestAnimationFrame(f);else e.textContent=fmt(to,d)})(performance.now?performance.now():0)}
counts.forEach(function(e){e.textContent=fmt(0,+(e.dataset.dec||0))});

/* pantallas: aparición, avance y cifras */
var screens=[].slice.call(document.querySelectorAll('.screen,.p-hero'));
var prog=document.querySelector('.prog'),links=prog?[].slice.call(prog.querySelectorAll('a')):[];
function mark(id,dark){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+id)});if(prog)prog.classList.toggle('onDark',!!dark)}
if(rm||!('IntersectionObserver' in window)){
 screens.forEach(function(s){s.classList.add('in')});els.forEach(function(b){b.classList.add('in')});counts.forEach(run)}
else{
 var seen=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');
   [].forEach.call(e.target.querySelectorAll('[data-chart]'),function(c){c.classList.add('in')});
   [].forEach.call(e.target.querySelectorAll('[data-count]'),run);seen.unobserve(e.target)}})},{threshold:.2});
 screens.forEach(function(s){seen.observe(s)});
 var cur=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)mark(e.target.id,e.target.classList.contains('dark'))})},{threshold:.5});
 screens.forEach(function(s){if(s.id)cur.observe(s)});
 /* gráficos fuera de pantallas */
 els.forEach(function(b){if(!b.closest('.screen,.p-hero'))seen.observe(b)});
}
})();
