/** 1234.5 → "R$ 1.234,50" */
export function dinheiro(valor) {
  const [inteiro, centavos] = Number(valor || 0).toFixed(2).split('.');
  return `R$ ${inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${centavos}`;
}

/** Aplica a máscara (83) 99999-9999 enquanto o usuário digita */
export function mascaraTelefone(texto) {
  const d = String(texto || '').replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** "19,90" → 19.9 (aceita vírgula ou ponto) */
export function paraNumero(texto) {
  return Number(String(texto ?? '').trim().replace(',', '.')) || 0;
}

/** Data do SQLite (UTC, "2026-11-05 01:57:01") → "04/11 às 22:57" no horário local */
export function dataHora(dataSql) {
  const d = new Date(String(dataSql).replace(' ', 'T') + 'Z');
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} às ${p(d.getHours())}:${p(d.getMinutes())}`;
}
