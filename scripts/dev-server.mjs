import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import worker from '../backend/worker.js';

const sql=new DatabaseSync(':memory:');
for(const s of (await readFile(new URL('../backend/schema.sql',import.meta.url),'utf8')).trim().split('\n-- next\n'))sql.exec(s);
class Statement{
 constructor(s,p=[]){this.s=s;this.p=p}
 bind(...p){return new Statement(this.s,p)}
 async first(){return sql.prepare(this.s).get(...this.p)||null}
 async all(){return {results:sql.prepare(this.s).all(...this.p)}}
 async run(){const r=sql.prepare(this.s).run(...this.p);return {meta:{changes:Number(r.changes)}}}
}
const db={prepare:s=>new Statement(s),async batch(q){sql.exec('BEGIN IMMEDIATE');try{let r=[];for(const s of q)r.push(await s.run());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}};
const root=resolve('dist'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ttf':'font/ttf','.txt':'text/plain'};
createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost:4173');
  if(url.pathname.startsWith('/api/')){
   const chunks=[];for await(const c of req)chunks.push(c);
   const request=new Request('http://localhost:4173'+url.pathname.slice(4)+url.search,{method:req.method,headers:req.headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})});
   const r=await worker.fetch(request,{DB:db,SITE_ORIGIN:'http://localhost:4173',SITE_ORIGIN_ALT:'http://127.0.0.1:4173'});
   res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));return;
  }
  const path=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!path.startsWith(root+sep)||!(await stat(path)).isFile()){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'});res.end(await readFile(path));
 }catch{res.writeHead(404).end()}
}).listen(4173,'127.0.0.1',()=>console.log('Ruma local em http://127.0.0.1:4173'));
