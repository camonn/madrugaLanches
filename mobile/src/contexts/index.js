import React from 'react';
import { NavigationProvider } from './NavigationContext';
import { AuthProvider, useAuth } from './AuthContext';
import { CartProvider } from './CartContext';

export { useNavigation } from './NavigationContext';
export { useAuth } from './AuthContext';
export { useCart } from './CartContext';

/** Junta todos os contextos do app na ordem certa */
export function AppProviders({ children }) {
  return (
    <NavigationProvider>
      <AuthProvider>
        <CarrinhoPorUsuario>{children}</CarrinhoPorUsuario>
      </AuthProvider>
    </NavigationProvider>
  );
}

// Cada usuário tem o próprio carrinho: ao trocar de conta, o carrinho é recriado vazio
function CarrinhoPorUsuario({ children }) {
  const { usuario } = useAuth();
  return <CartProvider key={usuario?.id ?? 'visitante'}>{children}</CartProvider>;
}
