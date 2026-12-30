// A saída contém um hash de senha e deve ser tratada como confidencial.
import {randomUUID,randomBytes,pbkdf2Sync} from 'node:crypto';
const {RUMA_OWNER_EMAIL:email,RUMA_OWNER_PASSWORD:password,RUMA_COMPANY_NAME:name='Ruma Loja'}=process.env;
if(!email||!email.includes('@')||!password||password.length<16)throw Error('Informe e-mail e senha de pelo menos 16 caracteres nas variáveis privadas.');
const workspace=randomUUID(),company=randomUUID(),unit=randomUUID(),user=randomUUID(),salt=randomBytes(24).toString('hex');
const hash=pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex');
const lit=v=>"'"+String(v).replaceAll("'","''")+"'";
const settings=JSON.stringify({color:'#2543B8',description:'Gestão de varejo',staffLimit:100,unitLimit:20});
const sql=[
 'INSERT INTO workspaces(id,is_demo) VALUES('+lit(workspace)+',0)',
 'INSERT INTO companies(id,workspace_id,name,settings) VALUES('+[company,workspace,name,settings].map(lit).join(',')+')',
 'INSERT INTO units(id,company_id,name) VALUES('+[unit,company,'Matriz'].map(lit).join(',')+')',
 'INSERT INTO users(id,company_id,email,name,role,unit_ids,salt,password_hash) VALUES('+[user,company,email.toLowerCase(),'Administrador','proprietario',JSON.stringify([unit]),salt,hash].map(lit).join(',')+')'
];
process.stdout.write(JSON.stringify({company,sql}));
