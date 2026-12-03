const AppError = require('../utils/AppError');
const { paraNumero } = require('../utils/formatadores');

const TIPOS = ['entrega', 'retirada'];
const FORMAS_PAGAMENTO = ['pix', 'cartao', 'dinheiro'];

function validarItens(itens) {
  if (!Array.isArray(itens) || itens.length === 0) throw new AppError('Carrinho vazio.');
  return itens.map((item) => {
    const quantidade = Number(item.quantidade);
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 99) {
      throw new AppError('Quantidade deve ser de 1 a 99.');
    }
    return { produtoId: Number(item.produtoId), quantidade };
  });
}

function validarEndereco(endereco) {
  const e = endereco || {};
  const campo = (c) => String(e[c] ?? '').trim();
  if (!campo('rua') || !campo('numero') || !campo('bairro')) {
    throw new AppError('Endereço incompleto (rua, número e bairro são obrigatórios).');
  }
  return {
    rua: campo('rua'),
    numero: campo('numero'),
    bairro: campo('bairro'),
    complemento: campo('complemento'),
    referencia: campo('referencia'),
    cep: campo('cep'),
  };
}

function validarPagamento(pagamento) {
  const p = pagamento || {};
  if (!FORMAS_PAGAMENTO.includes(p.forma)) throw new AppError('Escolha a forma de pagamento.');
  if (p.forma === 'cartao') {
    if (!p.bandeira) throw new AppError('Escolha a bandeira do cartão.');
    return { forma: 'cartao', tipoCartao: p.tipoCartao === 'debito' ? 'debito' : 'credito', bandeira: String(p.bandeira) };
  }
  if (p.forma === 'dinheiro') {
    return { forma: 'dinheiro', precisaTroco: !!p.precisaTroco, trocoPara: p.precisaTroco ? paraNumero(p.trocoPara) : null };
  }
  return { forma: 'pix' };
}

/** Valida o corpo do POST /pedidos e devolve os dados normalizados */
function validarPedido(body = {}) {
  if (!TIPOS.includes(body.tipo)) throw new AppError('Escolha entrega ou retirada.');
  return {
    tipo: body.tipo,
    itens: validarItens(body.itens),
    endereco: body.tipo === 'entrega' ? validarEndereco(body.endereco) : null,
    pagamento: validarPagamento(body.pagamento),
    guardanapo: !!body.guardanapo,
    observacao: String(body.observacao ?? '').trim().slice(0, 200),
  };
}

module.exports = { validarPedido };
