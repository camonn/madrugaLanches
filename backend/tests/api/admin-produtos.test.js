const { request, prepararApp, loginAdmin } = require('../helpers');

let app;
let admin;
const auth = () => ({ Authorization: `Bearer ${admin}` });

beforeAll(async () => {
  app = await prepararApp();
  admin = await loginAdmin(app);
});

describe('Admin: cadastro de produtos', () => {
  it('cria, edita e exclui um produto', async () => {
    const criado = await request(app)
      .post('/api/admin/produtos')
      .set(auth())
      .send({ nome: 'Pastel de Pizza', preco: '8,50', categoria_id: 3, descricao: 'Queijo e tomate' });
    expect(criado.status).toBe(201);
    expect(criado.body.preco).toBe(8.5);

    const editado = await request(app)
      .put(`/api/admin/produtos/${criado.body.id}`)
      .set(auth())
      .send({ nome: 'Pastel de Pizza G', preco: 10, categoria_id: 3 });
    expect(editado.body.nome).toBe('Pastel de Pizza G');

    const excluido = await request(app).delete(`/api/admin/produtos/${criado.body.id}`).set(auth());
    expect(excluido.status).toBe(200);

    const depois = await request(app).put(`/api/admin/produtos/${criado.body.id}`).set(auth()).send({ nome: 'X', preco: 1, categoria_id: 3 });
    expect(depois.status).toBe(404);
  });

  it('recusa categoria inexistente e preço inválido', async () => {
    const semCategoria = await request(app).post('/api/admin/produtos').set(auth()).send({ nome: 'A', preco: 5, categoria_id: 999 });
    const semPreco = await request(app).post('/api/admin/produtos').set(auth()).send({ nome: 'A', preco: -1, categoria_id: 1 });
    expect(semCategoria.status).toBe(400);
    expect(semPreco.status).toBe(400);
  });

  it('marcar disponibilidade de produto inexistente devolve 404', async () => {
    const res = await request(app).patch('/api/admin/produtos/9999/disponivel').set(auth()).send({ disponivel: false });
    expect(res.status).toBe(404);
  });
});
