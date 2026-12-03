const config = require('../config');
const { conectar, execScript } = require('./connection');
const schema = require('./schema');
const { popularCardapio, garantirAdmin } = require('./seed');

/** Abre o banco, cria as tabelas e insere os dados iniciais */
async function iniciarBanco(arquivo = config.arquivoBanco) {
  await conectar(arquivo);
  execScript(schema);
  const criado = popularCardapio();
  garantirAdmin(config.admin);
  return { criado };
}

module.exports = { iniciarBanco };
