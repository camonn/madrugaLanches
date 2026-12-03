// Cartão de um pedido no painel, com o botão para avançar o status
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../components/ui';
import { cores, raio } from '../../../theme';
import { dataHora, dinheiro, mascaraTelefone } from '../../../utils/formatters';
import { descreverPagamento, proximoStatus } from '../../../utils/pedido';
import { StatusBadge } from '../../pedidos/components/StatusBadge';

const ROTULO_ACAO = {
  em_preparo: '👨‍🍳 Iniciar preparo',
  pronto: '✅ Marcar como pronto',
  saiu_entrega: '🛵 Saiu para entrega',
  entregue: '🎉 Finalizar (entregue)',
};

export function PedidoAdminCard({ pedido: p, onMudarStatus, onCancelar }) {
  const prox = proximoStatus(p);
  return (
    <View style={s.cartao}>
      <View style={s.linha}>
        <Text style={s.numero}>
          #{p.id} • {p.tipo === 'entrega' ? '🛵 Delivery' : '🏪 Retirada'}
        </Text>
        <StatusBadge status={p.status} comIcone={false} />
      </View>
      <Text style={s.cliente}>
        👤 {p.cliente?.nome} • {mascaraTelefone(p.cliente?.telefone)} • {dataHora(p.criado_em)}
      </Text>
      <View style={s.itens}>
        {p.itens.map((i) => (
          <Text key={i.id} style={s.item}>
            {i.quantidade}x {i.nome}
          </Text>
        ))}
      </View>
      {p.tipo === 'entrega' ? (
        <Text style={s.info}>
          📍 {p.endereco.rua}, {p.endereco.numero} - {p.endereco.bairro}
          {p.endereco.complemento ? ` (${p.endereco.complemento})` : ''}
          {p.endereco.referencia ? `\n     Ref.: ${p.endereco.referencia}` : ''}
        </Text>
      ) : null}
      <Text style={s.info}>💰 {descreverPagamento(p.pagamento)}</Text>
      <Text style={s.info}>🧻 Guardanapo: {p.guardanapo ? 'sim' : 'não'}</Text>
      {p.observacao ? <Text style={[s.info, s.observacao]}>📝 {p.observacao}</Text> : null}
      <Text style={s.total}>Total: {dinheiro(p.total)}</Text>
      {prox ? (
        <View style={s.acoes}>
          <Botao titulo={ROTULO_ACAO[prox]} onPress={() => onMudarStatus(p, prox)} cor={cores.admin} style={{ flex: 1, height: 44 }} />
          <Botao titulo="Cancelar" variante="secundario" cor={cores.perigo} onPress={() => onCancelar(p)} style={{ marginLeft: 8, height: 44 }} />
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  cartao: { backgroundColor: cores.card, borderRadius: raio, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: cores.borda },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  numero: { fontSize: 16, fontWeight: '800', color: cores.texto },
  cliente: { fontSize: 13, color: cores.textoSuave, marginTop: 6 },
  itens: { backgroundColor: cores.fundo, borderRadius: 10, padding: 10, marginVertical: 8 },
  item: { fontSize: 15, fontWeight: '600', color: cores.texto, marginVertical: 1 },
  info: { fontSize: 13, color: cores.texto, marginTop: 3, lineHeight: 19 },
  observacao: { color: cores.aviso, fontWeight: '700' },
  total: { fontSize: 17, fontWeight: '900', color: cores.sucesso, marginTop: 8 },
  acoes: { flexDirection: 'row', marginTop: 12 },
});
