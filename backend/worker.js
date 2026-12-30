import {answerAssistant} from './assistant.js';
const DEMO_PASSWORD='RumaDemo2026!';
const demoEmail=role=>role+'@demo.ruma';
const roles = ['plataforma','proprietario','gerente','vendedor','caixa','estoquista','comprador','financeiro','cliente'];
const permissions = {
 plataforma:['*'],proprietario:['*'],
 gerente:['products','stock','sales','clients','previews','quotes','reservations','returns','transfers','inventory','goals','promotions','notifications','reports','cash','purchases','suppliers','labels','commissions','credits'],gerente:['products','stock','sales','clients','previews','quotes','reservations','returns','transfers','inventory','goals','promotions','notifications','reports','cash','purchases'],
 vendedor:['products','stock','clients','previews','quotes','reservations','goals','notifications','commissions'],
 caixa:['credits','products','stock','sales','clients','previews','reservations','returns','cash','receivables','notifications'],
 estoquista:['products','stock','inventory','transfers','labels','purchases','notifications'],
 comprador:['products','stock','suppliers','purchases','notifications'],
 financeiro:['credits','sales','cash','receivables','payables','commissions','reports','notifications'],
 cliente:['products','reservations','myaccount','notifications']
};
const kinds=['clients','suppliers','previews','quotes','reservations','returns','transfers','inventory','purchases','cash','receivables','payables','promotions','goals','commissions','labels','notifications','settings','conversations','employees','credits','loyalty'];
const id=()=>crypto.randomUUID();
const now=()=>Math.floor(Date.now()/1000);
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const fail=(m,s=400)=>{throw Object.assign(new Error(m),{status:s})};
const clean=(s,n=160)=>String(s??'').trim().slice(0,n);
const integer=(n,min=0,max=100000000)=>{n=Number(n);if(!Number.isSafeInteger(n)||n<min||n>max)fail('Valor numérico inválido');return n};
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const stmt=(db,s,...p)=>db.prepare(s).bind(...p);
const rows=async(db,s,...p)=>(await stmt(db,s,...p).all()).results;
const one=async(db,s,...p)=>await stmt(db,s,...p).first();
const allow=(s,k)=>permissions[s.role]?.includes('*')||permissions[s.role]?.includes(k);
const requireRole=(s,k)=>{if(!allow(s,k))fail('Seu perfil não tem acesso a esta operação',403)};
const audit=(db,s,action,ref)=>stmt(db,'INSERT INTO audit(id,company_id,role,action,reference) VALUES(?,?,?,?,?)',id(),s.company_id,s.role,action,ref);
async function newSession(db,w,c,role,userId=null){
 if(!roles.includes(role))fail('Perfil inválido');
 const token=id()+id();await stmt(db,'INSERT INTO sessions(token_hash,workspace_id,company_id,role,expires,user_id) VALUES(?,?,?,?,?,?)',await hash(token),w,c,role,now()+86400,userId).run();
 return {token,role,company_id:c};
}
async function auth(db,req){
 const token=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
 if(!token)fail('Entre no ambiente de demonstração',401);
 const s=await one(db,'SELECT * FROM sessions WHERE token_hash=? AND expires>?',await hash(token),now());
 if(!s)fail('Sessão expirada',401);
 if(s.user_id){const u=await one(db,'SELECT role,active FROM users WHERE id=? AND company_id=?',s.user_id,s.company_id);if(!u||!u.active||u.role!==s.role)fail('Sessão encerrada',401)}
 else {const w=await one(db,'SELECT is_demo FROM workspaces WHERE id=?',s.workspace_id);if(!w?.is_demo)fail('Sessão inválida',403)}
 let c=await one(db,'SELECT active FROM companies WHERE id=?',s.company_id);if(!c?.active)fail('Empresa indisponível',403);return s;
}
const catalog=[
 ['Camiseta Essencial','Moda','Linha Essencial',8000,3200],
 ['Calça Jeans Reta','Moda','Linha Urbana',15000,6500],
 ['Tênis Branco Court','Calçados','Coleção Street',20000,9500],
 ['Bolsa de Couro','Acessórios','Linha Couro',18900,8200],
 ['Batom Coral','Cosméticos','Cor & Pele',3200,1200],
 ['Perfume Âmbar','Cosméticos','Cor & Pele',12900,5400],
 ['Fone Bluetooth','Eletrônicos','Conexão',15900,7200],
 ['Relógio Digital','Eletrônicos','Conexão',22900,10300],
 ['Camisa de Linho','Moda','Linha Essencial',9900,4100],
 ['Mocassim Clássico','Calçados','Linha Couro',17900,7900],
 ['Caneca Cerâmica','Utilidades','Casa Prática',3500,1400],
 ['Garrafa Térmica','Utilidades','Casa Prática',7900,3100],
 ['Boné Marinho','Acessórios','Coleção Street',4900,1900],
 ['Moletom Areia','Moda','Linha Urbana',13900,5900],
 ['Caixa de Som','Eletrônicos','Conexão',19900,8700],
 ['Sérum Facial','Cosméticos','Cor & Pele',8900,3500]
];
async function demo(db,role='proprietario'){
 if(!roles.includes(role))fail('Perfil inválido');
 const w=id(), cs=[id(),id()], units=[[id(),id()],[id()]];
 let q=[stmt(db,'INSERT INTO workspaces(id,is_demo) VALUES(?,1)',w)];
 for(let ci=0;ci<2;ci++){
  const c=cs[ci];q.push(stmt(db,'INSERT INTO companies(id,workspace_id,name,settings) VALUES(?,?,?,?)',c,w,ci?'Casa Prática':'Estação Varejo',JSON.stringify({color:ci?'#2543B8':'#C83B18',description:ci?'Utilidades e acessórios para o dia a dia.':'Moda, calçados e novidades para o seu dia.',address:'Rua do Comércio, 120 · Centro',hours:'Segunda a sábado, 9h às 18h',phone:'5581999990000'})));
  units[ci].forEach((u,i)=>q.push(stmt(db,'INSERT INTO units VALUES(?,?,?)',u,c,i?'Filial Centro':'Matriz')));
  q.push(stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),c,units[ci][0],'cash','Caixa · 01','aberto',JSON.stringify({initial:10000,terminal:'01'})));
  const selected=ci?[10,11,6,7,14,3,12,15]:Array.from({length:16},(_,i)=>i);
  for(const i of selected){
   const [name,cat,col,price,cost]=catalog[i],p=id();
   q.push(stmt(db,'INSERT INTO products(id,company_id,name,category,brand,collection,description,image) VALUES(?,?,?,?,?,?,?,?)',p,c,name,cat,'Ruma Select',col,name+' · '+col,i));
   for(let vi=0;vi<(cat==='Moda'||cat==='Calçados'?2:1);vi++){
    const v=id(),sku='RM'+String(i+1).padStart(3,'0')+'-'+(vi+1),attr=cat==='Moda'?(vi?'Claro · G':'Escuro · M'):cat==='Calçados'?(vi?'41':'40'):'Único';
    q.push(stmt(db,'INSERT INTO variants(id,company_id,product_id,sku,barcode,attribute,price,cost,minimum) VALUES(?,?,?,?,?,?,?,?,?)',v,c,p,sku,'2900'+String(i+1).padStart(4,'0')+String(vi+1),attr,price,cost,3));
    units[ci].forEach((u,j)=>q.push(stmt(db,'INSERT INTO stock(company_id,unit_id,variant_id,quantity) VALUES(?,?,?,?)',c,u,v,(i*3+vi+j*4)%17+1)));
   }
  }
  const seed=[['clients','Ana Beatriz Lima','ativo',{phone:'81999990001',limit:120000}],['clients','João Pedro Costa','ativo',{phone:'81999990002',limit:80000}],['suppliers','Distribuidora Nordeste','ativo',{phone:'81999990003',term:7}],['goals','Meta mensal da equipe','ativo',{amount:5000000}],['promotions','Campanha de lançamento','rascunho',{percent:5}],['payables','Frete de mercadorias','aberto',{amount:18000}],['notifications','Estoque disponível para conferência','nova',{}]];
  for(const [k,t,st,d] of seed)q.push(stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),c,units[ci][0],k,t,st,JSON.stringify(d)));
 }
 // D1 batches are transactional. Keep each request within platform statement limits.
 for(let i=0;i<q.length;i+=70)await db.batch(q.slice(i,i+70));
 for(let ci=0;ci<2;ci++)for(const u of units[ci])await seedSales(db,cs[ci],u);
 return await newSession(db,w,cs[0],role);
}
async function companies(db,s){return s.user_id?await rows(db,'SELECT id,name,settings FROM companies WHERE id=?',s.company_id):await rows(db,'SELECT id,name,settings FROM companies WHERE workspace_id=? AND active=1',s.workspace_id)}
async function validateUnit(db,s,u){
 if(s.user_id){let user=await one(db,'SELECT unit_ids,active FROM users WHERE id=? AND company_id=?',s.user_id,s.company_id);if(!user||!user.active||!JSON.parse(user.unit_ids).includes(u))fail('Unidade não autorizada',403)}
 const unit=await one(db,'SELECT id,name FROM units WHERE id=? AND company_id=?',u,s.company_id);if(!unit)fail('Unidade inválida',403);return unit;
}
async function expireReservations(db,c){
 let expired=await rows(db,"SELECT * FROM records WHERE company_id=? AND kind='reservations' AND status='ativa' AND CAST(json_extract(data,'$.expires') AS INTEGER)<? LIMIT 30",c,now());
 for(const r of expired){let d=JSON.parse(r.data);if(!d.variant_id)continue;
  try{await db.batch([stmt(db,"UPDATE records SET status='expirada' WHERE id=? AND status='ativa'",r.id),...guard(db),stmt(db,'UPDATE stock SET reserved=reserved-? WHERE company_id=? AND unit_id=? AND variant_id=? AND reserved>=?',d.quantity,c,r.unit_id,d.variant_id,d.quantity),...guard(db)])}catch{}
 }
}
// Preenche uma única vez os módulos ainda sem exemplos em espaços de teste.
// Sessões de funcionários nunca recebem dados de exemplo automaticamente.
async function ensureDemoContent(db,s,unit){
 if(s.user_id)return;
 const marker='demo-content-v2-'+unit;
 if(await one(db,'SELECT reference FROM operation_requests WHERE company_id=? AND request_key=?',s.company_id,marker))return;
 const [existing,variants,units]=await Promise.all([
  rows(db,'SELECT DISTINCT kind FROM records WHERE company_id=? AND unit_id=?',s.company_id,unit),
  rows(db,'SELECT v.id,v.cost,v.price,p.name,st.quantity quantity,st.quantity-st.reserved available FROM variants v JOIN products p ON p.id=v.product_id JOIN stock st ON st.variant_id=v.id AND st.company_id=v.company_id WHERE v.company_id=? AND st.unit_id=? AND p.active=1 ORDER BY v.sku',s.company_id,unit),
  rows(db,'SELECT id,name FROM units WHERE company_id=? AND id<>?',s.company_id,unit)
 ]);
 const kindsPresent=new Set(existing.map(x=>x.kind)),v=variants.find(x=>x.available>=3)||variants.find(x=>x.available>=2)||variants[0];
 const q=[stmt(db,'INSERT INTO operation_requests VALUES(?,?,?)',s.company_id,marker,'seed')];
 const add=(kind,title,status,data)=>{if(kindsPresent.has(kind))return;kindsPresent.add(kind);q.push(stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,unit,kind,title,status,JSON.stringify(data)))};
 const due=new Date(Date.now()+7*86400000).toISOString().slice(0,10);
 add('clients','Marina Alves','ativo',{phone:'81999990004',email:'marina@example.org',limit:90000});
 add('suppliers','Atacado Litoral','ativo',{phone:'81999990005',email:'pedidos@example.org',term:14});
 add('goals','Meta de atendimento da unidade','ativo',{amount:3500000,note:'Objetivo mensal da equipe'});
 add('promotions','Campanha de fim de semana','rascunho',{percent:8,note:'Aguardando ativação'});
 add('payables','Energia da unidade','aberto',{amount:28500,paid:0,due,note:'Despesa operacional'});
 add('receivables','Recebimento de cliente','aberto',{amount:15900,paid:0,due,customer:'Marina Alves'});
 add('credits','Crédito de relacionamento','ativo',{amount:2500,used:0,customer:'Marina Alves'});
 add('commissions','Comissão de atendimento','prevista',{amount:4800,note:'Comissão prevista da equipe'});
 add('notifications','Conferência de estoque disponível','nova',{note:'Consulte as contagens e os itens abaixo do mínimo.'});
 add('cash','Caixa · 01','aberto',{initial:10000,terminal:'01'});
 if(v){
  add('previews','Pré-venda · '+v.name,'aberto',{variant_id:v.id,quantity:1,customer:'Marina Alves'});
  add('quotes','Orçamento · '+v.name,'aberto',{variant_id:v.id,quantity:2,customer:'Marina Alves'});
  add('purchases','Reposição · '+v.name,'pendente',{variant_id:v.id,quantity:3,cost:v.cost,supplier:'Atacado Litoral'});
  add('inventory','Conferência · '+v.name,'pendente',{variant_id:v.id,quantity:v.quantity,expected:v.quantity,difference:0});
  add('labels','Etiquetas · '+v.name,'concluído',{variant_id:v.id,quantity:5,format:'80'});
  if(units[0])add('transfers','Transferência · '+v.name,'pendente',{variant_id:v.id,quantity:1,destination:units[0].id});
  if(!kindsPresent.has('reservations')&&v.available>=2){
   q.push(stmt(db,'UPDATE stock SET reserved=reserved+1 WHERE company_id=? AND unit_id=? AND variant_id=? AND quantity-reserved>=1',s.company_id,unit,v.id),...guard(db));
   add('reservations','Reserva da conta de teste · '+v.name,'ativa',{variant_id:v.id,quantity:1,customer:'demo',expires:now()+86400});
  }
 }
 // Uma venda histórica própria sustenta a devolução de exemplo sem consumir itens de outras vendas.
 if(v&&v.available>=3&&!kindsPresent.has('returns')){
  const saleId=id(),itemId=id(),returnId=id(),past=new Date(Date.now()-14*86400000).toISOString().slice(0,19).replace('T',' ');
  q.push(stmt(db,'INSERT INTO sales(id,company_id,unit_id,request_key,customer,seller,subtotal,discount,total,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',saleId,s.company_id,unit,'demo-return-'+unit,'Marina Alves','Equipe',v.price,0,v.price,past),
   stmt(db,'INSERT INTO sale_items VALUES(?,?,?,?,?,?,?,?)',itemId,saleId,s.company_id,unit,v.id,1,v.price,v.cost),
   stmt(db,'INSERT INTO payments VALUES(?,?,?,?,?)',id(),saleId,s.company_id,'Pix',v.price),
   stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data,created_at) VALUES(?,?,?,?,?,?,?,?)',returnId,s.company_id,unit,'returns','Devolução · '+v.name,'concluído',JSON.stringify({item_id:itemId,variant_id:v.id,quantity:1,amount:v.price,condition:'disponível',reason:'Histórico de exemplo'}),past),
   stmt(db,'UPDATE stock SET quantity=quantity+1 WHERE company_id=? AND unit_id=? AND variant_id=?',s.company_id,unit,v.id),
   stmt(db,'INSERT INTO movements(id,company_id,unit_id,variant_id,quantity,kind,reference) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,unit,v.id,1,'devolução',returnId));
 }

 try{await db.batch(q)}catch(e){if(!await one(db,'SELECT reference FROM operation_requests WHERE company_id=? AND request_key=?',s.company_id,marker))throw e}
}
async function state(db,s,u){
 await expireReservations(db,s.company_id);
 let units=await rows(db,'SELECT * FROM units WHERE company_id=?',s.company_id);
 if(s.user_id){let user=await one(db,'SELECT unit_ids,active FROM users WHERE id=? AND company_id=?',s.user_id,s.company_id);if(!user||!user.active)fail('Usuário inativo',403);units=units.filter(u=>JSON.parse(user.unit_ids).includes(u.id))}
 u=u||units[0]?.id;await validateUnit(db,s,u);await ensureDemoContent(db,s,u);
 let [company,products,stock,records,sales,movements,summary]=await Promise.all([
 one(db,'SELECT id,name,settings FROM companies WHERE id=?',s.company_id),
 rows(db,'SELECT p.*,v.id variant_id,v.sku,v.barcode,v.attribute,v.price,v.cost,v.minimum FROM products p JOIN variants v ON v.product_id=p.id AND v.company_id=p.company_id WHERE p.company_id=? AND p.active=1',s.company_id),
 rows(db,'SELECT * FROM stock WHERE company_id=?',s.company_id),
 rows(db,"SELECT * FROM records WHERE company_id=? AND (unit_id=? OR (kind='transfers' AND json_extract(data,'$.destination')=?)) ORDER BY created_at DESC LIMIT 250",s.company_id,u,u),
 rows(db,'SELECT * FROM sales WHERE company_id=? AND unit_id=? ORDER BY created_at DESC LIMIT 250',s.company_id,u),
 rows(db,'SELECT * FROM movements WHERE company_id=? AND unit_id=? ORDER BY created_at DESC LIMIT 100',s.company_id,u),
 one(db,'SELECT COALESCE(SUM(total),0) total,COUNT(*) count FROM sales WHERE company_id=? AND unit_id=?',s.company_id,u)
 ]);
 const permittedRecords=records.filter(r=>r.kind!=='conversations').filter(r=>allow(s,r.kind)||r.kind==='notifications').filter(r=>s.role!=='cliente'||r.kind==='notifications'||r.kind==='reservations'&&JSON.parse(r.data).customer==='demo');
 if(s.user_id)stock=stock.filter(x=>units.some(u=>u.id===x.unit_id));
 let account=null;
 if(s.role==='cliente'){
  if(s.user_id)fail('Área de cliente indisponível para funcionários',403);
  products=products.filter(p=>p.public===1);
  const publicVariants=new Set(products.map(p=>p.variant_id));stock=stock.filter(x=>publicVariants.has(x.variant_id));
  const client=await one(db,"SELECT * FROM records WHERE company_id=? AND kind='clients' AND title='Ana Beatriz Lima' LIMIT 1",s.company_id);
  const ownSales=await rows(db,"SELECT * FROM sales WHERE company_id=? AND customer='Ana Beatriz Lima' ORDER BY created_at DESC LIMIT 100",s.company_id);
  const ownAccounts=client?await rows(db,"SELECT * FROM records WHERE company_id=? AND kind='receivables' AND json_extract(data,'$.client_id')=?",s.company_id,client.id):[];
  account={client, sales:ownSales, accounts:ownAccounts};
 }
 const campaigns=await rows(db,"SELECT data FROM records WHERE company_id=? AND unit_id=? AND kind='promotions' AND status='ativa'",s.company_id,u);
 return {company,account,campaigns:campaigns.map(x=>JSON.parse(x.data)),employee:!!s.user_id,companies:await companies(db,s),units,unit:u,role:s.role,permissions:permissions[s.role],products:products.map(p=>({...p,cost:allow(s,'reports')||allow(s,'purchases')?p.cost:undefined})),stock,records:permittedRecords,sales:allow(s,'sales')||allow(s,'reports')?sales:[],movements:allow(s,'stock')||allow(s,'reports')?movements:[],summary:allow(s,'reports')||allow(s,'sales')?summary:null};
}
async function sale(db,s,b){
 requireRole(s,'sales');await validateUnit(db,s,b.unit);
 const key=clean(b.key,100);if(!key)fail('Chave de operação obrigatória');
 const existing=await one(db,'SELECT * FROM sales WHERE company_id=? AND request_key=?',s.company_id,key);if(existing)return {sale:existing,replayed:true};
 if(!Array.isArray(b.items)||!b.items.length||b.items.length>50)fail('Carrinho inválido');
 const itemMap=new Map();for(const x of b.items){const v=clean(x.variant_id);itemMap.set(v,(itemMap.get(v)||0)+integer(x.quantity,1,999))}
 let items=[],subtotal=0;
 for(const [v,q] of itemMap){const p=await one(db,'SELECT v.*,p.category FROM variants v JOIN products p ON p.id=v.product_id WHERE v.id=? AND v.company_id=? AND p.active=1',v,s.company_id);if(!p)fail('Produto inválido');items.push({...p,quantity:q});subtotal+=p.price*q}
 const manual=integer(b.discount||0,0,subtotal);if(manual>0&&!['gerente','proprietario','plataforma'].includes(s.role))fail('Desconto exige autorização do gerente',403);
 const campaigns=await rows(db,"SELECT data FROM records WHERE company_id=? AND unit_id=? AND kind='promotions' AND status='ativa'",s.company_id,b.unit);
 let auto=0;
 for(const row of campaigns){let d=JSON.parse(row.data),percent=Number(d.percent||0);if(percent<=0||percent>100||d.start&&Date.parse(d.start)>Date.now()||d.end&&Date.parse(d.end)<Date.now()||d.min&&subtotal<d.min)continue;
  let base=items.filter(p=>!d.category||d.category===p.category).reduce((a,p)=>a+p.price*p.quantity,0);auto=Math.max(auto,Math.round(base*percent/100));
 }
 const discount=Math.min(subtotal,manual+auto);
 const total=subtotal-discount;if(total<=0)fail('Total inválido');
 if(!Array.isArray(b.payments)||!b.payments.length)fail('Informe o pagamento');
 const payments=b.payments.map(p=>({method:clean(p.method),amount:integer(p.amount,1)}));
 if(payments.some(p=>!['Dinheiro','Pix','Crédito','Débito','Crediário','Crédito loja','Vale'].includes(p.method))||payments.reduce((a,p)=>a+p.amount,0)!==total)fail('Pagamentos devem somar o total');
 const cash=await one(db,"SELECT id FROM records WHERE company_id=? AND unit_id=? AND kind='cash' AND status='aberto'",s.company_id,b.unit);
 if(!cash)fail('Abra o caixa da unidade antes de vender',409);
 const sid=id(),q=[];
 if(b.preview_id){
  let r=await one(db,"SELECT * FROM records WHERE id=? AND company_id=? AND unit_id=? AND kind IN ('previews','quotes') AND status IN ('aberto','aprovado')",clean(b.preview_id),s.company_id,b.unit);
  if(!r)fail('Pré-venda indisponível',409);
  let d=JSON.parse(r.data),expected=d.items||[{variant_id:d.variant_id,quantity:d.quantity||1}];
  if(expected.length!==itemMap.size||expected.some(x=>itemMap.get(x.variant_id)!==x.quantity))fail('Confira os itens da pré-venda');
  q.push(stmt(db,"UPDATE records SET status='concluído' WHERE id=? AND company_id=? AND status=?",r.id,s.company_id,r.status),...guard(db));
 }
 if(b.reservation_id){
  let r=await one(db,"SELECT * FROM records WHERE id=? AND company_id=? AND unit_id=? AND kind='reservations' AND status='ativa'",clean(b.reservation_id),s.company_id,b.unit);if(!r)fail('Reserva indisponível',409);
  let d=JSON.parse(r.data),line=items.find(p=>p.id===d.variant_id);if(!line||line.quantity!==d.quantity)fail('Confira os itens da reserva');
  q.push(stmt(db,"UPDATE records SET status='convertida' WHERE id=? AND company_id=? AND status='ativa'",r.id,s.company_id),...guard(db),stmt(db,'UPDATE stock SET reserved=reserved-? WHERE company_id=? AND unit_id=? AND variant_id=? AND reserved>=?',d.quantity,s.company_id,b.unit,d.variant_id,d.quantity),...guard(db));
 }
 q.push(stmt(db,'INSERT INTO sales(id,company_id,unit_id,request_key,customer,seller,subtotal,discount,total,cash_id) VALUES(?,?,?,?,?,?,?,?,?,?)',sid,s.company_id,b.unit,key,clean(b.customer)||'Consumidor',clean(b.seller)||'Equipe',subtotal,discount,total,cash.id));
 for(const p of items)q.push(stmt(db,'INSERT INTO sale_items VALUES(?,?,?,?,?,?,?,?)',id(),sid,s.company_id,b.unit,p.id,p.quantity,p.price,p.cost));
 for(const p of payments)q.push(stmt(db,'INSERT INTO payments VALUES(?,?,?,?,?)',id(),sid,s.company_id,p.method,p.amount));
 const voucher=payments.filter(p=>['Crédito loja','Vale'].includes(p.method)).reduce((a,p)=>a+p.amount,0);
 if(voucher){
  const cr=await one(db,"SELECT * FROM records WHERE id=? AND company_id=? AND kind='credits' AND status='ativo'",clean(b.credit_id),s.company_id);
  if(!cr)fail('Selecione um crédito válido');
  const data=JSON.parse(cr.data),used=Number(data.used||0);if(voucher>Number(data.amount)-used)fail('Saldo de crédito insuficiente');
  q.push(stmt(db,'UPDATE records SET data=? WHERE id=? AND company_id=? AND data=?',JSON.stringify({...data,used:used+voucher}),cr.id,s.company_id,cr.data),...guard(db));
 }
 q.push(stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,b.unit,'commissions','Comissão da venda '+sid.slice(0,8),'prevista',JSON.stringify({amount:Math.round(total*.03),sale:sid})));
 const credit=payments.filter(p=>p.method==='Crediário').reduce((a,p)=>a+p.amount,0);
 if(credit){
  if(!b.client_id)fail('Selecione um cliente cadastrado para o crediário');
  const client=await one(db,"SELECT id FROM records WHERE id=? AND company_id=? AND kind='clients'",clean(b.client_id),s.company_id);if(!client)fail('Cliente inválido');
  const count=integer(b.installments||1,1,12);let left=credit;
  for(let i=0;i<count;i++){let amount=i===count-1?left:Math.floor(credit/count);left-=amount;if(!amount)fail('Parcelamento inválido');
   let due=new Date(Date.now()+(i+1)*30*86400000).toISOString().slice(0,10);
   q.push(stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,b.unit,'receivables','Crediário '+sid.slice(0,8)+' · '+(i+1)+'/'+count,'aberto',JSON.stringify({amount,client_id:client.id,customer:clean(b.customer),sale:sid,due})));
  }
 }
 if(b.client_id){
  let cl=await one(db,"SELECT id FROM records WHERE id=? AND company_id=? AND kind='clients'",clean(b.client_id),s.company_id);
  if(cl)q.push(stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,b.unit,'loyalty','Pontos da venda '+sid.slice(0,8),'ativo',JSON.stringify({client_id:cl.id,points:Math.floor(total/10000),sale:sid})));
 }
 q.push(audit(db,s,'venda',sid));
 try{await db.batch(q)}catch(e){const prev=await one(db,'SELECT * FROM sales WHERE company_id=? AND request_key=?',s.company_id,key);if(prev)return {sale:prev,replayed:true};fail('Venda não concluída. Confira o estoque e o limite de crédito.',409)}
 return {sale:await one(db,'SELECT * FROM sales WHERE id=? AND company_id=?',sid,s.company_id)};
}
async function record(db,s,b){
 const key=clean(b.key,100);if(key){let old=await one(db,'SELECT reference FROM operation_requests WHERE company_id=? AND request_key=?',s.company_id,key);if(old)return {id:old.reference,replayed:true}}
 const kind=clean(b.kind);if(!kinds.includes(kind))fail('Tipo inválido');requireRole(s,kind);await validateUnit(db,s,b.unit);
 if(s.role==='cliente'&&kind!=='reservations')fail('Acesso negado',403);
 const title=clean(b.title);if(!title)fail('Informe um título');
 const data=b.data&&typeof b.data==='object'?b.data:{};
 if(kind==='clients'&&data.preferences){if(data.preferences_authorized!=='sim')fail('Registre preferências somente com autorização do cliente');data.preferences=clean(data.preferences,500)}
 if(kind==='promotions'){data.percent=integer(data.percent,1,100)}
 if(kind==='credits'){if(!['proprietario','plataforma','gerente'].includes(s.role))fail('Acesso negado',403);data.amount=integer(data.amount,1)}
 if(JSON.stringify(data).length>5000)fail('Dados muito longos');
 if(s.role==='cliente')data.customer='demo';
 if(['purchases','inventory','transfers','returns','cash'].includes(kind))fail('Use o formulário operacional deste módulo');
 if(['receivables','payables'].includes(kind)){
  data.amount=integer(data.amount,1);data.paid=0;
  if(data.due&&!/^\d{4}-\d{2}-\d{2}$/.test(data.due))fail('Vencimento inválido');
  b.status='aberto';
 }
 if(kind==='reservations'&&data.variant_id){
  const qty=integer(data.quantity||1,1,999),rid=id();
  const q=[stmt(db,'UPDATE stock SET reserved=reserved+? WHERE company_id=? AND unit_id=? AND variant_id=? AND quantity-reserved>=?',qty,s.company_id,b.unit,clean(data.variant_id),qty),
   stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) SELECT ?,?,?,?,?,?,? WHERE changes()=1',rid,s.company_id,b.unit,kind,title,'ativa',JSON.stringify({...data,quantity:qty,expires:now()+86400})),audit(db,s,'reserva',rid)];
  const out=await db.batch(q);if(!out[1].meta.changes)fail('Estoque indisponível para reserva',409);return {id:rid};
 }
 const rid=id();let q=[stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',rid,s.company_id,b.unit,kind,title,clean(b.status)||'aberto',JSON.stringify(data)),audit(db,s,'criar '+kind,rid)];if(key)q.push(stmt(db,'INSERT INTO operation_requests VALUES(?,?,?)',s.company_id,key,rid));
 try{await db.batch(q)}catch(e){if(key){let old=await one(db,'SELECT reference FROM operation_requests WHERE company_id=? AND request_key=?',s.company_id,key);if(old)return {id:old.reference,replayed:true}}throw e}return {id:rid};
}
async function updateRecord(db,s,b){
 const r=await one(db,'SELECT * FROM records WHERE id=? AND company_id=?',clean(b.id),s.company_id);if(!r)fail('Registro não encontrado',404);requireRole(s,r.kind);
 if(s.role==='cliente')fail('Acesso negado',403);await validateUnit(db,s,r.unit_id);
 const status=clean(b.status,30);if(!['aberto','aprovado','concluído','cancelado','lido','recebido','pago','ativo','ativa','rascunho','em análise'].includes(status))fail('Situação inválida');
 const d=JSON.parse(r.data);
 if(['purchases','inventory','transfers','returns','receivables','payables','cash'].includes(r.kind)&&status!=='cancelado')fail('Use a operação específica para concluir este registro');
 if(r.kind==='reservations'&&d.variant_id&&r.status==='ativa'&&status==='cancelado'){
  await db.batch([stmt(db,'UPDATE stock SET reserved=reserved-? WHERE company_id=? AND unit_id=? AND variant_id=? AND reserved>=?',d.quantity,s.company_id,r.unit_id,d.variant_id,d.quantity),stmt(db,'UPDATE records SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND company_id=? AND status=?',status,r.id,s.company_id,'ativa'),audit(db,s,'cancelar reserva',r.id)]);
 }else{
  await db.batch([stmt(db,'UPDATE records SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND company_id=?',status,r.id,s.company_id),audit(db,s,'atualizar '+r.kind,r.id)]);
 }
 return {ok:true};
}
async function product(db,s,b){
 if(!['proprietario','plataforma','gerente','estoquista'].includes(s.role))fail('Acesso negado',403);await validateUnit(db,s,b.unit);
 const name=clean(b.name),sku=clean(b.sku,50);if(!name||!sku)fail('Nome e SKU são obrigatórios');
 const price=integer(b.price,1),cost=integer(b.cost),qty=integer(b.quantity,0,99999),p=id(),v=id();
 await db.batch([stmt(db,'INSERT INTO products(id,company_id,name,category,brand,collection,description,image,details) VALUES(?,?,?,?,?,?,?,?,?)',p,s.company_id,name,clean(b.category)||'Outros',clean(b.brand)||'Local',clean(b.collection)||'Geral',clean(b.description,500),integer(b.image||0,0,15),JSON.stringify({type:clean(b.type)||'simples',material:clean(b.material),unit:clean(b.measure)||'unidade',lot:clean(b.lot),expiry:clean(b.expiry)})),stmt(db,'INSERT INTO variants(id,company_id,product_id,sku,barcode,attribute,price,cost,minimum) VALUES(?,?,?,?,?,?,?,?,?)',v,s.company_id,p,sku,clean(b.barcode)||sku,clean(b.attribute)||'Único',price,cost,integer(b.minimum||3)),stmt(db,'INSERT INTO stock(company_id,unit_id,variant_id,quantity) VALUES(?,?,?,?)',s.company_id,b.unit,v,qty),stmt(db,'INSERT INTO movements(id,company_id,unit_id,variant_id,quantity,kind,reference) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,b.unit,v,qty,'entrada',p),audit(db,s,'produto',p)]);
 return {id:p};
}
async function stockMove(db,s,b){
 if(!['proprietario','plataforma','gerente','estoquista'].includes(s.role))fail('Acesso negado',403);await validateUnit(db,s,b.unit);
 const v=await one(db,'SELECT id FROM variants WHERE id=? AND company_id=?',clean(b.variant_id),s.company_id);if(!v)fail('Variação inválida');
 const qty=integer(b.quantity,-99999,99999);if(!qty)fail('Quantidade inválida');if(qty<0&&!['proprietario','plataforma','gerente'].includes(s.role))fail('Ajuste exige aprovação',403);
 const ref=id();await db.batch([stmt(db,'INSERT INTO stock(company_id,unit_id,variant_id,quantity) VALUES(?,?,?,0) ON CONFLICT DO NOTHING',s.company_id,b.unit,v.id),stmt(db,'UPDATE stock SET quantity=quantity+? WHERE company_id=? AND unit_id=? AND variant_id=?',qty,s.company_id,b.unit,v.id),stmt(db,'INSERT INTO movements(id,company_id,unit_id,variant_id,quantity,kind,reference) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,b.unit,v.id,qty,clean(b.reason)||'ajuste',ref),audit(db,s,'estoque',ref)]);return {ok:true};
}
export default {async fetch(req,env){
 const origin=req.headers.get('Origin')||'', allowed=origin===env.SITE_ORIGIN||origin===env.SITE_ORIGIN_ALT||origin==='http://localhost:5173'||origin==='http://127.0.0.1:5173'||origin==='http://127.0.0.1:4173'||origin==='http://localhost:4173';
 const cors={'Access-Control-Allow-Origin':allowed?origin:(env.SITE_ORIGIN||'null'),'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type','Vary':'Origin'};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 let res;
 try{
  if(origin&&!allowed)fail('Origem não autorizada',403);
  const url=new URL(req.url),path=url.pathname,db=env.DB;
  if(path==='/health')res=json({ok:true});
  else if(path==='/login'&&req.method==='POST')res=json(await login(db,await req.json(),req));
  else if(path.startsWith('/public/store/')&&req.method==='GET')res=json(await publicStore(db,path.slice(14)));
  else if(path==='/public/reserve'&&req.method==='POST')res=json(await publicReserve(db,await req.json(),req));
  else if(path==='/public/assistant'&&req.method==='POST'){
   await assistantRate(db,req);
   const b=await req.json(),c=await one(db,'SELECT id FROM companies WHERE id=? AND active=1',clean(b.company_id));
   if(!c)fail('Loja não encontrada',404);
   res=json(await answerAssistant(db,{company_id:c.id,role:'cliente'},b,{rows,one,stmt,id,clean,allow,validateUnit,fail},{publicAccess:true}));
  }
  else if(path==='/demo'&&req.method==='POST'){await demoLimit(db,req);const body=await req.json(),role=body.role||'proprietario';
   if(!roles.includes(role)||clean(body.email).toLowerCase()!==demoEmail(role)||body.password!==DEMO_PASSWORD)fail('Credenciais de demonstração inválidas',401);
   res=json(await demo(db,role));}
  else{
   const s=await auth(db,req);
   if(path==='/state'&&req.method==='GET')res=json(await state(db,s,url.searchParams.get('unit')));
   else if(req.method==='POST'){
    const b=await req.json();
    if(path==='/logout'){await stmt(db,'DELETE FROM sessions WHERE token_hash=?',s.token_hash).run();res=json({ok:true});}
    else if(path==='/session'){
     if(s.user_id)fail('Troca de perfil disponível apenas na demonstração',403);
     const cs=await companies(db,s);const c=cs.find(x=>x.id===b.company_id);if(!c)fail('Empresa inválida',403);
     res=json(await newSession(db,s.workspace_id,c.id,b.role));
    }else if(path==='/sale')res=json(await sale(db,s,b));
    else if(path==='/record')res=json(await record(db,s,b));
    else if(path==='/record/status')res=json(await updateRecord(db,s,b));
    else if(path==='/product')res=json(await product(db,s,b));
    else if(path==='/stock')res=json(await stockMove(db,s,b));
    else if(path==='/operation')res=json(await operation(db,s,b));
    else if(path==='/admin')res=json(await admin(db,s,b));
    else if(path==='/platform'){
     if(s.role!=='plataforma'||s.user_id)fail('Acesso negado',403);
     res=json({companies:await rows(db,'SELECT id,name,settings,active FROM companies WHERE workspace_id=?',s.workspace_id)});
    }
    else if(path==='/sale/details'){requireRole(s,'sales');let sale=await one(db,'SELECT * FROM sales WHERE id=? AND company_id=?',clean(b.id),s.company_id);if(!sale)fail('Venda não encontrada',404);await validateUnit(db,s,sale.unit_id);res=json({sale,items:await rows(db,'SELECT i.*,p.name,v.attribute FROM sale_items i JOIN variants v ON v.id=i.variant_id JOIN products p ON p.id=v.product_id WHERE i.sale_id=? AND i.company_id=?',sale.id,s.company_id),payments:await rows(db,'SELECT * FROM payments WHERE sale_id=? AND company_id=?',sale.id,s.company_id)});}
    else if(path==='/settings'){
     requireRole(s,'settings');await stmt(db,'UPDATE companies SET name=?,settings=? WHERE id=?',clean(b.name)||'Loja',JSON.stringify(b.settings||{}),s.company_id).run();res=json({ok:true});
    }else if(path==='/assistant'){
     await assistantRate(db,req);
     res=json(await answerAssistant(db,s,b,{rows,one,stmt,id,clean,allow,validateUnit,fail}));
    }else if(path==='/assistant/history'){
     const owner=s.user_id||s.token_hash;
     const history=await rows(db,"SELECT id,title,data,created_at FROM records WHERE company_id=? AND kind='conversations' AND json_extract(data,'$.owner')=? ORDER BY created_at DESC LIMIT 30",s.company_id,owner);
     res=json({history});
    }else fail('Rota não encontrada',404);
   }else fail('Rota não encontrada',404);
  }
 }catch(e){res=json({error:e.status?e.message:'Não foi possível concluir a operação'},e.status||500)}
 for(const [k,v] of Object.entries(cors))res.headers.set(k,v);return res;
}};

async function assistantRate(db,req){
 const key=await hash('assistant|'+(req.headers.get('CF-Connecting-IP')||'local')),t=now();
 const a=await one(db,'SELECT attempts,expires FROM login_attempts WHERE key=?',key);
 if(a&&a.expires>t&&a.attempts>=120)fail('Limite de consultas atingido. Tente novamente em alguns minutos.',429);
 await stmt(db,'INSERT INTO login_attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires<? THEN 1 ELSE attempts+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END',key,t+900,t,t).run();
}

function guard(db){return [stmt(db,'INSERT INTO operation_checks(value) VALUES(changes())'),stmt(db,'DELETE FROM operation_checks')]}
async function operation(db,s,b){
 const type=clean(b.type),unit=clean(b.unit);await validateUnit(db,s,unit);
 const key=clean(b.key,100);if(key){let old=await one(db,'SELECT reference FROM operation_requests WHERE company_id=? AND request_key=?',s.company_id,key);if(old)return {ok:true,id:old.reference,replayed:true}}
 const rolesFor={purchase:['comprador','gerente','proprietario','plataforma'],receive:['estoquista','gerente','proprietario','plataforma'],inventory:['estoquista','gerente','proprietario','plataforma'],approveInventory:['gerente','proprietario','plataforma'],transfer:['estoquista','gerente','proprietario','plataforma'],dispatch:['gerente','proprietario','plataforma'],acceptTransfer:['estoquista','gerente','proprietario','plataforma'],openCash:['caixa','gerente','proprietario','plataforma'],closeCash:['caixa','gerente','proprietario','plataforma'],cashMove:['caixa','gerente','proprietario','plataforma'],collect:['financeiro','caixa','proprietario','plataforma'],return:['gerente','proprietario','plataforma'],exchange:['gerente','proprietario','plataforma']};
 if(!rolesFor[type]?.includes(s.role))fail('Operação não autorizada',403);
 const create=(kind,title,status,data)=>{const rid=id();return [rid,stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',rid,s.company_id,unit,kind,title,status,JSON.stringify(data))]};
 const variant=async v=>{let p=await one(db,'SELECT * FROM variants WHERE id=? AND company_id=?',clean(v),s.company_id);if(!p)fail('Variação inválida');return p};
 const get=async kind=>{let r=await one(db,'SELECT * FROM records WHERE id=? AND company_id=? AND unit_id=? AND kind=?',clean(b.id),s.company_id,unit,kind);if(!r)fail('Registro não encontrado',404);return {...r,d:JSON.parse(r.data)}};
 const change=(r,to)=>[stmt(db,'UPDATE records SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND company_id=? AND status=? AND data=?',to,r.id,s.company_id,r.status,r.data),...guard(db)];
 const move=(u,v,q,kind,ref)=>stmt(db,'INSERT INTO movements(id,company_id,unit_id,variant_id,quantity,kind,reference) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,u,v,q,kind,ref);
 const increase=(u,v,q)=>[stmt(db,'INSERT INTO stock(company_id,unit_id,variant_id,quantity) VALUES(?,?,?,0) ON CONFLICT DO NOTHING',s.company_id,u,v),stmt(db,'UPDATE stock SET quantity=quantity+? WHERE company_id=? AND unit_id=? AND variant_id=?',q,s.company_id,u,v)];
 const decrease=(u,v,q)=>[stmt(db,'UPDATE stock SET quantity=quantity-? WHERE company_id=? AND unit_id=? AND variant_id=? AND quantity-reserved>=?',q,s.company_id,u,v,q),...guard(db)];
 let q=[],ref='';
 if(type==='purchase'||type==='inventory'||type==='transfer'){
  const v=await variant(b.variant_id),qty=integer(b.quantity,type==='inventory'?0:1,99999);
  const kind=type==='purchase'?'purchases':type==='inventory'?'inventory':'transfers';
  let d={variant_id:v.id,quantity:qty};
  if(type==='purchase'){d.cost=integer(b.cost||v.cost,1);d.supplier=clean(b.supplier)||'Fornecedor local'}
  if(type==='inventory'){let st=await one(db,'SELECT quantity FROM stock WHERE company_id=? AND unit_id=? AND variant_id=?',s.company_id,unit,v.id);d.expected=b.offline?integer(b.expected,0,99999999):(st?.quantity||0);d.offline=!!b.offline;d.difference=qty-d.expected}
  if(type==='transfer'){await validateUnit(db,s,b.destination);if(b.destination===unit)fail('Selecione outra unidade');d.destination=b.destination}
  let a=create(kind,clean(b.title)||({purchase:'Pedido de compra',inventory:'Contagem de estoque',transfer:'Transferência'}[type]),'pendente',d);ref=a[0];q.push(a[1]);
 }else if(type==='receive'){
  let r=await get('purchases');if(r.status!=='pendente')fail('Pedido já processado',409);ref=r.id;let d=r.d;
  q.push(...change(r,'recebido'),...increase(unit,d.variant_id,d.quantity),move(unit,d.variant_id,d.quantity,'compra',ref));
  const a=create('payables','Fornecedor · '+d.supplier,'aberto',{amount:d.cost*d.quantity,purchase:ref});q.push(a[1]);
 }else if(type==='approveInventory'){
  let r=await get('inventory');if(r.status!=='pendente')fail('Contagem já processada',409);ref=r.id;let d=r.d;
  q.push(...change(r,'aprovado'),stmt(db,'INSERT INTO stock(company_id,unit_id,variant_id,quantity) VALUES(?,?,?,0) ON CONFLICT DO NOTHING',s.company_id,unit,d.variant_id),stmt(db,'UPDATE stock SET quantity=quantity WHERE company_id=? AND unit_id=? AND variant_id=? AND quantity=?',s.company_id,unit,d.variant_id,d.expected),...guard(db));
  if(d.difference>0)q.push(...increase(unit,d.variant_id,d.difference),move(unit,d.variant_id,d.difference,'inventário',ref));
  if(d.difference<0)q.push(...decrease(unit,d.variant_id,-d.difference),move(unit,d.variant_id,d.difference,'inventário',ref));
 }else if(type==='dispatch'){
  let r=await get('transfers');if(r.status!=='pendente')fail('Transferência já processada',409);ref=r.id;let d=r.d;
  q.push(...change(r,'em trânsito'),...decrease(unit,d.variant_id,d.quantity),move(unit,d.variant_id,-d.quantity,'transferência enviada',ref));
 }else if(type==='acceptTransfer'){
  let r=await one(db,"SELECT * FROM records WHERE id=? AND company_id=? AND kind='transfers'",clean(b.id),s.company_id);if(!r)fail('Transferência inválida');r.d=JSON.parse(r.data);
  if(r.d.destination!==unit||r.status!=='em trânsito')fail('Transferência indisponível',409);ref=r.id;
  q.push(...change(r,'recebido'),...increase(unit,r.d.variant_id,r.d.quantity),move(unit,r.d.variant_id,r.d.quantity,'transferência recebida',ref));
 }else if(type==='openCash'){
  let existing=await one(db,"SELECT id FROM records WHERE company_id=? AND unit_id=? AND kind='cash' AND status='aberto'",s.company_id,unit);if(existing)fail('Já existe caixa aberto',409);
  let a=create('cash','Caixa · '+clean(b.terminal||'01'),'aberto',{initial:integer(b.amount||0),terminal:clean(b.terminal||'01')});ref=a[0];q.push(a[1]);
 }else if(type==='closeCash'){
  let r=await get('cash');if(r.status!=='aberto')fail('Caixa encerrado',409);ref=r.id;
  let cash=await one(db,"SELECT COALESCE(SUM(p.amount),0) total FROM payments p JOIN sales s ON s.id=p.sale_id WHERE s.company_id=? AND s.unit_id=? AND p.method='Dinheiro' AND s.cash_id=?",s.company_id,unit,r.id);
  let moves=await one(db,"SELECT COALESCE(SUM(CASE WHEN json_extract(data,'$.direction')='saída' THEN -CAST(json_extract(data,'$.amount') AS INTEGER) ELSE CAST(json_extract(data,'$.amount') AS INTEGER) END),0) total FROM records WHERE company_id=? AND kind='cash' AND status='movimento' AND json_extract(data,'$.cash')=?",s.company_id,r.id);
  let expected=r.d.initial+cash.total+moves.total; q.push(...change(r,'concluído'),stmt(db,'UPDATE records SET data=? WHERE id=?',JSON.stringify({...r.d,expected,counted:integer(b.amount),difference:integer(b.amount)-expected}),ref));
 }else if(type==='cashMove'){
  let r=await get('cash');if(r.status!=='aberto')fail('Caixa encerrado');ref=r.id;
  let a=create('cash','Movimento · '+clean(b.reason),'movimento',{amount:integer(b.amount,1),direction:b.direction==='saída'?'saída':'entrada',cash:ref});q.push(a[1]);
 }else if(type==='collect'){
  let kind=b.kind==='payables'?'payables':'receivables',r=await get(kind);if(r.status!=='aberto')fail('Conta já liquidada',409);ref=r.id;
  let amount=integer(b.amount,1),balance=Number(r.d.amount)-Number(r.d.paid||0);if(amount>balance)fail('Valor supera o saldo');
  let d={...r.d,paid:Number(r.d.paid||0)+amount};q.push(...change(r,d.paid===Number(d.amount)?'pago':'aberto'),stmt(db,'UPDATE records SET data=? WHERE id=?',JSON.stringify(d),r.id));
 }else if(type==='exchange'){
  let original=await one(db,'SELECT * FROM sales WHERE id=? AND company_id=? AND unit_id=?',clean(b.sale_id),s.company_id,unit);if(!original)fail('Venda não encontrada');
  let item=await one(db,'SELECT * FROM sale_items WHERE id=? AND sale_id=? AND company_id=?',clean(b.item_id),original.id,s.company_id);if(!item)fail('Item inválido');
  let v=await variant(b.variant_id),qty=integer(b.quantity,1,item.quantity),oldValue=item.price*qty,newValue=v.price*qty,delta=newValue-oldValue;
  let cash=await one(db,"SELECT id FROM records WHERE company_id=? AND unit_id=? AND kind='cash' AND status='aberto'",s.company_id,unit);if(!cash)fail('Abra o caixa antes da troca');
  let rid=id(),sid=id();ref=rid;
  q.push(stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',rid,s.company_id,unit,'returns','Troca · '+original.id.slice(0,8),'concluído',JSON.stringify({item_id:item.id,quantity:qty,amount:oldValue,new_variant:v.id,difference:delta})),...increase(unit,item.variant_id,qty),move(unit,item.variant_id,qty,'troca recebida',rid));
  q.push(stmt(db,'INSERT INTO sales(id,company_id,unit_id,request_key,customer,seller,subtotal,discount,total,cash_id) VALUES(?,?,?,?,?,?,?,?,?,?)',sid,s.company_id,unit,'exchange-'+rid,original.customer,original.seller,Math.max(0,delta),0,Math.max(0,delta),cash.id),stmt(db,'INSERT INTO sale_items VALUES(?,?,?,?,?,?,?,?)',id(),sid,s.company_id,unit,v.id,qty,v.price,v.cost));
  if(delta>0){let method=clean(b.method);if(!['Pix','Dinheiro','Crédito','Débito'].includes(method))fail('Pagamento inválido');q.push(stmt(db,'INSERT INTO payments VALUES(?,?,?,?,?)',id(),sid,s.company_id,method,delta))}
  if(delta<0){let a=create('credits','Crédito de troca · '+original.customer,'ativo',{amount:-delta,customer:original.customer,return:rid});q.push(a[1])}
 }else if(type==='return'){
  let sale=await one(db,'SELECT * FROM sales WHERE id=? AND company_id=? AND unit_id=?',clean(b.sale_id),s.company_id,unit);if(!sale)fail('Venda não encontrada');
  let item=await one(db,'SELECT * FROM sale_items WHERE id=? AND sale_id=? AND company_id=?',clean(b.item_id),sale.id,s.company_id);if(!item)fail('Item inválido');
  let already=await one(db,"SELECT COALESCE(SUM(CAST(json_extract(data,'$.quantity') AS INTEGER)),0) n FROM records WHERE company_id=? AND kind='returns' AND json_extract(data,'$.item_id')=?",s.company_id,item.id);
  let qty=integer(b.quantity,1,item.quantity);if(qty+already.n>item.quantity)fail('Quantidade excede a venda');
  const condition=b.condition==='avariado'?'avariado':'disponível',a=create('returns','Devolução · '+sale.id.slice(0,8),'concluído',{item_id:item.id,quantity:qty,amount:item.price*qty,condition,reason:clean(b.reason)});ref=a[0];q.push(a[1]);
  if(condition==='disponível')q.push(...increase(unit,item.variant_id,qty),move(unit,item.variant_id,qty,'devolução',ref));
  let credit=create('credits','Crédito de devolução · '+sale.id.slice(0,8),'ativo',{amount:item.price*qty,return:ref,customer:sale.customer});q.push(credit[1]);
 }else fail('Operação desconhecida');
 if(key)q.push(stmt(db,'INSERT INTO operation_requests VALUES(?,?,?)',s.company_id,key,ref));
 q.push(audit(db,s,type,ref));
 try{await db.batch(q)}catch(e){if(key){let old=await one(db,'SELECT reference FROM operation_requests WHERE company_id=? AND request_key=?',s.company_id,key);if(old)return {ok:true,id:old.reference,replayed:true}}fail('Operação não concluída. Verifique o estado e o estoque disponível.',409)}
 return {ok:true,id:ref};
}

async function seedSales(db,c,u){
 const vs=await rows(db,'SELECT v.*,s.quantity FROM variants v JOIN stock s ON s.variant_id=v.id AND s.company_id=v.company_id WHERE v.company_id=? AND s.unit_id=? AND s.quantity>=4 ORDER BY v.sku',c,u);
 let q=[];
 for(let i=0;i<Math.min(vs.length,7);i++){
  let v=vs[i],sid=id(),date=new Date(Date.now()-(i%7)*86400000-i*300000).toISOString().slice(0,19).replace('T',' ');
  q.push(stmt(db,'INSERT INTO sales(id,company_id,unit_id,request_key,customer,seller,subtotal,discount,total,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',sid,c,u,id(),i%3===0?'Ana Beatriz Lima':'Cliente demonstrativo','Equipe de vendas',v.price,0,v.price,date));
  q.push(stmt(db,'INSERT INTO sale_items VALUES(?,?,?,?,?,?,?,?)',id(),sid,c,u,v.id,1,v.price,v.cost));
  q.push(stmt(db,'INSERT INTO payments VALUES(?,?,?,?,?)',id(),sid,c,['Pix','Dinheiro','Crédito'][i%3],v.price));
 }
 for(let i=0;i<q.length;i+=60)await db.batch(q.slice(i,i+60));
}
async function admin(db,s,b){
 if(!['proprietario','plataforma','gerente'].includes(s.role))fail('Acesso negado',403);
 const type=clean(b.type),ref=id();let q=[];
 if(['price','bulkPrice','productEdit','variant'].includes(type)&&!['proprietario','plataforma','gerente'].includes(s.role))fail('Acesso negado',403);
 if(b.unit)await validateUnit(db,s,b.unit);
 if(type==='unit'){
  if(s.role==='gerente')fail('Acesso negado',403);
  let name=clean(b.name);if(!name)fail('Informe o nome da unidade');
  let c=await one(db,'SELECT settings FROM companies WHERE id=?',s.company_id),limit=JSON.parse(c.settings||'{}').unitLimit||100;let count=await one(db,'SELECT COUNT(*) n FROM units WHERE company_id=?',s.company_id);if(count.n>=limit)fail('Limite de unidades do plano atingido');
  q.push(stmt(db,'INSERT INTO units VALUES(?,?,?)',ref,s.company_id,name));
 }else if(type==='company'){
  if(s.role!=='plataforma')fail('Acesso negado',403);
  let name=clean(b.name);if(!name)fail('Informe o nome da empresa');
  q.push(stmt(db,'INSERT INTO companies(id,workspace_id,name,settings) VALUES(?,?,?,?)',ref,s.workspace_id,name,JSON.stringify({color:'#C83B18',description:'Loja de varejo'})),stmt(db,'INSERT INTO units VALUES(?,?,?)',id(),ref,'Matriz'));
 }else if(type==='plan'){
  if(s.role!=='plataforma'||s.user_id)fail('Acesso negado',403);
  let c=await one(db,'SELECT * FROM companies WHERE id=? AND workspace_id=?',clean(b.company_id),s.workspace_id);if(!c)fail('Empresa inválida');
  let settings={...JSON.parse(c.settings),plan:clean(b.plan)||'Essencial',staffLimit:integer(b.staffLimit,1,10000),unitLimit:integer(b.unitLimit,1,1000)};
  q.push(stmt(db,'UPDATE companies SET settings=? WHERE id=?',JSON.stringify(settings),c.id));
 }else if(type==='employee'){
  if(!['proprietario','plataforma'].includes(s.role))fail('Acesso negado',403);
  let email=clean(b.email,254).toLowerCase(),name=clean(b.name),role=clean(b.role);
  if(!email.includes('@')||!name||!roles.includes(role)||['plataforma','cliente'].includes(role)||String(b.password||'').length<10)fail('Informe dados válidos e senha com pelo menos 10 caracteres');
  await validateUnit(db,s,b.unit);let c=await one(db,'SELECT settings FROM companies WHERE id=?',s.company_id),limit=JSON.parse(c.settings||'{}').staffLimit||100;let count=await one(db,'SELECT COUNT(*) n FROM users WHERE company_id=?',s.company_id);if(count.n>=limit)fail('Limite de funcionários do plano atingido');let salt=id(),digest=await passwordHash(b.password,salt);
  q.push(stmt(db,'INSERT INTO users(id,company_id,email,name,role,unit_ids,salt,password_hash) VALUES(?,?,?,?,?,?,?,?)',ref,s.company_id,email,name,role,JSON.stringify([b.unit]),salt,digest));
 }else if(type==='variant'){
  let p=await one(db,'SELECT id FROM products WHERE id=? AND company_id=?',clean(b.product_id),s.company_id);if(!p)fail('Produto inválido');
  let sku=clean(b.sku,50);if(!sku)fail('Informe o SKU');
  await validateUnit(db,s,b.unit);
  q.push(stmt(db,'INSERT INTO variants(id,company_id,product_id,sku,barcode,attribute,price,cost,minimum) VALUES(?,?,?,?,?,?,?,?,?)',ref,s.company_id,p.id,sku,clean(b.barcode)||sku,clean(b.attribute)||'Único',integer(b.price,1),integer(b.cost),integer(b.minimum||3)),stmt(db,'INSERT INTO stock(company_id,unit_id,variant_id,quantity) VALUES(?,?,?,?)',s.company_id,b.unit,ref,integer(b.quantity)));
 }else if(type==='productEdit'){
  let p=await one(db,'SELECT * FROM products WHERE id=? AND company_id=?',clean(b.product_id),s.company_id);if(!p)fail('Produto inválido');
  q.push(stmt(db,'UPDATE products SET name=?,category=?,description=?,active=?,public=?,details=? WHERE id=? AND company_id=?',clean(b.name)||p.name,clean(b.category)||p.category,clean(b.description,500),b.active==='0'?0:1,b.public==='0'?0:1,JSON.stringify({type:clean(b.type)||'simples',material:clean(b.material),unit:clean(b.measure)||'unidade',lot:clean(b.lot),expiry:clean(b.expiry)}),p.id,s.company_id));
 }else if(type==='bulkPrice'){
  let percent=Number(b.percent);if(!Number.isFinite(percent)||percent< -90||percent>500)fail('Percentual inválido');
  let vs=await rows(db,"SELECT v.* FROM variants v JOIN products p ON p.id=v.product_id WHERE v.company_id=? AND p.active=1 AND (?='' OR p.category=?)",s.company_id,clean(b.category),clean(b.category));
  if(vs.length>45)fail('Selecione uma categoria com até 45 variações');
  for(const v of vs){let price=Math.max(1,Math.round(v.price*(1+percent/100)));q.push(stmt(db,'UPDATE variants SET price=? WHERE id=? AND company_id=?',price,v.id,s.company_id),stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,b.unit,'settings','Preço · '+v.sku,'concluído',JSON.stringify({previous:v.price,price,variant:v.id})))}
 }else if(type==='price'){
  let v=await one(db,'SELECT * FROM variants WHERE id=? AND company_id=?',clean(b.variant_id),s.company_id);if(!v)fail('Variação inválida');
  let price=integer(b.price,1);q.push(stmt(db,'UPDATE variants SET price=? WHERE id=? AND company_id=?',price,v.id,s.company_id),stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',id(),s.company_id,clean(b.unit),'settings','Histórico de preço','concluído',JSON.stringify({variant:v.id,previous:v.price,price})));
 }else fail('Operação inválida');
 q.push(audit(db,s,'admin '+type,ref));await db.batch(q);return {id:ref};
}
async function passwordHash(password,salt){
 const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(String(password)),'PBKDF2',false,['deriveBits']);
 const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function login(db,b,req){
 let company=clean(b.company_id),email=clean(b.email,254).toLowerCase(),key=await hash(company+'|'+email+'|'+(req.headers.get('CF-Connecting-IP')||'local'));
 let attempt=await one(db,'SELECT * FROM login_attempts WHERE key=?',key);
 if(attempt&&attempt.expires>now()&&attempt.attempts>=5)fail('Muitas tentativas. Aguarde 15 minutos.',429);
 let user=await one(db,'SELECT * FROM users WHERE company_id=? AND email=? AND active=1',company,email);
 let digest=await passwordHash(String(b.password||''),user?.salt||'invalid-login-salt');
 if(!user||digest!==user.password_hash){
  await stmt(db,'INSERT INTO login_attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires<? THEN 1 ELSE attempts+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END',key,now()+900,now(),now()).run();fail('Credenciais inválidas',401);
 }
 const c=await one(db,'SELECT workspace_id FROM companies WHERE id=? AND active=1',company);if(!c)fail('Empresa indisponível',403);
 await stmt(db,'DELETE FROM login_attempts WHERE key=?',key).run();return await newSession(db,c.workspace_id,company,user.role,user.id);
}
async function publicStore(db,c){
 let company=await one(db,'SELECT id,name,settings FROM companies WHERE id=? AND active=1',clean(c));if(!company)fail('Loja não encontrada',404);
 let units=await rows(db,'SELECT id,name FROM units WHERE company_id=?',c);
 let products=await rows(db,'SELECT p.id,p.name,p.category,p.brand,p.collection,p.description,p.image,v.id variant_id,v.attribute,v.price FROM products p JOIN variants v ON v.product_id=p.id AND v.company_id=p.company_id WHERE p.company_id=? AND p.active=1 AND p.public=1',c);
 let stock=await rows(db,'SELECT s.unit_id,s.variant_id,s.quantity-s.reserved available FROM stock s JOIN variants v ON v.id=s.variant_id JOIN products p ON p.id=v.product_id WHERE s.company_id=? AND p.active=1 AND p.public=1',c);
 let settings=JSON.parse(company.settings||'{}');company.settings=JSON.stringify({color:settings.color,description:settings.description,address:settings.address,hours:settings.hours,phone:settings.phone});
 return {company,units,products,stock};
}
async function publicReserve(db,b,req){
 let key=await hash('public-reserve|'+(req.headers.get('CF-Connecting-IP')||'local')),a=await one(db,'SELECT * FROM login_attempts WHERE key=?',key);
 if(a&&a.expires>now()&&a.attempts>=20)fail('Aguarde antes de enviar novas solicitações',429);
 await stmt(db,'INSERT INTO login_attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires<? THEN 1 ELSE attempts+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END',key,now()+900,now(),now()).run();
 const c=clean(b.company_id),u=clean(b.unit),v=clean(b.variant_id),qty=integer(b.quantity,1,99),customer=clean(b.customer,100);
 if(!customer)fail('Informe o nome');
 let product=await one(db,'SELECT p.name FROM products p JOIN variants v ON v.product_id=p.id AND v.company_id=p.company_id JOIN companies c ON c.id=p.company_id WHERE p.company_id=? AND v.id=? AND p.active=1 AND p.public=1 AND c.active=1',c,v);if(!product)fail('Produto inválido');
 let rid=id(),q=[stmt(db,'UPDATE stock SET reserved=reserved+? WHERE company_id=? AND unit_id=? AND variant_id=? AND quantity-reserved>=?',qty,c,u,v,qty),...guard(db),stmt(db,'INSERT INTO records(id,company_id,unit_id,kind,title,status,data) VALUES(?,?,?,?,?,?,?)',rid,c,u,'reservations','Reserva · '+product.name,'ativa',JSON.stringify({variant_id:v,quantity:qty,customer,expires:now()+86400}))];
 try{await db.batch(q)}catch{fail('Produto indisponível nesta unidade',409)}return {id:rid};
}
async function demoLimit(db,req){
 const key=await hash('demo|'+(req.headers.get('CF-Connecting-IP')||'local'));
 const a=await one(db,'SELECT * FROM login_attempts WHERE key=?',key);
 if(a&&a.expires>now()&&a.attempts>=30)fail('Limite de demonstrações atingido. Tente novamente mais tarde.',429);
 await stmt(db,'INSERT INTO login_attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires<? THEN 1 ELSE attempts+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END',key,now()+3600,now(),now()).run();
}
async function report(db,s,p){
 requireRole(s,'reports');let unit=clean(p.get('unit')),type=clean(p.get('type'));await validateUnit(db,s,unit);
 let from=clean(p.get('from'),10),to=clean(p.get('to'),10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to)fail('Período inválido');
 let result=[];
 if(type==='sales')result=await rows(db,'SELECT id,customer,seller,subtotal,discount,total,created_at FROM sales WHERE company_id=? AND unit_id=? AND date(created_at) BETWEEN ? AND ? ORDER BY created_at DESC LIMIT 1000',s.company_id,unit,from,to);
 else if(type==='stock')result=await rows(db,'SELECT p.name,v.sku,v.attribute,v.cost,v.price,s.quantity,s.reserved FROM stock s JOIN variants v ON v.id=s.variant_id JOIN products p ON p.id=v.product_id WHERE s.company_id=? AND s.unit_id=? ORDER BY p.name LIMIT 1000',s.company_id,unit);
 else if(['purchases','financial','staff'].includes(type)){
  const kinds=type==='purchases'?['purchases']:type==='staff'?['commissions','goals']:['payables','receivables','cash','credits'];
  result=await rows(db,'SELECT id,kind,title,status,data,created_at FROM records WHERE company_id=? AND unit_id=? AND kind IN ('+kinds.map(()=>'?').join(',')+') AND date(created_at) BETWEEN ? AND ? ORDER BY created_at DESC LIMIT 1000',s.company_id,unit,...kinds,from,to);
 }else fail('Relatório inválido');
 return {type,rows:result,limit:1000};
}
