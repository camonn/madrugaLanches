// Dados iniciais: categorias, cardápio de exemplo e usuário administrador
const { run, get, transacao } = require('./connection');
const { gerarHashSenha } = require('../utils/senha');

const CATEGORIAS = [
  ['Hambúrgueres', '🍔'],
  ['Pizzas', '🍕'],
  ['Pastéis', '🥟'],
  ['Porções', '🍟'],
  ['Bebidas', '🥤'],
  ['Sobremesas', '🍰'],
];

// [categoria (posição em CATEGORIAS + 1), nome, descrição, preço]
const PRODUTOS = [
  [1, 'X-Burguer', 'Pão, hambúrguer 150g, queijo e molho da casa', 18.9],
  [1, 'X-Bacon', 'Pão, hambúrguer 150g, queijo, bacon crocante e salada', 22.9],
  [1, 'X-Tudo', 'Hambúrguer, ovo, bacon, presunto, queijo, salada e batata palha', 27.9],
  [1, 'Smash Duplo', 'Dois smash 90g, cheddar duplo e cebola caramelizada', 25.9],
  [2, 'Pizza Calabresa (M)', 'Molho, mussarela, calabresa e cebola', 39.9],
  [2, 'Pizza Frango c/ Catupiry (M)', 'Frango desfiado e catupiry original', 44.9],
  [2, 'Pizza Portuguesa (M)', 'Presunto, ovo, cebola, azeitona e mussarela', 42.9],
  [3, 'Pastel de Carne', 'Carne moída temperada', 8.0],
  [3, 'Pastel de Queijo', 'Mussarela derretida', 7.5],
  [3, 'Pastel de Frango c/ Catupiry', 'Frango desfiado com catupiry', 9.0],
  [4, 'Batata Frita Pequena', '150g de batata frita crocante', 9.9],
  [4, 'Batata Frita Grande', '400g com cheddar e bacon', 24.9],
  [4, 'Macaxeira Frita', '300g de macaxeira dourada', 15.9],
  [5, 'Coca-Cola Lata 350ml', 'Bem gelada', 6.0],
  [5, 'Guaraná Antarctica 1L', 'Garrafa 1 litro', 9.0],
  [5, 'Suco de Acerola 500ml', 'Natural, feito na hora', 8.0],
  [5, 'Água Mineral 500ml', 'Sem gás', 3.5],
  [6, 'Pudim', 'Fatia de pudim de leite condensado', 8.0],
  [6, 'Brownie com Sorvete', 'Brownie quente com bola de creme', 14.9],
  [6, 'Açaí 300ml', 'Com granola, banana e leite em pó', 13.9],
];

function popularCardapio() {
  if (get('SELECT COUNT(*) AS n FROM categorias').n > 0) return false;
  transacao(() => {
    CATEGORIAS.forEach(([nome, icone], i) =>
      run('INSERT INTO categorias (nome, icone, ordem) VALUES (?, ?, ?)', [nome, icone, i])
    );
    PRODUTOS.forEach((p) =>
      run('INSERT INTO produtos (categoria_id, nome, descricao, preco) VALUES (?, ?, ?, ?)', p)
    );
  });
  return true;
}

// O administrador é criado (ou tem a senha atualizada) a partir do .env
function garantirAdmin({ usuario, senha }) {
  const hash = gerarHashSenha(senha);
  const existente = get("SELECT id FROM usuarios WHERE papel = 'admin'");
  if (existente) {
    run('UPDATE usuarios SET nome = ?, senha_hash = ? WHERE id = ?', [usuario, hash, existente.id]);
  } else {
    run("INSERT INTO usuarios (nome, telefone, papel, senha_hash) VALUES (?, '00000000000', 'admin', ?)", [
      usuario,
      hash,
    ]);
  }
}

module.exports = { popularCardapio, garantirAdmin };
