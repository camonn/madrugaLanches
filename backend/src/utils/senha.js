// Hash de senha com scrypt (módulo nativo do Node, sem dependências extras)
const crypto = require('crypto');

function gerarHashSenha(senha) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(senha), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function conferirSenha(senha, armazenado) {
  if (!armazenado || !armazenado.includes(':')) return false;
  const [salt, hash] = armazenado.split(':');
  const calculado = crypto.scryptSync(String(senha), salt, 64);
  const esperado = Buffer.from(hash, 'hex');
  return esperado.length === calculado.length && crypto.timingSafeEqual(esperado, calculado);
}

function gerarToken() {
  return crypto.randomBytes(24).toString('hex');
}

module.exports = { gerarHashSenha, conferirSenha, gerarToken };
