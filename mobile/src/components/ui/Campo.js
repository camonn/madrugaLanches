import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { cores } from '../../theme';

export function Campo({ rotulo, erro, style, ...props }) {
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {rotulo ? <Text style={s.rotulo}>{rotulo}</Text> : null}
      <TextInput
        placeholderTextColor="#A8A09A"
        accessibilityLabel={rotulo}
        style={[s.input, erro && { borderColor: cores.perigo }, props.multiline && s.multilinha]}
        {...props}
      />
      {erro ? <Text style={s.erro}>{erro}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  input: {
    backgroundColor: cores.card,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
  },
  multilinha: { minHeight: 80, textAlignVertical: 'top' },
  erro: { color: cores.perigo, fontSize: 13, marginTop: 4 },
});
