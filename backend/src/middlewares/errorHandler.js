const AppError = require('../utils/AppError');

/** Rota não encontrada */
function naoEncontrado(req, _res, next) {
  next(new AppError(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404));
}

/** Converte qualquer erro em resposta JSON { erro: "..." } */
function tratarErros(err, _req, res, _next) {
  if (err instanceof AppError) return res.status(err.status).json({ erro: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido.' });
  console.error(err);
  return res.status(500).json({ erro: 'Erro interno no servidor.' });
}

module.exports = { naoEncontrado, tratarErros };
