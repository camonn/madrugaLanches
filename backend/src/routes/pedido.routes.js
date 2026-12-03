const { Router } = require('express');
const controller = require('../controllers/pedido.controller');
const { autenticar } = require('../middlewares/auth');

const router = Router();
router.use(autenticar());
router.post('/', controller.criar);
router.get('/meus', controller.meus);
router.get('/:id', controller.buscar);

module.exports = router;
