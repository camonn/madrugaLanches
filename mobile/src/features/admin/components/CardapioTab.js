// Aba de cardápio do painel: liga/desliga disponibilidade e abre o cadastro
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Botao, Carregando } from '../../../components/ui';
import { INTERVALOS } from '../../../constants/pedido';
import { useAuth, useNavigation } from '../../../contexts';
import { usePolling } from '../../../hooks/usePolling';
import { adminApi, catalogoApi } from '../../../services/api';
import { cores } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';

function ordenarPorCategoria(produtos, categorias) {
  const ordem = Object.fromEntries(categorias.map((c) => [c.id, c.ordem]));
  return [...produtos].sort((a, b) => ordem[a.categoria_id] - ordem[b.categoria_id] || a.nome.localeCompare(b.nome));
}

export function CardapioTab({ onMudou }) {
  const { tratarErro } = useAuth();
  const { navegar } = useNavigation();
  const [produtos, setProdutos] = useState(null);
  const [categorias, setCategorias] = useState([]);

  const carregar = useCallback(async () => {
    try {
      const [cats, prods] = await Promise.all([catalogoApi.categorias(), catalogoApi.produtos({ todos: true })]);
      setCategorias(cats);
      setProdutos(prods);
    } catch (e) {
      tratarErro(e);
    }
  }, [tratarErro]);

  // Carrega ao abrir (inclusive ao voltar do formulário) e atualiza periodicamente
  usePolling(carregar, INTERVALOS.admin);

  async function alternar(produto, disponivel) {
    setProdutos((lista) => lista.map((p) => (p.id === produto.id ? { ...p, disponivel } : p)));
    try {
      await adminApi.definirDisponivel(produto.id, disponivel);
      onMudou();
    } catch (e) {
      Alert.alert('Erro', tratarErro(e));
      carregar();
    }
  }

  if (!produtos) return <Carregando cor={cores.admin} />;
  const nomeCategoria = Object.fromEntries(categorias.map((c) => [c.id, `${c.icone} ${c.nome}`]));
  const ordenados = ordenarPorCategoria(produtos, categorias);

  return (
    <FlatList
      data={ordenados}
      keyExtractor={(p) => String(p.id)}
      contentContainerStyle={{ padding: 16 }}
      ListHeaderComponent={
        <View>
          <Botao titulo="+ Cadastrar novo item" cor={cores.admin} onPress={() => navegar('ProdutoForm', { categorias })} style={{ marginBottom: 8 }} />
          <Text style={s.dica}>Use a chave para marcar como esgotado. Toque no item para editar.</Text>
        </View>
      }
      renderItem={({ item: p, index }) => {
        const novaCategoria = index === 0 || ordenados[index - 1].categoria_id !== p.categoria_id;
        return (
          <View>
            {novaCategoria ? <Text style={s.categoria}>{nomeCategoria[p.categoria_id]}</Text> : null}
            <View style={[s.produto, !p.disponivel && { opacity: 0.6 }]}>
              <Pressable style={{ flex: 1 }} onPress={() => navegar('ProdutoForm', { produto: p, categorias })}>
                <Text style={s.nome}>{p.nome}</Text>
                <Text style={s.preco}>{dinheiro(p.preco)} • ✏️ editar</Text>
              </Pressable>
              <View style={{ alignItems: 'center', marginLeft: 8 }}>
                <Switch
                  value={p.disponivel}
                  onValueChange={(v) => alternar(p, v)}
                  trackColor={{ true: '#8CE99A', false: '#FFC9C9' }}
                  thumbColor={p.disponivel ? cores.sucesso : cores.perigo}
                  accessibilityLabel={`Disponibilidade de ${p.nome}`}
                />
                <Text style={[s.disp, { color: p.disponivel ? cores.sucesso : cores.perigo }]}>{p.disponivel ? 'Disponível' : 'Esgotado'}</Text>
              </View>
            </View>
          </View>
        );
      }}
    />
  );
}

const s = StyleSheet.create({
  dica: { fontSize: 12, color: cores.textoSuave, textAlign: 'center', marginBottom: 4 },
  categoria: { fontSize: 15, fontWeight: '800', color: cores.admin, marginTop: 14, marginBottom: 6 },
  produto: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.card, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: cores.borda },
  nome: { fontSize: 15, fontWeight: '700', color: cores.texto },
  preco: { fontSize: 14, color: cores.sucesso, fontWeight: '700', marginTop: 2 },
  disp: { fontSize: 11, fontWeight: '700' },
});
