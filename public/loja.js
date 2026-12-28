/* ============================================================
   LOJA SETE LÍRIOS — Fases 1 e 2 do plano de elevação
   Prateleira com preço (sem prescrição), carrinho, checkout em
   MODO DEMONSTRAÇÃO, formulário de receita e "Meus pedidos".
   Fórmulas sob prescrição NÃO têm preço nem carrinho aqui:
   elas seguem pelo orçamento com conferência do farmacêutico.
   ============================================================ */
(function(){
'use strict';

/* ==========================================================
   CONFIG — PREÇOS DE DEMONSTRAÇÃO
   Os valores abaixo são PLACEHOLDERS para demonstração.
   Substituir por a tabela oficial de preços da farmácia
   antes de publicar. Nenhum item desta lista exige receita:
   são dermocosméticos e suplementos de prateleira.
   ========================================================== */
var LJ_PRODUTOS=[
  {id:'serum-antissinais', nome:'Sérum antissinais',           forma:'Sérum facial',        tam:'30 ml',       preco:89.90,  img:'/img/pote/serum-antissinais.webp', alt:'Frasco do Sérum antissinais Sete Lírios', desc:'Sérum manipulado com os ativos definidos para o seu tipo de pele, em textura leve e rótulo personalizado.'},
  {id:'espuma-limpeza',    nome:'Espuma de limpeza facial',   forma:'Espuma',              tam:'100 ml',      preco:54.90,  img:'/img/pote/espuma-limpeza.webp', alt:'Frasco da Espuma de limpeza facial Sete Lírios', desc:'Limpeza facial com ativos definidos para pele oleosa, mista ou sensível, preparada sob medida.'},
  {id:'colageno',          nome:'Colágeno hidrolisado',       forma:'Sachê ou cápsulas',   tam:'30 doses',    preco:119.90, img:'/img/pote/colageno.webp', alt:'Pote de Colágeno hidrolisado Sete Lírios', desc:'Peptídeos de colágeno em sachê ou cápsula, sem açúcar, no sabor que você preferir.'},
  {id:'colageno-ii',       nome:'Colágeno tipo II não desnaturado', forma:'Cápsulas',      tam:'30 cápsulas', preco:94.90,  img:'/img/pote/colageno-ii.webp', alt:'Pote de Colágeno tipo II Sete Lírios', desc:'Colágeno tipo II em cápsulas, na apresentação padrão da farmácia.'},
  {id:'creatina',          nome:'Creatina monohidratada',     forma:'Sachê ou cápsulas',   tam:'Dose personalizada', preco:79.90, img:'/img/pote/creatina.webp', alt:'Pote de Creatina monohidratada Sete Lírios', desc:'A farmácia ajusta a forma (sachê ou cápsula) e a quantidade conforme a orientação do seu nutricionista ou médico.'},
  {id:'vitamina-c-zinco',  nome:'Vitamina C + zinco',         forma:'Cápsulas',            tam:'60 cápsulas', preco:64.90,  img:'/img/pote/vitamina-c-zinco.webp', alt:'Pote de Vitamina C + zinco Sete Lírios', desc:'Vitamina C e zinco em cápsulas, na apresentação padrão da farmácia.'}
];

/* ==========================================================
   CONFIG — ENTREGA EM FRANCA/SP (valores de DEMONSTRAÇÃO)
   ========================================================== */
var LJ_ENTREGA=[
  {zona:'retirada', rotulo:'Retirada na loja — Av. Brasil, 815', taxa:0,    bairros:[]},
  {zona:'centro',   rotulo:'Centro e bairros próximos',          taxa:6.00, bairros:['Centro','Vila Aparecida','Cidade Nova','São Joaquim','Estação','Vila Nicácio','Jardim Consolação','São José']},
  {zona:'demais',   rotulo:'Demais bairros de Franca',           taxa:10.00,bairros:['Jardim Aeroporto','Parque Vicente Leporace','Jardim Paulistano','Vila Santos Dumont','Jardim Planalto','Jardim Noêmia','Parque Moema','Residencial Baldassari']}
];

var LJ_WA='5516992440470';
var LJ_CART_KEY='sl_loja_cart', LJ_ORD_KEY='sl_loja_orders', LJ_ENT_KEY='sl_loja_entrega';
var BRL=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(id){return document.getElementById(id)}
function prod(id){for(var i=0;i<LJ_PRODUTOS.length;i++)if(LJ_PRODUTOS[i].id===id)return LJ_PRODUTOS[i];return null}
function zonaInfo(z){for(var i=0;i<LJ_ENTREGA.length;i++)if(LJ_ENTREGA[i].zona===z)return LJ_ENTREGA[i];return LJ_ENTREGA[0]}

/* ---------------- estado (localStorage) ---------------- */
function load(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def}catch(e){return def}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var cart=load(LJ_CART_KEY,{});                 /* {produtoId: qtd} */
var entrega=load(LJ_ENT_KEY,{zona:'retirada',bairro:''});
if(!LJ_ENTREGA.some(function(z){return z.zona===entrega.zona}))entrega={zona:'retirada',bairro:''};
if(typeof entrega.bairro!=='string')entrega.bairro='';
function orders(){return load(LJ_ORD_KEY,[])}
function cartCount(){var n=0;for(var k in cart)n+=cart[k];return n}
function subtotal(){var s=0;for(var k in cart){var p=prod(k);if(p)s+=p.preco*cart[k]}return s}
function taxa(){return zonaInfo(entrega.zona).taxa}
function total(){return subtotal()+taxa()}

/* ---------------- markup das seções (espelho do index.html,
   usado para remontar após o roteador do app.js re-renderizar) ---------------- */
var SECTIONS_HTML=
 '<section class="band" id="loja" style="padding-top:0"><div class="wrap rv"><div class="shead"><h2>Loja Sete Lírios</h2>'+
 '<p class="lj-sub">Produtos de prateleira, sem receita: dermocosméticos e suplementos com preço, para comprar aqui no site e retirar na loja ou receber em Franca. As fórmulas sob prescrição continuam pelo orçamento, sem preço no site, na seção Envie sua receita.</p></div>'+
 '<div class="lj-grid" id="lj-grid"></div>'+
 '<p class="lj-note">Loja em fase de lançamento: valores e taxas serão confirmados pela farmácia na ativação.</p>'+
 '</div></section>'+
 '<section class="band" id="enviar-receita" style="padding-top:0"><div class="wrap rv"><div class="shead"><h2>Envie sua receita</h2>'+
 '<p class="lj-sub">Fórmula sob prescrição não tem preço no site: você envia a receita, o farmacêutico confere e responde com o orçamento, sem custo e sem compromisso.</p></div>'+
 '<form class="lj-rx lj-f" id="lj-rxform" novalidate>'+
 '<div class="lj-err" id="lj-rxerr" role="alert"></div>'+
 '<label>Seu nome *<input type="text" name="nome" autocomplete="name" required></label>'+
 '<label>Seu WhatsApp *<input type="tel" name="whats" autocomplete="tel" inputmode="tel" placeholder="(16) 90000-0000" required></label>'+
 '<label>E-mail <span>(opcional)</span><input type="email" name="email" autocomplete="email"></label>'+
 '<label>Foto ou PDF da receita<input type="file" name="receita" accept="image/*,.pdf"></label>'+
 '<p class="lj-hint">A foto da receita é enviada dentro da conversa do WhatsApp, na etapa seguinte — ela não fica salva neste site. Ao continuar, o WhatsApp abre com um resumo dos seus dados; basta anexar a foto da receita na conversa e enviar. Sua receita é usada só para o orçamento e o preparo. Não compartilhamos seus dados.</p>'+
 '<label>Observações <span>(opcional)</span><textarea name="obs" placeholder="Ex.: fórmula para 60 cápsulas, retirar na loja…"></textarea></label>'+
 '<label class="lj-lgpd"><input type="checkbox" name="lgpd" required><span>Autorizo a Sete Lírios a usar meus dados e a imagem da receita apenas para preparar o orçamento, conforme a <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>. *</span></label>'+
 '<button class="btn dark" type="submit">Enviar pelo WhatsApp</button>'+
 '</form></div></section>'+
 '<section class="band" id="meus-pedidos" style="padding-top:0"><div class="wrap rv"><div class="shead"><h2>Meus pedidos</h2>'+
 '<p class="lj-sub">Pedidos feitos nesta loja, salvos neste aparelho. Para repetir um pedido, toque em “Pedir de novo”.</p></div>'+
 '<div class="lj-orders" id="lj-orders"></div>'+
 '</div></section>';

function mountSections(){
  var view=$('view'); if(!view) return;
  if(!$('loja')){
    var faq=$('duvidas');
    if(faq){var tmp=document.createElement('div');tmp.innerHTML=SECTIONS_HTML;
      while(tmp.firstChild)faq.parentNode.insertBefore(tmp.firstChild,faq);}
  }
  renderProducts(); renderOrders();
  if(window.SLReveal){SLReveal.scan();setTimeout(SLReveal.force,1200)}
}

/* ---------------- produtos ---------------- */
function renderProducts(){
  var g=$('lj-grid'); if(!g)return;
  g.innerHTML=LJ_PRODUTOS.map(function(p){
    return '<article class="lj-card"><div class="lj-ph"><img src="'+p.img.replace('.webp','-240.webp')+'" srcset="'+p.img.replace('.webp','-240.webp')+' 240w, '+p.img+' 480w" sizes="(min-width:820px) 350px, 45vw" alt="'+esc(p.alt||p.nome)+'" width="480" height="600" loading="lazy" decoding="async"></div>'+
    '<div class="lj-bd"><span class="lj-meta">'+esc(p.forma)+' · '+esc(p.tam)+'</span><h3>'+esc(p.nome)+'</h3>'+
    '<p class="lj-desc">'+esc(p.desc)+'</p>'+
    '<div class="lj-pr"><b>'+BRL.format(p.preco)+'</b><span>Pix, cartão ou dinheiro · preço de demonstração</span></div>'+
    '<button class="btn lj-add" type="button" data-lj-add="'+p.id+'">Adicionar ao carrinho</button></div></article>';
  }).join('');
}

/* ---------------- pedidos ---------------- */
function renderOrders(){
  var box=$('lj-orders'); if(!box)return;
  var list=orders();
  if(!list.length){box.innerHTML='<p class="lj-empty">Você ainda não fez pedidos por aqui.</p>';return}
  box.innerHTML=list.slice().reverse().map(function(o){
    var itens=o.itens.map(function(i){return '<li>'+i.qtd+' × '+esc(i.nome)+' — '+BRL.format(i.preco*i.qtd)+'</li>'}).join('');
    return '<article class="lj-order"><header><b>Pedido '+esc(o.numero)+'</b><span>'+esc(o.dataTxt)+' · '+esc(o.pagamento)+'</span></header>'+
    '<ul>'+itens+'</ul>'+
    '<p style="font-size:14px;color:var(--mut)">'+esc(o.entregaTxt)+'</p>'+
    '<div class="lj-ot"><b>'+BRL.format(o.total)+'</b><button class="btn lj-mini" type="button" data-lj-reorder="'+esc(o.numero)+'">Pedir de novo</button></div></article>';
  }).join('');
}

/* ---------------- carrinho: interface ---------------- */
function ensureChrome(){
  if($('lj-fab'))return;
  var fab=document.createElement('button');
  fab.className='lj-fab'; fab.id='lj-fab'; fab.type='button';
  fab.setAttribute('aria-label','Abrir carrinho da loja');
  fab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 8H6"/></svg><span class="lj-badge" id="lj-badge">0</span>';
  document.body.appendChild(fab);

  var bar=document.createElement('button');
  bar.className='lj-bar'; bar.id='lj-bar'; bar.type='button';
  bar.setAttribute('aria-label','Ver carrinho da loja');
  bar.innerHTML='<span id="lj-bar-t">Ver carrinho</span><b id="lj-bar-v"></b>';
  document.body.appendChild(bar);

  var ovl=document.createElement('div'); ovl.className='lj-ovl'; ovl.id='lj-ovl'; document.body.appendChild(ovl);

  var dr=document.createElement('aside');
  dr.className='lj-drawer'; dr.id='lj-drawer'; dr.setAttribute('aria-label','Carrinho da loja');
  dr.innerHTML='<header><b>Seu carrinho</b><button class="lj-x" type="button" data-lj-close aria-label="Fechar carrinho">×</button></header>'+
   '<div class="lj-items" id="lj-items"></div>'+
   '<div class="lj-foot" id="lj-foot"></div>';
  document.body.appendChild(dr);

  var md=document.createElement('div');
  md.className='lj-modal'; md.id='lj-modal'; md.setAttribute('role','dialog'); md.setAttribute('aria-modal','true'); md.setAttribute('aria-label','Finalizar compra');
  md.innerHTML='<div class="lj-box" id="lj-box"></div>';
  document.body.appendChild(md);
}
function paintBar(){var b=$('lj-bar');if(!b)return;var n=cartCount();b.classList.toggle('on',n>0);document.body.classList.toggle('lj-hasbar',n>0);
  if(n>0){var t=$('lj-bar-t'),v=$('lj-bar-v');if(t)t.textContent='Ver carrinho · '+n+(n>1?' itens':' item');if(v)v.textContent=BRL.format(total())}}
function paintBadge(){paintBar();var b=$('lj-badge');if(!b)return;var n=cartCount();b.textContent=n;b.classList.toggle('on',n>0)}
function entregaOptions(sel){
  return LJ_ENTREGA.map(function(z){
    if(!z.bairros.length)return '<option value="'+z.zona+'" data-zona="'+z.zona+'"'+(sel===z.zona&&!entrega.bairro?' selected':'')+'>'+esc(z.rotulo)+' — grátis</option>';
    return '<optgroup label="'+esc(z.rotulo)+' — '+BRL.format(z.taxa)+'">'+
      z.bairros.map(function(b){return '<option value="'+esc(b)+'" data-zona="'+z.zona+'"'+(entrega.bairro===b?' selected':'')+'>'+esc(b)+'</option>'}).join('')+'</optgroup>';
  }).join('');
}
function renderCart(){
  paintBadge();
  var box=$('lj-items'), foot=$('lj-foot'); if(!box||!foot)return;
  var ids=Object.keys(cart).filter(function(k){return prod(k)&&cart[k]>0});
  if(!ids.length){
    box.innerHTML='<img class="lj-cimg" src="/img/loja-real-480.webp" alt="Interior da farmácia Sete Lírios" loading="lazy"><p class="lj-cempty">Seu carrinho está vazio.<br>Veja os produtos da <a href="#loja" data-lj-close>Loja Sete Lírios</a>.</p>';
    foot.innerHTML=''; return;
  }
  box.innerHTML=ids.map(function(id){var p=prod(id);
    return '<div class="lj-item"><img src="'+p.img.replace('.webp','-240.webp')+'" alt="" width="240" height="300" loading="lazy" decoding="async">'+
    '<div><h4>'+esc(p.nome)+'</h4><span class="lj-ip">'+BRL.format(p.preco)+'</span><br>'+
    '<span class="lj-qty"><button type="button" data-lj-dec="'+id+'" aria-label="Diminuir">−</button><b>'+cart[id]+'</b><button type="button" data-lj-inc="'+id+'" aria-label="Aumentar">+</button></span> '+
    '<button class="lj-rm" type="button" data-lj-rm="'+id+'">remover</button></div>'+
    '<b>'+BRL.format(p.preco*cart[id])+'</b></div>';
  }).join('');
  foot.innerHTML=
   '<label>Entrega em Franca ou retirada<select id="lj-entrega-sel">'+entregaOptions(entrega.zona)+'</select></label>'+
   '<div class="lj-row"><span>Subtotal</span><b>'+BRL.format(subtotal())+'</b></div>'+
   '<div class="lj-row"><span>Entrega</span><b>'+(taxa()?BRL.format(taxa()):'Grátis')+'</b></div>'+
   '<div class="lj-row tot"><span>Total</span><span>'+BRL.format(total())+'</span></div>'+
   '<button class="btn" type="button" id="lj-checkout">Finalizar compra</button>'+
   '<p style="font-size:12.5px;color:var(--mut);text-align:center">Taxas de entrega de demonstração.</p>';
}
function openCart(){ensureChrome();renderCart();$('lj-drawer').classList.add('on');$('lj-ovl').classList.add('on');document.body.classList.add('lj-lock')}
function closeCart(){var d=$('lj-drawer'),o=$('lj-ovl');if(d)d.classList.remove('on');if(o)o.classList.remove('on');document.body.classList.remove('lj-lock')}
function addToCart(id,qtd){if(!prod(id))return;cart[id]=(cart[id]||0)+(qtd||1);if(cart[id]<=0)delete cart[id];save(LJ_CART_KEY,cart);renderCart()}
function setEntrega(zona,bairro){entrega={zona:zona,bairro:bairro||''};save(LJ_ENT_KEY,entrega);renderCart()}

/* ---------------- checkout (demonstração) ---------------- */
function checkoutHTML(){
  return '<h3>Finalizar compra</h3>'+
  '<div class="lj-demo"><b>Ambiente de demonstração</b> — nenhum pagamento real é processado. O pagamento oficial entra com a conta Mercado Pago da farmácia. Quando ativado, o pagamento é processado pela plataforma oficial (Mercado Pago), com Pix e cartão tokenizado.</div>'+
  '<form class="lj-ck" id="lj-ckform" novalidate>'+
  '<div class="lj-err" id="lj-ckerr" role="alert"></div>'+
  '<fieldset><legend>Seus dados</legend>'+
  '<label>Nome completo *<input type="text" name="nome" autocomplete="name" required></label>'+
  '<label>WhatsApp *<input type="tel" name="whats" autocomplete="tel" inputmode="tel" placeholder="(16) 90000-0000" required></label></fieldset>'+
  '<fieldset><legend>Entrega</legend>'+
  '<label>Bairro em Franca ou retirada<select name="entrega" id="lj-ck-entrega">'+entregaOptions(entrega.zona)+'</select></label>'+
  '<div id="lj-ck-addr"><label>Endereço e número *<input type="text" name="endereco" autocomplete="street-address"></label>'+
  '<label>Complemento <span>(opcional)</span><input type="text" name="compl"></label></div>'+
  '<p class="lj-eta" id="lj-ck-eta" role="status"></p></fieldset>'+
  '<fieldset><legend>Pagamento</legend>'+
  '<div class="lj-pay"><label><input type="radio" name="pag" value="Pix" checked> Pix</label>'+
  '<label><input type="radio" name="pag" value="Cartão"> Cartão</label></div>'+
  '<div id="lj-pix"></div><div id="lj-card" style="display:none"></div></fieldset>'+
  '<div class="lj-sum" id="lj-ck-sum"></div>'+
  '<button class="btn" type="submit" style="width:100%">Confirmar pedido (demonstração)</button>'+
  '<button class="btn dark" type="button" data-lj-closemodal style="width:100%">Continuar comprando</button>'+
  '</form>';
}
function pixHTML(){
  var payload='00020101021226780014BR.GOV.BCB.PIX0136demo-sete-lirios-franca-sp52040000530398654'+
    (total().toFixed(2).replace('.','').padStart(10,'0'))+'5802BR5913SETE LIRIOS M6009FRANCA SP62290525DEMO'+Date.now()+'6304DEMO';
  return '<div class="lj-pixbox"><div class="lj-qr" aria-hidden="true"><span>QR CODE DEMONSTRAÇÃO</span></div>'+
  '<p style="font-size:14px;color:var(--mut)">Na loja oficial, aqui aparece o QR Code Pix gerado pela conta da farmácia.</p>'+
  '<div class="lj-payload" id="lj-payload">'+esc(payload)+'</div>'+
  '<button class="btn lj-mini" type="button" id="lj-copypix">Copiar código Pix (demonstração)</button></div>';
}
function cardHTML(){
  return '<div style="display:grid;gap:12px">'+
  '<label>Número do cartão *<input type="text" name="cardnum" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" maxlength="23"></label>'+
  '<label>Nome impresso no cartão *<input type="text" name="cardname" autocomplete="cc-name"></label>'+
  '<div class="lj-2col"><label>Validade (MM/AA) *<input type="text" name="cardexp" inputmode="numeric" placeholder="MM/AA" maxlength="5"></label>'+
  '<label>CVV *<input type="text" name="cardcvv" inputmode="numeric" placeholder="123" maxlength="4"></label></div>'+
  '<p class="lj-hint">Neste site, o número do cartão nunca é salvo nem registrado: na loja oficial ele é tokenizado pelo Mercado Pago antes de qualquer envio.</p></div>';
}
function etaTxt(){
  if(entrega.zona==='retirada')return 'Pronto para retirada conforme o preparo da sua fórmula.';
  var h=+new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',hour:'numeric',hour12:false}).format(new Date())%24;
  return h<15?'Previsão: hoje, até o fim do expediente — pedidos confirmados antes das 15h saem no mesmo dia.':'Previsão: amanhã de manhã — pedidos confirmados a partir das 15h.';
}
function paintEta(){var e=$('lj-ck-eta');if(e)e.textContent=etaTxt()}
function paintCkSum(){
  var s=$('lj-ck-sum'); if(!s)return;
  s.innerHTML='<div class="lj-row"><span>Subtotal</span><b>'+BRL.format(subtotal())+'</b></div>'+
   '<div class="lj-row"><span>Entrega</span><b>'+(taxa()?BRL.format(taxa()):'Grátis')+'</b></div>'+
   '<div class="lj-row tot"><span>Total</span><span>'+BRL.format(total())+'</span></div>';
}
function syncCkAddr(){var a=$('lj-ck-addr');if(a)a.style.display=entrega.zona==='retirada'?'none':'grid'}
function openCheckout(){
  if(!cartCount())return;
  ensureChrome(); closeCart();
  $('lj-box').innerHTML=checkoutHTML();
  $('lj-modal').classList.add('on'); document.body.classList.add('lj-lock');
  $('lj-pix').innerHTML=pixHTML(); $('lj-card').innerHTML=cardHTML();
  paintCkSum(); syncCkAddr(); paintEta();
}
function closeModal(){var m=$('lj-modal');if(m)m.classList.remove('on');document.body.classList.remove('lj-lock')}
function luhn(n){var s=0,alt=false;for(var i=n.length-1;i>=0;i--){var d=+n[i];if(alt){d*=2;if(d>9)d-=9}s+=d;alt=!alt}return n.length>=13&&s%10===0}
function ckError(msg){var e=$('lj-ckerr');if(e){e.textContent=msg;e.classList.add('on');e.scrollIntoView({block:'center',behavior:'smooth'})}return false}
function confirmOrder(form){
  var fd=new FormData(form);
  var nome=(fd.get('nome')||'').toString().trim();
  var whats=(fd.get('whats')||'').toString().replace(/\D/g,'');
  if(nome.length<3)return ckError('Informe seu nome completo.');
  if(whats.length<10)return ckError('Informe um WhatsApp válido com DDD.');
  if(entrega.zona!=='retirada'){
    if(!entrega.bairro)return ckError('Escolha o bairro de entrega.');
    if(!(fd.get('endereco')||'').toString().trim())return ckError('Informe o endereço e o número para a entrega.');
  }
  var pag=fd.get('pag')||'Pix', pagTxt=pag;
  if(pag==='Cartão'){
    var num=(fd.get('cardnum')||'').toString().replace(/\D/g,'');
    var exp=(fd.get('cardexp')||'').toString();
    var cvv=(fd.get('cardcvv')||'').toString().replace(/\D/g,'');
    if(!luhn(num))return ckError('Número de cartão inválido. Confira e tente de novo.');
    var m=exp.match(/^(\d{2})\/(\d{2})$/);
    if(!m||+m[1]<1||+m[1]>12)return ckError('Validade do cartão inválida (MM/AA).');
    var venc=new Date(2000+(+m[2]),+m[1],0,23,59,59);
    if(venc<new Date())return ckError('Cartão vencido. Confira a validade.');
    if(cvv.length<3)return ckError('CVV inválido.');
    pagTxt='Cartão tokenizado (demonstração) final '+num.slice(-4)+' — nenhum dado do cartão foi salvo';
  }
  var list=orders(), numero='';
  do{numero='SL-'+(1000+Math.floor(Math.random()*9000))}while(list.some(function(o){return o.numero===numero}));
  var itens=Object.keys(cart).filter(function(k){return prod(k)&&cart[k]>0}).map(function(k){var p=prod(k);return{id:k,nome:p.nome,qtd:cart[k],preco:p.preco}});
  var zi=zonaInfo(entrega.zona);
  var entregaTxt=entrega.zona==='retirada'?'Retirada na loja — Av. Brasil, 815, Franca/SP':
    'Entrega em Franca — '+entrega.bairro+' ('+zi.rotulo+'): '+(fd.get('endereco')||'').toString().trim()+(fd.get('compl')?', '+(fd.get('compl')).toString().trim():'');
  var order={numero:numero,data:new Date().toISOString(),dataTxt:new Date().toLocaleString('pt-BR'),
    itens:itens,subtotal:subtotal(),taxa:taxa(),total:total(),pagamento:pagTxt,entregaTxt:entregaTxt,
    cliente:{nome:nome,whats:whats}};
  list.push(order); save(LJ_ORD_KEY,list);
  cart={}; save(LJ_CART_KEY,cart); renderCart(); renderOrders();
  var linhas=itens.map(function(i){return '• '+i.qtd+' × '+i.nome+' — '+BRL.format(i.preco*i.qtd)}).join('\n');
  var msg='Olá! Fiz o pedido '+numero+' pelo site da Sete Lírios (demonstração):\n'+linhas+
    '\nSubtotal: '+BRL.format(order.subtotal)+'\nEntrega: '+(order.taxa?BRL.format(order.taxa):'Grátis')+
    '\nTotal: '+BRL.format(order.total)+'\n'+entregaTxt+'\nPagamento: '+pag+'\nNome: '+nome;
  $('lj-box').innerHTML='<div class="lj-ok"><span class="lj-okn">Pedido '+numero+' confirmado</span>'+
   '<div class="lj-demo" style="text-align:left"><b>Ambiente de demonstração</b> — nenhum pagamento real é processado. O pagamento oficial entra com a conta Mercado Pago da farmácia.</div>'+
   '<ul>'+itens.map(function(i){return '<li>'+i.qtd+' × '+esc(i.nome)+' — '+BRL.format(i.preco*i.qtd)+'</li>'}).join('')+'</ul>'+
   '<p>'+esc(entregaTxt)+'<br>Pagamento: '+esc(pagTxt)+'<br><b>Total: '+BRL.format(order.total)+'</b></p>'+
   '<a class="btn" href="https://wa.me/'+LJ_WA+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Enviar pedido no WhatsApp da farmácia</a>'+
   '<button class="btn dark" type="button" data-lj-closemodal>Voltar à loja</button></div>';
  $('lj-box').scrollIntoView({block:'start'});
  return false;
}

/* ---------------- formulário de receita ---------------- */
function rxSubmit(form){
  var fd=new FormData(form);
  var err=$('lj-rxerr');
  function fail(msg){if(err){err.textContent=msg;err.classList.add('on');err.scrollIntoView({block:'center',behavior:'smooth'})}return false}
  var nome=(fd.get('nome')||'').toString().trim();
  var whats=(fd.get('whats')||'').toString().replace(/\D/g,'');
  var email=(fd.get('email')||'').toString().trim();
  var obs=(fd.get('obs')||'').toString().trim();
  var file=form.querySelector('input[name=receita]').files[0];
  if(nome.length<3)return fail('Informe seu nome completo.');
  if(whats.length<10)return fail('Informe um WhatsApp válido com DDD.');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail('E-mail inválido. Confira ou deixe em branco.');
  if(!fd.get('lgpd'))return fail('É preciso autorizar o uso dos dados para preparar o orçamento.');
  if(err)err.classList.remove('on');
  var msg='Olá! Vim pelo site da Sete Lírios e quero um orçamento da minha receita.\nNome: '+nome+
    '\nWhatsApp: '+(fd.get('whats')||'').toString().trim()+
    (email?'\nE-mail: '+email:'')+
    (file?'\nReceita anexada: '+file.name+' (vou enviar a foto aqui na conversa)':'\nVou enviar a foto da receita aqui na conversa.')+
    (obs?'\nObservações: '+obs:'');
  window.open('https://wa.me/'+LJ_WA+'?text='+encodeURIComponent(msg),'_blank','noopener');
  return false;
}

/* ---------------- eventos (delegação) ---------------- */
document.addEventListener('click',function(ev){
  var anc=ev.target.closest?ev.target.closest('a[href="#loja"],a[href="#enviar-receita"],a[href="#meus-pedidos"]'):null;
  if(anc){var dest=$(anc.getAttribute('href').slice(1));if(dest){ev.preventDefault();closeCart();dest.scrollIntoView({behavior:'smooth',block:'start'});return}}
  var t=ev.target.closest('[data-lj-add],[data-lj-inc],[data-lj-dec],[data-lj-rm],[data-lj-reorder],[data-lj-close],[data-lj-closemodal],#lj-fab,#lj-bar,#lj-ovl,#lj-checkout,#lj-copypix');
  if(!t)return;
  if(t.id==='lj-fab'||t.id==='lj-bar'){openCart();return}
  if(t.id==='lj-ovl'||t.hasAttribute('data-lj-close')){closeCart();return}
  if(t.hasAttribute('data-lj-closemodal')){closeModal();return}
  if(t.hasAttribute('data-lj-add')){addToCart(t.getAttribute('data-lj-add'),1);openCart();return}
  if(t.hasAttribute('data-lj-inc')){addToCart(t.getAttribute('data-lj-inc'),1);return}
  if(t.hasAttribute('data-lj-dec')){addToCart(t.getAttribute('data-lj-dec'),-1);return}
  if(t.hasAttribute('data-lj-rm')){delete cart[t.getAttribute('data-lj-rm')];save(LJ_CART_KEY,cart);renderCart();return}
  if(t.hasAttribute('data-lj-reorder')){
    var num=t.getAttribute('data-lj-reorder');
    var o=orders().find(function(x){return x.numero===num});
    if(o){o.itens.forEach(function(i){if(prod(i.id))cart[i.id]=(cart[i.id]||0)+i.qtd});save(LJ_CART_KEY,cart);renderCart();openCart()}
    return;
  }
  if(t.id==='lj-checkout'){openCheckout();return}
  if(t.id==='lj-copypix'){
    var p=$('lj-payload');
    if(p&&navigator.clipboard)navigator.clipboard.writeText(p.textContent).then(function(){t.textContent='Código copiado (demonstração)'});
    return;
  }
});
document.addEventListener('change',function(ev){
  var t=ev.target;
  if(t.id==='lj-entrega-sel'||t.id==='lj-ck-entrega'){
    var opt=t.options[t.selectedIndex];
    var zona=opt?opt.getAttribute('data-zona'):'retirada';
    var bairro=(zona&&zona!=='retirada'&&t.value!==zona)?t.value:'';
    setEntrega(zona||'retirada',bairro);
    if(t.id==='lj-ck-entrega'){paintCkSum();syncCkAddr();paintEta()}
    return;
  }
  if(t.name==='pag'){
    var isPix=t.value==='Pix';
    var px=$('lj-pix'),cd=$('lj-card');
    if(px)px.style.display=isPix?'block':'none';
    if(cd)cd.style.display=isPix?'none':'block';
    return;
  }
  if(t.name==='cardnum'){t.value=t.value.replace(/\D/g,'').slice(0,19).replace(/(\d{4})(?=\d)/g,'$1 ');return}
  if(t.name==='cardexp'){
    var v=t.value.replace(/\D/g,'').slice(0,4);
    t.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v; return;
  }
});
document.addEventListener('submit',function(ev){
  if(ev.target.id==='lj-rxform'){ev.preventDefault();rxSubmit(ev.target)}
  else if(ev.target.id==='lj-ckform'){ev.preventDefault();confirmOrder(ev.target)}
});
document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'){closeCart();closeModal()}
});

/* ---------------- boot + resiliência ao roteador do app.js ---------------- */
function boot(){ensureChrome();mountSections();paintBadge()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.addEventListener('hashchange',function(){setTimeout(mountSections,60)});
var viewEl=$('view');
if(viewEl&&window.MutationObserver){
  var mo=new MutationObserver(function(){if(!$('loja')&&$('duvidas'))mountSections()});
  mo.observe(viewEl,{childList:true});
}
})();
