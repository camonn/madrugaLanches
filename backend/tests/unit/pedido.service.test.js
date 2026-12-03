const loja = require('../../src/config/loja');
const { calcularValores, calcularTroco, validarTransicao } = require('../../src/services/pedido.service');

const PRODUTOS = {
  1: { id: 1, nome: 'X-Burguer', preco: 18.9, disponivel: true },
  2: { id: 2, nome: 'Coca', preco: 6, disponivel: true },
  3: { id: 3, nome: 'Esgotado', preco: 10, disponivel: false },
};
const buscar = (id) => PRODUTOS[id] || null;

describe('calcularValores', () => {
  it('soma os itens com os preços do banco', () => {
    const r = calcularValores([{ produtoId: 1, quantidade: 2 }, { produtoId: 2, quantidade: 1 }], 'retirada', buscar);
    expect(r.subtotal).toBe(43.8);
    expect(r.taxaEntrega).toBe(0);
    expect(r.total).toBe(43.8);
    expect(r.itens[0]).toEqual({ produtoId: 1, nome: 'X-Burguer', precoUnitario: 18.9, quantidade: 2 });
  });

  it('adiciona a taxa de entrega no delivery', () => {
    const r = calcularValores([{ produtoId: 2, quantidade: 3 }], 'entrega', buscar);
    expect(r.total).toBe(18 + loja.taxaEntrega);
  });

  it('evita erro de arredondamento com centavos', () => {
    const r = calcularValores([{ produtoId: 1, quantidade: 3 }], 'retirada', buscar);
    expect(r.subtotal).toBe(56.7);
  });

  it('recusa produto esgotado com status 409', () => {
    expect(() => calcularValores([{ produtoId: 3, quantidade: 1 }], 'retirada', buscar)).toThrow(
      expect.objectContaining({ status: 409 })
    );
  });

  it('recusa produto inexistente', () => {
    expect(() => calcularValores([{ produtoId: 99, quantidade: 1 }], 'retirada', buscar)).toThrow('Produto não encontrado.');
  });
});

describe('calcularTroco', () => {
  it('calcula o troco no pagamento em dinheiro', () => {
    expect(calcularTroco({ forma: 'dinheiro', precisaTroco: true, trocoPara: 50 }, 43.8).troco).toBe(6.2);
  });

  it('recusa valor para troco menor ou igual ao total', () => {
    expect(() => calcularTroco({ forma: 'dinheiro', precisaTroco: true, trocoPara: 40 }, 43.8)).toThrow();
  });

  it('não altera pagamento sem troco', () => {
    const pix = { forma: 'pix' };
    expect(calcularTroco(pix, 10)).toBe(pix);
  });
});

describe('validarTransicao', () => {
  const pedido = (tipo, status) => ({ tipo, status });

  it('permite avançar para a próxima etapa', () => {
    expect(() => validarTransicao(pedido('retirada', 'recebido'), 'em_preparo')).not.toThrow();
    expect(() => validarTransicao(pedido('retirada', 'em_preparo'), 'pronto')).not.toThrow();
    expect(() => validarTransicao(pedido('entrega', 'em_preparo'), 'saiu_entrega')).not.toThrow();
  });

  it('não permite pular ou voltar etapas', () => {
    expect(() => validarTransicao(pedido('retirada', 'recebido'), 'entregue')).toThrow();
    expect(() => validarTransicao(pedido('retirada', 'pronto'), 'em_preparo')).toThrow();
  });

  it('não permite status de outro tipo de pedido', () => {
    expect(() => validarTransicao(pedido('retirada', 'em_preparo'), 'saiu_entrega')).toThrow();
  });

  it('permite cancelar pedido em aberto, mas não pedido finalizado', () => {
    expect(() => validarTransicao(pedido('entrega', 'em_preparo'), 'cancelado')).not.toThrow();
    expect(() => validarTransicao(pedido('entrega', 'entregue'), 'cancelado')).toThrow('já foi finalizado');
  });

  it('recusa status desconhecido', () => {
    expect(() => validarTransicao(pedido('entrega', 'recebido'), 'voando')).toThrow('Status inválido.');
  });
});
