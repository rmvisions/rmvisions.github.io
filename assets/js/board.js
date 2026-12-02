(function(){
  "use strict";
  var root=document.getElementById("board-app"); if(!root) return;
  var listEl=document.getElementById("board-list"),pager=document.getElementById("board-pager"),view=document.getElementById("board-view"),listWrap=document.getElementById("board-listwrap");
  var tabs=root.querySelectorAll(".tabs button"),q=document.getElementById("board-q");
  var posts=[],cat="all",term="",page=1,PER=10;
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function filtered(){return posts.filter(function(p){return (cat==="all"||p.category===cat)&&(!term||(p.title+" "+p.body).toLowerCase().indexOf(term)>-1)})}
  function render(){
    var rows=filtered(),pins=rows.filter(function(p){return p.pinned}),rest=rows.filter(function(p){return !p.pinned});
    var pages=Math.max(1,Math.ceil(rest.length/PER)); if(page>pages)page=pages;
    var slice=rest.slice((page-1)*PER,page*PER);
    if(!rows.length){listEl.innerHTML='<tr><td colspan="4" class="empty">검색 결과가 없습니다.</td></tr>';pager.innerHTML="";return}
    var html="";
    (page===1?pins:[]).concat(slice).forEach(function(p){
      html+='<tr class="'+(p.pinned?"pin":"")+'"><td class="no">'+(p.pinned?"공지":p.id)+'</td><td class="ttl"><a href="#post-'+p.id+'"><span class="cat">'+esc(p.category)+'</span>'+esc(p.title)+'</a></td><td class="dt">'+esc(p.date)+'</td><td class="vw">'+(p.views||0)+'</td></tr>';
    });
    listEl.innerHTML=html;
    var ph="";for(var i=1;i<=pages;i++)ph+='<button type="button" class="'+(i===page?"on":"")+'" data-p="'+i+'">'+i+'</button>';
    pager.innerHTML=pages>1?ph:"";
  }
  function show(id){
    var p=posts.filter(function(x){return String(x.id)===String(id)})[0];
    if(!p){view.hidden=true;listWrap.hidden=false;return}
    var idx=posts.indexOf(p),prev=posts[idx+1],next=posts[idx-1];
    view.innerHTML='<article class="post"><div class="post-head"><span class="board"><span class="cat">'+esc(p.category)+'</span></span><h2>'+esc(p.title)+'</h2><div class="post-meta"><span>'+esc(p.author||"RM VISION")+'</span><span>'+esc(p.date)+'</span><span>조회 '+(p.views||0)+'</span></div></div><div class="post-body">'+p.body+'</div><div class="post-nav"><a class="btn btn-line" href="#list">목록으로</a><span style="display:flex;gap:10px">'+(prev?'<a class="btn btn-line" href="#post-'+prev.id+'">이전 글</a>':'')+(next?'<a class="btn btn-line" href="#post-'+next.id+'">다음 글</a>':'')+'</span></div></article>';
    listWrap.hidden=true;view.hidden=false;window.scrollTo({top:root.offsetTop-90,behavior:"smooth"});
  }
  function route(){var m=location.hash.match(/^#post-(\d+)/);if(m)show(m[1]);else{view.hidden=true;listWrap.hidden=false}}
  tabs.forEach(function(b){b.addEventListener("click",function(){tabs.forEach(function(x){x.classList.remove("on")});b.classList.add("on");cat=b.dataset.cat;page=1;if(location.hash)history.replaceState(null,"",location.pathname);route();render()})});
  document.getElementById("board-search").addEventListener("submit",function(e){e.preventDefault();term=q.value.trim().toLowerCase();page=1;render()});
  pager.addEventListener("click",function(e){var b=e.target.closest("button");if(b){page=+b.dataset.p;render()}});
  window.addEventListener("hashchange",route);
  fetch("assets/data/board.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){
    posts=d.posts.sort(function(a,b){return b.id-a.id});render();route();
  }).catch(function(){listEl.innerHTML='<tr><td colspan="4" class="empty">게시글을 불러오지 못했습니다.</td></tr>'});
})();
