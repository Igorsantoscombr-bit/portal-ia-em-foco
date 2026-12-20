/* IA em Foco — interações do portal (sem dependências) */
(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* Menu mobile */
var btn=$("#menuBtn"),menu=$("#menuPrincipal");
if(btn&&menu){btn.addEventListener("click",function(){
  var aberto=menu.classList.toggle("aberto");
  btn.setAttribute("aria-expanded",aberto?"true":"false");
  btn.textContent=aberto?"✕":"☰";
});}

/* Voltar ao topo */
var topo=$("#voltarTopo");
if(topo){
  window.addEventListener("scroll",function(){
    topo.classList.toggle("mostrar",window.scrollY>650);
  },{passive:true});
  topo.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
}

/* Revelar ao rolar */
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(entradas){
    entradas.forEach(function(e){if(e.isIntersecting){e.target.classList.add("visivel");io.unobserve(e.target)}});
  },{threshold:.12});
  $$(".reveal").forEach(function(el){io.observe(el)});
}else{$$(".reveal").forEach(function(el){el.classList.add("visivel")})}

/* Busca + filtro por categoria (páginas de listagem) */
var grade=$("[data-grade]");
if(grade){
  var cards=$$(".card",grade),campo=$("#buscaPagina"),vazio=$("#semResultado"),filtros=$$(".filtro");
  var categoriaAtual="Todas";
  function normalizar(t){return (t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
  function aplicar(){
    var termo=campo?normalizar(campo.value.trim()):"";
    var visiveis=0;
    cards.forEach(function(card){
      var okCat=categoriaAtual==="Todas"||card.getAttribute("data-cat")===categoriaAtual;
      var okBusca=!termo||normalizar(card.getAttribute("data-busca")).indexOf(termo)>-1;
      var mostrar=okCat&&okBusca;
      card.style.display=mostrar?"":"none";
      if(mostrar)visiveis++;
    });
    if(vazio)vazio.style.display=visiveis?"none":"block";
    var contador=$("#contadorResultados");
    if(contador)contador.textContent=visiveis+(visiveis===1?" matéria encontrada":" matérias encontradas");
  }
  filtros.forEach(function(f){
    f.addEventListener("click",function(){
      filtros.forEach(function(x){x.classList.remove("ativo")});
      f.classList.add("ativo");
      categoriaAtual=f.getAttribute("data-filtro");
      aplicar();
    });
  });
  if(campo){
    campo.addEventListener("input",aplicar);
    var params=new URLSearchParams(window.location.search);
    var q=params.get("q");
    if(q){campo.value=q;}
  }
  aplicar();
}

/* Formulários (newsletter, contato, aviso Radar CCA) — validação no cliente.
   Sem backend nesta versão estática: registra localmente e orienta o próximo passo. */
function validarEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)}
function ligarFormulario(id,msgId,sucesso){
  var form=document.getElementById(id);if(!form)return;
  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    var msg=document.getElementById(msgId);
    var email=form.querySelector('input[type="email"]');
    var consent=form.querySelector('input[type="checkbox"]');
    function mostrar(texto,ok){if(msg){msg.textContent=texto;msg.className="form-msg "+(ok?"ok":"erro")}}
    if(email&&!validarEmail(email.value.trim())){mostrar("Confira o e-mail digitado, por favor.",false);email.focus();return}
    if(consent&&!consent.checked){mostrar("É preciso concordar com a política de privacidade para continuar.",false);consent.focus();return}
    try{
      var chave="iaemfoco_"+id;
      var lista=JSON.parse(localStorage.getItem(chave)||"[]");
      lista.push({email:email?email.value.trim():"",data:new Date().toISOString()});
      localStorage.setItem(chave,JSON.stringify(lista));
    }catch(e){}
    mostrar(sucesso,true);
    form.reset();
  });
}
ligarFormulario("newsForm","newsMsg","Inscrição registrada neste aparelho. Quando a newsletter entrar no ar, você será avisado neste e-mail.");
ligarFormulario("contatoForm","contatoMsg","Mensagem registrada neste aparelho. Para falar agora, use o e-mail de contato do portal.");
ligarFormulario("radarForm","radarMsg","Aviso registrado neste aparelho. Você será chamado quando o Radar CCA abrir as primeiras avaliações.");

/* Compartilhar (artigos) */
$$("[data-compartilhar]").forEach(function(b){
  b.addEventListener("click",function(){
    var url=window.location.href,titulo=document.title;
    if(navigator.share){navigator.share({title:titulo,url:url}).catch(function(){})}
    else if(navigator.clipboard){
      navigator.clipboard.writeText(url).then(function(){
        var antes=b.textContent;b.textContent="Link copiado ✓";
        setTimeout(function(){b.textContent=antes},2200);
      });
    }
  });
});

/* Ano automático no rodapé */
$$("[data-ano]").forEach(function(el){el.textContent=new Date().getFullYear()});

/* Ticker: pausa ao passar o mouse (acessibilidade) */
var ticker=$("#tickerTrack");
if(ticker){ticker.addEventListener("mouseenter",function(){ticker.style.animationPlayState="paused"})}
})();

/* ===== Camada futurista 3D: tilt, parallax, transição de página ===== */
(function(){
"use strict";
var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var ponteiroFino=window.matchMedia("(hover:hover) and (pointer:fine)").matches;
/* Ticker infinito: duplica o conteúdo uma vez */
var track=document.getElementById("tickerTrack");
if(track&&!reduz){track.innerHTML+=track.innerHTML;}
/* Parallax 3D do hero (mouse) */
if(ponteiroFino&&!reduz){
  document.querySelectorAll(".hero,.tec-hero").forEach(function(hero){
    var raf=null;
    hero.addEventListener("pointermove",function(ev){
      var r=hero.getBoundingClientRect();
      var px=((ev.clientX-r.left)/r.width-.5)*2, py=((ev.clientY-r.top)/r.height-.5)*2;
      if(raf)cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){hero.style.setProperty("--px",px.toFixed(3));hero.style.setProperty("--py",py.toFixed(3));});
    });
    hero.addEventListener("pointerleave",function(){hero.style.setProperty("--px",0);hero.style.setProperty("--py",0);});
  });
  /* Tilt 3D + brilho holográfico nos cards */
  document.querySelectorAll(".card,.editoria-card,.ferramenta,.modulo,.tutorial,.frente").forEach(function(el){
    var raf=null;
    el.addEventListener("pointermove",function(ev){
      var r=el.getBoundingClientRect();
      var x=(ev.clientX-r.left)/r.width, y=(ev.clientY-r.top)/r.height;
      if(raf)cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){
        el.style.setProperty("--ry",((x-.5)*11).toFixed(2)+"deg");
        el.style.setProperty("--rx",((.5-y)*9).toFixed(2)+"deg");
        el.style.setProperty("--mx",(x*100).toFixed(1)+"%");
        el.style.setProperty("--my",(y*100).toFixed(1)+"%");
      });
    });
    el.addEventListener("pointerleave",function(){
      el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg");
    });
  });
}
/* Reveal em cascata com perspectiva */
if(!reduz&&"IntersectionObserver" in window){
  var alvos=[];
  document.querySelectorAll(".card,.editoria-card,.ferramenta,.modulo,.tutorial,.frente,.painel").forEach(function(el){
    if(!el.classList.contains("reveal")){el.classList.add("reveal");alvos.push(el);}
  });
  var io2=new IntersectionObserver(function(entradas){
    entradas.forEach(function(e){
      if(e.isIntersecting){
        var irmaos=e.target.parentElement?Array.prototype.indexOf.call(e.target.parentElement.children,e.target):0;
        e.target.style.setProperty("--d",Math.min(irmaos%4,3)*0.09+"s");
        e.target.classList.add("visivel");io2.unobserve(e.target);
      }
    });
  },{threshold:.08,rootMargin:"0px 0px -4% 0px"});
  alvos.forEach(function(el){io2.observe(el)});
  /* segurança: nada fica invisível se algo falhar */
  setTimeout(function(){alvos.forEach(function(el){el.classList.add("visivel")})},3500);
}
/* Transição suave entre páginas (fallback; View Transitions quando houver) */
if(!reduz){
  document.addEventListener("click",function(ev){
    var a=ev.target.closest?ev.target.closest("a"):null;
    if(!a)return;
    var href=a.getAttribute("href")||"";
    if(!href||href.charAt(0)==="#"||href.indexOf("http")===0||href.indexOf("mailto:")===0||a.target==="_blank")return;
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
    ev.preventDefault();
    document.body.classList.add("saindo");
    setTimeout(function(){window.location.href=href;},240);
  });
  window.addEventListener("pageshow",function(){document.body.classList.remove("saindo");});
}
})();

/* ===== Fundo 3D contínuo: partículas e rede de dados ===== */
(function(){
"use strict";
var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduz)return;
var canvas=document.createElement("canvas");
canvas.id="fundo3d";canvas.setAttribute("aria-hidden","true");
document.body.insertBefore(canvas,document.body.firstChild);
var ctx=canvas.getContext("2d");
var W=0,H=0,pontos=[],raf=null,rodando=true;
var mobile=window.innerWidth<720;
var N=mobile?34:72; /* leve no celular */
function dimensionar(){
  var dpr=Math.min(window.devicePixelRatio||1,1.5);
  W=window.innerWidth;H=window.innerHeight;
  canvas.width=W*dpr;canvas.height=H*dpr;
  canvas.style.width=W+"px";canvas.style.height=H+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function semear(){
  pontos=[];
  for(var i=0;i<N;i++){
    var z=.35+Math.random()*.65; /* profundidade: longe = menor e mais lento */
    pontos.push({x:Math.random()*W,y:Math.random()*H,z:z,
      vx:(Math.random()-.5)*.28*z,vy:(Math.random()-.5)*.20*z-.05*z,r:1+2.2*z});
  }
}
var mx=.5,my=.5,scrollY0=window.scrollY;
window.addEventListener("pointermove",function(e){mx=e.clientX/W;my=e.clientY/H},{passive:true});
function desenhar(){
  if(!rodando)return;
  ctx.clearRect(0,0,W,H);
  var ox=(mx-.5)*26,oy=(my-.5)*18+(window.scrollY-scrollY0)*.02;
  var i,j,p,q,dx,dy,d;
  for(i=0;i<pontos.length;i++){
    p=pontos[i];p.x+=p.vx;p.y+=p.vy;
    if(p.x<-20)p.x=W+20;if(p.x>W+20)p.x=-20;
    if(p.y<-20)p.y=H+20;if(p.y>H+20)p.y=-20;
  }
  ctx.lineWidth=1;
  for(i=0;i<pontos.length;i++){
    p=pontos[i];
    for(j=i+1;j<pontos.length;j++){
      q=pontos[j];dx=p.x-q.x;dy=p.y-q.y;d=dx*dx+dy*dy;
      if(d<15000){
        ctx.strokeStyle="rgba(0,212,255,"+(0.16*(1-d/15000)*Math.min(p.z,q.z)).toFixed(3)+")";
        ctx.beginPath();
        ctx.moveTo(p.x+ox*p.z,p.y+oy*p.z);
        ctx.lineTo(q.x+ox*q.z,q.y+oy*q.z);
        ctx.stroke();
      }
    }
  }
  for(i=0;i<pontos.length;i++){
    p=pontos[i];
    ctx.fillStyle="rgba(140,230,255,"+(0.35+0.5*p.z).toFixed(2)+")";
    ctx.beginPath();
    ctx.arc(p.x+ox*p.z,p.y+oy*p.z,p.r,0,6.2832);
    ctx.fill();
  }
  raf=requestAnimationFrame(desenhar);
}
function iniciar(){dimensionar();semear();if(raf)cancelAnimationFrame(raf);rodando=true;desenhar();}
var espera=null;
window.addEventListener("resize",function(){clearTimeout(espera);espera=setTimeout(iniciar,220)},{passive:true});
document.addEventListener("visibilitychange",function(){
  if(document.hidden){rodando=false;if(raf)cancelAnimationFrame(raf);}
  else if(!rodando){rodando=true;desenhar();}
});
iniciar();
})();

/* ===== Carrossel de banners 3D do hero (aleatório + automático) ===== */
(function(){
"use strict";
var caixa=document.getElementById("heroBanners");
if(!caixa)return;
var banners=Array.prototype.slice.call(caixa.querySelectorAll("[data-banner]"));
var pontos=Array.prototype.slice.call(caixa.querySelectorAll("[data-banner-go]"));
if(banners.length<2)return;
var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ordem aleatória a cada visita: começa num banner sorteado e embaralha a sequência */
var ordem=banners.map(function(_,i){return i});
for(var i=ordem.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=ordem[i];ordem[i]=ordem[j];ordem[j]=t;}
var pos=0,atual=ordem[0],timer=null,pausado=false;
function mostrar(idx){
  banners.forEach(function(b,k){
    var ativo=k===idx;
    if(b.classList.contains("ativo")&&!ativo){
      b.classList.remove("ativo");b.classList.add("saindo");
      setTimeout(function(){b.classList.remove("saindo")},900);
    }
    if(ativo){b.classList.remove("saindo");b.classList.add("ativo");}
    b.setAttribute("aria-hidden",ativo?"false":"true");
    b.querySelectorAll("a,button").forEach(function(el){
      if(ativo)el.removeAttribute("tabindex");else el.setAttribute("tabindex","-1");
    });
  });
  pontos.forEach(function(p,k){p.classList.toggle("ativo",k===idx)});
  atual=idx;
}
function proximo(){
  pos=(pos+1)%ordem.length;
  if(pos===0){ /* reembaralha a cada volta, sem repetir o atual de imediato */
    for(var i=ordem.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=ordem[i];ordem[i]=ordem[j];ordem[j]=t;}
    if(ordem[0]===atual&&ordem.length>1){var u=ordem[0];ordem[0]=ordem[1];ordem[1]=u;}
  }
  mostrar(ordem[pos]);
}
function anterior(){pos=(pos-1+ordem.length)%ordem.length;mostrar(ordem[pos]);}
function agendar(){
  if(reduz||pausado)return;
  clearTimeout(timer);timer=setTimeout(function(){proximo();agendar();},4600);
}
function parar(){clearTimeout(timer);timer=null;}
mostrar(atual);agendar();
caixa.querySelector("[data-banner-next]").addEventListener("click",function(){proximo();agendar();});
caixa.querySelector("[data-banner-prev]").addEventListener("click",function(){anterior();agendar();});
pontos.forEach(function(p){
  p.addEventListener("click",function(){
    var idx=parseInt(p.getAttribute("data-banner-go"),10);
    pos=ordem.indexOf(idx);mostrar(idx);agendar();
  });
});
/* pausa no hover, no foco (teclado) e com a aba oculta; retoma depois */
caixa.addEventListener("pointerenter",function(){pausado=true;parar();});
caixa.addEventListener("pointerleave",function(){pausado=false;agendar();});
caixa.addEventListener("focusin",function(){pausado=true;parar();});
caixa.addEventListener("focusout",function(){pausado=false;agendar();});
document.addEventListener("visibilitychange",function(){
  if(document.hidden)parar();else agendar();
});
/* deslize no celular */
var x0=null;
caixa.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});
caixa.addEventListener("touchend",function(e){
  if(x0===null)return;
  var dx=e.changedTouches[0].clientX-x0;x0=null;
  if(Math.abs(dx)>42){if(dx<0)proximo();else anterior();agendar();}
},{passive:true});
})();

/* ===== Partículas/rede viva dentro dos banners (só no banner ativo) ===== */
(function(){
"use strict";
var caixa=document.getElementById("heroBanners");
if(!caixa)return;
if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var telas=Array.prototype.slice.call(caixa.querySelectorAll(".banner-particulas"));
if(!telas.length)return;
var movel=window.innerWidth<720;
var N=movel?16:30, raf=null, rodando=false, atual=null, pontos=[];
function preparar(cv){
  var r=cv.parentElement.getBoundingClientRect();
  var dpr=Math.min(window.devicePixelRatio||1,1.5);
  cv.width=Math.max(2,Math.round(r.width*dpr));cv.height=Math.max(2,Math.round(r.height*dpr));
  pontos=[];
  for(var i=0;i<N;i++)pontos.push({x:Math.random()*cv.width,y:Math.random()*cv.height,
    vx:(Math.random()-.5)*.55*dpr,vy:(Math.random()-.5)*.42*dpr,
    r:(Math.random()*1.7+.8)*dpr,z:Math.random()*.7+.3});
  return cv;
}
function desenhar(){
  if(!rodando||!atual)return;
  var ctx=atual.getContext("2d"),W=atual.width,H=atual.height;
  ctx.clearRect(0,0,W,H);
  var alcance=(movel?74:104)*(Math.min(window.devicePixelRatio||1,1.5));
  for(var i=0;i<pontos.length;i++){
    var p=pontos[i];p.x+=p.vx*p.z;p.y+=p.vy*p.z;
    if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
    p.x=Math.max(0,Math.min(W,p.x));p.y=Math.max(0,Math.min(H,p.y));
    for(var j=i+1;j<pontos.length;j++){
      var q=pontos[j],dx=p.x-q.x,dy=p.y-q.y,d2=dx*dx+dy*dy;
      if(d2<alcance*alcance){
        ctx.strokeStyle="rgba(90,220,255,"+(0.30*(1-Math.sqrt(d2)/alcance)).toFixed(3)+")";
        ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
      }
    }
    ctx.fillStyle="rgba(190,245,255,"+(0.45+0.5*p.z).toFixed(3)+")";
    ctx.shadowColor="rgba(0,212,255,.9)";ctx.shadowBlur=7*p.z;
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  raf=requestAnimationFrame(desenhar);
}
function ativar(){
  var ativo=caixa.querySelector(".banner3d.ativo .banner-particulas");
  if(ativo&&ativo!==atual){atual=preparar(ativo);}
  if(!rodando&&!document.hidden){rodando=true;desenhar();}
}
new MutationObserver(ativar).observe(caixa,{subtree:true,attributes:true,attributeFilter:["class"]});
document.addEventListener("visibilitychange",function(){
  if(document.hidden){rodando=false;if(raf)cancelAnimationFrame(raf);}
  else ativar();
});
var espera=null;
window.addEventListener("resize",function(){clearTimeout(espera);espera=setTimeout(function(){movel=window.innerWidth<720;N=movel?16:30;if(atual)preparar(atual);},220);},{passive:true});
ativar();
})();

// Banner vivo: respeita reduced-motion e economia de dados
(function(){var v=document.querySelector(".hero-video");if(!v)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection&&navigator.connection.saveData)){v.removeAttribute("autoplay");v.pause();}document.addEventListener("visibilitychange",function(){if(document.hidden)v.pause();else if(!matchMedia("(prefers-reduced-motion: reduce)").matches)v.play().catch(function(){});});})();
