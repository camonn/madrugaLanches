import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Carregando, Mensagem, Tela } from '../../../components/ui';
import { INTERVALOS } from '../../../constants/pedido';
import { useAuth, useNavigation } from '../../../contexts';
import { usePolling } from '../../../hooks/usePolling';
import { pedidosApi } from '../../../services/api';
import { cores, raio } from '../../../theme';
import { dataHora, dinheiro } from '../../../utils/formatters';
import { StatusBadge } from '../components/StatusBadge';

export default function MeusPedidosScreen() {
  const { tratarErro } = useAuth();
  const { navegar } = useNavigation();
  const [pedidos, setPedidos] = useState(null);
  const [erro, setErro] = useState('');
  const [atualizando, setAtualizando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setPedidos(await pedidosApi.meus());
    } catch (e) {
      setErro(tratarErro(e));
    } finally {
      setAtualizando(false);
    }
  }, [tratarErro]);

  // Atualiza a lista enquanto a tela estiver aberta (status mudam pela lanchonete)
  usePolling(carregar, INTERVALOS.pedido * 2);

  if (!pedidos) {
    return <Tela titulo="Meus pedidos">{erro ? <Mensagem icone="📡" texto={erro} /> : <Carregando />}</Tela>;
  }

  return (
    <Tela titulo="Meus pedidos">
      <FlatList
        data={pedidos}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregar();
            }}
          />
        }
        ListEmptyComponent={<Mensagem icone="🧾" texto="Você ainda não fez nenhum pedido." />}
        renderItem={({ item }) => (
          <Pressable style={s.cartao} onPress={() => navegar('Pedido', { id: item.id })}>
            <View style={s.linha}>
              <Text style={s.numero}>Pedido #{item.id}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={s.itens} numberOfLines={2}>
              {item.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(', ')}
            </Text>
            <View style={s.linha}>
              <Text style={s.data}>
                {dataHora(item.criado_em)} • {item.tipo === 'entrega' ? '🛵 Delivery' : '🏪 Retirada'}
              </Text>
              <Text style={s.total}>{dinheiro(item.total)}</Text>
            </View>
          </Pressable>
        )}
      />
    </Tela>
  );
}

const s = StyleSheet.create({
  cartao: { backgroundColor: cores.card, borderRadius: raio, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: cores.borda },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  numero: { fontSize: 16, fontWeight: '800', color: cores.texto },
  itens: { fontSize: 14, color: cores.textoSuave, marginVertical: 8 },
  data: { fontSize: 12, color: cores.textoSuave },
  total: { fontSize: 16, fontWeight: '800', color: cores.sucesso },
});
