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

  /* ---------------- the ledger: figures that roll into place ---------------- */
  var NF=new Intl.NumberFormat('en-GB');
  function odometer(b,to){
    var sfx=b.dataset.suffix||'',txt=NF.format(to),html='',k=0;
    for(var j=0;j<txt.length;j++){
      var ch=txt[j];
      if(/\d/.test(ch)){
        var col='';for(var n=0;n<=9;n++)col+='<span>'+n+'</span>';
        html+='<span class="sx-od" style="--d:'+(k++)+'"><span data-v="'+ch+'">'+col+'</span></span>';
      }else html+='<span>'+ch+'</span>';
    }
    if(sfx)html+='<span class="sx-lg-sfx">'+sfx+'</span>';
    b.innerHTML=html;b.setAttribute('aria-label',txt+sfx);
    [].forEach.call(b.children,function(c){c.setAttribute('aria-hidden','true');});
  }
  function roll(b){
    b.querySelectorAll('.sx-od > span').forEach(function(s){s.style.transform='translateY(-'+(parseInt(s.dataset.v,10)*10)+'%)';});
  }
  d.querySelectorAll('[data-figs]').forEach(function(list){
    var items=[].slice.call(list.querySelectorAll('.sx-lg-i'));
    function prep(){
      var k=0;
      items.forEach(function(c){
        var b=c.querySelector('.sx-lg-n');if(!b)return;
        if(b.dataset.to==='auto'&&c.dataset.since){
          var s0=new Date(c.dataset.since),now=new Date(),y=now.getFullYear()-s0.getFullYear();
          if(now.getMonth()<s0.getMonth()||(now.getMonth()===s0.getMonth()&&now.getDate()<s0.getDate()))y--;
          b.dataset.to=String(y);
        }
        if(b.dataset.to===''){c.hidden=true;return;}
        c.hidden=false;c.style.setProperty('--i',k++);
        if(!b.querySelector('.sx-od'))odometer(b,parseInt(b.dataset.to,10));
        b.querySelectorAll('.sx-od > span').forEach(function(s){s.style.setProperty('--i',c.style.getPropertyValue('--i'));});
      });
    }
    prep();
    var shown=false;
    function show(){shown=true;list.classList.add('is-in');list.querySelectorAll('.sx-lg-n').forEach(roll);}
    var io=onView(list,function(v){if(v&&!shown){show();io&&io.disconnect();}},0.3);

    /* live visits: this browser counts once a day; the card shows the total */
    var vc=list.querySelector('[data-fig="visits"]');
    if(vc&&window.fetch){
      var key='shrsVisitDay',today=new Date(Date.now()+3600000).toISOString().slice(0,10),seen='';
      try{seen=localStorage.getItem(key)||'';}catch(e){}
      fetch('/api/visits',seen===today?{headers:{accept:'application/json'}}:{method:'POST',headers:{accept:'application/json'}})
        .then(function(r){return r.ok?r.json():null;}).then(function(j){
          if(!j||typeof j.total!=='number'||j.total<1)return;
          try{localStorage.setItem(key,today);}catch(e){}
          vc.querySelector('.sx-lg-n').dataset.to=String(j.total);prep();
          if(shown)requestAnimationFrame(function(){requestAnimationFrame(function(){roll(vc.querySelector('.sx-lg-n'));});});
        }).catch(function(){});
    }
  });

  /* ---------------- the countdown: four tiles, a crisp tick each second ---------------- */
  d.querySelectorAll('[data-countdown]').forEach(function(cd){
    var iso=cd.dataset.date;if(!iso)return;
    var target=new Date(iso.length<=10?iso+'T08:00:00+01:00':iso);
    if(isNaN(target)||target<=new Date())return;
    cd.hidden=false;
    var lab=cd.querySelector('[data-cd-label]');
    if(lab&&!lab.textContent.trim()){
      try{lab.textContent=target.toLocaleDateString(rtl?'ar':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Lagos',numberingSystem:'latn'});}catch(e){}
    }
    var u={};cd.querySelectorAll('[data-u]').forEach(function(b){u[b.dataset.u]=b;});
    var sTile=cd.querySelector('.sx-cdx-u.is-s');
    /* the dial: sixty ticks lit by a sweeping bead; an inner arc fills through the day */
    var NS='http://www.w3.org/2000/svg',svg=cd.querySelector('.sx-astro-svg'),ticks=[],arc=null,hand=null,C=120,L=2*Math.PI*86,litN=-1;
    function mk(n,a,p){var e=d.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e;}
    if(svg){
      var defs=mk('defs',{},svg),g=mk('radialGradient',{id:'sxAstroFace',cx:'40%',cy:'30%',r:'75%'},defs);
      mk('stop',{offset:'0','stop-color':'#2E0A13'},g);mk('stop',{offset:'1','stop-color':'#12050A'},g);
      mk('circle',{'class':'r0',cx:C,cy:C,r:118},svg);
      for(var i=0;i<60;i++){
        var a=i*6*Math.PI/180,mj=i%5===0,r1=mj?99:104,r2=112,x=Math.sin(a);
        ticks.push(mk('line',{'class':'tk'+(mj?' mj':''),x1:C+r1*x,y1:C-r1*Math.cos(a),x2:C+r2*x,y2:C-r2*Math.cos(a)},svg));
      }
      mk('circle',{'class':'r1',cx:C,cy:C,r:95},svg);
      mk('rect',{'class':'star',x:C-58,y:C-58,width:116,height:116},svg);
      mk('rect',{'class':'star',x:C-58,y:C-58,width:116,height:116,transform:'rotate(45 '+C+' '+C+')'},svg);
      mk('circle',{'class':'r2',cx:C,cy:C,r:86},svg);
      arc=mk('circle',{'class':'arc',cx:C,cy:C,r:86,transform:'rotate(-90 '+C+' '+C+')','stroke-dasharray':L,'stroke-dashoffset':L},svg);
      hand=mk('g',{},svg);
      mk('line',{'class':'hand',x1:C,y1:C-64,x2:C,y2:C-114},hand);
      mk('circle',{'class':'bead',cx:C,cy:C-108,r:3.6},hand);
    }
    function pad(v){return v<10?'0'+v:String(v);}
    function set(k,v,anim){var b=u[k];if(!b||b.textContent===v)return;b.textContent=v;if(anim){b.classList.remove('is-tick');void b.offsetWidth;b.classList.add('is-tick');}}
    var last=-1,first=true;
    function frame(){
      var ms=target-new Date();
      if(ms<=0){cd.hidden=true;return;}
      var s=Math.floor(ms/1000);
      if(s!==last){
        last=s;
        set('d',pad(Math.floor(s/86400)),!first);set('h',pad(Math.floor(s%86400/3600)),!first);
        set('m',pad(Math.floor(s%3600/60)),!first);set('s',pad(s%60),!first);first=false;
      }
      var frac=(60000-(ms%60000))/60000;
      if(sTile)sTile.style.setProperty('--p',frac.toFixed(4));
      if(hand){
        hand.setAttribute('transform','rotate('+(frac*360)+' '+C+' '+C+')');
        var n=Math.floor(frac*60);
        if(n!==litN){litN=n;for(var t=0;t<60;t++)ticks[t].classList.toggle('on',t<=n);}
        arc.setAttribute('stroke-dashoffset',String(L*((ms%86400000)/86400000)));
      }
      requestAnimationFrame(frame);
    }
    frame();
  });
})();
