// Estados de tela: carregando, mensagem vazia/erro e linha de valores
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { cores } from '../../theme';
import { Botao } from './Botao';

export function Carregando({ cor = cores.primaria }) {
  return (
    <View style={s.centro}>
      <ActivityIndicator size="large" color={cor} />
    </View>
  );
}

export function Mensagem({ icone = '🍽️', texto, acao, onAcao }) {
  return (
    <View style={s.centro}>
      <Text style={s.icone}>{icone}</Text>
      <Text style={s.mensagem}>{texto}</Text>
      {acao ? <Botao titulo={acao} onPress={onAcao} style={{ marginTop: 16, paddingHorizontal: 24 }} /> : null}
    </View>
  );
}

export function Linha({ esquerda, direita, forte, cor }) {
  const estilo = [s.linhaTexto, forte && s.forte, cor && { color: cor }];
  return (
    <View style={s.linha}>
      <Text style={estilo}>{esquerda}</Text>
      <Text style={estilo}>{direita}</Text>
    </View>
  );
}

export function Divisor() {
  return <View style={s.divisor} />;
}

export function Erro({ texto }) {
  return texto ? <Text style={s.erro}>{texto}</Text> : null;
}

const s = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  icone: { fontSize: 48, marginBottom: 12 },
  mensagem: { fontSize: 16, color: cores.textoSuave, textAlign: 'center', lineHeight: 22 },
  linha: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 3 },
  linhaTexto: { fontSize: 15, color: cores.textoSuave },
  forte: { fontSize: 17, fontWeight: '800', color: cores.texto },
  divisor: { height: 1, backgroundColor: cores.borda, marginVertical: 8 },
  erro: { color: cores.perigo, backgroundColor: cores.perigoClaro, padding: 12, borderRadius: 10, marginBottom: 12 },
});
