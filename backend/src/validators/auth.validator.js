const AppError = require('../utils/AppError');
const { soDigitos } = require('../utils/formatadores');

function validarLoginCliente(body = {}) {
  const nome = String(body.nome ?? '').trim();
  const telefone = soDigitos(body.telefone);
  if (nome.length < 2) throw new AppError('Informe seu nome.');
  if (telefone.length < 10 || telefone.length > 11) throw new AppError('Telefone inválido.');
  return { nome, telefone };
}

function validarLoginAdmin(body = {}) {
  const usuario = String(body.usuario ?? '').trim();
  const senha = String(body.senha ?? '');
  if (!usuario || !senha) throw new AppError('Informe usuário e senha.');
  return { usuario, senha };
}

module.exports = { validarLoginCliente, validarLoginAdmin };
