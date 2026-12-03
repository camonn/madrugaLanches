/** Arredonda para 2 casas decimais (centavos) */
function arredondar(valor) {
  return Math.round(Number(valor) * 100) / 100;
}

/** Aceita "19,90", "19.90" ou 19.9 e devolve número */
function paraNumero(valor) {
  if (typeof valor === 'number') return valor;
  return Number(String(valor ?? '').trim().replace(',', '.'));
}

function soDigitos(texto) {
  return String(texto ?? '').replace(/\D/g, '');
}

module.exports = { arredondar, paraNumero, soDigitos };
