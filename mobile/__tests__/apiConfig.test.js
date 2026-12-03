import { normalizarUrl } from '../src/services/api/config';

describe('normalizarUrl', () => {
  it.each([
    ['192.168.0.10:3333', 'http://192.168.0.10:3333'],
    ['http://10.0.2.2:3333/', 'http://10.0.2.2:3333'],
    ['http://10.0.2.2:3333/api', 'http://10.0.2.2:3333'],
    ['https://api.exemplo.com', 'https://api.exemplo.com'],
    ['  ', ''],
  ])('%p → %p', (entrada, esperado) => {
    expect(normalizarUrl(entrada)).toBe(esperado);
  });
});
