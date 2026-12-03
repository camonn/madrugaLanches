const { Router } = require('express');
const controller = require('../controllers/admin.controller');
const { autenticar } = require('../middlewares/auth');

const router = Router();
router.use(autenticar('admin'));
router.get('/pedidos', controller.pedidos);
router.get('/resumo', controller.resumo);
router.patch('/pedidos/:id/status', controller.atualizarStatus);
router.post('/produtos', controller.criarProduto);
router.put('/produtos/:id', controller.atualizarProduto);
router.patch('/produtos/:id/disponivel', controller.disponibilidade);
router.delete('/produtos/:id', controller.removerProduto);

module.exports = router;
