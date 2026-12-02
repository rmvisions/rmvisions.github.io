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

// Gold dust: sparkling gold particles rising from the RM VISION logo and dispersing like mist
(function(){
  "use strict";
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var brands=[].slice.call(document.querySelectorAll(".site-footer .brand"));
  if(!brands.length||!document.createElement("canvas").getContext) return;
  var fx=brands.map(function(b){
    var c=document.createElement("canvas");c.className="gold-dust";c.setAttribute("aria-hidden","true");b.insertBefore(c,b.firstChild);
    return {b:b,c:c,ctx:c.getContext("2d"),ps:[],mist:[],w:0,h:0,dpr:1,acc:0};
  });
  function size(f){
    f.dpr=Math.min(window.devicePixelRatio||1,2);f.w=f.c.clientWidth;f.h=f.c.clientHeight;
    f.c.width=f.w*f.dpr;f.c.height=f.h*f.dpr;f.ctx.setTransform(f.dpr,0,0,f.dpr,0,0);
  }
  function src(f){ // emission box = the logo itself, in canvas coords
    var cr=f.c.getBoundingClientRect(),br=f.b.getBoundingClientRect();
    return {x:br.left-cr.left,y:br.top-cr.top,w:br.width,h:br.height};
  }
  function light(){return false}
  function spawn(f,s){
    var x=s.x+Math.random()*s.w,y=s.y+s.h*(0.55+Math.random()*0.45);
    var big=Math.random()<0.06;
    f.ps.push({x:x,y:y,vx:(Math.random()-.5)*.25,vy:-(.15+Math.random()*.45),r:big?1+Math.random()*.8:.3+Math.random()*.7,
      life:0,max:90+Math.random()*130,tw:Math.random()*6.28,tws:.08+Math.random()*.18,star:big,hue:38+Math.random()*14});
    if(Math.random()<0.18) f.mist.push({x:x,y:y,r:6+Math.random()*10,vx:(Math.random()-.5)*.2,vy:-(.08+Math.random()*.15),life:0,max:160+Math.random()*120});
  }
  function star(ctx,x,y,r,a){
    ctx.save();ctx.globalAlpha=a;ctx.strokeStyle="rgba(255,250,225,1)";ctx.lineWidth=.6;
    ctx.beginPath();ctx.moveTo(x-r*5,y);ctx.lineTo(x+r*5,y);ctx.moveTo(x,y-r*5);ctx.lineTo(x,y+r*5);ctx.stroke();
    ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(x-r*2,y-r*2);ctx.lineTo(x+r*2,y+r*2);ctx.moveTo(x+r*2,y-r*2);ctx.lineTo(x-r*2,y+r*2);ctx.stroke();ctx.restore();
  }
  function frame(){
    fx.forEach(function(f){
      if(!f.w) size(f);
      var ctx=f.ctx,s=src(f),lt=light(f);
      ctx.clearRect(0,0,f.w,f.h);
      f.acc+=s.w/200; while(f.acc>1){spawn(f,s);f.acc--}
      ctx.globalCompositeOperation=lt?"source-over":"lighter";
      for(var i=f.mist.length-1;i>=0;i--){var m=f.mist[i];m.life++;m.x+=m.vx;m.y+=m.vy;m.r+=.08;
        var k=m.life/m.max;if(k>=1){f.mist.splice(i,1);continue}
        var a=Math.sin(Math.PI*k)*.09,g=ctx.createRadialGradient(m.x,m.y,0,m.x,m.y,m.r);
        g.addColorStop(0,"rgba(240,205,130,"+a+")");g.addColorStop(1,"rgba(240,205,130,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,6.283);ctx.fill()}
      for(var j=f.ps.length-1;j>=0;j--){var p=f.ps[j];p.life++;
        p.vx+=(Math.random()-.5)*.03;p.vy*=.995;p.x+=p.vx+Math.sin((p.life+p.tw*20)/28)*.12;p.y+=p.vy;p.tw+=p.tws;
        var t=p.life/p.max;if(t>=1||p.y<-4){f.ps.splice(j,1);continue}
        var fade=t<.15?t/.15:1-(t-.15)/.85,glint=.5+.5*Math.sin(p.tw),a2=fade*glint;
        var rr=p.r*(1+t*.6);
        var g2=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,rr*2.4);
        var onGold=!!f.b.closest(".site-header"),col=onGold?"255,255,240":"255,214,130";
        g2.addColorStop(0,"rgba(255,252,235,"+a2+")");g2.addColorStop(.35,"rgba("+col+","+a2*.8+")");g2.addColorStop(1,"rgba("+col+",0)");
        ctx.fillStyle=g2;ctx.beginPath();ctx.arc(p.x,p.y,rr*2.4,0,6.283);ctx.fill();
        if(p.star&&glint>.9) star(ctx,p.x,p.y,rr,a2*.9);
      }
    });
    requestAnimationFrame(frame);
  }
  window.addEventListener("resize",function(){fx.forEach(function(f){f.w=0})});
  if(!reduce) requestAnimationFrame(frame);
})();

// Header gold mist: radiant particles of mixed sizes flashing as they rise across the whole gold header
(function(){
  "use strict";
  var hd=document.querySelector(".site-header");
  if(!hd||!document.createElement("canvas").getContext) return;
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c=document.createElement("canvas");c.className="header-dust";c.setAttribute("aria-hidden","true");hd.insertBefore(c,hd.firstChild);
  var ctx=c.getContext("2d"),W=0,H=0,ps=[],mist=[],acc=0,brand=hd.querySelector(".brand");
  function size(){var d=Math.min(window.devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
  function bx(){var cr=c.getBoundingClientRect(),br=brand.getBoundingClientRect();return {x:br.left-cr.left,w:br.width}}
  function spawn(b){
    // 45% from around the logo, the rest across the full width
    var x=Math.random()<.22?b.x-30+Math.random()*(b.w+60):Math.random()*W;
    var k=Math.random(),r=k<.62?.4+Math.random()*.9:k<.92?1.3+Math.random()*1.4:2.8+Math.random()*2.2;
    ps.push({x:x,y:H*(.55+Math.random()*.5),vx:(Math.random()-.5)*.35,vy:-(.18+Math.random()*.55)*(r>2.5?.6:1),r:r,
      life:0,max:110+Math.random()*150,tw:Math.random()*6.28,tws:.06+Math.random()*.22,
      flash:0,fl:Math.random()<(r>1.3?.55:.18)});
    if(Math.random()<.16) mist.push({x:x,y:H*(.6+Math.random()*.4),r:14+Math.random()*26,vx:(Math.random()-.5)*.25,vy:-(.06+Math.random()*.14),life:0,max:200+Math.random()*160});
  }
  function flare(x,y,r,a){
    var L=r*7;ctx.save();ctx.globalAlpha=a;
    var g=ctx.createLinearGradient(x-L,y,x+L,y);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,250,1)");g.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=g;ctx.fillRect(x-L,y-.6,L*2,1.2);
    g=ctx.createLinearGradient(x,y-L,x,y+L);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,250,1)");g.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=g;ctx.fillRect(x-.6,y-L,1.2,L*2);
    ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.globalAlpha=a*.55;var l=L*.45;
    ctx.fillStyle="rgba(255,250,230,1)";ctx.fillRect(-l,-.4,l*2,.8);ctx.fillRect(-.4,-l,.8,l*2);ctx.restore();
  }
  function frame(){
    if(!W||c.clientWidth!==W||c.clientHeight!==H) size();
    var b=bx();ctx.clearRect(0,0,W,H);
    acc+=W/260; while(acc>1){spawn(b);acc--}
    ctx.globalCompositeOperation="lighter";
    for(var i=mist.length-1;i>=0;i--){var m=mist[i];m.life++;m.x+=m.vx;m.y+=m.vy;m.r+=.12;
      var k=m.life/m.max;if(k>=1){mist.splice(i,1);continue}
      var a=Math.sin(Math.PI*k)*.08,g=ctx.createRadialGradient(m.x,m.y,0,m.x,m.y,m.r);
      g.addColorStop(0,"rgba(255,246,215,"+a+")");g.addColorStop(.5,"rgba(255,226,150,"+a*.5+")");g.addColorStop(1,"rgba(255,226,150,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,6.283);ctx.fill()}
    for(var j=ps.length-1;j>=0;j--){var p=ps[j];p.life++;
      p.vx+=(Math.random()-.5)*.04;p.vy*=.996;p.x+=p.vx+Math.sin((p.life+p.tw*20)/30)*.15;p.y+=p.vy;p.tw+=p.tws;
      var t=p.life/p.max;if(t>=1||p.y<-10){ps.splice(j,1);continue}
      if(p.fl&&p.flash<=0&&Math.random()<.012) p.flash=1;
      var fade=t<.12?t/.12:1-(t-.12)/.88,glint=.45+.55*Math.pow(.5+.5*Math.sin(p.tw),2);
      var fl=p.flash>0?p.flash:0;p.flash-=.045;
      var a2=Math.min(1,fade*(glint+fl*1.4)),rr=p.r*(1+t*.5)*(1+fl*.8);
      var g2=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,rr*2.6);
      g2.addColorStop(0,"rgba(255,255,250,"+a2+")");g2.addColorStop(.3,"rgba(255,240,190,"+a2*.85+")");g2.addColorStop(1,"rgba(255,215,120,0)");
      ctx.fillStyle=g2;ctx.beginPath();ctx.arc(p.x,p.y,rr*2.6,0,6.283);ctx.fill();
      if(fl>0) flare(p.x,p.y,Math.max(rr,1.4),fade*fl);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// CEO portrait rendered as gold dust: particles gather from rising dust into the face, then glitter
(function(){
  "use strict";
  var box=document.querySelector(".portrait.has-img");if(!box) return;
  if(!document.createElement("canvas").getContext) return;
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var src=new Image();src.src="assets/img/ceo-dust.png";
  src.onload=function(){
    var SW=src.width,SH=src.height,t=document.createElement("canvas");t.width=SW;t.height=SH;
    var tc=t.getContext("2d");tc.drawImage(src,0,0);var d=tc.getImageData(0,0,SW,SH).data;
    // gold-toned base image (keeps the face recognisable under the dust)
    var base=document.createElement("canvas");base.width=SW;base.height=SH;var bc=base.getContext("2d"),bd=bc.createImageData(SW,SH);
    function gold(L){return [40+215*Math.min(1,L*1.2)|0,26+200*L|0,6+130*Math.pow(L,1.6)|0]}
    for(var k=0;k<SW*SH*4;k+=4){var c0=gold(d[k]/255);bd.data[k]=c0[0];bd.data[k+1]=c0[1];bd.data[k+2]=c0[2];bd.data[k+3]=d[k+3]}
    bc.putImageData(bd,0,0);
    var cv=document.createElement("canvas");cv.className="dust-portrait";cv.setAttribute("aria-hidden","true");box.appendChild(cv);box.classList.add("dust-on");
    var ctx=cv.getContext("2d"),still=document.createElement("canvas"),sc=still.getContext("2d");
    var W,H,dpr,P=[],free=[],t0=0,phase=0,GATHER=2800,FADE=1400;
    function build(){
      dpr=Math.min(window.devicePixelRatio||1,2);W=box.clientWidth;H=box.clientHeight;
      cv.width=still.width=W*dpr;cv.height=still.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);sc.setTransform(dpr,0,0,dpr,0,0);
      P=[];var step=W<340?1.5:1.2,sx=SW/W*step,sy=SH/H*step;
      for(var y=0;y<SH;y+=sy)for(var x=0;x<SW;x+=sx){
        var i=((y|0)*SW+(x|0))*4,a=d[i+3]/255;if(a<.3||Math.random()>.5+a*.5)continue;
        var tx=x/SW*W,ty=y/SH*H,L=d[i]/255,c=gold(Math.min(1,L*(.72+Math.random()*.56)));
        P.push({tx:tx,ty:ty,sx:tx+(Math.random()-.5)*W*.7,sy:H+20+Math.random()*H*.7,L:L,c:"rgb("+c[0]+","+c[1]+","+c[2]+")",
          r:step*(.8+Math.random()*.5),dl:Math.random()*.35+(1-ty/H)*.3,ph:Math.random()*6.28});
      }
      // static layer: base + resting dust
      sc.clearRect(0,0,W,H);sc.globalAlpha=.42;sc.drawImage(base,0,0,W,H);sc.globalAlpha=.92;
      for(var j=0;j<P.length;j++){var p=P[j];sc.fillStyle=p.c;sc.fillRect(p.tx-p.r/2,p.ty-p.r/2,p.r,p.r)}sc.globalAlpha=1;
    }
    function ease(x){return x<0?0:x>1?1:1-Math.pow(1-x,3)}
    function frame(now){
      if(!t0)t0=now;var el=reduce?1e9:now-t0;ctx.clearRect(0,0,W,H);
      if(el<GATHER+FADE){ // gathering
        var g=el/GATHER;
        for(var i=0;i<P.length;i++){var p=P[i],e=ease((g-p.dl)/(1-.65));
          ctx.globalAlpha=.35+.65*e;ctx.fillStyle=p.c;ctx.fillRect(p.sx+(p.tx-p.sx)*e-p.r/2,p.sy+(p.ty-p.sy)*e-p.r/2,p.r,p.r)}
        var f=Math.max(0,(el-GATHER)/FADE);if(f>0){ctx.globalAlpha=f;ctx.drawImage(still,0,0,W,H)}ctx.globalAlpha=1;
      } else ctx.drawImage(still,0,0,W,H);
      // glitter: a few hundred grains pulse and flash
      if(el>GATHER*.6){
        ctx.globalCompositeOperation="lighter";var n=Math.min(520,P.length),s=now/1000;
        for(var q=0;q<n;q++){var p2=P[(q*7919)%P.length];if(p2.L<.35)continue;var w=Math.sin(s*2.2+p2.ph*3+q);if(w<.6)continue;
          var a=(w-.6)/.4;ctx.globalAlpha=a*.9;ctx.fillStyle="#fff6d8";var rr=p2.r*(1+a*1.2);ctx.fillRect(p2.tx-rr/2,p2.ty-rr/2,rr,rr);
          if(a>.96&&q%5===0){ctx.globalAlpha=a*.7;ctx.fillRect(p2.tx-rr*4,p2.ty-.4,rr*8,.8);ctx.fillRect(p2.tx-.4,p2.ty-rr*4,.8,rr*8)}}
        // loose dust rising off like mist
        if(free.length<70&&Math.random()<.5){var o=P[(Math.random()*P.length)|0];free.push({x:o.tx,y:o.ty,vx:(Math.random()-.5)*.3,vy:-(.25+Math.random()*.5),l:0,m:90+Math.random()*90,r:.6+Math.random()*1.2})}
        for(var j=free.length-1;j>=0;j--){var fr=free[j];fr.l++;fr.x+=fr.vx;fr.y+=fr.vy;fr.vx+=(Math.random()-.5)*.05;var k2=fr.l/fr.m;if(k2>=1){free.splice(j,1);continue}
          ctx.globalAlpha=(1-k2)*.7;ctx.fillStyle="#ffe7a8";ctx.beginPath();ctx.arc(fr.x,fr.y,fr.r,0,6.283);ctx.fill()}
        ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
      }
      if(!reduce)requestAnimationFrame(frame);
    }
    build();
    var started=false;function go(){if(started)return;started=true;requestAnimationFrame(frame)}
    if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();go()}},{threshold:.25});io.observe(box)}else go();
    var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){if(Math.abs(box.clientWidth-W)>2){build();t0=-1e9}},200)});
  };
})();

// Golden angel flying back and forth just beneath the header, large 3D-shaded wings flapping
(function(){
  "use strict";
  if(document.querySelector(".angel-wm")) return;
  // one wing = three rows of feathers (primaries, secondaries, coverts), each shaded separately for depth
  function feathers(n,len,spread,base,grad){
    var o="";for(var k=0;k<n;k++){var a=(-8-k*spread)*Math.PI/180,l=len*(1-k*.035),w=15+k*.9;
      var x2=100-Math.cos(a)*l,y2=64+Math.sin(a)*l,cx=100-Math.cos(a)*l*.55,cy=64+Math.sin(a)*l*.55;
      var nx=Math.sin(a)*w,ny=Math.cos(a)*w;
      o+='<path fill="url(#'+grad+')" d="M'+base[0]+' '+base[1]+' Q'+(cx+nx).toFixed(1)+' '+(cy+ny).toFixed(1)+' '+x2.toFixed(1)+' '+y2.toFixed(1)+' Q'+(cx-nx*.9).toFixed(1)+' '+(cy-ny*.9).toFixed(1)+' '+base[0]+' '+(base[1]+4)+' Z"/>';}
    return o;}
  function wing(id){return '<g class="aw '+id+'">'+
      feathers(10,112,8,[100,62],"fp")+feathers(8,76,9.5,[100,62],"fs")+feathers(6,44,12,[100,62],"fc")+
      '<path d="M100 60 C88 52 74 48 60 50" fill="none" stroke="rgba(255,250,225,.75)" stroke-width="1.6" stroke-linecap="round"/></g>';}
  var svg='<svg viewBox="-30 -50 240 230" aria-hidden="true"><defs>'+
    '<linearGradient id="fp" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c8"/><stop offset=".5" stop-color="#e2b54c"/><stop offset="1" stop-color="#8c5e12"/></linearGradient>'+
    '<linearGradient id="fs" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8dc"/><stop offset=".55" stop-color="#eec766"/><stop offset="1" stop-color="#a8761c"/></linearGradient>'+
    '<linearGradient id="fc" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f0cf78"/></linearGradient>'+
    '<radialGradient id="ab" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff9e0"/><stop offset=".45" stop-color="#ecc35e"/><stop offset="1" stop-color="#8a5c12"/></radialGradient>'+
    '<radialGradient id="ag"><stop offset="0" stop-color="#ffeaa8" stop-opacity=".6"/><stop offset="1" stop-color="#ffeaa8" stop-opacity="0"/></radialGradient></defs>'+
    '<circle cx="100" cy="80" r="95" fill="url(#ag)"/>'+
    '<g class="aw-back-wrap">'+wing("aw-back")+'</g>'+
    '<g transform="rotate(16 100 80)">'+
      '<ellipse cx="100" cy="25" rx="13" ry="4" fill="none" stroke="#fff0b8" stroke-width="2.4"/>'+
      '<circle cx="100" cy="41" r="10" fill="url(#ab)"/>'+
      '<path fill="url(#ab)" d="M92 53 C87 74 82 100 72 136 C90 128 108 144 130 130 C118 102 113 74 108 53 C103 50 97 50 92 53 Z"/>'+
      '<path d="M97 60 C95 85 92 110 88 134 M103 60 C106 84 110 108 116 130" fill="none" stroke="rgba(120,80,15,.35)" stroke-width="1.1"/>'+
      '<path d="M106 57 C118 63 127 66 136 63" fill="none" stroke="url(#ab)" stroke-width="5.5" stroke-linecap="round"/>'+
    '</g>'+wing("aw-front")+'</svg>';
  var el=document.createElement("div");el.className="angel-wm";el.setAttribute("aria-hidden","true");
  el.innerHTML='<div class="angel-path"><div class="angel-turn"><div class="angel-bob">'+svg+'</div></div></div>';
  document.body.appendChild(el);
  var path=el.querySelector(".angel-path"),turn=el.querySelector(".angel-turn");
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches){path.style.transform="translate(60vw,0)";return}
  var t0=0,PERIOD=60000; // one full left->right->left round trip
  function step(now){
    if(!t0)t0=now;var t=((now-t0)%PERIOD)/PERIOD,W=window.innerWidth,aw=path.offsetWidth;
    var u=t<.5?t*2:2-t*2;                       // ping-pong 0..1..0
    var e=u*u*(3-2*u);                          // ease at the turns
    var x=-aw*.15+e*(W-aw*.7),y=-30+Math.sin(t*Math.PI*6)*18+Math.sin(t*Math.PI*2)*10;
    var dir=Math.cos(t*Math.PI*2)*-1;           // -1 heading right, +1 heading left, crosses 0 at the turns
    var sx=Math.max(-1,Math.min(1,-dir*2.2));     // flips through 0 => looks like a 3D turn
    var sc=.95+.25*Math.sin(t*Math.PI*8);       // grows and shrinks while flying
    path.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) scale("+sc.toFixed(3)+")";
    turn.style.transform="perspective(600px) rotateY("+(sx>=0?0:180)+"deg) scaleX("+Math.max(.08,Math.abs(sx)).toFixed(3)+")";
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();
