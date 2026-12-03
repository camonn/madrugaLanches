const { Router } = require('express');
const controller = require('../controllers/auth.controller');
const { autenticar } = require('../middlewares/auth');

const router = Router();
router.post('/login', controller.loginCliente);
router.post('/admin', controller.loginAdmin);
router.post('/logout', autenticar(), controller.logout);

module.exports = router;
