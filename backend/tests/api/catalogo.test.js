const { request, prepararApp, loginAdmin } = require('../helpers');

let app;
beforeAll(async () => {
  app = await prepararApp();
});

describe('Catálogo', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/categorias lista as 6 categorias', async () => {
    const res = await request(app).get('/api/categorias');
    expect(res.body).toHaveLength(6);
    expect(res.body[0].nome).toBe('Hambúrgueres');
  });

  it('GET /api/loja traz os dados da lanchonete', async () => {
    const res = await request(app).get('/api/loja');
    expect(res.body.nome).toBe('Lanche da Madruga');
  });

  it('produto esgotado some do cardápio do cliente, mas aparece para o admin', async () => {
    const admin = await loginAdmin(app);
    await request(app).patch('/api/admin/produtos/2/disponivel').set('Authorization', `Bearer ${admin}`).send({ disponivel: false });

    const cliente = await request(app).get('/api/produtos');
    expect(cliente.body.find((p) => p.id === 2)).toBeUndefined();

    const todos = await request(app).get('/api/produtos?todos=1');
    expect(todos.body.find((p) => p.id === 2).disponivel).toBe(false);
  });

  it('rota inexistente devolve 404 em JSON', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body.erro).toMatch('Rota não encontrada');
  });
});
