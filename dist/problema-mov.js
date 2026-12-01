/* Movimiento extra de la página de seguridad (no se usa en otras páginas).
   Palabras que suben, recorrido pinchado de la idea 1, tira de noticias,
   barra de lectura, foto con movimiento, personas y latido del mapa.
   Para probar un punto del recorrido sin bajar: agregar ?p=0.5 a la dirección. */
(function(){
var NS='http://www.w3.org/2000/svg';
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var root=document.documentElement;
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function mk(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
function svgp(on){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 20 40');if(on)s.setAttribute('class','on');var u=document.createElementNS(NS,'use');u.setAttribute('href','#per');s.appendChild(u);return s}

/* palabras que suben en títulos */
function wordsIn(node,ctr){
 [].slice.call(node.childNodes).forEach(function(n){
  if(n.nodeType===3){
   var frag=document.createDocumentFragment();
   n.textContent.split(/(\s+)/).forEach(function(p){
    if(!p)return;
    if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(' '));return}
    var o=mk('span','w');o.setAttribute('aria-hidden','true');o.style.setProperty('--i',ctr.i++);
    var s=mk('span');s.textContent=p;o.appendChild(s);frag.appendChild(o)});
   n.parentNode.replaceChild(frag,n);
  }else if(n.nodeType===1){wordsIn(n,ctr)}
 });
}
if(!rm){[].forEach.call(document.querySelectorAll('.p-hero h1,.idea h2'),function(h){
 h.setAttribute('aria-label',h.textContent.trim().replace(/\s+/g,' '));wordsIn(h,{i:0})})}

/* personas: 50 víctimas con edad registrada */
[].forEach.call(document.querySelectorAll('[data-pict2]'),function(box){
 var tot=+box.dataset.total,on=+box.dataset.on,cols=+box.dataset.cols||10,w=mk('div','pict');
 w.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';w.setAttribute('role','img');w.setAttribute('aria-label',on+' de '+tot);
 for(var i=0;i<tot;i++){var s=svgp(i<on);if(i<on)s.style.transitionDelay=(i*35)+'ms';w.appendChild(s)}
 box.appendChild(w);
});

/* mapa: círculos que laten */
[].forEach.call(document.querySelectorAll('.mp .bb'),function(c,k){
 var h=document.createElementNS(NS,'circle');h.setAttribute('cx',c.getAttribute('cx'));h.setAttribute('cy',c.getAttribute('cy'));h.setAttribute('r',c.getAttribute('r'));
 h.setAttribute('class','pl');h.style.setProperty('--k',k);c.parentNode.insertBefore(h,c.nextSibling)});

/* idea 1: mes a mes */
var mes=document.getElementById('mes'),updMes=function(){};
if(mes){
 var H=JSON.parse(mes.dataset.homi),L=JSON.parse(mes.dataset.les),M=JSON.parse(mes.dataset.m);
 var names=['enero','febrero','marzo','abril','mayo','junio'],hp=[],gp=[],cs=[];
 M.forEach(function(m,k){
  var c=mk('div','mcol'),mh=mk('div','mh'),mg=mk('div','mg'),ml=mk('div','ml');ml.textContent=m;
  hp[k]=[];gp[k]=[];
  for(var i=0;i<H[k];i++){var s=svgp(false);mh.appendChild(s);hp[k].push(s)}
  for(var j=0;j<L[k];j++){var d=mk('i');mg.appendChild(d);gp[k].push(d)}
  c.appendChild(mh);c.appendChild(ml);c.appendChild(mg);mes.appendChild(c);cs.push(c)});
 var lh=document.querySelector('[data-live="h"]'),ll=document.querySelector('[data-live="l"]'),lm=document.querySelector('[data-live="mes"]');
 updMes=function(p){
  var t=p*6,sh=0,sl=0,cur=0;
  for(var k=0;k<6;k++){
   var f=clamp(t-k,0,1),nh=Math.round(f*H[k]),nl=Math.round(f*L[k]);
   hp[k].forEach(function(e,i){var on=i<nh;if(e.classList.contains('on')!==on)e.classList.toggle('on',on)});
   gp[k].forEach(function(e,i){var on=i<nl;if(e.classList.contains('on')!==on)e.classList.toggle('on',on)});
   sh+=nh;sl+=nl;if(f>0)cur=k}
  cs.forEach(function(c,k){c.classList.toggle('cur',k===cur)});
  if(lh)lh.textContent=sh;if(ll)ll.textContent=sl;if(lm)lm.textContent=names[cur]};
}

/* tira de noticias */
var strip=document.getElementById('strip'),updNews=function(){};
if(strip)updNews=function(p){var sh=Math.max(0,strip.scrollWidth-window.innerWidth);strip.style.transform='translate3d('+(-p*sh)+'px,0,0)'};

/* recorridos pinchados */
var tracks=[].slice.call(document.querySelectorAll('[data-track]'));
var fp=NaN;try{fp=parseFloat(new URLSearchParams(location.search).get('p'))}catch(e){}
function checkPin(){
 var off=rm||window.innerWidth<900||window.innerHeight<560;
 if(!off)[].forEach.call(document.querySelectorAll('.stick'),function(el){if(el.scrollHeight>el.clientHeight+6)off=true});
 var was=root.classList.contains('nopin');root.classList.toggle('nopin',off);
 if(off){updMes(1);if(strip)strip.style.transform=''}
 else if(was){frame()}
}
function prog(tr){if(!isNaN(fp))return clamp(fp,0,1);var r=tr.getBoundingClientRect(),tot=tr.offsetHeight-window.innerHeight;return tot>0?clamp(-r.top/tot,0,1):1}
var sb=document.querySelector('.sbar'),ph=document.querySelector('.p-photo .ph-w'),ticking=false;
function frame(){
 ticking=false;
 var y=window.pageYOffset,max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 if(sb)sb.style.setProperty('--sp',clamp(y/max,0,1));
 if(ph&&!rm)ph.style.transform='translate3d(0,'+Math.min(y*.07,46)+'px,0)';
 if(!root.classList.contains('nopin'))tracks.forEach(function(tr){
  var p=prog(tr);if(tr.id==='t1')updMes(p);if(tr.hasAttribute('data-news'))updNews(p)});
}
function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req);
updMes(0);
frame();
checkPin();
window.addEventListener('resize',checkPin);window.addEventListener('load',checkPin);
})();
