import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { cores } from '../../theme';

export function Chip({ texto, ativo, onPress, cor = cores.primaria }) {
  return (
    <Pressable onPress={onPress} accessibilityState={{ selected: !!ativo }} style={[s.chip, ativo && { backgroundColor: cor, borderColor: cor }]}>
      <Text style={[s.texto, ativo && { color: '#fff' }]}>{texto}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.card,
    marginRight: 8,
    marginBottom: 8,
  },
  texto: { fontSize: 14, fontWeight: '600', color: cores.texto },
});
