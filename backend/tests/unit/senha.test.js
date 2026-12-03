const { gerarHashSenha, conferirSenha } = require('../../src/utils/senha');

describe('hash de senha', () => {
  it('confere a senha correta e recusa a errada', () => {
    const hash = gerarHashSenha('admin123');
    expect(hash).not.toContain('admin123');
    expect(conferirSenha('admin123', hash)).toBe(true);
    expect(conferirSenha('outra', hash)).toBe(false);
  });

  it('recusa hash vazio ou malformado', () => {
    expect(conferirSenha('x', null)).toBe(false);
    expect(conferirSenha('x', 'sem-separador')).toBe(false);
  });
});
