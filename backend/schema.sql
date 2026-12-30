CREATE TABLE workspaces(id TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
-- next
CREATE TABLE companies(id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), name TEXT NOT NULL, settings TEXT NOT NULL DEFAULT '{}', active INTEGER NOT NULL DEFAULT 1);
-- next
CREATE TABLE units(id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id), name TEXT NOT NULL);
-- next
CREATE TABLE sessions(token_hash TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), company_id TEXT NOT NULL REFERENCES companies(id), role TEXT NOT NULL, expires INTEGER NOT NULL);
-- next
CREATE TABLE products(id TEXT PRIMARY KEY,company_id TEXT NOT NULL REFERENCES companies(id),name TEXT NOT NULL,category TEXT NOT NULL,brand TEXT NOT NULL,collection TEXT NOT NULL,description TEXT NOT NULL,image INTEGER NOT NULL,active INTEGER NOT NULL DEFAULT 1,public INTEGER NOT NULL DEFAULT 1);
-- next
CREATE TABLE variants(id TEXT PRIMARY KEY,company_id TEXT NOT NULL REFERENCES companies(id),product_id TEXT NOT NULL REFERENCES products(id),sku TEXT NOT NULL,barcode TEXT NOT NULL,attribute TEXT NOT NULL,price INTEGER NOT NULL CHECK(price>=0),cost INTEGER NOT NULL CHECK(cost>=0),minimum INTEGER NOT NULL DEFAULT 3, UNIQUE(company_id,sku), UNIQUE(company_id,barcode));
-- next
CREATE TABLE stock(company_id TEXT NOT NULL,unit_id TEXT NOT NULL REFERENCES units(id),variant_id TEXT NOT NULL REFERENCES variants(id),quantity INTEGER NOT NULL CHECK(quantity>=0),reserved INTEGER NOT NULL DEFAULT 0 CHECK(reserved>=0 AND reserved<=quantity), PRIMARY KEY(company_id,unit_id,variant_id));
-- next
CREATE TABLE movements(id TEXT PRIMARY KEY,company_id TEXT NOT NULL,unit_id TEXT NOT NULL,variant_id TEXT NOT NULL,quantity INTEGER NOT NULL,kind TEXT NOT NULL,reference TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
-- next
CREATE TABLE records(id TEXT PRIMARY KEY,company_id TEXT NOT NULL,unit_id TEXT NOT NULL,kind TEXT NOT NULL,title TEXT NOT NULL,status TEXT NOT NULL,data TEXT NOT NULL DEFAULT '{}',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
-- next
CREATE TABLE sales(id TEXT PRIMARY KEY,company_id TEXT NOT NULL,unit_id TEXT NOT NULL,request_key TEXT NOT NULL,customer TEXT NOT NULL,seller TEXT NOT NULL,subtotal INTEGER NOT NULL,discount INTEGER NOT NULL,total INTEGER NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,UNIQUE(company_id,request_key));
-- next
CREATE TABLE sale_items(id TEXT PRIMARY KEY,sale_id TEXT NOT NULL REFERENCES sales(id),company_id TEXT NOT NULL,unit_id TEXT NOT NULL,variant_id TEXT NOT NULL,quantity INTEGER NOT NULL CHECK(quantity>0),price INTEGER NOT NULL,cost INTEGER NOT NULL);
-- next
CREATE TRIGGER sale_stock AFTER INSERT ON sale_items BEGIN
 UPDATE stock SET quantity=quantity-NEW.quantity WHERE company_id=NEW.company_id AND unit_id=NEW.unit_id AND variant_id=NEW.variant_id AND quantity-reserved>=NEW.quantity;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Estoque insuficiente') END;
 INSERT INTO movements(id,company_id,unit_id,variant_id,quantity,kind,reference) VALUES(lower(hex(randomblob(16))),NEW.company_id,NEW.unit_id,NEW.variant_id,-NEW.quantity,'venda',NEW.sale_id);
END;
-- next
CREATE TABLE payments(id TEXT PRIMARY KEY,sale_id TEXT NOT NULL REFERENCES sales(id),company_id TEXT NOT NULL,method TEXT NOT NULL,amount INTEGER NOT NULL CHECK(amount>0));
-- next
CREATE TABLE audit(id TEXT PRIMARY KEY,company_id TEXT NOT NULL,role TEXT NOT NULL,action TEXT NOT NULL,reference TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
-- next
CREATE INDEX records_scope ON records(company_id,unit_id,kind,created_at);
-- next
CREATE INDEX stock_scope ON stock(company_id,unit_id);
-- next
CREATE INDEX sales_scope ON sales(company_id,unit_id,created_at);
-- next
CREATE INDEX sessions_expiry ON sessions(expires);
-- next
CREATE TABLE operation_checks(value INTEGER NOT NULL CHECK(value=1));
-- next
CREATE TABLE operation_requests(company_id TEXT NOT NULL,request_key TEXT NOT NULL,reference TEXT NOT NULL,PRIMARY KEY(company_id,request_key));
-- next
CREATE TRIGGER return_limit BEFORE INSERT ON records WHEN NEW.kind='returns' BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM sale_items WHERE id=json_extract(NEW.data,'$.item_id') AND company_id=NEW.company_id) THEN RAISE(ABORT,'Item inválido') END;
 SELECT CASE WHEN COALESCE((SELECT SUM(CAST(json_extract(data,'$.quantity') AS INTEGER)) FROM records WHERE company_id=NEW.company_id AND kind='returns' AND json_extract(data,'$.item_id')=json_extract(NEW.data,'$.item_id')),0)+CAST(json_extract(NEW.data,'$.quantity') AS INTEGER)>(SELECT quantity FROM sale_items WHERE id=json_extract(NEW.data,'$.item_id') AND company_id=NEW.company_id) THEN RAISE(ABORT,'Quantidade devolvida excedida') END;
END;
-- next
CREATE TRIGGER credit_limit BEFORE INSERT ON records WHEN NEW.kind='receivables' AND json_extract(NEW.data,'$.client_id') IS NOT NULL BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM records WHERE id=json_extract(NEW.data,'$.client_id') AND company_id=NEW.company_id AND kind='clients') THEN RAISE(ABORT,'Cliente inválido') END;
 SELECT CASE WHEN COALESCE((SELECT SUM(CAST(json_extract(data,'$.amount') AS INTEGER)-COALESCE(CAST(json_extract(data,'$.paid') AS INTEGER),0)) FROM records WHERE company_id=NEW.company_id AND kind='receivables' AND status='aberto' AND json_extract(data,'$.client_id')=json_extract(NEW.data,'$.client_id')),0)+CAST(json_extract(NEW.data,'$.amount') AS INTEGER)>(SELECT CAST(json_extract(data,'$.limit') AS INTEGER) FROM records WHERE id=json_extract(NEW.data,'$.client_id') AND company_id=NEW.company_id) THEN RAISE(ABORT,'Limite de crédito excedido') END;
END;
-- next
CREATE TABLE users(id TEXT PRIMARY KEY,company_id TEXT NOT NULL,email TEXT NOT NULL,name TEXT NOT NULL,role TEXT NOT NULL,unit_ids TEXT NOT NULL,salt TEXT NOT NULL,password_hash TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1,UNIQUE(company_id,email));
-- next
ALTER TABLE sessions ADD COLUMN user_id TEXT;
-- next
CREATE TABLE login_attempts(key TEXT PRIMARY KEY,attempts INTEGER NOT NULL,expires INTEGER NOT NULL);
-- next
ALTER TABLE sales ADD COLUMN cash_id TEXT;
-- next
CREATE UNIQUE INDEX one_open_cash ON records(company_id,unit_id) WHERE kind='cash' AND status='aberto';
-- next
ALTER TABLE products ADD COLUMN details TEXT NOT NULL DEFAULT '{}';
-- next
ALTER TABLE workspaces ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0 CHECK(is_demo IN (0,1));
