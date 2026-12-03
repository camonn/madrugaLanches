const pedidoService = require('../services/pedido.service');
const produtoService = require('../services/produto.service');
const { validarProduto } = require('../validators/produto.validator');

module.exports = {
  pedidos: (_req, res) => res.json(pedidoService.listarTodos()),
  resumo: (_req, res) => res.json(pedidoService.resumo()),
  atualizarStatus: (req, res) => res.json(pedidoService.atualizarStatus(Number(req.params.id), req.body?.status)),
  criarProduto: (req, res) => res.status(201).json(produtoService.criar(validarProduto(req.body))),
  atualizarProduto: (req, res) => res.json(produtoService.atualizar(Number(req.params.id), validarProduto(req.body))),
  disponibilidade: (req, res) =>
    res.json(produtoService.definirDisponivel(Number(req.params.id), !!req.body?.disponivel)),
  removerProduto(req, res) {
    produtoService.remover(Number(req.params.id));
    res.json({ ok: true });
  },
};
