const { Router } = require('express');
const controller = require('../controllers/catalogo.controller');

const router = Router();
router.get('/loja', controller.loja);
router.get('/categorias', controller.categorias);
router.get('/produtos', controller.produtos);

module.exports = router;
