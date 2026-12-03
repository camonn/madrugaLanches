const { validarPedido } = require('../../src/validators/pedido.validator');
const { validarProduto } = require('../../src/validators/produto.validator');
const { validarLoginCliente } = require('../../src/validators/auth.validator');

describe('validarPedido', () => {
  const base = { itens: [{ produtoId: 1, quantidade: 1 }], tipo: 'retirada', pagamento: { forma: 'pix' } };

  it('aceita um pedido válido de retirada sem endereço', () => {
    expect(validarPedido(base).endereco).toBeNull();
  });

  it.each([0, 100, 1.5])('recusa quantidade %p', (quantidade) => {
    expect(() => validarPedido({ ...base, itens: [{ produtoId: 1, quantidade }] })).toThrow('de 1 a 99');
  });

  it('recusa carrinho vazio', () => {
    expect(() => validarPedido({ ...base, itens: [] })).toThrow('Carrinho vazio.');
  });

  it('exige rua, número e bairro no delivery', () => {
    expect(() => validarPedido({ ...base, tipo: 'entrega', endereco: { rua: 'A' } })).toThrow('Endereço incompleto');
  });

  it('exige bandeira no cartão', () => {
    expect(() => validarPedido({ ...base, pagamento: { forma: 'cartao' } })).toThrow('bandeira');
  });

  it('recusa forma de pagamento desconhecida', () => {
    expect(() => validarPedido({ ...base, pagamento: { forma: 'cheque' } })).toThrow('forma de pagamento');
  });

  it('converte troco em texto com vírgula', () => {
    const r = validarPedido({ ...base, pagamento: { forma: 'dinheiro', precisaTroco: true, trocoPara: '50,5' } });
    expect(r.pagamento.trocoPara).toBe(50.5);
  });
});

describe('validarProduto', () => {
  it('normaliza preço com vírgula', () => {
    expect(validarProduto({ nome: ' X-Salada ', preco: '19,90', categoria_id: 1 })).toMatchObject({
      nome: 'X-Salada',
      preco: 19.9,
      categoriaId: 1,
    });
  });

  it.each([
    [{ preco: 10, categoria_id: 1 }, 'nome'],
    [{ nome: 'A', preco: 0, categoria_id: 1 }, 'preço'],
    [{ nome: 'A', preco: 'abc', categoria_id: 1 }, 'preço'],
    [{ nome: 'A', preco: 10 }, 'Categoria'],
  ])('recusa dados inválidos %p', (dados, mensagem) => {
    expect(() => validarProduto(dados)).toThrow(mensagem);
  });
});

describe('validarLoginCliente', () => {
  it('remove a máscara do telefone', () => {
    expect(validarLoginCliente({ nome: 'Ana', telefone: '(83) 99999-9999' }).telefone).toBe('83999999999');
  });

  it('recusa telefone curto e nome vazio', () => {
    expect(() => validarLoginCliente({ nome: 'Ana', telefone: '1234' })).toThrow('Telefone');
    expect(() => validarLoginCliente({ nome: ' ', telefone: '83999999999' })).toThrow('nome');
  });
});
