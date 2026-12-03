import { useEffect, useState } from 'react';
import { catalogoApi } from '../services/api';

let cache = null;

/** Dados da lanchonete (endereço, taxa, horário). Busca uma vez e reaproveita. */
export function useLoja() {
  const [loja, setLoja] = useState(cache);
  useEffect(() => {
    if (cache) return;
    catalogoApi
      .loja()
      .then((dados) => {
        cache = dados;
        setLoja(dados);
      })
      .catch(() => {});
  }, []);
  return loja;
}
