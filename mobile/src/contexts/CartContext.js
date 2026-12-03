// Carrinho e dados do checkout (guardanapo, observação, entrega/retirada)
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as regras from '../utils/carrinho';

const CartContext = createContext(null);
const CHECKOUT_INICIAL = { guardanapo: true, observacao: '', tipo: null, endereco: null };

// Obs.: o AppProviders recria este contexto a cada login/logout, então o carrinho começa vazio
export function CartProvider({ children }) {
  const [carrinho, setCarrinho] = useState({});
  const [checkout, setCheckout] = useState(CHECKOUT_INICIAL);

  const definirQuantidade = useCallback((produto, qtd) => setCarrinho((c) => regras.definirQuantidade(c, produto, qtd)), []);
  const limparCarrinho = useCallback(() => setCarrinho({}), []);
  const sincronizarDisponiveis = useCallback((produtos) => setCarrinho((c) => regras.removerIndisponiveis(c, produtos)), []);
  const atualizarCheckout = useCallback((dados) => setCheckout((c) => ({ ...c, ...dados })), []);

  const valor = useMemo(
    () => ({
      carrinho,
      itensCarrinho: regras.listarItens(carrinho),
      qtdItens: regras.contarItens(carrinho),
      subtotal: regras.calcularSubtotal(carrinho),
      itensParaPedido: regras.paraPedido(carrinho),
      definirQuantidade,
      limparCarrinho,
      sincronizarDisponiveis,
      checkout,
      atualizarCheckout,
    }),
    [carrinho, checkout, definirQuantidade, limparCarrinho, sincronizarDisponiveis, atualizarCheckout]
  );
  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
