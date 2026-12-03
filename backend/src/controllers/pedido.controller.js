const pedidoService = require('../services/pedido.service');
const { validarPedido } = require('../validators/pedido.validator');

module.exports = {
  criar: (req, res) => res.status(201).json(pedidoService.criar(req.sessao.usuario_id, validarPedido(req.body))),
  meus: (req, res) => res.json(pedidoService.listarDoUsuario(req.sessao.usuario_id)),
  buscar: (req, res) => res.json(pedidoService.buscar(Number(req.params.id), req.sessao)),
};
