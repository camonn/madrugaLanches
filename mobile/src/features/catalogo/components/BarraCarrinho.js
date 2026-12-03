import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cores, raio } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';

export function BarraCarrinho({ quantidade, total, onPress }) {
  return (
    <Pressable style={s.barra} onPress={onPress} accessibilityRole="button">
      <View style={s.badge}>
        <Text style={s.badgeTexto}>{quantidade}</Text>
      </View>
      <Text style={s.texto}>Ver carrinho</Text>
      <Text style={s.texto}>{dinheiro(total)}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: cores.primaria, borderRadius: raio, height: 54, paddingHorizontal: 16 },
  badge: { backgroundColor: '#fff', borderRadius: 12, minWidth: 26, height: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  badgeTexto: { color: cores.primaria, fontWeight: '800' },
  texto: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
