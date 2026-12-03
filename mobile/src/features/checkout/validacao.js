// Validações do checkout (funções puras, testadas em __tests__)

export const ENDERECO_VAZIO = { rua: '', numero: '', bairro: '', complemento: '', referencia: '', cep: '' };

export function validarEndereco(e) {
  const erros = {};
  if (!e.rua?.trim()) erros.rua = 'Informe a rua';
  if (!e.numero?.trim()) erros.numero = 'Informe o número';
  if (!e.bairro?.trim()) erros.bairro = 'Informe o bairro';
  return erros;
}

/** Devolve a mensagem de erro do pagamento ou null se estiver tudo certo */
export function validarPagamento({ forma, bandeira, precisaTroco, valorTroco, total }) {
  if (!forma) return 'Escolha a forma de pagamento.';
  if (forma === 'cartao' && !bandeira) return 'Escolha a bandeira do cartão.';
  if (forma === 'dinheiro') {
    if (precisaTroco === null || precisaTroco === undefined) return 'Informe se precisa de troco.';
    if (precisaTroco && valorTroco <= total) return 'O valor para troco deve ser maior que o total.';
  }
  return null;
}

/** Monta o objeto "pagamento" no formato da API */
export function montarPagamento({ forma, tipoCartao, bandeira, precisaTroco, valorTroco }) {
  if (forma === 'cartao') return { forma, tipoCartao, bandeira };
  if (forma === 'dinheiro') return { forma, precisaTroco, trocoPara: precisaTroco ? valorTroco : null };
  return { forma };
}

/** Sugestões de notas para troco maiores que o total */
export function sugestoesDeTroco(total) {
  return [20, 50, 100, 200].filter((v) => v > total);
}
