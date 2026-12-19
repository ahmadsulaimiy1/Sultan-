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
        n=slides.length,i=0,timer=null,visible=false,hover=false,T=4200,first=true;
    if(!n)return;
    /* A camera's rhythm rather than a metronome: quick cuts of one second
       and a second and a half, steadier frames of two and two and a half,
       and now and then a three-second shot that drifts in slow motion. */
    var SEQ=[1000,1500,3000,2500,1000,2000,1500,3000,1000,2500,1500,2000],
        FXOF=function(t,k){return t>=3000?'slow':(t<=1500?'shot':(k%2?'fade':'shot'));};
    var flash=d.createElement('span');flash.className='sx-reel-flash';flash.setAttribute('aria-hidden','true');stage.appendChild(flash);
    d.addEventListener('sultan:personalisation-changed',function(){schedule();});
    function pace(k){var t=SEQ[k%SEQ.length],h=d.documentElement.getAttribute('data-pc-pace'),m=h==='calm'?1.7:(h==='swift'?.75:1);return {fx:FXOF(t,k),t:Math.round(t*m),burst:t===1000};}
    function auto(){return d.documentElement.getAttribute('data-pc-autoplay')!=='off';}
    function show(k,user){
      i=(k+n)%n;
      var pc=pace(i);T=pc.t;reel.style.setProperty('--reel-t',T+'ms');
      var f=user?'shot':pc.fx;reel.setAttribute('data-fx',first?'fade':f);
      if(!first&&f==='shot'){flash.classList.remove('is-go');void flash.offsetWidth;flash.classList.add('is-go');}
      if(!first&&window.SHRSSound&&visible){var snd=f==='slow'?'cine':(f==='shot'?(pc.burst&&!user?'burst2':'shutter'):'whoosh');if(user)window.SHRSSound.play(snd);else window.SHRSSound.auto(snd);}
      first=false;
      slides.forEach(function(s,j){s.classList.toggle('is-on',j===i);s.setAttribute('aria-hidden',j===i?'false':'true');});
      segs.forEach(function(s,j){s.classList.remove('is-on');s.classList.toggle('is-done',j<i);});
      var seg=segs[i];if(seg){void seg.offsetWidth;seg.classList.add('is-on');}
      thumbs.forEach(function(t,j){t.classList.toggle('is-on',j===i);t.setAttribute('aria-current',j===i?'true':'false');});
      /* restart the slow push on the slide that just arrived */
      var img=slides[i].querySelector('img');if(img){img.style.animation='none';void img.offsetWidth;img.style.animation='';}
      schedule();
    }
    function playing(){return visible&&!hover&&!d.hidden&&auto();}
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
    b.innerHTML=html;
    [].forEach.call(b.children,function(c){c.setAttribute('aria-hidden','true');});
    var said=document.createElement('span');said.className='sx-vh';said.textContent=txt+sfx;b.appendChild(said);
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
      try{lab.textContent=target.toLocaleDateString(rtl?'ar':(/^fr/.test(d.documentElement.lang)?'fr-FR':'en-GB'),{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Lagos',numberingSystem:'latn'});}catch(e){}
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
    var L=rtl?'ar':(/^(fr|yo)/.test(d.documentElement.lang)?d.documentElement.lang.slice(0,2):'en');
    var T={en:{starts:'Starts in',now:'Happening now',d:'d',h:'h',m:'m',ics:'Add to calendar',when:'When',where:'Where',speaker:'Speaker',more:'More upcoming'},
           fr:{starts:'Commence dans',now:'En cours',d:'j',h:'h',m:'min',ics:'Ajouter au calendrier',when:'Quand',where:'Où',speaker:'Intervenant',more:'Autres événements à venir'},
           yo:{starts:'Ó bẹ̀rẹ̀ ní',now:'Ó ń lọ lọ́wọ́',d:'ọj',h:'wkt',m:'ìṣj',ics:'Fi kún kàlẹ́ńdà',when:'Ìgbà wo',where:'Níbo',speaker:'Olùbánisọ̀rọ̀',more:'Àwọn tí ó ń bọ̀ mìíràn'},
           ar:{starts:'تبدأ بعد',now:'جارية الآن',d:'يوم',h:'ساعة',m:'دقيقة',ics:'أضِف إلى التقويم',when:'الموعد',where:'المكان',speaker:'المحاضر',more:'فعاليات قادمة أخرى'}}[L];
    var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
    var tx=function(o){return o?(o[L]||o.en||''):'';};
    var fmt=function(dt,o){try{return dt.toLocaleString(L==='ar'?'ar':(L==='fr'?'fr-FR':'en-GB'),Object.assign({timeZone:'Africa/Lagos',numberingSystem:'latn'},o));}catch(e){return dt.toDateString();}};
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

/* Learning deck: the twelve areas as an animated 3D card deck.
   Each card's place is its offset d from the front card (wrapped to the
   nearest side). From d the script writes translate, turn, scale, depth and
   opacity as CSS variables; CSS animates them with a soft overshoot. A drag
   adds a live fractional offset so the deck follows the finger or mouse;
   on release it settles on the nearest card. The front card tilts toward
   the pointer on laptops. It turns on its own every 5.6 s while on screen. */
(function(){
  var root=document.querySelector('[data-deck]');if(!root)return;
  var stage=root.querySelector('.sx-deck-stage'),cards=[].slice.call(root.querySelectorAll('.sx-dk')),
      dots=[].slice.call(root.querySelectorAll('.sx-deck-d')),num=root.querySelector('.sx-deck-ring b'),
      N=cards.length,rtl=document.documentElement.dir==='rtl',MS=4200,PACE=[4200,3000,5400,3400,2800,4800],cur=0,frac=0,timer=0,inView=false,hold=false;
  root.style.setProperty('--dk-ms',MS+'ms');
  function pad(n){return (n<10?'0':'')+n;}
  function wrap(d){d=((d%N)+N)%N;return d>N/2?d-N:d;}
  function layout(){
    var mob=innerWidth<=760,step=mob?62:58,rot=mob?-22:-30,sgn=rtl?-1:1;
    cards.forEach(function(c,k){
      var d=wrap(k-cur)-frac,a=Math.abs(d);
      var x=sgn*d*step,r=sgn*Math.max(-1.6,Math.min(1.6,d))*rot,s=1-Math.min(a,2.6)*.13,z=-a*150,o=a>2.4?0:(a>1.6?1-(a-1.6)/.8:1);
      c.style.setProperty('--x',x+'%');c.style.setProperty('--r',r+'deg');c.style.setProperty('--s',s.toFixed(3));
      c.style.setProperty('--z',z+'px');c.style.setProperty('--o',o.toFixed(3));c.style.setProperty('--zi',String(100-Math.round(a*10)));
      c.classList.toggle('is-on',a<.5);c.classList.toggle('is-side',a>=.5&&a<1.6);
      c.setAttribute('aria-hidden',a<1.6?'false':'true');
      c.style.filter=a<.5?'none':'brightness('+(1-Math.min(a,2)*.04)+')';
    });}
  function restartRing(){root.classList.remove('is-run');void root.offsetWidth;if(inView&&!hold)root.classList.add('is-run');}
  var dkFirst=true;
  function go(i,auto){cur=((i%N)+N)%N;frac=0;MS=Math.round(PACE[cur%PACE.length]*(document.documentElement.getAttribute('data-pc-pace')==='calm'?1.5:(document.documentElement.getAttribute('data-pc-pace')==='swift'?.7:1)));root.style.setProperty('--dk-ms',MS+'ms');layout();
    if(!dkFirst&&window.SHRSSound){if(auto)inView&&window.SHRSSound.auto('whoosh');else window.SHRSSound.play('whoosh');}dkFirst=false;
    if(num)num.textContent=pad(cur+1);
    dots.forEach(function(d,k){d.classList.toggle('is-on',k===cur);});
    restartRing();arm();}
  function arm(){clearTimeout(timer);if(!inView||hold||document.hidden||document.documentElement.getAttribute('data-pc-autoplay')==='off')return;timer=setTimeout(function(){go(cur+1,1);},MS);}
  function pause(on){hold=on;root.classList.toggle('is-paused',on);if(on)clearTimeout(timer);else{restartRing();arm();}}
  root.querySelector('.is-prev').addEventListener('click',function(){go(cur-1);});
  root.querySelector('.is-next').addEventListener('click',function(){go(cur+1);});
  dots.forEach(function(d,k){d.addEventListener('click',function(){go(k);});});
  cards.forEach(function(c,k){c.addEventListener('click',function(e){if(moved)return;var d=wrap(k-cur);if(d!==0){e.preventDefault();go(k);}});});
  /* drag */
  var sx=0,sy=0,down=false,moved=false,W=1;
  stage.addEventListener('pointerdown',function(e){if(e.button>0)return;down=true;moved=false;sx=e.clientX;sy=e.clientY;W=cards[0].offsetWidth||400;});
  addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx,dy=e.clientY-sy;
    if(!moved){if(Math.abs(dx)<8||Math.abs(dy)>Math.abs(dx))return;moved=true;root.classList.add('is-drag');pause(true);try{stage.setPointerCapture(e.pointerId);}catch(_){}}
    frac=-(rtl?-dx:dx)/(W*.75);frac=Math.max(-1.5,Math.min(1.5,frac));layout();});
  function up(){if(!down)return;down=false;if(!moved)return;root.classList.remove('is-drag');
    var target=cur+Math.round(frac+(Math.abs(frac)>.18&&Math.abs(frac)<.5?(frac>0?.5:-.5):0));go(target);setTimeout(function(){moved=false;pause(false);},60);}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  /* pointer tilt and gloss on the front card (laptops) */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    stage.addEventListener('pointermove',function(e){if(down)return;var c=cards[cur],b=c.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom){c.style.removeProperty('--px');c.style.removeProperty('--py');return;}
      var fx=(e.clientX-b.left)/b.width,fy=(e.clientY-b.top)/b.height;
      c.style.setProperty('--gx',(fx*100)+'%');c.style.setProperty('--gy',(fy*100)+'%');
      c.style.setProperty('--px',((.5-fx)*14)+'px');c.style.setProperty('--py',((.5-fy)*10)+'px');
      c.style.setProperty('--r',(rtl?-1:1)*(fx-.5)*7+'deg');});
    stage.addEventListener('mouseleave',function(){layout();cards.forEach(function(c){c.style.removeProperty('--px');c.style.removeProperty('--py');});});
    root.addEventListener('mouseenter',function(){pause(true);});root.addEventListener('mouseleave',function(){pause(false);});
  }
  root.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(cur+((e.key==='ArrowRight')!==rtl?1:-1));}});
  stage.tabIndex=0;
  document.addEventListener('visibilitychange',function(){if(!document.hidden)restartRing();arm();});
  addEventListener('resize',layout);
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){inView=es[0].isIntersecting&&es[0].intersectionRatio>.3;if(inView){restartRing();arm();}else{clearTimeout(timer);root.classList.remove('is-run');}},{threshold:[0,.3,.6]}).observe(root);}else{inView=true;}
  go(0);
})();

/* rev 2026-12-14b */

/* Peace of mind: as each promise reaches the middle of the screen it lights
   up, the crimson stage beside it cuts to its photograph with a soft flash,
   the index and the gold meter follow, and the shutter sounds once. */
(function(){
  var r=document.querySelector('[data-pz]');if(!r)return;
  var cs=[].slice.call(r.querySelectorAll('.sx-pz-c')),im=[].slice.call(r.querySelectorAll('.sx-pz-photo img')),
      ix=[].slice.call(r.querySelectorAll('.sx-pz-index a')),num=r.querySelector('[data-pz-num]'),
      fl=r.querySelector('.sx-pz-flash'),cap=r.querySelector('[data-pz-cap]'),mt=r.querySelector('.sx-pz-meter b'),cur=-1,lastSnd=0;
  function pad(n){return (n<10?'0':'')+n;}
  function set(k){
    if(k===cur)return;var first=cur<0;cur=k;
    cs.forEach(function(c,j){c.classList.toggle('is-on',j===k);});
    im.forEach(function(m,j){m.classList.toggle('is-on',j===k);});
    ix.forEach(function(a,j){a.classList.toggle('is-on',j===k);});
    if(num)num.textContent=pad(k+1);
    if(cap&&ix[k]){cap.textContent=ix[k].textContent.replace(/^\s*\d+\s*/,'');cap.classList.remove('is-in');void cap.offsetWidth;cap.classList.add('is-in');}
    if(mt)mt.style.width=((k+1)/cs.length*100)+'%';
    if(!first&&fl&&getComputedStyle(fl.parentNode).display!=='none'){fl.classList.remove('is-go');void fl.offsetWidth;fl.classList.add('is-go');
      var now=Date.now();if(window.SHRSSound&&now-lastSnd>700){lastSnd=now;window.SHRSSound.auto('shutter');}}
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(+e.target.getAttribute('data-k'));});},{rootMargin:'-44% 0px -44% 0px'});
    cs.forEach(function(c){io.observe(c);});
  }
  ix.forEach(function(a,j){a.addEventListener('click',function(e){e.preventDefault();cs[j].scrollIntoView({behavior:'smooth',block:'center'});});});
  set(0);
})();
