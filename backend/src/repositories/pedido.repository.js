const db = require('../database/connection');

const STATUS_ABERTOS = "('recebido','em_preparo','pronto','saiu_entrega')";

/** Converte a linha do banco no objeto completo do pedido (com itens e cliente) */
function montar(linha) {
  if (!linha) return null;
  return {
    ...linha,
    guardanapo: !!linha.guardanapo,
    endereco: linha.endereco ? JSON.parse(linha.endereco) : null,
    pagamento: JSON.parse(linha.pagamento),
    itens: db.all('SELECT * FROM pedido_itens WHERE pedido_id = ?', [linha.id]),
    cliente: db.get('SELECT nome, telefone FROM usuarios WHERE id = ?', [linha.usuario_id]),
  };
}

module.exports = {
  criar(pedido, itens) {
    return db.transacao(() => {
      const { lastId } = db.run(
        `INSERT INTO pedidos (usuario_id, tipo, guardanapo, endereco, pagamento, observacao, subtotal, taxa_entrega, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          pedido.usuarioId,
          pedido.tipo,
          pedido.guardanapo ? 1 : 0,
          pedido.endereco ? JSON.stringify(pedido.endereco) : null,
          JSON.stringify(pedido.pagamento),
          pedido.observacao,
          pedido.subtotal,
          pedido.taxaEntrega,
          pedido.total,
        ]
      );
      itens.forEach((item) =>
        db.run(
          'INSERT INTO pedido_itens (pedido_id, produto_id, nome, preco_unitario, quantidade) VALUES (?, ?, ?, ?, ?)',
          [lastId, item.produtoId, item.nome, item.precoUnitario, item.quantidade]
        )
      );
      return lastId;
    });
  },
  buscarPorId: (id) => montar(db.get('SELECT * FROM pedidos WHERE id = ?', [id])),
  listarDoUsuario: (usuarioId) =>
    db.all('SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY id DESC', [usuarioId]).map(montar),
  listarTodos: () => db.all('SELECT * FROM pedidos ORDER BY id DESC').map(montar),
  atualizarStatus: (id, status) =>
    db.run('UPDATE pedidos SET status = ?, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?', [status, id]),
  resumoDoDia() {
    const hoje = db.get(
      `SELECT COUNT(*) AS pedidos, COALESCE(SUM(total), 0) AS faturamento
       FROM pedidos WHERE date(criado_em) = date('now') AND status != 'cancelado'`
    );
    const abertos = db.get(`SELECT COUNT(*) AS n FROM pedidos WHERE status IN ${STATUS_ABERTOS}`).n;
    return { pedidosHoje: hoje.pedidos, faturamentoHoje: hoje.faturamento, pedidosAbertos: abertos };
  },
};
