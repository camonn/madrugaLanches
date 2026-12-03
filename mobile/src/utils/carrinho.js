// Regras do carrinho como funções puras (fáceis de testar).
// Formato: { [produtoId]: { produto, quantidade } }

export const QTD_MAXIMA = 99;

export function definirQuantidade(carrinho, produto, quantidade) {
  const novo = { ...carrinho };
  const q = Math.max(0, Math.min(QTD_MAXIMA, Math.trunc(quantidade) || 0));
  if (q === 0) delete novo[produto.id];
  else novo[produto.id] = { produto, quantidade: q };
  return novo;
}

export function listarItens(carrinho) {
  return Object.values(carrinho);
}

export function contarItens(carrinho) {
  return listarItens(carrinho).reduce((soma, i) => soma + i.quantidade, 0);
}

export function calcularSubtotal(carrinho) {
  const total = listarItens(carrinho).reduce((soma, i) => soma + i.quantidade * i.produto.preco, 0);
  return Math.round(total * 100) / 100;
}

/** Remove do carrinho os produtos que não estão mais disponíveis */
export function removerIndisponiveis(carrinho, produtosDisponiveis) {
  const ids = new Set(produtosDisponiveis.map((p) => p.id));
  return Object.fromEntries(Object.entries(carrinho).filter(([id]) => ids.has(Number(id))));
}

/** Converte o carrinho no formato que a API espera */
export function paraPedido(carrinho) {
  return listarItens(carrinho).map((i) => ({ produtoId: i.produto.id, quantidade: i.quantidade }));
}
