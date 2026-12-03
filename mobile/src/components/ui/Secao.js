import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cores, raio } from '../../theme';

export function Secao({ titulo, children, style }) {
  return (
    <View style={[s.secao, style]}>
      {titulo ? <Text style={s.titulo}>{titulo}</Text> : null}
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  secao: { backgroundColor: cores.card, borderRadius: raio, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: cores.borda },
  titulo: { fontSize: 16, fontWeight: '800', color: cores.texto, marginBottom: 12 },
});
