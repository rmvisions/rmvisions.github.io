(function(){
  "use strict";
  var header=document.querySelector(".site-header");
  var light=header&&header.classList.contains("is-light");
  function onScroll(){ if(!header||light) return; header.classList.toggle("is-solid",window.scrollY>40); }
  window.addEventListener("scroll",onScroll,{passive:true}); onScroll();

  var btn=document.querySelector(".menu-btn");
  if(btn){
    btn.addEventListener("click",function(){
      var open=document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded",open?"true":"false");
    });
    document.querySelectorAll(".nav a").forEach(function(a){a.addEventListener("click",function(){document.body.classList.remove("nav-open")})});
  }

  // reveal on scroll
  var rv=document.querySelectorAll(".rv");
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -40px 0px"});
    rv.forEach(function(el){io.observe(el)});
  } else rv.forEach(function(el){el.classList.add("in")});

  // sub-nav highlight
  var sub=document.querySelectorAll(".subnav a");
  if(sub.length&&"IntersectionObserver" in window){
    var map={}; sub.forEach(function(a){map[a.getAttribute("href").slice(1)]=a});
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){sub.forEach(function(a){a.classList.remove("on")});var a=map[e.target.id];if(a)a.classList.add("on")}})},{rootMargin:"-45% 0px -50% 0px"});
    Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)so.observe(s)});
  }

  // hero canvas: simulated credit-loss paths converging into a distribution
  var cv=document.getElementById("hero-canvas");
  if(cv&&cv.getContext){
    var ctx=cv.getContext("2d"),W,H,dpr,paths=[],t=0,reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function rnd(){var u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
    function build(){
      dpr=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      paths=[];var n=W<700?55:110,steps=90;
      for(var i=0;i<n;i++){var p=[],y=0;for(var s=0;s<steps;s++){y+=rnd()*0.9+(Math.random()<0.012?-6:0);p.push(y)}paths.push(p)}
    }
    function draw(){
      ctx.clearRect(0,0,W,H);
      var steps=paths[0].length,x0=W*0.08,x1=W*0.80,yc=H*0.42,sc=H/90;
      var prog=reduce?1:Math.min(1,t/240);
      var lim=Math.max(2,Math.floor(steps*prog));
      // grid
      ctx.strokeStyle="rgba(255,255,255,0.045)";ctx.lineWidth=1;
      for(var gx=0;gx<12;gx++){var xx=x0+(x1-x0)*gx/11;ctx.beginPath();ctx.moveTo(xx,0);ctx.lineTo(xx,H);ctx.stroke()}
      var ends=[];
      for(var i=0;i<paths.length;i++){
        var p=paths[i];ctx.beginPath();
        for(var s=0;s<lim;s++){var x=x0+(x1-x0)*s/(steps-1),y=yc-p[s]*sc;if(!s)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
        var tail=p[lim-1]<-9;
        ctx.strokeStyle=tail?"rgba(205,176,122,0.55)":"rgba(160,185,220,0.13)";ctx.lineWidth=tail?1.1:.8;ctx.stroke();
        ends.push(yc-p[lim-1]*sc);
      }
      // distribution at the end
      if(prog>0.98){
        var bins=40,h=new Array(bins).fill(0),top=0,bot=H;
        ends.forEach(function(y){var b=Math.floor((y-top)/(bot-top)*bins);if(b>=0&&b<bins)h[b]++});
        var mx=Math.max.apply(null,h)||1,bw=(bot-top)/bins,xs=x1+14;
        for(var b=0;b<bins;b++){var len=h[b]/mx*W*0.12;ctx.fillStyle=(top+b*bw)>yc+9*sc?"rgba(205,176,122,0.55)":"rgba(160,185,220,0.18)";ctx.fillRect(xs,top+b*bw+1,len,bw-2)}
        ctx.strokeStyle="rgba(205,176,122,0.7)";ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(x0,yc+9*sc);ctx.lineTo(W,yc+9*sc);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle="rgba(205,176,122,0.85)";ctx.font="11px Pretendard, sans-serif";ctx.fillText("CREDIT VaR 99.9%",xs,yc+9*sc-8);
      }
      t++; if(!reduce&&t<260) requestAnimationFrame(draw);
    }
    build();draw();
    var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){build();t=reduce?0:240;draw()},200)});
  }

  // contact form (static site: opens mail client)
  var form=document.getElementById("contact-form");
  if(form){form.addEventListener("submit",function(e){
    e.preventDefault();var f=new FormData(form);
    var body="회사명: "+f.get("company")+"\n성함: "+f.get("name")+"\n연락처: "+f.get("phone")+"\n관심분야: "+f.get("topic")+"\n\n"+f.get("message");
    location.href="mailto:"+form.dataset.to+"?subject="+encodeURIComponent("[RM VISION 문의] "+f.get("topic"))+"&body="+encodeURIComponent(body);
  })}
})();
