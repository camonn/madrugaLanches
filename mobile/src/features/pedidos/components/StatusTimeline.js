// Linha do tempo com as etapas do pedido
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_PEDIDO } from '../../../constants/pedido';
import { cores } from '../../../theme';
import { etapasDoPedido } from '../../../utils/pedido';

export function StatusTimeline({ pedido }) {
  if (pedido.status === 'cancelado') {
    return <Text style={[s.texto, { color: cores.perigo }]}>❌ Este pedido foi cancelado pela lanchonete.</Text>;
  }
  const etapas = etapasDoPedido(pedido.tipo);
  const atual = etapas.indexOf(pedido.status);
  return etapas.map((status, i) => {
    const feito = i <= atual;
    const info = STATUS_PEDIDO[status];
    const rotulo = status === 'entregue' && pedido.tipo === 'retirada' ? 'Retirado' : info.rotulo;
    return (
      <View key={status} style={s.etapa}>
        <View style={{ alignItems: 'center' }}>
          <View style={[s.bolinha, feito && { backgroundColor: info.cor, borderColor: info.cor }]}>
            <Text style={{ fontSize: 14 }}>{feito ? info.icone : ''}</Text>
          </View>
          {i < etapas.length - 1 ? <View style={[s.traco, i < atual && { backgroundColor: info.cor }]} /> : null}
        </View>
        <Text style={[s.texto, feito && s.feito, i === atual && { color: info.cor }]}>{rotulo}</Text>
      </View>
    );
  });
}

const s = StyleSheet.create({
  etapa: { flexDirection: 'row' },
  bolinha: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: cores.borda, backgroundColor: cores.card, alignItems: 'center', justifyContent: 'center' },
  traco: { width: 3, height: 22, backgroundColor: cores.borda },
  texto: { fontSize: 15, color: cores.textoSuave, marginLeft: 12, marginTop: 6 },
  feito: { color: cores.texto, fontWeight: '800' },
});
