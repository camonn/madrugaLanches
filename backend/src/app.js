const express = require('express');
const cors = require('cors');
const config = require('./config');
const logger = require('./middlewares/logger');
const routes = require('./routes');
const { naoEncontrado, tratarErros } = require('./middlewares/errorHandler');

/** Monta a aplicação Express (separado do server.js para poder testar) */
function criarApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  if (config.logRequisicoes) app.use(logger);

  app.get('/', (_req, res) => res.json({ app: 'Lanche da Madruga API', docs: '/api/health' }));
  app.use('/api', routes);

  app.use(naoEncontrado);
  app.use(tratarErros);
  return app;
}

module.exports = criarApp;
