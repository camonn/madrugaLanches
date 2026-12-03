const AppError = require('../utils/AppError');
const { paraNumero, arredondar } = require('../utils/formatadores');

/** Valida e normaliza os dados de um produto enviados pelo admin */
function validarProduto(body = {}) {
  const nome = String(body.nome ?? '').trim();
  const preco = paraNumero(body.preco);
  const categoriaId = Number.parseInt(body.categoria_id ?? body.categoriaId, 10);
  if (!nome) throw new AppError('Informe o nome do produto.');
  if (nome.length > 80) throw new AppError('Nome muito longo (máximo 80 caracteres).');
  if (!Number.isFinite(preco) || preco <= 0) throw new AppError('Informe um preço válido.');
  if (!Number.isInteger(categoriaId)) throw new AppError('Categoria inválida.');
  return {
    nome,
    preco: arredondar(preco),
    categoriaId,
    descricao: String(body.descricao ?? '').trim(),
    imagem: String(body.imagem ?? '').trim(),
  };
}

module.exports = { validarProduto };
