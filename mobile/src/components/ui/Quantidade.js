// Seletor de quantidade de 1 a 99 (com min = 0, o "−" no 1 vira lixeira)
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QTD_MAXIMA } from '../../utils/carrinho';
import { cores } from '../../theme';

export function Quantidade({ valor, onChange, min = 0, pequeno }) {
  const tam = pequeno ? 30 : 36;
  const noMaximo = valor >= QTD_MAXIMA;
  return (
    <View style={s.linha}>
      <Pressable onPress={() => onChange(Math.max(min, valor - 1))} style={[s.botao, { width: tam, height: tam }]} hitSlop={6} accessibilityLabel="Diminuir">
        <Text style={s.sinal}>{valor === 1 && min === 0 ? '🗑' : '−'}</Text>
      </Pressable>
      <Text style={s.valor}>{valor}</Text>
      <Pressable
        onPress={() => onChange(Math.min(QTD_MAXIMA, valor + 1))}
        disabled={noMaximo}
        style={[s.botao, { width: tam, height: tam, opacity: noMaximo ? 0.4 : 1 }]}
        hitSlop={6}
        accessibilityLabel="Aumentar"
      >
        <Text style={s.sinal}>+</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center' },
  botao: { borderRadius: 10, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center' },
  sinal: { fontSize: 18, fontWeight: '700', color: cores.primaria },
  valor: { minWidth: 34, textAlign: 'center', fontSize: 16, fontWeight: '700', color: cores.texto },
});
