// Cartão de opção selecionável (estilo "radio")
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cores, raio } from '../../theme';

export function Opcao({ titulo, subtitulo, icone, selecionado, onPress, cor = cores.primaria }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selecionado }}
      style={[s.opcao, selecionado && { borderColor: cor, backgroundColor: cores.primariaClara }]}
    >
      {icone ? <Text style={s.icone}>{icone}</Text> : null}
      <View style={{ flex: 1 }}>
        <Text style={s.titulo}>{titulo}</Text>
        {subtitulo ? <Text style={s.sub}>{subtitulo}</Text> : null}
      </View>
      <View style={[s.radio, selecionado && { borderColor: cor }]}>{selecionado && <View style={[s.ponto, { backgroundColor: cor }]} />}</View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.card,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio,
    padding: 14,
    marginBottom: 10,
  },
  icone: { fontSize: 26, marginRight: 12 },
  titulo: { fontSize: 16, fontWeight: '700', color: cores.texto },
  sub: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: cores.borda, alignItems: 'center', justifyContent: 'center' },
  ponto: { width: 11, height: 11, borderRadius: 6 },
});
