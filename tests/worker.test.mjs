import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../backend/worker.js';
class D1 {
 constructor(){
  this.db=new DatabaseSync(':memory:');
  for(const sql of readFileSync(new URL('../backend/schema.sql',import.meta.url),'utf8').trim().split('\n-- next\n'))this.db.exec(sql);
 }
 prepare(sql){return new Statement(this,sql,[])}
 async batch(stmts){this.db.exec('BEGIN IMMEDIATE');try{let out=[];for(const s of stmts)out.push(await s.run());this.db.exec('COMMIT');return out}catch(e){this.db.exec('ROLLBACK');throw e}}
}
class Statement {
 constructor(d,sql,p){this.d=d;this.sql=sql;this.p=p}
 bind(...p){return new Statement(this.d,this.sql,p)}
 async first(){return this.d.db.prepare(this.sql).get(...this.p)||null}
 async all(){return {results:this.d.db.prepare(this.sql).all(...this.p)}}
 async run(){let r=this.d.db.prepare(this.sql).run(...this.p);return {meta:{changes:Number(r.changes)}}}
}
test('Ruma: isolamento, vendas idempotentes, estoque e operações',async()=>{
 const DB=new D1(),env={DB,SITE_ORIGIN:'https://ruma.test'};
 async function call(path,body,token){
  let req=new Request('https://api.test'+path,{method:body===undefined?'GET':'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(path==='/demo'?{...body,role:body.role||'proprietario',email:(body.role||'proprietario')+'@demo.ruma',password:'RumaDemo2026!'}:body)})});
  let res=await worker.fetch(req,env);return {status:res.status,body:await res.json()};
 }
 const demo=await call('/demo',{});assert.equal(demo.status,200,JSON.stringify(demo.body));
 const manager=await call('/demo',{role:'gerente'});assert.equal(manager.status,200,JSON.stringify(manager.body));
 const managerState=await call('/state',undefined,manager.body.token);assert.equal(managerState.body.role,'gerente');assert.ok(managerState.body.permissions.includes('inventory'));assert.ok(!managerState.body.permissions.includes('*'));
 const token=demo.body.token;let state=(await call('/state',undefined,token)).body;
 assert.equal(state.companies.length,2);assert.equal(state.units.length,2);
 let p=state.products.find(p=>p.name==='Batom Coral'),u=state.unit;
 let before=state.stock.find(s=>s.unit_id===u&&s.variant_id===p.variant_id).quantity;
 let sale={unit:u,key:'sale-test',items:[{variant_id:p.variant_id,quantity:1}],discount:0,payments:[{method:'Pix',amount:p.price}]};
 let a=await call('/sale',sale,token);assert.equal(a.status,200,JSON.stringify(a.body));
 let again=await call('/sale',sale,token);assert.equal(again.body.sale.id,a.body.sale.id);
 state=(await call('/state',undefined,token)).body;
 assert.equal(state.stock.find(s=>s.unit_id===u&&s.variant_id===p.variant_id).quantity,before-1);
 let too=await call('/sale',{...sale,key:'too',items:[{variant_id:p.variant_id,quantity:999}],payments:[{method:'Pix',amount:p.price*999}]},token);assert.equal(too.status,409);
 let other=await call('/session',{role:'proprietario',company_id:state.companies.find(c=>c.id!==state.company.id).id},token);
 let otherState=(await call('/state',undefined,other.body.token)).body;assert.notEqual(otherState.company.id,state.company.id);
 let leak=await call('/sale',{...sale,key:'cross'},other.body.token);assert.equal(leak.status,403);
 let seller=await call('/session',{role:'vendedor',company_id:state.company.id},token);
 assert.equal((await call('/sale',{...sale,key:'forbidden'},seller.body.token)).status,403);
 let purchase=await call('/operation',{type:'purchase',unit:u,variant_id:p.variant_id,quantity:2,cost:1000,key:'purchase-test',supplier:'Fornecedor'},token);assert.equal(purchase.status,200,JSON.stringify(purchase.body));
 let recv=await call('/operation',{type:'receive',unit:u,id:purchase.body.id,key:'receive-test'},token);assert.equal(recv.status,200,JSON.stringify(recv.body));
 let inv=await call('/operation',{type:'inventory',unit:u,variant_id:p.variant_id,quantity:0,key:'inventory-test'},token);assert.equal(inv.status,200);
 let approved=await call('/operation',{type:'approveInventory',unit:u,id:inv.body.id,key:'approve-test'},token);assert.equal(approved.status,200,JSON.stringify(approved.body));
 let transfer=await call('/operation',{type:'transfer',unit:state.units[1].id,destination:u,variant_id:p.variant_id,quantity:1,key:'transfer-test'},token);assert.equal(transfer.status,200);
 let sent=await call('/operation',{type:'dispatch',unit:state.units[1].id,id:transfer.body.id,key:'send-test'},token);assert.equal(sent.status,200,JSON.stringify(sent.body));
 let accepted=await call('/operation',{type:'acceptTransfer',unit:u,id:transfer.body.id,key:'accept-test'},token);assert.equal(accepted.status,200,JSON.stringify(accepted.body));
 let reserved=await call('/record',{kind:'reservations',unit:u,title:'Reserva teste',data:{variant_id:p.variant_id,quantity:1}},token);assert.equal(reserved.status,200,JSON.stringify(reserved.body));
 let converted=await call('/sale',{...sale,key:'convert-test',reservation_id:reserved.body.id},token);assert.equal(converted.status,200,JSON.stringify(converted.body));
 let publicStore=await call('/public/store/'+state.company.id);assert.equal(publicStore.status,200);assert.ok(publicStore.body.products.length);
 let tee=state.products.find(p=>p.name==='Camiseta Essencial'&&p.attribute==='Claro · G');
 let jeans=state.products.find(p=>p.name==='Calça Jeans Reta'&&p.attribute==='Claro · G');
 let mixed=await call('/sale',{unit:u,key:'mixed',items:[{variant_id:tee.variant_id,quantity:1},{variant_id:jeans.variant_id,quantity:1}],discount:3000,payments:[{method:'Pix',amount:10000},{method:'Dinheiro',amount:10000}]},token);
 assert.equal(mixed.status,200,JSON.stringify(mixed.body));assert.equal(mixed.body.sale.total,20000);
 let client=state.records.find(r=>r.kind==='clients');
 let credit=await call('/sale',{unit:u,key:'credit',client_id:client.id,customer:client.title,installments:3,items:[{variant_id:jeans.variant_id,quantity:1}],payments:[{method:'Dinheiro',amount:1500},{method:'Crediário',amount:13500}]},token);
 assert.equal(credit.status,200,JSON.stringify(credit.body));
 let details=await call('/sale/details',{id:mixed.body.sale.id},token);
 let exchange=await call('/operation',{type:'exchange',unit:u,sale_id:mixed.body.sale.id,item_id:details.body.items[0].id,variant_id:jeans.variant_id,quantity:1,method:'Pix',key:'exchange'},token);
 assert.equal(exchange.status,200,JSON.stringify(exchange.body));
 let duplicate=await call('/operation',{type:'exchange',unit:u,sale_id:mixed.body.sale.id,item_id:details.body.items[0].id,variant_id:jeans.variant_id,quantity:1,method:'Pix',key:'exchange'},token);
 assert.equal(duplicate.body.id,exchange.body.id);
 let over=await call('/operation',{type:'exchange',unit:u,sale_id:mixed.body.sale.id,item_id:details.body.items[0].id,variant_id:jeans.variant_id,quantity:1,method:'Pix',key:'exchange-duplicate'},token);
 assert.equal(over.status,409);
 let employee=await call('/admin',{type:'employee',unit:u,name:'Teste',email:'teste@example.org',password:'RumaTeste2026!',role:'estoquista'},token);assert.equal(employee.status,200,JSON.stringify(employee.body));
 let login=await call('/login',{company_id:state.company.id,email:'teste@example.org',password:'RumaTeste2026!'});assert.equal(login.status,200,JSON.stringify(login.body));
 let emp=(await call('/state',undefined,login.body.token)).body;assert.equal(emp.units.length,1);
 assert.equal((await call('/state?unit='+state.units[1].id,undefined,login.body.token)).status,403);
 assert.equal((await call('/session',{role:'proprietario',company_id:state.company.id},login.body.token)).status,403);
});

test('Conteúdo de teste por unidade, idempotência e lançamentos financeiros',async()=>{
 const DB=new D1(),env={DB,SITE_ORIGIN:'https://ruma.test'};
 async function call(path,body,token){
  const res=await worker.fetch(new Request('https://api.test'+path,{method:body===undefined?'GET':'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(path==='/demo'?{...body,role:body.role||'proprietario',email:(body.role||'proprietario')+'@demo.ruma',password:'RumaDemo2026!'}:body)})}),env);
  return {status:res.status,body:await res.json()};
 }
 const demo=await call('/demo',{}),token=demo.body.token;
 const first=await call('/state',undefined,token);assert.equal(first.status,200,JSON.stringify(first.body));
 const state=first.body;
 for(const k of ['previews','quotes','reservations','returns','inventory','transfers','purchases','labels','receivables','payables','credits','commissions','goals','promotions','notifications'])assert.ok(state.records.some(r=>r.kind===k),k);
 const second=await call('/state',undefined,token);assert.equal(second.body.records.length,state.records.length);
 const other=await call('/state?unit='+state.units[1].id,undefined,token);assert.equal(other.status,200);assert.ok(other.body.records.some(r=>r.kind==='inventory'));
 const finance=await call('/record',{kind:'payables',unit:state.unit,title:'Internet',data:{amount:9900,due:'2027-01-15'}},token);assert.equal(finance.status,200,JSON.stringify(finance.body));
 const vendor=await call('/session',{role:'vendedor',company_id:state.company.id},token);
 const denied=await call('/record',{kind:'payables',unit:state.unit,title:'Internet',data:{amount:9900}},vendor.body.token);assert.equal(denied.status,403);
 const emp=await call('/admin',{type:'employee',unit:state.unit,name:'Teste',email:'teste@example.org',password:'RumaTeste2026!',role:'financeiro'},token);
 assert.equal(emp.status,200);
 const login=await call('/login',{company_id:state.company.id,email:'teste@example.org',password:'RumaTeste2026!'});
 const before=DB.db.prepare('SELECT COUNT(*) n FROM operation_requests').get().n;
 assert.equal((await call('/state',undefined,login.body.token)).status,200);
 assert.equal(DB.db.prepare('SELECT COUNT(*) n FROM operation_requests').get().n,before);
});

test('Assistente consulta dados reais, respeita perfis e separa históricos',async()=>{
 const DB=new D1(),env={DB,SITE_ORIGIN:'https://ruma.test'};
 async function call(path,body,token){
  const res=await worker.fetch(new Request('https://api.test'+path,{method:body===undefined?'GET':'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(path==='/demo'?{...body,role:body.role||'proprietario',email:(body.role||'proprietario')+'@demo.ruma',password:'RumaDemo2026!'}:body)})}),env);
  return {status:res.status,body:await res.json()};
 }
 const demo=await call('/demo',{}),token=demo.body.token;
 const state=(await call('/state',undefined,token)).body;
 const query=(question,t=token,unit=state.unit)=>call('/assistant',{question,unit},t);
 let r=await query('Tem camiseta tamanho G?');assert.equal(r.status,200,JSON.stringify(r.body));assert.ok(r.body.items.length);assert.ok(r.body.items.every(x=>/\bG\b/.test(x.attribute)));assert.equal(r.body.voiceLanguage,'pt-BR');
 r=await query('Quanto vendemos hoje?');assert.equal(r.status,200);assert.equal(r.body.intent,'vendas');assert.ok(r.body.sources.length);
 r=await query('Quais produtos precisam de reposição?');assert.equal(r.status,200,JSON.stringify(r.body));assert.equal(r.body.intent,'estoque');
 const publicResult=await call('/public/assistant',{company_id:state.company.id,unit:state.unit,question:'Quanto vendemos hoje?'});assert.match(publicResult.body.answer,/interna/);
 const seller=await call('/session',{role:'vendedor',company_id:state.company.id},token);
 r=await query('Qual a margem de lucro?',seller.body.token);assert.match(r.body.answer,/não tem acesso/);
 r=await query('Quanto devemos a fornecedores?',seller.body.token);assert.equal(r.status,200);
 const hist=await call('/assistant/history',{},token),otherHist=await call('/assistant/history',{},seller.body.token);
 assert.ok(hist.body.history.length>=3);assert.ok(otherHist.body.history.every(x=>x.title!=='Quanto vendemos hoje?'));
 const other=await call('/session',{role:'proprietario',company_id:state.companies.find(c=>c.id!==state.company.id).id},token);
 const isolated=await call('/assistant/history',{},other.body.token);assert.equal(isolated.body.history.length,0);
});

test('Inventário desatualizado exige nova contagem',async()=>{
 const DB=new D1(),env={DB,SITE_ORIGIN:'https://ruma.test'};
 async function call(path,body,token){
  const res=await worker.fetch(new Request('https://api.test'+path,{method:body===undefined?'GET':'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(path==='/demo'?{...body,role:body.role||'proprietario',email:(body.role||'proprietario')+'@demo.ruma',password:'RumaDemo2026!'}:body)})}),env);
  return {status:res.status,body:await res.json()};
 }
 const token=(await call('/demo',{})).body.token,state=(await call('/state',undefined,token)).body,p=state.products[0],unit=state.unit;
 const inv=await call('/operation',{type:'inventory',unit,variant_id:p.variant_id,quantity:1},token);assert.equal(inv.status,200);
 const move=await call('/stock',{unit,variant_id:p.variant_id,quantity:1,reason:'Entrada'},token);
 assert.equal(move.status,200,JSON.stringify(move.body));
 const approval=await call('/operation',{type:'approveInventory',unit,id:inv.body.id},token);assert.equal(approval.status,409);
});

test('Análises gerenciais e preferências autorizadas',async()=>{
 const DB=new D1(),env={DB,SITE_ORIGIN:'https://ruma.test'};
 async function call(path,body,token){
  const res=await worker.fetch(new Request('https://api.test'+path,{method:body===undefined?'GET':'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(path==='/demo'?{...body,role:body.role||'proprietario',email:(body.role||'proprietario')+'@demo.ruma',password:'RumaDemo2026!'}:body)})}),env);
  return {status:res.status,body:await res.json()};
 }
 const token=(await call('/demo',{})).body.token,state=(await call('/state',undefined,token)).body;
 for(const q of ['Qual a curva ABC?','Qual a margem por coleção?','Compare as unidades','Qual o capital investido?','Quais divergências de inventário?','Desempenho dos vendedores','Qual a tendência de vendas?']){
  const r=await call('/assistant',{question:q,unit:state.unit},token);assert.equal(r.status,200,q+': '+JSON.stringify(r.body));assert.equal(r.body.intent,'analise',q);assert.ok(r.body.answer);
 }
 const denied=await call('/record',{kind:'clients',unit:state.unit,title:'Teste',data:{preferences:'Azul'}},token);assert.equal(denied.status,400);
 const created=await call('/record',{kind:'clients',unit:state.unit,title:'Cliente Teste Autorizado',data:{preferences:'Azul',preferences_authorized:'sim'}},token);assert.equal(created.status,200);
 const answer=await call('/assistant',{question:'Preferências do cliente Cliente Teste Autorizado',unit:state.unit},token);assert.match(answer.body.answer,/Azul/);
});
