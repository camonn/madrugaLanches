const { Router } = require('express');

const router = Router();
router.get('/health', (_req, res) => res.json({ status: 'ok', app: 'Lanche da Madruga API', versao: '2.0.0' }));
router.use('/', require('./catalogo.routes'));
router.use('/auth', require('./auth.routes'));
router.use('/pedidos', require('./pedido.routes'));
router.use('/admin', require('./admin.routes'));

module.exports = router;
