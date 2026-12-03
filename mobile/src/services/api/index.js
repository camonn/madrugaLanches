// Endpoints da API organizados por assunto
import { http } from './client';

export { apiConfig, ApiError } from './client';

export const authApi = {
  login: (nome, telefone) => http.post('/auth/login', { nome, telefone }),
  loginAdmin: (usuario, senha) => http.post('/auth/admin', { usuario, senha }),
  logout: () => http.post('/auth/logout'),
};

export const catalogoApi = {
  saude: () => http.get('/health'),
  loja: () => http.get('/loja'),
  categorias: () => http.get('/categorias'),
  produtos: ({ todos = false } = {}) => http.get(todos ? '/produtos?todos=1' : '/produtos'),
};

export const pedidosApi = {
  criar: (pedido) => http.post('/pedidos', pedido),
  meus: () => http.get('/pedidos/meus'),
  buscar: (id) => http.get(`/pedidos/${id}`),
};

export const adminApi = {
  pedidos: () => http.get('/admin/pedidos'),
  resumo: () => http.get('/admin/resumo'),
  mudarStatus: (id, status) => http.patch(`/admin/pedidos/${id}/status`, { status }),
  criarProduto: (dados) => http.post('/admin/produtos', dados),
  atualizarProduto: (id, dados) => http.put(`/admin/produtos/${id}`, dados),
  definirDisponivel: (id, disponivel) => http.patch(`/admin/produtos/${id}/disponivel`, { disponivel }),
  excluirProduto: (id) => http.del(`/admin/produtos/${id}`),
};
