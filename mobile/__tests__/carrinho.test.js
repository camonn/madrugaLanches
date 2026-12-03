import {
  calcularSubtotal,
  contarItens,
  definirQuantidade,
  paraPedido,
  removerIndisponiveis,
} from '../src/utils/carrinho';

const burguer = { id: 1, nome: 'X-Burguer', preco: 18.9 };
const coca = { id: 14, nome: 'Coca', preco: 6 };

describe('carrinho', () => {
  it('adiciona itens e calcula quantidade e subtotal', () => {
    let c = definirQuantidade({}, burguer, 2);
    c = definirQuantidade(c, coca, 1);
    expect(contarItens(c)).toBe(3);
    expect(calcularSubtotal(c)).toBe(43.8);
  });

  it('limita a quantidade entre 1 e 99', () => {
    expect(definirQuantidade({}, burguer, 150)[1].quantidade).toBe(99);
  });

  it('remove o item quando a quantidade chega a zero', () => {
    const c = definirQuantidade(definirQuantidade({}, burguer, 1), burguer, 0);
    expect(c).toEqual({});
  });

  it('não altera o carrinho original (imutável)', () => {
    const original = {};
    definirQuantidade(original, burguer, 1);
    expect(original).toEqual({});
  });

  it('remove produtos que esgotaram', () => {
    let c = definirQuantidade({}, burguer, 1);
    c = definirQuantidade(c, coca, 1);
    expect(Object.keys(removerIndisponiveis(c, [coca]))).toEqual(['14']);
  });

  it('converte para o formato da API', () => {
    expect(paraPedido(definirQuantidade({}, coca, 2))).toEqual([{ produtoId: 14, quantidade: 2 }]);
  });
});
