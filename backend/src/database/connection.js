// Conexão com o SQLite (via sql.js, 100% JavaScript: não precisa compilar nada no Windows).
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

let db = null;
let arquivo = null;

function persistir() {
  if (!arquivo) return;
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  fs.writeFileSync(arquivo, Buffer.from(db.export()));
}

async function conectar(arquivoBanco) {
  const SQL = await initSqlJs();
  arquivo = arquivoBanco === ':memory:' ? null : arquivoBanco;
  db = arquivo && fs.existsSync(arquivo) ? new SQL.Database(fs.readFileSync(arquivo)) : new SQL.Database();
  db.run('PRAGMA foreign_keys = ON');
  return db;
}

function garantirConexao() {
  if (!db) throw new Error('Banco de dados não inicializado. Chame conectar() antes.');
}

/** Executa INSERT/UPDATE/DELETE, grava no disco e devolve o id inserido */
function run(sql, params = []) {
  garantirConexao();
  db.run(sql, params);
  const lastId = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
  const alteradas = db.getRowsModified();
  persistir();
  return { lastId, alteradas };
}

/** Executa vários comandos dentro de uma transação (tudo ou nada) */
function transacao(fn) {
  garantirConexao();
  db.run('BEGIN');
  try {
    const salvarOriginal = arquivo;
    arquivo = null; // não grava no disco a cada comando
    let resultado;
    try {
      resultado = fn();
    } finally {
      arquivo = salvarOriginal;
    }
    db.run('COMMIT');
    persistir();
    return resultado;
  } catch (erro) {
    db.run('ROLLBACK');
    throw erro;
  }
}

/** Retorna todas as linhas como objetos */
function all(sql, params = []) {
  garantirConexao();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const linhas = [];
  while (stmt.step()) linhas.push(stmt.getAsObject());
  stmt.free();
  return linhas;
}

/** Retorna a primeira linha ou null */
function get(sql, params = []) {
  return all(sql, params)[0] || null;
}

function execScript(sql) {
  garantirConexao();
  db.exec(sql);
  persistir();
}

module.exports = { conectar, run, all, get, transacao, execScript };
