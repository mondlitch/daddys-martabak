(function(){
  var S=window.SITE,MENU=window.MENU,CATS=window.CATEGORIES;
  var $=function(id){return document.getElementById(id)};
  var cart={};try{cart=JSON.parse(localStorage.getItem("dm_cart")||"{}")}catch(e){}
  var money=function(n){return "$"+n.toFixed(2)};
  var esc=function(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML};
  var icon=function(name,cls,n){n=n||18;return '<svg class="ic '+(cls||"")+'" width="'+n+'" height="'+n+'" aria-hidden="true"><use href="#i-'+name+'"/></svg>'};
  var filter="all";

  $("announce").textContent=S.announcement||"";
  $("tagline").textContent=S.tagline;$("yr").textContent=new Date().getFullYear();
  $("igHero").href=S.instagram;
  var ia=$("igAbout");ia.href=S.instagram;ia.textContent=S.instagramHandle;

  $("catGrid").innerHTML=CATS.map(function(c){return '<a class="cat" href="#menu" data-cat="'+c.id+'"><div class="badge-ic">'+icon(c.icon+"-art","lg",64)+'</div><h3>'+esc(c.name)+'</h3><small>'+esc(c.alt||"")+'</small><p>'+esc(c.sub)+'</p></a>'}).join("");
  document.querySelectorAll(".cat").forEach(function(a){a.addEventListener("click",function(){filter=a.dataset.cat;renderMenu()})});

  function renderMenu(){
    var f=[{id:"all",name:"All"}].concat(CATS);
    $("filters").innerHTML=f.map(function(c){return '<button class="chip'+(filter===c.id?' on':'')+'" data-f="'+c.id+'">'+esc(c.name)+'</button>'}).join("");
    $("filters").querySelectorAll("button").forEach(function(b){b.onclick=function(){filter=b.dataset.f;renderMenu()}});
    var items=MENU.filter(function(m){return filter==="all"||m.cat===filter});
    $("menuGrid").innerHTML=items.map(function(m){
      var pic=m.img?'<img src="'+esc(m.img)+'" alt="'+esc(m.name)+'" loading="lazy" width="720" height="720">':icon((m.icon||"manis")+"-art","",120);
      return '<article class="card"><div class="pic">'+pic+(m.tag?'<span class="badge">'+esc(m.tag)+'</span>':'')+'</div><div class="body"><h3>'+esc(m.name)+'</h3><p>'+esc(m.desc)+'</p><div class="row"><span class="price">'+money(m.price)+'<small>example</small></span><button class="add" data-id="'+m.id+'">'+icon("plus","line",16)+'Add</button></div></div></article>'}).join("")||"<p>No items.</p>";
    document.querySelectorAll(".add").forEach(function(b){b.onclick=function(){add(b.dataset.id);b.classList.add("done");b.innerHTML=icon("check","line",16)+"Added";setTimeout(function(){b.classList.remove("done");b.innerHTML=icon("plus","line",16)+"Add"},1100)}});
  }
  function save(){localStorage.setItem("dm_cart",JSON.stringify(cart));renderCart()}
  function add(id){cart[id]=(cart[id]||0)+1;save();var b=$("openCart");b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")}
  function lines(){return Object.keys(cart).map(function(id){var m=MENU.filter(function(x){return x.id===id})[0];return m?{m:m,q:cart[id]}:null}).filter(Boolean)}
  function total(){return lines().reduce(function(s,l){return s+l.m.price*l.q},0)}
  function count(){return lines().reduce(function(s,l){return s+l.q},0)}
  function renderCart(){
    var L=lines(),n=count();
    $("cartCount").textContent=n;
    $("cartItems").innerHTML=L.length?L.map(function(l){return '<div class="ci"><div><strong>'+esc(l.m.name)+'</strong><br><small>'+money(l.m.price)+' each</small></div><div class="qty"><button aria-label="Remove one" data-d="-1" data-id="'+l.m.id+'">'+icon("minus","line",16)+'</button><span>'+l.q+'</span><button aria-label="Add one" data-d="1" data-id="'+l.m.id+'">'+icon("plus","line",16)+'</button></div></div>'}).join(""):'<div class="empty">'+icon("pan-art","lg",72)+'<p>Your order is empty.<br>Add a martabak to get started.</p></div>';
    $("cartItems").querySelectorAll("button").forEach(function(b){b.onclick=function(){var id=b.dataset.id;cart[id]+=+b.dataset.d;if(cart[id]<=0)delete cart[id];save()}});
    $("cartTotal").textContent=money(total());
    var st=$("stickyCta");st.hidden=!n;$("stickyText").textContent="View order · "+n+" item"+(n>1?"s":"")+" · "+money(total());
  }
  function openCart(){$("drawer").classList.add("on");$("overlay").classList.add("on");$("drawer").setAttribute("aria-hidden","false");$("closeCart").focus()}
  function closeCart(){$("drawer").classList.remove("on");$("overlay").classList.remove("on");$("drawer").setAttribute("aria-hidden","true")}
  $("openCart").onclick=openCart;$("closeCart").onclick=closeCart;$("overlay").onclick=closeCart;
  $("stickyCta").onclick=function(e){e.preventDefault();openCart()};
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closeCart()});

  var dateEl=$("custDate");
  var minD=new Date(); minD.setDate(minD.getDate()+7);
  var pad=function(n){return (n<10?"0":"")+n};
  dateEl.min=minD.getFullYear()+"-"+pad(minD.getMonth()+1)+"-"+pad(minD.getDate());
  function fmtDate(v){var p=v.split("-");if(p.length!==3)return v;var d=new Date(+p[0],+p[1]-1,+p[2]);return d.toLocaleDateString("en-NZ",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}

  function orderText(){
    var L=lines();
    var t="Hi Daddy's Martabak! I'd like to order:\n"+L.map(function(l){return "- "+l.q+" x "+l.m.name}).join("\n")+"\nEstimated total: "+money(total())+" "+S.currency;
    var n=$("custName").value.trim(),note=$("custNote").value.trim();
    var dt=dateEl.value;if(dt)t+="\nPreferred date: "+fmtDate(dt);
    if(n)t+="\nName: "+n;if(note)t+="\nNotes: "+note;
    return t;
  }
  $("sendIG").onclick=function(){
    if(!lines().length){$("copyMsg").textContent="Add a martabak first";return}
    var t=orderText();
    var done=function(ok){$("copyMsg").textContent=ok?"Order copied! Paste it into the Instagram chat.":"Couldn't auto-copy — please copy your order manually.";window.open(S.instagramDM,"_blank","noopener")};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)})}else done(false);
  };
  if(S.whatsapp){var w=$("sendWA");w.hidden=false;w.onclick=function(){w.href="https://wa.me/"+S.whatsapp+"?text="+encodeURIComponent(orderText())}}

  $("steps").innerHTML=window.HOW_TO_ORDER.map(function(s){return "<li>"+icon(s.icon,s.icon==="ig"?"line":"","56")+"<h3>"+esc(s.title)+"</h3><p>"+esc(s.text)+"</p></li>"}).join("");
  $("faqList").innerHTML=window.FAQ.map(function(f){return "<details><summary>"+esc(f[0])+"</summary><p>"+esc(f[1])+"</p></details>"}).join("");
  $("footLoc").innerHTML=esc(S.location)+(S.hours?"<br>"+esc(S.hours):"");
  var c='<a href="'+S.instagram+'" target="_blank" rel="noopener">'+icon("ig","line")+'Instagram '+esc(S.instagramHandle)+'</a><a href="'+S.facebook+'" target="_blank" rel="noopener">'+icon("fb","line")+'Facebook</a>';
  if(S.whatsapp)c+='<a href="https://wa.me/'+esc(S.whatsapp)+'" target="_blank" rel="noopener">'+icon("wa","line")+'WhatsApp</a>';
  if(S.email)c+='<a href="mailto:'+esc(S.email)+'">'+esc(S.email)+'</a>';
  if(S.phone)c+='<a href="tel:'+esc(S.phone.replace(/\s/g,""))+'">'+esc(S.phone)+'</a>';
  $("contactList").innerHTML=c;
  renderMenu();renderCart();
})();
