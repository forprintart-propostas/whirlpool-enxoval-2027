/* Capítulo "As peças": cada tela abre em Brastemp; a seta (ou o botão) troca para a Consul na mesma tela, e a próxima seta vai à próxima peça.
   Voltando de trás, a tela abre em Consul. #14c abre a tela 14 já em Consul (usado no PDF). Carrega antes do deck.js. */
(function(){
  'use strict';
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const html=document.documentElement,telas=$$('.tela'),pp=telas.filter(t=>t.classList.contains('pp'));
  const h0=location.hash,pedeC=/^#\d+c$/i.test(h0)?parseInt(h0.slice(1),10)-1:-1;
  let ult=-1;

  function heroDe(t,m){return t.querySelector('.pp-hero[data-m="'+m+'"]');}
  function mostraFoto(t,m,k){
    const h=heroDe(t,m),tira=t.querySelector('.pp-tira[data-m="'+m+'"]');if(!h||!tira)return;
    const th=tira.querySelectorAll('.pp-th')[k];if(!th)return;
    tira.querySelectorAll('.pp-th').forEach(b=>b.classList.toggle('on',b===th));
    const im=h.querySelector('img.vis'),src=th.dataset.big,anim=th.classList.contains('pp-v');
    const rot=t.querySelector('.pp-rot');if(rot){rot.textContent=th.dataset.rot;rot.classList.toggle('anim',anim);}
    const leg=t.querySelector('.pp-leg');if(leg)leg.textContent=anim?'':th.dataset.leg;
    if(im.getAttribute('src')===src&&!anim)return;
    im.classList.add('pp-sai');
    setTimeout(()=>{im.src=anim?src+'#'+Date.now():src;im.onload=()=>im.classList.remove('pp-sai');setTimeout(()=>im.classList.remove('pp-sai'),400);},180);
  }
  function marca(t,m,sem){
    if(t.dataset.so&&m!==t.dataset.so)return false;
    t.dataset.marca=m;
    $$('.pp-sw button',t).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.alvo===m)));
    mostraFoto(t,m,0);
    return true;
  }
  pp.forEach(t=>{
    $$('.pp-sw button',t).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();if(t.dataset.marca!==b.dataset.alvo)marca(t,b.dataset.alvo);}));
    $$('.pp-th',t).forEach((b,k,all)=>b.addEventListener('click',e=>{e.stopPropagation();mostraFoto(t,b.dataset.m,[...b.closest('.pp-tira').querySelectorAll('.pp-th')].indexOf(b));}));
    $$('.pp-hero',t).forEach(h=>h.addEventListener('click',e=>{e.stopPropagation();const i=h.querySelector('img.vis'),cx=document.getElementById('cxImg');
      cx.src=i.getAttribute('src').split('#')[0];cx.alt=i.alt||'';document.getElementById('caixa').classList.add('aberta');}));
  });

  /* a seta troca de marca antes de trocar de tela */
  const ativa=()=>telas.find(t=>t.classList.contains('ativa'))||telas.find(t=>t.classList.contains('visivel'));
  const bloqueado=()=>document.getElementById('caixa').classList.contains('aberta')||document.getElementById('sumario').classList.contains('aberto');
  function intercepta(dir,e){
    const t=ativa();if(!t||!t.classList.contains('pp')||t.dataset.so||bloqueado())return;
    if(dir>0&&t.dataset.marca==='pb')marca(t,'pc');else if(dir<0&&t.dataset.marca==='pc')marca(t,'pb');else return;
    e.preventDefault();e.stopImmediatePropagation();
  }
  addEventListener('keydown',e=>{
    if(['ArrowRight','PageDown',' '].includes(e.key))intercepta(1,e);
    else if(['ArrowLeft','PageUp','Backspace'].includes(e.key))intercepta(-1,e);
  },true);
  document.addEventListener('click',e=>{if(e.target.closest('#prox'))intercepta(1,e);else if(e.target.closest('#ant'))intercepta(-1,e);},true);

  /* ao entrar numa peça: vindo de frente abre em Brastemp, vindo de trás abre em Consul */
  const obs=new MutationObserver(ms=>ms.forEach(m=>{
    const t=m.target,i=telas.indexOf(t);
    if(!(t.classList.contains('visivel')||t.classList.contains('ativa'))||t.dataset.entrou==='1')return;
    t.dataset.entrou='1';
    if(t.classList.contains('pp')){
      let mm=(ult>i&&!t.dataset.so)?'pc':'pb';
      if(pedeC===i&&!t.dataset.so){mm='pc';}
      marca(t,mm);
    }
    html.classList.toggle('pp-on',t.classList.contains('pp'));
    ult=i;
  }));
  telas.forEach(t=>{obs.observe(t,{attributes:true,attributeFilter:['class']});
    new MutationObserver(()=>{if(!t.classList.contains('ativa')&&!t.classList.contains('visivel'))t.dataset.entrou='';}).observe(t,{attributes:true,attributeFilter:['class']});});

  /* PDF: uma página por marca (o gerador lê __ppEstados e chama __ppEstado) */
  window.__ppEstados=function(){const t=ativa();return t&&t.classList.contains('pp')&&!t.dataset.so?2:1;};
  window.__ppEstado=function(k){const t=ativa();if(t&&t.classList.contains('pp'))marca(t,k?'pc':'pb');};
})();
