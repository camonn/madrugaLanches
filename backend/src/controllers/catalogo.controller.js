const loja = require('../config/loja');
const produtoService = require('../services/produto.service');

module.exports = {
  loja: (_req, res) => res.json(loja),
  categorias: (_req, res) => res.json(produtoService.listarCategorias()),
  // Cliente vê só o que está disponível; admin passa ?todos=1 para ver os esgotados
  produtos: (req, res) => res.json(produtoService.listar(req.query.todos === '1')),
};
