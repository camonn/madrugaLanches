const AppError = require('../utils/AppError');
const produtos = require('../repositories/produto.repository');
const categorias = require('../repositories/categoria.repository');

function garantirCategoria(categoriaId) {
  if (!categorias.existe(categoriaId)) throw new AppError('Categoria inválida.');
}

function buscarOuFalhar(id) {
  const produto = produtos.buscarPorId(id);
  if (!produto) throw new AppError('Produto não encontrado.', 404);
  return produto;
}

module.exports = {
  listarCategorias: () => categorias.listar(),
  listar: (incluirEsgotados) => produtos.listar({ incluirEsgotados }),
  criar(dados) {
    garantirCategoria(dados.categoriaId);
    return produtos.buscarPorId(produtos.criar(dados));
  },
  atualizar(id, dados) {
    buscarOuFalhar(id);
    garantirCategoria(dados.categoriaId);
    produtos.atualizar(id, dados);
    return produtos.buscarPorId(id);
  },
  definirDisponivel(id, disponivel) {
    buscarOuFalhar(id);
    produtos.definirDisponivel(id, disponivel);
    return produtos.buscarPorId(id);
  },
  remover(id) {
    buscarOuFalhar(id);
    produtos.remover(id);
  },
};
