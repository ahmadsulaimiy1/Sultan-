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
  /* ---------------- events: the notice board and the News & Events diary ----------------
     One file, /data/events.json, feeds both. An event disappears by itself once it ends. */
  var boards=d.querySelectorAll('[data-events]');
  if(boards.length&&window.fetch){
    var L=rtl?'ar':'en';
    var T={en:{starts:'Starts in',now:'Happening now',d:'d',h:'h',m:'m',ics:'Add to calendar',when:'When',where:'Where',speaker:'Speaker',more:'More upcoming'},
           ar:{starts:'تبدأ بعد',now:'جارية الآن',d:'يوم',h:'ساعة',m:'دقيقة',ics:'أضِف إلى التقويم',when:'الموعد',where:'المكان',speaker:'المحاضر',more:'فعاليات قادمة أخرى'}}[L];
    var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
    var tx=function(o){return o?(o[L]||o.en||''):'';};
    var fmt=function(dt,o){try{return dt.toLocaleString(L==='ar'?'ar':'en-GB',Object.assign({timeZone:'Africa/Lagos',numberingSystem:'latn'},o));}catch(e){return dt.toDateString();}};
    var IC={
      speaker:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.4"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/></svg>',
      when:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
      where:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></svg>',
      online:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/></svg>'
    };
    function ics(ev){
      var z=function(dt){return dt.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');};
      var s0=new Date(ev.start),e0=new Date(ev.end||+new Date(ev.start)+7200000);
      var fold=function(t){return String(t).replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n');};
      var body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sultan Hanafi Royal Schools//Events//EN','BEGIN:VEVENT',
        'UID:'+ev.id+'@shroyalschools.com','DTSTAMP:'+z(new Date()),'DTSTART:'+z(s0),'DTEND:'+z(e0),
        'SUMMARY:'+fold(tx(ev.kind)+': '+tx(ev.title)),'LOCATION:'+fold(tx(ev.venue)),
        'DESCRIPTION:'+fold([tx(ev.subtitle),tx(ev.speaker),tx(ev.online)].filter(Boolean).join('\n')),'END:VEVENT','END:VCALENDAR'].join('\r\n');
      var a=d.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download=ev.id+'.ics';
      d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
    }
    function card(ev,feat){
      var s0=new Date(ev.start),e0=new Date(ev.end||+s0+7200000);
      var time=fmt(s0,{hour:'numeric',minute:'2-digit'})+' – '+fmt(e0,{hour:'numeric',minute:'2-digit'});
      var meta='';
      if(ev.speaker)meta+='<li>'+IC.speaker+'<span><i>'+T.speaker+'</i>'+esc(tx(ev.speaker))+'</span></li>';
      meta+='<li>'+IC.when+'<span><i>'+T.when+'</i>'+esc(fmt(s0,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+' · '+esc(time)+'</span></li>';
      if(ev.venue)meta+='<li>'+IC.where+'<span><i>'+T.where+'</i>'+esc(tx(ev.venue))+'</span></li>';
      if(ev.online)meta+='<li>'+IC.online+'<span>'+esc(tx(ev.online))+'</span></li>';
      var link=ev.link&&ev.link.href?'<a class="sx-ev-link" href="'+esc(ev.link.href)+'" rel="noopener" target="_blank">'+esc(tx(ev.link.label))+'</a>':'';
      return '<article class="sx-ev'+(feat?' is-feat':'')+'" data-ev="'+esc(ev.id)+'">'
        +'<div class="sx-ev-leaf" aria-hidden="true"><span class="m">'+esc(fmt(s0,{month:'short'}))+'</span><b>'+esc(fmt(s0,{day:'numeric'}))+'</b><span class="w">'+esc(fmt(s0,{weekday:'long'}))+'</span></div>'
        +'<div class="sx-ev-main"><p class="sx-ev-kind">'+esc(tx(ev.kind))+'</p><h3 class="sx-ev-t">'+esc(tx(ev.title))+'</h3>'
        +(ev.subtitle?'<p class="sx-ev-sub">'+esc(tx(ev.subtitle))+'</p>':'')
        +'<ul class="sx-ev-meta">'+meta+'</ul>'+(ev.note?'<p class="sx-ev-note">'+esc(tx(ev.note))+'</p>':'')+'</div>'
        +'<div class="sx-ev-side"><p class="sx-ev-in"><i>'+T.starts+'</i><b data-ev-cd="'+esc(ev.start)+'" data-ev-end="'+esc(e0.toISOString())+'">—</b></p>'
        +'<button type="button" class="sx-btn sx-ev-ics">'+T.ics+'</button>'+link+'</div></article>';
    }
    function mini(ev){
      var s0=new Date(ev.start);
      return '<li><span class="sx-evm-d">'+esc(fmt(s0,{day:'numeric',month:'short'}))+'</span><span class="sx-evm-k">'+esc(tx(ev.kind))+'</span><span class="sx-evm-t">'+esc(tx(ev.title))+'</span></li>';
    }
    function tickAll(){
      var now=Date.now();
      d.querySelectorAll('[data-ev-cd]').forEach(function(b){
        var s0=Date.parse(b.dataset.evCd),e0=Date.parse(b.dataset.evEnd),ms=s0-now;
        if(now>=e0){var c=b.closest('.sx-ev');if(c)c.remove();return;}
        if(ms<=0){b.textContent=T.now;b.parentNode.classList.add('is-now');return;}
        var dd=Math.floor(ms/86400000),hh=Math.floor(ms%86400000/3600000),mm=Math.floor(ms%3600000/60000);
        var u=function(n,l){return '<span>'+n+'<small>'+l+'</small></span>';};
        var pl=function(n,f){if(L!=='ar')return f[0];return n===1?f[1]:n===2?f[2]:(n>=3&&n<=10)?f[3]:f[1];};
        b.innerHTML=(dd?u(dd,pl(dd,[T.d,'يوم','يومان','أيام'])):'')+u(hh,pl(hh,[T.h,'ساعة','ساعتان','ساعات']))+u((mm<10?'0':'')+mm,pl(mm,[T.m,'دقيقة','دقيقتان','دقائق']));
      });
    }
    var hour=new Date().toISOString().slice(0,13).replace(/\D/g,'');
    fetch('/data/events.json?h='+hour,{headers:{accept:'application/json'}}).then(function(r){return r.ok?r.json():null;}).then(function(j){
      if(!j||!j.events)return;
      var now=Date.now();
      var up=j.events.filter(function(e){var e0=Date.parse(e.end||e.start)+(e.end?0:7200000);return e0>now;}).sort(function(a,b){return Date.parse(a.start)-Date.parse(b.start);});
      if(!up.length)return;
      boards.forEach(function(el){
        var html;
        if(el.dataset.events==='board'){
          html='<div class="sx-board-h"><p class="sx-board-k"><span class="sx-board-pin" aria-hidden="true"></span>'+esc(el.dataset.k||'')+'</p><a class="sx-board-all" href="'+esc(el.dataset.all||'/news/#events')+'">'+esc(el.dataset.allL||'')+'</a></div>'+card(up[0],true);
          if(up.length>1)html+='<p class="sx-evm-h">'+T.more+'</p><ul class="sx-evm">'+up.slice(1,3).map(mini).join('')+'</ul>';
        }else html=up.map(function(e,i){return card(e,i===0);}).join('');
        el.innerHTML=html;el.hidden=false;
        var sec=el.closest('[hidden]');if(sec)sec.hidden=false;
        el.querySelectorAll('.sx-ev').forEach(function(c){
          var ev=up.filter(function(e){return e.id===c.dataset.ev;})[0];
          c.querySelector('.sx-ev-ics').addEventListener('click',function(){ics(ev);});
        });
      });
      tickAll();setInterval(tickAll,20000);
    }).catch(function(){});
  }
})();

/* Learning atlas: the twelve areas as a swiping picture carousel.
   The track scrolls natively (finger swipe, trackpad); this script marks
   the card in focus, keeps the counter and progress line in step, and
   advances on its own every 6.5 s while the carousel is on screen. It
   pauses on hover, on touch, when a key or button is used, and when the
   tab is hidden. */
(function(){
  var root=document.querySelector('[data-atlas]');if(!root)return;
  var vp=root.querySelector('.sx-at-viewport'),slides=[].slice.call(root.querySelectorAll('.sx-at-s')),
      dots=[].slice.call(root.querySelectorAll('.sx-at-d')),count=root.querySelector('.sx-at-count b'),
      rtl=document.documentElement.dir==='rtl',MS=6500,cur=-1,timer=0,inView=false,hold=false,userAt=0;
  root.style.setProperty('--at-ms',MS+'ms');
  function pad(n){return (n<10?'0':'')+n;}
  function mark(i){if(i===cur)return;cur=i;
    slides.forEach(function(s,k){s.classList.toggle('is-on',k===i);});
    dots.forEach(function(d,k){d.classList.toggle('is-on',k===i);d.classList.toggle('is-past',k<i);
      var b=d.querySelector('i');if(k===i&&b){b.style.animation='none';void b.offsetWidth;b.style.animation='';}});
    if(count)count.textContent=pad(i+1);}
  function nearest(){var r=vp.getBoundingClientRect(),best=0,bd=1e9,edge=rtl?r.right:r.left,mobile=innerWidth<=760;
    slides.forEach(function(s,k){var b=s.getBoundingClientRect(),d=mobile?Math.abs((b.left+b.width/2)-(r.left+r.width/2)):Math.abs((rtl?b.right:b.left)-edge-(rtl?-24:24));if(d<bd){bd=d;best=k;}});return best;}
  function go(i,smooth){i=(i+slides.length)%slides.length;var s=slides[i],r=vp.getBoundingClientRect(),b=s.getBoundingClientRect(),mobile=innerWidth<=760;
    var delta=mobile?(b.left+b.width/2)-(r.left+r.width/2):(rtl?(b.right-r.right+24):(b.left-r.left-24));
    vp.scrollBy({left:delta,behavior:smooth===false?'auto':'smooth'});mark(i);arm();}
  function arm(){clearTimeout(timer);if(!inView||hold||document.hidden)return;timer=setTimeout(function(){go(cur+1);},MS);}
  var st=0;vp.addEventListener('scroll',function(){cancelAnimationFrame(st);st=requestAnimationFrame(function(){mark(nearest());});},{passive:true});
  vp.addEventListener('scrollend',function(){if(Date.now()-userAt<800)arm();});
  root.querySelector('.is-prev').addEventListener('click',function(){userAt=Date.now();go(cur-1);});
  root.querySelector('.is-next').addEventListener('click',function(){userAt=Date.now();go(cur+1);});
  dots.forEach(function(d,k){d.addEventListener('click',function(){userAt=Date.now();go(k);});});
  function pause(on){hold=on;root.classList.toggle('is-paused',on);if(on)clearTimeout(timer);else arm();}
  root.addEventListener('mouseenter',function(){pause(true);});root.addEventListener('mouseleave',function(){pause(false);});
  vp.addEventListener('touchstart',function(){pause(true);},{passive:true});
  vp.addEventListener('touchend',function(){userAt=Date.now();setTimeout(function(){pause(false);},2500);},{passive:true});
  root.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();userAt=Date.now();go(cur+((e.key==='ArrowRight')!==rtl?1:-1));}});
  vp.tabIndex=0;
  document.addEventListener('visibilitychange',arm);
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){inView=es[0].isIntersecting&&es[0].intersectionRatio>.35;if(inView)arm();else{clearTimeout(timer);}},{threshold:[0,.35,.6]}).observe(root);}else{inView=true;}
  mark(0);
})();
