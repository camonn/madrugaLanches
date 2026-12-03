const config = require('../config');
const AppError = require('../utils/AppError');
const usuarios = require('../repositories/usuario.repository');
const sessoes = require('../repositories/sessao.repository');
const { conferirSenha, gerarToken } = require('../utils/senha');

function abrirSessao(usuario) {
  const token = gerarToken();
  sessoes.criar(token, usuario.id, usuario.papel, config.sessaoHoras);
  return token;
}

/** Login do cliente: se o telefone não existir, cadastra automaticamente */
function loginCliente({ nome, telefone }) {
  let usuario = usuarios.buscarPorTelefone(telefone);
  if (usuario?.papel === 'admin') throw new AppError('Telefone inválido.');
  if (!usuario) {
    usuario = usuarios.buscarPorId(usuarios.criarCliente(nome, telefone));
  } else if (usuario.nome !== nome) {
    usuarios.atualizarNome(usuario.id, nome);
    usuario = { ...usuario, nome };
  }
  return {
    token: abrirSessao(usuario),
    usuario: { id: usuario.id, nome: usuario.nome, telefone: usuario.telefone, papel: 'cliente' },
  };
}

function loginAdmin({ usuario, senha }) {
  const admin = usuarios.buscarAdminPorNome(usuario);
  if (!admin || !conferirSenha(senha, admin.senha_hash)) {
    throw new AppError('Usuário ou senha incorretos.', 401);
  }
  return { token: abrirSessao(admin), usuario: { id: admin.id, nome: admin.nome, papel: 'admin' } };
}

function validarToken(token) {
  return token ? sessoes.buscarValida(token) : null;
}

function logout(token) {
  sessoes.remover(token);
}

module.exports = { loginCliente, loginAdmin, validarToken, logout };
