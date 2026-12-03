// Acompanhamento do pedido em tempo real (consulta o servidor a cada 4 segundos)
import React, { useCallback, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { Botao, Carregando, Divisor, Linha, Mensagem, Secao, Tela } from '../../../components/ui';
import { INTERVALOS, STATUS_PEDIDO } from '../../../constants/pedido';
import { useAuth, useNavigation } from '../../../contexts';
import { usePolling } from '../../../hooks/usePolling';
import { pedidosApi } from '../../../services/api';
import { cores } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';
import { descreverPagamento, pedidoEmAberto } from '../../../utils/pedido';
import { StatusTimeline } from '../components/StatusTimeline';

function mensagemDeStatus(status) {
  if (status === 'pronto') return 'Seu lanche está pronto para retirada! 🎉';
  if (status === 'saiu_entrega') return 'Seu pedido saiu para entrega! 🛵';
  return `Status atualizado: ${STATUS_PEDIDO[status]?.rotulo}`;
}

export default function PedidoScreen({ params }) {
  const { tratarErro } = useAuth();
  const { resetar } = useNavigation();
  const [pedido, setPedido] = useState(null);
  const [erro, setErro] = useState('');
  const statusAnterior = useRef(null);

  const carregar = useCallback(async () => {
    try {
      const p = await pedidosApi.buscar(params.id);
      if (statusAnterior.current && statusAnterior.current !== p.status) {
        Vibration.vibrate(400);
        Alert.alert(`Pedido #${p.id}`, mensagemDeStatus(p.status));
      }
      statusAnterior.current = p.status;
      setPedido(p);
    } catch (e) {
      setErro(tratarErro(e));
    }
  }, [params.id, tratarErro]);

  // Para de consultar quando o pedido termina
  usePolling(carregar, INTERVALOS.pedido, !pedido || pedidoEmAberto(pedido));

  if (!pedido) {
    return <Tela titulo="Pedido">{erro ? <Mensagem icone="📡" texto={erro} /> : <Carregando />}</Tela>;
  }

  const { endereco } = pedido;
  return (
    <Tela titulo={`Pedido #${pedido.id}`}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {params.novo ? (
          <View style={s.sucesso}>
            <Text style={{ fontSize: 48 }}>🎉</Text>
            <Text style={s.sucessoTitulo}>Pedido realizado!</Text>
            <Text style={s.sucessoTexto}>
              {pedido.tipo === 'retirada' ? 'Avisaremos aqui quando estiver pronto para retirada.' : 'Acompanhe abaixo o andamento da sua entrega.'}
            </Text>
          </View>
        ) : null}

        {pedido.status === 'pronto' ? (
          <View style={s.pronto}>
            <Text style={s.prontoTexto}>✅ Seu lanche está pronto! Pode vir buscar.</Text>
          </View>
        ) : null}

        <Secao titulo="Acompanhamento">
          <StatusTimeline pedido={pedido} />
        </Secao>

        <Secao titulo="Itens">
          {pedido.itens.map((i) => (
            <Linha key={i.id} esquerda={`${i.quantidade}x ${i.nome}`} direita={dinheiro(i.preco_unitario * i.quantidade)} />
          ))}
          <Divisor />
          <Linha esquerda="Subtotal" direita={dinheiro(pedido.subtotal)} />
          <Linha esquerda="Taxa de entrega" direita={pedido.taxa_entrega ? dinheiro(pedido.taxa_entrega) : 'Grátis'} />
          <Linha esquerda="Total" direita={dinheiro(pedido.total)} forte />
        </Secao>

        <Secao titulo="Detalhes">
          <Text style={s.detalhe}>
            {pedido.tipo === 'entrega'
              ? `🛵 Entrega: ${endereco.rua}, ${endereco.numero} - ${endereco.bairro}${endereco.referencia ? `\n📍 Ref.: ${endereco.referencia}` : ''}`
              : '🏪 Retirada no local'}
          </Text>
          <Text style={s.detalhe}>💰 {descreverPagamento(pedido.pagamento)}</Text>
          <Text style={s.detalhe}>🧻 Guardanapo: {pedido.guardanapo ? 'sim' : 'não'}</Text>
          {pedido.observacao ? <Text style={s.detalhe}>📝 {pedido.observacao}</Text> : null}
        </Secao>

        <Botao titulo="Voltar ao cardápio" variante="secundario" onPress={() => resetar('Catalogo')} />
      </ScrollView>
    </Tela>
  );
}

const s = StyleSheet.create({
  sucesso: { alignItems: 'center', backgroundColor: cores.sucessoClaro, borderRadius: 16, padding: 20, marginBottom: 12 },
  sucessoTitulo: { fontSize: 22, fontWeight: '900', color: cores.sucesso, marginTop: 6 },
  sucessoTexto: { fontSize: 14, color: cores.texto, marginTop: 4, textAlign: 'center' },
  pronto: { backgroundColor: cores.sucesso, borderRadius: 14, padding: 16, marginBottom: 12 },
  prontoTexto: { color: '#fff', fontSize: 16, fontWeight: '800', textAlign: 'center' },
  detalhe: { fontSize: 14, color: cores.texto, marginBottom: 8, lineHeight: 20 },
});
