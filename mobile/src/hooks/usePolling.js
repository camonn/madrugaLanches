import { useEffect, useRef } from 'react';

/**
 * Executa `funcao` agora e depois a cada `intervalo` ms enquanto a tela estiver aberta.
 * Usado para atualizar cardápio, pedidos e status sem precisar recarregar.
 */
export function usePolling(funcao, intervalo, ativo = true) {
  const ref = useRef(funcao);

  // Guarda sempre a versão mais recente da função, sem reiniciar o intervalo
  useEffect(() => {
    ref.current = funcao;
  }, [funcao]);

  useEffect(() => {
    if (!ativo) return undefined;
    ref.current();
    const id = setInterval(() => ref.current(), intervalo);
    return () => clearInterval(id);
  }, [intervalo, ativo]);
}
