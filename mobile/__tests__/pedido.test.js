import { descreverPagamento, etapasDoPedido, pedidoEmAberto, proximoStatus } from '../src/utils/pedido';
import { montarPagamento, sugestoesDeTroco, validarEndereco, validarPagamento } from '../src/features/checkout/validacao';

describe('fluxo do pedido', () => {
  it('retirada passa por "pronto"; entrega passa por "saiu_entrega"', () => {
    expect(etapasDoPedido('retirada')).toContain('pronto');
    expect(etapasDoPedido('entrega')).toContain('saiu_entrega');
  });

  it('calcula o próximo status', () => {
    expect(proximoStatus({ tipo: 'retirada', status: 'em_preparo' })).toBe('pronto');
    expect(proximoStatus({ tipo: 'entrega', status: 'em_preparo' })).toBe('saiu_entrega');
    expect(proximoStatus({ tipo: 'entrega', status: 'entregue' })).toBeNull();
    expect(proximoStatus({ tipo: 'entrega', status: 'cancelado' })).toBeNull();
  });

  it('identifica pedidos em aberto', () => {
    expect(pedidoEmAberto({ status: 'recebido' })).toBe(true);
    expect(pedidoEmAberto({ status: 'cancelado' })).toBe(false);
  });

  it('descreve a forma de pagamento', () => {
    expect(descreverPagamento({ forma: 'pix' })).toBe('Pix');
    expect(descreverPagamento({ forma: 'cartao', tipoCartao: 'debito', bandeira: 'Elo' })).toContain('débito (Elo)');
    expect(descreverPagamento({ forma: 'dinheiro', precisaTroco: true, trocoPara: 50, troco: 6.2 })).toContain('R$ 6,20');
  });
});

describe('validações do checkout', () => {
  it('exige rua, número e bairro', () => {
    expect(Object.keys(validarEndereco({ rua: '', numero: '1', bairro: '' }))).toEqual(['rua', 'bairro']);
    expect(validarEndereco({ rua: 'A', numero: '1', bairro: 'B' })).toEqual({});
  });

  it('valida o pagamento', () => {
    expect(validarPagamento({})).toMatch('forma de pagamento');
    expect(validarPagamento({ forma: 'cartao' })).toMatch('bandeira');
    expect(validarPagamento({ forma: 'dinheiro', precisaTroco: null })).toMatch('troco');
    expect(validarPagamento({ forma: 'dinheiro', precisaTroco: true, valorTroco: 40, total: 43.8 })).toMatch('maior');
    expect(validarPagamento({ forma: 'dinheiro', precisaTroco: true, valorTroco: 50, total: 43.8 })).toBeNull();
    expect(validarPagamento({ forma: 'pix' })).toBeNull();
  });

  it('monta o pagamento no formato da API', () => {
    expect(montarPagamento({ forma: 'cartao', tipoCartao: 'credito', bandeira: 'Visa' })).toEqual({ forma: 'cartao', tipoCartao: 'credito', bandeira: 'Visa' });
    expect(montarPagamento({ forma: 'dinheiro', precisaTroco: false, valorTroco: 99 })).toEqual({ forma: 'dinheiro', precisaTroco: false, trocoPara: null });
  });

  it('sugere notas de troco maiores que o total', () => {
    expect(sugestoesDeTroco(43.8)).toEqual([50, 100, 200]);
  });
});
