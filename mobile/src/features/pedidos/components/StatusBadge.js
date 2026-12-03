import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_PEDIDO } from '../../../constants/pedido';

export function StatusBadge({ status, comIcone = true }) {
  const st = STATUS_PEDIDO[status];
  return (
    <View style={[s.badge, { backgroundColor: `${st.cor}22` }]}>
      <Text style={[s.texto, { color: st.cor }]}>
        {comIcone ? `${st.icone} ` : ''}
        {st.rotulo}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  texto: { fontSize: 12, fontWeight: '700' },
});
