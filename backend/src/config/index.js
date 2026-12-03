// Configurações lidas das variáveis de ambiente (arquivo .env).
// Valores padrão permitem rodar o projeto sem criar o .env.
require('dotenv').config({ quiet: true });

const path = require('path');

const config = {
  env: process.env.NODE_ENV || 'development',
  porta: Number(process.env.PORT) || 3333,
  // ':memory:' mantém o banco só na memória (usado nos testes)
  arquivoBanco: process.env.DB_FILE || path.join(__dirname, '..', '..', 'data', 'cardapio.db'),
  admin: {
    usuario: process.env.ADMIN_USER || 'admin',
    senha: process.env.ADMIN_PASSWORD || 'admin123',
  },
  sessaoHoras: Number(process.env.SESSION_HOURS) || 24 * 7,
  logRequisicoes: process.env.NODE_ENV !== 'test',
};

module.exports = config;
