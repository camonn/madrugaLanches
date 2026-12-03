// Aba de pedidos do painel: lista, filtro e aviso de pedido novo
import React, { useCallback, useRef, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Vibration, View } from 'react-native';
import { Botao, Carregando, Mensagem } from '../../../components/ui';
import { INTERVALOS } from '../../../constants/pedido';
import { useAuth } from '../../../contexts';
import { usePolling } from '../../../hooks/usePolling';
import { adminApi } from '../../../services/api';
import { cores } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';
import { pedidoEmAberto } from '../../../utils/pedido';
import { PedidoAdminCard } from './PedidoAdminCard';

export function PedidosTab({ onMudou }) {
  const { tratarErro } = useAuth();
  const [pedidos, setPedidos] = useState(null);
  const [filtro, setFiltro] = useState('abertos');
  const [atualizando, setAtualizando] = useState(false);
  const ultimoId = useRef(null);

  const carregar = useCallback(async () => {
    try {
      const lista = await adminApi.pedidos();
      const maior = lista[0]?.id || 0;
      if (ultimoId.current !== null && maior > ultimoId.current) {
        Vibration.vibrate([0, 300, 150, 300]);
        Alert.alert('🔔 Novo pedido!', `Pedido #${maior} de ${lista[0].cliente?.nome} — ${dinheiro(lista[0].total)}`);
      }
      ultimoId.current = maior;
      setPedidos(lista);
    } catch (e) {
      tratarErro(e);
    } finally {
      setAtualizando(false);
    }
  }, [tratarErro]);

  usePolling(carregar, INTERVALOS.admin);

  async function mudarStatus(pedido, status) {
    try {
      await adminApi.mudarStatus(pedido.id, status);
      carregar();
      onMudou();
    } catch (e) {
      Alert.alert('Erro', tratarErro(e));
    }
  }

  function cancelar(pedido) {
    Alert.alert('Cancelar pedido', `Cancelar o pedido #${pedido.id}?`, [
      { text: 'Voltar' },
      { text: 'Cancelar pedido', style: 'destructive', onPress: () => mudarStatus(pedido, 'cancelado') },
    ]);
  }

  if (!pedidos) return <Carregando cor={cores.admin} />;
  const abertos = pedidos.filter(pedidoEmAberto);
  const lista = filtro === 'abertos' ? abertos : pedidos.filter((p) => !pedidoEmAberto(p));

  return (
    <FlatList
      data={lista}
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
      ListHeaderComponent={
        <View style={s.filtros}>
          <Botao
            titulo={`Em aberto (${abertos.length})`}
            variante={filtro === 'abertos' ? 'primario' : 'secundario'}
            cor={cores.admin}
            onPress={() => setFiltro('abertos')}
            style={s.filtro}
          />
          <Botao
            titulo="Finalizados"
            variante={filtro === 'finalizados' ? 'primario' : 'secundario'}
            cor={cores.admin}
            onPress={() => setFiltro('finalizados')}
            style={s.filtro}
          />
        </View>
      }
      ListEmptyComponent={
        <Mensagem icone="😴" texto={filtro === 'abertos' ? 'Nenhum pedido em aberto. Aguardando clientes...' : 'Nenhum pedido finalizado ainda.'} />
      }
      renderItem={({ item }) => <PedidoAdminCard pedido={item} onMudarStatus={mudarStatus} onCancelar={cancelar} />}
    />
  );
}

const s = StyleSheet.create({
  filtros: { flexDirection: 'row', marginBottom: 12 },
  filtro: { flex: 1, height: 40, marginHorizontal: 4 },
});
