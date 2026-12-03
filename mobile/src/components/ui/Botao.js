import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { cores, raio } from '../../theme';

const FUNDOS = { primario: null, secundario: cores.card, perigo: cores.perigo, sucesso: cores.sucesso };

export function Botao({ titulo, onPress, variante = 'primario', carregando, desabilitado, style, cor }) {
  const principal = cor || cores.primaria;
  const fundo = variante === 'primario' ? principal : FUNDOS[variante];
  const corTexto = variante === 'secundario' ? principal : '#fff';
  const inativo = desabilitado || carregando;
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.botao,
        { backgroundColor: fundo, opacity: inativo ? 0.5 : pressed ? 0.85 : 1 },
        variante === 'secundario' && { borderWidth: 1.5, borderColor: principal },
        style,
      ]}
    >
      {carregando ? <ActivityIndicator color={corTexto} /> : <Text style={[s.texto, { color: corTexto }]}>{titulo}</Text>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  botao: { height: 52, borderRadius: raio, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  texto: { fontSize: 16, fontWeight: '700' },
});
