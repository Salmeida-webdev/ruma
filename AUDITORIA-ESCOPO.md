# Revisão funcional do Ruma

Esta revisão compara a implementação disponível com os critérios do escopo. A aprovação integral depende dos cenários de ponta a ponta e das verificações em dispositivos reais. O ambiente contém dados fictícios.

## Cobertura observada

- **White label e unidades** — API com separação por empresa e validação de unidade. Testes automatizados cobrem acesso entre empresas e restrição de funcionário por unidade.
- **Produtos e variações** — cadastro, identificação e saldo por variação existem. A geração completa de grades combinatórias e o suporte a todos os tipos de medida exigem validação adicional.
- **Etiquetas e impressão** — há geração interna de códigos e impressão pelo navegador. Câmera, impressoras físicas e formatos devem ser homologados em dispositivos reais.
- **Estoque e inventário** — movimentações, reservas e aprovação possuem validação. A aprovação bloqueia contagens desatualizadas quando o saldo mudou. Sincronização offline em dispositivo real ainda precisa ser homologada.
- **Compras e transferências** — pedido, recebimento, envio e aceite movimentam saldos. A homologação deve conferir os efeitos financeiros e os casos de cancelamento em cada etapa.
- **PDV e caixa** — testes cobrem venda, pagamentos combinados, crediário, prevenção de duplicidade e troca. Abertura e fechamento, limites de crédito e reconciliação de parcelas exigem validação operacional completa.
- **Pré-vendas, orçamentos e reservas** — há registros e recuperação no caixa. Verificar vencimento e liberação de reservas em todas as telas.
- **Clientes e fidelidade** — cadastro e registros de crédito existem. A área privada do cliente permanece demonstrativa. A fidelidade completa com pontos, cashback e resgates precisa de comprovação e complementação.
- **Promoções, metas e comissões** — existem registros e aplicação de campanhas em vendas. A cobertura integral das regras, metas individuais e estornos de comissões precisa ser validada.
- **Catálogo** — vitrine pública consulta produtos publicados e permite solicitar reserva. A privacidade de informações internas é preservada nas consultas do assistente público.
- **Financeiro e relatórios** — lançamentos e consultas existem. A conciliação completa entre todos os relatórios e movimentações, incluindo documentos e exportações, ainda requer homologação.
- **PWA** — manifestos por perfil e armazenamento da interface estão disponíveis. Instalação, uso offline e sincronização precisam de testes em aparelhos reais.

## Assistente

O assistente utiliza consultas estruturadas e regras locais. Consulta catálogo, variações, preços, disponibilidade, campanhas, vendas, estoque e registros financeiros conforme as permissões. As consultas autenticadas são registradas por sessão ou usuário e empresa.

Sugestões de reposição consideram saldo disponível, reservas e vendas do período. Quando há pedido pendente com fornecedor e prazo cadastrado, a estimativa considera esses dados e um horizonte adicional de sete dias. Sem dados suficientes, a resposta informa a limitação.

Reservas exigem confirmação. O assistente não executa compras, alterações de preços ou movimentações financeiras autonomamente. O contato humano utiliza o telefone cadastrado pela loja.

A entrada por voz e a leitura de respostas usam português no navegador. A disponibilidade depende do dispositivo, das vozes instaladas e da permissão de microfone. O navegador pode utilizar um serviço do fabricante para reconhecimento. O campo de texto continua disponível.

Há consultas de curva ABC, margem bruta por coleção, comparação entre unidades, receita por identificação do vendedor, capital e divergências. O assistente pode preparar um orçamento para confirmação e consultar preferências registradas com autorização. A análise de tendência apresenta os dias disponíveis e informa a falta de períodos comparáveis. Ainda precisam de complementação ou verificação específica as metas individuais vinculadas aos vendedores e as sugestões de liquidação com regras comerciais completas. A integração com modelos externos de IA está prevista como evolução futura no escopo.

## Verificação

A suíte automatizada local verifica isolamento, permissões, vendas, estoque, operações, consulta do assistente, histórico separado e bloqueio de aprovação de inventário desatualizado. Os testes usam SQLite em memória com adaptador D1. A publicação da API utiliza Cloudflare Workers e D1.

## Pendências de aceite

Os seis cenários do escopo devem ser executados integralmente em homologação. Também devem ser verificados acesso de clientes reais, fidelidade, reconciliação financeira, impressão física, voz com microfone real e instalação dos PWAs em aparelhos compatíveis. Integrações externas listadas no escopo exigem configuração própria.
