const loja = require('../config/loja');
const AppError = require('../utils/AppError');
const { arredondar } = require('../utils/formatadores');
const pedidos = require('../repositories/pedido.repository');
const produtos = require('../repositories/produto.repository');

// Ordem dos status de acordo com o tipo do pedido
const FLUXO = {
  retirada: ['recebido', 'em_preparo', 'pronto', 'entregue'],
  entrega: ['recebido', 'em_preparo', 'saiu_entrega', 'entregue'],
};
const STATUS_VALIDOS = ['recebido', 'em_preparo', 'pronto', 'saiu_entrega', 'entregue', 'cancelado'];

/**
 * Calcula os valores do pedido usando os preços do BANCO (nunca os enviados pelo app).
 * Retorna os itens com nome/preço e os totais.
 */
function calcularValores(itensSolicitados, tipo, buscarProduto = produtos.buscarPorId) {
  let subtotal = 0;
  const itens = itensSolicitados.map(({ produtoId, quantidade }) => {
    const produto = buscarProduto(produtoId);
    if (!produto) throw new AppError('Produto não encontrado.');
    if (!produto.disponivel) throw new AppError(`"${produto.nome}" acabou de esgotar. Remova do carrinho.`, 409);
    subtotal += produto.preco * quantidade;
    return { produtoId: produto.id, nome: produto.nome, precoUnitario: produto.preco, quantidade };
  });
  subtotal = arredondar(subtotal);
  const taxaEntrega = tipo === 'entrega' ? loja.taxaEntrega : 0;
  return { itens, subtotal, taxaEntrega, total: arredondar(subtotal + taxaEntrega) };
}

/** No pagamento em dinheiro com troco, calcula quanto devolver */
function calcularTroco(pagamento, total) {
  if (pagamento.forma !== 'dinheiro' || !pagamento.precisaTroco) return pagamento;
  if (!Number.isFinite(pagamento.trocoPara) || pagamento.trocoPara <= total) {
    throw new AppError('O valor para troco deve ser maior que o total.');
  }
  return { ...pagamento, troco: arredondar(pagamento.trocoPara - total) };
}

/** Verifica se a mudança de status respeita o fluxo do pedido */
function validarTransicao(pedido, novoStatus) {
  if (!STATUS_VALIDOS.includes(novoStatus)) throw new AppError('Status inválido.');
  if (['entregue', 'cancelado'].includes(pedido.status)) {
    throw new AppError('Este pedido já foi finalizado.', 409);
  }
  if (novoStatus === 'cancelado') return;
  const fluxo = FLUXO[pedido.tipo];
  // Só é permitido avançar para a PRÓXIMA etapa do fluxo
  if (fluxo.indexOf(novoStatus) !== fluxo.indexOf(pedido.status) + 1) {
    throw new AppError('Mudança de status inválida para este pedido.', 409);
  }
}

function criar(usuarioId, dados) {
  const valores = calcularValores(dados.itens, dados.tipo);
  const pagamento = calcularTroco(dados.pagamento, valores.total);
  const id = pedidos.criar(
    {
      usuarioId,
      tipo: dados.tipo,
      guardanapo: dados.guardanapo,
      endereco: dados.endereco,
      pagamento,
      observacao: dados.observacao,
      subtotal: valores.subtotal,
      taxaEntrega: valores.taxaEntrega,
      total: valores.total,
    },
    valores.itens
  );
  return pedidos.buscarPorId(id);
}

/** Cliente só vê os próprios pedidos; admin vê todos */
function buscar(id, sessao) {
  const pedido = pedidos.buscarPorId(id);
  if (!pedido || (sessao.papel !== 'admin' && pedido.usuario_id !== sessao.usuario_id)) {
    throw new AppError('Pedido não encontrado.', 404);
  }
  return pedido;
}

function atualizarStatus(id, novoStatus) {
  const pedido = pedidos.buscarPorId(id);
  if (!pedido) throw new AppError('Pedido não encontrado.', 404);
  validarTransicao(pedido, novoStatus);
  pedidos.atualizarStatus(id, novoStatus);
  return pedidos.buscarPorId(id);
}

module.exports = {
  FLUXO,
  calcularValores,
  calcularTroco,
  validarTransicao,
  criar,
  buscar,
  atualizarStatus,
  listarDoUsuario: (usuarioId) => pedidos.listarDoUsuario(usuarioId),
  listarTodos: () => pedidos.listarTodos(),
  resumo: () => ({ ...pedidos.resumoDoDia(), produtosEsgotados: produtos.contarEsgotados() }),
};
