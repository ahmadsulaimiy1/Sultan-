/* Gallery lightbox: opens a photograph full size; arrows, swipe and Escape. */
(function(){
  var lb=document.querySelector('.sx-lb');if(!lb)return;
  var btns=[].slice.call(document.querySelectorAll('.sx-gal-open'));if(!btns.length)return;
  var rtl=document.documentElement.dir==='rtl',i=0,last=null;
  lb.innerHTML='<button type="button" class="lb-x" aria-label="'+lb.dataset.close+'">&times;</button>'+
    '<button type="button" class="lb-p" aria-label="'+lb.dataset.prev+'">'+(rtl?'&rarr;':'&larr;')+'</button>'+
    '<figure><img alt=""><figcaption></figcaption></figure>'+
    '<button type="button" class="lb-n" aria-label="'+lb.dataset.next+'">'+(rtl?'&larr;':'&rarr;')+'</button>';
  var img=lb.querySelector('img'),cap=lb.querySelector('figcaption');
  function show(n){i=(n+btns.length)%btns.length;var b=btns[i],src=b.querySelector('img');
    img.src=b.dataset.full;img.alt=src?src.alt:'';cap.textContent=b.getAttribute('aria-label')||'';}
  function open(n){last=document.activeElement;show(n);lb.hidden=false;document.body.style.overflow='hidden';lb.querySelector('.lb-x').focus();}
  function close(){lb.hidden=true;document.body.style.overflow='';if(last)last.focus();}
  btns.forEach(function(b,n){b.addEventListener('click',function(){open(n);});});
  lb.querySelector('.lb-x').addEventListener('click',close);
  lb.querySelector('.lb-p').addEventListener('click',function(){show(i-1);});
  lb.querySelector('.lb-n').addEventListener('click',function(){show(i+1);});
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;
    if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(rtl?i+1:i-1);else if(e.key==='ArrowRight')show(rtl?i-1:i+1);});
  var x0=null;lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  lb.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show((d<0)!==rtl?i+1:i-1);x0=null;});
})();
