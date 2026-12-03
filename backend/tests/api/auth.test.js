const { request, prepararApp, loginCliente } = require('../helpers');

let app;
beforeAll(async () => {
  app = await prepararApp();
});

describe('Autenticação', () => {
  it('cadastra o cliente no primeiro login e reaproveita no segundo', async () => {
    const r1 = await request(app).post('/api/auth/login').send({ nome: 'Maria', telefone: '(83) 98888-1111' });
    const r2 = await request(app).post('/api/auth/login').send({ nome: 'Maria Souza', telefone: '83988881111' });
    expect(r1.status).toBe(200);
    expect(r1.body.token).toHaveLength(48);
    expect(r2.body.usuario.id).toBe(r1.body.usuario.id);
    expect(r2.body.usuario.nome).toBe('Maria Souza');
  });

  it('recusa telefone inválido', async () => {
    const res = await request(app).post('/api/auth/login').send({ nome: 'Maria', telefone: '123' });
    expect(res.status).toBe(400);
  });

  it('admin entra com a senha do .env e não entra com senha errada', async () => {
    const ok = await request(app).post('/api/auth/admin').send({ usuario: 'admin', senha: 'senha-de-teste' });
    const erro = await request(app).post('/api/auth/admin').send({ usuario: 'admin', senha: 'admin123' });
    expect(ok.status).toBe(200);
    expect(ok.body.usuario.papel).toBe('admin');
    expect(erro.status).toBe(401);
  });

  it('cliente não acessa rotas de admin', async () => {
    const token = await loginCliente(app);
    const res = await request(app).get('/api/admin/pedidos').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('sem token recebe 401; após logout o token deixa de valer', async () => {
    expect((await request(app).get('/api/pedidos/meus')).status).toBe(401);

    const token = await loginCliente(app);
    await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`);
    const res = await request(app).get('/api/pedidos/meus').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  it('JSON malformado devolve 400', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{ruim');
    expect(res.status).toBe(400);
  });
});
