# Ruma — Gestão de varejo

Interface responsiva e PWA hospedada na Netlify, API no Cloudflare Workers e dados no Cloudflare D1. A demonstração cria espaços de teste independentes. A operação de uma empresa real usa credenciais individuais e um código de empresa.

## Estrutura

- dist/ contém a interface, imagens, fontes e manifestos.
- backend/worker.js e backend/assistant.js implementam a API, permissões e consultas.
- backend/schema.sql inicializa um banco D1 vazio. Não reaplique em bancos existentes.
- backend/wrangler.toml identifica o ambiente Cloudflare.
- scripts/dev-server.mjs executa a interface com SQLite local.

## Desenvolvimento

Use Node.js 24. Execute npm test para a suíte automatizada e npm run dev para abrir http://127.0.0.1:4173. O servidor de desenvolvimento usa um banco em memória e perde os dados quando encerrado.

## Acesso

Em Entrar na loja, selecione um perfil. O formulário preenche o login e a senha públicos da demonstração. Esses dados nunca dão acesso a empresas reais. Para uma empresa real, use Entrar com credenciais, o código da empresa e a conta cadastrada pelo responsável.

## Inicialização de uma empresa real

O script scripts/bootstrap.mjs gera uma sequência SQL para provisionar uma empresa e seu proprietário em um banco já inicializado. Defina RUMA_OWNER_EMAIL, RUMA_OWNER_PASSWORD (mínimo de 16 caracteres) e, opcionalmente, RUMA_COMPANY_NAME no ambiente privado. Execute o script em ambiente seguro, aplique o array SQL retornado como lote D1 e guarde o código da empresa retornado. A saída contém um hash de senha e deve permanecer privada. Nunca versione senhas ou arquivos de credenciais.

## Operação

Os valores monetários são armazenados em centavos. A API valida empresa, unidade e permissões. As operações críticas usam lotes D1 e chaves de idempotência. As senhas de funcionários usam PBKDF2. A API pública expõe apenas mercadorias publicadas. A reserva pública exige saldo disponível.

O assistente utiliza consultas estruturadas e regras. Voz e leitura em português dependem das capacidades do navegador e das permissões do dispositivo. A impressão utiliza o navegador e os comprovantes são não fiscais.

## PWA

A instalação é iniciada pelo botão da landing ou pelo menu do navegador. Há manifestos por perfil. O service worker armazena a interface. Rascunhos de pré-venda e inventário podem ser sincronizados; vendas finais e reservas exigem conexão para validar o saldo. A instalação em dispositivos físicos e a impressão precisam de homologação no equipamento.

## Publicação

A Netlify publica dist/ e executa npm test na compilação. O Worker recebe o binding DB e as origens permitidas. Para novos ambientes, crie um D1 vazio, aplique o esquema e ajuste os bindings e a URL da API antes de publicar. Consulte AUDITORIA-ESCOPO.md para limites de homologação.

## Licenças

As fontes estão acompanhadas de suas licenças OFL em dist/fonts. O gerador de QR Code inclui a licença MIT em dist/qrcode-LICENSE.txt.
