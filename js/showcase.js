/* Homepage showcase: the photo reel, the school in figures (count-up with
   drawing rings, live visit counter) and the countdown to the next term.
   Every part does nothing on pages that do not carry it. */
(function(){
  'use strict';
  var d=document, rtl=d.documentElement.dir==='rtl';
  function onView(el,fn,th){
    if(!('IntersectionObserver' in window)){fn(true);return null;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){fn(e.isIntersecting);});},{threshold:th||0.25});
    io.observe(el);return io;
  }

  /* ---------------- the reel ---------------- */
  d.querySelectorAll('[data-reel]').forEach(function(reel){
    var slides=[].slice.call(reel.querySelectorAll('.sx-reel-s')),
        segs=[].slice.call(reel.querySelectorAll('.sx-reel-bar i')),
        thumbs=[].slice.call(reel.querySelectorAll('.sx-reel-t')),
        stage=reel.querySelector('.sx-reel-stage'),
        n=slides.length,i=0,timer=null,visible=false,hover=false,T=6500;
    if(!n)return;
    reel.style.setProperty('--reel-t',T+'ms');
    function show(k,user){
      i=(k+n)%n;
      slides.forEach(function(s,j){s.classList.toggle('is-on',j===i);s.setAttribute('aria-hidden',j===i?'false':'true');});
      segs.forEach(function(s,j){s.classList.remove('is-on');s.classList.toggle('is-done',j<i);});
      var seg=segs[i];if(seg){void seg.offsetWidth;seg.classList.add('is-on');}
      thumbs.forEach(function(t,j){t.classList.toggle('is-on',j===i);t.setAttribute('aria-current',j===i?'true':'false');});
      /* restart the slow push on the slide that just arrived */
      var img=slides[i].querySelector('img');if(img){img.style.animation='none';void img.offsetWidth;img.style.animation='';}
      schedule();
    }
    function playing(){return visible&&!hover&&!d.hidden;}
    function schedule(){
      clearTimeout(timer);
      reel.classList.toggle('is-playing',playing());
      if(playing())timer=setTimeout(function(){show(i+1);},T);
    }
    var prev=reel.querySelector('.sx-reel-btn.is-prev'),next=reel.querySelector('.sx-reel-btn.is-next');
    prev&&prev.addEventListener('click',function(){show(i-1,1);});
    next&&next.addEventListener('click',function(){show(i+1,1);});
    thumbs.forEach(function(t,j){t.addEventListener('click',function(){show(j,1);});});
    reel.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'){show(rtl?i+1:i-1,1);e.preventDefault();}
      else if(e.key==='ArrowRight'){show(rtl?i-1:i+1,1);e.preventDefault();}
    });
    if(matchMedia('(hover:hover)').matches){
      stage.addEventListener('mouseenter',function(){hover=true;schedule();});
      stage.addEventListener('mouseleave',function(){hover=false;schedule();});
    }
    /* swipe */
    var x0=null,y0=0;
    stage.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;x0=e.clientX;y0=e.clientY;});
    stage.addEventListener('pointerup',function(e){
      if(x0===null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){var fwd=dx<0;if(rtl)fwd=!fwd;show(fwd?i+1:i-1,1);}
    });
    stage.addEventListener('pointercancel',function(){x0=null;});
    d.addEventListener('visibilitychange',schedule);
    onView(reel,function(v){visible=v;schedule();},0.35);
    show(0);
  });

  /* ---------------- the figures ---------------- */
  function fmtLen(n){return new Intl.NumberFormat('en-GB').format(n).length;}
  function countUp(el,to,ms){
    var sfx=el.dataset.suffix||'',t0=null;if((fmtLen(to)+sfx.length)>=4)el.classList.add('is-long');var fmt=new Intl.NumberFormat('en-GB');
    function step(t){
      if(t0===null)t0=t;var p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,4);
      el.textContent=fmt.format(Math.round(to*e))+(p>=1?sfx:'');
      if(p<1)requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  d.querySelectorAll('[data-figs]').forEach(function(list){
    var cards=[].slice.call(list.querySelectorAll('.sx-fig'));
    cards.forEach(function(c){
      var b=c.querySelector('.sx-fig-num');if(!b)return;
      if(b.dataset.to==='auto'&&c.dataset.since){
        var s=new Date(c.dataset.since),now=new Date(),y=now.getFullYear()-s.getFullYear();
        if(now.getMonth()<s.getMonth()||(now.getMonth()===s.getMonth()&&now.getDate()<s.getDate()))y--;
        b.dataset.to=String(y);
      }
      if(b.dataset.to!=='')c.hidden=false;
    });
    var done=false;
    function run(){
      if(done)return;done=true;
      list.querySelectorAll('.sx-fig:not([hidden])').forEach(function(c,k){
        var b=c.querySelector('.sx-fig-num'),to=parseInt(b.dataset.to,10);if(isNaN(to))return;
        setTimeout(function(){
          c.style.setProperty('--arc',String(18+(k%3)*12));
          c.classList.add('is-counted');countUp(b,to,to>999?2600:1800);
        },k*160);
      });
    }
    var io=onView(list,function(v){if(v){run();io&&io.disconnect();}},0.3);
    list._run=function(){done=false;run();};

    /* live visits: count this browser once a day, then show the total */
    var vc=list.querySelector('[data-fig="visits"]');
    if(vc&&window.fetch){
      var key='shrsVisitDay',today=new Date(Date.now()+3600000).toISOString().slice(0,10),seen='';
      try{seen=localStorage.getItem(key)||'';}catch(e){}
      var req=seen===today?fetch('/api/visits',{headers:{accept:'application/json'}})
        :fetch('/api/visits',{method:'POST',headers:{accept:'application/json'}});
      req.then(function(r){return r.ok?r.json():null;}).then(function(j){
        if(!j||typeof j.total!=='number'||j.total<1)return;
        try{localStorage.setItem(key,today);}catch(e){}
        var b=vc.querySelector('.sx-fig-num');b.dataset.to=String(j.total);vc.hidden=false;
        if(done){vc.style.setProperty('--arc','18');vc.classList.add('is-counted');countUp(b,j.total,2600);}
      }).catch(function(){});
    }
  });

  /* ---------------- the countdown ---------------- */
  d.querySelectorAll('[data-countdown]').forEach(function(cd){
    var iso=cd.dataset.date;if(!iso)return;
    var target=new Date(iso.length<=10?iso+'T08:00:00+01:00':iso);
    if(isNaN(target)||target<=new Date())return;
    cd.hidden=false;
    var lab=cd.querySelector('[data-cd-label]');
    if(lab&&!lab.textContent.trim()){
      try{lab.textContent=target.toLocaleDateString(rtl?'ar':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Lagos'});}catch(e){}
    }
    var u={};cd.querySelectorAll('[data-u]').forEach(function(b){u[b.dataset.u]=b;});
    function pad(v){return v<10?'0'+v:String(v);}
    function set(k,v){var b=u[k];if(!b||b.textContent===v)return;b.textContent=v;b.classList.remove('is-flip');void b.offsetWidth;b.classList.add('is-flip');}
    function tick(){
      var s=Math.max(0,Math.floor((target-new Date())/1000));
      set('d',pad(Math.floor(s/86400)));set('h',pad(Math.floor(s%86400/3600)));set('m',pad(Math.floor(s%3600/60)));set('s',pad(s%60));
      if(s===0){cd.hidden=true;clearInterval(iv);}
    }
    tick();var iv=setInterval(tick,1000);
  });
})();
