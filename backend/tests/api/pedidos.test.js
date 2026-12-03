const { request, prepararApp, loginCliente, loginAdmin, pedidoValido } = require('../helpers');

let app;
let cliente;
let admin;
const auth = (token) => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  app = await prepararApp();
  cliente = await loginCliente(app);
  admin = await loginAdmin(app);
});

describe('Pedidos', () => {
  it('cria pedido calculando o total no servidor (ignora preço enviado pelo app)', async () => {
    const corpo = pedidoValido();
    corpo.itens[0].preco = 0.01; // tentativa de fraude: deve ser ignorada
    const res = await request(app).post('/api/pedidos').set(auth(cliente)).send(corpo);
    expect(res.status).toBe(201);
    expect(res.body.subtotal).toBe(43.8);
    expect(res.body.total).toBe(43.8);
    expect(res.body.status).toBe('recebido');
    expect(res.body.itens).toHaveLength(2);
  });

  it('delivery soma taxa de entrega e calcula troco', async () => {
    const res = await request(app)
      .post('/api/pedidos')
      .set(auth(cliente))
      .send(
        pedidoValido({
          tipo: 'entrega',
          endereco: { rua: 'Rua A', numero: '10', bairro: 'Centro', referencia: 'Praça' },
          pagamento: { forma: 'dinheiro', precisaTroco: true, trocoPara: 100 },
        })
      );
    expect(res.status).toBe(201);
    expect(res.body.total).toBe(48.8);
    expect(res.body.pagamento.troco).toBe(51.2);
    expect(res.body.endereco.referencia).toBe('Praça');
  });

  it('recusa delivery sem endereço', async () => {
    const res = await request(app).post('/api/pedidos').set(auth(cliente)).send(pedidoValido({ tipo: 'entrega' }));
    expect(res.status).toBe(400);
  });

  it('cliente só vê os próprios pedidos', async () => {
    const outro = await loginCliente(app, '83977776666');
    const meus = await request(app).get('/api/pedidos/meus').set(auth(cliente));
    const doOutro = await request(app).get('/api/pedidos/meus').set(auth(outro));
    expect(meus.body.length).toBeGreaterThanOrEqual(2);
    expect(doOutro.body).toHaveLength(0);

    const res = await request(app).get(`/api/pedidos/${meus.body[0].id}`).set(auth(outro));
    expect(res.status).toBe(404);
  });

  it('admin avança o status passo a passo e o cliente vê a mudança', async () => {
    const { body: pedido } = await request(app).post('/api/pedidos').set(auth(cliente)).send(pedidoValido());

    for (const status of ['em_preparo', 'pronto', 'entregue']) {
      const res = await request(app).patch(`/api/admin/pedidos/${pedido.id}/status`).set(auth(admin)).send({ status });
      expect(res.status).toBe(200);
    }
    const visto = await request(app).get(`/api/pedidos/${pedido.id}`).set(auth(cliente));
    expect(visto.body.status).toBe('entregue');

    const depois = await request(app).patch(`/api/admin/pedidos/${pedido.id}/status`).set(auth(admin)).send({ status: 'cancelado' });
    expect(depois.status).toBe(409);
  });

  it('não permite pular etapas', async () => {
    const { body: pedido } = await request(app).post('/api/pedidos').set(auth(cliente)).send(pedidoValido());
    const res = await request(app).patch(`/api/admin/pedidos/${pedido.id}/status`).set(auth(admin)).send({ status: 'pronto' });
    expect(res.status).toBe(409);
  });

  it('pedido com item esgotado é recusado com 409', async () => {
    await request(app).patch('/api/admin/produtos/14/disponivel').set(auth(admin)).send({ disponivel: false });
    const res = await request(app).post('/api/pedidos').set(auth(cliente)).send(pedidoValido());
    expect(res.status).toBe(409);
    expect(res.body.erro).toMatch('esgotar');
    await request(app).patch('/api/admin/produtos/14/disponivel').set(auth(admin)).send({ disponivel: true });
  });

  it('resumo do admin conta pedidos e faturamento do dia', async () => {
    const res = await request(app).get('/api/admin/resumo').set(auth(admin));
    expect(res.status).toBe(200);
    expect(res.body.pedidosHoje).toBeGreaterThan(0);
    expect(res.body.faturamentoHoje).toBeGreaterThan(0);
  });
});
