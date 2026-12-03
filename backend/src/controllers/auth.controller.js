const authService = require('../services/auth.service');
const { validarLoginCliente, validarLoginAdmin } = require('../validators/auth.validator');

module.exports = {
  loginCliente: (req, res) => res.json(authService.loginCliente(validarLoginCliente(req.body))),
  loginAdmin: (req, res) => res.json(authService.loginAdmin(validarLoginAdmin(req.body))),
  logout(req, res) {
    authService.logout(req.token);
    res.json({ ok: true });
  },
};
