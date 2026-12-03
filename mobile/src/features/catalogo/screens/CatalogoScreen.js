import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Carregando, Chip, Mensagem, Tela } from '../../../components/ui';
import { INTERVALOS } from '../../../constants/pedido';
import { useAuth, useCart, useNavigation } from '../../../contexts';
import { useLoja } from '../../../hooks/useLoja';
import { usePolling } from '../../../hooks/usePolling';
import { catalogoApi } from '../../../services/api';
import { cores } from '../../../theme';
import { BarraCarrinho } from '../components/BarraCarrinho';
import { ProdutoCard } from '../components/ProdutoCard';

const TODAS = 0;

export default function CatalogoScreen() {
  const { usuario, sair, tratarErro } = useAuth();
  const { navegar } = useNavigation();
  const { carrinho, definirQuantidade, qtdItens, subtotal, sincronizarDisponiveis } = useCart();
  const loja = useLoja();
  const [categorias, setCategorias] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [categoriaAtiva, setCategoriaAtiva] = useState(TODAS);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    try {
      const [cats, prods] = await Promise.all([catalogoApi.categorias(), catalogoApi.produtos()]);
      setCategorias(cats);
      setProdutos(prods);
      sincronizarDisponiveis(prods); // item que esgotou sai do carrinho
      setErro('');
    } catch (e) {
      setErro(tratarErro(e));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [tratarErro, sincronizarDisponiveis]);

  // Atualiza sozinho: se a lanchonete marcar algo como esgotado, some do cardápio
  usePolling(carregar, INTERVALOS.cardapio);

  const iconePorCategoria = useMemo(() => Object.fromEntries(categorias.map((c) => [c.id, c.icone])), [categorias]);
  const lista = categoriaAtiva === TODAS ? produtos : produtos.filter((p) => p.categoria_id === categoriaAtiva);
  const primeiroNome = (usuario?.nome || '').split(' ')[0];

  function confirmarSaida() {
    Alert.alert('Sair', 'Deseja sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: sair },
    ]);
  }

  const cabecalho = (
    <View>
      <View style={s.boasVindas}>
        <Image source={require('../../../../assets/logo.png')} style={s.logo} />
        <View style={{ flex: 1 }}>
          <Text style={s.ola}>Olá, {primeiroNome}! 👋</Text>
          <Text style={s.olaSub}>{loja ? `${loja.horario} • Entrega ${loja.tempoEntrega}` : 'O que vai ser hoje?'}</Text>
        </View>
        <Pressable style={s.botaoPedidos} onPress={() => navegar('MeusPedidos')}>
          <Text style={{ fontSize: 20 }}>🧾</Text>
          <Text style={s.botaoPedidosTexto}>Pedidos</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
        <Chip texto="🍽️ Todos" ativo={categoriaAtiva === TODAS} onPress={() => setCategoriaAtiva(TODAS)} />
        {categorias.map((c) => (
          <Chip key={c.id} texto={`${c.icone} ${c.nome}`} ativo={categoriaAtiva === c.id} onPress={() => setCategoriaAtiva(c.id)} />
        ))}
      </ScrollView>
    </View>
  );

  function conteudo() {
    if (carregando) return <Carregando />;
    if (erro && produtos.length === 0) {
      return (
        <Mensagem
          icone="📡"
          texto={erro}
          acao="Tentar novamente"
          onAcao={() => {
            setCarregando(true);
            carregar();
          }}
        />
      );
    }
    return (
      <FlatList
        data={lista}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            colors={[cores.primaria]}
            onRefresh={() => {
              setAtualizando(true);
              carregar();
            }}
          />
        }
        ListHeaderComponent={cabecalho}
        ListEmptyComponent={<Mensagem icone="😕" texto="Nenhum item disponível nesta categoria no momento." />}
        renderItem={({ item }) => (
          <ProdutoCard
            produto={item}
            icone={iconePorCategoria[item.categoria_id]}
            quantidade={carrinho[item.id]?.quantidade || 0}
            onQuantidade={(q) => definirQuantidade(item, q)}
          />
        )}
      />
    );
  }

  return (
    <Tela
      titulo="Lanche da Madruga"
      semVoltar
      direita={
        <Pressable onPress={confirmarSaida} hitSlop={10}>
          <Text style={s.topoAcao}>Sair</Text>
        </Pressable>
      }
      rodape={qtdItens > 0 ? <BarraCarrinho quantidade={qtdItens} total={subtotal} onPress={() => navegar('Carrinho')} /> : null}
    >
      {conteudo()}
    </Tela>
  );
}

const s = StyleSheet.create({
  topoAcao: { color: '#fff', fontWeight: '700', fontSize: 15 },
  boasVindas: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  logo: { width: 52, height: 52, borderRadius: 26, marginRight: 10 },
  ola: { fontSize: 22, fontWeight: '800', color: cores.texto },
  olaSub: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
  botaoPedidos: { alignItems: 'center', backgroundColor: cores.card, borderRadius: 12, paddingVertical: 6, paddingHorizontal: 10, borderWidth: 1, borderColor: cores.borda },
  botaoPedidosTexto: { fontSize: 11, fontWeight: '700', color: cores.textoSuave },
});
