// Sessão do usuário: login, logout e restauração ao abrir o app
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiConfig, authApi } from '../services/api';
import { storage } from '../services/storage';
import { useNavigation } from './NavigationContext';

const AuthContext = createContext(null);

const telaInicialDo = (usuario) => (usuario.papel === 'admin' ? 'AdminHome' : 'Catalogo');

export function AuthProvider({ children }) {
  const { resetar } = useNavigation();
  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  // Ao abrir o app, recupera a sessão salva no celular
  useEffect(() => {
    (async () => {
      try {
        await apiConfig.carregarUrlSalva();
        const salva = await storage.lerSessao();
        if (salva?.token) {
          apiConfig.setToken(salva.token);
          setUsuario(salva.usuario);
          resetar(telaInicialDo(salva.usuario));
        }
      } finally {
        setCarregando(false);
      }
    })();
  }, [resetar]);

  const entrar = useCallback(
    async ({ token, usuario: user }) => {
      apiConfig.setToken(token);
      setUsuario(user);
      await storage.salvarSessao({ token, usuario: user });
      resetar(telaInicialDo(user));
    },
    [resetar]
  );

  const sair = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // mesmo sem servidor, o logout local continua
    }
    apiConfig.setToken(null);
    setUsuario(null);
    await storage.apagarSessao();
    resetar('Login');
  }, [resetar]);

  /** Devolve a mensagem do erro; se a sessão expirou (401), volta para o login */
  const tratarErro = useCallback(
    (erro) => {
      if (erro?.status === 401) sair();
      return erro?.message || 'Erro inesperado.';
    },
    [sair]
  );

  const valor = useMemo(() => ({ carregando, usuario, entrar, sair, tratarErro }), [carregando, usuario, entrar, sair, tratarErro]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
