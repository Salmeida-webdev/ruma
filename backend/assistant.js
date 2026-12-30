// Consultas estruturadas. Todas as consultas são limitadas à empresa e às unidades autorizadas.
export async function answerAssistant(db,s,input,h,{publicAccess=false}={}){
 const {rows,one,stmt,id,clean,allow,validateUnit,fail}=h;
 const question=clean(input.question,300);
 if(!question)fail('Informe uma pergunta');
 const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const q=norm(question),money=n=>(Number(n||0)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 const company=s.company_id,unit=clean(input.unit);
 if(!publicAccess)await validateUnit(db,s,unit);
 const unitRows=await rows(db,'SELECT id,name FROM units WHERE company_id=?',company);
 const units=[];
 for(const u of unitRows){if(publicAccess){units.push(u);continue}try{await validateUnit(db,s,u.id);units.push(u)}catch{}}
 const current=units.find(u=>u.id===unit)||units[0];
 if(!current)fail('Nenhuma unidade autorizada',403);
 const named=units.filter(u=>norm(u.name).length>2&&q.includes(norm(u.name)));
 const all=/outras? (lojas?|unidades?)|filiais|qual (loja|unidade|filial)|todas? (as )?(lojas?|unidades?)|compar/.test(q);
 const scope=named.length?named:all?units:current?[current]:[];
 const can=k=>!publicAccess&&allow(s,k);
 const scopeIds=scope.map(u=>u.id);
 const result={answer:'',items:[],sources:[],intent:'ajuda',voiceLanguage:'pt-BR'};
 const source=t=>{if(!result.sources.includes(t))result.sources.push(t)};
 const unitName=u=>units.find(x=>x.id===u)?.name||'Unidade';
 const productWords=q.replace(/[^a-z0-9., ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!new Set(('tem temos tenho existe possui possuiem qual quais quanto quantos quantas produto produtos mercadoria mercadorias tamanho tamanhos cor cores preco precos custa custam valor valores estoque estao disponivel disponiveis unidade unidades loja lojas filial filiais branca branco preto preta azul verde vermelho vermelha tamanho tamanho tamanho tamanho com para por em uma um de da do das dos na no nas nos e o a os as algum alguma menos mais reais real ate entre semelhante similares parecido parecidos combina combinacao combinar mostrar mostre procure buscar busque consultar consulte consultar quero gostaria necessario necessario codigo barras sku promocao promocoes desconto descontos').split(' ')).has(w));
 const human=/atendimento humano|falar com (um |o |a )?(atendente|vendedor|pessoa)|contato da loja/.test(q);
 const isFinance=/financeir|contas? a pagar|contas? a receber|despesas?|parcelas?|recebimentos?|caixa/.test(q);
 const isSales=/vendas?|vendemos|fatur|ticket|mais vendid|desempenho|tendencia|compar.*(lojas|unidades|filiais)|margem|lucro/.test(q);
 const isStock=/reposi|ruptura|estoque minimo|esgotad|falta|cobertura|giro|encalh|sem vender|sem moviment|excesso|liquidacao|curva abc|capital investido/.test(q);
 const isGoal=/meta|comiss|vendedor.*proxim|desempenho.*equipe/.test(q);
 const isReservation=/reservas?.*(venc|expir|cliente)|clientes?.*reservas?/.test(q);
 const publicOnly=publicAccess||s.role==='cliente';
 const daysMatch=q.match(/(\d{1,3})\s*dias/),days=Math.max(1,Math.min(365,daysMatch?Number(daysMatch[1]):/hoje/.test(q)?1:/mes/.test(q)?30:30));
 const period=days===1?'hoje':'nos últimos '+days+' dias';
 const dateClause="date(sa.created_at,'-3 hours') >= date('now','-3 hours',?)";
 const since='-'+(days-1)+' days';
 const advanced=/curva abc|capital investido|margem.*colecao|colecao.*margem|desempenho.*vendedor|vendedor.*(vende|desempenho|meta)|divergencia.*estoque|divergencia.*inventario|tendencia|transfer.*unidade|compar.*(lojas|unidades|filiais)/.test(q);
 const preference=/preferencias? (do|da|de) (cliente|consumidor)/.test(q);
 if(advanced&&!publicOnly){
  if(!can('reports')&&!can('stock'))result.answer='Seu perfil não tem acesso a esta análise.';
  else if(/margem|capital investido|vendedor|tendencia|compar/.test(q)&&!can('reports'))result.answer='Seu perfil não tem acesso aos indicadores gerenciais.';
  else{
   const ins=await analyzeOperations(db,company,scopeIds,units,q,days,h);
   Object.assign(result,ins);
  }
 }else if(preference&&!publicOnly){
  if(!can('clients'))result.answer='Seu perfil não tem acesso às preferências de clientes.';
  else{
   const clients=await rows(db,"SELECT title,data FROM records WHERE company_id=? AND unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND kind='clients'",company,...scopeIds);
   const matches=clients.filter(r=>norm(r.title).length>3&&q.includes(norm(r.title)));
   result.answer=matches.length?matches.map(r=>r.title+' · '+(JSON.parse(r.data).preferences||'Sem preferências autorizadas registradas')).join(' | '):'Informe o nome completo de um cliente cadastrado para consultar preferências autorizadas.';
   result.intent='clientes';source('Preferências registradas no cadastro autorizado');
  }
 }else if(human){
  const companyRow=await one(db,'SELECT settings FROM companies WHERE id=?',company);
  let settings={};try{settings=JSON.parse(companyRow?.settings||'{}')}catch{}
  result.intent='atendimento';result.answer=settings.phone?'Para atendimento humano, entre em contato com a loja pelo telefone '+String(settings.phone).slice(0,40)+'.':'A loja ainda não informou um telefone de atendimento. Consulte as informações da unidade ou procure um atendente presencialmente.';source('Contato cadastrado da loja');
 }else if(!publicOnly&&isReservation){
  if(!can('reservations')){result.answer='Seu perfil não tem acesso às reservas.'}
  else{
   const rs=await rows(db,"SELECT title,data,status FROM records WHERE company_id=? AND unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND kind='reservations' AND status='ativa' ORDER BY CAST(json_extract(data,'$.expires') AS INTEGER) LIMIT 10",company,...scopeIds);
   result.intent='reservas';result.answer=rs.length?'Reservas ativas, por ordem de vencimento. '+rs.map(r=>{const d=JSON.parse(r.data);return (d.customer||'Cliente')+' · '+r.title+(d.expires?' · '+new Date(d.expires*1000).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}):'')}).join(' | '):'Nenhuma reserva ativa encontrada nas unidades consultadas.';source('Reservas da empresa')
  }
 }else if(!publicOnly&&isGoal){
  if(!can('reports')&&!can('goals'))result.answer='Seu perfil não tem acesso ao desempenho consolidado da equipe.'
  else{
   const gs=await rows(db,"SELECT title,data,status FROM records WHERE company_id=? AND unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND kind IN ("+(can('reports')?"'goals','commissions'":"'goals'")+") ORDER BY created_at DESC LIMIT 12",company,...scopeIds);
   result.intent='metas';result.answer=gs.length?gs.map(r=>{const d=JSON.parse(r.data);return r.title+' · '+money(d.amount)+' · '+r.status}).join(' | '):'Não há metas ou comissões registradas neste recorte.';source('Metas e comissões registradas')
  }
 }else if(!publicOnly&&isFinance){
  if(!can('reports')&&!can('payables'))result.answer='Seu perfil não tem acesso ao resumo financeiro.'
  else{
   const rs=await rows(db,"SELECT kind,data,status FROM records WHERE company_id=? AND unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND kind IN ('payables','receivables') AND status='aberto'",company,...scopeIds);
   let payable=0,receivable=0,overdue=0;const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
   for(const r of rs){const d=JSON.parse(r.data),balance=Math.max(0,Number(d.amount||0)-Number(d.paid||0));if(r.kind==='payables')payable+=balance;else receivable+=balance;if(d.due&&d.due<today)overdue+=balance}
   result.intent='financeiro';result.answer='Saldo em aberto nas unidades consultadas. A pagar '+money(payable)+' · A receber '+money(receivable)+' · Vencido '+money(overdue)+'.';source('Contas em aberto')
  }
 }else if(!publicOnly&&isStock){
  if(!can('stock')&&!can('reports'))result.answer='Seu perfil não tem acesso a esta análise de estoque.'
  else{
   const vs=await rows(db,"SELECT v.id,v.attribute,v.minimum,v.cost,p.name,st.unit_id,st.quantity,st.reserved FROM stock st JOIN variants v ON v.id=st.variant_id AND v.company_id=st.company_id JOIN products p ON p.id=v.product_id AND p.company_id=v.company_id WHERE st.company_id=? AND st.unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND p.active=1",company,...scopeIds);
   const sales=await rows(db,"SELECT i.variant_id,sa.unit_id,SUM(i.quantity) qty FROM sale_items i JOIN sales sa ON sa.id=i.sale_id WHERE sa.company_id=? AND sa.unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND "+dateClause+" GROUP BY i.variant_id,sa.unit_id",company,...scopeIds,since);
   const sold=new Map(sales.map(x=>[x.variant_id+'|'+x.unit_id,x.qty]));
   const pending=await rows(db,"SELECT unit_id,data FROM records WHERE company_id=? AND kind='purchases' AND status='pendente' AND unit_id IN ("+scopeIds.map(()=>'?').join(',')+")",company,...scopeIds);
   const suppliers=await rows(db,"SELECT unit_id,title,data FROM records WHERE company_id=? AND kind='suppliers' AND unit_id IN ("+scopeIds.map(()=>'?').join(',')+")",company,...scopeIds);
   const incoming=new Map();
   for(const r of pending){const d=JSON.parse(r.data),k=d.variant_id+'|'+r.unit_id,old=incoming.get(k)||{qty:0,term:null};old.qty+=Number(d.quantity)||0;const supplier=suppliers.find(x=>x.unit_id===r.unit_id&&norm(x.title)===norm(d.supplier));const term=supplier?Number(JSON.parse(supplier.data).term):0;if(term>0)old.term=Math.max(old.term||0,term);incoming.set(k,old)}
   const slow=/encalh|sem vender|sem moviment|liquidacao|excesso/.test(q);
   const analysis=vs.map(v=>{const available=v.quantity-v.reserved,n=sold.get(v.id+'|'+v.unit_id)||0,avg=n/days;const inc=incoming.get(v.id+'|'+v.unit_id)||{qty:0,term:null};return {...v,available,n,avg,incoming:inc.qty,term:inc.term,coverage:avg?available/avg:null,suggested:avg&&inc.term?Math.max(0,Math.ceil(avg*(inc.term+7)+v.minimum-available-inc.qty)):null}}).filter(v=>slow?v.n===0:v.available<=v.minimum||(v.coverage!==null&&v.coverage<7)).sort((a,b)=>slow?a.available-b.available:(a.coverage??999)-(b.coverage??999)).slice(0,10);
   result.intent='estoque';result.answer=analysis.length?analysis.map(v=>v.name+' · '+v.attribute+' · '+unitName(v.unit_id)+' · '+v.available+' disponíveis · '+v.n+' vendidos em '+days+' dias'+(v.coverage===null?' · sem giro medido':' · cobertura estimada '+v.coverage.toFixed(1).replace('.',',')+' dias')).join(' | '):'Nenhum item atende ao critério no período consultado.';
   if(/compr|repor|reposi/.test(q)&&analysis.length){
    result.answer+=' Compras pendentes por item, na mesma ordem: '+analysis.map(v=>v.incoming+' un.').join(', ')+'.';
    result.answer+=' '+analysis.map(v=>v.name+' · '+v.attribute+': '+(v.suggested===null?'sem prazo de fornecedor associado ou histórico suficiente para estimar compra':v.suggested+' un. sugeridas (prazo '+v.term+' dias e horizonte adicional de 7 dias)')).join(' | ')+'. A compra exige aprovação humana.';
    source('Pedidos pendentes e prazos cadastrados de fornecedores');
   }
   source('Saldos e reservas por variação');source('Vendas registradas no período')
  }
 }else if(!publicOnly&&isSales){
  if((/margem|lucro/.test(q)&&!can('reports'))||(!can('reports')&&!can('sales')))result.answer='Seu perfil não tem acesso aos dados de vendas.'
  else{
   const byProduct=/produto|variacao|categoria|mais vendid|menos vendid/.test(q);
   if(byProduct){
    const rs=await rows(db,"SELECT p.name,v.attribute,SUM(i.quantity) qty,SUM(i.quantity*i.price) gross,SUM(i.quantity*i.cost) cost FROM sale_items i JOIN sales sa ON sa.id=i.sale_id JOIN variants v ON v.id=i.variant_id JOIN products p ON p.id=v.product_id WHERE sa.company_id=? AND sa.unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND "+dateClause+" GROUP BY v.id ORDER BY qty DESC LIMIT 10",company,...scopeIds,since);
    result.answer=rs.length?rs.map(x=>x.name+' · '+x.attribute+' · '+x.qty+' un. · '+money(x.gross)).join(' | '):'Não há itens vendidos '+period+'.';
   }else if(/margem|lucro/.test(q)&&can('reports')){
    const r=await one(db,"SELECT COALESCE(SUM(i.quantity*i.price),0) gross,COALESCE(SUM(i.quantity*i.cost),0) cost FROM sale_items i JOIN sales sa ON sa.id=i.sale_id WHERE sa.company_id=? AND sa.unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND "+dateClause,company,...scopeIds,since);
    result.answer='Margem bruta estimada dos itens '+period+': '+money(r.gross-r.cost)+' antes de descontos, despesas e devoluções. Custo histórico '+money(r.cost)+'.';
   }else{
    const rs=await rows(db,"SELECT sa.unit_id,COUNT(*) count,COALESCE(SUM(sa.total),0) total FROM sales sa WHERE sa.company_id=? AND sa.unit_id IN ("+scopeIds.map(()=>'?').join(',')+") AND "+dateClause+" GROUP BY sa.unit_id",company,...scopeIds,since);
    const n=rs.reduce((a,x)=>a+x.count,0),total=rs.reduce((a,x)=>a+x.total,0);
    result.answer=n?period+': '+n+' vendas · '+money(total)+' · ticket médio '+money(Math.round(total/n))+'. '+rs.map(x=>unitName(x.unit_id)+' '+money(x.total)).join(' | '):'Nenhuma venda registrada '+period+'.';
   }
   result.intent='vendas';source('Vendas e itens registrados no período')
  }
 }else if(publicOnly&&(advanced||preference||isSales||isFinance||isGoal||isReservation||/60 dias|curva abc|capital investido/.test(q))){
  result.answer='Essa informação é interna da loja. Posso ajudar com produtos, disponibilidade, preços e promoções públicas.';
 }else{
  const catalog=await rows(db,"SELECT p.id product_id,p.name,p.category,p.brand,v.id variant_id,v.sku,v.barcode,v.attribute,v.price,st.unit_id,st.quantity-st.reserved available FROM products p JOIN variants v ON v.product_id=p.id AND v.company_id=p.company_id JOIN stock st ON st.variant_id=v.id AND st.company_id=v.company_id WHERE p.company_id=? AND p.active=1 AND (?=0 OR p.public=1) AND st.unit_id IN ("+scopeIds.map(()=>'?').join(',')+") LIMIT 5000",company,publicOnly?1:0,...scopeIds);
  const exact=catalog.filter(p=>(p.sku&&q.includes(norm(p.sku)))||(p.barcode&&q.includes(norm(p.barcode))));
  const colorMatch=q.match(/\b(branc[oa]s?|pret[oa]s?|azul|azuis|verdes?|vermelh[oa]s?|marinho|escuro|claro|marrom|cinza|amarelo|amarela|rosa)\b/);
  const colorRoot=w=>norm(w).replace(/s$/,'').replace(/[oa]$/,'');
  const size=q.match(/(?:tamanho|numero|numeracao|nº)\s*(pp|p|m|gg|g|xg|xxg|\d{2})\b/);
  const words=productWords.filter(w=>catalog.some(p=>norm(p.name+' '+p.category+' '+p.brand+' '+p.attribute).includes(w)));
  const cap=q.match(/(?:menos de|ate|abaixo de|barat[oa]s? ate)\s*(?:r\$\s*)?(\d+(?:[.,]\d{1,2})?)/);
  const max=cap?Math.round(Number(cap[1].replace(',','.'))*100):Infinity;
  const promo=/promoc|desconto|oferta/.test(q);
  let found=exact.length?exact:catalog.filter(p=>!words.length||words.every(w=>norm(p.name+' '+p.category+' '+p.brand+' '+p.attribute).includes(w)));
  if(!words.length&&!exact.length&&!cap&&!promo&&!/produto|catalog|pagamento|combina|similar|semelhante|tamanho|disponivel|estoque|preco/.test(q)){
   result.answer='Posso consultar produtos, preços, tamanhos, disponibilidade, promoções e reservas. Pergunte, por exemplo, “Tem camiseta tamanho G?”';
  }else{
   found=found.filter(p=>p.price<=max&&(!colorMatch||norm(p.name+' '+p.attribute).split(/[^a-z0-9]+/).some(w=>colorRoot(w)===colorRoot(colorMatch[1])))&&(!size||norm(p.attribute).split(/[^a-z0-9]+/).includes(size[1])));
   if(/similar|semelhante|substitut|combinac|combina/.test(q)&&words.length){
    const base=catalog.filter(p=>words.every(w=>norm(p.name+' '+p.category+' '+p.brand+' '+p.attribute).includes(w)));
    const ids=new Set(base.map(p=>p.product_id)),cats=new Set(base.map(p=>p.category));
    const combo=/combinac|combina/.test(q);
    found=catalog.filter(p=>!ids.has(p.product_id)&&(combo?!cats.has(p.category):cats.has(p.category))&&p.price<=max&&p.available>0);
    source(combo?'Sugestões por categorias diferentes':'Sugestões da mesma categoria');
   }
   if(promo){
    const campaigns=await rows(db,"SELECT unit_id,data FROM records WHERE company_id=? AND kind='promotions' AND status='ativa' AND unit_id IN ("+scopeIds.map(()=>'?').join(',')+")",company,...scopeIds);
    found=found.flatMap(p=>{let best=0;for(const c of campaigns){const d=JSON.parse(c.data);if(c.unit_id!==p.unit_id||d.start&&Date.parse(d.start)>Date.now()||d.end&&Date.parse(d.end)<Date.now()||d.min||d.category&&norm(d.category)!==norm(p.category))continue;best=Math.max(best,Number(d.percent)||0)}return best>0?[{...p,percent:best}]:[]});
    source('Campanhas ativas sem condição de carrinho');
   }
   const seen=new Set();result.items=found.filter(p=>{const k=p.variant_id+'|'+p.unit_id;if(seen.has(k))return false;seen.add(k);return true}).slice(0,10).map(p=>({...p,unit_name:unitName(p.unit_id)}));
   result.intent='catalogo';result.answer=result.items.length?'Encontrei '+result.items.length+' opção(ões) no catálogo'+(cap?' dentro do valor informado':'')+'. Confira as variações e a disponibilidade abaixo.':'Não encontrei opções para esses critérios. Tente outro nome, tamanho, unidade ou faixa de preço.';
   if(/pagamento|condicoes/.test(q))result.answer+=' As formas disponíveis no caixa incluem dinheiro, Pix, crédito, débito e crediário sujeito a cadastro e limite.';
   source('Catálogo e saldo por unidade');
  }
 }
 if(!result.sources.length)source('Permissões do perfil e dados disponíveis');
 if(!publicAccess){
  const owner=s.user_id||s.token_hash;
  await stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),company,current.id,'conversations',question,'respondida',JSON.stringify({answer:result.answer,role:s.role,owner,intent:result.intent,sources:result.sources})).run();
 }
 return result;
}

async function analyzeOperations(db,company,ids,units,q,days,h){
 const {rows,one}=h,marks=ids.map(()=>'?').join(','),money=n=>(Number(n||0)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 const unitName=id=>units.find(u=>u.id===id)?.name||'Unidade';
 const out={intent:'analise',answer:'',items:[],sources:[]};
 if(/divergencia/.test(q)){
  const rs=await rows(db,"SELECT title,unit_id,status,data FROM records WHERE company_id=? AND unit_id IN ("+marks+") AND kind='inventory' ORDER BY created_at DESC LIMIT 100",company,...ids);
  const dif=rs.map(r=>({...r,d:JSON.parse(r.data)})).filter(r=>r.d.difference!==0).slice(0,10);
  out.answer=dif.length?dif.map(r=>r.title+' · '+unitName(r.unit_id)+' · diferença '+r.d.difference+' un. · '+r.status).join(' | '):'Nenhuma divergência encontrada nas últimas contagens.';
  out.sources=['Contagens de inventário registradas'];return out;
 }
 if(/capital investido|transfer/.test(q)){
  const stock=await rows(db,"SELECT st.unit_id,st.variant_id,st.quantity,st.reserved,v.cost,v.attribute,p.name FROM stock st JOIN variants v ON v.id=st.variant_id JOIN products p ON p.id=v.product_id WHERE st.company_id=? AND st.unit_id IN ("+marks+") AND p.active=1",company,...ids);
  if(/capital investido/.test(q)){
   const total=stock.reduce((a,v)=>a+v.quantity*v.cost,0);
   out.answer='Capital ao custo cadastrado '+money(total)+'. '+ids.map(id=>unitName(id)+' '+money(stock.filter(v=>v.unit_id===id).reduce((a,v)=>a+v.quantity*v.cost,0))).join(' | ');
  }else{
   const pairs=[];for(const a of stock){if(a.quantity-a.reserved>0)continue;for(const b of stock){if(b.variant_id===a.variant_id&&b.unit_id!==a.unit_id&&b.quantity-b.reserved>1)pairs.push(a.name+' · '+a.attribute+' · '+unitName(b.unit_id)+' → '+unitName(a.unit_id)+' · até '+(b.quantity-b.reserved-1)+' un.')}}
   out.answer=pairs.length?'Sugestões para análise humana, preservando uma unidade na origem. '+pairs.slice(0,10).join(' | '):'Não há transferência sugerida entre as unidades autorizadas com o critério atual.';
  }
  out.sources=['Saldos, reservas e custos cadastrados'];return out;
 }
 const since='-'+(days-1)+' days',clause="date(sa.created_at,'-3 hours') >= date('now','-3 hours',?)";
 const rs=await rows(db,"SELECT sa.unit_id,sa.seller,p.collection,p.name,v.attribute,SUM(i.quantity) qty,SUM(i.quantity*i.price) gross,SUM(i.quantity*i.cost) cost FROM sale_items i JOIN sales sa ON sa.id=i.sale_id JOIN variants v ON v.id=i.variant_id JOIN products p ON p.id=v.product_id WHERE sa.company_id=? AND sa.unit_id IN ("+marks+") AND "+clause+" GROUP BY sa.unit_id,sa.seller,p.id,v.id",company,...ids,since);
 const group=(key)=>{const m=new Map();for(const r of rs){const k=key(r),v=m.get(k)||{qty:0,gross:0,cost:0};v.qty+=r.qty;v.gross+=r.gross;v.cost+=r.cost;m.set(k,v)}return [...m.entries()]};
 if(!rs.length){out.answer='Não há vendas suficientes no período consultado para calcular esta análise.';out.sources=['Itens de vendas do período'];return out}
 if(/curva abc/.test(q)){
  const list=group(r=>r.name+' · '+r.attribute).sort((a,b)=>b[1].gross-a[1].gross),total=list.reduce((a,x)=>a+x[1].gross,0);let acc=0;
  out.answer='Curva ABC por receita bruta, usando faixas acumuladas de 80% e 95%. '+list.slice(0,10).map(([k,v])=>{const share=total?acc/total:0;acc+=v.gross;return k+' · classe '+(share<.8?'A':share<.95?'B':'C')+' · '+money(v.gross)}).join(' | ');
 }else if(/margem.*colecao|colecao.*margem/.test(q)){
  const list=group(r=>r.collection||'Sem coleção').sort((a,b)=>(b[1].gross-b[1].cost)-(a[1].gross-a[1].cost));
  out.answer='Margem bruta estimada antes de descontos e despesas. '+list.slice(0,10).map(([k,v])=>k+' · '+money(v.gross-v.cost)+' · '+(v.gross?((v.gross-v.cost)/v.gross*100).toFixed(1):'0')+'%').join(' | ');
 }else if(/vendedor/.test(q)){
  const list=group(r=>r.seller||'Sem identificação').sort((a,b)=>b[1].gross-a[1].gross);
  out.answer='Receita bruta por identificação de vendedor registrada na venda. '+list.slice(0,10).map(([k,v])=>k+' · '+money(v.gross)).join(' | ')+'. A proximidade de metas individuais depende de vínculo cadastrado entre vendedor e meta.';
 }else if(/tendencia/.test(q)){
  const daily=await rows(db,"SELECT date(sa.created_at,'-3 hours') day,SUM(sa.total) total FROM sales sa WHERE sa.company_id=? AND sa.unit_id IN ("+marks+") AND "+clause+" GROUP BY day ORDER BY day DESC LIMIT 30",company,...ids,since);
  const recent=daily.slice(0,7).reduce((a,r)=>a+r.total,0);
  out.answer='Receita nos últimos dias com vendas '+money(recent)+' · '+daily.length+' dias com registros no recorte. '+daily.slice(0,7).map(r=>r.day+' '+money(r.total)).join(' | ')+'. São necessários períodos comparáveis para afirmar uma tendência.';
 }else{
  out.answer='Comparação de receita bruta dos itens no período. '+group(r=>unitName(r.unit_id)).sort((a,b)=>b[1].gross-a[1].gross).map(([k,v])=>k+' · '+money(v.gross)+' · '+v.qty+' itens').join(' | ');
 }
 out.sources=['Itens de vendas e custos históricos do período'];return out;
}
