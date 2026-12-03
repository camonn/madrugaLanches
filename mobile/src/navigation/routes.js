// Mapa de todas as telas do app (nome da rota → componente)
import LoginScreen from '../features/auth/screens/LoginScreen';
import CatalogoScreen from '../features/catalogo/screens/CatalogoScreen';
import CarrinhoScreen from '../features/carrinho/screens/CarrinhoScreen';
import EntregaScreen from '../features/checkout/screens/EntregaScreen';
import PagamentoScreen from '../features/checkout/screens/PagamentoScreen';
import PedidoScreen from '../features/pedidos/screens/PedidoScreen';
import MeusPedidosScreen from '../features/pedidos/screens/MeusPedidosScreen';
import AdminLoginScreen from '../features/admin/screens/AdminLoginScreen';
import AdminHomeScreen from '../features/admin/screens/AdminHomeScreen';
import ProdutoFormScreen from '../features/admin/screens/ProdutoFormScreen';

export const ROTAS = {
  Login: LoginScreen,
  Catalogo: CatalogoScreen,
  Carrinho: CarrinhoScreen,
  Entrega: EntregaScreen,
  Pagamento: PagamentoScreen,
  Pedido: PedidoScreen,
  MeusPedidos: MeusPedidosScreen,
  AdminLogin: AdminLoginScreen,
  AdminHome: AdminHomeScreen,
  ProdutoForm: ProdutoFormScreen,
};
