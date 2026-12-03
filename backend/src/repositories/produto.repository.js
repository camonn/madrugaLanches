const db = require('../database/connection');

function formatar(linha) {
  return linha ? { ...linha, disponivel: !!linha.disponivel } : null;
}

module.exports = {
  listar({ incluirEsgotados = false } = {}) {
    const filtro = incluirEsgotados ? '' : 'WHERE disponivel = 1';
    return db.all(`SELECT * FROM produtos ${filtro} ORDER BY categoria_id, nome`).map(formatar);
  },
  buscarPorId: (id) => formatar(db.get('SELECT * FROM produtos WHERE id = ?', [id])),
  criar: (p) =>
    db.run('INSERT INTO produtos (categoria_id, nome, descricao, preco, imagem) VALUES (?, ?, ?, ?, ?)', [
      p.categoriaId,
      p.nome,
      p.descricao,
      p.preco,
      p.imagem,
    ]).lastId,
  atualizar: (id, p) =>
    db.run('UPDATE produtos SET categoria_id = ?, nome = ?, descricao = ?, preco = ?, imagem = ? WHERE id = ?', [
      p.categoriaId,
      p.nome,
      p.descricao,
      p.preco,
      p.imagem,
      id,
    ]),
  definirDisponivel: (id, disponivel) =>
    db.run('UPDATE produtos SET disponivel = ? WHERE id = ?', [disponivel ? 1 : 0, id]),
  remover: (id) => db.run('DELETE FROM produtos WHERE id = ?', [id]),
  contarEsgotados: () => db.get('SELECT COUNT(*) AS n FROM produtos WHERE disponivel = 0').n,
};
