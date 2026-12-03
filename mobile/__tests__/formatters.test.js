import { dataHora, dinheiro, mascaraTelefone, paraNumero } from '../src/utils/formatters';

describe('dinheiro', () => {
  it.each([
    [0, 'R$ 0,00'],
    [6, 'R$ 6,00'],
    [18.9, 'R$ 18,90'],
    [1234.5, 'R$ 1.234,50'],
    [undefined, 'R$ 0,00'],
  ])('%p → %p', (valor, esperado) => {
    expect(dinheiro(valor)).toBe(esperado);
  });
});

describe('mascaraTelefone', () => {
  it.each([
    ['', ''],
    ['8', '(8'],
    ['8399', '(83) 99'],
    ['8333334444', '(83) 3333-4444'],
    ['83999999999', '(83) 99999-9999'],
    ['(83) 99999-99999', '(83) 99999-9999'],
  ])('%p → %p', (texto, esperado) => {
    expect(mascaraTelefone(texto)).toBe(esperado);
  });
});

describe('paraNumero', () => {
  it('aceita vírgula e ponto', () => {
    expect(paraNumero('19,90')).toBe(19.9);
    expect(paraNumero('8.5')).toBe(8.5);
    expect(paraNumero('abc')).toBe(0);
  });
});

describe('dataHora', () => {
  it('formata a data do banco como dia/mês às hora:minuto', () => {
    expect(dataHora('2026-12-02 10:05:00')).toMatch(/^\d{2}\/\d{2} às \d{2}:\d{2}$/);
  });
});
