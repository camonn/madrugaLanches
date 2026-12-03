// Utilitários compartilhados pelos testes de API
process.env.NODE_ENV = 'test';
process.env.DB_FILE = ':memory:';
process.env.ADMIN_PASSWORD = 'senha-de-teste';

const request = require('supertest');
const criarApp = require('../src/app');
const { iniciarBanco } = require('../src/database');

async function prepararApp() {
  await iniciarBanco(':memory:');
  return criarApp();
}

async function loginCliente(app, telefone = '83999990000') {
  const res = await request(app).post('/api/auth/login').send({ nome: 'Cliente Teste', telefone });
  return res.body.token;
}

async function loginAdmin(app) {
  const res = await request(app).post('/api/auth/admin').send({ usuario: 'admin', senha: 'senha-de-teste' });
  return res.body.token;
}

const pedidoValido = (extra = {}) => ({
  itens: [
    { produtoId: 1, quantidade: 2 }, // X-Burguer 18,90
    { produtoId: 14, quantidade: 1 }, // Coca-Cola 6,00
  ],
  tipo: 'retirada',
  guardanapo: true,
  pagamento: { forma: 'pix' },
  ...extra,
});

module.exports = { request, prepararApp, loginCliente, loginAdmin, pedidoValido };
