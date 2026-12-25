// MindCurator Studio — own code. Motion values measured from reference code study.
(function(){
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var desktop=matchMedia('(min-width:1024px)').matches;
/* letter-roll: wrap button labels */
document.querySelectorAll('.btn .lbl,nav.main>a,.hcta .lbl').forEach(function(el){
  var txt=el.textContent; el.textContent=''; el.classList.add('roll');
  var step=Math.min(24,360/Math.max(1,txt.length-1));
  txt.split('').forEach(function(c,i){
    var ch=document.createElement('span');ch.className='ch';ch.style.setProperty('--d',(i*step)+'ms');
    var a=document.createElement('span'),b=document.createElement('span');
    a.textContent=c===' '?'\u00a0':c;b.textContent=c===' '?'\u00a0':c;
    ch.appendChild(a);ch.appendChild(b);el.appendChild(ch);
  });
});
/* header morph + hide on scroll down, mobile % */
var header=document.querySelector('header'),pct=document.querySelector('.mbar .pct'),lastY=scrollY;
function onScroll(){
  var y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  if(header){
    header.classList.toggle('scrolled',y>24);
    var first=document.querySelector('section');
    var past=first&&first.getBoundingClientRect().bottom<90;
    if(past&&y>=80){var d=y-lastY;if(d>8)header.classList.add('hide');else if(d<-6)header.classList.remove('hide');}
    else header.classList.remove('hide');
  }
  if(pct)pct.textContent=(max>0?Math.round(y/max*100):0)+'%';
  lastY=y;
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
if(header){var nav=header.querySelector('nav.main');
  if(nav)header.style.setProperty('--pill-w',(nav.offsetWidth+300)+'px');}
/* mobile menu */
var mb=document.querySelector('.mbar .menubtn'),mm=document.querySelector('.mmenu');
if(mb&&mm)mb.addEventListener('click',function(){mm.classList.toggle('open')});
var pctBtn=document.querySelector('.mbar .pct');
if(pctBtn)pctBtn.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})});
/* pricing toggle */
document.querySelectorAll('.toggle').forEach(function(t){
  t.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    t.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
    document.querySelectorAll('[data-inr]').forEach(function(el){el.textContent=b.dataset.cur==='inr'?el.dataset.inr:el.dataset.usd});
  });
});
/* form -> WhatsApp */
document.querySelectorAll('form.card').forEach(function(f){
  f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);
    var msg='Hi MindCurator Studio! I am '+(d.get('name')||'')+'. Service: '+(d.get('service')||'')+'. Budget: '+(d.get('budget')||'')+'. '+(d.get('details')||'');
    open('https://wa.me/919398359538?text='+encodeURIComponent(msg),'_blank');});
});
/* blog filter + search */
var chips=document.querySelectorAll('.chip[data-cat]');
if(chips.length){
  var cards=document.querySelectorAll('[data-cat-card]');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.classList.toggle('on',x===c)});
    cards.forEach(function(k){k.style.display=(c.dataset.cat==='All'||k.dataset.catCard===c.dataset.cat)?'':'none'});
  })});
  var si=document.querySelector('.searchbar input');
  if(si)si.addEventListener('input',function(){var q=si.value.toLowerCase();
    cards.forEach(function(k){k.style.display=k.textContent.toLowerCase().includes(q)?'':'none'});});
}
/* custom cursor: pen nib + ink trail (desktop fine pointer) */
if(desktop&&!reduced&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  var pen=document.createElement('div');pen.className='pen';
  pen.innerHTML='<svg width="20" height="32" viewBox="0 0 20 32"><path d="M10 0 L19 24 L10 19 L1 24 Z" fill="#fff"/><circle cx="10" cy="15" r="2.4" fill="#000"/></svg>';
  pen.style.cssText='position:fixed;left:0;top:0;z-index:9999;pointer-events:none;mix-blend-mode:difference;margin:-1px 0 0 -10px;opacity:0;transition:opacity .2s';
  var cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;z-index:9998;pointer-events:none';
  document.body.appendChild(cv);document.body.appendChild(pen);
  var ctx=cv.getContext('2d'),pts=[],mx=-99,my=-99,ang=Math.PI/3,vel=0,scale=1,svel=0,down=false,travel=0,anchors=[];
  function size(){cv.width=innerWidth*Math.min(2,devicePixelRatio||1);cv.height=innerHeight*Math.min(2,devicePixelRatio||1);ctx.setTransform(Math.min(2,devicePixelRatio||1),0,0,Math.min(2,devicePixelRatio||1),0,0)}
  size();addEventListener('resize',size);
  var style=document.createElement('style');
  style.textContent='@media(hover:hover) and (pointer:fine) and (min-width:1024px){body{cursor:none}a,button,summary,.chip{cursor:pointer}input,textarea,select{cursor:text}}';
  document.head.appendChild(style);
  addEventListener('pointermove',function(e){
    var dx=e.clientX-mx,dy=e.clientY-my,dist=Math.hypot(dx,dy);
    mx=e.clientX;my=e.clientY;pen.style.opacity=1;
    var over=e.target.closest&&e.target.closest('a,button,input,textarea,select,summary,[data-cursor]');
    pen.style.opacity=over?0:1;
    if(!over&&dist>3){pts.push({x:mx,y:my,t:performance.now()});if(pts.length>420)pts.shift();
      travel+=dist;if(travel>130){travel=0;anchors.push({x:mx,y:my,t:performance.now()});if(anchors.length>14)anchors.shift();}}
    if(dist>2){var target=Math.atan2(dy,dx)+Math.PI/2;var diff=((target-ang+Math.PI*3)%(Math.PI*2))-Math.PI;
      vel+=diff*2.2;}
  },{passive:true});
  addEventListener('pointerdown',function(){down=true;vel-=3.5});
  addEventListener('pointerup',function(){down=false});
  (function loop(){
    var base=Math.PI/3;
    vel+=((base-ang)*230/60-vel*15/60)*.016*10;ang+=vel*.016;
    ang=Math.max(base-.7,Math.min(base+.7,ang));
    var st=down?.8:1;svel+=((st-scale)*900/60-svel*20/60)*.016*10;scale+=svel*.016;
    pen.style.transform='translate3d('+mx+'px,'+my+'px,0) rotate('+(ang*180/Math.PI-60)+'deg) scale('+scale+')';
    pen.style.transformOrigin='50% 1%';
    var now=performance.now();ctx.clearRect(0,0,innerWidth,innerHeight);
    pts=pts.filter(function(p){return now-p.t<500});
    for(var i=1;i<pts.length;i++){var p=pts[i],age=(now-p.t)/500,fade=Math.pow(1-age,3);
      ctx.strokeStyle='rgba(96,156,255,'+(.95*fade)+')';ctx.lineWidth=.6+1.4*fade;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(pts[i-1].x,pts[i-1].y);ctx.lineTo(p.x,p.y);ctx.stroke();}
    anchors=anchors.filter(function(a){return now-a.t<1400});
    anchors.forEach(function(a){var k=Math.min(1,(now-a.t)/320),r=3.5*(1-Math.pow(1-k,3));
      ctx.beginPath();ctx.arc(a.x,a.y,r,0,7);ctx.fillStyle='#fff';ctx.fill();
      ctx.strokeStyle='#1163ff';ctx.lineWidth=1.5;ctx.stroke();});
    requestAnimationFrame(loop);
  })();
}
if(reduced||!window.gsap){document.body.classList.add('no-anim');
  document.querySelectorAll('.vcard').forEach(function(c){c.style.opacity=1});return;}
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis&&matchMedia('(pointer:fine)').matches){
  var lenis=new Lenis({duration:1.05,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000)});
  gsap.ticker.lagSmoothing(0);
}
/* reveals: y32, .95s power4.out, start top 85%, stagger by section */
document.querySelectorAll('section,footer').forEach(function(sec){
  var els=sec.querySelectorAll('.reveal');if(!els.length)return;
  gsap.fromTo(els,{y:32,opacity:0},{y:0,opacity:1,duration:.95,ease:'power4.out',stagger:.09,
    scrollTrigger:{trigger:sec,start:'top 82%'}});
});
/* hero media expansion (desktop): 260vh, scrub .55 */
var hero=document.querySelector('.hero'),hm=document.querySelector('.hero-media');
if(hero&&hm&&desktop){
  hero.style.height='260vh';
  var tl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom bottom',scrub:.55}});
  tl.to('.hero-inner',{opacity:0,y:-80,duration:.35,ease:'none'},0)
    .to('.orb',{opacity:0,duration:.3,ease:'none'},0)
    .to(hm,{width:'100vw',height:'100vh',bottom:0,borderRadius:0,duration:1,ease:'none'},.05);
}
/* values flying cards (desktop): 520vh sticky */
var values=document.querySelector('.values');
if(values&&desktop){
  values.style.height='520vh';
  var cards=gsap.utils.toArray('.vcard'),rots=[-6,6,-5,5,-7,4];
  var vtl=gsap.timeline({scrollTrigger:{trigger:values,start:'top top',end:'bottom bottom',scrub:.85}});
  cards.forEach(function(c,i){
    var left=i%2===0,peak=.14+i*.12;
    c.style[left?'left':'right']='100px';c.style.top='50%';
    vtl.fromTo(c,{yPercent:-50,y:innerHeight*.85,rotate:rots[i],opacity:0},
      {yPercent:-50,y:-innerHeight*.85,rotate:rots[i],opacity:1,ease:'none',duration:.44,
       onUpdate:function(){var o=this.progress();c.style.opacity=Math.sin(Math.PI*o);}},peak-.22);
  });
  vtl.to({},{duration:.01},1);
}
/* count-ups: 1.9s power2.out, top 68% */
document.querySelectorAll('[data-count]').forEach(function(el){
  var end=parseFloat(el.dataset.count),suf=el.dataset.suffix||'';
  ScrollTrigger.create({trigger:el,start:'top 68%',once:true,onEnter:function(){
    var o={v:0};gsap.to(o,{v:end,duration:1.9,ease:'power2.out',
      onUpdate:function(){el.textContent=Math.round(o.v)+suf}});}});
});
/* reviews: pinned horizontal (desktop), snap rail (mobile) */
var rail=document.querySelector('.rail');
if(rail){
  var segs=document.querySelectorAll('.segs i'),cards=rail.querySelectorAll('.rcard');
  function setSeg(i){segs.forEach(function(s,j){s.classList.toggle('on',j===i)})}
  if(desktop){
    var dist=function(){return Math.max(0,rail.scrollWidth-innerWidth+24)};
    var tween=gsap.to(rail,{x:function(){return -dist()},ease:'none',
      scrollTrigger:{trigger:'.reviews',start:'top top',end:function(){return '+='+Math.max(innerWidth*.85,rail.scrollWidth-innerWidth+120)},
        pin:true,anticipatePin:1,scrub:true,invalidateOnRefresh:true,
        onUpdate:function(self){setSeg(Math.round(self.progress*(cards.length-1)))}}});
    var go=function(d){var st=tween.scrollTrigger,cur=Math.round(st.progress*(cards.length-1));
      var nxt=Math.max(0,Math.min(cards.length-1,cur+d));
      scrollTo({top:st.start+(st.end-st.start)*(cards.length>1?nxt/(cards.length-1):0),behavior:'smooth'});};
    var pv=document.querySelector('[data-rail="-1"]'),nx=document.querySelector('[data-rail="1"]');
    if(pv)pv.onclick=function(){go(-1)};if(nx)nx.onclick=function(){go(1)};
  }else{
    rail.addEventListener('scroll',function(){
      setSeg(Math.min(cards.length-1,Math.round(rail.scrollLeft/302)));},{passive:true});
    var go2=function(d){rail.scrollBy({left:d*302,behavior:'smooth'})};
    var pv2=document.querySelector('[data-rail="-1"]'),nx2=document.querySelector('[data-rail="1"]');
    if(pv2)pv2.onclick=function(){go2(-1)};if(nx2)nx2.onclick=function(){go2(1)};
  }
}
/* marquees: 42px/s, pause on hover */
document.querySelectorAll('.marquee .track').forEach(function(tr){
  var dir=tr.dataset.dir==='rtl'?1:-1;
  var half=tr.scrollWidth/2;if(!half)return;
  var tw=gsap.fromTo(tr,{x:dir>0?-half:0},{x:dir>0?0:-half,duration:Math.max(28,half/42),ease:'none',repeat:-1});
  tr.parentElement.addEventListener('pointerenter',function(){tw.pause()});
  tr.parentElement.addEventListener('pointerleave',function(){tw.play()});
});
})();
