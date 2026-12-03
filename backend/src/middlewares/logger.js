/** Mostra no terminal cada requisição (método, rota, status e tempo) */
function logger(req, res, next) {
  const inicio = Date.now();
  res.on('finish', () => {
    const hora = new Date().toLocaleTimeString('pt-BR');
    console.log(`${hora}  ${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - inicio}ms)`);
  });
  next();
}

module.exports = logger;
