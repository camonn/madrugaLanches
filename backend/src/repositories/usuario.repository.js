const db = require('../database/connection');

module.exports = {
  buscarPorId: (id) => db.get('SELECT * FROM usuarios WHERE id = ?', [id]),
  buscarPorTelefone: (telefone) => db.get('SELECT * FROM usuarios WHERE telefone = ?', [telefone]),
  buscarAdminPorNome: (nome) => db.get("SELECT * FROM usuarios WHERE papel = 'admin' AND nome = ?", [nome]),
  criarCliente: (nome, telefone) => db.run('INSERT INTO usuarios (nome, telefone) VALUES (?, ?)', [nome, telefone]).lastId,
  atualizarNome: (id, nome) => db.run('UPDATE usuarios SET nome = ? WHERE id = ?', [nome, id]),
};
