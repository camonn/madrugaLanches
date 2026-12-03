const db = require('../database/connection');

module.exports = {
  criar: (token, usuarioId, papel, horas) =>
    db.run(
      `INSERT INTO sessoes (token, usuario_id, papel, expira_em)
       VALUES (?, ?, ?, datetime('now', '+' || ? || ' hours'))`,
      [token, usuarioId, papel, horas]
    ),
  buscarValida: (token) =>
    db.get("SELECT * FROM sessoes WHERE token = ? AND expira_em > datetime('now')", [token]),
  remover: (token) => db.run('DELETE FROM sessoes WHERE token = ?', [token]),
};
