// MindCurator Studio — own code. Motion: Lenis + GSAP ScrollTrigger (same library types as reference).
(function(){
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // header morph + mobile progress
  var header=document.querySelector('header'), pct=document.querySelector('.mbar .pct');
  function onScroll(){
    var y=scrollY, max=document.documentElement.scrollHeight-innerHeight;
    if(header) header.classList.toggle('scrolled', y>60);
    if(pct) pct.textContent=(max>0?Math.round(y/max*100):0)+'%';
  }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();
  // mobile menu
  var mb=document.querySelector('.mbar button'), mm=document.querySelector('.mmenu');
  if(mb&&mm) mb.addEventListener('click',function(){mm.classList.toggle('open')});
  // pricing toggle India / Global
  document.querySelectorAll('.toggle').forEach(function(t){
    t.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b)return;
      t.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
      var cur=b.dataset.cur;
      document.querySelectorAll('[data-inr]').forEach(function(el){el.textContent=cur==='inr'?el.dataset.inr:el.dataset.usd});
    });
  });
  // reviews rail
  var rail=document.querySelector('.rail');
  if(rail){
    var cards=rail.children.length, segs=document.querySelectorAll('.segs i');
    function go(d){rail.scrollBy({left:d*344,behavior:'smooth'})}
    var prev=document.querySelector('[data-rail="-1"]'), next=document.querySelector('[data-rail="1"]');
    if(prev)prev.onclick=function(){go(-1)}; if(next)next.onclick=function(){go(1)};
    rail.addEventListener('scroll',function(){
      var i=Math.min(cards-1,Math.round(rail.scrollLeft/344));
      segs.forEach(function(s,j){s.classList.toggle('on',j===i)});
    },{passive:true});
  }
  // contact form -> WhatsApp (no backend, honest handoff)
  document.querySelectorAll('form.card').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var d=new FormData(f);
      var msg='Hi MindCurator Studio! I am '+(d.get('name')||'')+'. Service: '+(d.get('service')||'')+'. Budget: '+(d.get('budget')||'')+'. '+(d.get('details')||'');
      open('https://wa.me/919398359538?text='+encodeURIComponent(msg),'_blank');
    });
  });
  if(reduced || !window.gsap){document.body.classList.add('no-anim');return;}
  gsap.registerPlugin(ScrollTrigger);
  if(window.Lenis){
    var lenis=new Lenis({lerp:.09,smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});
    gsap.ticker.lagSmoothing(0);
  }
  // reveals: blur + rise, staggered by section
  gsap.utils.toArray('.reveal').forEach(function(el){
    gsap.to(el,{opacity:1,y:0,filter:'blur(0px)',duration:1,ease:'power3.out',
      scrollTrigger:{trigger:el,start:'top 88%'}});
    gsap.set(el,{filter:'blur(6px)'});
  });
  // hero orbs float + media settle
  gsap.utils.toArray('.orb').forEach(function(o,i){
    gsap.to(o,{y:i%2?16:-16,duration:2.6+i*.4,yoyo:true,repeat:-1,ease:'sine.inOut'});
  });
  var hm=document.querySelector('.hero-media');
  if(hm) gsap.fromTo(hm,{scale:.94,y:40},{scale:1,y:0,ease:'none',
    scrollTrigger:{trigger:hm,start:'top 95%',end:'top 35%',scrub:true}});
  // value cards parallax drift
  gsap.utils.toArray('.vcard').forEach(function(c,i){
    gsap.to(c,{y:(i%3-1)*26,ease:'none',scrollTrigger:{trigger:'.values',start:'top bottom',end:'bottom top',scrub:true}});
  });
  // stacked service cards shrink as next covers
  gsap.utils.toArray('.scard').forEach(function(card,i,arr){
    if(i===arr.length-1)return;
    gsap.fromTo(card,{scale:1,filter:'brightness(1)'},{scale:.94,filter:'brightness(.94)',ease:'none',
      scrollTrigger:{trigger:arr[i+1],start:'top bottom',end:'top top+=120',scrub:true}});
  });
  // count-ups
  document.querySelectorAll('[data-count]').forEach(function(el){
    var end=parseFloat(el.dataset.count), suf=el.dataset.suffix||'';
    ScrollTrigger.create({trigger:el,start:'top 88%',once:true,onEnter:function(){
      gsap.fromTo(el,{innerText:0},{innerText:end,duration:1.6,ease:'power2.out',
        snap:{innerText:1},onUpdate:function(){el.innerText=Math.round(parseFloat(el.innerText))+suf}});
    }});
  });
})();
