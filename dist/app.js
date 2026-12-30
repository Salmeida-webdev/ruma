import {renderModuleCatalog,moduleGroups} from './modules.js?v=2';
const API=['localhost','127.0.0.1'].includes(location.hostname)?'/api':'https://ruma-api-netlify.treinador-jhonysmariani-941.workers.dev';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(Number(n||0)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const cents=n=>Math.round(Number(String(n||0).replace(',','.'))*100);
const date=s=>s?new Date(s.replace(' ','T')+(s.endsWith('Z')?'':'Z')).toLocaleDateString('pt-BR'):'—';
const paths={
 home:'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',grid:'M3 3h8v8H3z M15 3h6v8h-6z M3 15h8v6H3z M15 15h6v6h-6z',
 box:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 5 9-5 M12 12v9 M8 5l9 5',
 cart:'M2 4h3l3 12h11l3-9H6 M9 20h.1 M18 20h.1',
 chart:'M3 20h18 M6 16V9 M12 16V4 M18 16v-5',users:'M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M21 21v-2a5 5 0 0 0-3-4',
 wallet:'M3 6h16a2 2 0 0 1 2 2v13H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13 M21 11h-6v5h6 M17 13.5h.1',
 tag:'M3 4h8l10 10-8 8L3 12z M7 8h.1',truck:'M2 5h13v13H2z M15 9h4l3 4v4h-7 M7 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M18 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
 scan:'M3 8V3h5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M7 8v8 M10 8v8 M14 8v8 M17 8v8',
 store:'M3 10l2-7h14l2 7 M3 10v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0v-2z M5 15v6h14v-6 M9 21v-6h6v6',
 bell:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z M10 20h4',
 spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
 settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2l2 3 4-1 2 3-2 3 3 3-2 4-4-1-3 5-3-4-4 1-2-4 3-3-2-4 3-3z',
 menu:'M3 6h18 M3 12h18 M3 18h18',search:'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14 M15 15l6 6',
 plus:'M12 4v16 M4 12h16',check:'M4 12l5 5L20 6',close:'M5 5l14 14 M19 5L5 19',
 print:'M6 9V3h12v6 M6 17H3v-7h18v7h-3 M6 14h12v7H6z',
 download:'M12 3v13 M7 10l5 5 5-5 M4 17v4h16v-4',clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M12 6v6l4 3',
 target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10 M12 12h.1',
 swap:'M3 8h16l-4-4 M21 16H5l4 4',file:'M5 2h10l5 5v15H5z M14 2v6h6 M8 12h9 M8 16h9'
};
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[k]||paths.file)+'"/></svg>';
const photo=i=>'<div class="photo"><img loading="lazy" decoding="async" alt="Fotografia de mercadoria" src="./media/produto-'+String(Math.max(0,Math.min(15,Number(i)||0))).padStart(2,'0')+'.webp"></div>';
const scene=i=>'<div class="scene"><img loading="lazy" decoding="async" alt="'+['Atendimento no caixa','Conferência no estoque','Análise de compras','Conferência financeira'][i]+'" src="./media/operacao-'+i+'.webp"></div>';
const roles={plataforma:'Administrador SaaS',proprietario:'Proprietário',gerente:'Gerente',vendedor:'Vendedor',caixa:'Operador de caixa',estoquista:'Estoquista',comprador:'Comprador',financeiro:'Financeiro',cliente:'Cliente'};
const sections=[
 ['Visão geral',[['dashboard','Visão geral','grid']]],
 ['Comércio',[['catalog','Catálogo','store'],['products','Produtos','box'],['pos','Frente de caixa','cart'],['previews','Pré-vendas','file'],['quotes','Orçamentos','file'],['reservations','Reservas','tag'],['returns','Trocas e devoluções','swap'],['clients','Clientes','users'],['promotions','Campanhas','tag']]],
 ['Operação',[['stock','Estoque','box'],['inventory','Inventário','scan'],['transfers','Transferências','truck'],['suppliers','Fornecedores','store'],['purchases','Compras','file'],['labels','Etiquetas','tag']]],
 ['Gestão',[['cash','Caixa','wallet'],['receivables','A receber','wallet'],['payables','A pagar','wallet'],['credits','Créditos da loja','tag'],['commissions','Comissões','chart'],['goals','Metas','target'],['reports','Relatórios','chart'],['settings','Configurações','settings'],['notifications','Notificações','bell'],['assistant','Assistente','spark']]]
];
const names=Object.fromEntries(sections.flatMap(s=>s[1].map(([k,n])=>[k,n])));
const descriptions={
 products:'Cadastros, variações, preços e publicação de mercadorias.',
 catalog:'Consulte preços, variações e disponibilidade por unidade.',
 stock:'Acompanhe saldos disponíveis e níveis de reposição por unidade.',
 inventory:'Registre contagens e acompanhe a aprovação de divergências.',
 transfers:'Controle o envio e o recebimento entre unidades.',
 purchases:'Registre pedidos e confirme o recebimento de mercadorias.',
 suppliers:'Organize os contatos dos fornecedores da loja.',
 labels:'Prepare etiquetas com códigos de barras para impressão.',
 clients:'Consulte os cadastros e contatos dos clientes.',
 pos:'Monte a venda, registre pagamentos e emita o comprovante.',
 previews:'Prepare itens e recupere atendimentos no caixa.',
 quotes:'Registre e consulte propostas comerciais.',
 reservations:'Acompanhe reservas e sua conversão em vendas.',
 returns:'Consulte as ocorrências de troca e devolução.',
 promotions:'Organize campanhas de desconto e acompanhe sua situação.',
 cash:'Controle a abertura, os movimentos e o fechamento do caixa.',
 receivables:'Acompanhe os valores a receber e suas liquidações.',
 payables:'Organize despesas, vencimentos e pagamentos.',
 credits:'Consulte créditos disponíveis para clientes.',
 commissions:'Acompanhe os lançamentos de comissão da equipe.',
 goals:'Consulte os objetivos comerciais cadastrados.',
 reports:'Analise os registros por período e unidade.',
 settings:'Personalize a empresa e gerencie unidades e funcionários.',
 notifications:'Consulte avisos e marque notificações como lidas.',
 assistant:'Faça consultas aos registros disponíveis para seu perfil.'
};
let S={token:localStorage.getItem('ruma_token'),data:null,page:'landing',unit:null,cart:[],filter:'',category:'',install:null,menu:false};
let timer;
function toast(m){const t=$('#toast');t.textContent=m;t.className='show';clearTimeout(timer);timer=setTimeout(()=>t.className='',3500)}
async function api(path,body,token=S.token,signal){
 const r=await fetch(API+path,{signal:signal||AbortSignal.timeout(25000),method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const v=await r.json();if(!r.ok)throw Object.assign(Error(v.error||'Falha na operação'),{status:r.status});return v;
}
async function refresh(){S.data=await api('/state'+(S.unit?'?unit='+encodeURIComponent(S.unit):''));S.unit=S.data.unit;
 if(['estoquista','vendedor'].includes(S.data.role)){let d=S.data;localStorage.setItem('ruma_offline_state',JSON.stringify({...d,records:[],sales:[],movements:[],summary:null,account:null,products:d.products.map(({cost,...p})=>p)}))}
}
function permitted(k){const p=S.data?.permissions||[];return p.includes('*')||p.includes(k)}
function pages(){if(S.data?.role==='cliente')return ['store','catalog','myaccount','reservations','notifications','assistant'];return ['store',...(S.data.role==='plataforma'?['platform']:[]),...sections.flatMap(x=>x[1].map(y=>y[0])).filter(k=>k==='dashboard'||k==='catalog'||k==='assistant'||k==='pos'&&permitted('sales')||k==='stock'&&permitted('stock')||k==='reports'&&permitted('reports')||permitted(k))]}
function logo(){return '<img class="brand" src="./ruma-logo.png" alt="Ruma">'}
function footer(){return '<footer class="footer"><span>Ambiente demonstrativo</span><strong>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</strong></footer>'}
const roleDescriptions={
 plataforma:'Empresas, planos e administração da plataforma',
 proprietario:'Resultados, unidades e decisões do negócio',
 gerente:'Equipe, metas e operação da loja',
 vendedor:'Atendimento, catálogo e pré-vendas',
 caixa:'Pagamentos, vendas e fechamento',
 estoquista:'Inventário, entradas e transferências',
 comprador:'Fornecedores e pedidos de compra',
 financeiro:'Recebíveis, despesas e resultados',
 cliente:'Vitrine, reservas e acompanhamento'
};
function journeyContent(k){
 const items={
  venda:[0,'Frente de caixa','Selecione a variação, registre o pagamento e acompanhe a baixa de estoque.','Produto','Pagamento','Comprovante'],
  estoque:[1,'Inventário','Confira o saldo físico, registre divergências e acompanhe a aprovação.','Contagem','Conferência','Ajuste'],
  compra:[2,'Compras','Registre o pedido e confirme o recebimento para atualizar o estoque.','Pedido','Recebimento','Entrada'],
  financeiro:[3,'Financeiro','Consulte contas, movimentos de caixa e resultados por período.','Lançamento','Liquidação','Relatório']
 };
 const [i,title,description,...steps]=items[k]||items.venda;
 return '<div class="journey-copy"><h3>'+title+'</h3><p>'+description+'</p><div class="journey-steps">'+steps.map((s,j)=>'<span><small>0'+(j+1)+'</small>'+s+'</span>').join('')+'</div></div>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-journey]');if(!b)return;
 document.querySelectorAll('[data-journey]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 $('#journey-content').innerHTML=journeyContent(b.dataset.journey);
});
function landing(){
 S.page='landing';
 const capabilities=[
 ['Vendas e atendimento','PDV, pré-vendas e reservas'],
 ['Estoque por unidade','Variações, inventário e transferências'],
 ['Compras e fornecedores','Pedidos e recebimentos'],
 ['Gestão financeira','Caixa, contas e indicadores']
 ];
 $('#app').innerHTML='<header class="top landing-top"><a class="brand-link" href="#inicio" aria-label="Ruma, início">'+logo()+'</a><nav><a href="#solucoes">Soluções</a><a href="#modulos">Módulos</a><a href="#fluxos">Fluxos</a><button class="btn secondary optional" data-action="install">Instalar aplicativo</button><button class="btn" data-action="login">Entrar na loja</button></nav></header>'+
 '<main class="landing-main" id="inicio"><section class="hero"><div class="hero-copy"><div class="eyebrow">Gestão integrada de varejo</div><h1>O varejo em <em>movimento.</em></h1><p>Conecte vendas, estoque, compras e financeiro em uma plataforma para suas lojas.</p><div class="actions"><button class="btn" data-action="profiles">Explorar painel</button><a class="btn secondary" href="#solucoes">Ver soluções</a><button class="btn secondary" data-action="install">Baixar / instalar PWA</button></div></div>'+
 '<div class="hero-visual"><img src="./media/loja.webp" alt="Loja contemporânea com expositores em azul e terracota" fetchpriority="high"></div></section>'+
 '<div class="landing-strip"><span><b>Multiempresa</b> Gestão por empresa</span><span><b>Multiunidade</b> Saldos por loja</span><span><b>PDV integrado</b> Venda e estoque</span></div>'+
 '<section class="landing-section solutions" id="solucoes"><div class="section-intro"><div class="eyebrow">Módulos</div><h2>Soluções para a operação.</h2></div>'+
 '<div class="feature-grid">'+capabilities.map(([t,d],j)=>'<article class="feature capability clickable-card">'+cardHit('module',['Frente de caixa','Estoque','Compras','Caixa'][j],t)+scene(j)+'<div><h3>'+t+'</h3><p>'+d+'</p></div></article>').join('')+'</div></section>'+
 renderModuleCatalog()+
 '<section class="journey landing-section" id="fluxos"><div class="section-intro"><div class="eyebrow">Fluxos de trabalho</div><h2>Da operação ao resultado.</h2></div><div class="journey-layout"><div class="journey-tabs" role="group" aria-label="Etapas da operação">'+[['venda','Frente de caixa'],['estoque','Inventário'],['compra','Compras'],['financeiro','Financeiro']].map(([k,n])=>'<button data-journey="'+k+'" aria-pressed="'+(k==='venda')+'">'+n+'</button>').join('')+'</div><div id="journey-content" class="journey-content">'+journeyContent('venda')+'</div></div></section>'+
 '<section class="access-band"><div><div class="eyebrow">Acesso por função</div><h2>Explore sua área de trabalho.</h2></div><button class="btn" data-action="profiles">Selecionar perfil</button></section></main>'+footer();
}
async function enter(role='proprietario',credentials={}){
 if(S.entering||!roles[role])return;
 S.entering=true;
 const controls=[...document.querySelectorAll('[data-role], [data-action="credentials"]')];
 controls.forEach(b=>{b.disabled=true;b.setAttribute('aria-busy','true')});
 const status=$('#access-status');if(status)status.textContent='Abrindo a área de trabalho…';
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000);
 try{
  if(!navigator.onLine)throw Error('Conecte-se para abrir o painel');
  if(S.token&&!S.data){try{await refresh()}catch(e){if(e.status===401||e.status===403){S.token=null;localStorage.removeItem('ruma_token')}else throw e}}
  if(S.data&&!S.data.employee){
   if(S.data.role!==role)await switchSession(role,S.data.company.id);
   else{S.page=role==='cliente'?'catalog':'dashboard';closeModal();render()}
   window.scrollTo(0,0);return;
  }
  const previous={token:S.token,data:S.data,unit:S.unit};
  const v=await api('/demo',{role,email:credentials.email||role+'@demo.ruma',password:credentials.password||'RumaDemo2026!'},null,controller.signal);
  try{
   S.token=v.token;S.unit=null;await refresh();
  }catch(e){Object.assign(S,previous);throw e}
  if(previous.data?.employee)sessionStorage.setItem('ruma_return_token',previous.token);
  localStorage.setItem('ruma_token',S.token);
  S.cart=[];S.page=role==='cliente'?'catalog':'dashboard';closeModal();render();window.scrollTo(0,0);
 }catch(e){
  const msg=e.name==='AbortError'?'O acesso demorou mais que o esperado. Tente novamente.':e.message;
  if($('#access-status'))$('#access-status').textContent=msg;else toast(msg);
 }finally{clearTimeout(timeout);S.entering=false;controls.forEach(b=>{b.disabled=false;b.removeAttribute('aria-busy')})}
}
function chooseProfiles(){
 modal('Entrar na loja','<div class="access-content"><p>Selecione um perfil para preencher as credenciais de demonstração.</p><div class="access-profile-grid">'+Object.entries(roles).map(([k,n])=>'<button class="access-profile" data-role="'+k+'"><strong>'+esc(n)+'</strong><span>'+esc(roleDescriptions[k])+'</span></button>').join('')+'</div><p id="access-status" class="access-message" role="status" aria-live="polite"></p><div class="access-real"><span>Já tem uma conta da empresa?</span><button class="btn secondary" data-action="credentials">Entrar com credenciais</button></div></div>',true);
 const first=$('#modal-root [data-role]');if(first)first.focus();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-role]');if(b)demoCredentialForm(b.dataset.role)});
function demoCredentialForm(role){
 formModal('Entrar como '+roles[role],'<p class="form-hint">Credenciais públicas de demonstração. Os dados deste ambiente são separados por sessão.</p>'+field('Login','email','email',role+'@demo.ruma',true,'autocomplete="username"')+field('Senha','password','password','RumaDemo2026!',true,'autocomplete="current-password"'),'Entrar na demonstração',async f=>{
  if(f.email.trim().toLowerCase()!==role+'@demo.ruma'||f.password!=='RumaDemo2026!')throw Error('Use as credenciais de demonstração preenchidas');
  await enter(role,f);
 });
}
async function switchSession(role,company_id){
 const v=await api('/session',{role,company_id});S.token=v.token;localStorage.setItem('ruma_token',S.token);localStorage.removeItem('ruma_offline_state');S.unit=null;S.cart=[];await refresh();S.page=role==='cliente'?'catalog':'dashboard';closeModal();render();toast('Perfil atualizado');
}
function shell(content){
 const allowed=pages(),d=S.data;
 const extra='<div class="side-label">Loja</div><button class="navitem '+(S.page==='store'?'active':'')+'" data-page="store">'+icon('store')+' Vitrine da loja</button>'+(d.role==='cliente'?'<button class="navitem '+(S.page==='myaccount'?'active':'')+'" data-page="myaccount">'+icon('users')+' Minha conta</button>':'');
 const nav=extra+(d.role==='plataforma'?'<button class="navitem" data-page="platform">'+icon('settings')+' Administração SaaS</button>':'')+sections.map(([label,items])=>{const valid=items.filter(([k])=>allowed.includes(k));return valid.length?'<div class="side-label">'+label+'</div>'+valid.map(([k,n,i])=>'<button class="navitem '+(S.page===k?'active':'')+'" data-page="'+k+'">'+icon(i)+esc(n)+'</button>').join(''):''}).join('');
 $('#app').innerHTML=(navigator.onLine?'':'<div class="offline">Sem conexão · rascunhos locais disponíveis no inventário</div>')+
 '<div class="shell"><aside class="sidebar '+(S.menu?'open':'')+'"><button class="mobile-menu side-close" data-action="menu" aria-label="Fechar menu">Fechar menu</button><div class="side-brand">'+logo()+'</div>'+nav+'<button class="navitem" data-action="install">'+icon('download')+' Instalar aplicativo</button><button class="navitem" data-action="sync">'+icon('swap')+' Sincronizar rascunhos</button><button class="navitem" data-action="landing">'+icon('home')+' Página inicial</button><div class="side-end">Ruma · Gestão de varejo</div></aside>'+
 '<div class="workspace"><header class="bar"><div class="row"><button class="mobile-menu" data-action="menu" aria-label="Abrir menu">'+icon('menu')+'</button><span class="identity">'+esc(d.company.name)+'</span><select aria-label="Empresa" id="company-select">'+d.companies.map(c=>'<option value="'+c.id+'" '+(c.id===d.company.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select><select aria-label="Unidade" id="unit-select">'+d.units.map(u=>'<option value="'+u.id+'" '+(u.id===S.unit?'selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select></div><div class="row"><button class="btn secondary small" data-action="profile">'+icon('users')+' '+esc(roles[d.role])+'</button></div></header>'+
 '<main class="main">'+content+'</main>'+footer()+'</div></div>';
}
function head(title,desc,buttons=''){return '<div class="pagehead"><div><div class="eyebrow">'+esc(S.data.company.name)+'</div><h1>'+esc(title)+'</h1>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>'+(buttons?'<div class="actions">'+buttons+'</div>':'')+'</div>'}
const btn=(label,action,i='plus',cls='')=>'<button class="btn '+cls+'" data-action="'+action+'">'+label+'</button>';
function uniqueProducts(){return [...new Map(S.data.products.map(p=>[p.id,p])).values()]}
function stockOf(p,u=S.unit){return S.data.stock.find(s=>s.variant_id===p.variant_id&&s.unit_id===u)||{quantity:0,reserved:0}}
function available(p){const s=stockOf(p);return s.quantity-s.reserved}
function chart(sales){
 const days=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);let key=d.toISOString().slice(0,10);return {label:d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''),v:sales.filter(s=>s.created_at.slice(0,10)===key).reduce((a,s)=>a+s.total,0)}});
 const max=Math.max(100,...days.map(x=>x.v)),w=570,h=190,base=157;
 const points=days.map((d,i)=>[30+i*83,base-d.v/max*125]);
 const line=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
 return '<svg class="chart" viewBox="0 0 570 190" role="img" aria-label="Vendas nos últimos sete dias"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2543b8" stop-opacity=".23"/><stop offset="1" stop-color="#2543b8" stop-opacity=".01"/></linearGradient></defs>'+[32,74,116,157].map(y=>'<path d="M20 '+y+'H550" stroke="#e6e0d4" stroke-dasharray="4 4"/>').join('')+'<path d="'+line+' L528 157 L30 157Z" fill="url(#fill)"/><path d="'+line+'" fill="none" stroke="#2543b8" stroke-width="3" stroke-linejoin="round"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#2543b8"><title>'+money(days[i].v)+'</title></circle><text x="'+x+'" y="181" font-size="12" text-anchor="middle" fill="#6b6255">'+days[i].label+'</text>').join('')+'</svg>';
}
function metricSeries(index,daily,products,stock){
 if(index===3){const groups=new Map();for(const p of products){const k=p.category;groups.set(k,(groups.get(k)||0)+Math.max(0,stockOf(p).quantity))}return [...groups.values()].slice(0,12)}
 const bins=Array(12).fill(0),counts=Array(12).fill(0);
 for(const sale of daily){let hour=Number(sale.created_at.slice(11,13));if(!Number.isFinite(hour))continue;let j=Math.min(11,Math.floor(hour/2));bins[j]+=index===1?1:sale.total;counts[j]++}
 return index===2?bins.map((v,i)=>counts[i]?v/counts[i]:0):bins;
}
function metricBars(index,daily,products,stock){
 const values=metricSeries(index,daily,products,stock),max=Math.max(1,...values);
 return values.map(v=>'<i style="height:'+Math.max(4,Math.round(v/max*100))+'%"></i>').join('');
}
function cardHit(type,id,label){
 return '<button type="button" class="card-hit" data-detail="'+esc(type)+'" data-id="'+esc(id)+'" aria-label="Abrir detalhes de '+esc(label)+'"><span class="sr-only">Abrir detalhes de '+esc(label)+'</span></button>';
}
function safeData(value){try{return typeof value==='string'?JSON.parse(value||'{}'):(value||{})}catch{return {}}}
const detailLabels={quantity:'Quantidade',expected:'Saldo esperado',difference:'Diferença',initial:'Abertura',amount:'Valor',paid:'Pago',used:'Utilizado',limit:'Limite de crédito',cost:'Custo unitário',price:'Preço',percent:'Desconto',supplier:'Fornecedor',customer:'Cliente',destination:'Unidade de destino',variant_id:'Mercadoria',due:'Vencimento',phone:'Telefone',email:'E-mail',note:'Observação',reason:'Motivo',direction:'Direção',terminal:'Terminal',format:'Formato',condition:'Condição',term:'Prazo em dias',counted:'Valor contado',sale:'Venda',historical_sale:'Venda de referência',purchase:'Pedido de compra',cash:'Caixa',expires:'Validade',category:'Categoria',start:'Início',end:'Fim'};
function detailFacts(d){
 const cashFields=new Set(['amount','paid','used','limit','cost','price','initial','counted']);
 const fields=Object.entries(detailLabels).filter(([k])=>d[k]!==undefined&&d[k]!==null&&d[k]!=='').map(([k,label])=>{
  let v=d[k];
  if(cashFields.has(k)&&typeof v==='number')v=money(v);
  else if(k==='percent')v=v+'%';
  else if(k==='customer'&&v==='demo')v='Cliente de teste';
  else if(k==='variant_id'){const p=S.data?.products.find(p=>p.variant_id===v);v=p?p.name+' · '+p.attribute:'Variação indisponível'}
  else if(k==='destination')v=S.data?.units.find(u=>u.id===v)?.name||'Unidade de destino';
  else if(k==='due')v=date(String(v));
  else if(k==='expires'&&typeof v==='number')v=new Date(v*1000).toLocaleString('pt-BR');
  else if(['sale','historical_sale','purchase','cash'].includes(k))v=String(v).slice(0,8);
  return '<div><dt>'+esc(label)+'</dt><dd>'+esc(v)+'</dd></div>';
 });
 if(Array.isArray(d.items))for(const item of d.items){let p=S.data?.products.find(p=>p.variant_id===item.variant_id);fields.push('<div><dt>Item</dt><dd>'+esc(p?.name||'Mercadoria')+' · '+esc(item.quantity)+' un.</dd></div>')}
 return fields.length?'<dl class="detail-facts">'+fields.join('')+'</dl>':'';
}
function showRecord(id){
 const r=S.data.records.find(x=>x.id===id);if(!r)return;
 const d=safeData(r.data),p=S.data.products.find(x=>x.variant_id===d.variant_id);
 const recover=['previews','quotes'].includes(r.kind)&&permitted('sales')&&['aberto','aprovado'].includes(r.status);
 modal(r.title,'<div class="detail-body">'+(p?photo(p.image):'')+'<div class="detail-meta"><span class="pill">'+esc(r.status)+'</span><span>'+esc(recordLabels[r.kind]||r.kind)+' · '+date(r.created_at)+'</span></div>'+detailFacts(d)+(recover?'<button class="btn" data-recover="'+esc(r.id)+'">Carregar no caixa</button>':'')+(recordActions(r.kind,r)?'<div class="actions">'+recordActions(r.kind,r)+'</div>':'')+'</div>');
}
function showMetric(index){
 const d=S.data,allowed=permitted('sales')||permitted('reports'),today=new Date().toISOString().slice(0,10);
 const labels=['Vendas hoje','Atendimentos','Ticket médio','Unidades em estoque'];
 if(index===3){modal(labels[index],'<div class="detail-body"><p>Saldo físico na unidade selecionada.</p>'+('<dl class="detail-facts">'+S.data.products.map(p=>'<div><dt>'+esc(p.name+' · '+p.attribute)+'</dt><dd>'+stockOf(p).quantity+' un.</dd></div>').join('')+'</dl>')+'<button class="btn secondary" data-page="stock">Abrir estoque</button></div>');return}
 if(!allowed){modal(labels[index],'<p>Seu perfil não tem acesso aos dados de vendas.</p>');return}
 const sales=(d.sales||[]).filter(s=>s.created_at.startsWith(today)),total=sales.reduce((a,s)=>a+s.total,0);
 const value=index===0?money(total):index===1?sales.length:money(sales.length?Math.round(total/sales.length):0);
 modal(labels[index],'<div class="detail-body"><strong class="detail-value">'+esc(value)+'</strong><p>Vendas registradas hoje na unidade selecionada.</p>'+ (sales.length?'<div class="detail-list">'+sales.slice(0,12).map(s=>'<button class="detail-list-item" data-sale="'+esc(s.id)+'"><span>Venda '+esc(s.id.slice(0,8))+'</span><b>'+money(s.total)+'</b></button>').join('')+'</div>':'<p>Nenhuma venda registrada hoje.</p>')+(pages().includes('reports')?'<button class="btn secondary" data-page="reports">Abrir relatórios</button>':'')+'</div>');
}
const moduleFor={catalog:'Catálogo',products:'Produtos e variações',stock:'Estoque',inventory:'Inventário',transfers:'Transferências',purchases:'Compras',suppliers:'Fornecedores',labels:'Etiquetas',clients:'Clientes',pos:'Frente de caixa',previews:'Pré-vendas',quotes:'Orçamentos',reservations:'Reservas',returns:'Trocas e devoluções',promotions:'Campanhas',cash:'Caixa',receivables:'Contas a receber',payables:'Contas a pagar',credits:'Créditos da loja',commissions:'Comissões',goals:'Metas',reports:'Relatórios',settings:'Configurações',notifications:'Notificações',assistant:'Assistente'};
function moduleInfo(name){return moduleGroups.flatMap(g=>g[2]).find(m=>m[0]===name)}
function showModule(name){
 const m=moduleInfo(name);if(!m)return;
 modal(m[0],'<div class="detail-body"><p>'+esc(m[1])+'</p><ul class="detail-steps">'+m.slice(2).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><button class="btn" data-action="profiles">Explorar por perfil</button></div>');
}
function emptyGuide(k,message,action=''){
 const m=moduleInfo(moduleFor[k]);
 return '<section class="empty-guide"><div class="empty-guide-copy"><span class="record-kind">'+esc(names[k]||moduleFor[k]||'Consulta')+'</span><h2>'+esc(message)+'</h2><p>'+esc(descriptions[k]||m?.[1]||'Consulte os dados da unidade selecionada.')+'</p>'+(action?'<div class="actions">'+action+'</div>':'')+'</div>'+(m?'<div class="empty-guide-steps"><strong>Como usar esta área</strong><ul>'+m.slice(2).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':'')+'</section>';
}
function showReport(index){
 const r=S.reportResult?.rows?.[index];if(!r)return;
 const d=safeData(r.data),title=r.name||r.title||r.customer||'Registro '+String(r.id||'').slice(0,8);
 let facts=[];
 if(r.total!==undefined)facts.push('<div><dt>Total</dt><dd>'+money(r.total)+'</dd></div>');
 if(r.subtotal!==undefined)facts.push('<div><dt>Subtotal</dt><dd>'+money(r.subtotal)+'</dd></div>');
 if(r.discount!==undefined)facts.push('<div><dt>Desconto</dt><dd>'+money(r.discount)+'</dd></div>');
 for(const [key,label] of [['customer','Cliente'],['seller','Vendedor'],['sku','SKU'],['attribute','Variação'],['quantity','Quantidade'],['reserved','Reservado'],['status','Situação']])if(r[key]!==undefined)facts.push('<div><dt>'+label+'</dt><dd>'+esc(r[key])+'</dd></div>');
 modal(title,'<div class="detail-body"><p>'+esc(reportKinds[reportParams().type])+(r.created_at?' · '+date(r.created_at):'')+'</p><dl class="detail-facts">'+facts.join('')+'</dl>'+detailFacts(d)+(reportParams().type==='sales'&&permitted('sales')?'<button class="btn secondary" data-sale="'+esc(r.id)+'">Ver comprovante</button>':'')+'</div>');
}
function showAccount(id){
 const [kind,key]=id.split(':');const list=kind==='sale'?S.data.account?.sales:S.data.account?.accounts;
 const r=list?.find(x=>x.id===key);if(!r)return;
 const d=safeData(r.data);
 modal(kind==='sale'?'Compra '+key.slice(0,8):r.title,'<div class="detail-body">'+(kind==='sale'?'<dl class="detail-facts"><div><dt>Data</dt><dd>'+date(r.created_at)+'</dd></div><div><dt>Total</dt><dd>'+money(r.total)+'</dd></div><div><dt>Desconto</dt><dd>'+money(r.discount)+'</dd></div></dl>':'<span class="pill">'+esc(r.status)+'</span>'+detailFacts(d))+'</div>');
}
function showCompany(id){
 const c=S.platformCompanies?.find(x=>x.id===id);if(!c)return;const d=safeData(c.settings);
 modal(c.name,'<div class="detail-body"><dl class="detail-facts"><div><dt>Plano</dt><dd>'+esc(d.plan||'Essencial')+'</dd></div><div><dt>Limite de unidades</dt><dd>'+esc(d.unitLimit||100)+'</dd></div><div><dt>Limite de funcionários</dt><dd>'+esc(d.staffLimit||100)+'</dd></div></dl><button class="btn secondary" data-plan="'+esc(id)+'">Configurar plano</button></div>');
}
function showTrend(){
 const sales=S.data.sales||[];modal('Evolução das vendas','<div class="detail-body"><p>Receita dos últimos sete dias na unidade.</p>'+chart(sales)+(pages().includes('reports')?'<button class="btn secondary" data-page="reports">Abrir relatórios</button>':'')+'</div>');
}
function dashboard(){
 const d=S.data;if(d.role==='cliente')return catalog();
 const sales=d.sales||[],today=new Date().toISOString().slice(0,10),daily=sales.filter(s=>s.created_at.startsWith(today)),total=daily.reduce((a,s)=>a+s.total,0);
 const low=[...new Map(d.products.filter(p=>available(p)<=p.minimum).map(p=>[p.id,p])).values()],stock=d.stock.filter(s=>s.unit_id===S.unit).reduce((a,s)=>a+s.quantity,0);
 const metrics=[['Vendas hoje',money(total),'wallet','reports'],['Atendimentos',daily.length,'cart','pos'],['Ticket médio',money(daily.length?Math.round(total/daily.length):0),'chart','reports'],['Unidades em estoque',stock,'box','stock']];
 return '<section class="dashboard-intro"><div><div class="eyebrow">Unidade · '+esc(d.units.find(u=>u.id===S.unit)?.name||'')+'</div><h1>Visão geral</h1></div><button class="btn secondary" data-action="assistant">Consultar assistente</button></section>'+
 '<div class="metrics">'+metrics.map(([t,v,i,k],idx)=>'<button class="metric metric-rich" data-detail="metric" data-id="'+idx+'"><span>'+t+'</span><strong>'+esc(v)+'</strong><div class="metric-line" aria-hidden="true">'+metricBars(idx,daily,d.products,stock)+'</div></button>').join('')+'</div>'+
 '<div class="grid2"><section class="panel clickable-card">'+cardHit('trend','7','Evolução das vendas')+'<div class="panel-head"><h2>Evolução das vendas</h2><span class="pill">7 dias</span></div>'+chart(sales)+'<div class="legend"><i class="dot"></i> Receita de vendas</div></section>'+
 '<section class="panel"><div class="panel-head"><h2>Reposição necessária</h2><span class="pill warn">'+low.length+' itens</span></div>'+
 (low.length?low.slice(0,4).map(p=>'<button class="stock-row" data-product="'+p.variant_id+'">'+photo(p.image)+'<div><b>'+esc(p.name)+'</b><small>'+esc(p.attribute)+'</small></div><span class="pill warn">'+available(p)+' un.</span></button>').join(''):'<div class="empty">Nenhum item abaixo do mínimo.</div>')+
 '<button class="btn secondary small" data-page="stock">Ver estoque</button></section></div>'+
 '<div class="panel-head"><h2 class="display">Mercadorias em destaque</h2><button class="btn secondary small" data-page="catalog">Abrir catálogo</button></div><div class="cards">'+(uniqueProducts().filter(p=>!low.some(x=>x.id===p.id)).slice(0,4).map(p=>productTile(p)).join('')||emptyGuide('catalog','Nenhum destaque disponível'))+'</div>';
}
function productTile(p){
 return '<article class="tile clickable-card">'+cardHit('product',p.variant_id,p.name)+photo(p.image)+'<div class="tile-body"><span class="eyebrow">'+esc(p.category)+'</span><h3>'+esc(p.name)+'</h3><div class="row"><span class="price">'+money(p.price)+'</span><span class="pill '+(available(p)>0?'good':'warn')+'">'+available(p)+' un.</span></div><button class="btn secondary small" data-product="'+p.variant_id+'">Ver detalhes</button></div></article>';
}
function catalog(){
 let ps=uniqueProducts().filter(p=>(!S.filter||(p.name+' '+p.category+' '+p.sku).toLowerCase().includes(S.filter.toLowerCase()))&&(!S.category||p.category===S.category));
 const cats=[...new Set(S.data.products.map(p=>p.category))];
 return head(S.page==='products'?'Produtos':'Catálogo de mercadorias',descriptions[S.page]||descriptions.catalog,S.page==='products'&&['proprietario','plataforma','gerente','estoquista'].includes(S.data.role)?btn('Cadastrar produto','product-new')+btn('Importar CSV','import-products','download','secondary')+btn('Preços em lote','admin-bulkPrice','tag','secondary'):'')+
 '<div class="toolbar"><input id="search" placeholder="Buscar produto, categoria ou SKU" value="'+esc(S.filter)+'" aria-label="Buscar produtos"><select id="category" aria-label="Categoria"><option value="">Todas as categorias</option>'+cats.map(c=>'<option '+(c===S.category?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></div><div class="cards" id="product-grid">'+(ps.length?ps.map(productTile).join(''):emptyGuide('catalog','Nenhum produto encontrado',S.filter||S.category?'<button class="btn secondary" data-action="clear-filter">Limpar filtros</button>':pages().includes('products')?'<button class="btn" data-page="products">Abrir produtos</button>':''))+'</div>';
}
function stockPage(){
 const ps=[...new Map(S.data.products.filter(p=>!S.filter||(p.name+' '+p.sku+' '+p.barcode).toLowerCase().includes(S.filter.toLowerCase())).map(p=>[p.id,p])).values()];
 return head('Estoque por unidade',descriptions.stock,permitted('stock')?btn('Movimentar','stock-move'):'')+
 '<div class="toolbar"><input id="search" placeholder="Buscar nome, SKU ou código de barras" value="'+esc(S.filter)+'"></div><div class="cards">'+(ps.length?ps.map(p=>'<article class="tile clickable-card">'+cardHit('product',p.variant_id,p.name)+photo(p.image)+'<div class="tile-body"><h3>'+esc(p.name)+'</h3><small class="muted">'+esc(p.attribute)+' · '+esc(p.sku)+'</small><div class="row"><strong>'+available(p)+' disponíveis</strong><span class="pill '+(available(p)<=p.minimum?'warn':'good')+'">'+(available(p)<=p.minimum?'Repor':'Regular')+'</span></div><button class="btn secondary small" data-product="'+p.variant_id+'">Consultar variação</button></div></article>').join(''):emptyGuide('stock','Nenhum saldo encontrado',S.filter?btn('Limpar busca','clear-filter','search','secondary'):''))+'</div>';
}
const recordLabels={previews:'Pré-venda',quotes:'Orçamento',reservations:'Reserva',returns:'Devolução',transfers:'Transferência',inventory:'Inventário',purchases:'Compra',cash:'Caixa',receivables:'Recebimento',payables:'Despesa',commissions:'Comissão',goals:'Meta',promotions:'Campanha',labels:'Etiqueta',notifications:'Notificação',clients:'Cliente',suppliers:'Fornecedor',credits:'Crédito'};
function recordSummary(k,d){
 const p=S.data.products.find(x=>x.variant_id===d.variant_id);
 const unit=S.data.units.find(x=>x.id===d.destination);
 const values=[
  p&&['Mercadoria',p.name],
  d.quantity!==undefined&&['Quantidade',d.quantity+' un.'],
  d.difference!==undefined&&['Diferença',d.difference],
  d.expected!==undefined&&['Saldo esperado',k==='cash'?money(d.expected):d.expected+' un.'],
  d.initial!==undefined&&['Abertura',money(d.initial)],
  d.supplier&&['Fornecedor',d.supplier],
  d.customer&&['Cliente',d.customer],
  unit&&['Destino',unit.name],
  d.percent!==undefined&&['Desconto',d.percent+'%'],
  d.phone&&['Telefone',d.phone],
  d.email&&['E-mail',d.email],
  d.limit!==undefined&&['Limite',money(d.limit)],
  d.due&&['Vencimento',date(d.due)],
  d.paid!==undefined&&['Pago',money(d.paid)],
  d.direction&&['Direção',d.direction],
  d.note&&['Observação',d.note]
 ].filter(Boolean).slice(0,3);
 return (d.amount!==undefined?'<div class="record-value">'+money(d.amount)+'</div>':'')+
  (values.length?'<dl class="record-facts">'+values.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>':'');
}
function emptyRecords(k,create){
 const labels={purchases:'Nenhum pedido de compra nesta unidade',inventory:'Nenhuma contagem registrada',transfers:'Nenhuma transferência registrada',cash:'Nenhum movimento de caixa',receivables:'Nenhum recebimento registrado',payables:'Nenhuma despesa registrada',commissions:'Nenhuma comissão disponível',goals:'Nenhuma meta cadastrada',previews:'Nenhuma pré-venda registrada',quotes:'Nenhum orçamento registrado',reservations:'Nenhuma reserva registrada',returns:'Nenhuma devolução registrada',clients:'Nenhum cliente cadastrado',suppliers:'Nenhum fornecedor cadastrado',promotions:'Nenhuma campanha cadastrada',labels:'Nenhuma etiqueta registrada',notifications:'Nenhuma notificação disponível',credits:'Nenhum crédito registrado'};
 return emptyGuide(k,labels[k]||'Nenhum registro disponível',create);
}
const operationRoles={
 purchase:['comprador','gerente','proprietario','plataforma'],receive:['estoquista','gerente','proprietario','plataforma'],
 inventory:['estoquista','gerente','proprietario','plataforma'],approveInventory:['gerente','proprietario','plataforma'],
 transfer:['estoquista','gerente','proprietario','plataforma'],dispatch:['gerente','proprietario','plataforma'],
 acceptTransfer:['estoquista','gerente','proprietario','plataforma'],openCash:['caixa','gerente','proprietario','plataforma'],
 closeCash:['caixa','gerente','proprietario','plataforma'],cashMove:['caixa','gerente','proprietario','plataforma'],
 collect:['financeiro','caixa','proprietario','plataforma'],return:['gerente','proprietario','plataforma'],exchange:['gerente','proprietario','plataforma']
};
const canOp=op=>operationRoles[op]?.includes(S.data.role);
function recordActions(k,r){
 let a='';
 const op=(label,type,style='small')=>canOp(type)?btn(label,'act-'+type+'-'+r.id,'check',style):'';
 if(k==='purchases'&&r.status==='pendente')a=op('Receber compra','receive');
 if(k==='inventory'&&r.status==='pendente')a=op('Aprovar ajuste','approveInventory');
 if(k==='transfers'&&r.status==='pendente')a=op('Enviar','dispatch');
 if(k==='transfers'&&r.status==='em trânsito')a=op('Receber na unidade','acceptTransfer');
 if(k==='cash'&&r.status==='aberto')a=op('Fechar','closeCash')+op('Movimento','cashMove','secondary small');
 if(['receivables','payables'].includes(k)&&r.status==='aberto')a=op('Liquidar','collect');
 if(k==='promotions'&&permitted('promotions'))a=btn(r.status==='ativa'?'Pausar':'Ativar','campaign-'+r.id,'check','secondary small');
 if(k==='notifications'&&r.status!=='lido'&&S.data.role!=='cliente')a=btn('Marcar como lido','status-'+r.id,'check','small');
 if(k==='reservations'&&r.status==='ativa'&&S.data.role!=='cliente')a=btn('Cancelar reserva','cancel-'+r.id,'close','secondary small')+(permitted('sales')?btn('Converter em venda','reserve-sale-'+r.id,'cart','small'):'');
 return a;
}
function recordPage(k){
 const records=S.data.records.filter(r=>r.kind===k);
 const ops={purchases:'purchase',inventory:'inventory',transfers:'transfer',cash:'openCash',returns:'return'};
 let create='';
 if(ops[k]&&canOp(ops[k]))create=btn(({cash:'Abrir caixa',purchases:'Novo pedido',inventory:'Nova contagem',transfers:'Nova transferência',returns:'Registrar devolução'})[k],'op-'+ops[k]);
 if(k==='returns'&&canOp('exchange'))create+=btn('Realizar troca','op-exchange','swap','secondary');
 if(k==='inventory'&&canOp('inventory'))create+=btn('Ler código','scan','scan','secondary');
 if(!ops[k]&&!['notifications','commissions'].includes(k)&&permitted(k)&&!(k==='credits'&&!['proprietario','plataforma','gerente'].includes(S.data.role)))create=btn(k==='labels'?'Imprimir etiquetas':'Novo registro','record-'+k);
 return head(names[k],descriptions[k]||'',records.length?create:'')+
 (records.length?'<div class="cards">'+records.map(r=>{
  const d=safeData(r.data),action=recordActions(k,r),product=S.data.products.find(p=>p.variant_id===d.variant_id);
  return '<article class="panel record clickable-card record-'+k+'">'+cardHit('record',r.id,r.title)+'<div class="record-meta"><span class="record-kind">'+esc(recordLabels[k]||k)+'</span><span class="pill '+(['pago','aprovado','recebido','concluído','ativo','ativa'].includes(r.status)?'good':['pendente','em trânsito'].includes(r.status)?'warn':'')+'">'+esc(r.status)+'</span></div><div class="record-title">'+(product?photo(product.image):'')+'<div><h3>'+esc(r.title)+'</h3><small>'+date(r.created_at)+'</small></div></div>'+recordSummary(k,d)+(action?'<div class="actions">'+action+'</div>':'')+'<span class="card-caption">Abrir detalhes</span></article>';
 }).join('')+'</div>':emptyRecords(k,create));
}
function pos(){
 const total=S.cart.reduce((a,x)=>a+x.price*x.quantity,0);
 return head('Frente de caixa','Busque pelo nome, SKU ou código de barras.',btn('Ler código','scan','scan','secondary'))+
 '<div class="split"><section><div class="toolbar"><input id="search" autofocus placeholder="Buscar ou digitar código de barras" value="'+esc(S.filter)+'"></div><div class="cards">'+
 ([...new Map(S.data.products.filter(p=>!S.filter||(p.name+' '+p.sku+' '+p.barcode).toLowerCase().includes(S.filter.toLowerCase())).map(p=>[p.id,p])).values()].slice(0,20).map(p=>'<article class="tile clickable-card">'+cardHit('product',p.variant_id,p.name)+photo(p.image)+'<div class="tile-body"><h3>'+esc(p.name)+'</h3><small>'+esc(p.attribute)+'</small><strong class="price">'+money(p.price)+'</strong><span class="pill '+(available(p)>0?'good':'warn')+'">'+available(p)+' disponíveis</span><button class="btn secondary small" data-add="'+esc(p.variant_id)+'">Adicionar</button></div></article>').join('')||emptyGuide('pos','Nenhuma mercadoria encontrada',btn('Limpar busca','clear-filter','search','secondary')))+'</div></section>'+
 '<aside class="panel"><div class="panel-head"><h2>Venda atual</h2><span class="pill">'+S.cart.length+' itens</span></div>'+
 (S.cart.length?S.cart.map(x=>'<div class="cartline"><div><b>'+esc(x.name)+'</b><small class="muted"> '+esc(x.attribute)+'</small></div><input type="number" min="1" max="999" data-qty="'+x.variant_id+'" value="'+x.quantity+'"><button class="close" data-remove="'+x.variant_id+'" aria-label="Remover">'+icon('close')+'</button></div>').join(''):'<div class="empty">Selecione mercadorias para iniciar a venda.</div>')+
 '<div class="panel-head" style="margin-top:20px"><h2>Total</h2><strong class="price">'+money(total)+'</strong></div>'+
 '<div class="actions">'+btn('Finalizar venda','checkout','check')+btn('Suspender','suspend','clock','secondary')+'</div></aside></div>';
}
function reportParams(){
 if(!S.reportParams){let to=new Date().toISOString().slice(0,10),from=new Date(Date.now()-29*86400000).toISOString().slice(0,10);S.reportParams={type:'sales',from,to}}
 return S.reportParams;
}
const reportKinds={sales:'Vendas',stock:'Estoque',purchases:'Compras',financial:'Financeiro',staff:'Equipe'};
function reports(){
 const p=reportParams(),r=S.reportResult,rows=r?.rows||[],sum=p.type==='sales'?rows.reduce((a,x)=>a+x.total,0):0;
 return head('Relatórios','Consulte os registros por período e unidade.',btn('Exportar CSV','export','download','secondary')+btn('Imprimir','print','print','secondary'))+
 '<section class="panel" style="margin-bottom:18px"><form class="toolbar" id="report-form">'+select('Relatório','type',Object.entries(reportKinds))+field('De','from','date',p.from)+field('Até','to','date',p.to)+'<button class="btn">Aplicar filtros</button></form></section>'+
 '<div class="metrics"><div class="metric"><span>Registros</span><strong>'+rows.length+'</strong></div>'+(p.type==='sales'?'<div class="metric"><span>Receita</span><strong>'+money(sum)+'</strong></div><div class="metric"><span>Ticket médio</span><strong>'+money(rows.length?Math.round(sum/rows.length):0)+'</strong></div>':'')+'</div>'+
 (p.type==='sales'&&rows.length?'<section class="panel">'+chart(rows)+'</section>':'')+
 '<div class="panel-head" style="margin-top:18px"><h2>Registros</h2><span class="pill">Até 1.000 registros</span></div><div class="cards">'+rows.map((x,i)=>'<article class="panel record clickable-card">'+cardHit('report',i,x.name||x.title||x.customer||reportKinds[p.type])+'<span class="pill">'+esc(x.kind||reportKinds[p.type])+'</span><h3>'+esc(x.name||x.title||x.customer||x.id?.slice(0,8))+'</h3>'+
 (x.total!==undefined?'<strong>'+money(x.total)+'</strong>':'')+(x.quantity!==undefined?'<p>'+esc(x.attribute)+' · '+x.quantity+' unidades</p>':'')+(x.data&&JSON.parse(x.data).amount!==undefined?'<strong>'+money(JSON.parse(x.data).amount)+'</strong>':'')+(x.status?'<small>'+esc(x.status)+'</small>':'')+(x.created_at?'<small>'+date(x.created_at)+'</small>':'')+(p.type==='sales'?'<button class="btn secondary small" data-sale="'+x.id+'">Comprovante</button>':'')+'</article>').join('')+'</div>'+(rows.length?'':emptyGuide('reports',S.reportError?'Não foi possível carregar o relatório':S.reportResult?'Nenhum registro neste período':'Carregando relatório',S.reportError?btn('Tentar novamente','retry-report','swap','secondary'):''));
}
async function loadReport(){
 const p=reportParams(),key=JSON.stringify([S.unit,p]);if(S.reportKey===key)return;
 S.reportKey=key;
 try{let query=new URLSearchParams({...p,unit:S.unit});let r=await api('/report?'+query);if(S.page==='reports'&&S.reportKey===key){S.reportResult=r;S.reportError=null;render()}}catch(e){if(S.page==='reports'&&S.reportKey===key){S.reportError=e.message;render()}}
}
function settings(){
 const c=S.data.company,st=JSON.parse(c.settings||'{}');
 return head('Configurações da loja','Personalize a identidade e os dados da empresa.',btn('Nova unidade','admin-unit','plus','secondary')+btn('Novo funcionário','admin-employee','users','secondary')+(S.data.role==='plataforma'?btn('Nova empresa','admin-company','plus','secondary'):''))+
 '<section class="panel"><form class="form" id="settings-form"><label>Nome comercial<input name="name" required value="'+esc(c.name)+'"></label><div class="form-grid"><label>Cor institucional<input type="color" name="color" value="'+esc(st.color||'#C83B18')+'"></label><label>Telefone de contato<input name="phone" value="'+esc(st.phone)+'"></label></div><label>Descrição<textarea name="description">'+esc(st.description)+'</textarea></label><label>Endereço<input name="address" value="'+esc(st.address)+'"></label><label>Horários<input name="hours" value="'+esc(st.hours)+'"></label><button class="btn" type="submit">Salvar configurações</button></form></section>';
}
function assistantAnswer(q,r,publicMode){
 const items=(r.items||[]).map(p=>'<article class="assistant-item"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.attribute)+' · '+esc(p.unit_name)+' · '+Math.max(0,p.available)+' disponíveis</small><b>'+money(p.price)+(p.percent?' · '+p.percent+'% de desconto':'')+'</b></div>'+(!publicMode&&permitted('quotes')&&/or[cç]amento/i.test(q)?'<button class="btn secondary small" data-assistant-quote="'+esc(p.variant_id)+'" data-unit="'+esc(p.unit_id)+'">Criar orçamento</button>':'')+(p.available>0&&(publicMode||permitted('reservations'))?'<button class="btn secondary small" data-assistant-reserve="'+esc(p.variant_id)+'" data-unit="'+esc(p.unit_id)+'" data-public="'+publicMode+'">Reservar</button>':'')+'</article>').join('');
 return '<article class="assistant-message"><div class="assistant-question">'+esc(q)+'</div><p>'+esc(r.answer)+'</p>'+items+'<div class="assistant-meta"><small>'+esc((r.sources||[]).join(' · '))+'</small><button class="btn secondary small" data-read="'+esc(r.answer)+'">Ler resposta</button></div></article>';
}
function assistantPanel(publicMode=false){
 const prompts=publicMode?['Tem camiseta tamanho G?','Quais produtos estão em promoção?','Produtos até R$ 100','Falar com um atendente']:(S.data?.role==='vendedor'?['Consultar camiseta','Tem camiseta tamanho G?','Quais são as metas?']:['Quais produtos precisam de reposição?','Quanto vendemos hoje?','Consultar camiseta']);
 const chat=publicMode?(S.publicChat||[]):(S.chat||[]);
 return '<section class="panel assistant-panel"><div class="panel-head"><h2>'+(publicMode?'Ajuda para escolher':'Como posso ajudar?')+'</h2>'+icon('spark')+'</div><p class="muted">'+(publicMode?'Consulte produtos e disponibilidade da loja.':'Consulte dados reais disponíveis ao seu perfil. As respostas indicam a origem dos dados.')+'</p><div class="actions">'+prompts.map(q=>'<button class="btn secondary small" data-ask="'+esc(q)+'" data-public="'+publicMode+'">'+esc(q)+'</button>').join('')+'</div><div id="answers" aria-live="polite">'+chat.map(x=>assistantAnswer(x.q,x.r,publicMode)).join('')+'</div><form class="assistant-form" id="assistant-form" data-public="'+publicMode+'"><label class="sr-only" for="assistant-question">Pergunta</label><input id="assistant-question" name="question" maxlength="300" required placeholder="Digite sua pergunta em português"><button class="btn" type="submit">Consultar</button><button class="btn secondary" type="button" data-voice="listen">Falar</button></form><p class="muted voice-note" id="voice-status" role="status">Voz em português. O reconhecimento depende do navegador e pode enviar áudio ao serviço do fabricante.</p>'+(!publicMode?'<button class="btn secondary small" data-history="true">Ver meu histórico</button>':'')+'</section>';
}
function assistant(){
 return head('Assistente Ruma','Consultas da operação com dados da loja e acesso conforme seu perfil.')+assistantPanel();
}
function bindAssistant(){
 const f=$('#assistant-form');if(f)f.onsubmit=e=>{e.preventDefault();ask(new FormData(f).get('question'),f.dataset.public==='true')};
}
function render(){
 if(!S.data)return landing();
 let c=S.page==='platform'?platformPage():S.page==='store'?storefront():S.page==='myaccount'?myAccount():S.page==='dashboard'?roleDashboard():['catalog','products'].includes(S.page)?catalog():S.page==='stock'?stockPage():S.page==='pos'?pos():S.page==='reports'?reports():S.page==='settings'?settings():S.page==='assistant'?assistant():recordPage(S.page);
 shell(c);bindPage();setManifest();if(S.page==='platform')loadPlatform();if(S.page==='reports')loadReport();
}
function go(k){if(!pages().includes(k)&&k!=='dashboard')return;S.page=k;S.filter='';S.category='';S.menu=false;render();window.scrollTo(0,0)}
function bindPage(){
 const search=$('#search');if(search){search.addEventListener('input',()=>{const pos=search.selectionStart;S.filter=search.value;render();const n=$('#search');if(n){n.focus();n.setSelectionRange(pos,pos)}});search.addEventListener('keydown',e=>{if(e.key==='Enter'&&S.page==='pos'){let p=S.data.products.find(p=>p.barcode===S.filter||p.sku.toLowerCase()===S.filter.toLowerCase());if(p)addCart(p.variant_id)}})}
 if($('#category'))$('#category').onchange=e=>{S.category=e.target.value;render()};
 if($('#company-select'))$('#company-select').onchange=e=>run(()=>switchSession(S.data.role,e.target.value));
 if($('#unit-select'))$('#unit-select').onchange=e=>run(async()=>{S.unit=e.target.value;S.cart=[];S.reservation=null;S.preview=null;S.reportResult=null;S.reportKey=null;S.reportError=null;await refresh();render()});
 if($('#report-form')){let f=$('#report-form');f.type.value=reportParams().type;f.onsubmit=e=>{e.preventDefault();S.reportParams=Object.fromEntries(new FormData(f));S.reportKey=null;S.reportResult=null;render()}}
 if($('#settings-form'))$('#settings-form').onsubmit=e=>{e.preventDefault();run(async()=>{let f=Object.fromEntries(new FormData(e.target));let {name,...settings}=f;await api('/settings',{name,settings});await refresh();render();toast('Configurações salvas')})};
 bindAssistant();
}
async function run(fn){try{await fn()}catch(e){toast(e.message||'Não foi possível concluir')}}
function modal(title,body,wide=false){
 $('#app').inert=true;
 $('#modal-root').innerHTML='<div class="modal-back"><section role="dialog" aria-modal="true" aria-label="'+esc(title)+'" class="modal '+(wide?'wide':'')+'"><div class="modal-head"><h2>'+esc(title)+'</h2><button class="close" data-action="close" aria-label="Fechar">'+icon('close')+'</button></div>'+body+'</section></div>';
 const first=$('#modal-root input')||$('#modal-root select')||$('#modal-root button');if(first)first.focus();
}
function closeModal(){$('#modal-root').innerHTML='';$('#app').inert=false}
function formModal(title,fields,submit,fn){
 modal(title,'<form class="form" id="dialog-form">'+fields+'<button class="btn" type="submit">'+esc(submit)+'</button></form>');
 $('#dialog-form').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));const b=e.submitter;b.disabled=true;run(async()=>{try{await fn(f)}finally{b.disabled=false}})};
}
const field=(label,name,type='text',value='',required=true,extra='')=>'<label>'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(required?'required':'')+' '+extra+'></label>';
const select=(label,name,opts)=>'<label>'+esc(label)+'<select name="'+name+'" required>'+opts.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')+'</select></label>';
function variantsSelect(){return select('Variação','variant_id',S.data.products.map(p=>[p.variant_id,p.name+' · '+p.attribute+' · '+available(p)+' un.']))}
async function done(message){closeModal();await refresh();render();toast(message||'Operação concluída')}
function profile(){
 if(!S.data.employee)return modal('Área de trabalho','<div class="form"><p>Perfil atual · <strong>'+esc(roles[S.data.role])+'</strong></p><button class="btn" data-action="profiles">Trocar perfil</button><button class="btn secondary" data-action="logout">Encerrar acesso</button></div>');
 modal('Sua conta','<div class="form"><p>Perfil atual · <strong>'+esc(roles[S.data.role])+'</strong></p><p>'+esc(S.data.company.name)+'</p><button class="btn secondary" data-action="logout">Sair da conta</button></div>');
}
function productDetail(v){
 let p=S.data.products.find(p=>p.variant_id===v);if(!p)return;
 let vs=S.data.products.filter(x=>x.id===p.id);
 modal(p.name,photo(p.image)+'<div class="form" style="margin-top:14px"><span class="eyebrow">'+esc(p.category)+'</span><strong class="price">'+money(p.price)+'</strong><p class="muted">'+esc(p.description)+'</p>'+
 select('Variação','variant_id',vs.map(x=>[x.variant_id,x.attribute+' · '+available(x)+' disponíveis']))+
 '<div class="actions"><button class="btn" id="detail-action">'+icon('tag')+' '+(S.page==='pos'?'Adicionar à venda':S.data.role==='cliente'?'Solicitar reserva':'Reservar produto')+'</button>'+(['proprietario','plataforma','gerente'].includes(S.data.role)?'<button class="btn secondary" data-action="admin-variant">Nova variação</button><button class="btn secondary" data-action="admin-price">Alterar preço</button><button class="btn secondary" data-action="admin-productEdit">Editar produto</button>':'')+'</div></div>');
 $('#detail-action').onclick=()=>{let v=$('#modal-root select').value;if(S.page==='pos'){closeModal();addCart(v)}else reserve(v)};
}
function reserve(v){
 const p=S.data.products.find(p=>p.variant_id===v);
 formModal('Reservar '+p.name,field('Quantidade','quantity','number',1,true,'min="1" max="999"')+field('Nome do cliente','customer','text','',S.data.role!=='cliente'),'Confirmar reserva',async f=>{
  await api('/record',{kind:'reservations',unit:S.unit,title:'Reserva · '+p.name,data:{variant_id:v,quantity:Number(f.quantity),customer:f.customer||'demo'}});await done('Reserva criada');
 });
}
function addCart(v){
 let p=S.data.products.find(x=>x.variant_id===v);if(!p)return;
 S.saleKey=null;let x=S.cart.find(x=>x.variant_id===v);if((x?.quantity||0)>=available(p)){toast('Estoque insuficiente');return}
 if(x)x.quantity++;else S.cart.push({...p,quantity:1});S.filter='';render();toast('Produto adicionado');
}
function autoDiscount(){
 let best=0,subtotal=S.cart.reduce((a,p)=>a+p.price*p.quantity,0);
 for(const d of S.data.campaigns||[]){let percent=Number(d.percent||0);if(percent<=0||percent>100||d.start&&Date.parse(d.start)>Date.now()||d.end&&Date.parse(d.end)<Date.now()||d.min&&subtotal<d.min)continue;
 let base=S.cart.filter(p=>!d.category||d.category===p.category).reduce((a,p)=>a+p.price*p.quantity,0);best=Math.max(best,Math.round(base*percent/100))}
 return best;
}
function checkout(){
 if(!S.cart.length){toast('Adicione produtos à venda');return}
 const sub=S.cart.reduce((a,x)=>a+x.price*x.quantity,0),auto=autoDiscount();
 formModal('Finalizar venda','<p>Subtotal <strong>'+money(sub)+'</strong></p><p>Desconto de campanha · '+money(auto)+'</p>'+field('Cliente','customer','text','Consumidor',false)+
 select('Cliente cadastrado para crediário','client_id',[['','Selecione se necessário'],...S.data.records.filter(r=>r.kind==='clients').map(r=>[r.id,r.title])])+field('Parcelas do crediário','installments','number',1,true,'min="1" max="12"')+
 select('Crédito ou vale','credit_id',[['','Selecione se necessário'],...S.data.records.filter(r=>r.kind==='credits'&&r.status==='ativo').map(r=>[r.id,r.title+' · '+money(JSON.parse(r.data).amount-(JSON.parse(r.data).used||0))])])+
 (['proprietario','gerente','plataforma'].includes(S.data.role)?field('Desconto em R$','discount','number',0,true,'min="0" step="0.01"'):'')+
 select('Forma de pagamento','method',['Pix','Dinheiro','Crédito','Débito','Crediário','Crédito loja','Vale'].map(x=>[x,x]))+
 field('Segundo pagamento em R$ (opcional)','secondAmount','number',0,false,'min="0" step="0.01"')+
 select('Segunda forma','secondMethod',['Dinheiro','Pix','Crédito','Débito'].map(x=>[x,x])),'Confirmar venda',async f=>{
  const discount=cents(f.discount),total=sub-discount-auto,second=cents(f.secondAmount);if(total<=0||second>=total)throw Error('Confira o desconto e os pagamentos');
  if(f.client_id){let cl=S.data.records.find(r=>r.id===f.client_id);if(cl)f.customer=cl.title}let payments=[{method:f.method,amount:total-second}];if(second>0)payments.push({method:f.secondMethod,amount:second});
  S.saleKey=S.saleKey||crypto.randomUUID();let r=await api('/sale',{unit:S.unit,key:S.saleKey,customer:f.customer,client_id:f.client_id,credit_id:f.credit_id,installments:+f.installments,reservation_id:S.reservation||'',preview_id:S.preview||'',items:S.cart.map(x=>({variant_id:x.variant_id,quantity:x.quantity})),discount,payments});
  S.cart=[];S.saleKey=null;S.reservation=null;S.preview=null;await done('Venda registrada');await saleDetail(r.sale.id);
 });
}
async function saleDetail(id){
 let r=await api('/sale/details',{id});
 modal('Comprovante não fiscal','<div class="form"><strong>'+esc(S.data.company.name)+'</strong><p>Venda '+esc(id.slice(0,8))+' · '+date(r.sale.created_at)+'</p>'+r.items.map(i=>'<div class="cartline"><span>'+esc(i.name)+' · '+esc(i.attribute)+' × '+i.quantity+'</span><b>'+money(i.price*i.quantity)+'</b></div>').join('')+'<p>Desconto · '+money(r.sale.discount)+'</p><h3>Total '+money(r.sale.total)+'</h3>'+r.payments.map(p=>'<p>'+esc(p.method)+' · '+money(p.amount)+'</p>').join('')+'<button class="btn" data-action="print">'+icon('print')+' Imprimir</button></div>');
}
function newProduct(){
 formModal('Cadastrar produto',field('Nome','name')+field('SKU','sku')+field('Código de barras','barcode','text','',false)+
 '<div class="form-grid">'+field('Categoria','category')+field('Marca','brand','text','Local',false)+field('Variação','attribute','text','Único')+field('Coleção','collection','text','Geral',false)+field('Preço em R$','price','number',0,true,'min="0.01" step="0.01"')+field('Custo em R$','cost','number',0,true,'min="0" step="0.01"')+field('Estoque inicial','quantity','number',0,true,'min="0"')+field('Estoque mínimo','minimum','number',3,true,'min="0"')+'</div>'+
 select('Tipo de produto','type',['simples','variação','peso','kit','combo','serial','lote'].map(x=>[x,x]))+field('Material','material','text','',false)+field('Unidade de medida','measure','text','unidade')+field('Lote','lot','text','',false)+field('Validade','expiry','date','',false)+select('Fotografia','image',['Camiseta','Jeans','Tênis','Bolsa','Batom','Perfume','Fone','Relógio','Camisa','Mocassim','Caneca','Garrafa','Boné','Moletom','Caixa de som','Sérum'].map((n,i)=>[i,n])),'Salvar produto',async f=>{await api('/product',{...f,unit:S.unit,price:cents(f.price),cost:cents(f.cost),quantity:+f.quantity,minimum:+f.minimum,image:+f.image});await done('Produto cadastrado')});
}
function stockMove(){
 formModal('Movimentar estoque',variantsSelect()+field('Quantidade de entrada','quantity','number',1,true,'min="1"')+field('Motivo','reason','text','Reposição'),'Registrar entrada',async f=>{await api('/stock',{...f,unit:S.unit,quantity:+f.quantity});await done('Estoque atualizado')});
}
function operationForm(type,id=''){
 const titles={purchase:'Pedido de compra',inventory:'Contagem de inventário',transfer:'Transferência',receive:'Receber compra',approveInventory:'Aprovar inventário',dispatch:'Enviar transferência',acceptTransfer:'Receber transferência',openCash:'Abrir caixa',closeCash:'Fechar caixa',cashMove:'Movimento de caixa',collect:'Liquidar conta',return:'Registrar devolução',exchange:'Troca de mercadoria'};
 let fields='';
 if(['purchase','inventory','transfer'].includes(type)){
  fields=variantsSelect()+field(type==='inventory'?'Quantidade encontrada':'Quantidade','quantity','number',1,true,'min="'+(type==='inventory'?0:1)+'"');
  if(type==='purchase')fields+=field('Fornecedor','supplier')+field('Custo unitário em R$','cost','number',50,true,'min="0.01" step="0.01"');
  if(type==='transfer')fields+=select('Destino','destination',S.data.units.filter(u=>u.id!==S.unit).map(u=>[u.id,u.name]));
 }else if(type==='openCash')fields=field('Terminal','terminal','text','01')+field('Saldo inicial em R$','amount','number',0,true,'min="0" step="0.01"');
 else if(type==='closeCash'||type==='cashMove'||type==='collect'){
  fields=field(type==='closeCash'?'Valor contado em R$':'Valor em R$','amount','number',0,true,'min="0" step="0.01"');
  if(type==='cashMove')fields+=select('Direção','direction',[['entrada','Suprimento'],['saída','Sangria']])+field('Motivo','reason');
 }else if(type==='return'||type==='exchange'){
  fields=select('Venda original','sale_id',(S.data.sales||[]).map(s=>[s.id,s.id.slice(0,8)+' · '+money(s.total)]))+'<div id="return-items"></div>'+field('Quantidade','quantity','number',1,true,'min="1"')+select('Condição','condition',[['disponível','Disponível para venda'],['avariado','Avariado']])+field('Motivo','reason');
  if(type==='exchange')fields+=variantsSelect()+select('Pagamento da diferença','method',['Pix','Dinheiro','Crédito','Débito'].map(x=>[x,x]));
 }else fields='<p>Confirma esta operação? Os saldos serão atualizados.</p>';
 if(type==='return'||type==='exchange'){
  modal(titles[type],'<form class="form" id="dialog-form">'+fields+'<button class="btn">Confirmar</button></form>');
  const load=async()=>{let r=await api('/sale/details',{id:$('#dialog-form').sale_id.value});$('#return-items').innerHTML=select('Item','item_id',r.items.map(i=>[i.id,i.name+' · '+i.attribute+' × '+i.quantity]))};
  $('#dialog-form').sale_id.onchange=()=>run(load);run(load);
  $('#dialog-form').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));run(async()=>{await api('/operation',{...f,type,unit:S.unit,quantity:+f.quantity,key:crypto.randomUUID()});await done()})};return;
 }
 formModal(titles[type]||'Operação',fields,'Confirmar',async f=>{
  const kind=S.data.records.find(r=>r.id===id)?.kind;
  let payload={...f,type,id,kind,unit:S.unit,quantity:+f.quantity,cost:cents(f.cost),amount:cents(f.amount),key:crypto.randomUUID()};
  if(!navigator.onLine&&type==='inventory'){let st=S.data.stock.find(x=>x.unit_id===S.unit&&x.variant_id===f.variant_id);payload.offline=true;payload.expected=st?.quantity||0;queue('/operation',payload);closeModal();toast('Contagem salva no dispositivo');return}
  await api('/operation',payload);await done();
 });
}
function newRecord(k){
 let fields=field('Nome ou título','title');
 if(['receivables','payables'].includes(k))fields+=field('Valor em R$','amount','number',0,true,'min="0.01" step="0.01"')+field('Vencimento','due','date')+field('Observação','note','text','',false);
 else if(k==='credits')fields+=field('Valor em R$','amount','number',0,true,'min="0.01" step="0.01"')+field('Cliente','customer');
 else if(['clients','suppliers'].includes(k))fields+=field('Telefone','phone','tel','',false)+field('E-mail','email','email','',false)+(k==='clients'?field('Limite de crédito em R$','limit','number',1000,true,'min="0" step="0.01"'):'');
 else if(['previews','quotes','reservations'].includes(k))fields+=variantsSelect()+field('Quantidade','quantity','number',1,true,'min="1"')+field('Cliente','customer');
 if(k==='clients')fields+='<label>Preferências autorizadas<textarea name="preferences" maxlength="500"></textarea></label><label><input type="checkbox" name="preferences_authorized" value="sim"> Cliente autorizou registrar estas preferências</label>';
 else if(['goals','promotions'].includes(k))fields+=field(k==='goals'?'Meta em R$':'Desconto percentual','value','number',5,true,'min="1"');
 else fields+=field('Observações','note','text','',false);
 formModal('Novo registro · '+(recordLabels[k]||k),fields,'Salvar',async f=>{
  let data={...f};delete data.title;
  if(f.quantity){data.quantity=+f.quantity;data.variant_id=f.variant_id}
  if(['credits','receivables','payables'].includes(k))data.amount=cents(f.amount);if(k==='clients')data.limit=cents(f.limit);if(k==='goals')data.amount=cents(f.value);if(k==='promotions')data.percent=+f.value;
  let payload={kind:k,unit:S.unit,title:f.title,status:k==='reservations'?'ativa':k==='credits'?'ativo':k==='promotions'?'rascunho':'aberto',data,key:crypto.randomUUID()};
  if(!navigator.onLine&&k==='previews'){queue('/record',payload);closeModal();toast('Pré-venda salva no dispositivo');return}
  await api('/record',payload);await done('Registro salvo');
 });
}
function recordView(id){return showRecord(id)}
async function ask(q,publicMode=false){
 q=String(q||'').trim();if(!q||S.asking)return;
 S.asking=true;const f=$('#assistant-form'),button=f?.querySelector('[type="submit"]');if(button)button.disabled=true;
 try{
  const r=await api(publicMode?'/public/assistant':'/assistant',publicMode?{question:q,company_id:S.public.company.id,unit:S.public.units[0]?.id}:{question:q,unit:S.unit},publicMode?null:S.token);
  const key=publicMode?'publicChat':'chat';(S[key]||=[]).push({q,r});S[key]=S[key].slice(-20);
  const a=$('#answers');if(a){a.insertAdjacentHTML('beforeend',assistantAnswer(q,r,publicMode));a.lastElementChild?.scrollIntoView({block:'nearest',behavior:'smooth'})}
  if(f)f.reset();
 }catch(e){toast(e.message||'Consulta indisponível')}finally{S.asking=false;if(button)button.disabled=false}
}
let recognition=null;
if('speechSynthesis' in window)window.speechSynthesis.getVoices();
function voiceStatus(t){const el=$('#voice-status');if(el)el.textContent=t;else toast(t)}
function listenPortuguese(){
 if(recognition){recognition.stop();return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R){voiceStatus('Reconhecimento de voz indisponível neste navegador. Digite sua pergunta.');return}
 const r=new R();recognition=r;r.lang='pt-BR';r.interimResults=false;r.continuous=false;
 r.onstart=()=>voiceStatus('Ouvindo em português. Clique em Falar para encerrar.');
 r.onresult=e=>{const input=$('#assistant-question');if(input){input.value=e.results[0][0].transcript;input.focus()}voiceStatus('Confira a transcrição e consulte quando quiser.')};
 r.onerror=e=>voiceStatus(e.error==='not-allowed'?'Permissão do microfone negada. Use o campo de texto ou permita o acesso no navegador.':'Não foi possível reconhecer a voz. Tente novamente ou digite.');
 r.onend=()=>{recognition=null};
 try{r.start()}catch{recognition=null;voiceStatus('Microfone indisponível. Digite sua pergunta.')}
}
function speakPortuguese(t){
 if(!('speechSynthesis' in window)||!window.SpeechSynthesisUtterance){voiceStatus('Leitura de voz indisponível neste navegador.');return}
 const voices=speechSynthesis.getVoices(),v=voices.find(x=>/^pt[-_]BR$/i.test(x.lang))||voices.find(x=>/^pt([_-]|$)/i.test(x.lang));
 if(!v){voiceStatus('Nenhuma voz em português está disponível no dispositivo. Verifique as vozes instaladas.');return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.voice=v;u.onerror=()=>voiceStatus('Não foi possível reproduzir a voz.');speechSynthesis.speak(u);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ask],[data-voice],[data-read],[data-history],[data-assistant-reserve],[data-assistant-quote]');if(!b)return;
 const d=b.dataset;
 if(d.ask)return ask(d.ask,d.public==='true');
 if(d.voice)return listenPortuguese();
 if(d.read)return speakPortuguese(d.read);
 if(d.history)return run(async()=>{const r=await api('/assistant/history',{});modal('Meu histórico',r.history.length?'<div class="detail-list">'+r.history.map(x=>assistantAnswer(x.title,JSON.parse(x.data),false)).join('')+'</div>':'<p>Nenhuma consulta registrada.</p>')});
 if(d.assistantQuote){
  const variant=d.assistantQuote,unit=d.unit;
  return formModal('Preparar orçamento',field('Cliente','customer')+field('Quantidade','quantity','number',1,true,'min="1" max="999"'),'Salvar orçamento',async f=>{
   await api('/record',{kind:'quotes',unit,title:'Orçamento · '+f.customer,status:'aberto',data:{customer:f.customer,quantity:+f.quantity,variant_id:variant}});
   closeModal();toast('Orçamento salvo');await refresh();render();
  });
 }
 if(d.assistantReserve){
  const pub=d.public==='true',variant=d.assistantReserve,unit=d.unit;
  return formModal('Solicitar reserva',field('Nome do cliente','customer')+field('Quantidade','quantity','number',1,true,'min="1" max="99"'),'Confirmar solicitação',async f=>{
   if(pub)await api('/public/reserve',{...f,quantity:+f.quantity,variant_id:variant,unit,company_id:S.public.company.id},null);
   else await api('/record',{kind:'reservations',unit,title:'Reserva · '+f.customer,status:'ativa',data:{...f,quantity:+f.quantity,variant_id:variant}});
   closeModal();toast('Reserva solicitada');if(!pub){await refresh();render()}
  });
 }
});
function exportCSV(){
 let rows=S.reportResult?.rows||[];if(!rows.length){toast('Nenhum registro para exportar');return}
 const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))],safe=v=>{let s=String(v??'');if(typeof v==='string'&&/^[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const csv='\ufeff'+[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.map(safe).join(';')).join('\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='ruma-'+reportParams().type+'.csv';a.click();URL.revokeObjectURL(url);
}
let stream=null,scanTimer=null;
function stopScan(){if(scanTimer)clearInterval(scanTimer);scanTimer=null;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
async function scan(){
 modal('Leitura de código','<div class="form"><video id="camera" autoplay playsinline style="width:100%;border-radius:12px;background:#25231e;min-height:130px"></video><p class="muted">A câmera depende de um navegador compatível. Você também pode digitar o código.</p><form class="form" id="scan-form"><input name="code" required placeholder="Código de barras ou SKU"><button class="btn">Consultar</button></form></div>');
 const lookup=code=>{let p=S.data.products.find(p=>p.barcode===code||p.sku.toLowerCase()===code.toLowerCase());if(!p){toast('Código não encontrado');return}stopScan();closeModal();S.page==='pos'?addCart(p.variant_id):S.page==='inventory'?inventoryScan(p.variant_id):productDetail(p.variant_id)};
 $('#scan-form').onsubmit=e=>{e.preventDefault();lookup(new FormData(e.target).get('code').trim())};
 if(!('BarcodeDetector' in window)||!navigator.mediaDevices){$('#camera').style.display='none';return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});let video=$('#camera');if(!video){stopScan();return}video.srcObject=stream;await video.play();const detector=new BarcodeDetector();scanTimer=setInterval(async()=>{try{let codes=await detector.detect(video);if(codes[0])lookup(codes[0].rawValue)}catch{}},700)}catch{toast('Câmera indisponível. Digite o código.')}
}
function labelPrint(){
 const ps=S.data.products;
 formModal('Central de etiquetas',variantsSelect()+field('Quantidade de etiquetas','quantity','number',1,true,'min="1" max="100"')+select('Formato','format',[['80','Térmica 80 mm'],['58','Térmica 58 mm'],['a4','A4']]),'Pré-visualizar',async f=>{
  const p=ps.find(p=>p.variant_id===f.variant_id);
  const barcode=barcode39(p.barcode)+'<div class="qr">'+qr(p.sku)+'</div>';
  modal('Pré-visualização de etiquetas','<div class="form">'+Array.from({length:Math.min(100,+f.quantity)},()=>'<div class="panel" style="width:min(100%,'+(f.format==='a4'?75:+f.format)+'mm);text-align:center;break-inside:avoid"><b>'+esc(p.name)+'</b><p>'+esc(p.attribute)+' · '+money(p.price)+'</p><small>'+esc(p.sku)+'</small>'+barcode+'</div>').join('')+'<button class="btn" data-action="print">Imprimir etiquetas</button></div>',true);
  await api('/record',{kind:'labels',unit:S.unit,title:'Etiquetas · '+p.name,status:'concluído',data:{quantity:+f.quantity,format:f.format}});
 });
}
async function handleAction(a){
 if(a==='enter'||a==='profiles')return chooseProfiles();
 if(a==='landing'){closeModal();landing();window.scrollTo(0,0);return}
 if(a==='features'){$('#recursos')?.scrollIntoView({behavior:'smooth'});return}
 if(a==='storefront'){await enter();if(S.data)go('store');return}
 if(a==='install')return installApp();
 if(a==='sync')return syncQueue();
 if(a==='close'){stopScan();closeModal();return}
 if(a==='menu'){S.menu=!S.menu;$('.sidebar')?.classList.toggle('open',S.menu);return}
 if(a==='profile')return profile();
 if(a==='assistant')return go('assistant');
 if(a==='product-new')return newProduct();
 if(a==='import-products')return importProducts();
 if(a.startsWith('admin-'))return adminForm(a.slice(6));
 if(a==='login')return loginForm();
 if(a==='credentials')return credentialForm();
 if(a==='share-store')return shareStore();
 if(a==='logout'){
  await api('/logout',{});const previous=sessionStorage.getItem('ruma_return_token');sessionStorage.removeItem('ruma_return_token');
  localStorage.removeItem('ruma_token');localStorage.removeItem('ruma_offline_state');S.token=null;S.data=null;S.unit=null;S.cart=[];closeModal();
  if(previous){S.token=previous;try{await refresh();localStorage.setItem('ruma_token',previous);S.page='dashboard';render();return}catch{S.token=null;S.data=null;S.unit=null}}
  landing();return
 }
 if(a==='stock-move')return stockMove();
 if(a==='checkout')return checkout();
 if(a==='scan')return scan();
 if(a==='print'){window.print();return}
 if(a==='clear-filter'){S.filter='';S.category='';render();return}
 if(a==='retry-report'){S.reportKey=null;S.reportError=null;S.reportResult=null;render();return}
 if(a==='export')return exportCSV();
 if(a==='suspend'){
  if(!S.cart.length){toast('Carrinho vazio');return}
  const x=S.cart[0];await api('/record',{kind:'previews',unit:S.unit,title:'Venda suspensa',data:{items:S.cart.map(p=>({variant_id:p.variant_id,quantity:p.quantity})),quantity:S.cart.reduce((a,p)=>a+p.quantity,0)}});S.cart=[];S.reservation=null;S.preview=null;await done('Venda suspensa');return
 }
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,[data-product],[data-page]');if(!t)return;
 const d=t.dataset;
 run(async()=>{
  if(d.detail==='public'){const b=document.querySelector('[data-public-product="'+CSS.escape(d.id)+'"]');if(b)b.click();return}
  if(d.detail==='module')return showModule(d.id);
  if(d.detail==='trend')return showTrend();
  if(d.detail==='metric')return showMetric(Number(d.id));
  if(d.detail==='product')return productDetail(d.id);
  if(d.detail==='record')return showRecord(d.id);
  if(d.detail==='report')return showReport(Number(d.id));
  if(d.detail==='account')return showAccount(d.id);
  if(d.detail==='platform')return showCompany(d.id);
  if(d.page){closeModal();return go(d.page)}
  if(d.action)return handleAction(d.action);
  if(d.product)return productDetail(d.product);
  if(d.add)return S.data.products.filter(p=>p.id===S.data.products.find(x=>x.variant_id===d.add)?.id).length>1?productDetail(d.add):addCart(d.add);
  if(d.remove){S.saleKey=null;S.cart=S.cart.filter(x=>x.variant_id!==d.remove);render();return}
  if(d.sale)return saleDetail(d.sale);
  if(d.question)return ask(d.question);
  if(d.recover){let r=S.data.records.find(x=>x.id===d.recover),v=JSON.parse(r.data);S.cart=[];S.preview=r.id;S.reservation=null;for(const i of v.items||[{variant_id:v.variant_id,quantity:v.quantity||1}]){let p=S.data.products.find(p=>p.variant_id===i.variant_id);if(p)S.cart.push({...p,quantity:i.quantity})}closeModal();go('pos');return}
  if(d.action===undefined&&d.recordView)return recordView(d.recordView);
 });
});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-action]');if(!t)return;const a=t.dataset.action;
 if(a.startsWith('campaign-')){e.stopImmediatePropagation();let id=a.slice(9),r=S.data.records.find(x=>x.id===id);run(async()=>{await api('/record/status',{id,status:r.status==='ativa'?'rascunho':'ativa'});await done('Campanha atualizada')});return}
 if(a.startsWith('reserve-sale-'))return;
 if(a.startsWith('record-view-')){e.stopImmediatePropagation();run(()=>recordView(a.slice(12)));return}
 if(a.startsWith('record-')){e.stopImmediatePropagation();run(()=>a==='record-labels'?labelPrint():newRecord(a.slice(7)));return}
 if(a.startsWith('op-')){e.stopImmediatePropagation();run(()=>operationForm(a.slice(3)));return}
 if(a.startsWith('act-')){e.stopImmediatePropagation();let [,type,...rest]=a.split('-');run(()=>operationForm(type,rest.join('-')));return}
 if(a.startsWith('status-')||a.startsWith('cancel-')){e.stopImmediatePropagation();let cancel=a.startsWith('cancel-'),id=a.slice(cancel?7:7);run(async()=>{await api('/record/status',{id,status:cancel?'cancelado':'lido'});await done()});return}
},true);
document.addEventListener('change',e=>{
 if(e.target.dataset.qty){let p=S.cart.find(x=>x.variant_id===e.target.dataset.qty);if(p){S.saleKey=null;p.quantity=Math.max(1,Math.min(available(p),Math.floor(+e.target.value)||1));render()}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){stopScan();closeModal();S.menu=false;$('.sidebar')?.classList.remove('open')}});
window.addEventListener('online',()=>{if(S.data)run(async()=>{await syncQueue();await refresh();render();toast('Conexão restabelecida')})});
window.addEventListener('offline',()=>{if(S.data)render()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();S.install=e});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=13').catch(()=>{}));
landing();

function barcode39(value){
 const m={'0':0x034,'1':0x121,'2':0x061,'3':0x160,'4':0x031,'5':0x130,'6':0x070,'7':0x025,'8':0x124,'9':0x064,A:0x109,B:0x049,C:0x148,D:0x019,E:0x118,F:0x058,G:0x00d,H:0x10c,I:0x04c,J:0x01c,K:0x103,L:0x043,M:0x142,N:0x013,O:0x112,P:0x052,Q:0x007,R:0x106,S:0x046,T:0x016,U:0x181,V:0x0c1,W:0x1c0,X:0x091,Y:0x190,Z:0x0d0,'-':0x085,'.':0x184,' ':0x0c4,'*':0x094};
 let s='*'+String(value).toUpperCase().split('').filter(c=>c!=='*'&&m[c]!==undefined).join('')+'*',x=10,bars='';
 for(const c of s){let mask=m[c];for(let i=0;i<9;i++){let w=mask&(1<<(8-i))?3:1;if(i%2===0)bars+='<rect x="'+x+'" y="0" width="'+w+'" height="32"/>';x+=w}x+=1}
 return '<svg viewBox="0 0 '+(x+10)+' 32" role="img" aria-label="Código de barras '+esc(value)+'" style="width:100%;max-height:38px;fill:#111;background:white">'+bars+'</svg>';
}
function qr(value){
 try{let q=qrcode(0,'M');q.addData(String(value));q.make();return q.createSvgTag({cellSize:2,margin:2,scalable:true})}catch{return ''}
}
function storefront(){
 const c=S.data.company,st=JSON.parse(c.settings||'{}'),ps=uniqueProducts(),cats=[...new Set(ps.map(p=>p.category))];
 return head(c.name,st.description||'Conheça nossa loja.',btn('Abrir catálogo','store-catalog','store','secondary')+btn('Compartilhar vitrine','share-store','file','secondary'))+
 '<section class="store-banner"><div><div class="eyebrow">Vitrine da loja</div><h2>Novidades para conhecer</h2><p>'+esc(st.description)+'</p><div class="actions">'+btn('Ver mercadorias','store-catalog','store')+'</div></div><div class="store-art">'+ps.slice(0,Math.min(3,Math.max(0,ps.length-4))).map(p=>photo(p.image)).join('')+'</div></section>'+
 '<div class="panel-head"><h2>Categorias</h2></div><div class="actions" style="margin-bottom:22px">'+cats.map(c=>'<button class="btn secondary small" data-storecat="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>'+
 '<div class="panel-head"><h2>Produtos em destaque</h2></div><div class="cards">'+ps.slice(0,4).map(productTile).join('')+'</div>'+
 '<section class="panel" style="margin-top:22px"><h2>Visite a loja</h2><p>'+esc(st.address||'Endereço não informado')+'</p><p>'+esc(st.hours||'')+'</p><p>Contato · '+esc(st.phone||'')+'</p></section>';
}
function myAccount(){
 const a=S.data.account||{},sales=a.sales||[],accounts=a.accounts||[];
 return head('Minha conta','Compras e parcelas vinculadas à conta.')+
 '<div class="metrics"><div class="metric"><span>Compras</span><strong>'+sales.length+'</strong></div><div class="metric"><span>Total comprado</span><strong>'+money(sales.reduce((n,s)=>n+s.total,0))+'</strong></div><div class="metric"><span>Saldo a pagar</span><strong>'+money(accounts.filter(r=>r.status==='aberto').reduce((n,r)=>{let d=JSON.parse(r.data);return n+d.amount-(d.paid||0)},0))+'</strong></div></div>'+
 '<h2>Histórico de compras</h2><div class="cards">'+(sales.length?sales.map(s=>'<article class="panel record clickable-card">'+cardHit('account','sale:'+s.id,'Compra '+s.id.slice(0,8))+'<span class="pill good">Concluída</span><h3>Compra '+esc(s.id.slice(0,8))+'</h3><p>'+date(s.created_at)+'</p><strong>'+money(s.total)+'</strong></article>').join(''):emptyGuide('myaccount','Nenhuma compra vinculada à conta'))+'</div>'+
 '<h2 style="margin-top:20px">Parcelas</h2><div class="cards">'+(accounts.length?accounts.map(r=>'<article class="panel record clickable-card">'+cardHit('account','bill:'+r.id,r.title)+'<h3>'+esc(r.title)+'</h3><strong>'+money(JSON.parse(r.data).amount)+'</strong><span class="pill">'+esc(r.status)+'</span></article>').join(''):emptyGuide('myaccount','Nenhuma parcela disponível'))+'</div>';
}
function adminForm(type){
 const p=S.data.products[0],titles={unit:'Cadastrar unidade',company:'Cadastrar empresa',employee:'Cadastrar funcionário',productEdit:'Editar produto',bulkPrice:'Preços em lote',variant:'Nova variação',price:'Alterar preço'};
 let fields=type==='productEdit'?select('Produto','product_id',uniqueProducts().map(p=>[p.id,p.name]))+field('Nome','name','text','',false)+field('Categoria','category','text','',false)+field('Descrição','description','text','',false)+select('Situação','active',[['1','Ativo'],['0','Inativo']])+select('Catálogo','public',[['1','Visível'],['0','Oculto']]):
 type==='bulkPrice'?select('Categoria','category',[['','Todas'],...[...new Set(S.data.products.map(p=>p.category))].map(c=>[c,c])])+field('Variação percentual','percent','number',0,true,'min="-90" max="500" step="0.01"'):
 type==='employee'?field('Nome','name')+field('E-mail','email','email')+field('Senha inicial','password','password','',true,'minlength="10" autocomplete="new-password"')+select('Perfil','role',Object.entries(roles).filter(([k])=>!['plataforma','cliente'].includes(k)))+'<p class="muted">Unidade vinculada · '+esc(S.data.units.find(u=>u.id===S.unit)?.name)+'</p>':type==='unit'||type==='company'?field('Nome','name'):
 type==='variant'?select('Produto','product_id',uniqueProducts().map(p=>[p.id,p.name]))+field('SKU','sku')+field('Código de barras','barcode','text','',false)+field('Características','attribute')+field('Preço em R$','price','number',0,true,'min="0.01" step="0.01"')+field('Custo em R$','cost','number',0,true,'min="0" step="0.01"')+field('Estoque inicial','quantity','number',0,true,'min="0"'):
 variantsSelect()+field('Novo preço em R$','price','number',p? p.price/100:0,true,'min="0.01" step="0.01"');
 formModal(titles[type],fields,'Salvar',async f=>{await api('/admin',{...f,type,unit:S.unit,price:cents(f.price),cost:cents(f.cost),quantity:+f.quantity});await done('Cadastro atualizado')});
}
function installApp(){
 if(S.install){S.install.prompt();S.install=null;return}
 modal('Instalar Ruma','<div class="form"><p>No celular, abra o menu do navegador e selecione “Adicionar à tela inicial” ou “Instalar aplicativo”. No iPhone, use Compartilhar e Adicionar à Tela de Início.</p><button class="btn" data-action="close">Entendi</button></div>');
}
function queue(path,body){
 const q=JSON.parse(localStorage.getItem('ruma_queue')||'[]');q.push({path,body,company:S.data.company.id,role:S.data.role,token:S.token});localStorage.setItem('ruma_queue',JSON.stringify(q));
}
async function syncQueue(){
 const q=JSON.parse(localStorage.getItem('ruma_queue')||'[]');if(!q.length){toast('Nenhum rascunho pendente');return}
 if(!navigator.onLine){toast('Conecte-se para sincronizar');return}
 let remaining=[];
 for(const x of q){try{if(x.token!==S.token){remaining.push(x);continue}await api(x.path,x.body,x.token)}catch{remaining.push(x)}}
 localStorage.setItem('ruma_queue',JSON.stringify(remaining));if(S.data){await refresh();render()}toast(remaining.length?remaining.length+' rascunhos aguardam sincronização':'Rascunhos sincronizados');
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-storecat]');if(b){go('catalog');S.category=b.dataset.storecat;render()}let a=e.target.closest('[data-action="store-catalog"]');if(a)go('catalog')});
function loginForm(){return chooseProfiles()}
function credentialForm(){
 formModal('Entrar na loja',field('Código da empresa','company_id','text','',true,'autocomplete="organization"')+field('E-mail','email','email','',true,'autocomplete="username"')+field('Senha','password','password','',true,'autocomplete="current-password"')+'<p class="form-hint">Use as credenciais fornecidas pelo responsável da loja.</p>','Entrar',async f=>{
  let r=await api('/login',f,null);S.token=r.token;localStorage.setItem('ruma_token',r.token);localStorage.removeItem('ruma_offline_state');S.unit=null;await refresh();closeModal();S.page='dashboard';render();toast('Acesso autorizado');
 });
}
function roleDashboard(){
 const role=S.data.role;if(['proprietario','plataforma','gerente','financeiro'].includes(role))return dashboard();
 const titles={vendedor:'Área do vendedor',caixa:'Área do caixa',estoquista:'Área do estoque',comprador:'Área de compras'};
 const links={vendedor:[['previews','Pré-vendas','file'],['reservations','Reservas','tag'],['catalog','Consultar produtos','store'],['goals','Metas','target']],caixa:[['pos','Frente de caixa','cart'],['cash','Caixa','wallet'],['previews','Pré-vendas','file'],['returns','Trocas e devoluções','swap']],estoquista:[['inventory','Inventário','scan'],['stock','Estoque','box'],['transfers','Transferências','truck'],['labels','Etiquetas','tag']],comprador:[['purchases','Compras','file'],['suppliers','Fornecedores','store'],['stock','Estoque','box']]};
 const low=[...new Map(S.data.products.filter(p=>available(p)<=p.minimum).map(p=>[p.id,p])).values()];
 return head(titles[role]||'Visão geral','Atalhos para a operação da unidade.')+
 '<div class="feature-grid role-links">'+(links[role]||[]).filter(([k])=>pages().includes(k)).map(([k,n,i],j)=>'<button class="feature role-link" data-page="'+k+'">'+(['pos','inventory','purchases','cash'].includes(k)?'<div class="role-image">'+scene(({pos:0,inventory:1,purchases:2,cash:3})[k])+'</div>':'')+'<div><h3>'+n+'</h3><p>'+esc(descriptions[k]||'Consulte os registros da unidade.')+'</p><span class="role-open">Abrir área</span></div></button>').join('')+'</div>'+
 '<section class="panel" style="margin-top:20px"><div class="panel-head"><h2>Mercadorias para conferência</h2><span class="pill warn">'+low.length+' itens</span></div><div class="cards">'+low.slice(0,4).map(productTile).join('')+'</div></section>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action^="reserve-sale-"]');if(!b)return;
 const r=S.data.records.find(x=>x.id===b.dataset.action.slice(13));if(!r)return;
 const d=JSON.parse(r.data),p=S.data.products.find(p=>p.variant_id===d.variant_id);if(!p)return;
 S.cart=[{...p,quantity:d.quantity}];S.reservation=r.id;S.saleKey=null;closeModal();go('pos');
},true);
async function loadPlatform(){
 await run(async()=>{let r=await api('/platform',{});if(!$('#platform-cards'))return;
 S.platformCompanies=r.companies;$('#platform-cards').innerHTML=r.companies.map(c=>{let s=JSON.parse(c.settings||'{}');return '<article class="panel record clickable-card">'+cardHit('platform',c.id,c.name)+'<span class="pill">'+esc(s.plan||'Essencial')+'</span><h3>'+esc(c.name)+'</h3><p>Unidades · '+esc(s.unitLimit||100)+'</p><p>Funcionários · '+esc(s.staffLimit||100)+'</p><button class="btn secondary" data-plan="'+c.id+'">Configurar plano</button></article>'}).join('');
 });
}
function platformPage(){return head('Administração SaaS','Empresas e limites de assinatura.',btn('Nova empresa','admin-company'))+'<div class="cards" id="platform-cards"><p class="empty">Carregando empresas…</p></div>'}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-plan]');if(!b)return;
 formModal('Configurar plano',field('Plano','plan','text',safeData(S.platformCompanies?.find(c=>c.id===b.dataset.plan)?.settings).plan||'Essencial')+field('Limite de unidades','unitLimit','number',safeData(S.platformCompanies?.find(c=>c.id===b.dataset.plan)?.settings).unitLimit||100,true,'min="1"')+field('Limite de funcionários','staffLimit','number',safeData(S.platformCompanies?.find(c=>c.id===b.dataset.plan)?.settings).staffLimit||100,true,'min="1"'),'Salvar plano',async f=>{await api('/admin',{type:'plan',company_id:b.dataset.plan,plan:f.plan,unitLimit:+f.unitLimit,staffLimit:+f.staffLimit,unit:S.unit});closeModal();await loadPlatform();toast('Plano atualizado')});
});
async function shareStore(){
 const url=location.origin+location.pathname+'#loja/'+S.data.company.id;
 modal('Compartilhar vitrine','<div class="form"><p>Link da vitrine desta empresa.</p><input readonly value="'+esc(url)+'"><button class="btn" id="copy-store">Copiar link</button></div>');
 $('#copy-store').onclick=()=>run(async()=>{await navigator.clipboard.writeText(url);toast('Link copiado')});
}
async function loadPublicStore(company){
 $('#app').innerHTML='<div class="loading">Carregando vitrine…</div>';
 await run(async()=>{
  try{let d=await api('/public/store/'+encodeURIComponent(company),undefined,null);S.public=d;S.publicCompany=company;S.publicFilter='';renderPublic()}
  catch(e){$('#app').innerHTML='<div class="section"><h1>Vitrine indisponível</h1><p>'+esc(e.message)+'</p><button class="btn" data-action="landing">Página inicial</button></div>'+footer()}
 });
}
function renderPublic(){
 const d=S.public,c=d.company,st=JSON.parse(c.settings||'{}'),ps=[...new Map(d.products.filter(p=>(p.name+' '+p.category).toLowerCase().includes(S.publicFilter.toLowerCase())).map(p=>[p.id,p])).values()];
 $('#app').innerHTML='<header class="top">'+logo()+'<nav><button class="btn secondary" data-action="install">Instalar aplicativo</button></nav></header>'+
 '<main class="section"><div class="eyebrow">Vitrine da loja</div><h1 style="font-size:clamp(2.5rem,6vw,5rem);margin:8px 0">'+esc(c.name)+'</h1><p class="muted">'+esc(st.description)+'</p>'+
 '<div class="toolbar" style="margin-top:20px"><input id="public-search" placeholder="Buscar mercadoria" value="'+esc(S.publicFilter)+'"></div>'+
 '<div class="cards">'+(ps.length?ps.map(p=>'<article class="tile clickable-card">'+cardHit('public',p.id,p.name)+photo(p.image)+'<div class="tile-body"><span class="eyebrow">'+esc(p.category)+'</span><h3>'+esc(p.name)+'</h3><strong class="price">'+money(p.price)+'</strong><button class="btn secondary" data-public-product="'+p.id+'">Escolher variação</button></div></article>').join(''):'<div class="empty-guide"><div><h2>Nenhuma mercadoria encontrada</h2><p>Altere a busca ou consulte novamente quando a loja publicar produtos.</p></div></div>')+'</div>'+
 assistantPanel(true)+'<section class="panel" style="margin-top:24px"><h2>Informações da loja</h2><p>'+esc(st.address)+'</p><p>'+esc(st.hours)+'</p><p>'+esc(st.phone)+'</p></section></main>'+footer();
 bindAssistant();
 $('#public-search').oninput=e=>{let pos=e.target.selectionStart;S.publicFilter=e.target.value;renderPublic();let n=$('#public-search');n.focus();n.setSelectionRange(pos,pos)};
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-public-product]');if(!b)return;
 const d=S.public,vs=d.products.filter(p=>p.id===b.dataset.publicProduct);
 formModal(vs[0].name,photo(vs[0].image)+select('Variação','variant_id',vs.map(p=>[p.variant_id,p.attribute+' · '+money(p.price)]))+select('Unidade','unit',d.units.map(u=>[u.id,u.name]))+field('Seu nome','customer')+field('Quantidade','quantity','number',1,true,'min="1" max="99"'),'Solicitar reserva',async f=>{
  await api('/public/reserve',{...f,company_id:d.company.id,quantity:+f.quantity},null);closeModal();toast('Reserva solicitada');
 });
});
function inventoryScan(variant){
 operationForm('inventory');const s=$('#dialog-form select[name="variant_id"]');if(s)s.value=variant;
}
function setManifest(){
 const role=S.data?.role;let link=document.querySelector('link[rel="manifest"]');
 if(link)link.href=role==='vendedor'?'./manifest-vendedor.webmanifest':role==='estoquista'?'./manifest-estoque.webmanifest':'./manifest.webmanifest';
}
async function bootMode(){
 const mode=new URLSearchParams(location.search).get('modo');
 if(!S.token){chooseProfiles();return}
 try{await refresh()}catch{chooseProfiles();return}
 if(!S.data)return;
 if(!S.data.employee&&S.data.role!==mode)await run(()=>switchSession(mode,S.data.company.id));
 if(S.data.role===mode)go(mode==='estoquista'?'inventory':'previews');
}
function importProducts(){
 modal('Importar produtos por CSV','<form class="form" id="import-form"><p class="muted">Use cabeçalho nome;sku;categoria;preco;custo;quantidade. Os valores monetários são em reais.</p><input type="file" name="file" accept=".csv,text/csv" required><button class="btn">Importar</button></form>');
 $('#import-form').onsubmit=e=>{e.preventDefault();let file=e.target.file.files[0];run(async()=>{
  if(!file||file.size>100000)throw Error('Arquivo inválido ou maior que 100 KB');
  let text=(await file.text()).replace(/^\uFEFF/,'').trim(),lines=text.split(/\r?\n/),header=lines.shift().toLowerCase().split(';').map(x=>x.trim());
  let required=['nome','sku','categoria','preco','custo','quantidade'];if(required.some(k=>!header.includes(k))||lines.length>50)throw Error('Cabeçalho inválido ou mais de 50 linhas');
  let count=0;for(const line of lines){if(!line.trim())continue;let v=Object.fromEntries(header.map((k,i)=>[k,line.split(';')[i]?.trim()||'']));
   try{await api('/product',{unit:S.unit,name:v.nome,sku:v.sku,category:v.categoria,price:cents(v.preco),cost:cents(v.custo),quantity:Number(v.quantidade),image:0});count++}catch(err){await refresh();closeModal();render();throw Error(count+' produtos importados. Linha '+(count+2)+': '+err.message)}
  }await done(count+' produtos importados');
 })};
}
