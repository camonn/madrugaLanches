// Cartões com os números do dia no topo do painel
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cores } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';

function Indicador({ valor, rotulo, cor, pequeno }) {
  return (
    <View style={s.indicador}>
      <Text style={[s.valor, pequeno && { fontSize: 12 }, cor && { color: cor }]} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      <Text style={s.rotulo}>{rotulo}</Text>
    </View>
  );
}

export function ResumoIndicadores({ resumo }) {
  return (
    <View style={s.linha}>
      <Indicador valor={resumo?.pedidosAbertos ?? '-'} rotulo="Em aberto" />
      <Indicador valor={resumo?.pedidosHoje ?? '-'} rotulo="Pedidos hoje" />
      <Indicador valor={resumo ? dinheiro(resumo.faturamentoHoje) : '-'} rotulo="Faturamento" pequeno />
      <Indicador valor={resumo?.produtosEsgotados ?? '-'} rotulo="Esgotados" cor={resumo?.produtosEsgotados ? cores.perigo : undefined} />
    </View>
  );
}

const s = StyleSheet.create({
  linha: { flexDirection: 'row', padding: 12, paddingBottom: 4 },
  indicador: { flex: 1, backgroundColor: cores.card, borderRadius: 12, padding: 10, marginHorizontal: 4, alignItems: 'center', borderWidth: 1, borderColor: cores.borda },
  valor: { fontSize: 20, fontWeight: '900', color: cores.admin },
  rotulo: { fontSize: 11, color: cores.textoSuave, marginTop: 2 },
});
