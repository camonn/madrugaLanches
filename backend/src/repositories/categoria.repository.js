const db = require('../database/connection');

module.exports = {
  listar: () => db.all('SELECT * FROM categorias ORDER BY ordem'),
  existe: (id) => !!db.get('SELECT id FROM categorias WHERE id = ?', [id]),
};
