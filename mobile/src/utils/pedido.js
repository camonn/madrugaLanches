import { FLUXO_PEDIDO } from '../constants/pedido';
import { dinheiro } from './formatters';

export function etapasDoPedido(tipo) {
  return FLUXO_PEDIDO[tipo] || FLUXO_PEDIDO.entrega;
}

/** Próximo status do pedido ou null se já terminou */
export function proximoStatus(pedido) {
  const fluxo = etapasDoPedido(pedido.tipo);
  const i = fluxo.indexOf(pedido.status);
  return i >= 0 && i < fluxo.length - 1 ? fluxo[i + 1] : null;
}

export function pedidoEmAberto(pedido) {
  return !['entregue', 'cancelado'].includes(pedido.status);
}

/** Texto amigável da forma de pagamento */
export function descreverPagamento(p) {
  if (!p) return '';
  if (p.forma === 'cartao') return `Cartão de ${p.tipoCartao === 'debito' ? 'débito' : 'crédito'} (${p.bandeira}) na maquininha`;
  if (p.forma === 'dinheiro') {
    return p.precisaTroco ? `Dinheiro — troco para ${dinheiro(p.trocoPara)} (troco: ${dinheiro(p.troco)})` : 'Dinheiro — sem troco';
  }
  return 'Pix';
}
