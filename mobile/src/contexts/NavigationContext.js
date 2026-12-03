// Navegação simples em pilha (empilha/desempilha telas) + botão "voltar" do Android
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';

const NavigationContext = createContext(null);

export function NavigationProvider({ telaInicial = 'Login', children }) {
  const [pilha, setPilha] = useState([{ nome: telaInicial, params: {} }]);

  const navegar = useCallback((nome, params = {}) => setPilha((p) => [...p, { nome, params }]), []);
  const voltar = useCallback(() => setPilha((p) => (p.length > 1 ? p.slice(0, -1) : p)), []);
  const resetar = useCallback((nome, params = {}) => setPilha([{ nome, params }]), []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pilha.length <= 1) return false; // deixa o Android fechar o app
      voltar();
      return true;
    });
    return () => sub.remove();
  }, [pilha.length, voltar]);

  const valor = useMemo(
    () => ({ telaAtual: pilha[pilha.length - 1], podeVoltar: pilha.length > 1, navegar, voltar, resetar }),
    [pilha, navegar, voltar, resetar]
  );
  return <NavigationContext.Provider value={valor}>{children}</NavigationContext.Provider>;
}

export const useNavigation = () => useContext(NavigationContext);
