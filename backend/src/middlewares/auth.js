const AppError = require('../utils/AppError');
const authService = require('../services/auth.service');

function extrairToken(req) {
  return (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
}

/** Exige login. Com papel = 'admin', exige também que seja administrador. */
function autenticar(papel) {
  return (req, _res, next) => {
    const token = extrairToken(req);
    const sessao = authService.validarToken(token);
    if (!sessao) return next(new AppError('Sessão inválida. Faça login novamente.', 401));
    if (papel === 'admin' && sessao.papel !== 'admin') {
      return next(new AppError('Acesso restrito ao administrador.', 403));
    }
    req.sessao = sessao;
    req.token = token;
    next();
  };
}

module.exports = { autenticar, extrairToken };
