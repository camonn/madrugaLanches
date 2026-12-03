export const STATUS_PEDIDO = {
  recebido: { rotulo: 'Pedido recebido', icone: '📥', cor: '#1971C2' },
  em_preparo: { rotulo: 'Em preparo', icone: '👨‍🍳', cor: '#F59F00' },
  pronto: { rotulo: 'Pronto para retirada', icone: '✅', cor: '#2F9E44' },
  saiu_entrega: { rotulo: 'Saiu para entrega', icone: '🛵', cor: '#7048E8' },
  entregue: { rotulo: 'Entregue', icone: '🎉', cor: '#2F9E44' },
  cancelado: { rotulo: 'Cancelado', icone: '❌', cor: '#E03131' },
};

/** Etapas do pedido de acordo com o tipo (mesma regra do back-end) */
export const FLUXO_PEDIDO = {
  retirada: ['recebido', 'em_preparo', 'pronto', 'entregue'],
  entrega: ['recebido', 'em_preparo', 'saiu_entrega', 'entregue'],
};

export const NOMES_PAGAMENTO = { pix: 'Pix', cartao: 'Cartão', dinheiro: 'Dinheiro' };

export const BANDEIRAS_CARTAO = ['Visa', 'Mastercard', 'Elo', 'Hipercard', 'American Express'];

/** Intervalos de atualização automática (ms) */
export const INTERVALOS = { cardapio: 15000, pedido: 4000, admin: 5000 };
