export const moduleGroups = [
 ['vendas','Vendas e atendimento',[
  ['Frente de caixa','Venda presencial com busca por nome, SKU ou código de barras.','Monte o carrinho com a variação e a quantidade.','Finalize com a forma de pagamento e consulte o comprovante.','Suspenda uma venda para retomá-la depois.'],
  ['Pré-vendas','Prepare itens para finalizar no caixa.','Registre mercadorias e quantidades antes do pagamento.','Consulte a pré-venda e recupere seus itens no atendimento.'],
  ['Orçamentos','Organize propostas comerciais para o cliente.','Registre itens e consulte o orçamento salvo.','Acompanhe a situação do registro na unidade.'],
  ['Reservas','Acompanhe pedidos de retirada de mercadorias.','Consulte as reservas e a variação solicitada.','Cancele ou converta uma reserva ativa em venda conforme a permissão.'],
  ['Trocas e devoluções','Registre ocorrências após a venda.','Localize a venda e informe a mercadoria envolvida.','Acompanhe o registro da devolução ou da troca autorizada.'],
  ['Campanhas','Organize descontos comerciais da loja.','Cadastre a campanha com percentual de desconto.','Ative ou pause campanhas conforme a operação.']
 ]],
 ['mercadorias','Mercadorias e estoque',[
  ['Catálogo','Consulte a vitrine integrada às mercadorias.','Filtre por categoria e busque por nome ou SKU.','Abra a mercadoria para consultar variações, preço e disponibilidade.'],
  ['Produtos e variações','Mantenha o cadastro das mercadorias.','Organize nome, categoria, descrição e situação no catálogo.','Cadastre variações com SKU, preço e código de barras.','Atualize preços em lote por categoria.'],
  ['Estoque','Consulte os saldos da unidade selecionada.','Veja quantidades disponíveis e itens abaixo do mínimo.','Consulte a variação e registre movimentações quando autorizado.'],
  ['Inventário','Confira o saldo físico das mercadorias.','Leia o código ou selecione uma variação para contar.','Registre divergências e acompanhe a aprovação do ajuste.'],
  ['Transferências','Controle a movimentação entre unidades.','Abra uma transferência com a unidade de destino.','Acompanhe envio e recebimento para atualizar os saldos.'],
  ['Etiquetas','Prepare etiquetas para identificação de mercadorias.','Selecione a variação, o formato e a quantidade.','Confira o código de barras na prévia antes de imprimir.']
 ]],
 ['compras','Compras e abastecimento',[
  ['Fornecedores','Mantenha os contatos de fornecimento organizados.','Cadastre os dados de contato do fornecedor.','Consulte os registros disponíveis na unidade.'],
  ['Compras','Acompanhe pedidos de reposição.','Registre o pedido com fornecedor e mercadoria.','Confirme o recebimento para atualizar o estoque.'],
  ['Reposição','Identifique mercadorias que exigem atenção.','Consulte os itens abaixo do estoque mínimo na visão geral.','Abra a variação para conferir a disponibilidade da unidade.']
 ]],
 ['financeiro','Financeiro e desempenho',[
  ['Caixa','Acompanhe a abertura e o fechamento do caixa.','Registre o valor inicial e as movimentações.','Informe a conferência no fechamento autorizado.'],
  ['Contas a receber','Controle os valores previstos para entrada.','Consulte vencimentos e saldos dos registros.','Liquide recebimentos conforme a permissão.'],
  ['Contas a pagar','Organize as despesas da operação.','Registre valores e datas de vencimento.','Acompanhe a situação e a liquidação das contas.'],
  ['Créditos da loja','Consulte créditos registrados para clientes.','Acompanhe valores e situação de cada crédito.','Registre créditos quando o perfil tiver autorização.'],
  ['Metas','Acompanhe os objetivos comerciais cadastrados.','Consulte os valores e o período informado.','Abra os registros para acompanhar as metas da equipe.'],
  ['Comissões','Consulte os registros de comissão disponíveis.','Veja os valores associados à equipe de vendas.','Acompanhe a situação dos lançamentos.'],
  ['Relatórios','Consulte dados da operação por período e unidade.','Escolha vendas, estoque, compras, financeiro ou equipe.','Exporte os resultados em CSV ou imprima a consulta.']
 ]],
 ['relacionamento','Clientes e relacionamento',[
  ['Clientes','Mantenha os cadastros de atendimento.','Registre identificação e dados de contato.','Consulte os registros associados à loja.'],
  ['Vitrine da loja','Compartilhe o catálogo público da empresa.','Exiba as mercadorias disponíveis para consulta.','Receba solicitações de reserva para retirada.'],
  ['Minha conta','Consulte a área do cliente autenticado.','Veja compras vinculadas ao perfil.','Consulte parcelas e seus estados de pagamento.'],
  ['Notificações','Acompanhe avisos disponíveis para o perfil.','Consulte o conteúdo e a situação dos avisos.','Marque notificações como lidas.'],
  ['Assistente','Consulte informações registradas na operação.','Pergunte sobre vendas, produtos ou reposição.','Receba respostas baseadas nos dados disponíveis ao perfil.']
 ]],
 ['administracao','Administração e acesso',[
  ['Visão geral','Acompanhe os indicadores da unidade.','Consulte vendas, atendimentos e ticket médio quando autorizados.','Abra os atalhos de estoque e catálogo.'],
  ['Configurações','Personalize os dados da empresa.','Atualize nome, descrição, contato, endereço e horários.','Cadastre unidades e funcionários conforme a permissão.'],
  ['Administração SaaS','Gerencie empresas e limites de assinatura.','Cadastre empresas com acesso do administrador da plataforma.','Configure o plano e os limites de unidades e funcionários.'],
  ['Acesso por perfil','Entre na área adequada à sua função.','Escolha um perfil para explorar um espaço de teste.','Use as credenciais da empresa para acessar uma conta real.'],
  ['Aplicativo instalável','Instale o Ruma em dispositivos compatíveis.','Use os atalhos de vendedor e estoque conforme o perfil.','Rascunhos de inventário podem ser sincronizados após a conexão.']
 ]]
];
export function renderModuleCatalog(){
 const nav=moduleGroups.map(([id,title])=>'<a href="#grupo-'+id+'">'+title+'</a>').join('');
 return '<section class="landing-section module-section" id="modulos"><div class="section-intro"><div class="eyebrow">Funcionalidades</div><h2>Explore os módulos.</h2><p>Encontre as ferramentas de cada etapa da operação. Abra um módulo para consultar seus recursos.</p></div><nav class="module-nav" aria-label="Categorias de módulos">'+nav+'</nav>'+
 moduleGroups.map(([id,title,items],index)=>'<section class="module-group" id="grupo-'+id+'"><div class="module-heading"><span class="module-number">0'+(index+1)+'</span><h3>'+title+'</h3><span class="module-count">'+items.length+' módulos</span></div><div class="module-grid">'+items.map(([name,desc,...features])=>'<details class="module-card"><summary><span class="module-title">'+name+'</span><span class="module-desc">'+desc+'</span><span class="module-more">Ver recursos</span></summary><ul>'+features.map(f=>'<li>'+f+'</li>').join('')+'</ul></details>').join('')+'</div></section>').join('')+'</section>';
}
